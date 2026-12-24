//! Wonder Core: small, dependency-light native foundation shared by Android
//! and desktop companions. This crate deliberately does not claim root access,
//! model execution, or device repair; those capabilities require explicit,
//! separately permissioned adapters.

pub mod content;
pub mod models;
pub mod providers;
pub mod media;
pub mod storage;
pub mod workspace;
pub mod simulation;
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



/// Hardware budget supplied by the user or measured by the native Android
/// adapter. Values are estimates until the adapter reads live device state.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct DeviceBudget {
    pub total_ram_mb: u32,
    pub free_storage_mb: u64,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum ModelFit {
    GoodCandidate,
    StorageConstrained,
    MemoryUnverified,
    TooLarge,
}

impl DeviceBudget {
    /// Conservative first-pass gate, not a performance guarantee. The app
    /// keeps storage headroom for Android, downloads and user documents.
    pub fn assess_model(&self, model_bytes: u64) -> ModelFit {
        const STORAGE_RESERVE_MB: u64 = 2048;
        const MAX_INITIAL_MODEL_MB: u64 = 1536;
        if self.total_ram_mb == 0 { return ModelFit::MemoryUnverified; }
        let model_mb = (model_bytes.saturating_add(1_048_575)) / 1_048_576;
        if model_mb > MAX_INITIAL_MODEL_MB { return ModelFit::TooLarge; }
        if self.free_storage_mb < model_mb.saturating_add(STORAGE_RESERVE_MB) {
            return ModelFit::StorageConstrained;
        }
        if self.total_ram_mb < 4096 { return ModelFit::MemoryUnverified; }
        ModelFit::GoodCandidate
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test] fn four_gb_phone_accepts_only_small_models_with_headroom() {
        let phone = DeviceBudget { total_ram_mb: 4096, free_storage_mb: 5120 };
        assert_eq!(phone.assess_model(1_000_000_000), ModelFit::GoodCandidate);
        assert_eq!(phone.assess_model(2_000_000_000), ModelFit::TooLarge);
    }
    #[test] fn storage_reserve_is_protected() {
        let phone = DeviceBudget { total_ram_mb: 4096, free_storage_mb: 2500 };
        assert_eq!(phone.assess_model(1_000_000_000), ModelFit::StorageConstrained);
    }
    #[test] fn unknown_ram_never_gets_a_positive_fit() {
        let phone = DeviceBudget { total_ram_mb: 0, free_storage_mb: 9000 };
        assert_eq!(phone.assess_model(300_000_000), ModelFit::MemoryUnverified);
    }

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


/// JNI entry point consumed by the native Kotlin Android shell.
/// This reports core state only; it does not claim a model is installed or ready.
#[cfg(feature = "android-jni")]
#[no_mangle]
pub extern "system" fn Java_com_barangel_wonderai_core_WonderCoreBridge_nativeCoreStatus(
    mut env: jni::JNIEnv,
    _class: jni::objects::JClass,
    connectivity: jni::objects::JString,
) -> jni::sys::jstring {
    let connection: String = env
        .get_string(&connectivity)
        .map(|value| value.into())
        .unwrap_or_else(|_| "unknown".to_string());
    let state = match connection.as_str() {
        "online" => "online",
        "offline" => "offline",
        _ => "unknown",
    };
    let runtime = RuntimeStatus::new(match state {
        "online" => Connectivity::Online,
        "offline" => Connectivity::Offline,
        _ => Connectivity::Unknown,
    });
    let available_offline = runtime
        .capability_state(&CAPABILITIES[0]) == CapabilityState::Ready;
    let response = format!(
        "{{\"core\":\"wonder-core\",\"version\":\"{}\",\"connectivity\":\"{}\",\"downloaded_knowledge_available\":{}}}",
        runtime.core_version, state, available_offline
    );
    env.new_string(response)
        .map(|value| value.into_raw())
        .unwrap_or(std::ptr::null_mut())
}


