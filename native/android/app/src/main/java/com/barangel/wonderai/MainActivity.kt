package com.barangel.wonderai

import android.app.Activity
import android.graphics.Color
import android.os.Bundle
import android.view.Gravity
import android.widget.Button
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import com.barangel.wonderai.core.WonderCoreBridge

/**
 * First native Kotlin shell. It uses Android views directly, not a WebView.
 * Feature destinations are explicit and will be implemented as native modules.
 */
class MainActivity : Activity() {
    private val ink = Color.rgb(7, 19, 34)
    private val gold = Color.rgb(229, 196, 119)
    private val ivory = Color.rgb(246, 241, 229)

    private data class Destination(val title: String, val description: String, val group: String)
    private val destinations = listOf(
        Destination("Wonder AI", "Chat, models, APIs, memory, agents and AI tools", "INTELLIGENCE"),
        Destination("barAngel Virtual University", "Courses, lessons, assessments and guided study", "LEARNING"),
        Destination("Technology & Invention", "Research, design, calculations, prototypes and manufacturing", "CREATION"),
        Destination("Workshops & Laboratories", "Practical skills, experiments, CAD, code and simulations", "CREATION"),
        Destination("AI Research Laboratory", "Models, datasets, agents and AI experiments", "INTELLIGENCE"),
        Destination("Research Centre", "Sources, investigations, notebooks and discoveries", "KNOWLEDGE"),
        Destination("barAngel Kingdom", "Institutions, service, infrastructure and mission", "WORLDS"),
        Destination("Cinematic Universe", "Stories, films, characters and visual worlds", "WORLDS"),
        Destination("Digital Universe", "Connected worlds, tools, projects and experiences", "WORLDS"),
        Destination("Media & Creation Studio", "Images, videos, visual learning and original creations", "CREATION"),
        Destination("Knowledge Library", "Saved references, documents and personal knowledge", "KNOWLEDGE"),
        Destination("SHAMAYIM", "Faith, biblical wisdom, craftsmanship and creative purpose", "FOUNDATION")
    )

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.statusBarColor = ink
        window.navigationBarColor = ink
        showHome()
    }

    private fun label(value: String, size: Float, color: Int, bold: Boolean = false) =
        TextView(this).apply {
            text = value
            textSize = size
            setTextColor(color)
            if (bold) setTypeface(typeface, android.graphics.Typeface.BOLD)
            setPadding(0, 4, 0, 4)
        }

    private fun column() = LinearLayout(this).apply {
        orientation = LinearLayout.VERTICAL
        setPadding(22, 24, 22, 28)
        setBackgroundColor(ink)
    }

    private fun showHome() {
        val body = column()
        body.addView(label("BARANGEL  ·  SHAMAYIM", 11f, gold, true))
        body.addView(label("Wonder AI", 34f, ivory, true))
        body.addView(label("One connected environment for intelligence, learning, invention, research and creation.", 15f, Color.LTGRAY))
        val core = runCatching { WonderCoreBridge.status("unknown") }
            .getOrElse { "Rust core not linked yet (" + it.javaClass.simpleName + ")" }
        body.addView(label("NATIVE CORE  ·  " + core, 10f, gold))
        body.addView(label("EXPLORE BARANGEL", 12f, gold, true).apply { setPadding(0, 22, 0, 8) })
        destinations.forEach { item ->
            val button = Button(this).apply {
                text = item.title + "\n" + item.description
                textSize = 13f
                isAllCaps = false
                gravity = Gravity.START or Gravity.CENTER_VERTICAL
                setTextColor(ivory)
                setBackgroundColor(Color.rgb(18, 43, 67))
                setPadding(18, 14, 18, 14)
                setOnClickListener { showDestination(item) }
            }
            body.addView(button, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = 10 })
        }
        body.addView(label("IMAGINE · RESEARCH · DESIGN · BUILD · TEST · IMPROVE", 10f, gold, true))
        val scroll = ScrollView(this)
        scroll.addView(body)
        setContentView(scroll)
    }

    private fun showDestination(item: Destination) {
        val body = column()
        body.addView(label("BARANGEL / " + item.group, 11f, gold, true))
        body.addView(label(item.title, 28f, ivory, true))
        body.addView(label(item.description, 15f, Color.LTGRAY))
        body.addView(label("Native feature destination. Its working screens, data and tools are being implemented as Kotlin/Rust modules; this entry screen is not presented as a completed feature.", 13f, ivory))
        body.addView(Button(this).apply {
            text = "Back to Wonder AI"
            isAllCaps = false
            setOnClickListener { showHome() }
        })
        setContentView(body)
    }
}
