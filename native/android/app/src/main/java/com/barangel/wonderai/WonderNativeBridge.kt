package com.barangel.wonderai

/** C++17 Android NDK adapter for native engineering kernels. */
object WonderNativeBridge {
    private val loaded = runCatching {
        System.loadLibrary("wonder_native")
        true
    }.getOrDefault(false)

    @JvmStatic private external fun nativeBuildInfo(): String
    @JvmStatic private external fun nativeCrankSliderState(angleDegrees: Double, rpm: Double): String

    fun buildInfo(): String =
        if (loaded) runCatching { nativeBuildInfo() }.getOrElse { "C++ native bridge error: ${it.message}" }
        else "C++ NDK bridge not packaged for this ABI."

    fun crankSliderState(angleDegrees: Double, rpm: Double = 1200.0): String =
        if (loaded) runCatching { nativeCrankSliderState(angleDegrees, rpm) }
            .getOrElse { "{\"error\":\"C++ bridge unavailable\"}" }
        else "{\"error\":\"C++ bridge unavailable\"}"
}
