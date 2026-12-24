package com.barangel.wonderai

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject

data class AiProviderProfile(
    val id: String,
    val name: String,
    val baseUrl: String,
    val model: String
)

/** Non-secret provider settings. Credentials live separately in ApiKeyVault. */
object ProviderProfiles {
    private const val PREFS = "wonder_ai_provider_profiles"
    private const val KEY_PROFILES = "profiles"

    fun all(context: Context): List<AiProviderProfile> {
        val raw = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            .getString(KEY_PROFILES, "[]") ?: "[]"
        val array = JSONArray(raw)
        return (0 until array.length()).mapNotNull { index ->
            runCatching {
                val item = array.getJSONObject(index)
                AiProviderProfile(
                    id = item.getString("id"),
                    name = item.getString("name"),
                    baseUrl = item.getString("baseUrl"),
                    model = item.getString("model")
                )
            }.getOrNull()
        }
    }

    fun save(context: Context, profile: AiProviderProfile) {
        val current = all(context).filterNot { it.id == profile.id }
        val array = JSONArray()
        (current + profile).forEach { item ->
            array.put(JSONObject().apply {
                put("id", item.id)
                put("name", item.name)
                put("baseUrl", item.baseUrl)
                put("model", item.model)
            })
        }
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            .edit().putString(KEY_PROFILES, array.toString()).apply()
    }
}
