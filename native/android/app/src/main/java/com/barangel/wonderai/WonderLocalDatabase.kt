package com.barangel.wonderai

import android.content.ContentValues
import android.content.Context
import android.database.sqlite.SQLiteDatabase
import android.database.sqlite.SQLiteOpenHelper

/**
 * Android SQLite adapter for the Rust Wonder Core storage contract.
 * Stores user progress, notes, projects, conversations and media metadata locally.
 * Large media/model bytes remain in app-private files, not SQLite rows.
 */
data class SavedWonderProject(
    val id: String,
    val title: String,
    val stage: String,
    val updatedAt: Long
)

data class SavedWonderMedia(
    val id: String,
    val title: String,
    val kind: String,
    val localPath: String,
    val source: String,
    val license: String
)

class WonderLocalDatabase private constructor(context: Context) :
    SQLiteOpenHelper(context.applicationContext, "wonder_ai.db", null, 2) {

    override fun onConfigure(db: SQLiteDatabase) {
        super.onConfigure(db)
        db.setForeignKeyConstraintsEnabled(true)
    }

    override fun onCreate(db: SQLiteDatabase) {
        db.execSQL("CREATE TABLE app_spaces(id TEXT PRIMARY KEY NOT NULL,title TEXT NOT NULL,sort_order INTEGER NOT NULL)")
        db.execSQL("CREATE TABLE resources(id TEXT PRIMARY KEY NOT NULL,title TEXT NOT NULL,resource_kind TEXT NOT NULL,source_version TEXT NOT NULL DEFAULT '1')")
        db.execSQL("CREATE TABLE lessons(id TEXT PRIMARY KEY NOT NULL,course_id TEXT NOT NULL,title TEXT NOT NULL,content_json TEXT NOT NULL,media_pack_id TEXT)")
        db.execSQL("CREATE TABLE learning_progress(lesson_id TEXT PRIMARY KEY NOT NULL,status TEXT NOT NULL DEFAULT 'not_started',progress REAL NOT NULL DEFAULT 0,updated_at INTEGER NOT NULL)")
        db.execSQL("CREATE TABLE notes(id TEXT PRIMARY KEY NOT NULL,parent_type TEXT NOT NULL,parent_id TEXT NOT NULL,body TEXT NOT NULL,created_at INTEGER NOT NULL,updated_at INTEGER NOT NULL)")
        db.execSQL("CREATE TABLE projects(id TEXT PRIMARY KEY NOT NULL,title TEXT NOT NULL,domain TEXT NOT NULL,stage TEXT NOT NULL,project_json TEXT NOT NULL,updated_at INTEGER NOT NULL)")
        db.execSQL("CREATE TABLE media_packs(id TEXT PRIMARY KEY NOT NULL,version INTEGER NOT NULL,state TEXT NOT NULL,installed_bytes INTEGER NOT NULL DEFAULT 0)")
        db.execSQL("CREATE TABLE media_items(id TEXT PRIMARY KEY NOT NULL,pack_id TEXT,title TEXT NOT NULL,media_kind TEXT NOT NULL,local_path TEXT,source TEXT NOT NULL,license TEXT NOT NULL,FOREIGN KEY(pack_id) REFERENCES media_packs(id))")
        db.execSQL("CREATE TABLE ai_providers(id TEXT PRIMARY KEY NOT NULL,display_name TEXT NOT NULL,endpoint TEXT NOT NULL,model_id TEXT NOT NULL,secret_reference TEXT,enabled INTEGER NOT NULL DEFAULT 0)")
        db.execSQL("CREATE TABLE local_models(id TEXT PRIMARY KEY NOT NULL,version TEXT NOT NULL,format TEXT NOT NULL,local_path TEXT,state TEXT NOT NULL,sha256 TEXT NOT NULL)")
        db.execSQL("CREATE TABLE conversations(id TEXT PRIMARY KEY NOT NULL,title TEXT NOT NULL,provider_id TEXT,created_at INTEGER NOT NULL,updated_at INTEGER NOT NULL)")
        db.execSQL("CREATE TABLE conversation_messages(id TEXT PRIMARY KEY NOT NULL,conversation_id TEXT NOT NULL,role TEXT NOT NULL,body TEXT NOT NULL,created_at INTEGER NOT NULL,FOREIGN KEY(conversation_id) REFERENCES conversations(id) ON DELETE CASCADE)")
        db.execSQL("CREATE INDEX idx_progress_status ON learning_progress(status)")
        db.execSQL("CREATE INDEX idx_notes_parent ON notes(parent_type,parent_id)")
        db.execSQL("CREATE INDEX idx_messages_conversation ON conversation_messages(conversation_id,created_at)")
        runCatching { db.execSQL("CREATE VIRTUAL TABLE local_search USING fts5(resource_id, title, body)") }
    }

    override fun onUpgrade(db: SQLiteDatabase, oldVersion: Int, newVersion: Int) {
        // Migrations are additive. Never drop a user's notes, progress or projects.
        if (oldVersion < 2 && newVersion >= 2) {
            db.execSQL("CREATE TABLE IF NOT EXISTS conversations(id TEXT PRIMARY KEY NOT NULL,title TEXT NOT NULL,provider_id TEXT,created_at INTEGER NOT NULL,updated_at INTEGER NOT NULL)")
            db.execSQL("CREATE TABLE IF NOT EXISTS conversation_messages(id TEXT PRIMARY KEY NOT NULL,conversation_id TEXT NOT NULL,role TEXT NOT NULL,body TEXT NOT NULL,created_at INTEGER NOT NULL,FOREIGN KEY(conversation_id) REFERENCES conversations(id) ON DELETE CASCADE)")
        }
    }

    fun saveProgress(lessonId: String, value: Double) {
        val progress = value.coerceIn(0.0, 1.0)
        val now = System.currentTimeMillis()
        val values = ContentValues().apply {
            put("lesson_id", lessonId)
            put("status", if (progress >= 1.0) "completed" else if (progress > 0.0) "in_progress" else "not_started")
            put("progress", progress)
            put("updated_at", now)
        }
        writableDatabase.insertWithOnConflict("learning_progress", null, values, SQLiteDatabase.CONFLICT_REPLACE)
    }

    fun progress(lessonId: String): Double {
        readableDatabase.rawQuery("SELECT progress FROM learning_progress WHERE lesson_id=?", arrayOf(lessonId)).use { cursor ->
            return if (cursor.moveToFirst()) cursor.getDouble(0).coerceIn(0.0, 1.0) else 0.0
        }
    }

    fun saveNote(id: String, parentType: String, parentId: String, body: String) {
        val now = System.currentTimeMillis()
        val values = ContentValues().apply {
            put("id", id); put("parent_type", parentType); put("parent_id", parentId)
            put("body", body); put("created_at", now); put("updated_at", now)
        }
        writableDatabase.insertWithOnConflict("notes", null, values, SQLiteDatabase.CONFLICT_REPLACE)
    }

    fun notes(parentType: String, parentId: String): List<Pair<String, String>> {
        val result = mutableListOf<Pair<String, String>>()
        readableDatabase.rawQuery(
            "SELECT id,body FROM notes WHERE parent_type=? AND parent_id=? ORDER BY updated_at DESC",
            arrayOf(parentType, parentId)
        ).use { cursor -> while (cursor.moveToNext()) result += cursor.getString(0) to cursor.getString(1) }
        return result
    }


    fun projects(domain: String): List<SavedWonderProject> {
        val result = mutableListOf<SavedWonderProject>()
        readableDatabase.rawQuery(
            "SELECT id, title, stage, updated_at FROM projects WHERE domain=? ORDER BY updated_at DESC",
            arrayOf(domain)
        ).use { cursor ->
            while (cursor.moveToNext()) {
                result += SavedWonderProject(
                    cursor.getString(0), cursor.getString(1),
                    cursor.getString(2), cursor.getLong(3)
                )
            }
        }
        return result
    }

    fun projectJson(id: String): String? =
        readableDatabase.rawQuery(
            "SELECT project_json FROM projects WHERE id=? LIMIT 1",
            arrayOf(id)
        ).use { cursor -> if (cursor.moveToFirst()) cursor.getString(0) else null }

    fun deleteProject(id: String) {
        writableDatabase.delete("projects", "id=?", arrayOf(id))
    }

    fun saveMediaItem(item: SavedWonderMedia) {
        val values = ContentValues().apply {
            put("id", item.id)
            putNull("pack_id")
            put("title", item.title)
            put("media_kind", item.kind)
            put("local_path", item.localPath)
            put("source", item.source)
            put("license", item.license)
        }
        writableDatabase.insertWithOnConflict(
            "media_items", null, values, SQLiteDatabase.CONFLICT_REPLACE
        )
    }

    fun mediaItems(): List<SavedWonderMedia> {
        val result = mutableListOf<SavedWonderMedia>()
        readableDatabase.rawQuery(
            "SELECT id, title, media_kind, local_path, source, license FROM media_items ORDER BY rowid DESC",
            null
        ).use { cursor ->
            while (cursor.moveToNext()) {
                result += SavedWonderMedia(
                    cursor.getString(0), cursor.getString(1), cursor.getString(2),
                    cursor.getString(3), cursor.getString(4), cursor.getString(5)
                )
            }
        }
        return result
    }

    fun deleteMediaItem(id: String) {
        writableDatabase.delete("media_items", "id=?", arrayOf(id))
    }

    fun saveProject(id: String, title: String, domain: String, stage: String, json: String) {
        val values = ContentValues().apply {
            put("id", id); put("title", title); put("domain", domain)
            put("stage", stage); put("project_json", json); put("updated_at", System.currentTimeMillis())
        }
        writableDatabase.insertWithOnConflict("projects", null, values, SQLiteDatabase.CONFLICT_REPLACE)
    }

    fun projectCount(): Int = readableDatabase.rawQuery("SELECT COUNT(*) FROM projects", null).use {
        if (it.moveToFirst()) it.getInt(0) else 0
    }

    fun latestConversationId(): String? =
        readableDatabase.rawQuery("SELECT id FROM conversations ORDER BY updated_at DESC LIMIT 1", null).use {
            if (it.moveToFirst()) it.getString(0) else null
        }

    fun createConversation(id: String, title: String, providerId: String?) {
        val now = System.currentTimeMillis()
        val values = ContentValues().apply {
            put("id", id); put("title", title); put("provider_id", providerId)
            put("created_at", now); put("updated_at", now)
        }
        writableDatabase.insertWithOnConflict("conversations", null, values, SQLiteDatabase.CONFLICT_REPLACE)
    }

    fun appendMessage(conversationId: String, role: String, body: String) {
        require(role in setOf("system", "user", "assistant", "tool"))
        val values = ContentValues().apply {
            put("id", java.util.UUID.randomUUID().toString())
            put("conversation_id", conversationId); put("role", role)
            put("body", body); put("created_at", System.currentTimeMillis())
        }
        writableDatabase.insertOrThrow("conversation_messages", null, values)
        writableDatabase.execSQL("UPDATE conversations SET updated_at=? WHERE id=?", arrayOf(System.currentTimeMillis(), conversationId))
    }

    fun conversationMessages(conversationId: String): List<Pair<String, String>> {
        val result = mutableListOf<Pair<String, String>>()
        readableDatabase.rawQuery(
            "SELECT role,body FROM conversation_messages WHERE conversation_id=? ORDER BY created_at ASC",
            arrayOf(conversationId)
        ).use { cursor -> while (cursor.moveToNext()) result += cursor.getString(0) to cursor.getString(1) }
        return result
    }

    companion object {
        @Volatile private var instance: WonderLocalDatabase? = null
        fun get(context: Context): WonderLocalDatabase =
            instance ?: synchronized(this) {
                instance ?: WonderLocalDatabase(context).also { instance = it }
            }
    }
}
