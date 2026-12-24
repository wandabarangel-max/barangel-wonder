# Wonder AI Android — Parent Vision and Build Contract

## 0. First delivery — Wonder AI by barAngel Android app

**Immediate product priority: finish the Wonder AI Android application itself.** The wider barAngel vision has several connected layers and long-term projects, but they are not separate first-release products competing for attention.

For the first delivery:
- The product name and installable application are **Wonder AI by barAngel**.
- Wonder AI chat, intelligence, research, model/API management, agents, memory, creation tools, user settings, saved work, connectivity and reliable navigation are the core product.
- The SHAMAYIM/barAngel identity and the earlier website-inspired Android design are the app's visual and experience foundation.
- The Virtual University, Technology and invention centres, workshops and labs, AI Research Lab, Kingdom, Cinematic Universe, Digital Universe, SHAMAYIM, media, library, creation spaces and all other existing Wonder AI experiences are part of the same application. They are not optional future products or separate apps.
- The complete experience must be reachable through one coherent navigation system, with the existing website's working capabilities and content preserved in the Android package.
- Implementation may be staged by dependency and reliability, but staging must never be mistaken for reducing product scope or removing a destination from the app.
- Wonder AI intelligence, chat and creation systems must work across connected destinations where relevant; shared identity, navigation, saved work, media and account/backend services should not be duplicated per module.
- Keep the production website untouched during this Android phase. Reuse its existing modules and data as Android app resources, and add app-only improvements under mobile/.

**One complete Wonder AI application. All barAngel worlds and working spaces belong inside it.**

Status: working product foundation  
Authority: owner-provided project canon in `data/barangel_knowledge.json`, `docs/BARANGEL-CANON-AND-PROJECT-ATLAS.md`, existing Wonder AI architecture, and the owner's Android-app instructions.

## 1. What we are building

Build the Android-first **Wonder AI by barAngel** application as the living digital centre of the BARANGEL SHAMAYIM vision. It is not merely a course catalogue, chatbot, automotive school, media player or collection of disconnected tools.

The app brings intelligence, learning, research, invention, engineering, craftsmanship, media, creative worlds and practical systems into one navigable environment. It should help people understand how things work, question assumptions, create original ideas, build practical capability and turn knowledge into useful technologies and institutions.

## 2. Canonical identity and relationships

- **barAngel** — originating vision, founder identity and creative direction.
- **SHAMAYIM** — God-centred foundation: faith, wisdom, excellence and creative purpose.
- **Wonder AI** — central intelligence, homepage and heart: conversation, reasoning, research, learning, creation, memory, agents, model/provider orchestration and tools.
- **barAngel Technology** — research, engineering, invention, design, prototyping and manufacturing.
- **barAngel Kingdom** — institutions, industries, infrastructure, communities and systems intended to serve people.
- **barAngel Cinematic Universe** — stories, films, characters, visual worlds and imaginative demonstrations.
- **barAngel Virtual University** — multidisciplinary education, research, practical projects, simulation and invention.
- **barAngel Digital Universe** — the connected experience through which the worlds, tools and projects become navigable.

The five connected pillars are Technology, Kingdom, Cinematic Universe, Virtual University and Digital Universe. They expand Wonder AI; none replaces or overshadows it.

## 3. Freedom, creativity and education

The learning philosophy rejects an education model that trains people only to memorise, obey, consume finished technology or remain permanently dependent on external systems.

The app should cultivate:
- independent thought, curiosity, sound judgement and the ability to question assumptions;
- first-principles understanding, not rote instructions alone;
- original invention, design, experimentation, repair, manufacture and entrepreneurship;
- practical self-reliance, local capability, maintainability and community problem-solving;
- access to multiple knowledge traditions, including African knowledge, technologies, craft and historical engineering;
- responsible use of open knowledge and external resources without treating any one institution as the boundary of imagination.

Unfamiliar and unconventional ideas may be investigated fairly. Their status must remain clear: idea, hypothesis, research question, demonstrated result or independently validated system. Openness is not the same as declaring every claim proven.

## 4. Faith, Bible and knowledge integrity

SHAMAYIM is God-centred and Christian. Respect the user's faith and include biblical study, wisdom, Bezalel- and Oholiab-inspired craftsmanship, creativity and stewardship.

Keep these categories distinguishable:
- biblical text and cited Scripture;
- theological interpretation;
- historical and archaeological evidence;
- engineering and scientific evidence;
- frontier hypotheses and speculative concepts;
- fiction and cinematic world-building.

Never invent Bible quotations, citations, sources, test results or completed inventions. Respect African cultures as diverse, specific traditions rather than one generic aesthetic.

## 5. University scope — broad and balanced

The University serves engineering students, technologists, technicians, inventors, researchers, makers and craftsmen. Engineer, Technologist and Technician pathways are complementary.

The curriculum must cover, and continue expanding across:
- mathematics, physics, chemistry, computing and engineering foundations;
- mechanical engineering, machine design, mechanisms, thermofluids and manufacturing;
- electrical and electronic engineering, power systems and instrumentation;
- civil, structural, construction, water and infrastructure engineering;
- materials, metallurgy, welding, fabrication, machining, CNC and additive manufacturing;
- mechatronics, robotics, automation, control and embedded systems;
- energy generation, renewables, storage, batteries and power conversion;
- agriculture, food systems, irrigation, machinery and environmental technology;
- computing, software, AI, data, cybersecurity and digital manufacturing;
- transportation and mobility, including automotive and EV engineering as individual domains—not the organising centre;
- product design, African technologies, indigenous knowledge, crafts and artisan skills;
- Bible studies, Christian wisdom and Bezalel-inspired creative practice.

