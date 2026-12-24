package com.barangel.wonderai

import android.content.Context
import android.net.Uri
import android.provider.OpenableColumns
import java.io.File
import java.io.FileOutputStream
import java.util.UUID

/** Copies user-selected media into app-private storage and records local metadata. */
object WonderMediaStore {
    private const val MAX_IMPORT_BYTES = 100_000_000L

    fun importUri(context: Context, uri: Uri): SavedWonderMedia {
        val resolver = context.contentResolver
        val displayName = resolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME), null, null, null)
            ?.use { cursor -> if (cursor.moveToFirst()) cursor.getString(0) else null }
            ?.takeIf { it.isNotBlank() }
            ?: "wonder-media-${System.currentTimeMillis()}"
        val mime = resolver.getType(uri).orEmpty().lowercase()
        val extension = displayName.substringAfterLast('.', "").lowercase()
        val kind = when {
            mime.startsWith("image/") -> "image"
            mime.startsWith("video/") -> "video"
            mime.startsWith("audio/") -> "audio"
            mime == "model/gltf-binary" || extension == "glb" -> "model"
            else -> "document"
        }
        val safeExtension = extension.filter { it.isLetterOrDigit() }.take(8).ifBlank { "bin" }
        val id = UUID.randomUUID().toString()
        val folder = File(context.filesDir, "media-library").apply { mkdirs() }
        val destination = File(folder, "$id.$safeExtension")
        var total = 0L
        try {
            val input = resolver.openInputStream(uri) ?: error("The selected file could not be opened.")
            input.use { source ->
                FileOutputStream(destination).use { output ->
                    val buffer = ByteArray(64 * 1024)
                    while (true) {
                        val read = source.read(buffer)
                        if (read < 0) break
                        total += read
                        require(total <= MAX_IMPORT_BYTES) {
                            "Media import exceeds the 100 MB per-file limit."
                        }
                        output.write(buffer, 0, read)
                    }
                    output.fd.sync()
                }
            }
            require(total > 0) { "The selected file is empty." }
            val item = SavedWonderMedia(
                id = id,
                title = displayName.take(160),
                kind = kind,
                localPath = destination.absolutePath,
                source = "user-import",
                license = "user-confirmed-rights"
            )
            WonderLocalDatabase.get(context).saveMediaItem(item)
            return item
        } catch (error: Throwable) {
            destination.delete()
            throw error
        }
    }

    fun delete(context: Context, item: SavedWonderMedia) {
        File(item.localPath).delete()
        WonderLocalDatabase.get(context).deleteMediaItem(item.id)
    }
}
