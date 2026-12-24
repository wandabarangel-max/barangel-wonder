#include <jni.h>
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <mutex>
#include <string>
#include <vector>

#include "llama.h"

namespace {
std::mutex g_llama_mutex;
llama_model * g_model = nullptr;
llama_context * g_context = nullptr;
llama_sampler * g_sampler = nullptr;
uint32_t g_context_limit = 0;
bool g_backend_ready = false;

std::string json_escape(const std::string & value) {
    std::string out;
    out.reserve(value.size() + 16);
    for (unsigned char ch : value) {
        switch (ch) {
            case '"': out += "\\\""; break;
            case '\\': out += "\\\\"; break;
            case '\n': out += "\\n"; break;
            case '\r': out += "\\r"; break;
            case '\t': out += "\\t"; break;
            default:
                if (ch < 0x20) {
                    char buf[7];
                    std::snprintf(buf, sizeof(buf), "\\u%04x", ch);
                    out += buf;
                } else {
                    out += static_cast<char>(ch);
                }
        }
    }
    return out;
}

void append_utf8(std::string & out, uint32_t codepoint) {
    if (codepoint <= 0x7f) {
        out.push_back(static_cast<char>(codepoint));
    } else if (codepoint <= 0x7ff) {
        out.push_back(static_cast<char>(0xc0 | (codepoint >> 6)));
        out.push_back(static_cast<char>(0x80 | (codepoint & 0x3f)));
    } else if (codepoint <= 0xffff) {
        out.push_back(static_cast<char>(0xe0 | (codepoint >> 12)));
        out.push_back(static_cast<char>(0x80 | ((codepoint >> 6) & 0x3f)));
        out.push_back(static_cast<char>(0x80 | (codepoint & 0x3f)));
    } else {
        out.push_back(static_cast<char>(0xf0 | (codepoint >> 18)));
        out.push_back(static_cast<char>(0x80 | ((codepoint >> 12) & 0x3f)));
        out.push_back(static_cast<char>(0x80 | ((codepoint >> 6) & 0x3f)));
        out.push_back(static_cast<char>(0x80 | (codepoint & 0x3f)));
    }
}

std::string from_java(JNIEnv * env, jstring value) {
    if (!value) return {};
    const jchar * chars = env->GetStringChars(value, nullptr);
    if (!chars) return {};
    const jsize length = env->GetStringLength(value);
    std::string result;
    result.reserve(static_cast<size_t>(length) * 3);
    for (jsize i = 0; i < length; ++i) {
        uint32_t codepoint = chars[i];
        if (codepoint >= 0xd800 && codepoint <= 0xdbff && i + 1 < length) {
            const uint32_t low = chars[i + 1];
            if (low >= 0xdc00 && low <= 0xdfff) {
                codepoint = 0x10000 + ((codepoint - 0xd800) << 10) + (low - 0xdc00);
                ++i;
            }
        }
        append_utf8(result, codepoint);
    }
    env->ReleaseStringChars(value, chars);
    return result;
}

jstring to_java(JNIEnv * env, const std::string & value) {
    std::u16string utf16;
    utf16.reserve(value.size());
    for (size_t i = 0; i < value.size();) {
        const uint8_t first = static_cast<uint8_t>(value[i++]);
        uint32_t codepoint = first;
        if ((first & 0xe0) == 0xc0 && i < value.size()) {
            codepoint = ((first & 0x1f) << 6) | (static_cast<uint8_t>(value[i++]) & 0x3f);
        } else if ((first & 0xf0) == 0xe0 && i + 1 < value.size()) {
            const uint8_t second = static_cast<uint8_t>(value[i++]);
            const uint8_t third = static_cast<uint8_t>(value[i++]);
            codepoint = ((first & 0x0f) << 12)
                | ((second & 0x3f) << 6)
                | (third & 0x3f);
        } else if ((first & 0xf8) == 0xf0 && i + 2 < value.size()) {
            const uint8_t second = static_cast<uint8_t>(value[i++]);
            const uint8_t third = static_cast<uint8_t>(value[i++]);
            const uint8_t fourth = static_cast<uint8_t>(value[i++]);
            codepoint = ((first & 0x07) << 18)
                | ((second & 0x3f) << 12)
                | ((third & 0x3f) << 6)
                | (fourth & 0x3f);
        }
        if (codepoint <= 0xffff) {
            utf16.push_back(static_cast<char16_t>(codepoint));
        } else {
            codepoint -= 0x10000;
            utf16.push_back(static_cast<char16_t>(0xd800 + (codepoint >> 10)));
            utf16.push_back(static_cast<char16_t>(0xdc00 + (codepoint & 0x3ff)));
        }
    }
    return env->NewString(reinterpret_cast<const jchar *>(utf16.data()),
        static_cast<jsize>(utf16.size()));
}

void unload_locked() {
    if (g_sampler) { llama_sampler_free(g_sampler); g_sampler = nullptr; }
    if (g_context) { llama_free(g_context); g_context = nullptr; }
    if (g_model) { llama_model_free(g_model); g_model = nullptr; }
    g_context_limit = 0;
}

std::string error_json(const std::string & message) {
    return "{\"ok\":false,\"error\":\"" + json_escape(message) + "\"}";
}

std::string format_chatml(const std::string & prompt) {
    return "<|im_start|>system\n"
           "You are Wonder AI by barAngel. Be helpful, accurate and honest. "
           "Explain engineering from first principles, show units in calculations, "
           "separate evidence from assumptions and never invent sources.\n"
           "<|im_end|>\n<|im_start|>user\n" + prompt +
           "\n<|im_end|>\n<|im_start|>assistant\n";
}

bool tokenize_prompt(const llama_vocab * vocab, const std::string & prompt,
                     std::vector<llama_token> & tokens) {
    const auto max_tokens = static_cast<int32_t>(prompt.size() + 64);
    tokens.resize(static_cast<size_t>(max_tokens));
    int32_t count = llama_tokenize(vocab, prompt.c_str(),
        static_cast<int32_t>(prompt.size()), tokens.data(), max_tokens, true, true);
    if (count < 0) {
        tokens.resize(static_cast<size_t>(-count));
        count = llama_tokenize(vocab, prompt.c_str(),
            static_cast<int32_t>(prompt.size()), tokens.data(),
            static_cast<int32_t>(tokens.size()), true, true);
    }
    if (count <= 0 || static_cast<size_t>(count) > tokens.size()) return false;
    tokens.resize(static_cast<size_t>(count));
    return true;
}

std::string token_piece(const llama_vocab * vocab, llama_token token) {
    std::vector<char> piece(256);
    int32_t count = llama_token_to_piece(vocab, token, piece.data(),
        static_cast<int32_t>(piece.size()), 0, false);
    if (count < 0) {
        piece.resize(static_cast<size_t>(-count));
        count = llama_token_to_piece(vocab, token, piece.data(),
            static_cast<int32_t>(piece.size()), 0, false);
    }
    if (count <= 0) return {};
    return std::string(piece.data(), static_cast<size_t>(count));
}
}

