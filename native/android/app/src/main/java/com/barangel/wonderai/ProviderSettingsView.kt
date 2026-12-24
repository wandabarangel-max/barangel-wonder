package com.barangel.wonderai

import android.content.Context
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.os.Handler
import android.os.Looper
import android.text.InputType
import android.view.View
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.TextView
import java.net.HttpURLConnection
import java.net.URL
import java.util.Locale
import java.util.concurrent.Executors

/**
 * Native OpenAI-compatible provider setup. Provider metadata is stored without
 * secrets; API keys are encrypted separately by Android Keystore.
 */
object ProviderSettingsView {
    private val worker = Executors.newSingleThreadExecutor()
    private val main = Handler(Looper.getMainLooper())

    private fun label(context: Context, value: String, color: Int, size: Float = 12f, bold: Boolean = false) =
        TextView(context).apply {
            text = value
            textSize = size
            setTextColor(color)
            if (bold) setTypeface(typeface, android.graphics.Typeface.BOLD)
        }

    private fun field(context: Context, hint: String, color: Int, password: Boolean = false) =
        EditText(context).apply {
            this.hint = hint
            setTextColor(color)
            setHintTextColor(Color.rgb(145, 163, 178))
            textSize = 14f
            inputType = if (password) {
                InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_PASSWORD
            } else {
                InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_NORMAL
            }
            setSingleLine(true)
            background = GradientDrawable().apply {
                setColor(Color.rgb(8, 24, 40))
                cornerRadius = 12f
                setStroke(1, Color.rgb(67, 91, 110))
            }
            setPadding(13, 8, 13, 8)
        }

    private fun testConnection(context: Context, profile: AiProviderProfile, status: TextView, button: Button, ivory: Int) {
        button.isEnabled = false
        status.text = "Testing secure HTTPS connection…"
        worker.execute {
            val result = runCatching {
                val key = ApiKeyVault.read(context, profile.id)
                    ?: error("No saved API key exists for this provider.")
                val endpoint = URL(profile.baseUrl.trimEnd('/') + "/models")
                require(endpoint.protocol == "https" && !endpoint.host.isNullOrBlank()) {
                    "Provider endpoint must be a valid HTTPS URL."
                }
                val connection = (endpoint.openConnection() as HttpURLConnection).apply {
                    requestMethod = "GET"
                    connectTimeout = 15_000
                    readTimeout = 20_000
                    setRequestProperty("Authorization", "Bearer $key")
                    setRequestProperty("Accept", "application/json")
                    setRequestProperty("User-Agent", "WonderAI-barAngel/1.0")
                }
                try {
                    val code = connection.responseCode
                    if (code in 200..299) "Connection successful · HTTP $code · model: ${profile.model}"
                    else {
                        val message = connection.errorStream?.bufferedReader()?.use { it.readText() }
                            ?.take(240)?.replace(key, "[REDACTED]")
                        "Provider returned HTTP $code" + (message?.let { " · $it" } ?: "")
                    }
                } finally {
                    connection.disconnect()
                }
            }
            main.post {
                button.isEnabled = true
                status.text = result.getOrElse { "Connection failed: ${it.message ?: "unknown error"}" }
                status.setTextColor(if (result.isSuccess && status.text.toString().startsWith("Connection successful")) Color.rgb(116, 211, 158) else ivory)
            }
        }
    }

    fun build(context: Context, panel: Int, ivory: Int, accent: Int, muted: Int): View {
        val root = LinearLayout(context).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(14, 14, 14, 14)
            background = GradientDrawable().apply { setColor(panel); cornerRadius = 18f }
        }
        root.addView(label(context, "CONNECT YOUR AI PROVIDERS", accent, 11f, true))
        root.addView(label(context,
            "Add OpenAI-compatible endpoints such as OpenRouter, Groq or your own server. Keys are encrypted with Android Keystore and are never shown again after saving.",
            ivory
        ).apply { setPadding(0, 7, 0, 12) })

        val name = field(context, "Provider name (e.g. OpenRouter)", ivory)
        val endpoint = field(context, "HTTPS base URL (e.g. https://openrouter.ai/api/v1)", ivory)
        val model = field(context, "Model ID (e.g. openai/gpt-4o-mini)", ivory)
        val apiKey = field(context, "API key · stored encrypted", ivory, password = true)
        listOf(name, endpoint, model, apiKey).forEach { input ->
            root.addView(input, LinearLayout.LayoutParams(-1, 52).apply { bottomMargin = 8 })
        }

        val status = label(context, "No provider saved in this session yet.", muted)
        val save = Button(context).apply {
            text = "SAVE PROVIDER SECURELY"
            setOnClickListener {
                val providerName = name.text.toString().trim()
                val base = endpoint.text.toString().trim().trimEnd('/')
                val modelId = model.text.toString().trim()
                val secret = apiKey.text.toString()
                val parsed = runCatching { URL(base) }.getOrNull()
                if (providerName.isBlank() || modelId.isBlank() || parsed?.protocol != "https" ||
                    parsed.host.isNullOrBlank() || secret.isBlank()) {
                    status.text = "Enter a name, model, valid HTTPS endpoint and API key."
                    return@setOnClickListener
                }
                val id = providerName.lowercase(Locale.US)
                    .replace(Regex("[^a-z0-9._-]+"), "-").trim('-')
                    .take(48).ifBlank { "provider" }
                runCatching {
                    ApiKeyVault.save(context, id, secret)
                    ProviderProfiles.save(context, AiProviderProfile(id, providerName, base, modelId))
                }.onSuccess {
                    apiKey.text.clear()
                    status.text = "Saved securely. The key field has been cleared."
                    status.setTextColor(Color.rgb(116, 211, 158))
                    renderSaved(context, root, ivory, accent, muted)
                }.onFailure {
                    status.text = "Could not save provider: ${it.message}"
                }
            }
        }
        root.addView(save)
        root.addView(status.apply { setPadding(0, 8, 0, 4) })
        root.addView(label(context, "SAVED PROVIDERS", accent, 10f, true).apply { setPadding(0, 14, 0, 6) })
        renderSaved(context, root, ivory, accent, muted)
        return root
    }

    private fun renderSaved(context: Context, root: LinearLayout, ivory: Int, accent: Int, muted: Int) {
        val existing = root.findViewWithTag<LinearLayout>("saved-provider-list")
        if (existing != null) root.removeView(existing)
        val list = LinearLayout(context).apply {
            orientation = LinearLayout.VERTICAL
            tag = "saved-provider-list"
        }
        val providers = ProviderProfiles.all(context)
        if (providers.isEmpty()) {
            list.addView(label(context, "No saved providers yet.", muted))
        } else providers.forEach { profile ->
            val card = LinearLayout(context).apply {
                orientation = LinearLayout.VERTICAL
                setPadding(10, 10, 10, 10)
                background = GradientDrawable().apply {
                    setColor(Color.rgb(9, 26, 43))
                    cornerRadius = 12f
                }
            }
            card.addView(label(context, profile.name, ivory, 14f, true))
            card.addView(label(context, "${profile.model}\n${profile.baseUrl}", muted, 10f).apply { setPadding(0, 4, 0, 7) })
            val result = label(context, "Saved · connection not yet tested", muted, 10f)
            val test = Button(context).apply {
                text = "TEST CONNECTION"
                setOnClickListener { testConnection(context, profile, result, this, ivory) }
            }
            card.addView(test)
            card.addView(result.apply { setPadding(0, 5, 0, 0) })
            list.addView(card, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = 8 })
        }
        root.addView(list)
    }
}
