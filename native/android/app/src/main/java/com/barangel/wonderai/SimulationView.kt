package com.barangel.wonderai

import android.content.Context
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.view.Gravity
import android.view.View
import android.widget.Button
import android.widget.LinearLayout
import android.widget.SeekBar
import android.widget.TextView
import com.barangel.wonderai.core.WonderCoreBridge
import org.json.JSONObject

/** Native engineering simulation panel. Gear maths and Rapier physics run in Rust. */
object SimulationView {
    fun build(context: Context, panel: Int, ivory: Int, gold: Int, muted: Int): View {
        val root = LinearLayout(context).apply { orientation = LinearLayout.VERTICAL; setPadding(0, 8, 0, 12) }
        root.addView(label(context, "BARANGEL · RUST + RAPier 3D PHYSICS", gold, 11f, true))
        root.addView(label(context, "Engineering simulation workbench", ivory, 21f, true))
        root.addView(label(context, "Live ideal gear-train calculations and a real 3D rigid-body drop experiment powered by the Rapier physics engine.", muted, 12f))
        val card = LinearLayout(context).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(14, 14, 14, 14)
            background = GradientDrawable().apply { setColor(panel); cornerRadius = 18f; setStroke(1, Color.argb(90, 206, 170, 91)) }
        }
        card.addView(label(context, "GEAR PAIR · IDEAL KINEMATICS", gold, 12f, true))
        var driver = 20; var driven = 40; var rpm = 1200; var torque = 20
        val result = label(context, "", ivory, 14f, true)
        fun refresh() {
            runCatching {
                val data = JSONObject(WonderCoreBridge.gearPairJson(driver, driven, rpm.toDouble(), torque.toDouble()))
                if (data.has("error")) throw IllegalArgumentException(data.optString("error"))
                result.text = "Ratio: %.2f : 1\nOutput speed: %.1f rpm\nIdeal output torque: %.1f N·m\nInput power: %.1f W\nOutput direction: %s".format(
                    data.optDouble("ratio"), data.optDouble("output_rpm"), data.optDouble("ideal_output_torque_nm"),
                    data.optDouble("ideal_input_power_w"), data.optString("output_direction"))
            }.onFailure { result.text = "Simulation unavailable: ${it.message}" }
        }
        fun slider(title: String, max: Int, initial: Int, changed: (Int) -> Unit) {
            val caption = label(context, "$title: $initial", ivory, 11f, true)
            card.addView(caption)
            card.addView(SeekBar(context).apply {
                this.max = max
                progress = initial
                setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
                    override fun onProgressChanged(bar: SeekBar?, value: Int, fromUser: Boolean) {
                        val actual = value.coerceAtLeast(1)
                        caption.text = "$title: $actual"
                        changed(actual); refresh()
                    }
                    override fun onStartTrackingTouch(bar: SeekBar?) {}
                    override fun onStopTrackingTouch(bar: SeekBar?) {}
                })
            })
        }
        slider("Driver teeth", 192, driver - 8) { driver = it + 8 }
        slider("Driven teeth", 292, driven - 8) { driven = it + 8 }
        slider("Input speed (rpm)", 2999, rpm - 1) { rpm = it + 1 }
        slider("Input torque (N·m)", 199, torque - 1) { torque = it + 1 }
        card.addView(result.apply { setPadding(0, 10, 0, 0) })
        refresh()
        root.addView(card)

        val dropCard = LinearLayout(context).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(14, 14, 14, 14)
            background = GradientDrawable().apply { setColor(panel); cornerRadius = 18f; setStroke(1, Color.argb(90, 206, 170, 91)) }
        }
        dropCard.addView(label(context, "RAPIER 3D · RIGID-BODY DROP TEST", gold, 12f, true))
        dropCard.addView(label(context, "A 0.25 m radius test sphere falls under gravity onto a fixed ground collider. The Rust physics engine calculates the motion and collision response.", muted, 11f))
        val dropResult = label(context, "Choose a height and run the experiment.", ivory, 13f, true)
        var height = 3.0
        val heightLabel = label(context, "Drop height: 3.0 m", ivory, 11f, true)
        dropCard.addView(heightLabel)
        dropCard.addView(SeekBar(context).apply {
            max = 195; progress = 25
            setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
                override fun onProgressChanged(bar: SeekBar?, value: Int, fromUser: Boolean) {
                    height = 0.5 + value * 0.1
                    heightLabel.text = "Drop height: %.1f m".format(height)
                }
                override fun onStartTrackingTouch(bar: SeekBar?) {}
                override fun onStopTrackingTouch(bar: SeekBar?) {}
            })
        })
        val run = Button(context).apply {
            text = "RUN 3D PHYSICS EXPERIMENT"; isAllCaps = false
            setOnClickListener {
                runCatching {
                    val data = JSONObject(WonderCoreBridge.dropTestJson(height))
                    if (data.has("error")) throw IllegalArgumentException(data.optString("error"))
                    dropResult.text = "Simulated time: %.3f s\nImpact speed: %.3f m/s\nFinal centre height: %.3f m\nPhysics steps: %d".format(
                        data.optDouble("simulated_time_s"), data.optDouble("impact_speed_m_s"),
                        data.optDouble("final_height_m"), data.optInt("steps"))
                }.onFailure { dropResult.text = "Experiment unavailable: ${it.message}" }
            }
        }
        dropCard.addView(run)
        dropCard.addView(dropResult.apply { setPadding(0, 10, 0, 0) })
        dropCard.addView(label(context, "Educational rigid-body demonstration only. It does not calculate material fracture, deformation, certified impact strength or structural safety.", muted, 10f))
        root.addView(dropCard, LinearLayout.LayoutParams(-1, -2).apply { topMargin = 12 })
        return root
    }

    private fun label(context: Context, value: String, color: Int, size: Float, bold: Boolean = false) =
        TextView(context).apply {
            text = value; textSize = size; setTextColor(color)
            if (bold) setTypeface(typeface, Typeface.BOLD)
            gravity = Gravity.START
            setLineSpacing(2f, 1.04f)
            setPadding(0, 4, 0, 4)
        }
}