/// Return the embedded LoveWorld study catalogue to the native Android tab.
#[cfg(feature = "android-jni")]
#[no_mangle]
pub extern "system" fn Java_com_barangel_wonderai_core_WonderCoreBridge_nativeLoveWorldCatalogJson(
    mut env: jni::JNIEnv,
    _class: jni::objects::JClass,
) -> jni::sys::jstring {
    let response = crate::content::love_world_catalog_json();
    env.new_string(response)
        .map(|value| value.into_raw())
        .unwrap_or(std::ptr::null_mut())
}

/// Return the embedded mechanical engineering and craftsmanship curriculum.
#[cfg(feature = "android-jni")]
#[no_mangle]
pub extern "system" fn Java_com_barangel_wonderai_core_WonderCoreBridge_nativeMechanicalCraftCatalogJson(
    mut env: jni::JNIEnv,
    _class: jni::objects::JClass,
) -> jni::sys::jstring {
    let response = crate::content::mechanical_craft_catalog_json();
    env.new_string(response)
        .map(|value| value.into_raw())
        .unwrap_or(std::ptr::null_mut())
}

/// Return the canonical offline course catalogue to the Android presentation layer.
/// This is real data parsed from the embedded curriculum JSON, not a hardcoded UI list.
#[cfg(feature = "android-jni")]
#[no_mangle]
pub extern "system" fn Java_com_barangel_wonderai_core_WonderCoreBridge_nativeCourseCatalogJson(
    mut env: jni::JNIEnv,
    _class: jni::objects::JClass,
) -> jni::sys::jstring {
    let response = match crate::content::course_summaries() {
        Ok(courses) => serde_json::to_string(&courses).unwrap_or_else(|_| "[]".to_string()),
        Err(_) => "[]".to_string(),
    };
    env.new_string(response)
        .map(|value| value.into_raw())
        .unwrap_or(std::ptr::null_mut())
}

/// JSON result for the native ideal gear-pair calculator.
#[cfg(feature = "android-jni")]
#[no_mangle]
pub extern "system" fn Java_com_barangel_wonderai_core_WonderCoreBridge_nativeGearPairJson(
    mut env: jni::JNIEnv,
    _class: jni::objects::JClass,
    driver_teeth: jni::sys::jint,
    driven_teeth: jni::sys::jint,
    input_rpm: jni::sys::jdouble,
    input_torque_nm: jni::sys::jdouble,
) -> jni::sys::jstring {
    let input = crate::simulation::GearPairInput {
        driver_teeth: driver_teeth.max(0) as u32,
        driven_teeth: driven_teeth.max(0) as u32,
        input_rpm,
        input_torque_nm,
    };
    let response = match input.calculate() {
        Ok(value) => serde_json::to_string(&value).unwrap_or_else(|_| "{}".into()),
        Err(error) => serde_json::json!({"error": format!("{:?}", error)}).to_string(),
    };
    env.new_string(response).map(|value| value.into_raw()).unwrap_or(std::ptr::null_mut())
}

/// JSON result from a bounded Rapier 3D rigid-body drop experiment.
#[cfg(feature = "android-jni")]
#[no_mangle]
pub extern "system" fn Java_com_barangel_wonderai_core_WonderCoreBridge_nativeDropTestJson(
    mut env: jni::JNIEnv,
    _class: jni::objects::JClass,
    height_m: jni::sys::jdouble,
) -> jni::sys::jstring {
    let response = match crate::simulation::simulate_rigid_body_drop(height_m as f32, 1200) {
        Ok(value) => serde_json::to_string(&value).unwrap_or_else(|_| "{}".into()),
        Err(error) => serde_json::json!({"error": format!("{:?}", error)}).to_string(),
    };
    env.new_string(response).map(|value| value.into_raw()).unwrap_or(std::ptr::null_mut())
}

/// Return the offline 3D workshop project packs to the native Android learning screen.
#[cfg(feature = "android-jni")]
#[no_mangle]
pub extern "system" fn Java_com_barangel_wonderai_core_WonderCoreBridge_nativeThreeDWorkshopCatalogJson(
    mut env: jni::JNIEnv,
    _class: jni::objects::JClass,
) -> jni::sys::jstring {
    let response = crate::content::three_d_workshop_catalog_json();
    env.new_string(response).map(|value| value.into_raw()).unwrap_or(std::ptr::null_mut())
}
