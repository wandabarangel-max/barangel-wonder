package com.barangel.wonderai

import android.content.Context
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.view.View
import android.widget.ArrayAdapter
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.Spinner
import android.widget.TextView
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.Executors
import java.util.UUID

/**
 * First working remote-chat surface for saved OpenAI-compatible providers.
 * The API key is read only at request time from the encrypted Keystore vault.
 * This initial transport is non-streaming; conversation persistence follows.
 */
object NativeAiChatView {
    private val worker = Executors.newSingleThreadExecutor()

    private fun bubble(context: Context, role: String, body: String, ivory: Int, accent: Int): TextView =
        text(context, (if (role == "user") "YOU" else "WONDER AI") + "\\n" + body, if (role == "user") accent else ivory, 13f).apply {
            setPadding(10, 9, 10, 9)
            background = GradientDrawable().apply { setColor(Color.rgb(8, 24, 40)); cornerRadius = 12f }
        }

    private fun text(context: Context, value: String, color: Int, size: Float = 12f, bold: Boolean = false) =
        TextView(context).apply {
            text = value
            setTextColor(color)
            textSize = size
            if (bold) setTypeface(typeface, android.graphics.Typeface.BOLD)
        }

    private fun readBounded(connection: HttpURLConnection, limit: Int = 256 * 1024): String {
        val stream = if (connection.responseCode in 200..299) connection.inputStream else connection.errorStream
        return stream?.bufferedReader()?.use { reader ->
            val output = StringBuilder()
            val buffer = CharArray(4096)
            while (output.length < limit) {
                val count = reader.read(buffer, 0, minOf(buffer.size, limit - output.length))
                if (count < 0) break
                output.append(buffer, 0, count)
            }
            output.toString()
        } ?: ""
    }

    private fun request(profile: AiProviderProfile, conversation: List<Pair<String, String>>, context: Context): String {
        val key = ApiKeyVault.read(context, profile.id) ?: error("Provider key is missing. Re-save this provider.")
        val endpoint = URL(profile.baseUrl.trimEnd('/') + "/chat/completions")
        require(endpoint.protocol == "https" && endpoint.host.isNotBlank()) { "Provider endpoint must use HTTPS." }
        val messages = JSONArray().put(JSONObject()
            .put("role", "system")
            .put("content", "You are Wonder AI by barAngel. Be clear, useful and honest. Distinguish measured engineering facts, assumptions, hypotheses, biblical interpretation and creative fiction. Show equations and units for calculations; do not invent sources or claim unverified capabilities."))
        conversation.takeLast(16).forEach { (role, body) ->
            if (role == "user" || role == "assistant") {
                messages.put(JSONObject().put("role", role).put("content", body))
            }
        }
        val payload = JSONObject()
            .put("model", profile.model)
            .put("messages", messages)
            .put("max_tokens", 700)
            .toString()
            .toByteArray(Charsets.UTF_8)

        val connection = (endpoint.openConnection() as HttpURLConnection).apply {
            requestMethod = "POST"
            connectTimeout = 20_000
            readTimeout = 60_000
            doOutput = true
            setRequestProperty("Authorization", "Bearer $key")
            setRequestProperty("Content-Type", "application/json")
            setRequestProperty("Accept", "application/json")
            setRequestProperty("User-Agent", "WonderAI-barAngel/1.0")
            setFixedLengthStreamingMode(payload.size)
        }
        try {
            connection.outputStream.use { it.write(payload) }
            val code = connection.responseCode
            val response = readBounded(connection)
            require(code in 200..299) {
                "Provider returned HTTP $code: " + response.take(600).replace(key, "[REDACTED]")
            }
            val json = JSONObject(response)
            val choice = json.optJSONArray("choices")?.optJSONObject(0)
                ?: error("Provider response did not contain a chat choice.")
            val content = choice.optJSONObject("message")?.optString("content").orEmpty()
            require(content.isNotBlank()) { "Provider returned an empty assistant response." }
            return content
        } finally {
            connection.disconnect()
        }
    }

