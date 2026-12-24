package com.barangel.wonderai

import android.content.Context
import android.opengl.GLES20
import android.opengl.GLSurfaceView
import android.opengl.Matrix
import android.view.MotionEvent
import android.widget.LinearLayout
import android.widget.SeekBar
import android.widget.TextView
import org.json.JSONObject
import java.util.Locale
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.sin
import kotlin.math.sqrt
import java.nio.ByteBuffer
import java.nio.ByteOrder
import java.nio.FloatBuffer
import javax.microedition.khronos.egl.EGLConfig
import javax.microedition.khronos.opengles.GL10

/**
 * Native OpenGL ES 2.0 crank-slider teaching scene.
 * This is a dimensioned schematic visualisation, not a certified CAD model.
 * Touch-drag rotates the assembly; controls change crank angle and exploded view.
 */
object NativeWorkshop3DView {
    fun build(context: Context, panel: Int, ivory: Int, gold: Int, muted: Int): LinearLayout {
        val root = LinearLayout(context).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(10, 10, 10, 12)
            setBackgroundColor(panel)
        }
        root.addView(TextView(context).apply {
            text = "LIVE 3D MECHANISM · CRANK / CONNECTING ROD / PISTON"
            textSize = 11f; setTextColor(gold)
        })
        val scene = CrankSliderSurface(context)
        root.addView(scene, LinearLayout.LayoutParams(-1, 270))
        root.addView(TextView(context).apply {
            text = "Drag the model to rotate it. Move the controls to cycle the crank and separate components."
            textSize = 10f; setTextColor(muted); setPadding(0, 6, 0, 4)
        })
        val angleLabel = TextView(context).apply { text = "CRANK ANGLE · 0°"; textSize = 10f; setTextColor(ivory) }
        root.addView(angleLabel)
        val kinematics = TextView(context).apply {
            textSize = 10f
            setTextColor(ivory)
            text = "C++ NDK · ideal slider-crank kinematics · 1200 RPM"
            setPadding(0, 3, 0, 5)
        }
        root.addView(kinematics)
        root.addView(SeekBar(context).apply {
            max = 359
            progress = 0
            progressTintList = android.content.res.ColorStateList.valueOf(gold)
            thumbTintList = android.content.res.ColorStateList.valueOf(gold)
            setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
                override fun onProgressChanged(bar: SeekBar?, value: Int, fromUser: Boolean) {
                    angleLabel.text = "CRANK ANGLE · $value°"
                    scene.setCrankAngle(value.toFloat())
                    val state = runCatching { JSONObject(WonderNativeBridge.crankSliderState(value.toDouble())) }.getOrNull()
                    kinematics.text = if (state == null || state.has("error")) {
                        "C++ kinematics unavailable · Rust core remains active"
                    } else String.format(
                        Locale.US,
                        "C++ NDK · piston %.1f mm · velocity %.2f m/s · acceleration %.1f m/s² @ 1200 RPM",
                        state.optDouble("piston_position_m") * 1000.0,
                        state.optDouble("piston_velocity_m_s"),
                        state.optDouble("piston_acceleration_m_s2")
                    )
                }
                override fun onStartTrackingTouch(bar: SeekBar?) {}
                override fun onStopTrackingTouch(bar: SeekBar?) {}
            })
        })
        val explodeLabel = TextView(context).apply { text = "EXPLODED VIEW · 0%"; textSize = 10f; setTextColor(ivory) }
        root.addView(explodeLabel)
        root.addView(SeekBar(context).apply {
            max = 100
            progress = 0
            progressTintList = android.content.res.ColorStateList.valueOf(gold)
            thumbTintList = android.content.res.ColorStateList.valueOf(gold)
            setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
                override fun onProgressChanged(bar: SeekBar?, value: Int, fromUser: Boolean) {
                    explodeLabel.text = "EXPLODED VIEW · $value%"
                    scene.setExplode(value / 100f)
                }
                override fun onStartTrackingTouch(bar: SeekBar?) {}
                override fun onStopTrackingTouch(bar: SeekBar?) {}
            })
        })
        root.addView(TextView(context).apply {
            text = "PARTS: CYLINDER BLOCK · PISTON · CONNECTING ROD · CRANK PIN · CRANK WEB · BASE"
            textSize = 9f; setTextColor(muted); setPadding(0, 7, 0, 0)
        })
        root.addView(FilamentWorkshop3DView.build(context, panel, ivory, gold, muted),
            LinearLayout.LayoutParams(-1, -2).apply { topMargin = 14 })
        return root
    }
}

