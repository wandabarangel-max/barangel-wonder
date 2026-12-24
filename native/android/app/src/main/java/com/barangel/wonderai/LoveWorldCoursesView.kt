package com.barangel.wonderai

import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.view.View
import android.widget.Button
import android.widget.HorizontalScrollView
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import com.barangel.wonderai.core.WonderCoreBridge
import org.json.JSONObject

/**
 * One dedicated LoveWorld tab inside the existing University destination.
 * Catalogue data comes from the Rust-embedded JSON resource through JNI.
 * Official links are opened only after validating HTTPS.
 */
object LoveWorldCoursesView {
    fun build(context: Context, panel: Int, ivory: Int, gold: Int, muted: Int): View {
        val outer = LinearLayout(context).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(0, 12, 0, 8)
        }
        val heading = TextView(context).apply {
            text = "LOVEWORLD · TEACHING & TRUTH STUDIES"
            setTextColor(gold)
            textSize = 11f
            typeface = Typeface.DEFAULT_BOLD
            letterSpacing = .08f
        }
        outer.addView(heading)
        outer.addView(label(context,
            "A dedicated collection for official LoveWorld resources, Pastor Chris teachings and guided study pathways. The science-and-philosophy pathway is interdisciplinary study, not a claim that LoveWorld has published a formal course with that exact title.",
            muted, 12f
        ).apply { setPadding(0, 7, 0, 12) })

        val catalogue = runCatching {
            JSONObject(WonderCoreBridge.loveWorldCatalogJson())
        }.getOrNull()
        val courses = catalogue?.optJSONArray("courses")
        if (courses == null || courses.length() == 0) {
            outer.addView(label(context,
                "LoveWorld catalogue is not available in this build. Rebuild the Rust core with the embedded catalogue.",
                ivory, 13f
            ))
            return outer
        }

        val rows = (0 until courses.length()).mapNotNull { i -> courses.optJSONObject(i) }
        val categories = listOf("All") + rows.map { it.optString("category", "Other") }.distinct()
        val selected = arrayOf("All")
        val chips = LinearLayout(context).apply { orientation = LinearLayout.HORIZONTAL }
        val chipScroll = HorizontalScrollView(context).apply {
            isHorizontalScrollBarEnabled = false
            addView(chips)
        }
        outer.addView(chipScroll, LinearLayout.LayoutParams(-1, -2))
        val list = LinearLayout(context).apply { orientation = LinearLayout.VERTICAL }
        outer.addView(list, LinearLayout.LayoutParams(-1, -2))

        fun render() {
            list.removeAllViews()
            val visible = rows.filter { selected[0] == "All" || it.optString("category") == selected[0] }
            visible.forEach { course ->
                val card = LinearLayout(context).apply {
                    orientation = LinearLayout.VERTICAL
                    setPadding(14, 13, 14, 14)
                    background = GradientDrawable().apply {
                        setColor(panel)
                        cornerRadius = 18f
                        setStroke(1, Color.argb(110, 210, 174, 91))
                    }
                }
                card.addView(label(context, course.optString("category", "LOVEWORLD STUDY"), gold, 10f, true))
                card.addView(label(context, course.optString("title", "Study pathway"), ivory, 18f, true).apply {
                    setPadding(0, 6, 0, 5)
                })
                card.addView(label(context, course.optString("kind", "Guided study pathway"), gold, 10f))
                card.addView(label(context, course.optString("focus", ""), muted, 12f).apply {
                    setPadding(0, 7, 0, 8)
                })
                val topics = course.optJSONArray("topics")
                if (topics != null) {
                    for (i in 0 until topics.length()) {
                        card.addView(label(context, "•  " + topics.optString(i), ivory, 11f).apply {
                            setPadding(2, 3, 0, 3)
                        })
                    }
                }
                val source = course.optString("source_label", "Official resource")
                card.addView(label(context, source, muted, 10f).apply { setPadding(0, 8, 0, 5) })
                val url = course.optString("official_url", "")
                val open = Button(context).apply {
                    text = "OPEN OFFICIAL RESOURCE ↗"
                    isAllCaps = false
                    setTextColor(ivory)
                    background = GradientDrawable().apply {
                        setColor(Color.rgb(28, 65, 94))
                        cornerRadius = 24f
                        setStroke(1, gold)
                    }
                    setOnClickListener {
                        val parsed = runCatching { Uri.parse(url) }.getOrNull()
                        if (parsed?.scheme == "https" && !parsed.host.isNullOrBlank()) {
                            runCatching {
                                context.startActivity(Intent(Intent.ACTION_VIEW, parsed))
                            }
                        }
                    }
                }
                card.addView(open)
                list.addView(card, LinearLayout.LayoutParams(-1, -2).apply {
                    bottomMargin = 10
                })
            }
        }

        categories.forEach { category ->
            val chip = Button(context).apply {
                text = category
                isAllCaps = false
                textSize = 11f
                setPadding(13, 4, 13, 4)
                setOnClickListener {
                    selected[0] = category
                    chips.children().forEach { child ->
                        if (child is Button) {
                            val active = child.text.toString() == category
                            child.setTextColor(if (active) Color.rgb(7, 19, 34) else ivory)
                            child.background = pill(if (active) gold else panel, gold)
                        }
                    }
                    render()
                }
            }
            chip.setTextColor(if (category == "All") Color.rgb(7, 19, 34) else ivory)
            chip.background = pill(if (category == "All") gold else panel, gold)
            chips.addView(chip, LinearLayout.LayoutParams(-2, 42).apply {
                rightMargin = 7
            })
        }
        render()

        val sourceHeading = label(context, "OFFICIAL LOVEWORLD LIBRARY", gold, 11f, true)
            .apply { setPadding(0, 14, 0, 7) }
        outer.addView(sourceHeading)
        val sources = catalogue.optJSONArray("sources")
        if (sources != null) {
            for (i in 0 until sources.length()) {
                val source = sources.optJSONObject(i) ?: continue
                val url = source.optString("url")
                val link = Button(context).apply {
                    text = source.optString("title") + "  ↗"
                    isAllCaps = false
                    textSize = 12f
                    setTextColor(ivory)
                    setOnClickListener {
                        val parsed = runCatching { Uri.parse(url) }.getOrNull()
                        if (parsed?.scheme == "https" && !parsed.host.isNullOrBlank()) {
                            runCatching { context.startActivity(Intent(Intent.ACTION_VIEW, parsed)) }
                        }
                    }
                }
                outer.addView(link, LinearLayout.LayoutParams(-1, -2))
            }
        }
        return outer
    }

    private fun label(context: Context, value: String, color: Int, size: Float, bold: Boolean = false) =
        TextView(context).apply {
            text = value
            setTextColor(color)
            textSize = size
            if (bold) typeface = Typeface.DEFAULT_BOLD
            setLineSpacing(2f, 1.08f)
        }

    private fun pill(fill: Int, stroke: Int) = GradientDrawable().apply {
        setColor(fill)
        cornerRadius = 40f
        setStroke(1, stroke)
    }

    private fun LinearLayout.children(): List<View> =
        (0 until childCount).map { getChildAt(it) }
}
