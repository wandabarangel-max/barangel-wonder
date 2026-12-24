package com.barangel.wonderai

import android.app.Activity
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.view.Gravity
import android.view.View
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.ImageView
import android.widget.ScrollView
import android.widget.TextView
import android.widget.Toast
import com.barangel.wonderai.core.WonderCoreBridge

/**
 * Native Android dashboard. No WebView is used here.
 * Kotlin owns Android view/lifecycle integration; product rules and data belong
 * in the Rust core behind WonderCoreBridge.
 */
class MainActivity : Activity() {
    private val ink = Color.rgb(7, 19, 34)
    private val panel = Color.rgb(17, 39, 61)
    private val panelRaised = Color.rgb(24, 53, 78)
    private val gold = Color.rgb(229, 190, 105)
    private val ivory = Color.rgb(246, 241, 229)
    private val muted = Color.rgb(181, 194, 205)
    companion object { private const val REQUEST_WORKSHOP_GLB = 4102; private const val REQUEST_MEDIA_LIBRARY = 4103 }

    private data class Destination(val id: String, val title: String, val description: String, val group: String)
    private var activeDestinationId: String = "wonder"
    private val destinations = listOf(
        Destination("wonder", "Wonder AI", "Chat, models, APIs, memory, agents and AI tools", "INTELLIGENCE"),
        Destination("university", "barAngel Virtual University", "Courses, lessons, assessments and guided study", "LEARNING"),
        Destination("technology", "Technology & Invention", "Research, design, calculations, prototypes and manufacturing", "CREATION"),
        Destination("workshops", "Workshops & Laboratories", "Practical skills, experiments, CAD, code and simulations", "CREATION"),
        Destination("ai-lab", "AI Research Laboratory", "Models, datasets, agents and AI experiments", "INTELLIGENCE"),
        Destination("research", "Research Centre", "Sources, investigations, notebooks and discoveries", "KNOWLEDGE"),
        Destination("kingdom", "barAngel Kingdom", "Institutions, service, infrastructure and mission", "WORLDS"),
        Destination("cinematic", "Cinematic Universe", "Stories, films, characters and visual worlds", "WORLDS"),
        Destination("digital", "Digital Universe", "Connected worlds, tools, projects and experiences", "WORLDS"),
        Destination("creation", "Media & Creation Studio", "Images, videos, visual learning and original creations", "CREATION"),
        Destination("library", "Knowledge Library", "Saved references, documents and personal knowledge", "KNOWLEDGE"),
        Destination("shamayim", "SHAMAYIM", "Faith, biblical wisdom, craftsmanship and creative purpose", "FOUNDATION")
    )

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.statusBarColor = ink
        window.navigationBarColor = ink
        showHome()
    }

    /** Open Android's document picker for user-owned glTF binary models. */
    fun pickWorkshopGlb() {
        val intent = Intent(Intent.ACTION_OPEN_DOCUMENT).apply {
            addCategory(Intent.CATEGORY_OPENABLE)
            type = "*/*"
            putExtra(Intent.EXTRA_MIME_TYPES, arrayOf(
                "model/gltf-binary", "application/octet-stream", "application/gltf-buffer"
            ))
        }
        startActivityForResult(intent, REQUEST_WORKSHOP_GLB)
    }

    fun pickMediaFile() {
        android.app.AlertDialog.Builder(this)
            .setTitle("Import media into Wonder AI?")
            .setMessage("Only import files you own or have permission to use. Files are copied into this app's private storage and remain on this device. The limit is 100 MB per file.")
            .setNegativeButton("Cancel", null)
            .setPositiveButton("Choose file") { _, _ ->
                val intent = Intent(Intent.ACTION_OPEN_DOCUMENT).apply {
                    addCategory(Intent.CATEGORY_OPENABLE)
                    type = "*/*"
                    putExtra(Intent.EXTRA_MIME_TYPES, arrayOf(
                        "image/*", "video/*", "audio/*", "application/pdf",
                        "text/plain", "model/gltf-binary"
                    ))
                }
                startActivityForResult(intent, REQUEST_MEDIA_LIBRARY)
            }.show()
    }

    @Deprecated("Android document-picker callback retained for minSdk compatibility")
    override fun onActivityResult(requestCode: Int, resultCode: Int, data: android.content.Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (resultCode != RESULT_OK) return
        val uri: Uri = data?.data ?: return
        when (requestCode) {
            REQUEST_WORKSHOP_GLB -> runCatching { FilamentModelStore.importGlb(this, uri) }
                .onSuccess {
                    Toast.makeText(this, "GLB imported into your private engineering library.", Toast.LENGTH_LONG).show()
                    showDestination(destinations.first { it.id == "workshops" })
                }
                .onFailure {
                    Toast.makeText(this, "Model import failed: ${it.message}", Toast.LENGTH_LONG).show()
                }
            REQUEST_MEDIA_LIBRARY -> runCatching { WonderMediaStore.importUri(this, uri) }
                .onSuccess { item ->
                    Toast.makeText(this, "Added ${item.title} to your private media library.", Toast.LENGTH_LONG).show()
                    destinations.firstOrNull { it.id == activeDestinationId }?.let { showDestination(it) }
                }
                .onFailure {
                    Toast.makeText(this, "Media import failed: ${it.message}", Toast.LENGTH_LONG).show()
                }
        }
    }

    private fun background(color: Int, radius: Float = 18f) = GradientDrawable().apply {
        setColor(color)
        cornerRadius = radius
    }

    private fun text(value: String, size: Float, color: Int, bold: Boolean = false) =
        TextView(this).apply {
            text = value
            textSize = size
            setTextColor(color)
            if (bold) setTypeface(typeface, Typeface.BOLD)
            setLineSpacing(2f, 1.04f)
        }

    private fun column(pad: Int = 20) = LinearLayout(this).apply {
        orientation = LinearLayout.VERTICAL
        setPadding(pad, 20, pad, 28)
        setBackgroundColor(ink)
    }

    private fun addCard(parent: LinearLayout, title: String, description: String, action: (() -> Unit)? = null) {
        val card = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(16, 15, 16, 15)
            background = background(panel)
            if (action != null) {
                isClickable = true
                isFocusable = true
                setOnClickListener { action() }
            }
        }
        card.addView(text(title, 16f, ivory, true))
        card.addView(text(description, 12f, muted).apply { setPadding(0, 5, 0, 0) })
        parent.addView(card, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = 10 })
    }

    private fun addHeading(parent: LinearLayout, value: String) {
        parent.addView(text(value, 11f, gold, true).apply {
            letterSpacing = 0.12f
            setPadding(0, 20, 0, 9)
        })
    }


    /** Persistent five-destination navigation, with the page body independently scrollable. */
    private fun shell(body: LinearLayout) {
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(ink)
        }
        val scroll = ScrollView(this).apply {
            setBackgroundColor(ink)
            isFillViewport = true
            addView(body)
        }
        root.addView(scroll, LinearLayout.LayoutParams(-1, 0, 1f))

        val navigation = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            setPadding(5, 5, 5, 5)
            setBackgroundColor(panel)
        }
        val destinationsForNav = listOf(
            "HOME" to null,
            "LEARN" to destinations[1],
            "BUILD" to destinations[2],
            "AI LAB" to destinations[4],
            "LIBRARY" to destinations[10]
        )
        destinationsForNav.forEach { (label, destination) ->
            val button = Button(this).apply {
                text = label
                textSize = 9f
                isAllCaps = false
                setTextColor(gold)
                setPadding(1, 3, 1, 3)
                setBackgroundColor(panel)
                setOnClickListener {
                    if (destination == null) showHome() else showDestination(destination)
                }
            }
            navigation.addView(button, LinearLayout.LayoutParams(0, 48, 1f))
        }
        root.addView(navigation, LinearLayout.LayoutParams(-1, 56))
        setContentView(root)
    }

    private fun showHome() {
        val body = column()
        val hero = ImageView(this).apply { setImageResource(R.drawable.hero_tech); scaleType = ImageView.ScaleType.CENTER_CROP; contentDescription = "Wonder AI technology environment" }
        body.addView(hero, LinearLayout.LayoutParams(-1, 190).apply { bottomMargin = 16 })
        body.addView(text("BARANGEL  ·  SHAMAYIM", 11f, gold, true))
        body.addView(text("Wonder AI", 34f, ivory, true).apply { setPadding(0, 5, 0, 2) })
        body.addView(text("INTELLIGENCE  /  LEARNING  /  INVENTION  /  CREATION", 9f, muted, true))
        body.addView(text(
            "One connected environment for building knowledge, developing technology and creating new possibilities.",
            14f, ivory
        ).apply { setPadding(0, 13, 0, 15) })

        val coreStatus = runCatching { WonderCoreBridge.status("unknown") }
            .getOrElse { "Core connection unavailable: ${it.javaClass.simpleName}" }
        val statusCard = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(16, 14, 16, 14)
            background = background(panelRaised)
        }
        statusCard.addView(text("WONDER CORE", 10f, gold, true))
        statusCard.addView(text(coreStatus, 12f, ivory).apply { setPadding(0, 5, 0, 0) })
        body.addView(statusCard)

        addHeading(body, "YOUR WORKSPACE")
        addCard(body, "Continue with Wonder AI", "AI workspace · model manager · provider connections") {
            showDestination(destinations.first())
        }
        addCard(body, "Learn & master a skill", "Virtual University · engineering · African craft · practical courses") {
            showDestination(destinations[1])
        }
        addCard(body, "Imagine and build", "Technology · invention lifecycle · design · calculations · prototypes") {
            showDestination(destinations[2])
        }
        addCard(body, "Enter the laboratories", "Workshop practice · CAD · simulations · AI experiments") {
            showDestination(destinations[3])
        }

        addHeading(body, "AFRICAN ENGINEERING · VISUAL FIELD LIBRARY")
        addMediaShelf(body)

        addHeading(body, "ALL BARANGEL SPACES")
        destinations.drop(4).forEach { item ->
            addCard(body, item.title, item.description) { showDestination(item) }
        }
        body.addView(text("IMAGINE  ·  RESEARCH  ·  DESIGN  ·  BUILD  ·  TEST  ·  IMPROVE", 9f, gold, true)
            .apply { setPadding(0, 12, 0, 0) })
        shell(body)
    }




    /** User-controlled download of a genuine high-resolution offline media pack. */


    /** Persistent research notebook backed by the local SQLite workspace. */
    private fun addResearchNotebook(parent: LinearLayout) {
        val database = WonderLocalDatabase.get(this)
        val title = EditText(this).apply {
            hint = "Research note title"
            setTextColor(ivory); setHintTextColor(muted); textSize = 14f
        }
        val body = EditText(this).apply {
            hint = "Record observations, sources, calculations, assumptions and open questions…"
            setTextColor(ivory); setHintTextColor(muted); textSize = 13f
            minLines = 4; gravity = Gravity.TOP
        }
        parent.addView(title, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = 7 })
        parent.addView(body, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = 7 })
        val status = text("Notes are stored locally on this device.", 10f, muted)
        parent.addView(Button(this).apply {
            text = "SAVE RESEARCH NOTE"
            setOnClickListener {
                val noteTitle = title.text.toString().trim()
                val noteBody = body.text.toString().trim()
                if (noteTitle.isBlank() || noteBody.isBlank()) {
                    status.text = "Enter a title and note before saving."
                } else {
                    database.saveNote(java.util.UUID.randomUUID().toString(), "research", "main",
                        "# $noteTitle\\n\\n$noteBody")
                    title.text.clear(); body.text.clear()
                    status.text = "Saved locally · ${database.notes("research", "main").size} research notes"
                    renderResearchNotes(parent, database)
                }
            }
        })
        parent.addView(status)
        renderResearchNotes(parent, database)
    }

    private fun renderResearchNotes(parent: LinearLayout, database: WonderLocalDatabase) {
        parent.findViewWithTag<LinearLayout>("research-note-list")?.let { parent.removeView(it) }
        val list = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            tag = "research-note-list"
        }
        database.notes("research", "main").forEach { (_, note) ->
            val card = LinearLayout(this).apply {
                orientation = LinearLayout.VERTICAL
                setPadding(12, 10, 12, 10)
                background = background(panel)
            }
            card.addView(text(note, 11f, ivory))
            list.addView(card, LinearLayout.LayoutParams(-1, -2).apply { topMargin = 6 })
        }
        parent.addView(list)
    }

    /** Verified first-model download; loading/inference remains a separate state. */
    private fun addLocalModelDownload(parent: LinearLayout) {
        val model = LocalModelCatalog.starter
        val box = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(14, 13, 14, 14)
            background = background(panel)
        }
        box.addView(text("LOCAL MODEL 001 · ${model.quantisation}", 11f, gold, true))
        box.addView(text(model.displayName, 17f, ivory, true).apply { setPadding(0, 6, 0, 4) })
        box.addView(text(
            "Download: about 100.6 MiB · License: ${model.license}\n${model.estimatedRam}\nRuntime: llama.cpp v1.2.0 · CPU inference",
            11f, muted
        ).apply { setPadding(0, 0, 0, 10) })
        val status = text("Not installed · pinned SHA-256 verification required", 11f, muted)
        val modelFile = java.io.File(filesDir, "models/verified/${model.fileName}")
        val button = Button(this).apply {
            text = if (modelFile.isFile) "VERIFY & LOAD OFFLINE MODEL" else "DOWNLOAD ~100 MB OFFLINE MODEL"
        }

        fun loadVerifiedModel(file: java.io.File) {
            button.isEnabled = false
            button.text = "VERIFYING & LOADING MODEL…"
            status.text = "Checking exact file size and SHA-256 before allocating model memory."
            Thread {
                val result = runCatching {
                    check(LocalModelDownloader.verifyFile(file, model)) {
                        "The saved model failed its exact size or SHA-256 check. Download it again."
                    }
                    val activityManager = getSystemService(android.content.Context.ACTIVITY_SERVICE) as android.app.ActivityManager
                    val memoryInfo = android.app.ActivityManager.MemoryInfo()
                    activityManager.getMemoryInfo(memoryInfo)
                    val availableMiB = memoryInfo.availMem / (1024L * 1024L)
                    check(availableMiB >= 750L) {
                        "Only $availableMiB MiB RAM is currently available. Close other apps and retry; the offline model needs at least 750 MiB free."
                    }
                    val loaded = WonderNativeBridge.loadLocalModel(file.absolutePath, 1024)
                    check(loaded.optBoolean("ready", false)) {
                        loaded.optString("error", "llama.cpp could not load the model.")
                    }
                    loaded
                }
                runOnUiThread {
                    button.isEnabled = true
                    if (result.isSuccess) {
                        val details = result.getOrThrow()
                        button.text = "OFFLINE MODEL READY · UNLOAD"
                        status.text = "Loaded in RAM · ${details.optString("model")} · context ${details.optInt("context_tokens")} tokens"
                        button.setOnClickListener {
                            button.isEnabled = false
                            Thread {
                                val unloaded = WonderNativeBridge.unloadLocalModel()
                                runOnUiThread {
                                    button.isEnabled = true
                                    button.text = "LOAD VERIFIED OFFLINE MODEL"
                                    status.text = if (unloaded) "Model unloaded · memory released." else "Model unload requested."
                                    button.setOnClickListener { loadVerifiedModel(file) }
                                }
                            }.start()
                        }
                    } else {
                        button.text = "VERIFY & LOAD OFFLINE MODEL"
                        status.text = "Model not loaded: ${result.exceptionOrNull()?.message ?: "unknown error"}"
                    }
                }
            }.start()
        }

        fun beginDownload() {
            button.isEnabled = false
            button.text = "DOWNLOADING MODEL…"
            status.text = "Connecting to the pinned Hugging Face model revision…"
            LocalModelDownloader.download(
                this,
                model,
                { done, total ->
                    status.text = String.format(
                        java.util.Locale.US,
                        "Downloaded %.1f / %.1f MB",
                        done / 1_000_000.0,
                        total / 1_000_000.0
                    )
                },
                { outcome ->
                    button.isEnabled = true
                    if (outcome.isSuccess) {
                        val file = outcome.getOrThrow()
                        button.text = "VERIFY & LOAD OFFLINE MODEL"
                        status.text = "Downloaded and SHA-256 verified. Load it into RAM when ready."
                        button.setOnClickListener { loadVerifiedModel(file) }
                    } else {
                        button.text = "RETRY MODEL DOWNLOAD"
                        status.text = "Model rejected or download failed: " +
                            (outcome.exceptionOrNull()?.message ?: "unknown error")
                        button.setOnClickListener { beginDownload() }
                    }
                }
            )
        }

        if (!WonderNativeBridge.localInferenceSupported) {
            button.isEnabled = false
            button.text = "64-BIT DEVICE REQUIRED"
            status.text = "Local GGUF inference requires arm64-v8a or x86_64. Remote AI chat remains available."
        } else if (WonderNativeBridge.isLocalModelReady) {
            button.text = "OFFLINE MODEL READY · UNLOAD"
            status.text = "Loaded in RAM · available for offline chat."
            button.setOnClickListener {
                button.isEnabled = false
                Thread {
                    val unloaded = WonderNativeBridge.unloadLocalModel()
                    runOnUiThread {
                        button.isEnabled = true
                        button.text = "LOAD VERIFIED OFFLINE MODEL"
                        status.text = if (unloaded) "Model unloaded · memory released." else "Model unload requested."
                        button.setOnClickListener { loadVerifiedModel(modelFile) }
                    }
                }.start()
            }
        } else {
            button.setOnClickListener {
                if (modelFile.isFile) loadVerifiedModel(modelFile) else {
                    android.app.AlertDialog.Builder(this@MainActivity)
                        .setTitle("Download the first Wonder AI model?")
                        .setMessage("This downloads approximately 100.6 MiB and uses additional storage. Wi-Fi is recommended. The exact file size and SHA-256 are checked before loading. CPU inference uses a limited 1024-token context to protect phone memory.")
                        .setNegativeButton("Not now", null)
                        .setPositiveButton("Download model") { _, _ -> beginDownload() }
                        .show()
                }
            }
        }
        box.addView(button)
        box.addView(status.apply { setPadding(0, 8, 0, 0) })
        parent.addView(box, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = 12 })
    }

    private fun addMediaPackDownload(parent: LinearLayout) {
        val panelBox = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(14, 12, 14, 14)
            background = background(panel)
        }
        panelBox.addView(text("AFRICAN ENGINEERING FIELD LIBRARY", 12f, gold, true))
        panelBox.addView(text(
            "Four high-resolution photographs: welding instruction in Tanzania, solar installation in Nigeria, solar irrigation, and structural engineering in Uganda. Approx. 54.6 MB.",
            12f, ivory
        ).apply { setPadding(0, 7, 0, 10) })
        val status = text("Not downloaded · network required once", 11f, muted)
        val button = Button(this).apply {
            text = "DOWNLOAD 54.6 MB FOR OFFLINE USE"
            setOnClickListener {
                android.app.AlertDialog.Builder(this@MainActivity)
                    .setTitle("Download offline engineering media?")
                    .setMessage("This pack uses approximately 54.6 MB of data and phone storage. Wi-Fi is recommended. The photographs will remain inside Wonder AI for offline lessons.")
                    .setNegativeButton("Not now", null)
                    .setPositiveButton("Download") { _, _ ->
                        beginMediaPackDownload(this, status)
                    }
                    .show()
            }
        }
        panelBox.addView(button)
        panelBox.addView(status.apply { setPadding(0, 8, 0, 0) })
        parent.addView(panelBox, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = 12 })
    }

    private fun beginMediaPackDownload(button: Button, status: TextView) {
        button.isEnabled = false
        button.text = "DOWNLOADING MEDIA…"
        status.text = "Preparing downloads…"
        MediaPackDownloader.download(
            this,
            { done, total ->
                status.text = String.format(
                    java.util.Locale.US,
                    "Saved %.1f MB of %.1f MB",
                    done / 1_000_000.0,
                    total / 1_000_000.0
                )
            },
            { outcome ->
                button.isEnabled = true
                if (outcome.isSuccess) {
                    button.text = "MEDIA PACK READY · DOWNLOAD AGAIN"
                    status.text = "Available offline in Wonder AI · app-private media library"
                } else {
                    button.text = "RETRY MEDIA PACK DOWNLOAD"
                    status.text = "Download paused or failed: " + (outcome.exceptionOrNull()?.message ?: "unknown error")
                }
            }
        )
    }

    /**
     * Reads the canonical course list from Rust through JNI and renders it
     * natively. The source of truth remains the repository curriculum JSON.
     */
    private fun addCourseCatalog(parent: LinearLayout) {
        addHeading(parent, "COURSE CATALOGUE · OFFLINE")
        val courses = runCatching { org.json.JSONArray(WonderCoreBridge.courseCatalogJson()) }.getOrNull()
        if (courses == null || courses.length() == 0) {
            addCard(parent, "Course catalogue unavailable",
                "The native Rust library could not return the embedded course catalogue on this build.")
            return
        }
        val database = WonderLocalDatabase.get(this)
        for (index in 0 until minOf(courses.length(), 30)) {
            val course = courses.optJSONObject(index) ?: continue
            val id = course.optString("id").ifBlank { "course-$index" }
            val title = course.optString("title", "Untitled course")
            val level = course.optString("level", "Guided learning")
            val domain = course.optString("domain", "Multidisciplinary")
            val progress = database.progress("course:$id")
            val status = if (progress >= 1.0) "Completed" else if (progress > 0.0) "In progress" else "Not started"
            addCard(parent, title, "$level · $domain · $status · Offline") {
                showCourseDetail(id, title, level, domain)
            }
        }
    }

    private fun showCourseDetail(courseId: String, title: String, level: String, domain: String) {
        val body = column()
        body.addView(text("BARANGEL UNIVERSITY  /  COURSE", 10f, gold, true))
        body.addView(text(title, 27f, ivory, true).apply { setPadding(0, 8, 0, 6) })
        body.addView(text("$level · $domain", 13f, muted))
        val database = WonderLocalDatabase.get(this)
        val curriculum = runCatching { org.json.JSONObject(WonderCoreBridge.curriculumJson()) }.getOrNull()
        val curriculumRows = curriculum?.optJSONArray("courses")
        var selectedCourse: org.json.JSONObject? = null
        if (curriculumRows != null) {
            for (index in 0 until curriculumRows.length()) {
                val candidate = curriculumRows.optJSONObject(index) ?: continue
                val candidateId = candidate.optString("id").ifBlank { "university-curriculum-$index" }
                if (candidateId == courseId || candidate.optString("title") == title) {
                    selectedCourse = candidate
                    break
                }
            }
        }

        if (selectedCourse != null) {
            val course = selectedCourse!!
            addHeading(body, "COURSE OUTCOMES")
            val outcomes = course.optJSONArray("outcomes")
            if (outcomes != null) for (i in 0 until outcomes.length()) {
                body.addView(text("• ${outcomes.optString(i)}", 11f, ivory))
            }
            val lessons = course.optJSONArray("lessons")
            if (lessons != null && lessons.length() > 0) {
                val lessonIds = Array(lessons.length()) { "$courseId:lesson:$it" }
                val done = BooleanArray(lessons.length()) { database.progress(lessonIds[it]) >= 1.0 }
                val progressLabel = text("${done.count { it }} / ${lessons.length()} lessons complete · SAVED", 11f, gold, true)
                val progressBar = android.widget.ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal).apply {
                    max = lessons.length(); progress = done.count { it }
                    progressTintList = android.content.res.ColorStateList.valueOf(gold)
                }
                addHeading(body, "LESSON-BY-LESSON STUDY")
                body.addView(progressLabel)
                body.addView(progressBar, LinearLayout.LayoutParams(-1, 12).apply { bottomMargin = 12 })
                for (index in 0 until lessons.length()) {
                    val lesson = lessons.optJSONObject(index) ?: continue
                    val lessonId = lessonIds[index]
                    val card = LinearLayout(this).apply {
                        orientation = LinearLayout.VERTICAL
                        setPadding(12, 11, 12, 11)
                        background = background(panel)
                    }
                    card.addView(text("LESSON ${index + 1}", 9f, gold, true))
                    card.addView(text(lesson.optString("title"), 15f, ivory, true).apply { setPadding(0, 4, 0, 6) })
                    val teach = lesson.optJSONArray("teach")
                    if (teach != null) for (i in 0 until teach.length()) {
                        card.addView(text("• ${teach.optString(i)}", 11f, muted))
                    }
                    if (lesson.has("example")) {
                        card.addView(text("WORKED EXAMPLE", 9f, gold, true).apply { setPadding(0, 7, 0, 2) })
                        card.addView(text(lesson.optString("example"), 11f, ivory))
                    }
                    if (lesson.has("project")) {
                        card.addView(text("PRACTICAL PROJECT", 9f, gold, true).apply { setPadding(0, 7, 0, 2) })
                        card.addView(text(lesson.optString("project"), 11f, ivory))
                    }
                    val assessment = lesson.optJSONArray("assessment")
                    if (assessment != null) {
                        card.addView(text("CHECK YOUR UNDERSTANDING", 9f, gold, true).apply { setPadding(0, 7, 0, 2) })
                        for (i in 0 until assessment.length()) card.addView(text("• ${assessment.optString(i)}", 10f, muted))
                    }
                    val note = EditText(this).apply {
                        hint = "My notes for this lesson…"
                        setTextColor(ivory); setHintTextColor(muted); textSize = 11f
                        minLines = 2; setPadding(8, 6, 8, 6)
                        database.notes("lesson", lessonId).firstOrNull()?.second?.let { setText(it) }
                    }
                    card.addView(note, LinearLayout.LayoutParams(-1, -2).apply { topMargin = 7 })
                    card.addView(Button(this).apply {
                        text = "SAVE LESSON NOTE"
                        setOnClickListener {
                            database.saveNote("lesson-note-$lessonId", "lesson", lessonId, note.text.toString())
                        }
                    })
                    val complete = Button(this).apply {
                        text = if (done[index]) "LESSON COMPLETED ✓" else "MARK LESSON COMPLETE"
                        setOnClickListener {
                            done[index] = !done[index]
                            database.saveProgress(lessonId, if (done[index]) 1.0 else 0.0)
                            text = if (done[index]) "LESSON COMPLETED ✓" else "MARK LESSON COMPLETE"
                            val count = done.count { it }
                            progressLabel.text = "$count / ${lessons.length()} lessons complete · SAVED"
                            progressBar.progress = count
                            database.saveProgress("course:$courseId", count.toDouble() / lessons.length())
                        }
                    }
                    card.addView(complete)
                    body.addView(card, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = 9 })
                }
                database.saveProgress("course:$courseId", done.count { it }.toDouble() / lessons.length())
            }
        } else {
            val projects = runCatching { org.json.JSONArray(WonderCoreBridge.practicalCoursesJson()) }.getOrNull()
            var selectedProject: org.json.JSONObject? = null
            if (projects != null) for (index in 0 until projects.length()) {
                val candidate = projects.optJSONObject(index) ?: continue
                if (candidate.optString("id") == courseId) { selectedProject = candidate; break }
            }
            if (selectedProject != null) {
                val stages = selectedProject!!.optJSONArray("stages")
                addHeading(body, "PRACTICAL PROJECT PATHWAY")
                if (stages != null) {
                    val done = BooleanArray(stages.length()) { database.progress("$courseId:stage:$it") >= 1.0 }
                    val progressLabel = text("${done.count { it }} / ${stages.length()} stages complete · SAVED", 11f, gold, true)
                    val progressBar = android.widget.ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal).apply {
                        max = stages.length(); progress = done.count { it }
                        progressTintList = android.content.res.ColorStateList.valueOf(gold)
                    }
                    body.addView(progressLabel)
                    body.addView(progressBar, LinearLayout.LayoutParams(-1, 12))
                    for (index in 0 until stages.length()) {
                        val stage = stages.optJSONObject(index) ?: continue
                        val stageId = "$courseId:stage:$index"
                        addCard(body, "${index + 1}. ${stage.optString("title")}",
                            "${stage.optString("outcome")} · ${stage.optString("mode")}")
                        body.addView(Button(this).apply {
                            text = if (done[index]) "STAGE COMPLETE ✓" else "MARK STAGE COMPLETE"
                            setOnClickListener {
                                done[index] = !done[index]
                                database.saveProgress(stageId, if (done[index]) 1.0 else 0.0)
                                text = if (done[index]) "STAGE COMPLETE ✓" else "MARK STAGE COMPLETE"
                                val count = done.count { it }
                                progressLabel.text = "$count / ${stages.length()} stages complete · SAVED"
                                progressBar.progress = count
                                database.saveProgress("course:$courseId", count.toDouble() / stages.length())
                            }
                        })
                    }
                }
            } else {
                addCard(body, "Guided learning sequence",
                    "Start from first principles → study the illustrated concept → work through a solved example → practise → assess → document a practical project.")
            }
        }
        addHeading(body, "COURSE WORKSPACE")
        addCard(body, "Return to course catalogue", "Your lesson progress and notes are saved locally.") {
            showDestination(destinations[1])
        }
        shell(body)
    }

    /**
     * Visual media shelf. Images load asynchronously from the attributed media
     * catalogue and remain cached for later viewing when the network is absent.
     */
    private fun addMediaShelf(parent: LinearLayout) {
        val shelf = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
        MediaCatalog.featured.forEach { asset ->
            val tile = LinearLayout(this).apply {
                orientation = LinearLayout.VERTICAL
                setPadding(10, 10, 10, 10)
                background = background(panel)
                layoutParams = LinearLayout.LayoutParams(250, -2).apply { rightMargin = 10 }
                isClickable = true
                isFocusable = true
                setOnClickListener { MediaAttribution.openSource(this@MainActivity, asset) }
            }
            val image = ImageView(this).apply {
                scaleType = ImageView.ScaleType.CENTER_CROP
                setBackgroundColor(panelRaised)
                contentDescription = asset.title
            }
            tile.addView(image, LinearLayout.LayoutParams(-1, 142))
            tile.addView(text(asset.title, 14f, ivory, true).apply { setPadding(0, 9, 0, 2) })
            tile.addView(text(asset.caption, 11f, muted))
            tile.addView(text(MediaAttribution.label(asset), 9f, gold).apply { setPadding(0, 7, 0, 0) })
            shelf.addView(tile)
            MediaImageLoader.load(this, asset, image)
        }
        val horizontal = android.widget.HorizontalScrollView(this).apply {
            isHorizontalScrollBarEnabled = false
            addView(shelf)
        }
        parent.addView(horizontal, LinearLayout.LayoutParams(-1, -2).apply {
            topMargin = 4
            bottomMargin = 12
        })
    }

    private fun showDestination(item: Destination) {
        activeDestinationId = item.id
        val body = column()
        body.addView(text("BARANGEL  /  ${item.group}", 10f, gold, true))
        body.addView(text(item.title, 27f, ivory, true).apply { setPadding(0, 7, 0, 5) })
        body.addView(text(item.description, 14f, muted))
        val artworkId = when (item.id) { "ai-lab" -> R.drawable.tech_ai; "technology" -> R.drawable.afro_supercar; "workshops", "university" -> R.drawable.barangel_lab; "cinematic", "digital", "kingdom" -> R.drawable.supercar_metropolis_39883511352cdb34; "wonder" -> R.drawable.wonder_ai; else -> R.drawable.hero_tech }
        val artwork = ImageView(this).apply { setImageResource(artworkId); scaleType = ImageView.ScaleType.CENTER_CROP; contentDescription = item.title }
        body.addView(artwork, LinearLayout.LayoutParams(-1, 165).apply { topMargin = 12; bottomMargin = 8 })
        addHeading(body, "WORKSPACE")

        when (item.id) {
            "ai-lab" -> {
                addCard(body, "C++ NDK ENGINEERING KERNEL", WonderNativeBridge.buildInfo())
                addCard(body, "Local Model 001 · target ~100 MB",
                    "The pinned ~100 MB GGUF model is downloaded and SHA-256 verified, then loaded by the pinned llama.cpp v1.2.0 CPU runtime. Local generation is available after the model is loaded into RAM.")
                addCard(body, "Model lifecycle",
                    "Catalogue → compatibility check → download → checksum verification → load → inference. An installed file is not treated as ready until loading succeeds.")
                addCard(body, "Python AI Research Workspace",
                    "Dataset auditing, duplicate and secret screening, JSONL preparation and a LoRA fine-tuning starter are included under ai-lab/python. Training runs on a capable Ubuntu/Linux PC or approved GPU runtime, not this 4 GB phone.")
                addLocalModelDownload(body)
                addHeading(body, "PYTHON AI RESEARCH LAB")
                body.addView(PythonResearchLabView.build(this, panel, ivory, gold, muted))
            }
            "wonder" -> {
                addCard(body, "AI workspace",
                    "The Rust core provides model policy, provider routing, offline content and simulation foundations. Kotlin currently provides remote chat and local conversation history; streaming and on-device inference remain in development.")
                addCard(body, "Provider manager",
                    "Add OpenAI-compatible providers, store API keys with Android Keystore encryption and test HTTPS connections.")
                body.addView(ProviderSettingsView.build(this, panel, ivory, gold, muted))
                addHeading(body, "CHAT WITH YOUR CONNECTED AI")
                body.addView(NativeAiChatView.build(this, panel, ivory, gold, muted))
            }
            "technology" -> {
                addHeading(body, "INVENTION & ENGINEERING WORKSPACE")
                body.addView(ProjectWorkspaceView.build(
                    this, "technology", "INVENTION PROJECT",
                    "Move an idea through the complete barAngel invention lifecycle. Save the problem, concept, design notes, calculations, tests and next actions locally.",
                    listOf("Imagine", "Research", "Discover", "Conceptualise", "Design", "Calculate", "Simulate", "Experiment", "Prototype", "Manufacture", "Test", "Improve"),
                    panel, ivory, gold, muted
                ))
                addHeading(body, "ENGINEERING PRINCIPLES")
                addCard(body, "Design before manufacture", "Record requirements, assumptions, dimensions, materials, safety constraints and verification steps before building.")
            }
            "kingdom" -> {
                addHeading(body, "KINGDOM STEWARDSHIP & SERVICE")
                addCard(body, "Bezalel-inspired craftsmanship", "Study skill, wisdom, workmanship and purposeful creation through biblical reflection and practical projects.")
                body.addView(ProjectWorkspaceView.build(
                    this, "kingdom", "KINGDOM SERVICE PROJECT",
                    "Plan a practical service project: identify a need, people served, resources, stewardship, implementation and measurable outcomes.",
                    listOf("Identify need", "Scripture & reflection", "Research", "Plan service", "Mobilise resources", "Implement", "Measure impact"),
                    panel, ivory, gold, muted
                ))
            }
            "cinematic" -> {
                addHeading(body, "BARANGEL CINEMATIC UNIVERSE")
                addCard(body, "Story world builder", "Develop African-centred worlds, characters, inventions, scenes and production ideas. Keep fictional concepts distinct from historical claims.")
                body.addView(ProjectWorkspaceView.build(
                    this, "cinematic", "STORY & PRODUCTION WORKSPACE",
                    "Build a film, series, animation or educational story from concept through release.",
                    listOf("Concept", "Logline", "Worldbuilding", "Characters", "Outline", "Storyboard", "Visual development", "Production", "Edit", "Release"),
                    panel, ivory, gold, muted
                ))
            }
            "digital" -> {
                addHeading(body, "BARANGEL DIGITAL UNIVERSE")
                addCard(body, "Software & digital systems", "Plan websites, apps, agents, simulations, digital libraries and connected services.")
                body.addView(ProjectWorkspaceView.build(
                    this, "digital", "DIGITAL BUILD WORKSPACE",
                    "Capture the problem, requirements, architecture, interface, code modules, tests, deployment and maintenance plan.",
                    listOf("Problem", "Requirements", "Architecture", "Design", "Build", "Test", "Deploy", "Maintain"),
                    panel, ivory, gold, muted
                ))
            }
            "creation" -> {
                addHeading(body, "MEDIA & CREATION STUDIO")
                addCard(body, "Creative production", "Plan visual learning resources, diagrams, videos, presentations, stories and engineering media.")
                body.addView(ProjectWorkspaceView.build(
                    this, "creation", "CREATIVE PROJECT WORKSPACE",
                    "Organise the brief, references, draft, creation process, review and publishing notes.",
                    listOf("Brief", "References", "Draft", "Create", "Review", "Publish"),
                    panel, ivory, gold, muted
                ))
                addHeading(body, "MY MEDIA")
                body.addView(MediaLibraryView.build(this, panel, ivory, gold, muted))
            }
            "shamayim" -> {
                addHeading(body, "SHAMAYIM · FAITH, WISDOM & CREATIVE PURPOSE")
                addCard(body, "Foundation", "Jesus Christ is Lord. Use Scripture for faith and reflection; distinguish biblical interpretation, historical evidence, engineering evidence and creative imagination.")
                body.addView(ProjectWorkspaceView.build(
                    this, "shamayim", "SHAMAYIM STUDY & STEWARDSHIP",
                    "Keep personal study notes, wisdom reflections, craftsmanship ideas and practical service commitments.",
                    listOf("Scripture study", "Wisdom & insight", "Craft & design", "Build", "Stewardship", "Service reflection"),
                    panel, ivory, gold, muted
                ))
            }
            "university" -> {
                addCard(body, "Offline course catalogue",
                    "Canonical curriculum and practical-course data are embedded in Rust and rendered as native offline course cards. Automotive practical progress and research notes now persist locally; full lesson-level progress is being connected.")
                addCard(body, "Learning pathway",
                    "First principles → illustrated lesson → worked example → practical activity → assessment → project.")
                val learningTabs = LinearLayout(this).apply {
                    orientation = LinearLayout.HORIZONTAL
                    setPadding(0, 10, 0, 10)
                }
                val coursePanel = column()
                val loveWorldPanel = column().apply { visibility = View.GONE }
                val engineeringPanel = column().apply { visibility = View.GONE }
                val mechanicalPanel = column().apply { visibility = View.GONE }
                fun showUniversityTab(selected: String) {
                    coursePanel.visibility = if (selected == "courses") View.VISIBLE else View.GONE
                    loveWorldPanel.visibility = if (selected == "loveworld") View.VISIBLE else View.GONE
                    engineeringPanel.visibility = if (selected == "engineering") View.VISIBLE else View.GONE
                    mechanicalPanel.visibility = if (selected == "mechanical") View.VISIBLE else View.GONE
                }
                val courseTab = Button(this).apply {
                    text = "COURSES"
                    isAllCaps = false
                    setOnClickListener { showUniversityTab("courses") }
                }
                val loveWorldTab = Button(this).apply {
                    text = "LOVEWORLD"
                    isAllCaps = false
                    setOnClickListener { showUniversityTab("loveworld") }
                }
                val engineeringTab = Button(this).apply {
                    text = "VIRTUAL LABS"
                    isAllCaps = false
                    setOnClickListener { showUniversityTab("engineering") }
                }
                val mechanicalTab = Button(this).apply {
                    text = "MECH & CRAFT"
                    isAllCaps = false
                    setOnClickListener { showUniversityTab("mechanical") }
                }
                learningTabs.addView(courseTab, LinearLayout.LayoutParams(0, -2, 1f))
                learningTabs.addView(loveWorldTab, LinearLayout.LayoutParams(0, -2, 1f))
                learningTabs.addView(engineeringTab, LinearLayout.LayoutParams(0, -2, 1f))
                learningTabs.addView(mechanicalTab, LinearLayout.LayoutParams(0, -2, 1f))
                body.addView(learningTabs)
                addCourseCatalog(coursePanel)
                loveWorldPanel.addView(LoveWorldCoursesView.build(this, panel, ivory, gold, muted))
                engineeringPanel.addView(AutomotiveVirtualLabView.build(this, panel, ivory, gold, muted))
                mechanicalPanel.addView(MechanicalCraftSchoolView.build(this, panel, ivory, gold, muted))
                body.addView(coursePanel)
                body.addView(loveWorldPanel)
                body.addView(engineeringPanel)
                body.addView(mechanicalPanel)
            }
            "technology" -> {
                addCard(body, "Invention lifecycle",
                    "Imagine → research → discover → conceptualise → design → calculate → simulate → experiment → prototype → manufacture → test → improve.")
                addCard(body, "Engineering tools",
                    "Four live engineering calculators are available below. CAD integration and simulation interfaces are the next connected tools.")
            }
            "workshops" -> {
                addCard(body, "Practical workshop pathway",
                    "Identify the task → select tools and materials → inspect hazards → prepare the work → practise the process → measure quality → document the result.")
                addCard(body, "Craft and fabrication",
                    "Welding, fitting, machining, carpentry, ceramics, textiles, masonry, agricultural machinery and Bezalel-inspired craftsmanship.")
                addHeading(body, "AUTOMOTIVE & GENERATOR VIRTUAL WORKSHOP")
                body.addView(AutomotiveVirtualLabView.build(this, panel, ivory, gold, muted))
                addHeading(body, "RUST 3D PHYSICS & MECHANISM SIMULATION")
                body.addView(SimulationView.build(this, panel, ivory, gold, muted))
                addHeading(body, "PART-BY-PART TEARDOWN & REBUILD LIBRARY")
                body.addView(ThreeDWorkshopProjectsView.build(this, panel, ivory, gold, muted))
            }
            "research" -> {
                addCard(body, "Research workflow",
                    "Ask a clear question → collect primary sources → compare evidence → separate observation from interpretation → record uncertainty → publish findings.")
                addHeading(body, "PERSONAL RESEARCH NOTEBOOK")
                addResearchNotebook(body)
            }
            "kingdom" -> {
                addCard(body, "Kingdom stewardship",
                    "Faith, wisdom, excellence and service guide projects in education, enterprise, infrastructure, technology and community development.")
                addCard(body, "Project portfolio",
                    "Connect inventions and university projects to real needs, prototypes, manufacturing plans and measurable service outcomes.")
            }
            "cinematic" -> {
                addCard(body, "Story worlds",
                    "Develop characters, places, histories, story arcs, visual references, storyboards and production plans for the barAngel Cinematic Universe.")
                addCard(body, "Creation pipeline",
                    "Concept → script → storyboard → visual development → sound → edit → review → release.")
            }
            "digital" -> {
                addCard(body, "Connected digital spaces",
                    "A shared identity, saved projects, learning records, media library and AI assistance connect the Wonder AI experiences.")
                addCard(body, "Interactive environments",
                    "Virtual labs, simulations, 3D spaces and games are developed as connected experiences rather than separate applications.")
            }
            "creation" -> {
                addCard(body, "Media and creation studio",
                    "Organise image references, visual lessons, storyboards, design assets and original media projects.")
                addCard(body, "Media ownership",
                    "Import your own images and files into the private library; source and licence details remain attached to external media.")
            }
            "library" -> {
                addCard(body, "Offline knowledge",
                    "The canonical barAngel knowledge, university curriculum and practical-course catalogue are embedded in the Rust core.")
                addCard(body, "Media and documents",
                    "The private media pack and image cache store downloaded resources for offline use. Search indexing and document import are next.")
                addHeading(body, "MY MEDIA & OFFLINE FILES")
                body.addView(MediaLibraryView.build(this, panel, ivory, gold, muted))
                addHeading(body, "OPEN-SOURCE SOFTWARE & LICENCES")
                body.addView(OpenSourceNoticesView.build(this, panel, ivory, gold, muted))
            }
            "shamayim" -> {
                addCard(body, "SHAMAYIM foundation",
                    "Faith, wisdom, creative purpose, stewardship and excellence guide the barAngel ecosystem.")
                addCard(body, "Biblical craftsmanship",
                    "Study Bezalel, skilled workmanship, materials, design, construction and the relationship between wisdom and making.")
            }
            else -> addCard(body, "Wonder AI workspace",
                "Return to the central intelligence environment to connect research, learning, invention and creative work.")
        }

        if (item.id == "technology" || item.id == "workshops") {
            addHeading(body, "ENGINEERING WORKBENCH · LIVE CALCULATORS")
            body.addView(EngineeringWorkbench.build(this, panel, ivory, gold, muted))
        }

        if (item.id == "workshops" || item.id == "technology") {
            addHeading(body, "OFFLINE MEDIA PACK · 54.6 MB")
            addMediaPackDownload(body)
        }

        if (item.id in listOf("workshops", "creation", "university", "technology", "library")) {
            addHeading(body, "VISUAL FIELD LIBRARY")
            addMediaShelf(body)
        }

        addHeading(body, "CONNECTED SPACES")
        addCard(body, "Return to Wonder AI", "Back to the central application dashboard") { showHome() }
        destinations.filter { it.id != item.id }.take(4).forEach { next ->
            addCard(body, next.title, next.description) { showDestination(next) }
        }
        shell(body)
    }
}
