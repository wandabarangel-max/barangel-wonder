cmake_minimum_required(VERSION 3.22.1)
project(wonder_native LANGUAGES CXX)

add_library(wonder_native SHARED wonder_native_bridge.cpp)
target_compile_features(wonder_native PRIVATE cxx_std_17)
target_compile_options(wonder_native PRIVATE -Wall -Wextra -Wpedantic)

find_library(android-log log)
target_link_libraries(wonder_native PRIVATE ${android-log})
