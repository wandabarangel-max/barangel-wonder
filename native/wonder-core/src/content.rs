//! Embedded, offline-first content catalogue for the Wonder AI application.
//! The source JSON files remain the editable canonical data; include_str! embeds
//! their current contents into the Rust library at compile time.

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum ResourceKind { Knowledge, Curriculum, PracticalCourses, LoveWorld, AutomotiveWorkshop, MechanicalCraftSchool, ThreeDWorkshopProjects }

#[derive(Clone, Copy, Debug)]
pub struct EmbeddedResource {
    pub id: &'static str,
    pub title: &'static str,
    pub kind: ResourceKind,
    pub media_policy: &'static str,
    pub json: &'static str,
}

pub const RESOURCES: &[EmbeddedResource] = &[
    EmbeddedResource {
        id: "barangel-knowledge",
        title: "barAngel Canon and Knowledge",
        kind: ResourceKind::Knowledge,
        media_policy: "Text and structured knowledge embedded for offline use; linked media is resolved by the media library.",
        json: include_str!("../../../data/barangel_knowledge.json"),
    },
    EmbeddedResource {
        id: "university-curriculum",
        title: "barAngel Virtual University Curriculum",
        kind: ResourceKind::Curriculum,
        media_policy: "Curriculum metadata embedded; lesson media is stored in separately versioned content packs.",
        json: include_str!("../../../data/university_curriculum.json"),
    },
    EmbeddedResource {
        id: "practical-courses",
        title: "African Craft and Practical Skills Courses",
        kind: ResourceKind::PracticalCourses,
        media_policy: "Practical course sequences embedded; downloadable video and image packs remain licence-aware.",
        json: include_str!("../../../data/barangel_project_courses.json"),
    },
    EmbeddedResource {
        id: "loveworld-courses",
        title: "LoveWorld Teaching and Truth Studies",
        kind: ResourceKind::LoveWorld,
        media_policy: "Official links and guided study metadata embedded for offline browsing; streamed teachings require network access.",
        json: include_str!("../../../data/loveworld_courses.json"),
    },
    EmbeddedResource {
        id: "automotive-virtual-workshop",
        title: "Automotive Systems Virtual Workshop",
        kind: ResourceKind::AutomotiveWorkshop,
        media_policy: "Vehicle systems, guided disassembly, fault scenarios and generator design data embedded for offline study; external video/image references require internet.",
        json: include_str!("../../../data/automotive_virtual_workshop.json"),
    },
    EmbeddedResource {
        id: "mechanical-craft-school",
        title: "Mechanical Engineering and Master Craftsmanship",
        kind: ResourceKind::MechanicalCraftSchool,
        media_policy: "Mechanical engineering, technologist, technician and craft pathways embedded for offline study; external media and optional CAD/simulation tools require their own downloads.",
        json: include_str!("../../../data/mechanical_engineering_craft_school.json"),
    },
    EmbeddedResource {
        id: "3d-workshop-projects",
        title: "barAngel 3D Workshop Teardown and Rebuild Project Packs",
        kind: ResourceKind::ThreeDWorkshopProjects,
        media_policy: "Part lists, disassembly and assembly sequences, fault scenarios and inspection checks are embedded offline; optimized 3D meshes are separate downloadable assets.",
        json: include_str!("../../../data/3d_workshop_projects.json"),
    },
];

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct AppSpace {
    pub id: &'static str,
    pub title: &'static str,
    pub description: &'static str,
}

pub const APP_SPACES: &[AppSpace] = &[
    AppSpace { id: "wonder", title: "Wonder AI", description: "Central intelligence, chat, research and creation." },
    AppSpace { id: "university", title: "barAngel Virtual University", description: "Multidisciplinary learning, projects, assessments and tutors." },
    AppSpace { id: "technology", title: "Technology and Invention", description: "Research, design, calculation, simulation and prototyping." },
    AppSpace { id: "workshops", title: "Workshops and Laboratories", description: "Practical crafts, engineering workshops and virtual labs." },
    AppSpace { id: "ai-lab", title: "AI Research Laboratory", description: "Models, agents, datasets and AI experimentation." },
    AppSpace { id: "research", title: "Research Centre", description: "Knowledge discovery, evidence review and technical library." },
    AppSpace { id: "kingdom", title: "barAngel Kingdom", description: "Institutions, enterprise, infrastructure and service projects." },
    AppSpace { id: "cinematic", title: "Cinematic Universe", description: "Stories, films, characters and immersive worlds." },
    AppSpace { id: "digital", title: "Digital Universe", description: "Connected tools, spaces, projects and experiences." },
    AppSpace { id: "creation", title: "Media and Creation Studio", description: "Original images, video, audio and design projects." },
    AppSpace { id: "library", title: "Knowledge and Media Library", description: "Offline resources, imported files, notes and saved media." },
    AppSpace { id: "shamayim", title: "SHAMAYIM", description: "Faith, wisdom, creativity, excellence and stewardship." },
];

