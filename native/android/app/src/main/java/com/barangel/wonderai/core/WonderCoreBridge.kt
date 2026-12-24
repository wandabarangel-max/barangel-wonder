package com.barangel.wonderai.core

/** Narrow JNI boundary to the Rust Wonder Core. */
object WonderCoreBridge {
    private val loaded: Boolean = runCatching {
        System.loadLibrary("wonder_core")
        true
    }.getOrDefault(false)

    @JvmStatic private external fun nativeCoreStatus(connectivity: String): String

    @JvmStatic private external fun nativeCourseCatalogJson(): String

    @JvmStatic private external fun nativeLoveWorldCatalogJson(): String

    fun courseCatalogJson(): String {
        check(loaded) { "libwonder_core.so is not packaged for this device ABI" }
        return nativeCourseCatalogJson()
    }

    fun loveWorldCatalogJson(): String {
        check(loaded) { "libwonder_core.so is not packaged for this device ABI" }
        return nativeLoveWorldCatalogJson()
    }

    fun status(connectivity: String): String {
        check(loaded) { "libwonder_core.so is not packaged for this device ABI" }
        return nativeCoreStatus(connectivity)
    }
}
