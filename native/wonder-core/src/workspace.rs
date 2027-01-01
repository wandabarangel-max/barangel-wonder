//! Shared application workspace state. Android UI adapters render this state;
//! they do not duplicate navigation or product rules.

use crate::content::{AppSpace, APP_SPACES};

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum ExperienceMode { Live, Creation, Cinematic }

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct WorkspaceState {
    pub active_space: String,
    pub mode: ExperienceMode,
    pub search_query: String,
    pub offline_first: bool,
}

#[derive(Clone, Debug, PartialEq, Eq)]
pub enum WorkspaceError { UnknownSpace, EmptySearch }

impl Default for WorkspaceState {
    fn default() -> Self {
        Self { active_space: "wonder".into(), mode: ExperienceMode::Live, search_query: String::new(), offline_first: true }
    }
}

impl WorkspaceState {
    pub fn navigate(&mut self, id: &str) -> Result<(), WorkspaceError> {
        if APP_SPACES.iter().any(|space| space.id == id) {
            self.active_space = id.to_owned();
            Ok(())
        } else { Err(WorkspaceError::UnknownSpace) }
    }

    pub fn set_mode(&mut self, mode: ExperienceMode) { self.mode = mode; }

    pub fn set_search(&mut self, query: &str) -> Result<(), WorkspaceError> {
        if query.trim().is_empty() { return Err(WorkspaceError::EmptySearch); }
        self.search_query = query.trim().to_owned();
        Ok(())
    }

    pub fn active_destination(&self) -> Option<&'static AppSpace> {
        APP_SPACES.iter().find(|space| space.id == self.active_space)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test] fn starts_at_wonder_ai() {
        let state=WorkspaceState::default();
        assert_eq!(state.active_destination().unwrap().title,"Wonder AI");
    }
    #[test] fn all_major_spaces_are_navigable() {
        let mut state=WorkspaceState::default();
        for space in APP_SPACES { assert!(state.navigate(space.id).is_ok()); }
        assert_eq!(APP_SPACES.len(),12);
    }
    #[test] fn unknown_destination_is_rejected() {
        let mut state=WorkspaceState::default();
        assert_eq!(state.navigate("not-a-real-space"),Err(WorkspaceError::UnknownSpace));
    }
    #[test] fn search_input_is_trimmed_and_validated() {
        let mut state=WorkspaceState::default();
        assert!(state.set_search("  ").is_err());
        assert!(state.set_search("  welding  ").is_ok());
        assert_eq!(state.search_query,"welding");
    }
}
