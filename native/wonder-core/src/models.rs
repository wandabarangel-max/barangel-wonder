//! Offline model catalogue, compatibility checks and download lifecycle.
//! Actual inference backends are adapters; this module never claims a model
//! is runnable until it has been downloaded, verified and loaded successfully.

use crate::{DeviceBudget, ModelFit, ModelFormat};

/// First on-device model size target: approximately 100 decimal megabytes.
/// This is a catalogue target, not a promise about peak RAM consumption.
pub const TARGET_SMALL_MODEL_BYTES: u64 = 100_000_000;
pub const SMALL_MODEL_SIZE_TOLERANCE_BYTES: u64 = 20_000_000;

pub fn is_near_small_model_target(bytes: u64) -> bool {
    bytes.abs_diff(TARGET_SMALL_MODEL_BYTES) <= SMALL_MODEL_SIZE_TOLERANCE_BYTES
}

/// Pinned first model candidate selected for the ~100 MB Android target.
/// The 135M parameter model is a starter assistant, not a full frontier model.
pub fn starter_model_manifest() -> LocalModel {
    LocalModel {
        id: "smollm2-135m-instruct-q4km".into(),
        name: "SmolLM2 135M Instruct Q4_K_M".into(),
        version: "c6bd4cde2422fa874953b15ac830fabfae34abcf".into(),
        format: ModelFormat::Gguf,
        bytes: 105_486_746,
        minimum_ram_mb: 1536,
        context_tokens: 2048,
        license: "Apache-2.0".into(),
        source_https: "https://huggingface.co/backpack-run/SmolLM2-135M-Instruct-GGUF/resolve/c6bd4cde2422fa874953b15ac830fabfae34abcf/SmolLM2-135M-Instruct-Q4_K_M.gguf".into(),
        sha256: "dd18a11b8634d1684448986b8c166f75319f52082d759654aaa8fe5bd2f057e3".into(),
        state: ModelState::Listed,
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum ModelState { Listed, DownloadQueued, Downloading, Verifying, Installed, Loading, Ready, Paused, Failed, Removed }

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct LocalModel {
    pub id: String,
    pub name: String,
    pub version: String,
    pub format: ModelFormat,
    pub bytes: u64,
    pub minimum_ram_mb: u32,
    pub context_tokens: u32,
    pub license: String,
    pub source_https: String,
    pub sha256: String,
    pub state: ModelState,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum ModelDecision { SuitableCandidate, StorageInsufficient, RamInsufficient, InvalidManifest }

impl LocalModel {
    pub fn validate(&self) -> Result<(), &'static str> {
        if self.id.trim().is_empty() || self.name.trim().is_empty() { return Err("model identity is required"); }
        if self.bytes == 0 || self.context_tokens == 0 { return Err("model size and context must be known"); }
        if !self.source_https.starts_with("https://") { return Err("model source must use HTTPS"); }
        if self.license.trim().is_empty() { return Err("model license is required"); }
        if self.sha256.len() != 64 || !self.sha256.chars().all(|c| c.is_ascii_hexdigit()) { return Err("a SHA-256 checksum is required"); }
        Ok(())
    }

    /// Conservative device check. Candidate status is not a speed guarantee.
    pub fn assess(&self, budget: DeviceBudget) -> ModelDecision {
        if self.validate().is_err() { return ModelDecision::InvalidManifest; }
        match budget.assess_model(self.bytes) {
            ModelFit::StorageConstrained => ModelDecision::StorageInsufficient,
            ModelFit::TooLarge => ModelDecision::RamInsufficient,
            ModelFit::MemoryUnverified => ModelDecision::RamInsufficient,
            ModelFit::GoodCandidate if budget.total_ram_mb < self.minimum_ram_mb => ModelDecision::RamInsufficient,
            ModelFit::GoodCandidate => ModelDecision::SuitableCandidate,
        }
    }

    pub fn can_infer(&self) -> bool { self.state == ModelState::Ready }
}

#[cfg(test)]
mod tests {
    use super::*;
    fn model() -> LocalModel {
        LocalModel { id:"barangel-small-1".into(), name:"barAngel Small".into(), version:"0.1".into(),
            format:ModelFormat::Gguf, bytes:TARGET_SMALL_MODEL_BYTES, minimum_ram_mb:3072, context_tokens:2048,
            license:"Apache-2.0".into(), source_https:"https://models.example/model.gguf".into(),
            sha256:"a".repeat(64), state:ModelState::Installed }
    }
    #[test] fn installed_is_not_ready_until_loaded() { assert!(!model().can_infer()); }
    #[test] fn valid_small_model_is_only_a_candidate() {
        let m=model(); let b=DeviceBudget{total_ram_mb:4096,free_storage_mb:5000};
        assert_eq!(m.assess(b),ModelDecision::SuitableCandidate);
    }
    #[test] fn starter_model_manifest_is_pinned_and_near_100_mb() {
        let model = starter_model_manifest();
        assert!(model.validate().is_ok());
        assert!(is_near_small_model_target(model.bytes));
        assert_eq!(model.format, ModelFormat::Gguf);
        assert_eq!(model.state, ModelState::Listed);
        assert!(!model.can_infer());
    }
    #[test] fn rejects_missing_checksum() { let mut m=model(); m.sha256.clear(); assert!(m.validate().is_err()); }
    #[test] fn first_model_catalogue_target_is_about_100_mb() {
        assert!(is_near_small_model_target(100_000_000));
        assert!(is_near_small_model_target(115_000_000));
        assert!(!is_near_small_model_target(700_000_000));
    }
}
