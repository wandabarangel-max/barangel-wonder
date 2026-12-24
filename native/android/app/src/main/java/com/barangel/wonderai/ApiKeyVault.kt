package com.barangel.wonderai

import android.content.Context
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.AtomicFile
import java.io.File
import java.security.KeyStore
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec

/**
 * Stores provider API keys encrypted with an AES-256 key held by Android
 * Keystore. The key itself is never written to app files or source control.
 */
object ApiKeyVault {
    private const val KEY_ALIAS = "wonder-ai-provider-key-v1"
    private const val ANDROID_KEYSTORE = "AndroidKeyStore"
    private const val TRANSFORMATION = "AES/GCM/NoPadding"

    private fun secretKey(): SecretKey {
        val store = KeyStore.getInstance(ANDROID_KEYSTORE).apply { load(null) }
        (store.getKey(KEY_ALIAS, null) as? SecretKey)?.let { return it }
        val generator = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, ANDROID_KEYSTORE)
        generator.init(
            KeyGenParameterSpec.Builder(
                KEY_ALIAS,
                KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT
            )
                .setKeySize(256)
                .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
                .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
                .setRandomizedEncryptionRequired(true)
                .build()
        )
        return generator.generateKey()
    }

    private fun safeId(providerId: String): String {
        require(providerId.matches(Regex("[A-Za-z0-9._-]{1,64}"))) {
            "Provider ID must use letters, numbers, dot, underscore or hyphen."
        }
        return providerId
    }

    fun save(context: Context, providerId: String, apiKey: String) {
        require(apiKey.isNotBlank()) { "API key cannot be empty." }
        val id = safeId(providerId)
        val cipher = Cipher.getInstance(TRANSFORMATION)
        cipher.init(Cipher.ENCRYPT_MODE, secretKey())
        val encrypted = cipher.doFinal(apiKey.toByteArray(Charsets.UTF_8))
        val payload = byteArrayOf(cipher.iv.size.toByte()) + cipher.iv + encrypted
        val directory = File(context.filesDir, "provider-secrets").apply { mkdirs() }
        val atomic = AtomicFile(File(directory, "$id.bin"))
        val stream = atomic.startWrite()
        try {
            stream.write(payload)
            atomic.finishWrite(stream)
        } catch (error: Exception) {
            atomic.failWrite(stream)
            throw error
        }
    }

    fun read(context: Context, providerId: String): String? {
        val file = File(File(context.filesDir, "provider-secrets"), "${safeId(providerId)}.bin")
        if (!file.isFile) return null
        val payload = file.readBytes()
        require(payload.size > 13) { "Encrypted provider key is damaged." }
        val ivLength = payload[0].toInt() and 0xff
        require(ivLength in 12..16 && payload.size > 1 + ivLength) {
            "Encrypted provider key has an invalid IV."
        }
        val iv = payload.copyOfRange(1, 1 + ivLength)
        val encrypted = payload.copyOfRange(1 + ivLength, payload.size)
        val cipher = Cipher.getInstance(TRANSFORMATION)
        cipher.init(Cipher.DECRYPT_MODE, secretKey(), GCMParameterSpec(128, iv))
        return String(cipher.doFinal(encrypted), Charsets.UTF_8)
    }

    fun delete(context: Context, providerId: String) {
        File(File(context.filesDir, "provider-secrets"), "${safeId(providerId)}.bin").delete()
    }
}