private class CrankSliderSurface(context: Context) : GLSurfaceView(context) {
    private val scene = CrankSliderRenderer()
    private var lastX = 0f
    private var lastY = 0f
    init {
        setEGLContextClientVersion(2)
        setRenderer(scene)
        renderMode = RENDERMODE_CONTINUOUSLY
        setBackgroundColor(android.graphics.Color.rgb(8, 20, 34))
    }
    fun setCrankAngle(value: Float) { scene.crankDegrees = value }
    fun setExplode(value: Float) { scene.explode = value }
    override fun onTouchEvent(event: MotionEvent): Boolean {
        when (event.actionMasked) {
            MotionEvent.ACTION_DOWN -> { lastX = event.x; lastY = event.y; return true }
            MotionEvent.ACTION_MOVE -> {
                val dx = event.x - lastX
                val dy = event.y - lastY
                lastX = event.x; lastY = event.y
                scene.yaw += dx * 0.55f
                scene.pitch = (scene.pitch + dy * 0.45f).coerceIn(-65f, 65f)
                return true
            }
        }
        return true
    }
}

private class CrankSliderRenderer : GLSurfaceView.Renderer {
    @Volatile var crankDegrees = 0f
    @Volatile var explode = 0f
    @Volatile var yaw = -28f
    @Volatile var pitch = 18f
    private var program = 0
    private var positionHandle = 0
    private var normalHandle = 0
    private var mvpHandle = 0
    private var colorHandle = 0
    private var lightHandle = 0
    private lateinit var cube: FloatBuffer
    private val projection = FloatArray(16)
    private val view = FloatArray(16)
    private val model = FloatArray(16)
    private val vp = FloatArray(16)
    private val mvp = FloatArray(16)

    override fun onSurfaceCreated(gl: GL10?, config: EGLConfig?) {
        GLES20.glClearColor(0.035f, 0.075f, 0.12f, 1f)
        GLES20.glEnable(GLES20.GL_DEPTH_TEST)
        GLES20.glEnable(GLES20.GL_CULL_FACE)
        val vertex = """
            uniform mat4 uMvp;
            attribute vec3 aPosition;
            attribute vec3 aNormal;
            uniform vec3 uLight;
            varying float vLight;
            void main() {
              gl_Position = uMvp * vec4(aPosition, 1.0);
              vLight = 0.38 + 0.62 * max(dot(normalize(aNormal), normalize(uLight)), 0.0);
            }
        """.trimIndent()
        val fragment = """
            precision mediump float;
            uniform vec4 uColor;
            varying float vLight;
            void main() { gl_FragColor = vec4(uColor.rgb * vLight, uColor.a); }
        """.trimIndent()
        program = linkProgram(vertex, fragment)
        positionHandle = GLES20.glGetAttribLocation(program, "aPosition")
        normalHandle = GLES20.glGetAttribLocation(program, "aNormal")
        mvpHandle = GLES20.glGetUniformLocation(program, "uMvp")
        colorHandle = GLES20.glGetUniformLocation(program, "uColor")
        lightHandle = GLES20.glGetUniformLocation(program, "uLight")
        cube = makeCube()
    }

    override fun onSurfaceChanged(gl: GL10?, width: Int, height: Int) {
        GLES20.glViewport(0, 0, width, height)
        Matrix.perspectiveM(projection, 0, 42f, width.toFloat() / height.coerceAtLeast(1), 0.1f, 30f)
    }

