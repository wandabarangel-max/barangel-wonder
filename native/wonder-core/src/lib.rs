//! Wonder Core: small, dependency-light native foundation shared by Android
//! and desktop companions. This crate deliberately does not claim root access,
//! model execution, or device repair; those capabilities require explicit,
//! separately permissioned adapters.
use std::fmt;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Connectivity { Offline, Online, Unknown }

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum CapabilityState { Ready, NeedsNetwork, NeedsSetup, Unsupported, PermissionRequired }

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Capability {
    pub id: &'static str,
    pub title: &'static str,
    pub offline_state: CapabilityState,
    pub online_state: CapabilityState,
}

pub const CAPABILITIES: &[Capability] = &[
    Capability { id: "knowledge.local", title: "Downloaded knowledge library", offline_state: CapabilityState::Ready, online_state: CapabilityState::Ready },
    Capability { id: "study.progress", title: "Study progress and notes", offline_state: CapabilityState::Ready, online_state: CapabilityState::Ready },
    Capability { id: "engineering.calculators", title: "Engineering calculators", offline_state: CapabilityState::Ready, online_state: CapabilityState::Ready },
    Capability { id: "ai.local", title: "On-device AI model", offline_state: CapabilityState::NeedsSetup, online_state: CapabilityState::NeedsSetup },
    Capability { id: "ai.cloud", title: "Cloud AI and research", offline_state: CapabilityState::NeedsNetwork, online_state: CapabilityState::NeedsSetup },
    Capability { id: "device.diagnostics", title: "Device diagnostics", offline_state: CapabilityState::PermissionRequired, online_state: CapabilityState::PermissionRequired },
];

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct RuntimeStatus {
    pub connectivity: Connectivity,
    pub app_version: &'static str,
    pub core_version: &'static str,
}

impl RuntimeStatus {
    pub fn new(connectivity: Connectivity) -> Self {
        Self { connectivity, app_version: env!("CARGO_PKG_VERSION"), core_version: env!("CARGO_PKG_VERSION") }
    }
    pub fn capability_state(&self, capability: &Capability) -> CapabilityState {
        match self.connectivity {
            Connectivity::Offline => capability.offline_state,
            Connectivity::Online => capability.online_state,
            Connectivity::Unknown => CapabilityState::NeedsSetup,
        }
    }
}

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct ModelManifest {
    pub id: String,
    pub display_name: String,
    pub format: ModelFormat,
    pub estimated_bytes: u64,
    pub license: String,
    pub source_uri: String,
}
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum ModelFormat { Gguf, Onnx, Tflite, ExecuTorch, Unknown }

impl ModelManifest {
    /// Reject unsafe or incomplete model metadata before download/import.
    pub fn validate(&self) -> Result<(), ModelManifestError> {
        if self.id.trim().is_empty() || self.display_name.trim().is_empty() {
            return Err(ModelManifestError::MissingIdentity);
        }
        if !self.source_uri.starts_with("https://") {
            return Err(ModelManifestError::InsecureSource);
        }
        if self.estimated_bytes == 0 { return Err(ModelManifestError::UnknownSize); }
        if self.license.trim().is_empty() { return Err(ModelManifestError::MissingLicense); }
        Ok(())
    }
}

#[derive(Clone, Debug, PartialEq, Eq)]
pub enum ModelManifestError { MissingIdentity, InsecureSource, UnknownSize, MissingLicense }
impl fmt::Display for ModelManifestError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result { write!(f, "{:?}", self) }
}
impl std::error::Error for ModelManifestError {}

#[cfg(test)]
mod tests {
    use super::*;
    #[test] fn offline_knowledge_remains_available() {
        let s = RuntimeStatus::new(Connectivity::Offline);
        assert_eq!(s.capability_state(&CAPABILITIES[0]), CapabilityState::Ready);
        assert_eq!(s.capability_state(&CAPABILITIES[4]), CapabilityState::NeedsNetwork);
    }
    #[test] fn local_model_is_not_claimed_ready_before_setup() {
        let s = RuntimeStatus::new(Connectivity::Offline);
        assert_eq!(s.capability_state(&CAPABILITIES[3]), CapabilityState::NeedsSetup);
    }
    #[test] fn model_manifest_requires_https_and_license() {
        let m = ModelManifest { id:"tiny".into(), display_name:"Tiny model".into(), format:ModelFormat::Gguf, estimated_bytes:1, license:"Apache-2.0".into(), source_uri:"https://example.org/model.gguf".into() };
        assert!(m.validate().is_ok());
    }
}
