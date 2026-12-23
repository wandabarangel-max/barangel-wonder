package com.barangel.wonderai

import android.app.Activity
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.text.InputType
import android.view.View
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.TextView
import java.util.Locale
import kotlin.math.abs

/**
 * First functional native engineering workbench.
 * These are transparent, unit-labelled formula tools, not black-box answers.
 */
object EngineeringWorkbench {
    private fun field(activity: Activity, hint: String, muted: Int, ivory: Int): EditText =
        EditText(activity).apply {
            this.hint = hint
            setHintTextColor(android.content.res.ColorStateList.valueOf(muted))
            setTextColor(ivory)
            textSize = 14f
            inputType = InputType.TYPE_CLASS_NUMBER or InputType.TYPE_NUMBER_FLAG_DECIMAL or
                InputType.TYPE_NUMBER_FLAG_SIGNED
            setSingleLine(true)
            background = GradientDrawable().apply {
                setColor(Color.rgb(9, 25, 41))
                cornerRadius = 12f
                setStroke(1, Color.rgb(67, 91, 110))
            }
            setPadding(14, 7, 14, 7)
        }

    private fun card(activity: Activity, panel: Int): LinearLayout =
        LinearLayout(activity).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(14, 13, 14, 14)
            background = GradientDrawable().apply {
                setColor(panel)
                cornerRadius = 18f
            }
            layoutParams = LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = 12 }
        }

    private fun label(activity: Activity, value: String, color: Int, size: Float = 13f) =
        TextView(activity).apply {
            text = value
            textSize = size
            setTextColor(color)
        }

    private fun calculateButton(activity: Activity, accent: Int, action: () -> Unit) =
        Button(activity).apply {
            text = "CALCULATE"
            setTextColor(Color.rgb(18, 29, 39))
            setBackgroundColor(accent)
            setOnClickListener { action() }
        }

    private fun result(activity: Activity, accent: Int) =
        TextView(activity).apply {
            text = "Enter values to calculate."
            textSize = 14f
            setTextColor(accent)
            setPadding(0, 8, 0, 0)
        }

    private fun format(value: Double, unit: String): String {
        if (!value.isFinite()) return "Check the input values."
        return String.format(Locale.US, "%.3f %s", value, unit)
    }

    fun build(
        activity: Activity,
        panel: Int,
        ivory: Int,
        accent: Int,
        muted: Int
    ): View {
        val root = LinearLayout(activity).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(0, 4, 0, 8)
        }

        // Electrical power: P = V × I.
        run {
            val box = card(activity, panel)
            box.addView(label(activity, "ELECTRICAL POWER · P = V × I", accent, 11f))
            box.addView(label(activity, "Power equals voltage multiplied by current.", ivory).apply { setPadding(0, 5, 0, 9) })
            val voltage = field(activity, "Voltage V (volts)", muted, ivory)
            val current = field(activity, "Current I (amperes)", muted, ivory)
            box.addView(voltage); box.addView(current)
            val out = result(activity, accent)
            box.addView(calculateButton(activity, accent) {
                val v = voltage.text.toString().toDoubleOrNull()
                val i = current.text.toString().toDoubleOrNull()
                out.text = if (v != null && i != null) format(v * i, "W") else "Enter valid voltage and current."
            })
            box.addView(out); root.addView(box)
        }

        // Torque: T = F × r.
        run {
            val box = card(activity, panel)
            box.addView(label(activity, "MECHANICAL TORQUE · T = F × r", accent, 11f))
            box.addView(label(activity, "Torque equals force multiplied by perpendicular arm length.", ivory).apply { setPadding(0, 5, 0, 9) })
            val force = field(activity, "Force F (newtons)", muted, ivory)
            val arm = field(activity, "Lever arm r (metres)", muted, ivory)
            box.addView(force); box.addView(arm)
            val out = result(activity, accent)
            box.addView(calculateButton(activity, accent) {
                val f = force.text.toString().toDoubleOrNull()
                val r = arm.text.toString().toDoubleOrNull()
                out.text = if (f != null && r != null) format(f * r, "N·m") else "Enter valid force and arm length."
            })
            box.addView(out); root.addView(box)
        }

        // Pressure: p = F / A.
        run {
            val box = card(activity, panel)
            box.addView(label(activity, "HYDRAULIC PRESSURE · p = F / A", accent, 11f))
            box.addView(label(activity, "Pressure is force divided by piston area.", ivory).apply { setPadding(0, 5, 0, 9) })
            val force = field(activity, "Force F (newtons)", muted, ivory)
            val area = field(activity, "Piston area A (square metres)", muted, ivory)
            box.addView(force); box.addView(area)
            val out = result(activity, accent)
            box.addView(calculateButton(activity, accent) {
                val f = force.text.toString().toDoubleOrNull()
                val a = area.text.toString().toDoubleOrNull()
                out.text = if (f != null && a != null && a > 0.0) format(f / a, "Pa") else "Area must be greater than zero."
            })
            box.addView(out); root.addView(box)
        }

        // Gear speed: n2 = n1 × z1 / z2.
        run {
            val box = card(activity, panel)
            box.addView(label(activity, "GEAR SPEED · n₂ = n₁ × z₁ / z₂", accent, 11f))
            box.addView(label(activity, "Ideal external gear pair; losses and slip are not included.", ivory).apply { setPadding(0, 5, 0, 9) })
            val rpm = field(activity, "Input speed n₁ (rpm)", muted, ivory)
            val driver = field(activity, "Driver teeth z₁", muted, ivory)
            val driven = field(activity, "Driven teeth z₂", muted, ivory)
            box.addView(rpm); box.addView(driver); box.addView(driven)
            val out = result(activity, accent)
            box.addView(calculateButton(activity, accent) {
                val n = rpm.text.toString().toDoubleOrNull()
                val z1 = driver.text.toString().toDoubleOrNull()
                val z2 = driven.text.toString().toDoubleOrNull()
                out.text = if (n != null && z1 != null && z2 != null && z1 > 0 && z2 > 0)
                    format(n * z1 / z2, "rpm") else "Tooth counts must be greater than zero."
            })
            box.addView(out); root.addView(box)
        }
        return root
    }
}