    override fun onDrawFrame(gl: GL10?) {
        GLES20.glClear(GLES20.GL_COLOR_BUFFER_BIT or GLES20.GL_DEPTH_BUFFER_BIT)
        Matrix.setLookAtM(view, 0, 0f, 1.2f, 6.5f, 0f, 0.45f, 0f, 0f, 1f, 0f)
        Matrix.multiplyMM(vp, 0, projection, 0, view, 0)
        GLES20.glUseProgram(program)
        GLES20.glUniform3f(lightHandle, -0.4f, 0.8f, 1f)
        val root = FloatArray(16)
        Matrix.setIdentityM(root, 0)
        Matrix.rotateM(root, 0, pitch, 1f, 0f, 0f)
        Matrix.rotateM(root, 0, yaw, 0f, 1f, 0f)

        // Foundation and two cylinder-block rails.
        box(root, 0f, -1.18f, 0f, 2.6f, 0.16f, 1.25f, floatArrayOf(0.20f,0.28f,0.36f,1f))
        box(root, -0.64f, 0.15f, 0f, 0.16f, 2.45f, 0.72f, floatArrayOf(0.16f,0.36f,0.48f,1f))
        box(root, 0.64f, 0.15f, 0f, 0.16f, 2.45f, 0.72f, floatArrayOf(0.16f,0.36f,0.48f,1f))
        val angle = Math.toRadians(crankDegrees.toDouble())
        val radius = 0.55
        val rodLength = 1.42
        val crankX = radius * cos(angle)
        val crankY = radius * sin(angle)
        val pistonY = crankY + sqrt((rodLength * rodLength - crankX * crankX).coerceAtLeast(0.01))
        val pinX = crankX.toFloat()
        val pinY = crankY.toFloat()
        val piston = pistonY.toFloat()
        val separation = explode
        // Crank web, crank pin and main shaft.
        box(root, 0f, -0.75f, 0f, 0.22f, 0.55f, 0.65f, floatArrayOf(0.74f,0.48f,0.20f,1f))
        box(root, pinX, pinY - separation * 0.55f, 0f, 0.24f, 0.24f, 0.34f, floatArrayOf(0.91f,0.66f,0.29f,1f))
        box(root, 0f, -0.78f, -0.62f, 1.0f, 0.14f, 0.14f, floatArrayOf(0.48f,0.59f,0.69f,1f))
        // Connecting rod: a box aligned from crank pin to piston pin.
        val rodX = -pinX
        val rodY = piston - pinY
        val rodMidX = pinX * 0.5f
        val rodMidY = (piston + pinY) * 0.5f + separation * 0.55f
        val rodLen = sqrt(rodX * rodX + rodY * rodY).coerceAtLeast(0.1f)
        val rodAngle = Math.toDegrees(atan2((-rodX).toDouble(), rodY.toDouble())).toFloat()
        val rodRoot = root.copyOf()
        Matrix.translateM(rodRoot, 0, rodMidX, rodMidY, 0f)
        Matrix.rotateM(rodRoot, 0, rodAngle, 0f, 0f, 1f)
        box(rodRoot, 0f, 0f, 0f, 0.15f, rodLen * 0.5f, 0.18f, floatArrayOf(0.73f,0.76f,0.79f,1f))
        // Piston and wrist pin.
        box(root, 0f, piston + separation * 1.05f, 0f, 0.48f, 0.27f, 0.5f, floatArrayOf(0.77f,0.82f,0.86f,1f))
        box(root, 0f, piston + separation * 1.05f, 0.52f, 0.42f, 0.045f, 0.04f, floatArrayOf(0.90f,0.66f,0.28f,1f))
    }

