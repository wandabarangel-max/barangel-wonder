package com.barangel.wonderai

import android.content.Context
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.view.View
import android.widget.Button
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView

/** Displays bundled third-party notices and the complete Rapier Apache-2.0 license. */
object OpenSourceNoticesView {
    fun build(context: Context, panel: Int, ivory: Int, gold: Int, muted: Int): View {
        val root = LinearLayout(context).apply { orientation = LinearLayout.VERTICAL; setPadding(0, 8, 0, 8) }
        val noticeText = runCatching {
            context.assets.open("THIRD_PARTY_NOTICES.md").bufferedReader().use { it.readText() }
        }.getOrDefault("Third-party notices are not available in this build.")
        val licenseText = runCatching {
            context.assets.open("licenses/RAPIER-APACHE-2.0.txt").bufferedReader().use { it.readText() }
        }.getOrDefault("Apache-2.0 license text is not available in this build.")
        root.addView(TextView(context).apply {
            text = "OPEN-SOURCE SOFTWARE & LICENCES"
            textSize = 12f
            setTextColor(gold)
            setTypeface(typeface, Typeface.BOLD)
        })
        root.addView(TextView(context).apply {
            text = noticeText
            textSize = 11f
            setTextColor(ivory)
            setLineSpacing(2f, 1.04f)
            setPadding(0, 8, 0, 8)
        })
        val fullLicense = TextView(context).apply {
            text = licenseText
            textSize = 10f
            setTextColor(muted)
            setLineSpacing(1f, 1.0f)
            setPadding(10, 10, 10, 10)
            visibility = View.GONE
            background = GradientDrawable().apply { setColor(panel); cornerRadius = 12f }
        }
        val scroll = ScrollView(context).apply {
            addView(fullLicense)
            visibility = View.GONE
        }
        root.addView(Button(context).apply {
            text = "VIEW FULL RAPIER APACHE-2.0 LICENCE"
            isAllCaps = false
            setOnClickListener {
                val show = scroll.visibility != View.VISIBLE
                scroll.visibility = if (show) View.VISIBLE else View.GONE
                fullLicense.visibility = if (show) View.VISIBLE else View.GONE
                text = if (show) "HIDE FULL LICENCE" else "VIEW FULL RAPIER APACHE-2.0 LICENCE"
            }
        })
        root.addView(scroll, LinearLayout.LayoutParams(-1, 260))

        val filamentText = runCatching {
            context.assets.open("licenses/FILAMENT-APACHE-2.0.txt").bufferedReader().use { it.readText() }
        }.getOrDefault("Filament Apache-2.0 license text is not available in this build.")
        val filamentLicense = TextView(context).apply {
            text = filamentText
            textSize = 10f; setTextColor(muted); setLineSpacing(1f, 1.0f)
            setPadding(10, 10, 10, 10); visibility = View.GONE
            background = GradientDrawable().apply { setColor(panel); cornerRadius = 12f }
        }
        val filamentScroll = ScrollView(context).apply {
            addView(filamentLicense); visibility = View.GONE
        }
        root.addView(Button(context).apply {
            text = "VIEW FULL FILAMENT APACHE-2.0 LICENCE"
            isAllCaps = false
            setOnClickListener {
                val show = filamentScroll.visibility != View.VISIBLE
                filamentScroll.visibility = if (show) View.VISIBLE else View.GONE
                filamentLicense.visibility = if (show) View.VISIBLE else View.GONE
                text = if (show) "HIDE FILAMENT LICENCE" else "VIEW FULL FILAMENT APACHE-2.0 LICENCE"
            }
        })
        root.addView(filamentScroll, LinearLayout.LayoutParams(-1, 260))

        val llamaAndGgml = buildString {
            append("LLAMA.CPP v1.2.0 · MIT LICENSE\\n\\n")
            append(runCatching {
                context.assets.open("licenses/LLAMA-CPP-MIT.txt").bufferedReader().use { it.readText() }
            }.getOrDefault("llama.cpp MIT licence is unavailable."))
            append("\\n\\nGGML CPU BACKEND · MIT LICENSE\\n\\n")
            append(runCatching {
                context.assets.open("licenses/GGML-MIT.txt").bufferedReader().use { it.readText() }
            }.getOrDefault("ggml MIT licence is unavailable."))
            append("\\n\\nSMOLLM2 135M INSTRUCT · APACHE-2.0 LICENSE\\n\\n")
            append(runCatching {
                context.assets.open("licenses/SMOLLM2-APACHE-2.0.txt").bufferedReader().use { it.readText() }
            }.getOrDefault("SmolLM2 Apache-2.0 licence is unavailable."))
            append("\\n\\nMODEL ATTRIBUTION\\n")
            append(runCatching {
                context.assets.open("licenses/SMOLLM2-MODEL-NOTICE.md").bufferedReader().use { it.readText() }
            }.getOrDefault("SmolLM2 model attribution is unavailable."))
        }
        val llamaLicense = TextView(context).apply {
            text = llamaAndGgml
            textSize = 10f; setTextColor(muted); setLineSpacing(1f, 1.0f)
            setPadding(10, 10, 10, 10); visibility = View.GONE
            background = GradientDrawable().apply { setColor(panel); cornerRadius = 12f }
        }
        val llamaScroll = ScrollView(context).apply {
            addView(llamaLicense); visibility = View.GONE
        }
        root.addView(Button(context).apply {
            text = "VIEW FULL LLAMA.CPP, GGML + SMOLLM2 LICENCES"
            isAllCaps = false
            setOnClickListener {
                val show = llamaScroll.visibility != View.VISIBLE
                llamaScroll.visibility = if (show) View.VISIBLE else View.GONE
                llamaLicense.visibility = if (show) View.VISIBLE else View.GONE
                text = if (show) "HIDE LLAMA.CPP + GGML LICENCES" else "VIEW FULL LLAMA.CPP, GGML + SMOLLM2 LICENCES"
            }
        })
        root.addView(llamaScroll, LinearLayout.LayoutParams(-1, 260))
        return root
    }
}
