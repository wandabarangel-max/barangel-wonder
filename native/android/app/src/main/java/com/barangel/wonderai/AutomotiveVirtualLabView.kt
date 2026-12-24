package com.barangel.wonderai

import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.view.View
import android.widget.Button
import android.widget.LinearLayout
import android.widget.SeekBar
import android.widget.TextView
import kotlin.math.roundToInt

/**
 * First interactive native workshop module.
 * This is a guided learning simulator, not a vehicle-specific repair manual
 * or a physically accurate multi-body / CFD / electromagnetic solver.
 */
object AutomotiveVirtualLabView {
    private data class Fault(
        val title: String,
        val symptoms: List<String>,
        val tests: List<String>,
        val causes: List<String>,
        val verify: String
    )

    fun build(context: Context, panel: Int, ivory: Int, gold: Int, muted: Int): View {
        val root = LinearLayout(context).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(0, 10, 0, 10)
        }
        root.addView(label(context, "BARANGEL VIRTUAL WORKSHOP  /  AUTOMOTIVE", gold, 10f, true))
        root.addView(label(context,
            "Explore a vehicle system by system. Inspect, disassemble, diagnose, repair, rebuild and test through guided engineering activities.",
            muted, 13f).apply { setPadding(0, 7, 0, 12) })

        val tabs = LinearLayout(context).apply { orientation = LinearLayout.HORIZONTAL }
        val content = LinearLayout(context).apply { orientation = LinearLayout.VERTICAL }
        root.addView(tabs)
        root.addView(content)

        val tabNames = listOf("CAR LAB", "FAULT FINDER", "GENERATOR")
        val tabButtons = mutableListOf<Button>()
        fun selectTab(index: Int) {
            content.removeAllViews()
            tabButtons.forEachIndexed { i, button ->
                button.background = pill(if (i == index) gold else panel, gold)
                button.setTextColor(if (i == index) Color.rgb(12, 24, 39) else ivory)
            }
            when (index) {
                0 -> buildCarLab(context, content, panel, ivory, gold, muted)
                1 -> buildFaultLab(context, content, panel, ivory, gold, muted)
                else -> buildGeneratorLab(context, content, panel, ivory, gold, muted)
            }
        }
        tabNames.forEachIndexed { i, name ->
            val button = Button(context).apply {
                text = name
                isAllCaps = false
                textSize = 10f
                setPadding(3, 4, 3, 4)
                setOnClickListener { selectTab(i) }
            }
            tabButtons += button
            tabs.addView(button, LinearLayout.LayoutParams(0, 46, 1f).apply {
                rightMargin = 5
            })
        }
        selectTab(0)

