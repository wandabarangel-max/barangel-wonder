package com.barangel.wonderai

import android.content.Context
import android.os.Handler
import android.os.Looper
import java.io.File
import java.io.FileOutputStream
import java.net.HttpURLConnection
import java.net.URL
import java.security.MessageDigest
import java.util.concurrent.Executors

/**
 * Downloads one pinned GGUF model, verifies its full SHA-256 and only then
 * moves it into the verified local-model directory. Downloaded != loaded.
 */
object LocalModelDownloader {
    private val worker = Executors.newSingleThreadExecutor()
    private val main = Handler(Looper.getMainLooper())

    private fun approvedHost(host: String): Boolean =
        host == "huggingface.co" ||
            host.endsWith(".huggingface.co") ||
            host.endsWith(".hf.co")

    fun download(
        context: Context,
        model: LocalModelAsset = LocalModelCatalog.starter,
        onProgress: (Long, Long) -> Unit,
        onFinished: (Result<File>) -> Unit
    ) {
        val appContext = context.applicationContext
        worker.execute {
            try {
                val directory = File(appContext.filesDir, "models/verified").apply { mkdirs() }
                val destination = File(directory, model.fileName)
                if (destination.isFile && destination.length() >= model.expectedBytes * 95L / 100L) {
                    val existingHash = sha256(destination)
                    if (existingHash.equals(model.sha256, ignoreCase = true)) {
                        main.post { onFinished(Result.success(destination)) }
                        return@execute
                    } else {
                        destination.delete()
                    }
                }

                val url = URL(model.sourceUrl)
                require(url.protocol == "https" && approvedHost(url.host)) {
                    "Model source must use approved HTTPS hosting"
                }
                val connection = (url.openConnection() as HttpURLConnection).apply {
                    connectTimeout = 25_000
                    readTimeout = 45_000
                    instanceFollowRedirects = true
                    setRequestProperty("User-Agent", "WonderAI-barAngel/1.0 (verified local model)")
                }
                try {
                    connection.connect()
                    require(connection.responseCode in 200..299) { "Model download failed: HTTP ${connection.responseCode}" }
                    require(approvedHost(URL(connection.url.toString()).host)) {
                        "Model download redirected to an unapproved host"
                    }
                    val temp = File(directory, model.fileName + ".part")
                    val digest = MessageDigest.getInstance("SHA-256")
                    var total = 0L
                    connection.inputStream.use { input ->
                        FileOutputStream(temp).use { output ->
                            val buffer = ByteArray(256 * 1024)
                            while (true) {
                                val count = input.read(buffer)
                                if (count < 0) break
                                total += count
                                require(total <= 150_000_000L) { "Model file exceeded the 150 MB safety limit" }
                                digest.update(buffer, 0, count)
                                output.write(buffer, 0, count)
                                main.post { onProgress(total, model.expectedBytes) }
                            }
                        }
                    }
                    require(total >= model.expectedBytes * 95L / 100L) {
                        "Model download is incomplete: received ${total} bytes"
                    }
                    val actualHash = digest.digest().joinToString("") { "%02x".format(it.toInt() and 0xff) }
                    require(actualHash.equals(model.sha256, ignoreCase = true)) {
                        "SHA-256 verification failed; the model was rejected"
                    }
                    if (!temp.renameTo(destination)) {
                        temp.copyTo(destination, overwrite = true)
                        temp.delete()
                    }
                    main.post { onFinished(Result.success(destination)) }
                } finally {
                    connection.disconnect()
                }
            } catch (error: Exception) {
                main.post { onFinished(Result.failure(error)) }
            }
        }
    }

    fun verifyFile(file: File, model: LocalModelAsset = LocalModelCatalog.starter): Boolean =
        file.isFile && file.length() == model.expectedBytes &&
            sha256(file).equals(model.sha256, ignoreCase = true)

    private fun sha256(file: File): String {
        val digest = MessageDigest.getInstance("SHA-256")
        file.inputStream().use { input ->
            val buffer = ByteArray(256 * 1024)
            while (true) {
                val count = input.read(buffer)
                if (count < 0) break
                digest.update(buffer, 0, count)
            }
        }
        return digest.digest().joinToString("") { "%02x".format(it.toInt() and 0xff) }
    }
}
