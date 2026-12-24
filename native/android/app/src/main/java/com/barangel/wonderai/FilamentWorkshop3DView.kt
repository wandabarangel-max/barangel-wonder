package com.barangel.wonderai

import android.content.Context
import android.graphics.Color
import android.view.Choreographer
import android.view.SurfaceView
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView
import com.google.android.filament.utils.ModelViewer
import java.nio.ByteBuffer

/** Filament-powered GLB viewer. The imported model remains in private app storage. */
object FilamentWorkshop3DView {
    fun build(context: Context, panel: Int, ivory: Int, gold: Int, muted: Int): LinearLayout {
        val root = LinearLayout(context).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(10, 10, 10, 10)
            setBackgroundColor(panel)
        }
        root.addView(TextView(context).apply {
            text = "FILAMENT · GLB MACHINE ASSEMBLY VIEWER"
            textSize = 11f; setTextColor(gold)
        })
        val status = TextView(context).apply {
            text = FilamentModelStore.current(context)?.name ?: "Import a GLB 2.0 machine or vehicle model to inspect it in 3D."
            textSize = 10f; setTextColor(muted); setPadding(0, 5, 0, 7)
        }
        root.addView(status)
        root.addView(Button(context).apply {
            text = "IMPORT GLB MODEL FROM DEVICE"
            setOnClickListener {
                (context as? MainActivity)?.pickWorkshopGlb()
                    ?: run { status.text = "Open this page from the main Wonder AI activity to import a model." }
            }
        })
        val surface = SurfaceView(context).apply {
            setBackgroundColor(Color.rgb(8, 20, 34))
            contentDescription = "Interactive Filament glTF model viewer"
        }
        root.addView(surface, LinearLayout.LayoutParams(-1, 290).apply { topMargin = 8 })
        var viewer: ModelViewer? = null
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
                    val file = FilamentModelStore.current(context)
                    if (file == null) {
                        status.text = "No model imported yet. Choose a licensed GLB 2.0 file."
                        return@post
                    }
                    runCatching {
                        val modelViewer = ModelViewer(surface)
                        surface.setOnTouchListener(modelViewer)
                        val bytes = file.readBytes()
                        val buffer = ByteBuffer.allocateDirect(bytes.size).apply {
                            put(bytes); flip()
                        }
                        modelViewer.loadModelGlb(buffer)
                        modelViewer.transformToUnitCube()
                        viewer = modelViewer
                        status.text = "Loaded ${file.name} · drag to orbit · pinch to zoom"
                        Choreographer.getInstance().postFrameCallback(frame)
                    }.onFailure {
                        status.text = "Could not load GLB: ${it.message ?: "unknown error"}"
                    }
                }
            }

            override fun onViewDetachedFromWindow(v: android.view.View) {
                Choreographer.getInstance().removeFrameCallback(frame)
                // ModelViewer registers its own detach listener and destroys its engine safely.
                viewer = null
            }
        })
        return root
    }
}
