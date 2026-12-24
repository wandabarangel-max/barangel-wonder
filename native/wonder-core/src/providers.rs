//! External AI provider configuration and safe routing metadata.
//! Secrets are deliberately excluded from Debug output and must be stored by
//! the Android adapter using Keystore-backed encryption, never in source code.

use std::fmt;

#[derive(Clone, PartialEq, Eq)]
pub struct ApiSecret(String);
impl ApiSecret {
    pub fn new(value: String) -> Result<Self, &'static str> {
        if value.trim().is_empty() { return Err("API key cannot be empty"); }
        Ok(Self(value))
    }
    pub fn expose_for_request(&self) -> &str { &self.0 }
}
impl fmt::Debug for ApiSecret {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result { f.write_str("ApiSecret([REDACTED])") }
}

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct AiProvider {
    pub id: String,
    pub display_name: String,
    pub endpoint: String,
    pub model_id: String,
    pub enabled: bool,
    pub secret_reference: Option<String>,
    pub supports_streaming: bool,
    pub supports_tools: bool,
}

impl AiProvider {
    pub fn validate(&self) -> Result<(), &'static str> {
        if self.id.trim().is_empty() || self.model_id.trim().is_empty() { return Err("provider and model identifiers are required"); }
        if !self.endpoint.starts_with("https://") { return Err("provider endpoint must use HTTPS"); }
        if self.secret_reference.as_deref() == Some("") { return Err("secret reference cannot be empty"); }
        Ok(())
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum InferenceRoute { OfflineModel, RemoteProvider, NoRoute }

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct RoutingAvailability { pub offline_model_ready: bool, pub online: bool, pub enabled_provider_count: usize }

pub fn choose_route(a: RoutingAvailability, prefer_offline: bool) -> InferenceRoute {
    if prefer_offline && a.offline_model_ready { return InferenceRoute::OfflineModel; }
    if a.online && a.enabled_provider_count > 0 { return InferenceRoute::RemoteProvider; }
    if a.offline_model_ready { return InferenceRoute::OfflineModel; }
    InferenceRoute::NoRoute
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test] fn secret_debug_is_redacted() {
        let s=ApiSecret::new("super-secret".into()).unwrap();
        assert!(!format!("{:?}",s).contains("super-secret"));
    }
    #[test] fn insecure_provider_is_rejected() {
        let p=AiProvider{id:"p".into(),display_name:"Provider".into(),endpoint:"http://bad".into(),model_id:"m".into(),enabled:true,secret_reference:None,supports_streaming:false,supports_tools:false};
        assert!(p.validate().is_err());
    }
    #[test] fn offline_model_works_without_network() {
        assert_eq!(choose_route(RoutingAvailability{offline_model_ready:true,online:false,enabled_provider_count:0},false),InferenceRoute::OfflineModel);
    }
}
