package com.barangel.wonderai

import android.content.Context
import android.graphics.Typeface
import android.view.Gravity
import android.widget.ArrayAdapter
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.Spinner
import android.widget.TextView
import org.json.JSONObject
import java.util.UUID

/** Reusable, persistent project builder for the connected Wonder AI destinations. */
object ProjectWorkspaceView {
    fun build(
        context: Context,
        domain: String,
        heading: String,
        description: String,
        stages: List<String>,
        panel: Int,
        ivory: Int,
        gold: Int,
        muted: Int
    ): LinearLayout {
        val database = WonderLocalDatabase.get(context)
        val root = LinearLayout(context).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(12, 12, 12, 12)
            setBackgroundColor(panel)
        }
        root.addView(TextView(context).apply {
            text = heading.uppercase()
            textSize = 11f; setTextColor(gold); setTypeface(typeface, Typeface.BOLD)
        })
        root.addView(TextView(context).apply {
            text = description
            textSize = 11f; setTextColor(muted); setPadding(0, 6, 0, 12)
        })

        fun field(hintText: String, minimumLines: Int, singleLine: Boolean = false) =
            EditText(context).apply {
                hint = hintText
                setHintTextColor(muted)
                setTextColor(ivory)
                textSize = 13f
                setPadding(12, 10, 12, 10)
                minHeight = if (singleLine) 48 else minimumLines * 42
                setSingleLine(singleLine)
                if (!singleLine) {
                    this.minLines = minimumLines
                    maxLines = minimumLines + 2
                    gravity = Gravity.TOP or Gravity.START
                    inputType = android.text.InputType.TYPE_CLASS_TEXT or
                        android.text.InputType.TYPE_TEXT_FLAG_MULTI_LINE or
                        android.text.InputType.TYPE_TEXT_FLAG_CAP_SENTENCES
                }
                background = android.graphics.drawable.GradientDrawable().apply {
                    setColor(android.graphics.Color.rgb(12, 27, 43))
                    cornerRadius = 12f
                    setStroke(1, android.graphics.Color.rgb(55, 75, 96))
                }
            }

        val titleInput = field("Project title", 1, true)
        val briefInput = field("Problem, purpose or creative brief", 3)
        val notesInput = field("Ideas, design notes, calculations, resources and next actions", 5)
        val stageSpinner = Spinner(context).apply {
            adapter = ArrayAdapter(context, android.R.layout.simple_spinner_dropdown_item, stages)
        }
        var activeId: String? = null
        val status = TextView(context).apply {
            text = "Projects are saved locally on this device."
            textSize = 10f; setTextColor(muted); setPadding(0, 8, 0, 8)
        }
        val savedList = LinearLayout(context).apply { orientation = LinearLayout.VERTICAL }

        fun loadProject(project: SavedWonderProject) {
            activeId = project.id
            titleInput.setText(project.title)
            val data = runCatching { JSONObject(database.projectJson(project.id) ?: "{}") }
                .getOrDefault(JSONObject())
            briefInput.setText(data.optString("brief"))
            notesInput.setText(data.optString("notes"))
            stageSpinner.setSelection(stages.indexOf(project.stage).coerceAtLeast(0))
            status.text = "Opened project · ${project.stage}"
        }

        fun refreshProjects() {
            savedList.removeAllViews()
            val projects = database.projects(domain)
            if (projects.isEmpty()) {
                savedList.addView(TextView(context).apply {
                    text = "No saved projects in this workspace yet."
                    textSize = 11f; setTextColor(muted); setPadding(0, 8, 0, 8)
                })
            } else {
                projects.forEach { project ->
                    val row = LinearLayout(context).apply {
                        orientation = LinearLayout.HORIZONTAL
                        gravity = Gravity.CENTER_VERTICAL
                        setPadding(8, 6, 8, 6)
                        background = android.graphics.drawable.GradientDrawable().apply {
                            setColor(android.graphics.Color.rgb(10, 24, 39)); cornerRadius = 10f
                        }
                    }
                    row.addView(TextView(context).apply {
                        text = "${project.title}\n${project.stage}"
                        textSize = 11f; setTextColor(ivory)
                    }, LinearLayout.LayoutParams(0, -2, 1f))
                    row.addView(Button(context).apply {
                        text = "OPEN"
                        setOnClickListener { loadProject(project) }
                    })
                    savedList.addView(row, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = 6 })
                }
            }
            status.text = "${projects.size} saved project(s) · stored locally"
        }

        root.addView(TextView(context).apply {
            text = "CURRENT STAGE"; textSize = 10f; setTextColor(gold)
        })
        root.addView(stageSpinner, LinearLayout.LayoutParams(-1, 48))
        root.addView(titleInput, LinearLayout.LayoutParams(-1, -2).apply { topMargin = 8 })
        root.addView(briefInput, LinearLayout.LayoutParams(-1, -2).apply { topMargin = 8 })
        root.addView(notesInput, LinearLayout.LayoutParams(-1, -2).apply { topMargin = 8 })

        val actions = LinearLayout(context).apply { orientation = LinearLayout.HORIZONTAL }
        actions.addView(Button(context).apply {
            text = "SAVE PROJECT"
            setOnClickListener {
                val title = titleInput.text.toString().trim()
                if (title.isBlank()) {
                    status.text = "Enter a project title before saving."
                    return@setOnClickListener
                }
                val stage = stages.getOrElse(stageSpinner.selectedItemPosition) { stages.first() }
                val json = JSONObject()
                    .put("brief", briefInput.text.toString())
                    .put("notes", notesInput.text.toString())
                    .put("stage", stage)
                    .put("updatedAt", System.currentTimeMillis())
                    .toString()
                val id = activeId ?: UUID.randomUUID().toString()
                database.saveProject(id, title, domain, stage, json)
                activeId = id
                status.text = "Saved locally · $title"
                refreshProjects()
            }
        }, LinearLayout.LayoutParams(0, -2, 1f))
        actions.addView(Button(context).apply {
            text = "NEW"
            setOnClickListener {
                activeId = null
                titleInput.text.clear()
                briefInput.text.clear()
                notesInput.text.clear()
                stageSpinner.setSelection(0)
                status.text = "New project · enter a title and save."
            }
        })
        root.addView(actions)
        root.addView(status)

        root.addView(TextView(context).apply {
            text = "SAVED ${heading.uppercase()} PROJECTS"
            textSize = 10f; setTextColor(gold); setPadding(0, 8, 0, 6)
        })
        val savedScroll = ScrollView(context).apply { addView(savedList) }
        root.addView(savedScroll, LinearLayout.LayoutParams(-1, 190))
        refreshProjects()
        return root
    }
}
