package com.barangel.wonderai

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.widget.ArrayAdapter
import android.widget.Button
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.Spinner
import android.widget.TextView

/** Offline source browser for the Python AI Research Lab tools bundled by CI. */
object PythonResearchLabView {
    private val files = listOf(
        "README.md",
        "dataset_audit.py",
        "train_lora.py",
        "evaluate_lora.py",
        "export_mobile_model.py",
        "example_training.jsonl",
        "example_evaluation.jsonl",
        "requirements.txt"
    )

    fun build(context: Context, panel: Int, ivory: Int, gold: Int, muted: Int): LinearLayout {
        val root = LinearLayout(context).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(12, 12, 12, 12)
            setBackgroundColor(panel)
        }
        root.addView(TextView(context).apply {
            text = "PYTHON · AI RESEARCH WORKSPACE"
            textSize = 11f; setTextColor(gold)
        })
        root.addView(TextView(context).apply {
            text = "The Python tools and example dataset are bundled for offline study. Run training on Ubuntu/Linux or an approved GPU computer; this 4 GB Android phone is the inference and learning device, not the training server."
            textSize = 11f; setTextColor(muted); setPadding(0, 6, 0, 10)
        })
        val selector = Spinner(context)
        selector.adapter = ArrayAdapter(context, android.R.layout.simple_spinner_dropdown_item, files)
        root.addView(selector, LinearLayout.LayoutParams(-1, 48))
        val source = TextView(context).apply {
            textSize = 10f
            setTextColor(ivory)
            typeface = android.graphics.Typeface.MONOSPACE
            setTextIsSelectable(true)
            setPadding(10, 10, 10, 10)
        }
        val scroll = ScrollView(context).apply {
            addView(source)
            background = android.graphics.drawable.GradientDrawable().apply {
                setColor(android.graphics.Color.rgb(7, 18, 30)); cornerRadius = 12f
            }
        }
        fun showFile(name: String) {
            source.text = runCatching {
                context.assets.open("ai-lab/python/$name").bufferedReader().use { it.readText() }
            }.getOrElse {
                "Python source pack is not included in this APK build. Rebuild with the native-android workflow to bundle it.\n\n${it.message}"
            }
        }
        selector.onItemSelectedListener = object : android.widget.AdapterView.OnItemSelectedListener {
            override fun onItemSelected(parent: android.widget.AdapterView<*>?, view: android.view.View?, position: Int, id: Long) {
                showFile(files[position])
            }
            override fun onNothingSelected(parent: android.widget.AdapterView<*>?) {}
        }
        showFile(files.first())
        root.addView(scroll, LinearLayout.LayoutParams(-1, 360).apply { topMargin = 8 })
        root.addView(Button(context).apply {
            text = "COPY SELECTED PYTHON FILE"
            setOnClickListener {
                val clipboard = context.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
                clipboard.setPrimaryClip(ClipData.newPlainText(files[selector.selectedItemPosition], source.text))
            }
        })
        root.addView(TextView(context).apply {
            text = "Dataset: example_training.jsonl · Format: JSONL · Training: LoRA adapter starter · Runtime: separate llama.cpp GGUF inference"
            textSize = 10f; setTextColor(muted); setPadding(0, 8, 0, 0)
        })
        return root
    }
}