    fun build(context: Context, panel: Int, ivory: Int, accent: Int, muted: Int): View {
        val root = LinearLayout(context).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(14, 14, 14, 14)
            background = GradientDrawable().apply { setColor(panel); cornerRadius = 18f }
        }
        root.addView(text(context, "WONDER AI · REMOTE CHAT", accent, 11f, true))
        root.addView(text(context,
            "Send a prompt through one of your saved providers. Remote requests use that provider's account, model and usage limits.",
            ivory
        ).apply { setPadding(0, 6, 0, 10) })

        val profiles = ProviderProfiles.all(context)
        if (profiles.isEmpty()) {
            root.addView(text(context, "Add an AI provider above to activate remote chat.", muted))
            return root
        }

        val selector = Spinner(context)
        selector.adapter = ArrayAdapter(
            context,
            android.R.layout.simple_spinner_dropdown_item,
            profiles.map { "${it.name} · ${it.model}" }
        )
        root.addView(selector, LinearLayout.LayoutParams(-1, 48))
        val database = WonderLocalDatabase.get(context)
        var conversationId = database.latestConversationId()
        if (conversationId == null) {
            conversationId = UUID.randomUUID().toString()
            database.createConversation(conversationId!!, "Wonder AI conversation", profiles.first().id)
        }
        val history = LinearLayout(context).apply { orientation = LinearLayout.VERTICAL }
        database.conversationMessages(conversationId!!).forEach { (role, body) ->
            history.addView(bubble(context, role, body, ivory, accent))
        }
        root.addView(Button(context).apply {
            text = "START NEW CONVERSATION"
            setOnClickListener {
                conversationId = UUID.randomUUID().toString()
                database.createConversation(conversationId!!, "Wonder AI conversation", profiles.first().id)
                history.removeAllViews()
            }
        })
        root.addView(history, LinearLayout.LayoutParams(-1, -2).apply { topMargin = 8 })
        val prompt = EditText(context).apply {
            hint = "Ask Wonder AI…"
            setTextColor(ivory)
            setHintTextColor(muted)
            textSize = 15f
            minLines = 3
            maxLines = 7
            gravity = android.view.Gravity.TOP
            background = GradientDrawable().apply {
                setColor(Color.rgb(8, 24, 40))
                cornerRadius = 12f
                setStroke(1, Color.rgb(67, 91, 110))
            }
            setPadding(13, 12, 13, 12)
        }
        root.addView(prompt, LinearLayout.LayoutParams(-1, -2).apply { topMargin = 9 })
        val output = text(context, "Your AI response will appear here.", muted, 12f)
        output.setPadding(0, 8, 0, 0)
        val status = text(context, "Ready · remote connection required", muted, 10f)
        val send = Button(context).apply {
            text = "SEND TO WONDER AI"
            setOnClickListener {
                val question = prompt.text.toString().trim()
                if (question.isBlank() || question.length > 12_000) {
                    status.text = "Enter a prompt of 1–12,000 characters."
                    return@setOnClickListener
                }
                val profile = profiles[selector.selectedItemPosition]
                isEnabled = false
                text = "WAITING FOR PROVIDER…"
                status.text = "Sending securely over HTTPS…"
                val activeConversationId = conversationId!!
                history.addView(bubble(context, "user", question, ivory, accent))
                database.appendMessage(activeConversationId, "user", question)
                prompt.text.clear()
                worker.execute {
                    val result = runCatching { request(profile, database.conversationMessages(activeConversationId), context.applicationContext) }
                    if (result.isSuccess) database.appendMessage(activeConversationId, "assistant", result.getOrThrow())
                    root.post {
                        isEnabled = true
                        text = "SEND TO WONDER AI"
                        if (result.isSuccess) {
                            history.addView(bubble(context, "assistant", result.getOrThrow(), ivory, accent))
                            status.text = "Response received and saved · ${profile.name} · ${profile.model}"
                            status.setTextColor(Color.rgb(116, 211, 158))
                        } else {
                            status.text = "Request failed: ${result.exceptionOrNull()?.message ?: "unknown error"}"
                            status.setTextColor(Color.rgb(240, 160, 130))
                        }
                    }
                }
            }
        }
        root.addView(send)
        root.addView(status.apply { setPadding(0, 8, 0, 0) })
        root.addView(output)
        return root
    }
}
