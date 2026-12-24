package com.barangel.wonderai

import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.view.Gravity
import android.view.View
import android.widget.Button
import android.widget.LinearLayout
import android.widget.ImageView
import android.widget.TextView
import android.widget.SeekBar
import org.json.JSONObject

/**
 * Offline-first mechanical engineering and craftsmanship school.
 * Catalogue is supplied by Rust through the versioned JNI bridge.
 */
object MechanicalCraftSchoolView {
    fun build(context: Context, panel: Int, ivory: Int, gold: Int, muted: Int): View {
        val root = LinearLayout(context).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(0, 8, 0, 8)
        }
        val catalogue = runCatching {
            JSONObject(com.barangel.wonderai.core.WonderCoreBridge.mechanicalCraftCatalogJson())
        }.getOrElse {
            root.addView(text(context, "Mechanical catalogue is temporarily unavailable: ${it.message}", muted, 12f))
            return root
        }

        val hero = ImageView(context).apply {
            setImageResource(R.drawable.barangel_lab)
            scaleType = ImageView.ScaleType.CENTER_CROP
            background = GradientDrawable().apply { cornerRadius = 20f }
            clipToOutline = true
            contentDescription = "barAngel engineering and craftsmanship workshop"
        }
        root.addView(hero, LinearLayout.LayoutParams(-1, 190).apply { bottomMargin = 12 })
        root.addView(text(context, "BARANGEL MECHANICAL & CRAFT SCHOOL", gold, 11f, true))
        root.addView(text(context, catalogue.optString("philosophy"), ivory, 14f, true).apply {
            setPadding(0, 8, 0, 12)
        })
        root.addView(text(context, "FOUR LEARNING PATHWAYS", gold, 11f, true))
        val tracks = catalogue.optJSONArray("tracks")
        if (tracks != null) for (i in 0 until tracks.length()) {
            val item = tracks.optJSONObject(i) ?: continue
            root.addView(infoCard(context, item.optString("title"), item.optString("focus"), panel, ivory, muted, gold))
        }

