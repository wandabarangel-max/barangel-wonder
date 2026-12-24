package com.barangel.wonderai

import android.content.Context
import android.graphics.Color
import android.view.Choreographer
import android.view.SurfaceView
import android.widget.ArrayAdapter
import android.widget.Button
import android.widget.LinearLayout
import android.widget.Spinner
import android.widget.TextView
import com.google.android.filament.utils.ModelViewer
import java.nio.ByteBuffer

/** Filament-powered viewer for original bundled machine GLBs and user-imported models. */
object FilamentWorkshop3DView {
    private val builtInModels = listOf(
        "Crank-slider engine" to "crank-slider_engine_mechanism.glb",
        "Two-stage gearbox" to "two-stage_gearbox_teaching_assembly.glb",
        "Synchronous generator" to "synchronous_generator_teaching_assembly.glb",
        "Centrifugal pump" to "centrifugal_pump_teaching_assembly.glb",
        "African grain mill" to "african_grain_mill_teaching_assembly.glb"
    )

    fun build(context: Context, panel: Int, ivory: Int, gold: Int, muted: Int): LinearLayout {
        val root = LinearLayout(context).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(10, 10, 10, 10)
            setBackgroundColor(panel)
        }
        root.addView(TextView(context).apply {
            text = "FILAMENT · BARANGEL 3D ENGINEERING MODEL LIBRARY"
            textSize = 11f; setTextColor(gold)
        })
        val imported = FilamentModelStore.current(context)
        val names = builtInModels.map { it.first } +
            if (imported != null) listOf("Imported · ${imported.name}") else emptyList()
        val selector = Spinner(context)
        selector.adapter = ArrayAdapter(context, android.R.layout.simple_spinner_dropdown_item, names)
        root.addView(selector, LinearLayout.LayoutParams(-1, 48))
        val status = TextView(context).apply {
            text = "Select an engineering model to load."
            textSize = 10f; setTextColor(muted); setPadding(0, 5, 0, 7)
        }
        root.addView(Button(context).apply {
            text = "IMPORT MY GLB 2.0 MODEL"
            setOnClickListener {
                (context as? MainActivity)?.pickWorkshopGlb()
                    ?: run { status.text = "Open this page from the main Wonder AI activity to import a model." }
            }
        })
        root.addView(status)
        val surface = SurfaceView(context).apply {
            setBackgroundColor(Color.rgb(8, 20, 34))
            contentDescription = "Interactive Filament glTF engineering model viewer"
        }
        root.addView(surface, LinearLayout.LayoutParams(-1, 300).apply { topMargin = 8 })
        var viewer: ModelViewer? = null
        var selectedIndex = if (imported != null) builtInModels.size else 0

        fun loadSelectedModel() {
            val active = viewer ?: return
            val bytes = runCatching {
                if (selectedIndex < builtInModels.size) {
                    context.assets.open("models/${builtInModels[selectedIndex].second}").use { it.readBytes() }
                } else {
                    FilamentModelStore.current(context)?.readBytes()
                        ?: error("The imported GLB file is no longer available.")
                }
            }.getOrElse {
                status.text = "Model unavailable: ${it.message ?: "asset not packaged"}"
                return
            }
            runCatching {
                val buffer = ByteBuffer.allocateDirect(bytes.size).apply { put(bytes); flip() }
                active.loadModelGlb(buffer)
                active.transformToUnitCube()
                val name = if (selectedIndex < builtInModels.size) builtInModels[selectedIndex].first else "Imported model"
                status.text = "Loaded $name · drag to orbit · pinch to zoom"
            }.onFailure {
                status.text = "Filament could not load this model: ${it.message ?: "unknown error"}"
            }
        }

        selector.setSelection(selectedIndex, false)
        selector.onItemSelectedListener = object : android.widget.AdapterView.OnItemSelectedListener {
            override fun onItemSelected(parent: android.widget.AdapterView<*>?, view: android.view.View?, position: Int, id: Long) {
                selectedIndex = position
                loadSelectedModel()
            }
            override fun onNothingSelected(parent: android.widget.AdapterView<*>?) {}
        }

        val frame = object : Choreographer.FrameCallback {
            override fun doFrame(frameTimeNanos: Long) {
                val active = viewer ?: return
                runCatching { active.render(frameTimeNanos) }
                Choreographer.getInstance().postFrameCallback(this)
            }
        }
        surface.addOnAttachStateChangeListener(object : android.view.View.OnAttachStateChangeListener {
            override fun onViewAttachedToWindow(v: android.view.View) {
                surface.post {
                    if (!surface.isAttachedToWindow || viewer != null) return@post
                    runCatching {
                        val modelViewer = ModelViewer(surface)
                        surface.setOnTouchListener(modelViewer)
                        viewer = modelViewer
                        loadSelectedModel()
                        Choreographer.getInstance().postFrameCallback(frame)
                    }.onFailure {
                        status.text = "Filament initialisation failed: ${it.message ?: "unknown error"}"
                    }
                }
            }

            override fun onViewDetachedFromWindow(v: android.view.View) {
                Choreographer.getInstance().removeFrameCallback(frame)
                // ModelViewer owns a detach listener that destroys its engine and swap chain.
                viewer = null
            }
        })
        return root
    }
}
