package com.barangel.wonderai

import android.content.Context
import android.os.Handler
import android.os.Looper
import java.io.File
import java.io.FileOutputStream
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.Executors

data class MediaPackFile(
    val fileName: String,
    val title: String,
    val creator: String,
    val licence: String,
    val sourcePage: String,
    val downloadUrl: String,
    val estimatedBytes: Long
)

/**
 * Downloads a real, openly licensed African engineering photo collection.
 * Files live in app-private storage and are available offline after download.
 */
object MediaPackDownloader {
    private val worker = Executors.newSingleThreadExecutor()
    private val main = Handler(Looper.getMainLooper())
    private val allowedHosts = setOf("commons.wikimedia.org", "upload.wikimedia.org")

    val africanEngineeringPack = listOf(
        MediaPackFile(
            "welding-instructor.jpg", "Welding with an instructor", "Rwebogora", "CC BY-SA 4.0",
            "https://commons.wikimedia.org/wiki/File:Welding_with_an_instructor.jpg",
            "https://commons.wikimedia.org/wiki/Special:FilePath/Welding_with_an_instructor.jpg",
            15_010_000L
        ),
        MediaPackFile(
            "solar-panel-installer.jpg", "Solar panel installer", "Benjamin Blessing", "CC BY-SA 4.0",
            "https://commons.wikimedia.org/wiki/File:Solar_panel_installer.jpg",
            "https://commons.wikimedia.org/wiki/Special:FilePath/Solar_panel_installer.jpg",
            17_850_000L
        ),
        MediaPackFile(
            "solar-irrigation.jpg", "Solar-powered irrigation", "SMMIMAGES", "CC BY-SA 4.0",
            "https://commons.wikimedia.org/wiki/File:SOLAR_POWER_IRRIGATION_RICE_FARMING.jpg",
            "https://commons.wikimedia.org/wiki/Special:FilePath/SOLAR_POWER_IRRIGATION_RICE_FARMING.jpg",
            15_280_000L
        ),
        MediaPackFile(
            "uganda-construction-engineers.jpg", "Engineers at a construction site", "Manu4ster", "CC BY-SA 4.0",
            "https://commons.wikimedia.org/wiki/File:Engineers_at_the_Construction_Site_05.jpg",
            "https://commons.wikimedia.org/wiki/Special:FilePath/Engineers_at_the_Construction_Site_05.jpg",
            6_470_000L
        )
    )

    val estimatedPackBytes: Long = africanEngineeringPack.sumOf { it.estimatedBytes }

    fun download(
        context: Context,
        onProgress: (Long, Long) -> Unit,
        onFinished: (Result<File>) -> Unit
    ) {
        val appContext = context.applicationContext
        worker.execute {
            try {
                val directory = File(appContext.filesDir, "media-packs/african-engineering").apply { mkdirs() }
                var completed = 0L
                for (asset in africanEngineeringPack) {
                    val destination = File(directory, asset.fileName)
                    if (!destination.isFile || destination.length() < (asset.estimatedBytes * 9L / 10L)) {
                        val url = URL(asset.downloadUrl)
                        require(url.protocol == "https" && url.host in allowedHosts) {
                            "Unapproved media source"
                        }
                        val connection = (url.openConnection() as HttpURLConnection).apply {
                            connectTimeout = 20_000
                            readTimeout = 30_000
                            instanceFollowRedirects = true
                            setRequestProperty("User-Agent", "WonderAI-barAngel/1.0 (offline media pack)")
                        }
                        try {
                            connection.connect()
                            require(connection.responseCode in 200..299) { "Download failed: ${asset.title}" }
                            require(connection.contentType?.startsWith("image/") == true) {
                                "The source did not return an image: ${asset.title}"
                            }
                            require(URL(connection.url.toString()).host in allowedHosts) {
                                "Media redirect host is not approved"
                            }
                            val temp = File(directory, asset.fileName + ".part")
                            connection.inputStream.use { input ->
                                FileOutputStream(temp).use { output ->
                                    val buffer = ByteArray(64 * 1024)
                                    var bytes = 0L
                                    while (true) {
                                        val count = input.read(buffer)
                                        if (count < 0) break
                                        bytes += count
                                        require(bytes <= 25_000_000L) { "Media file exceeds the per-file safety limit" }
                                        output.write(buffer, 0, count)
                                        val current = completed + bytes
                                        main.post { onProgress(current, estimatedPackBytes) }
                                    }
                                }
                            }
                            require(temp.length() >= (asset.estimatedBytes * 9L / 10L)) { "Downloaded media file is incomplete or unexpectedly small" }
                            if (!temp.renameTo(destination)) {
                                temp.copyTo(destination, overwrite = true)
                                temp.delete()
                            }
                        } finally {
                            connection.disconnect()
                        }
                    }
                    completed += destination.length()
                    main.post { onProgress(completed, estimatedPackBytes) }
                }

                val attribution = buildString {
                    appendLine("Wonder AI · African Engineering Media Pack")
                    appendLine("Downloaded for offline learning. Original photographs remain under their stated licences.")
                    appendLine()
                    africanEngineeringPack.forEach { asset ->
                        appendLine(asset.title)
                        appendLine("Creator: ${asset.creator}")
                        appendLine("Licence: ${asset.licence}")
                        appendLine("Source: ${asset.sourcePage}")
                        appendLine()
                    }
                }
                File(directory, "ATTRIBUTION.txt").writeText(attribution)
                main.post { onFinished(Result.success(directory)) }
            } catch (error: Exception) {
                main.post { onFinished(Result.failure(error)) }
            }
        }
    }
}
