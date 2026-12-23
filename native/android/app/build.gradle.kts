plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}
android {
    namespace = "com.barangel.wonderai"
    compileSdk = 36
    defaultConfig {
        applicationId = "com.barangel.wonderai"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0-native"
        ndk { abiFilters += listOf("arm64-v8a", "armeabi-v7a", "x86_64") }
    }
    sourceSets["main"].jniLibs.srcDir("src/main/jniLibs")
    buildTypes { release { isMinifyEnabled = false } }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}
kotlin { jvmToolchain(17) }