extern "C" JNIEXPORT jstring JNICALL
Java_com_barangel_wonderai_WonderNativeBridge_nativeLoadModel(
    JNIEnv * env, jclass, jstring model_path, jint requested_context) {
    std::lock_guard<std::mutex> lock(g_llama_mutex);
    const std::string path = from_java(env, model_path);
    if (path.empty()) return to_java(env, error_json("Model path is empty."));

    unload_locked();
    if (!g_backend_ready) {
        llama_backend_init();
        g_backend_ready = true;
    }

    llama_model_params model_params = llama_model_default_params();
    model_params.n_gpu_layers = 0; // CPU-only path for low-memory Android devices.
    g_model = llama_model_load_from_file(path.c_str(), model_params);
    if (!g_model) return to_java(env, error_json("llama.cpp could not load this GGUF model."));

    llama_context_params context_params = llama_context_default_params();
    const int32_t trained_context = llama_model_n_ctx_train(g_model);
    const uint32_t safe_limit = static_cast<uint32_t>(std::max(256, std::min(2048, trained_context)));
    const uint32_t chosen = static_cast<uint32_t>(std::max(256, std::min(
        static_cast<int>(safe_limit), static_cast<int>(requested_context))));
    context_params.n_ctx = chosen;
    g_context_limit = chosen;
    context_params.n_batch = chosen;
    context_params.n_ubatch = std::min<uint32_t>(128, chosen);
    context_params.n_threads = 2;
    context_params.n_threads_batch = 2;
    g_context = llama_init_from_model(g_model, context_params);
    if (!g_context) {
        unload_locked();
        return to_java(env, error_json("Could not allocate the requested inference context."));
    }

    auto sampler_params = llama_sampler_chain_default_params();
    g_sampler = llama_sampler_chain_init(sampler_params);
    llama_sampler_chain_add(g_sampler, llama_sampler_init_top_k(40));
    llama_sampler_chain_add(g_sampler, llama_sampler_init_top_p(0.90f, 1));
    llama_sampler_chain_add(g_sampler, llama_sampler_init_temp(0.70f));
    llama_sampler_chain_add(g_sampler, llama_sampler_init_dist(LLAMA_DEFAULT_SEED));

    char description[128] = {};
    llama_model_desc(g_model, description, sizeof(description));
    char json[512];
    std::snprintf(json, sizeof(json),
        "{\"ok\":true,\"ready\":true,\"model\":\"%s\",\"context_tokens\":%u,\"model_bytes\":%llu,\"runtime\":\"llama.cpp v1.2.0 CPU\"}",
        description, chosen,
        static_cast<unsigned long long>(llama_model_size(g_model)));
    return to_java(env, json);
}