Mechanical Engineering is an important and deep pathway. Automotive is one application area within the wider curriculum, not the main school.

## 6. Learning-to-invention lifecycle

Connect the full lifecycle:

**Imagine → Research → Discover → Conceptualise → Design → Calculate → Simulate → Experiment → Prototype → Manufacture → Test → Improve → Commercialise.**

A strong lesson should include:
1. clear first-principles explanation and vocabulary;
2. labelled diagrams, photographs, animations or other visual teaching;
3. relevant formulas, SI units, assumptions and worked examples;
4. verified references, videos or demonstrations with source attribution;
5. a simulation or virtual experiment where useful;
6. a safe, practical task and tools/materials list;
7. a project, job sheet, measurements and evidence record;
8. assessment, reflection, fault-finding and improvement.

Bible/craft inspiration can inform purpose and creative practice; technical performance is established by appropriate engineering work and tests.

## 7. Three experience modes

- **LIVE:** current information, real tools, education, research and practical project work.
- **CREATION:** invention, design exploration, original work, prototyping and experimentation.
- **CINEMATIC:** storytelling, world-building, film and immersive presentation.

## Native Android implementation boundary

The intended Android deliverable is a native Kotlin + Rust application, not a website wrapped in a WebView.

- Kotlin owns Android lifecycle, native UI/navigation, permissions, notifications, media/file access, device integration and platform services.
- Rust owns portable domain logic, capability policy, data validation, model/resource policy and performance-sensitive shared services.
- JNI is a narrow boundary between Kotlin and Rust; native libraries are built per Android ABI with the Android NDK.
- AI provider calls use authenticated backend/provider adapters. Provider secrets must never be embedded in the APK.
- Local model support is a separate runtime integration with explicit RAM, storage, licence and device compatibility checks.
- The existing Capacitor package under mobile/ is an interim compatibility/build path, not the finished native Kotlin/Rust app.
- Native source begins under native/android/ and native/wonder-core/. Do not claim native app completion until Gradle builds the Kotlin app, Rust JNI libraries are packaged for supported ABIs, and the app is tested on emulator and physical Android hardware.

## 8. Wonder AI and technology architecture

Preserve the existing Wonder AI chat, study and creative modes, AI providers, API Manager, research/browser features, agents, memory, image/video tools, backend and account integrations.

Develop barAngel-owned software layers:
1. identity, personality and operating principles;
2. owner-controlled knowledge, source library and memory;
3. agents, tools, orchestration and validation;
4. provider-independent model gateway and API management;
5. local model support and, as a separate long-term research programme, foundation-model development.

Do not describe external-model access as a trained barAngel foundation model. Do not expose API keys or secrets in the Android client or public repository.

## 9. Practical laboratories and creative systems

Connect the University to:
- CAD/CAM/CAE, AI-assisted design and 3D modelling;
- Blender, Python, code labs and digital manufacturing;
- engineering calculations, visualisers and simulations;
- virtual workshops, labs, machines, experiments and educational games;
- research libraries, source discovery, project notebooks and media;
- user-owned photos, diagrams, videos and project evidence;
- AI tutors and specialist agents that support learning without replacing learner judgement.

Simulations must disclose what they model and what they do not. A visual demonstrator must not be presented as a validated engineering solver.

## 10. Media, sources and offline use

The app should make learning visual and navigable. Curate media by course, lesson, skill and project. Embed content only where permitted; otherwise provide a clear source link. Download files only where the source licence and provider terms allow it. Preserve author, publisher, URL, retrieval date and licence information. Do not rip protected videos or imply that a search-results page is a curated lesson.

Use online, offline and hybrid operation:
- bundled app shell and supported local learning tools work offline;
- user-imported media and saved work remain available locally;
- cloud AI, live search, hosted agents and streaming need connectivity;
- local models work offline only when a compatible model is installed and the device can run it.

## 11. Android-first boundary and preservation

- Active implementation target: Android app under `mobile/`.
- Production website is frozen for this phase; do not redesign, rewrite or deploy website files.
- Reuse existing website modules and data as bundled resources where appropriate.
- Do not remove or regress existing Wonder AI features to make room for new worlds.
- Do not merge the working branch or claim a release without checks and owner approval.
- Separate coded, CI-passed, emulator-tested and physically-tested status.

## 12. Build and truth labels

Use explicit status labels: VISION, RESEARCH, CONCEPT, SOFTWARE, TARGET and VALIDATED. A green configuration is not proof of successful runtime behaviour. A successful CI build is not proof of physical-device usability.

The Android acceptance journey is:
1. launch offline into the branded Wonder AI command centre;
2. reach Wonder AI and preserve existing AI modes;
3. navigate every major world and discipline;
4. open a lesson with visuals and verified source attribution;
5. complete a practical task or simulation;
6. save progress, notes, measurements and media;
7. reopen saved work offline;
8. reconnect and verify supported sync;
9. install and test on a real Android device.

This document is a build contract derived from the canonical project sources and owner instructions. It does not claim that every feature described above is already implemented.
