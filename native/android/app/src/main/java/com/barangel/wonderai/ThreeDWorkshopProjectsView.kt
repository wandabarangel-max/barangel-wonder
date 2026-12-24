package com.barangel.wonderai

import android.content.Context
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.view.Gravity
import android.view.View
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView
import com.barangel.wonderai.core.WonderCoreBridge
import org.json.JSONObject

/** Offline part-by-part teardown and rebuild lessons. 3D mesh rendering is a later asset milestone. */
object ThreeDWorkshopProjectsView {
    fun build(context: Context, panel: Int, ivory: Int, gold: Int, muted: Int): View {
        val root = LinearLayout(context).apply { orientation = LinearLayout.VERTICAL; setPadding(0, 8, 0, 12) }
        val catalogue = runCatching { JSONObject(WonderCoreBridge.threeDWorkshopCatalogJson()) }.getOrElse {
            root.addView(label(context, "Workshop project packs unavailable: ${it.message}", muted, 12f))
            return root
        }
        root.addView(label(context, "BARANGEL · INTERACTIVE 3D WORKSHOP PROJECTS", gold, 11f, true))
        root.addView(label(context, catalogue.optString("purpose"), ivory, 13f))
        root.addView(NativeWorkshop3DView.build(context, panel, ivory, gold, muted), LinearLayout.LayoutParams(-1, -2).apply { topMargin = 10; bottomMargin = 10 })
        root.addView(label(context, "SELECT A MACHINE TO STUDY", gold, 11f, true).apply { setPadding(0, 12, 0, 8) })
        val detail = LinearLayout(context).apply { orientation = LinearLayout.VERTICAL }
        val projects = catalogue.optJSONArray("projects")
        if (projects == null || projects.length() == 0) {
            root.addView(label(context, "No project packs are currently available.", muted, 12f))
            return root
        }
        for (index in 0 until projects.length()) {
            val project = projects.optJSONObject(index) ?: continue
            val button = Button(context).apply {
                text = "${index + 1}. ${project.optString("title")}"
                isAllCaps = false
                gravity = Gravity.START or Gravity.CENTER_VERTICAL
                setTextColor(ivory)
                setOnClickListener { renderProject(context, detail, project, panel, ivory, gold, muted) }
            }
            root.addView(button, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = 5 })
        }
        root.addView(detail)
        renderProject(context, detail, projects.optJSONObject(0), panel, ivory, gold, muted)
        root.addView(label(context, catalogue.optString("safety"), muted, 10f).apply { setPadding(0, 14, 0, 0) })
        return root
    }

    private fun renderProject(context: Context, target: LinearLayout, project: JSONObject, panel: Int, ivory: Int, gold: Int, muted: Int) {
        target.removeAllViews()
        target.addView(label(context, project.optString("domain") + " · " + project.optString("level"), gold, 10f, true))
        target.addView(label(context, project.optString("objective"), ivory, 13f, true))
        section(context, target, "COMPONENT INSPECTION", gold)
        val parts = project.optJSONArray("components")
        if (parts != null) for (i in 0 until parts.length()) {
            val part = parts.optJSONObject(i) ?: continue
            val card = LinearLayout(context).apply {
                orientation = LinearLayout.VERTICAL
                setPadding(12, 10, 12, 10)
                background = GradientDrawable().apply { setColor(panel); cornerRadius = 13f; setStroke(1, Color.argb(70, 206, 170, 91)) }
            }
            card.addView(label(context, "${i + 1}. ${part.optString("name")}", ivory, 12f, true))
            card.addView(label(context, part.optString("function"), muted, 10f))
            val checks = part.optJSONArray("inspection_points")
            if (checks != null) for (j in 0 until checks.length()) card.addView(label(context, "• ${checks.optString(j)}", muted, 10f))
            target.addView(card, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = 6 })
        }
        sequence(context, target, "DISASSEMBLY SEQUENCE", project.optJSONArray("disassembly_steps"), ivory, gold)
        sequence(context, target, "ASSEMBLY & VERIFICATION", project.optJSONArray("assembly_steps"), ivory, gold)
        section(context, target, "FAULT DIAGNOSIS", gold)
        val faults = project.optJSONArray("fault_scenarios")
        if (faults != null) for (i in 0 until faults.length()) {
            val fault = faults.optJSONObject(i) ?: continue
            target.addView(label(context, "Symptom: ${fault.optString("symptom")}", ivory, 12f, true))
            appendList(context, target, "Possible causes", fault.optJSONArray("possible_causes"), muted)
            appendList(context, target, "Diagnostic tests", fault.optJSONArray("tests"), muted)
            target.addView(label(context, "Verification: ${fault.optString("verification")}", gold, 10f))
        }
        section(context, target, "PROJECT DELIVERABLES", gold)
        appendList(context, target, "Submit", project.optJSONArray("deliverables"), muted)
        target.addView(label(context, project.optString("simulation_scope"), muted, 10f).apply { setPadding(0, 10, 0, 0) })
        target.addView(label(context, "3D status: the native crank-slider schematic is interactive above. Project-specific GLB/CAD meshes, selectable per-part geometry and vehicle-scale exploded animations remain in development.", gold, 10f))
    }

    private fun sequence(context: Context, target: LinearLayout, title: String, items: org.json.JSONArray?, ivory: Int, gold: Int) {
        section(context, target, title, gold)
        if (items != null) for (i in 0 until items.length()) target.addView(label(context, "${i + 1}. ${items.optString(i)}", ivory, 10f))
    }
    private fun appendList(context: Context, target: LinearLayout, title: String, items: org.json.JSONArray?, muted: Int) {
        if (items == null) return
        target.addView(label(context, title, muted, 10f, true))
        for (i in 0 until items.length()) target.addView(label(context, "• ${items.optString(i)}", muted, 10f))
    }
    private fun section(context: Context, target: LinearLayout, title: String, gold: Int) {
        target.addView(label(context, title, gold, 11f, true).apply { setPadding(0, 13, 0, 6) })
    }
    private fun label(context: Context, value: String, color: Int, size: Float, bold: Boolean = false) =
        TextView(context).apply {
            text = value; textSize = size; setTextColor(color)
            if (bold) setTypeface(typeface, Typeface.BOLD)
            gravity = Gravity.START
            setLineSpacing(2f, 1.04f)
            setPadding(0, 3, 0, 3)
        }
}
