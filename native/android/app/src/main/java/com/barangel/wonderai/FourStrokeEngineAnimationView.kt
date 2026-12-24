package com.barangel.wonderai

import android.animation.ValueAnimator
import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.RectF
import android.view.View
import android.view.animation.LinearInterpolator
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.floor
import kotlin.math.sin

/**
 * Lightweight 2D educational animation of a four-stroke single-cylinder engine.
 * It illustrates sequence and kinematics only; it is not a thermodynamic or
 * combustion solver and does not represent a specific engine design.
 */
class FourStrokeEngineAnimationView(context: Context) : View(context) {
    private val backgroundPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.rgb(13, 28, 43) }
    private val goldPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.rgb(224, 184, 91); style = Paint.Style.STROKE; strokeWidth = 5f
    }
    private val metalPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.rgb(177, 190, 199) }
    private val pistonPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.rgb(202, 211, 218) }
    private val rodPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.rgb(224, 184, 91); style = Paint.Style.STROKE; strokeWidth = 11f; strokeCap = Paint.Cap.ROUND
    }
    private val intakePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.rgb(73, 176, 214); strokeWidth = 7f }
    private val exhaustPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.rgb(239, 126, 83); strokeWidth = 7f }
    private val textPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.WHITE; textSize = 30f; typeface = android.graphics.Typeface.DEFAULT_BOLD
    }
    private val smallPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.LTGRAY; textSize = 19f }
    private var cyclePosition = 0f
    private val phases = listOf("INTAKE", "COMPRESSION", "POWER", "EXHAUST")
    private var animator: ValueAnimator? = null

    override fun onAttachedToWindow() {
        super.onAttachedToWindow()
        if (animator == null) {
            animator = ValueAnimator.ofFloat(0f, 4f).apply {
                duration = 8000L
                repeatCount = ValueAnimator.INFINITE
                interpolator = LinearInterpolator()
                addUpdateListener {
                    cyclePosition = it.animatedValue as Float
                    postInvalidateOnAnimation()
                }
                start()
            }
        }
    }

    override fun onDetachedFromWindow() {
        animator?.cancel()
        animator = null
        super.onDetachedFromWindow()
    }

    override fun onDraw(canvas: Canvas) {
        super.onDraw(canvas)
        canvas.drawRoundRect(RectF(0f, 0f, width.toFloat(), height.toFloat()), 24f, 24f, backgroundPaint)
        val cx = width * 0.48f
        val top = height * 0.18f
        val bottom = height * 0.70f
        val stroke = bottom - top
        val phaseIndex = floor(cyclePosition).toInt().coerceIn(0, 3)
        val phaseT = cyclePosition - floor(cyclePosition)
        val pistonDown = phaseIndex == 0 || phaseIndex == 2
        val pistonY = if (pistonDown) top + phaseT * stroke else bottom - phaseT * stroke
        val cylinder = RectF(cx - width * 0.17f, top - 25f, cx + width * 0.17f, bottom + 12f)
        canvas.drawRoundRect(cylinder, 10f, 10f, goldPaint)
        canvas.drawLine(cylinder.left - 16f, top - 30f, cylinder.right + 16f, top - 30f, metalPaint.apply { strokeWidth = 12f })
        val piston = RectF(cx - width * 0.155f, pistonY - 18f, cx + width * 0.155f, pistonY + 18f)
        canvas.drawRoundRect(piston, 8f, 8f, pistonPaint)
        val crankAngle = (cyclePosition * PI).toFloat()
        val crankX = cx + cos(crankAngle) * 48f
        val crankY = bottom + 110f + sin(crankAngle) * 28f
        canvas.drawLine(cx, pistonY + 18f, crankX, crankY, rodPaint)
        canvas.drawCircle(cx, bottom + 110f, 62f, goldPaint)
        canvas.drawCircle(crankX, crankY, 13f, metalPaint)
        canvas.drawCircle(cx, bottom + 110f, 11f, pistonPaint)

        val intakeOpen = phaseIndex == 0
        val exhaustOpen = phaseIndex == 3
        val valveY = top - 40f
        canvas.drawLine(cx - 48f, valveY - if (intakeOpen) 20f else 0f, cx - 48f, top + 4f, intakePaint)
        canvas.drawLine(cx + 48f, valveY - if (exhaustOpen) 20f else 0f, cx + 48f, top + 4f, exhaustPaint)
        canvas.drawText(phases[phaseIndex], 20f, 40f, textPaint)
        canvas.drawText("Simplified piston–crank motion · 4-stroke cycle", 20f, height - 20f, smallPaint)
        canvas.drawText("INTAKE", 18f, top + 4f, intakePaint.apply { textSize = 15f })
        canvas.drawText("EXHAUST", width - 112f, top + 4f, exhaustPaint.apply { textSize = 15f })
    }
}