        root.addView(text(context, "MECHANICAL ENGINEERING DOMAINS", gold, 11f, true).apply {
            setPadding(0, 18, 0, 8)
        })
        val domains = catalogue.optJSONArray("domains")
        val detail = LinearLayout(context).apply { orientation = LinearLayout.VERTICAL }
        root.addView(detail)
        if (domains != null) for (i in 0 until domains.length()) {
            val domain = domains.optJSONObject(i) ?: continue
            val title = domain.optString("title")
            val button = Button(context).apply {
                text = "${(i + 1).toString().padStart(2, '0')}  $title"
                isAllCaps = false
                textSize = 12f
                gravity = Gravity.START or Gravity.CENTER_VERTICAL
                setTextColor(ivory)
                setOnClickListener { renderDomain(context, detail, domain, panel, ivory, gold, muted) }
            }
            root.addView(button, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = 4 })
        }
        if (domains != null && domains.length() > 0) renderDomain(context, detail, domains.getJSONObject(0), panel, ivory, gold, muted)

        root.addView(text(context, "CRAFTSMANSHIP SKILLS", gold, 11f, true).apply {
            setPadding(0, 18, 0, 8)
        })
        val skills = catalogue.optJSONArray("craft_skills")
        if (skills != null) for (i in 0 until skills.length()) {
            root.addView(text(context, "•  ${skills.optString(i)}", ivory, 12f).apply {
                setPadding(4, 5, 4, 5)
            })
        }

        root.addView(text(context, "WORKSHOP CALCULATORS", gold, 11f, true).apply {
            setPadding(0, 18, 0, 8)
        })
        addMachiningCalculator(context, root, panel, ivory, gold, muted)
        addTorqueCalculator(context, root, panel, ivory, gold, muted)

        root.addView(text(context, "PROJECT LADDER · LEARN BY MAKING", gold, 11f, true).apply {
            setPadding(0, 18, 0, 8)
        })
        val projects = catalogue.optJSONArray("project_ladder")
        if (projects != null) for (i in 0 until projects.length()) {
            val project = projects.optJSONObject(i) ?: continue
            val outputs = project.optJSONArray("deliverables")
            val body = buildString {
                append("Track: ${project.optString("level")}\n")
                if (outputs != null) for (j in 0 until outputs.length()) append("• ${outputs.optString(j)}\n")
            }
            root.addView(infoCard(context, project.optString("title"), body.trim(), panel, ivory, muted, gold))
        }

        root.addView(text(context, "OPEN ENGINEERING TOOLCHAIN", gold, 11f, true).apply {
            setPadding(0, 18, 0, 8)
        })
        listOf(
            "FreeCAD · Parametric CAD" to "https://www.freecad.org/",
            "OpenModelica · System simulation" to "https://openmodelica.org/",
            "Project Chrono · Vehicle and multibody physics" to "https://projectchrono.org/",
            "OpenFOAM · Computational fluid dynamics" to "https://www.openfoam.com/",
            "OpenMechanical · Mechanical component library" to "https://github.com/pu2smj/OpenMechanical",
            "barAngel · Crank-slider Modelica source" to "https://raw.githubusercontent.com/wandabarangel-max/barangel-wonder/feature/wonder-native-core-v1/simulation/modelica/BarAngel/Mechanics/CrankSliderKinematics.mo",
            "barAngel · Generator Modelica source" to "https://raw.githubusercontent.com/wandabarangel-max/barangel-wonder/feature/wonder-native-core-v1/simulation/modelica/BarAngel/ElectricalMachines/GeneratorSynchronousFrequency.mo",
            "PlanarMechanics · Mechanism models" to "https://github.com/dzimmer/PlanarMechanics"
        ).forEach { (label, url) ->
            val button = Button(context).apply {
                text = "$label  ↗"
                isAllCaps = false
                textSize = 11f
                setOnClickListener { openHttps(context, url) }
            }
            root.addView(button)
        }

        root.addView(text(context, catalogue.optString("safety_policy"), muted, 10f).apply {
            setPadding(0, 18, 0, 8)
        })
        root.addView(text(context, catalogue.optString("source_policy"), muted, 10f))
        return root
    }

    private fun addMachiningCalculator(
        context: Context, root: LinearLayout, panel: Int, ivory: Int, gold: Int, muted: Int
    ) {
        val card = LinearLayout(context).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(13, 12, 13, 12)
            background = GradientDrawable().apply {
                setColor(panel)
                cornerRadius = 16f
                setStroke(1, Color.argb(90, 206, 170, 91))
            }
        }
        card.addView(text(context, "LATHE CUTTING-SPEED EXPLORER", gold, 12f, true))
        card.addView(text(context, "Spindle speed estimate from cutting speed and work diameter.", muted, 10f).apply {
            setPadding(0, 4, 0, 8)
        })
        var cuttingSpeed = 30
        var diameter = 40
        val speedLabel = text(context, "Cutting speed: $cuttingSpeed m/min", ivory, 11f, true)
        val diameterLabel = text(context, "Work diameter: $diameter mm", ivory, 11f, true)
        val result = text(context, "", gold, 20f, true)
        fun update() {
            speedLabel.text = "Cutting speed: $cuttingSpeed m/min"
            diameterLabel.text = "Work diameter: $diameter mm"
            val rpm = (1000.0 * cuttingSpeed / (Math.PI * diameter)).toInt()
            result.text = "Estimated spindle speed: $rpm RPM"
        }
        card.addView(speedLabel)
        card.addView(SeekBar(context).apply {
            max = 110
            progress = cuttingSpeed - 10
            setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
                override fun onProgressChanged(bar: SeekBar?, value: Int, fromUser: Boolean) {
                    cuttingSpeed = value + 10
                    update()
                }
                override fun onStartTrackingTouch(bar: SeekBar?) {}
                override fun onStopTrackingTouch(bar: SeekBar?) {}
            })
        })
        card.addView(diameterLabel.apply { setPadding(0, 7, 0, 0) })
        card.addView(SeekBar(context).apply {
            max = 190
            progress = diameter - 10
            setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
                override fun onProgressChanged(bar: SeekBar?, value: Int, fromUser: Boolean) {
                    diameter = value + 10
                    update()
                }
                override fun onStartTrackingTouch(bar: SeekBar?) {}
                override fun onStopTrackingTouch(bar: SeekBar?) {}
            })
        })
        card.addView(result.apply { setPadding(0, 8, 0, 4) })
        card.addView(text(context, "n = 1000 × V / (π × D)\nV = cutting speed (m/min); D = diameter (mm); n = RPM.", muted, 10f))
        card.addView(text(context, "Educational estimate only. Select real cutting data from the toolmaker, work material, machine limits and approved workshop procedure.", muted, 10f).apply {
            setPadding(0, 8, 0, 0)
        })
        update()
        root.addView(card, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = 8 })
    }

    private fun addTorqueCalculator(
        context: Context, root: LinearLayout, panel: Int, ivory: Int, gold: Int, muted: Int
    ) {
        val card = LinearLayout(context).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(13, 12, 13, 12)
            background = GradientDrawable().apply {
                setColor(panel)
                cornerRadius = 16f
                setStroke(1, Color.argb(90, 206, 170, 91))
            }
        }
        card.addView(text(context, "MOTOR POWER & SHAFT TORQUE", gold, 12f, true))
        var powerTenths = 150
        var speed = 1500
        val powerLabel = text(context, "Mechanical power: 15.0 kW", ivory, 11f, true)
        val speedLabel = text(context, "Shaft speed: 1500 RPM", ivory, 11f, true)
        val result = text(context, "", gold, 20f, true)
        fun update() {
            powerLabel.text = "Mechanical power: ${powerTenths / 10.0} kW"
            speedLabel.text = "Shaft speed: $speed RPM"
            val torque = 9550.0 * (powerTenths / 10.0) / speed
            result.text = "Ideal shaft torque: ${"%.2f".format(java.util.Locale.US, torque)} N·m"
        }
        card.addView(powerLabel)
        card.addView(SeekBar(context).apply {
            max = 499
            progress = powerTenths - 1
            setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
                override fun onProgressChanged(bar: SeekBar?, value: Int, fromUser: Boolean) {
                    powerTenths = value + 1
                    update()
                }
                override fun onStartTrackingTouch(bar: SeekBar?) {}
                override fun onStopTrackingTouch(bar: SeekBar?) {}
            })
        })
        card.addView(speedLabel.apply { setPadding(0, 7, 0, 0) })
        card.addView(SeekBar(context).apply {
            max = 2700
            progress = speed - 300
            setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
                override fun onProgressChanged(bar: SeekBar?, value: Int, fromUser: Boolean) {
                    speed = value + 300
                    update()
                }
                override fun onStartTrackingTouch(bar: SeekBar?) {}
                override fun onStopTrackingTouch(bar: SeekBar?) {}
            })
        })
        card.addView(result.apply { setPadding(0, 8, 0, 4) })
        card.addView(text(context, "T = 9550 × P / n\nP = mechanical power (kW); n = RPM; T = torque (N·m).", muted, 10f))
        card.addView(text(context, "Ideal steady-state relation. Real motor output depends on efficiency, load, duty, drive and operating limits.", muted, 10f).apply {
            setPadding(0, 8, 0, 0)
        })
        update()
        root.addView(card, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = 8 })
    }

    private fun renderDomain(
        context: Context,
        target: LinearLayout,
        domain: JSONObject,
        panel: Int,
        ivory: Int,
        gold: Int,
        muted: Int
    ) {
        target.removeAllViews()
        target.addView(infoCard(
            context,
            domain.optString("title"),
            domain.optString("practice"),
            panel, ivory, muted, gold
        ))
        target.addView(text(context, "TOPICS TO MASTER", gold, 10f, true).apply {
            setPadding(2, 8, 2, 4)
        })
        val topics = domain.optJSONArray("topics")
        if (topics != null) for (i in 0 until topics.length()) {
            target.addView(text(context, "✓  ${topics.optString(i)}", ivory, 11f).apply {
                setPadding(4, 4, 4, 4)
            })
        }
    }

    private fun infoCard(
        context: Context, title: String, body: String,
        panel: Int, ivory: Int, muted: Int, gold: Int
    ) = LinearLayout(context).apply {
        orientation = LinearLayout.VERTICAL
        setPadding(13, 11, 13, 11)
        background = GradientDrawable().apply {
            setColor(panel)
            cornerRadius = 16f
            setStroke(1, Color.argb(90, 206, 170, 91))
        }
        addView(text(context, title, gold, 12f, true))
        addView(text(context, body, ivory, 11f).apply { setPadding(0, 6, 0, 0) })
        layoutParams = LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = 7 }
    }

    private fun text(context: Context, value: String, color: Int, size: Float, bold: Boolean = false) =
        TextView(context).apply {
            text = value
            setTextColor(color)
            textSize = size
            if (bold) typeface = Typeface.DEFAULT_BOLD
            setLineSpacing(2f, 1.05f)
        }

    private fun openHttps(context: Context, url: String) {
        val uri = runCatching { Uri.parse(url) }.getOrNull() ?: return
        if (uri.scheme == "https" && !uri.host.isNullOrBlank()) {
            runCatching { context.startActivity(Intent(Intent.ACTION_VIEW, uri)) }
        }
    }
}
