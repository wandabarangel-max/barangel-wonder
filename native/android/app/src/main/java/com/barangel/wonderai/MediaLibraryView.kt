package com.barangel.wonderai

import android.app.AlertDialog
import android.content.Context
import android.graphics.BitmapFactory
import android.net.Uri
import android.view.Gravity
import android.widget.Button
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.MediaController
import android.widget.ScrollView
import android.widget.TextView
import android.widget.VideoView
import java.io.File

/** Private offline library for user-owned or user-authorised images, video, audio and documents. */
object MediaLibraryView {
    fun build(context: Context, panel: Int, ivory: Int, gold: Int, muted: Int): LinearLayout {
        val root = LinearLayout(context).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(12, 12, 12, 12)
            setBackgroundColor(panel)
        }
        root.addView(TextView(context).apply {
            text = "PRIVATE MEDIA LIBRARY"
            textSize = 11f; setTextColor(gold)
        })
        root.addView(TextView(context).apply {
            text = "Import images, videos, audio, GLB files and documents. Files are copied into this app's private storage for offline use. Maximum 100 MB per file."
            textSize = 11f; setTextColor(muted); setPadding(0, 6, 0, 10)
        })
        val status = TextView(context).apply {
            textSize = 10f; setTextColor(muted); setPadding(0, 6, 0, 8)
        }
        val list = LinearLayout(context).apply { orientation = LinearLayout.VERTICAL }
        val scroll = ScrollView(context).apply { addView(list) }
        fun playVideo(item: SavedWonderMedia) {
            val file = File(item.localPath)
            if (!file.isFile) {
                status.text = "The saved video file is missing."
                return
            }
            val video = VideoView(context)
            video.setVideoURI(Uri.fromFile(file))
            video.setMediaController(MediaController(context))
            AlertDialog.Builder(context)
                .setTitle(item.title)
                .setView(video)
                .setPositiveButton("Close") { _, _ -> video.stopPlayback() }
                .setOnDismissListener { video.stopPlayback() }
                .show()
            video.start()
        }
        fun refresh() {
            list.removeAllViews()
            val items = WonderLocalDatabase.get(context).mediaItems()
            status.text = "${items.size} item(s) stored privately on this device."
            if (items.isEmpty()) {
                list.addView(TextView(context).apply {
                    text = "Your library is empty. Import a photo, video or learning resource to begin."
                    textSize = 12f; setTextColor(muted); setPadding(0, 12, 0, 12)
                })
            }
            items.forEach { item ->
                val row = LinearLayout(context).apply {
                    orientation = LinearLayout.HORIZONTAL
                    gravity = Gravity.CENTER_VERTICAL
                    setPadding(8, 8, 8, 8)
                    background = android.graphics.drawable.GradientDrawable().apply {
                        setColor(android.graphics.Color.rgb(10, 24, 39)); cornerRadius = 12f
                    }
                }
                if (item.kind == "image") {
                    val options = BitmapFactory.Options().apply { inJustDecodeBounds = true }
                    BitmapFactory.decodeFile(item.localPath, options)
                    val sample = maxOf(1, options.outWidth / 160, options.outHeight / 160)
                    val bitmap = BitmapFactory.decodeFile(
                        item.localPath,
                        BitmapFactory.Options().apply { inSampleSize = sample }
                    )
                    row.addView(ImageView(context).apply {
                        setImageBitmap(bitmap)
                        scaleType = ImageView.ScaleType.CENTER_CROP
                    }, LinearLayout.LayoutParams(60, 60).apply { rightMargin = 10 })
                } else {
                    row.addView(TextView(context).apply {
                        text = when (item.kind) {
                            "video" -> "▶"
                            "audio" -> "♫"
                            "model" -> "3D"
                            else -> "DOC"
                        }
                        textSize = 18f; setTextColor(gold); gravity = Gravity.CENTER
                    }, LinearLayout.LayoutParams(60, 60).apply { rightMargin = 10 })
                }
                val details = LinearLayout(context).apply { orientation = LinearLayout.VERTICAL }
                details.addView(TextView(context).apply {
                    text = item.title; textSize = 11f; setTextColor(ivory); maxLines = 2
                })
                details.addView(TextView(context).apply {
                    val size = File(item.localPath).takeIf { it.exists() }?.length() ?: 0L
                    text = "${item.kind.uppercase()} · ${"%.1f".format(size / 1_000_000.0)} MB · PRIVATE"
                    textSize = 9f; setTextColor(muted)
                })
                row.addView(details, LinearLayout.LayoutParams(0, -2, 1f))
                if (item.kind == "video") {
                    row.addView(Button(context).apply {
                        text = "PLAY"
                        setOnClickListener { playVideo(item) }
                    })
                }
                row.addView(Button(context).apply {
                    text = "REMOVE"
                    setOnClickListener {
                        AlertDialog.Builder(context)
                            .setTitle("Remove this media?")
                            .setMessage("The private copy will be deleted from this device.")
                            .setNegativeButton("Cancel", null)
                            .setPositiveButton("Remove") { _, _ ->
                                WonderMediaStore.delete(context, item)
                                refresh()
                            }.show()
                    }
                })
                list.addView(row, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = 7 })
            }
        }
        root.addView(Button(context).apply {
            text = "IMPORT IMAGE · VIDEO · AUDIO · DOCUMENT"
            setOnClickListener { (context as? MainActivity)?.pickMediaFile() }
        })
        root.addView(status)
        root.addView(scroll, LinearLayout.LayoutParams(-1, 330))
        refresh()
        return root
    }
}