pub fn resource_by_id(id: &str) -> Option<&'static EmbeddedResource> {
    RESOURCES.iter().find(|resource| resource.id == id)
}

/// Basic local search across embedded JSON. This is an initial index; a later
/// SQLite/FTS layer will index individual lessons, captions and media metadata.
pub fn search_embedded(query: &str) -> Vec<&'static EmbeddedResource> {
    let needle = query.trim().to_lowercase();
    if needle.is_empty() { return Vec::new(); }
    RESOURCES.iter()
        .filter(|resource| resource.title.to_lowercase().contains(&needle)
            || resource.json.to_lowercase().contains(&needle))
        .collect()
}


/// Normalised course row read from the embedded canonical JSON libraries.
#[derive(Clone, Debug, PartialEq, Eq, serde::Serialize)]
pub struct CourseSummary {
    pub id: String,
    pub title: String,
    pub level: Option<String>,
    pub domain: Option<String>,
    pub source_resource: String,
}

/// Parse the University object (courses array) and project-course array into
/// one consistent list for search, browsing and offline catalogue screens.
pub fn course_summaries() -> Result<Vec<CourseSummary>, serde_json::Error> {
    let mut output = Vec::new();
    for resource in RESOURCES.iter().filter(|r| matches!(r.kind, ResourceKind::Curriculum | ResourceKind::PracticalCourses)) {
        let value: serde_json::Value = serde_json::from_str(resource.json)?;
        let rows = value.get("courses").and_then(|v| v.as_array())
            .or_else(|| value.as_array());
        if let Some(rows) = rows {
            for (index, row) in rows.iter().enumerate() {
                let title = row.get("title").and_then(|v| v.as_str()).unwrap_or("Untitled course");
                let id = row.get("id").and_then(|v| v.as_str())
                    .map(str::to_owned).unwrap_or_else(|| format!("{}-{index}", resource.id));
                output.push(CourseSummary {
                    id,
                    title: title.to_owned(),
                    level: row.get("level").and_then(|v| v.as_str()).map(str::to_owned),
                    domain: row.get("domains").or_else(|| row.get("track"))
                        .and_then(|v| v.as_str()).map(str::to_owned),
                    source_resource: resource.id.to_owned(),
                });
            }
        }
    }
    Ok(output)
}

pub fn love_world_catalog_json() -> &'static str {
    resource_by_id("loveworld-courses").map(|resource| resource.json).unwrap_or("{\"courses\":[]}")
}

pub fn embedded_bytes() -> usize {
    RESOURCES.iter().map(|resource| resource.json.len()).sum()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn all_core_spaces_are_registered() {
        assert!(APP_SPACES.len() >= 12);
        assert_eq!(APP_SPACES[0].id, "wonder");
        assert!(APP_SPACES.iter().any(|space| space.id == "university"));
        assert!(APP_SPACES.iter().any(|space| space.id == "shamayim"));
    }

    #[test]
    fn canonical_learning_libraries_are_embedded() {
        assert_eq!(RESOURCES.len(), 7);
        assert!(resource_by_id("university-curriculum").unwrap().json.contains("Mechanical"));
        assert!(resource_by_id("practical-courses").unwrap().json.to_lowercase().contains("agricultural"));
        assert!(resource_by_id("loveworld-courses").unwrap().json.contains("Truth, Science & Philosophy"));
        assert!(resource_by_id("automotive-virtual-workshop").unwrap().json.contains("generator-from-scratch"));
        assert!(resource_by_id("automotive-virtual-workshop").unwrap().json.contains("Engine overheating"));
        assert!(resource_by_id("mechanical-craft-school").unwrap().json.contains("Master Craftsmanship"));
        assert!(resource_by_id("mechanical-craft-school").unwrap().json.contains("Agricultural machinery"));
        assert!(resource_by_id("3d-workshop-projects").unwrap().json.contains("four-stroke-engine-teardown"));
        assert!(resource_by_id("3d-workshop-projects").unwrap().json.contains("African small-scale grain mill"));
        assert!(embedded_bytes() > 10_000);
    }

    #[test]
    fn offline_search_finds_course_content() {
        let results = search_embedded("agricultural");
        assert!(results.iter().any(|resource| resource.id == "practical-courses"));
    }
}

/// Return the complete mechanical engineering and craftsmanship catalogue.
pub fn mechanical_craft_catalog_json() -> &'static str {
    resource_by_id("mechanical-craft-school").map(|resource| resource.json).unwrap_or("{}")
}

/// Return the offline 3D workshop project catalogue.
pub fn three_d_workshop_catalog_json() -> &'static str {
    resource_by_id("3d-workshop-projects").map(|resource| resource.json).unwrap_or("{\"projects\":[]}")
}
