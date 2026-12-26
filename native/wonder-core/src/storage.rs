//! SQLite schema and versioned migrations for the shared Wonder AI workspace.
//! The Android persistence adapter executes these migrations and stores large
//! binary media as files; SQLite stores metadata and user-generated records.

pub const DATABASE_NAME: &str = "wonder_ai.db";
pub const SCHEMA_VERSION: u32 = 2;

pub const MIGRATION_1: &str = r#"
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS app_spaces (
  id TEXT PRIMARY KEY NOT NULL,
  title TEXT NOT NULL,
  sort_order INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS resources (
  id TEXT PRIMARY KEY NOT NULL,
  title TEXT NOT NULL,
  resource_kind TEXT NOT NULL,
  source_version TEXT NOT NULL DEFAULT '1'
);
CREATE TABLE IF NOT EXISTS lessons (
  id TEXT PRIMARY KEY NOT NULL,
  course_id TEXT NOT NULL,
  title TEXT NOT NULL,
  content_json TEXT NOT NULL,
  media_pack_id TEXT
);
CREATE TABLE IF NOT EXISTS learning_progress (
  lesson_id TEXT PRIMARY KEY NOT NULL,
  status TEXT NOT NULL DEFAULT 'not_started',
  progress REAL NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS notes (
  id TEXT PRIMARY KEY NOT NULL,
  parent_type TEXT NOT NULL,
  parent_id TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY NOT NULL,
  title TEXT NOT NULL,
  domain TEXT NOT NULL,
  stage TEXT NOT NULL,
  project_json TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS media_packs (
  id TEXT PRIMARY KEY NOT NULL,
  version INTEGER NOT NULL,
  state TEXT NOT NULL,
  installed_bytes INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS media_items (
  id TEXT PRIMARY KEY NOT NULL,
  pack_id TEXT,
  title TEXT NOT NULL,
  media_kind TEXT NOT NULL,
  local_path TEXT,
  source TEXT NOT NULL,
  license TEXT NOT NULL,
  FOREIGN KEY(pack_id) REFERENCES media_packs(id)
);
CREATE TABLE IF NOT EXISTS ai_providers (
  id TEXT PRIMARY KEY NOT NULL,
  display_name TEXT NOT NULL,
  endpoint TEXT NOT NULL,
  model_id TEXT NOT NULL,
  secret_reference TEXT,
  enabled INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS local_models (
  id TEXT PRIMARY KEY NOT NULL,
  version TEXT NOT NULL,
  format TEXT NOT NULL,
  local_path TEXT,
  state TEXT NOT NULL,
  sha256 TEXT NOT NULL
);
CREATE VIRTUAL TABLE IF NOT EXISTS local_search USING fts5(resource_id, title, body);
"#;

pub const MIGRATION_2: &str = r#"
CREATE TABLE IF NOT EXISTS conversations (
  id TEXT PRIMARY KEY NOT NULL,
  title TEXT NOT NULL,
  provider_id TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS conversation_messages (
  id TEXT PRIMARY KEY NOT NULL,
  conversation_id TEXT NOT NULL,
  role TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  FOREIGN KEY(conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_messages_conversation
  ON conversation_messages(conversation_id, created_at);
"#;

pub fn migration_for(version: u32) -> Option<&'static str> {
    match version { 1 => Some(MIGRATION_1), 2 => Some(MIGRATION_2), _ => None }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test] fn initial_schema_contains_all_major_persistence_domains() {
        for table in ["lessons","learning_progress","notes","projects","media_packs","ai_providers","local_models","local_search"] {
            assert!(MIGRATION_1.contains(table));
        }
    }
    #[test] fn schema_version_has_a_migration() { assert!(migration_for(SCHEMA_VERSION).is_some()); }
    #[test] fn conversation_history_is_in_additive_migration() {
        assert!(MIGRATION_2.contains("conversation_messages"));
        assert!(MIGRATION_2.contains("ON DELETE CASCADE"));
    }
}
