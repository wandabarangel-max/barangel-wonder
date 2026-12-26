#include <jni.h>

namespace {
jstring message(JNIEnv * env, const char * value) {
    return env->NewStringUTF(value);
}
}

extern "C" JNIEXPORT jstring JNICALL
Java_com_barangel_wonderai_WonderNativeBridge_nativeLoadModel(
    JNIEnv * env, jclass, jstring, jint) {
    return message(env,
        "{\"ok\":false,\"ready\":false,\"error\":\"On-device GGUF inference requires a 64-bit ABI (arm64-v8a or x86_64). Remote AI providers remain available on this 32-bit build.\"}");
}

extern "C" JNIEXPORT jstring JNICALL
Java_com_barangel_wonderai_WonderNativeBridge_nativeGenerate(
    JNIEnv * env, jclass, jstring, jint) {
    return message(env,
        "{\"ok\":false,\"error\":\"Local inference is unavailable on 32-bit ARM. Use the remote provider chat or install the 64-bit arm64-v8a build.\"}");
}

extern "C" JNIEXPORT jstring JNICALL
Java_com_barangel_wonderai_WonderNativeBridge_nativeUnloadModel(JNIEnv * env, jclass) {
    return message(env, "{\"ok\":true,\"ready\":false}");
}