extern "C" JNIEXPORT jstring JNICALL
Java_com_barangel_wonderai_WonderNativeBridge_nativeGenerate(
    JNIEnv * env, jclass, jstring prompt_value, jint requested_tokens) {
    std::lock_guard<std::mutex> lock(g_llama_mutex);
    if (!g_model || !g_context || !g_sampler) {
        return to_java(env, error_json("Load a verified local model before generating."));
    }
    const std::string user_prompt = from_java(env, prompt_value);
    if (user_prompt.empty()) return to_java(env, error_json("Prompt is empty."));
    if (user_prompt.size() > 12000) return to_java(env, error_json("Prompt exceeds the 12 KB safety limit."));

    const std::string prompt = format_chatml(user_prompt);
    const llama_vocab * vocab = llama_model_get_vocab(g_model);
    std::vector<llama_token> tokens;
    if (!tokenize_prompt(vocab, prompt, tokens)) {
        return to_java(env, error_json("Could not tokenize the prompt for this model."));
    }
    const uint32_t context_limit = g_context_limit;
    if (tokens.size() + 8 >= context_limit) {
        return to_java(env, error_json("Prompt is too long for the current local context. Shorten the conversation."));
    }

    llama_memory_clear(llama_get_memory(g_context), true);
    llama_sampler_reset(g_sampler);
    llama_batch batch = llama_batch_get_one(tokens.data(), static_cast<int32_t>(tokens.size()));
    if (llama_decode(g_context, batch) != 0) {
        return to_java(env, error_json("llama.cpp failed while processing the prompt."));
    }

    const int32_t max_tokens = std::max(1, std::min(256, static_cast<int>(requested_tokens)));
    std::string output;
    output.reserve(static_cast<size_t>(max_tokens) * 8);
    for (int32_t index = 0; index < max_tokens; ++index) {
        const llama_token token = llama_sampler_sample(g_sampler, g_context, -1);
        if (llama_vocab_is_eog(vocab, token)) break;
        output += token_piece(vocab, token);
        llama_sampler_accept(g_sampler, token);
        llama_token next_token = token;
        batch = llama_batch_get_one(&next_token, 1);
        if (llama_decode(g_context, batch) != 0) break;
    }

    return to_java(env, "{\"ok\":true,\"text\":\"" + json_escape(output) + "\"}");
}

extern "C" JNIEXPORT jstring JNICALL
Java_com_barangel_wonderai_WonderNativeBridge_nativeUnloadModel(JNIEnv * env, jclass) {
    std::lock_guard<std::mutex> lock(g_llama_mutex);
    unload_locked();
    return to_java(env, "{\"ok\":true,\"ready\":false}");
}
