package com.barangel.wonderai

/**
 * Curated starter media catalogue. Every photograph carries creator, source and
 * licence metadata so attribution is visible inside the application.
 */
data class MediaAsset(
    val id: String,
    val title: String,
    val caption: String,
    val imageUrl: String,
    val creator: String,
    val licence: String,
    val sourcePage: String
)

object MediaCatalog {
    val featured = listOf(
        MediaAsset(
            id = "africa-welding-workshop",
            title = "African Welding Workshop",
            caption = "Metal fabrication and practical workshop learning · Nigeria",
            imageUrl = "https://commons.wikimedia.org/wiki/Special:FilePath/Welding_Workshop.jpg",
            creator = "Fahariya",
            licence = "CC BY-SA 4.0",
            sourcePage = "https://commons.wikimedia.org/wiki/File:Welding_Workshop.jpg"
        ),
        MediaAsset(
            id = "africa-solar-technicians",
            title = "Solar Installation Technicians",
            caption = "Renewable energy installation · Ghana",
            imageUrl = "https://commons.wikimedia.org/wiki/Special:FilePath/Solar_panel_installation_techicians.jpg",
            creator = "SAgbley",
            licence = "CC BY-SA 4.0",
            sourcePage = "https://commons.wikimedia.org/wiki/File:Solar_panel_installation_techicians.jpg"
        ),
        MediaAsset(
            id = "uganda-construction-engineers",
            title = "Engineering on Site",
            caption = "Metal reinforcement and structural construction · Uganda",
            imageUrl = "https://commons.wikimedia.org/wiki/Special:FilePath/Engineers_at_the_Construction_Site_05.jpg",
            creator = "Manu4ster",
            licence = "CC BY-SA 4.0",
            sourcePage = "https://commons.wikimedia.org/wiki/File:Engineers_at_the_Construction_Site_05.jpg"
        ),
        MediaAsset(
            id = "lagos-local-welder",
            title = "Local Welder Workshop",
            caption = "Independent metalworking practice · Lagos, Nigeria",
            imageUrl = "https://commons.wikimedia.org/wiki/Special:FilePath/Local_welder_workshop_in_Lagos.jpg",
            creator = "Jonywikis",
            licence = "CC0 1.0",
            sourcePage = "https://commons.wikimedia.org/wiki/File:Local_welder_workshop_in_Lagos.jpg"
        )
    )
}
