package com.barangel.wonderai

import org.json.JSONObject
import android.os.Build

/** C++17 Android NDK adapter for native engineering kernels. */
object WonderNativeBridge {
    private val loaded = runCatching {
        System.loadLibrary("wonder_native")
        true
    }.getOrDefault(false)

    @JvmStatic private external fun nativeBuildInfo(): String
    @JvmStatic private external fun nativeCrankSliderState(angleDegrees: Double, rpm: Double): String
    @JvmStatic private external fun nativeLoadModel(path: String, contextTokens: Int): String
    @JvmStatic private external fun nativeGenerate(prompt: String, maxTokens: Int): String
    @JvmStatic private external fun nativeUnloadModel(): String

    val localInferenceSupported: Boolean
        get() = Build.SUPPORTED_ABIS.any { it == "arm64-v8a" || it == "x86_64" }

    @Volatile var isLocalModelReady: Boolean = false
        private set

    fun buildInfo(): String =
        if (loaded) runCatching { nativeBuildInfo() }.getOrElse { "C++ native bridge error: ${it.message}" }
        else "C++ NDK bridge not packaged for this ABI."

    fun crankSliderState(angleDegrees: Double, rpm: Double = 1200.0): String =
        if (loaded) runCatching { nativeCrankSliderState(angleDegrees, rpm) }
            .getOrElse { "{\"error\":\"C++ bridge unavailable\"}" }
        else "{\"error\":\"C++ bridge unavailable\"}"

    fun loadLocalModel(path: String, contextTokens: Int = 1024): JSONObject {
        if (!localInferenceSupported) return JSONObject().put("ok", false).put("error", "Local GGUF inference requires a 64-bit ABI.")
        if (!loaded) return JSONObject().put("ok", false).put("error", "C++ NDK library is not available.")
        val result = runCatching { JSONObject(nativeLoadModel(path, contextTokens)) }
            .getOrElse { JSONObject().put("ok", false).put("error", it.message ?: "Model load failed.") }
        isLocalModelReady = result.optBoolean("ready", false)
        return result
    }

    fun generateLocal(prompt: String, maxTokens: Int = 160): String {
        check(localInferenceSupported) { "Local inference requires a 64-bit ABI." }
        check(isLocalModelReady) { "Load the verified offline model first." }
        val result = JSONObject(nativeGenerate(prompt, maxTokens))
        check(result.optBoolean("ok", false)) { result.optString("error", "Local inference failed.") }
        return result.optString("text")
    }

    fun unloadLocalModel(): Boolean {
        if (!loaded) return false
        val result = runCatching { JSONObject(nativeUnloadModel()) }.getOrNull()
        isLocalModelReady = false
        return result?.optBoolean("ok", false) == true
    }
}
