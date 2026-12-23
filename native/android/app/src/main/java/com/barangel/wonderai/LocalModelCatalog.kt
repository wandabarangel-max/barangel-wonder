package com.barangel.wonderai

data class LocalModelAsset(
    val id: String,
    val displayName: String,
    val fileName: String,
    val quantisation: String,
    val expectedBytes: Long,
    val sha256: String,
    val license: String,
    val sourceUrl: String,
    val sourcePage: String,
    val runtime: String,
    val estimatedRam: String
)

/**
 * First small offline model candidate. The exact revision and checksum are
 * pinned so a moving repository branch cannot silently replace the model.
 */
object LocalModelCatalog {
    val starter = LocalModelAsset(
        id = "smollm2-135m-instruct-q4km",
        displayName = "SmolLM2 135M Instruct · Q4_K_M",
        fileName = "SmolLM2-135M-Instruct-Q4_K_M.gguf",
        quantisation = "4-bit Q4_K_M",
        expectedBytes = 105_486_746L,
        sha256 = "dd18a11b8634d1684448986b8c166f75319f52082d759654aaa8fe5bd2f057e3",
        license = "Apache-2.0",
        sourceUrl = "https://huggingface.co/backpack-run/SmolLM2-135M-Instruct-GGUF/resolve/c6bd4cde2422fa874953b15ac830fabfae34abcf/SmolLM2-135M-Instruct-Q4_K_M.gguf",
        sourcePage = "https://huggingface.co/backpack-run/SmolLM2-135M-Instruct-GGUF",
        runtime = "llama.cpp GGUF runtime (Android integration pending)",
        estimatedRam = "About 1.14 GB estimated; actual use depends on context and runtime settings"
    )
}
