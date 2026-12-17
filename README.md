# TableForge — Stage 1 (HopeAI JPM 2027 Clinical Dev Benchmark Online Challenge)

Specification-first generation of clinical study report (CSR) tables from ADaM datasets, with cell-level traceability.
The LLM never produces a number: it produces a specification that a human approves and a deterministic engine executes.

- Live demo: https://yanzzzk.github.io/tableforge/
- Paper (design and pre-registered evaluation protocol): `paper/TableForge_Stage1_paper.pdf`
- Product film: `video/TableForge_demo_1080p.mp4`

Author: Yan Li, Columbia University. Track: clinical data analysis. Public data only (CDISC Pilot ADaM via PHUSE Test Data Factory; pharmaverseadam).
Code for the runnable product follows with Stage 2 (December 29, 2026).

## Run the demo locally

Open `index.html` in any modern browser (no build step, no network dependencies). Keyboard: ← / → move between the four product screens. `index.html?autoplay=1` plays the guided two-minute tour used in the film.

## Layout

- `index.html`, `styles.css`, `app.js`, `data.js` — the interactive prototype (vanilla HTML/CSS/JS)
- `paper/` — Stage 1 design document and the one-page problem definition
- `diagram/` — workflow diagram (PDF and PNG)
- `video/` — narrated product film (1080p and 720p) and poster frame
- `demo-screens/` — screenshots of the four product screens
