#include <jni.h>
#include <cmath>
#include <cstdio>
#include <string>

namespace {
constexpr double kPi = 3.14159265358979323846;

std::string abi_name() {
#if defined(__aarch64__)
    return "arm64-v8a";
#elif defined(__arm__)
    return "armeabi-v7a";
#elif defined(__x86_64__)
    return "x86_64";
#elif defined(__i386__)
    return "x86";
#else
    return "unknown";
#endif
}
}

extern "C" JNIEXPORT jstring JNICALL
Java_com_barangel_wonderai_WonderNativeBridge_nativeBuildInfo(JNIEnv* env, jclass) {
    char json[256];
    std::snprintf(json, sizeof(json),
        "{\"language\":\"C++17\",\"backend\":\"Android NDK\",\"abi\":\"%s\",\"android_api\":%d,\"role\":\"native kinematics and future inference adapter\"}",
        abi_name().c_str(), __ANDROID_API__);
    return env->NewStringUTF(json);
}

extern "C" JNIEXPORT jstring JNICALL
Java_com_barangel_wonderai_WonderNativeBridge_nativeCrankSliderState(
    JNIEnv* env, jclass, jdouble angle_degrees, jdouble rpm) {
    if (!std::isfinite(angle_degrees) || !std::isfinite(rpm) ||
        rpm < 0.0 || rpm > 20000.0) {
        return env->NewStringUTF("{\"error\":\"Angle or RPM is outside the supported range.\"}");
    }

    constexpr double radius = 0.055; // metres
    constexpr double rod = 0.142;    // metres
    const double theta = angle_degrees * kPi / 180.0;
    const double s = std::sin(theta);
    const double c = std::cos(theta);
    const double under_root = rod * rod - radius * radius * c * c;
    if (under_root <= 0.0) {
        return env->NewStringUTF("{\"error\":\"Invalid crank and rod geometry.\"}");
    }

    const double q = std::sqrt(under_root);
    const double position = radius * s + q;
    const double first = radius * c + (radius * radius * s * c) / q;
    const double second = -radius * s
        + (radius * radius * (c * c - s * s)) / q
        - (radius * radius * radius * radius * s * s * c * c) / (q * q * q);
    const double omega = rpm * 2.0 * kPi / 60.0;
    const double velocity = first * omega;
    const double acceleration = second * omega * omega;

    char json[512];
    std::snprintf(json, sizeof(json),
        "{\"angle_deg\":%.3f,\"rpm\":%.3f,\"piston_position_m\":%.8f,\"piston_velocity_m_s\":%.8f,\"piston_acceleration_m_s2\":%.8f,\"assumption\":\"constant crank speed; ideal rigid slider-crank\"}",
        angle_degrees, rpm, position, velocity, acceleration);
    return env->NewStringUTF(json);
}
