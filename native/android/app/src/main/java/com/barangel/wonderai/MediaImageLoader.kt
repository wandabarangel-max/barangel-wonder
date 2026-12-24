package com.barangel.wonderai

import android.content.Context
import android.graphics.BitmapFactory
import android.widget.ImageView
import java.io.File
import java.io.FileOutputStream
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.Executors

/**
 * Small, dependency-free image cache for the first media catalogue.
 * Network work is kept off the UI thread; files are cached privately for reuse.
 */
object MediaImageLoader {
    private val executor = Executors.newFixedThreadPool(3)
    private const val MAX_IMAGE_BYTES = 8 * 1024 * 1024
    private val allowedHosts = setOf("commons.wikimedia.org", "upload.wikimedia.org")

    fun load(context: Context, asset: MediaAsset, target: ImageView) {
        target.tag = asset.id
        executor.execute {
            try {
                val cacheDir = File(context.cacheDir, "wonder-media").apply { mkdirs() }
                val cached = File(cacheDir, "${asset.id}.image")
                if (!cached.isFile || cached.length() == 0L) {
                    val url = URL(asset.imageUrl)
                    require(url.protocol == "https" && url.host in allowedHosts) {
                        "Media source is not on the approved HTTPS host list"
                    }
                    val connection = (url.openConnection() as HttpURLConnection).apply {
                        connectTimeout = 12_000
                        readTimeout = 18_000
                        instanceFollowRedirects = true
                        setRequestProperty("User-Agent", "WonderAI-barAngel/1.0 (Android media catalogue)")
                    }
                    try {
                        connection.connect()
                        require(connection.responseCode in 200..299) { "Media request failed" }
                        require(connection.contentType?.startsWith("image/") == true) {
                            "Media source did not return an image"
                        }
                        val finalHost = URL(connection.url.toString()).host
                        require(finalHost in allowedHosts) { "Redirected media host is not approved" }
                        val temp = File(cacheDir, "${asset.id}.part")
                        connection.inputStream.use { input ->
                            FileOutputStream(temp).use { output ->
                                val buffer = ByteArray(16 * 1024)
                                var total = 0
                                while (true) {
                                    val count = input.read(buffer)
                                    if (count < 0) break
                                    total += count
                                    require(total <= MAX_IMAGE_BYTES) { "Image exceeds the 8 MB cache limit" }
                                    output.write(buffer, 0, count)
                                }
                            }
                        }
                        if (!temp.renameTo(cached)) {
                            temp.copyTo(cached, overwrite = true)
                            temp.delete()
                        }
                    } finally {
                        connection.disconnect()
                    }
                }
                val bitmap = BitmapFactory.decodeFile(cached.absolutePath)
                if (bitmap != null) {
                    target.post {
                        if (target.tag == asset.id) target.setImageBitmap(bitmap)
                    }
                }
            } catch (_: Exception) {
                // The native placeholder remains visible when offline or unavailable.
            }
        }
    }
}
