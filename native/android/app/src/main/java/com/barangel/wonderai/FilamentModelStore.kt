package com.barangel.wonderai

import android.content.Context
import android.net.Uri
import java.io.File
import java.io.FileOutputStream

/** Copies a user-selected GLB into app-private storage after basic container checks. */
object FilamentModelStore {
    private const val MAX_MODEL_BYTES = 50L * 1024L * 1024L

    fun importGlb(context: Context, uri: Uri): File {
        val directory = File(context.filesDir, "engineering-models").apply { mkdirs() }
        val target = File(directory, "imported-machine.glb")
        val temporary = File(directory, "imported-machine.glb.part")
        val input = context.contentResolver.openInputStream(uri)
            ?: error("Android could not open the selected model.")
        try {
            input.use { source ->
                FileOutputStream(temporary).use { output ->
                    val header = ByteArray(12)
                    var offset = 0
                    while (offset < header.size) {
                        val count = source.read(header, offset, header.size - offset)
                        if (count < 0) error("The selected file is too short to be a GLB model.")
                        offset += count
                    }
                    require(header.copyOfRange(0, 4).contentEquals(byteArrayOf(0x67,0x6c,0x54,0x46))) {
                        "The selected file is not a binary glTF (GLB) model."
                    }
                    val version = (header[4].toInt() and 0xff) or
                        ((header[5].toInt() and 0xff) shl 8) or
                        ((header[6].toInt() and 0xff) shl 16) or
                        ((header[7].toInt() and 0xff) shl 24)
                    require(version == 2) { "Only GLB 2.0 models are supported." }
                    val declaredSize = (header[8].toLong() and 0xff) or
                        ((header[9].toLong() and 0xff) shl 8) or
                        ((header[10].toLong() and 0xff) shl 16) or
                        ((header[11].toLong() and 0xff) shl 24)
                    require(declaredSize in 12..MAX_MODEL_BYTES) { "Model must be between 12 bytes and 50 MB." }
                    output.write(header)
                    var total = header.size.toLong()
                    val buffer = ByteArray(64 * 1024)
                    while (true) {
                        val count = source.read(buffer)
                        if (count < 0) break
                        total += count
                        require(total <= MAX_MODEL_BYTES && total <= declaredSize) {
                            "The selected GLB exceeds its declared or permitted size."
                        }
                        output.write(buffer, 0, count)
                    }
                    require(total == declaredSize) { "GLB file size does not match its header." }
                }
            }
            if (target.exists()) target.delete()
            check(temporary.renameTo(target)) { "Could not finalise the imported model." }
            return target
        } catch (error: Exception) {
            temporary.delete()
            throw error
        }
    }

    fun current(context: Context): File? =
        File(File(context.filesDir, "engineering-models"), "imported-machine.glb").takeIf { it.isFile }
}
