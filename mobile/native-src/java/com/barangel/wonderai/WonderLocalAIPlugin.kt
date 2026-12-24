package com.barangel.wonderai

import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import com.barangel.wonderai.core.WonderCoreBridge
import java.io.File

/** Exposes the optional on-device AI runtime to the original website UI. */
@CapacitorPlugin(name = "WonderLocalAI")
class WonderLocalAIPlugin : Plugin() {
    @PluginMethod
    fun status(call: PluginCall) {
        val model = LocalModelCatalog.starter
        val file = File(context.filesDir, "models/verified/${model.fileName}")
        val ready = file.isFile && runCatching { LocalModelDownloader.verifyFile(file, model) }.getOrDefault(false)
        val result = JSObject()
        result.put("nativeLibraryLoaded", WonderNativeBridge.buildInfo().contains("C++17"))
        result.put("localInferenceSupported", WonderNativeBridge.localInferenceSupported)
        result.put("modelDownloadedAndVerified", ready)
        result.put("modelLoaded", WonderNativeBridge.isLocalModelReady)
        result.put("modelName", model.displayName)
        result.put("modelBytes", model.expectedBytes)
        result.put("license", model.license)
        result.put("runtime", model.runtime)
        result.put("coreStatus", runCatching { WonderCoreBridge.status("unknown") }.getOrElse { "Rust core unavailable: ${it.message}" })
        call.resolve(result)
    }

    @PluginMethod
    fun downloadModel(call: PluginCall) {
        val model = LocalModelCatalog.starter
        LocalModelDownloader.download(context, model, onProgress = { _, _ -> }, onFinished = { outcome ->
            outcome.onSuccess { file ->
                call.resolve(JSObject().put("ok", true).put("path", file.absolutePath).put("verified", true))
            }.onFailure { error ->
                call.reject(error.message ?: "Local model download failed.", error)
            }
        })
    }

    @PluginMethod
    fun loadModel(call: PluginCall) {
        val model = LocalModelCatalog.starter
        val file = File(context.filesDir, "models/verified/${model.fileName}")
        if (!file.isFile || !LocalModelDownloader.verifyFile(file, model)) {
            call.reject("Download and verify the offline model before loading it.")
            return
        }
        val contextTokens = (call.getInt("contextTokens") ?: 1024).coerceIn(256, 2048)
        Thread {
            val result = WonderNativeBridge.loadLocalModel(file.absolutePath, contextTokens)
            if (result.optBoolean("ready", false)) {
                call.resolve(JSObject().put("ok", true).put("ready", true).put("details", result.toString()))
            } else {
                call.reject(result.optString("error", "The native model runtime could not load this model."))
            }
        }.start()
    }

    @PluginMethod
    fun generate(call: PluginCall) {
        val prompt = call.getString("prompt")?.trim().orEmpty()
        if (prompt.isBlank()) {
            call.reject("Enter a prompt first.")
            return
        }
        if (prompt.length > 12000) {
            call.reject("The offline prompt is too long. Keep it under 12,000 characters.")
            return
        }
        val maxTokens = (call.getInt("maxTokens") ?: 160).coerceIn(16, 512)
        Thread {
            runCatching { WonderNativeBridge.generateLocal(prompt, maxTokens) }
                .onSuccess { call.resolve(JSObject().put("ok", true).put("text", it).put("offline", true)) }
                .onFailure { call.reject(it.message ?: "Offline generation failed.", it) }
        }.start()
    }

    @PluginMethod
    fun unloadModel(call: PluginCall) {
        call.resolve(JSObject().put("ok", WonderNativeBridge.unloadLocalModel()))
    }

    @PluginMethod
    fun gearPair(call: PluginCall) {
        val driver = call.getInt("driverTeeth") ?: 0
        val driven = call.getInt("drivenTeeth") ?: 0
        val rpm = call.getDouble("inputRpm") ?: 0.0
        val torque = call.getDouble("inputTorqueNm") ?: 0.0
        runCatching { WonderCoreBridge.gearPairJson(driver, driven, rpm, torque) }
            .onSuccess { call.resolve(JSObject().put("result", it)) }
            .onFailure { call.reject(it.message ?: "Engineering calculation failed.", it) }
    }
}
