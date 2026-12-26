cmake_minimum_required(VERSION 3.22.1)
project(wonder_native LANGUAGES C CXX)

# llama.cpp is a 64-bit CPU inference runtime. The target phone (Infinix X6515)
# uses arm64-v8a; 32-bit ARM keeps the native engineering core and remote chat
# but receives a clear "64-bit required" response for local GGUF inference.
if(ANDROID_ABI STREQUAL "armeabi-v7a")
    add_library(wonder_native SHARED
        wonder_native_bridge.cpp
        llama_runtime_stub.cpp
    )
else()
    include(FetchContent)
    set(LLAMA_BUILD_IS_DEV OFF CACHE BOOL "" FORCE)
    set(LLAMA_BUILD_COMMON OFF CACHE BOOL "" FORCE)
    set(LLAMA_BUILD_TESTS OFF CACHE BOOL "" FORCE)
    set(LLAMA_BUILD_TOOLS OFF CACHE BOOL "" FORCE)
    set(LLAMA_BUILD_EXAMPLES OFF CACHE BOOL "" FORCE)
    set(LLAMA_BUILD_SERVER OFF CACHE BOOL "" FORCE)
    set(LLAMA_BUILD_APP OFF CACHE BOOL "" FORCE)
    set(LLAMA_OPENSSL OFF CACHE BOOL "" FORCE)
    set(LLAMA_SUBPROCESS OFF CACHE BOOL "" FORCE)
    set(GGML_NATIVE OFF CACHE BOOL "" FORCE)
    set(GGML_OPENMP OFF CACHE BOOL "" FORCE)
    set(GGML_LLAMAFILE OFF CACHE BOOL "" FORCE)
    set(GGML_BACKEND_DL OFF CACHE BOOL "" FORCE)
    set(GGML_CPU_ALL_VARIANTS OFF CACHE BOOL "" FORCE)
    set(GGML_BUILD_TESTS OFF CACHE BOOL "" FORCE)

    FetchContent_Declare(
        llama_cpp
        GIT_REPOSITORY https://github.com/ggml-org/llama.cpp.git
        GIT_TAG v1.2.0
        GIT_SHALLOW TRUE
        GIT_SUBMODULES_RECURSE TRUE
    )
    FetchContent_MakeAvailable(llama_cpp)

    add_library(wonder_native SHARED
        wonder_native_bridge.cpp
        llama_runtime.cpp
    )
    target_link_libraries(wonder_native PRIVATE llama)
endif()

target_compile_features(wonder_native PRIVATE cxx_std_17)
target_compile_options(wonder_native PRIVATE -Wall -Wextra -Wpedantic)
find_library(android-log log)
target_link_libraries(wonder_native PRIVATE ${android-log})