    private fun box(parent: FloatArray, x: Float, y: Float, z: Float, sx: Float, sy: Float, sz: Float, color: FloatArray) {
        Matrix.setIdentityM(model, 0)
        Matrix.translateM(model, 0, x, y, z)
        Matrix.scaleM(model, 0, sx, sy, sz)
        val world = FloatArray(16)
        Matrix.multiplyMM(world, 0, parent, 0, model, 0)
        Matrix.multiplyMM(mvp, 0, vp, 0, world, 0)
        GLES20.glUniformMatrix4fv(mvpHandle, 1, false, mvp, 0)
        GLES20.glUniform4fv(colorHandle, 1, color, 0)
        cube.position(0)
        GLES20.glEnableVertexAttribArray(positionHandle)
        GLES20.glEnableVertexAttribArray(normalHandle)
        GLES20.glVertexAttribPointer(positionHandle, 3, GLES20.GL_FLOAT, false, 24, cube)
        cube.position(3)
        GLES20.glVertexAttribPointer(normalHandle, 3, GLES20.GL_FLOAT, false, 24, cube)
        GLES20.glDrawArrays(GLES20.GL_TRIANGLES, 0, 36)
        GLES20.glDisableVertexAttribArray(positionHandle)
        GLES20.glDisableVertexAttribArray(normalHandle)
    }

    private fun makeCube(): FloatBuffer {
        val faces = arrayOf(
            floatArrayOf(0f,0f,1f, -1f,-1f,1f, 1f,-1f,1f, 1f,1f,1f, -1f,1f,1f),
            floatArrayOf(0f,0f,-1f, 1f,-1f,-1f, -1f,-1f,-1f, -1f,1f,-1f, 1f,1f,-1f),
            floatArrayOf(1f,0f,0f, 1f,-1f,1f, 1f,-1f,-1f, 1f,1f,-1f, 1f,1f,1f),
            floatArrayOf(-1f,0f,0f, -1f,-1f,-1f, -1f,-1f,1f, -1f,1f,1f, -1f,1f,-1f),
            floatArrayOf(0f,1f,0f, -1f,1f,1f, 1f,1f,1f, 1f,1f,-1f, -1f,1f,-1f),
            floatArrayOf(0f,-1f,0f, -1f,-1f,-1f, 1f,-1f,-1f, 1f,-1f,1f, -1f,-1f,1f)
        )
        val data = ArrayList<Float>(36 * 6)
        faces.forEach { f ->
            val normal = f.copyOfRange(0,3)
            val p = listOf(f.copyOfRange(3,6), f.copyOfRange(6,9), f.copyOfRange(9,12), f.copyOfRange(12,15))
            val triangles = listOf(p[0],p[1],p[2], p[0],p[2],p[3])
            triangles.forEach { v -> v.forEach { data.add(it) }; normal.forEach { data.add(it) } }
        }
        return ByteBuffer.allocateDirect(data.size * 4).order(ByteOrder.nativeOrder()).asFloatBuffer().apply {
            put(data.toFloatArray()); position(0)
        }
    }

    private fun linkProgram(vertex: String, fragment: String): Int {
        fun compile(type: Int, source: String): Int {
            val shader = GLES20.glCreateShader(type)
            GLES20.glShaderSource(shader, source)
            GLES20.glCompileShader(shader)
            val status = IntArray(1); GLES20.glGetShaderiv(shader, GLES20.GL_COMPILE_STATUS, status, 0)
            check(status[0] == GLES20.GL_TRUE) { GLES20.glGetShaderInfoLog(shader) }
            return shader
        }
        val vs = compile(GLES20.GL_VERTEX_SHADER, vertex)
        val fs = compile(GLES20.GL_FRAGMENT_SHADER, fragment)
        val linked = GLES20.glCreateProgram()
        GLES20.glAttachShader(linked, vs); GLES20.glAttachShader(linked, fs)
        GLES20.glLinkProgram(linked)
        val status = IntArray(1); GLES20.glGetProgramiv(linked, GLES20.GL_LINK_STATUS, status, 0)
        check(status[0] == GLES20.GL_TRUE) { GLES20.glGetProgramInfoLog(linked) }
        GLES20.glDeleteShader(vs); GLES20.glDeleteShader(fs)
        return linked
    }
}