        root.addView(label(context, "VISUAL REFERENCES & VIDEO STUDY", gold, 11f, true).apply {
            setPadding(0, 18, 0, 6)
        })
        listOf(
            "Automotive engine exploded-view references" to "https://commons.wikimedia.org/w/index.php?search=automotive+engine+exploded+view&title=Special:MediaSearch&type=image",
            "Vehicle repair and engineering demonstrations" to "https://www.youtube.com/results?search_query=automotive+engineering+engine+rebuild+educational",
            "Generator design and electromagnetic induction" to "https://www.youtube.com/results?search_query=electrical+generator+design+electromagnetic+induction+educational"
        ).forEach { (title, url) ->
            val link = Button(context).apply {
                text = title + "  ↗"
                isAllCaps = false
                textSize = 12f
                setTextColor(ivory)
                setOnClickListener { openHttps(context, url) }
            }
            root.addView(link)
        }
        return root
    }

    private fun buildCarLab(context: Context, target: LinearLayout, panel: Int, ivory: Int, gold: Int, muted: Int) {
        target.addView(label(context, "01  /  VEHICLE DISASSEMBLY & REBUILD", gold, 11f, true))
        target.addView(FourStrokeEngineAnimationView(context), LinearLayout.LayoutParams(-1, 260).apply {
            bottomMargin = 10
        })
        target.addView(label(context,
            "Training sequence for a generic front-engine vehicle. Real procedures, torque values, fluids and safety steps must come from the exact vehicle service manual.",
            muted, 12f).apply { setPadding(0, 6, 0, 10) })
        val stages = listOf(
            "01 · Identify vehicle, isolate power and secure it",
            "02 · Document the baseline and inspect exterior",
            "03 · Remove covers and accessible intake components",
            "04 · Trace and disconnect labelled electrical connectors",
            "05 · Drain fluids using approved workshop procedures",
            "06 · Inspect cooling system and accessory drive",
            "07 · Expose engine and transmission assemblies",
            "08 · Separate major assemblies using rated supports",
            "09 · Study cylinder head, block and rotating assembly",
            "10 · Inspect pistons, rings, bearings and valve train",
            "11 · Measure components against service specifications",
            "12 · Reassemble in documented reverse sequence",
            "13 · Refill, prime and complete pre-start checks",
            "14 · Run simulated start-up and monitor test data"
        )
        val database = WonderLocalDatabase.get(context)
        val completed = BooleanArray(stages.size) { index ->
            database.progress("automotive-engine-rebuild-stage-$index") >= 1.0
        }
        val progressLabel = label(context, "${completed.count { it }} / ${stages.size} stages complete · SAVED ON THIS DEVICE", ivory, 12f, true)
        val progressBar = android.widget.ProgressBar(context, null, android.R.attr.progressBarStyleHorizontal).apply {
            max = stages.size
            progress = completed.count { it }
            progressTintList = android.content.res.ColorStateList.valueOf(gold)
        }
        target.addView(progressLabel)
        target.addView(progressBar, LinearLayout.LayoutParams(-1, 12).apply { bottomMargin = 10 })
        stages.forEachIndexed { index, stage ->
            val row = LinearLayout(context).apply {
                orientation = LinearLayout.HORIZONTAL
                gravity = android.view.Gravity.CENTER_VERTICAL
                setPadding(10, 8, 8, 8)
                background = GradientDrawable().apply {
                    setColor(panel)
                    cornerRadius = 14f
                    setStroke(1, Color.argb(90, 206, 170, 91))
                }
            }
            val title = label(context, stage, ivory, 11f).apply { layoutParams = LinearLayout.LayoutParams(0, -2, 1f) }
            val done = Button(context).apply {
                text = "START"
                isAllCaps = false
                textSize = 10f
                setOnClickListener {
                    completed[index] = !completed[index]
                    text = if (completed[index]) "DONE ✓" else "START"
                    database.saveProgress("automotive-engine-rebuild-stage-$index", if (completed[index]) 1.0 else 0.0)
                    val count = completed.count { it }
                    progressLabel.text = "$count / ${stages.size} stages complete · SAVED ON THIS DEVICE"
                    progressBar.progress = count
                }
            }
            row.addView(title)
            row.addView(done)
            target.addView(row, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = 6 })
        }
        target.addView(label(context, "SYSTEMS TO EXPLORE", gold, 11f, true).apply { setPadding(0, 12, 0, 6) })
        listOf(
            "Engine & timing" to "Block, head, pistons, crankshaft, camshaft, valves and timing drive.",
            "Fuel, air & ignition" to "Air path, fuel delivery, injection, spark or compression ignition.",
            "Cooling & lubrication" to "Pump, thermostat, radiator, coolant flow, oil pump and bearings.",
            "Transmission & driveline" to "Clutch, gearsets, shafts, differential and drive joints.",
            "Brakes, steering & suspension" to "Hydraulics, friction, geometry, springs, dampers and alignment.",
            "Electrical & control" to "Battery, starter, alternator, sensors, actuators, ECU and wiring."
        ).forEach { (name, detail) -> target.addView(card(context, name, detail, panel, ivory, muted, gold)) }
        target.addView(label(context,
            "Simulation status: guided disassembly checklist is interactive. A true exploded 3D car, moving parts, physics and fault injection are subsequent rendering milestones.",
            muted, 10f).apply { setPadding(0, 10, 0, 0) })
    }

    private fun buildFaultLab(context: Context, target: LinearLayout, panel: Int, ivory: Int, gold: Int, muted: Int) {
        val faults = listOf(
            Fault("ENGINE OVERHEATING",
                listOf("Temperature rises above normal","Coolant level may fall","Cooling fan may not operate"),
                listOf("Check coolant only after the engine is cold","Inspect for external leaks","Check fan command and operation","Compare thermostat, pump and radiator flow"),
                listOf("Coolant leak","Thermostat stuck closed","Cooling fan circuit fault","Water-pump or radiator restriction"),
                "Temperature stabilises under defined simulated test conditions."),
            Fault("CRANKS BUT WILL NOT START",
                listOf("Starter turns the engine","Engine does not begin running"),
                listOf("Check battery voltage and cranking speed","Check fuel delivery evidence","Check spark or injection command as applicable","Check compression and timing evidence"),
                listOf("Fuel delivery fault","Ignition fault","Sensor or ECU input fault","Low compression or timing fault"),
                "Engine starts and measured operating values meet the correct service specification."),
            Fault("BATTERY NOT CHARGING",
                listOf("Battery warning indicator","System voltage remains low while running"),
                listOf("Inspect drive belt and connections","Measure battery voltage at rest and running","Check alternator output","Check wiring voltage drop"),
                listOf("Alternator fault","Drive belt fault","Loose or corroded connection","Regulator or wiring fault"),
                "Charging output meets the vehicle manufacturer's service specification.")
        )
        var selected = 0
        var revealed = false
        val details = LinearLayout(context).apply { orientation = LinearLayout.VERTICAL }
        val heading = label(context, "", gold, 16f, true)
        val symptoms = label(context, "", ivory, 12f)
        val tests = label(context, "", ivory, 12f)
        val causes = label(context, "", muted, 12f)
        val verify = label(context, "", gold, 12f)
        val next = Button(context).apply { text = "NEXT FAULT SCENARIO"; isAllCaps = false }
        val reveal = Button(context).apply { text = "REVEAL POSSIBLE ROOT CAUSES"; isAllCaps = false }
        fun render() {
            val fault = faults[selected]
            heading.text = fault.title
            symptoms.text = "SYMPTOMS\n" + fault.symptoms.joinToString("\n") { "• $it" }
            tests.text = "DIAGNOSTIC TEST PLAN\n" + fault.tests.mapIndexed { i, s -> "${i+1}. $s" }.joinToString("\n")
            causes.text = if (revealed) "POSSIBLE CAUSES (HYPOTHESES)\n" + fault.causes.joinToString("\n") { "• $it" } else "Possible causes stay hidden until you form and test a diagnosis."
            verify.text = "REPAIR VERIFICATION\n" + fault.verify
        }
        next.setOnClickListener { selected = (selected + 1) % faults.size; revealed = false; render() }
        reveal.setOnClickListener { revealed = true; render() }
        details.addView(heading)
        details.addView(symptoms.apply { setPadding(0, 9, 0, 9) })
        details.addView(tests.apply { setPadding(0, 8, 0, 8) })
        details.addView(reveal)
        details.addView(causes.apply { setPadding(0, 10, 0, 10) })
        details.addView(verify)
        details.addView(next)
        target.addView(card(context, "DIAGNOSTIC WORKFLOW", "Symptom → hypothesis → test → evidence → root cause → repair → verification.", panel, ivory, muted, gold))
        target.addView(details)
        render()
    }

    private fun buildGeneratorLab(context: Context, target: LinearLayout, panel: Int, ivory: Int, gold: Int, muted: Int) {
        target.addView(label(context, "DESIGN A GENERATOR FROM FIRST PRINCIPLES", gold, 12f, true))
        target.addView(label(context,
            "Explore how mechanical rotation and magnetic poles determine electrical frequency. This first calculator models synchronous frequency only; it does not yet solve coil voltage, magnetic saturation, heat or mechanical strength.",
            muted, 12f).apply { setPadding(0, 7, 0, 12) })
        var poles = 4
        var rpm = 1500
        val poleValue = label(context, "Magnetic poles: $poles", ivory, 14f, true)
        val speedValue = label(context, "Rotor speed: $rpm rpm", ivory, 14f, true)
        val result = label(context, "Output frequency: ${poles * rpm / 120} Hz", gold, 22f, true)
        fun update() {
            poleValue.text = "Magnetic poles: $poles"
            speedValue.text = "Rotor speed: $rpm rpm"
            result.text = "Output frequency: ${poles * rpm / 120} Hz"
        }
        target.addView(poleValue)
        val polesRow = LinearLayout(context).apply { orientation = LinearLayout.HORIZONTAL }
        listOf(2,4,6,8,12).forEach { value ->
            val b = Button(context).apply {
                text = value.toString()
                isAllCaps = false
                setOnClickListener { poles = value; update() }
            }
            polesRow.addView(b, LinearLayout.LayoutParams(0, 44, 1f).apply { rightMargin = 3 })
        }
        target.addView(polesRow)
        target.addView(speedValue.apply { setPadding(0, 10, 0, 5) })
        val speed = SeekBar(context).apply {
            max = 2950
            progress = rpm - 50
            setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
                override fun onProgressChanged(seekBar: SeekBar?, value: Int, fromUser: Boolean) {
                    rpm = value + 50
                    update()
                }
                override fun onStartTrackingTouch(seekBar: SeekBar?) {}
                override fun onStopTrackingTouch(seekBar: SeekBar?) {}
            })
        }
        target.addView(speed)
        target.addView(result.apply { setPadding(0, 10, 0, 10) })
        target.addView(card(context, "THE SYNCHRONOUS FREQUENCY RELATION", "f = P × n / 120\n\nf = frequency in hertz\nP = number of magnetic poles\nn = rotor speed in revolutions per minute", panel, ivory, muted, gold))
        target.addView(label(context, "DESIGN SEQUENCE", gold, 11f, true).apply { setPadding(0, 12, 0, 6) })
        listOf(
            "1 · Define mechanical input and intended electrical load",
            "2 · Select rotor and stator architecture",
            "3 · Design the magnetic circuit and air gap",
            "4 · Calculate winding turns, conductor area and insulation",
            "5 · Estimate losses, efficiency and thermal limits",
            "6 · Design shaft, bearings, frame and cooling",
            "7 · Add rectification, regulation and electrical protection",
            "8 · Create CAD assembly and run electromagnetic/thermal analysis",
            "9 · Build a safe prototype and test with instruments and a controlled load"
        ).forEach { target.addView(label(context, it, ivory, 11f).apply { setPadding(0, 4, 0, 4) }) }
        target.addView(label(context,
            "Engineering note: frequency is not the same as voltage or power. Real design needs magnetic flux, winding factor, turns, resistance, losses, cooling, insulation, speed limits and protection calculations.",
            muted, 10f).apply { setPadding(0, 12, 0, 0) })
    }

    private fun card(context: Context, title: String, body: String, panel: Int, ivory: Int, muted: Int, gold: Int) =
        LinearLayout(context).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(13, 12, 13, 12)
            background = GradientDrawable().apply {
                setColor(panel)
                cornerRadius = 16f
                setStroke(1, Color.argb(95, 206, 170, 91))
            }
            addView(label(context, title, gold, 12f, true))
            addView(label(context, body, ivory, 11f).apply { setPadding(0, 6, 0, 0) })
        }.apply {
            layoutParams = LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = 8 }
        }

    private fun label(context: Context, value: String, color: Int, size: Float, bold: Boolean = false) =
        TextView(context).apply {
            text = value
            setTextColor(color)
            textSize = size
            if (bold) typeface = Typeface.DEFAULT_BOLD
            setLineSpacing(2f, 1.05f)
        }

    private fun pill(fill: Int, stroke: Int) = GradientDrawable().apply {
        setColor(fill)
        cornerRadius = 30f
        setStroke(1, stroke)
    }

    private fun openHttps(context: Context, url: String) {
        val parsed = runCatching { Uri.parse(url) }.getOrNull() ?: return
        if (parsed.scheme == "https" && !parsed.host.isNullOrBlank()) {
            runCatching { context.startActivity(Intent(Intent.ACTION_VIEW, parsed)) }
        }
    }
}
