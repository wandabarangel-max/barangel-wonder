package com.barangel.wonderai

import android.content.Context
import android.content.Intent
import android.net.Uri

/** Opens the original source page so users can inspect full attribution and terms. */
object MediaAttribution {
    fun openSource(context: Context, asset: MediaAsset) {
        val intent = Intent(Intent.ACTION_VIEW, Uri.parse(asset.sourcePage))
        context.startActivity(intent)
    }

    fun label(asset: MediaAsset): String =
        "Photo: ${asset.creator} · ${asset.licence} · Wikimedia Commons"
}
