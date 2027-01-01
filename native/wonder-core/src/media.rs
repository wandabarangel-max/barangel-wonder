//! Versioned, licence-aware media packs for offline learning and creation.

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum MediaKind { Image, Diagram, Video, Audio, Document, ThreeDimensional, Dataset }

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum PackState { Available, Queued, Downloading, Verifying, Installed, Paused, Failed, Removed }

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct MediaItem {
    pub id: String,
    pub title: String,
    pub kind: MediaKind,
    pub relative_path: String,
    pub bytes: u64,
    pub sha256: String,
    pub source: String,
    pub license: String,
    pub language: Option<String>,
}

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct ContentPack {
    pub id: String,
    pub title: String,
    pub version: u32,
    pub total_bytes: u64,
    pub items: Vec<MediaItem>,
    pub state: PackState,
    pub wifi_only_recommended: bool,
}

impl ContentPack {
    pub fn validate(&self) -> Result<(), &'static str> {
        if self.id.trim().is_empty() || self.title.trim().is_empty() || self.version == 0 { return Err("pack identity and version are required"); }
        if self.items.is_empty() { return Err("empty content packs are not allowed"); }
        let calculated: u64 = self.items.iter().map(|item| item.bytes).sum();
        if calculated != self.total_bytes { return Err("pack byte total does not match its items"); }
        for item in &self.items {
            if item.id.trim().is_empty() || item.title.trim().is_empty() { return Err("media item identity is required"); }
            if item.bytes == 0 || item.license.trim().is_empty() || item.source.trim().is_empty() { return Err("media size, source and license are required"); }
            if item.relative_path.starts_with('/') || item.relative_path.contains("..") { return Err("unsafe media path"); }
            if item.sha256.len() != 64 || !item.sha256.chars().all(|c| c.is_ascii_hexdigit()) { return Err("media SHA-256 checksum is required"); }
        }
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    fn item() -> MediaItem { MediaItem{id:"weld-01".into(),title:"Welding basics".into(),kind:MediaKind::Video,relative_path:"craft/welding.mp4".into(),bytes:100,sha256:"b".repeat(64),source:"barAngel authored".into(),license:"original".into(),language:Some("en".into())} }
    #[test] fn pack_requires_exact_size_manifest() { let p=ContentPack{id:"craft".into(),title:"Craft".into(),version:1,total_bytes:100,items:vec![item()],state:PackState::Available,wifi_only_recommended:true}; assert!(p.validate().is_ok()); }
    #[test] fn rejects_path_traversal() { let mut i=item(); i.relative_path="../private".into(); let p=ContentPack{id:"p".into(),title:"P".into(),version:1,total_bytes:100,items:vec![i],state:PackState::Available,wifi_only_recommended:true}; assert!(p.validate().is_err()); }
}
