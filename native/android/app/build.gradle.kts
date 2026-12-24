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
    externalNativeBuild {
        cmake {
            path = file("src/main/cpp/CMakeLists.txt")
            version = "3.22.1"
        }
    }
    buildTypes { release { isMinifyEnabled = false } }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}
kotlin { jvmToolchain(17) }

dependencies {
    // Filament's glTF loader and utilities are used for imported GLB machine assemblies.
    implementation("com.google.android.filament:filament-utils-android:1.82.0")
}
