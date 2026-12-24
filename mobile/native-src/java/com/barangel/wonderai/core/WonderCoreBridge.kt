package com.barangel.wonderai.core

/** Narrow JNI boundary to the Rust Wonder Core. */
object WonderCoreBridge {
    private val loaded: Boolean = runCatching {
        System.loadLibrary("wonder_core")
        true
    }.getOrDefault(false)

    @JvmStatic private external fun nativeCoreStatus(connectivity: String): String
    @JvmStatic private external fun nativeCourseCatalogJson(): String
    @JvmStatic private external fun nativeCurriculumJson(): String
    @JvmStatic private external fun nativePracticalCoursesJson(): String
    @JvmStatic private external fun nativeLoveWorldCatalogJson(): String
    @JvmStatic private external fun nativeMechanicalCraftCatalogJson(): String
    @JvmStatic private external fun nativeGearPairJson(driverTeeth: Int, drivenTeeth: Int, inputRpm: Double, inputTorqueNm: Double): String
    @JvmStatic private external fun nativeDropTestJson(heightM: Double): String
    @JvmStatic private external fun nativeThreeDWorkshopCatalogJson(): String

    private fun ensureLoaded() { check(loaded) { "libwonder_core.so is not packaged for this device ABI" } }

    fun courseCatalogJson(): String { ensureLoaded(); return nativeCourseCatalogJson() }
    fun curriculumJson(): String { ensureLoaded(); return nativeCurriculumJson() }
    fun practicalCoursesJson(): String { ensureLoaded(); return nativePracticalCoursesJson() }
    fun loveWorldCatalogJson(): String { ensureLoaded(); return nativeLoveWorldCatalogJson() }
    fun mechanicalCraftCatalogJson(): String { ensureLoaded(); return nativeMechanicalCraftCatalogJson() }
    fun threeDWorkshopCatalogJson(): String { ensureLoaded(); return nativeThreeDWorkshopCatalogJson() }
    fun gearPairJson(driverTeeth: Int, drivenTeeth: Int, inputRpm: Double, inputTorqueNm: Double): String {
        ensureLoaded(); return nativeGearPairJson(driverTeeth, drivenTeeth, inputRpm, inputTorqueNm)
    }
    fun dropTestJson(heightM: Double): String { ensureLoaded(); return nativeDropTestJson(heightM) }
    fun status(connectivity: String): String { ensureLoaded(); return nativeCoreStatus(connectivity) }
}
