# Audit Trail

**Learn governance, risk and compliance (GRC) from zero by playing a story game.**

The breach happened at 2:47 a.m. You start as a GRC intern at Novaterra Pay, a fictional Indian fintech, the next morning. Every floor of the company’s tower is a world of lessons, quizzes, decisions and a boss battle. Climb from Intern to CISO, and leave with a portfolio of real GRC work samples.

![Audit Trail title screen](docs/screenshots/title.png)

**Play it:** https://kothyaritushar-alt.github.io/Audit-Trail/



https://github.com/user-attachments/assets/638f11e8-1799-4045-a154-3bb79dba9cea



## Why it exists

Most GRC courses are slides and acronyms. Audit Trail teaches the same material through a story where your choices have consequences, and it holds itself to one rule: **every fact links to its official source.** Standards and laws change, so every source shows the date it was last checked, and the [verification log](docs/VERIFICATION.md) records each content review.

## What’s inside (Phase 1)

| | |
|---|---|
| **Floor 1, Day Zero** | What GRC is, the CIA triad, policies, standards, procedures and guidelines, preventive, detective and corrective controls, ISO 27001 Annex A themes |
| **Floor 2, The Risk Engine** | Risk and its building blocks, heat maps, inherent and residual risk, SLE, ARO and ALE, FAIR, risk appetite and tolerance, the risk register, risk responses, and the **Launch Committee** boss battle |
| **Floors 3 to 13** | ISO 27001, NIST CSF 2.0 and SP 800-53, CERT-In, DPDP Act and Rules, GDPR, HIPAA, PCI DSS, SOC 2 and third-party risk, audit, AI governance (NIST AI RMF, ISO/IEC 42001, EU AI Act) and board reporting. See the [roadmap](docs/ROADMAP.md). |

## How it plays

- **Built for beginners.** One idea per screen, one big button that always says what happens next, plain words first and the official term second. Meera, your mentor, explains the game as you go.
- **Story scenes** with a cast of hologram characters: Meera (Head of GRC), Kabir (a COO who wants to cut corners) and ARIA (the company AI, which gets its own floor later).
- **Six question types:** single choice, multiple choice, sorting, ordering, number problems (in rupees) and a clickable risk heat map. Every answer comes with an explanation and its source.
- **Decisions with consequences.** Your choices change company trust and are written to your **audit trail**, a timestamped log, because in GRC, what isn’t recorded didn’t happen.
- **Boss battles.** Win over the launch committee by answering with risk, not fear.
- **Codex:** every term you learn, in plain words with the official wording and source.
- **Memory Vault:** questions you miss come back on a spaced-repetition schedule (Leitner system).
- **Portfolio Forge:** build your own risk register and export it as Markdown for your GitHub, or CSV for Excel and Google Sheets.
- **Ranks and badges:** Intern → GRC Analyst → Senior Analyst → Lead Auditor → GRC Manager → CISO.
- **Novaterra Tower in 3D:** modelled in Blender, rendered live in the browser with rain, reflections and floors that light up as you clear them.
- **Original sound design:** rain on glass, building hum, stamps, chimes and a boardroom tension loop.
- **Accessible:** keyboard friendly, reduced-motion option, large-text option, adjustable or mutable sound, low-power 3D mode, works on phones.

| | |
|---|---|
| ![Hub](docs/screenshots/hub.png) | ![Concept card](docs/screenshots/lesson.png) |
| ![Heat map question](docs/screenshots/question.png) | ![Boss battle](docs/screenshots/boss.png) |

## Accuracy policy

- Facts come from primary or authoritative sources: NIST, ISO, OCEG, the FAIR Institute, ISACA, government gazettes and regulators.
- Short definitions are quoted exactly and attributed. ISO standards are paid, copyrighted documents, so the game explains them in its own words and never reproduces their text.
- Each floor is checked by a separate fact-check pass before release. Corrections are logged in [docs/VERIFICATION.md](docs/VERIFICATION.md).
- Novaterra Pay, its people and its incidents are fictional. This is a learning game, not legal advice.

Found an error? Please open an issue with the lesson, the claim and a source.

## Run it locally

```bash
cd app
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in app/dist
```

Progress is saved in the browser. Settings → Your progress lets you export it and import it on another device.

## Project structure

```
app/                  React + TypeScript + Vite game
  src/content/        lessons, questions, boss, glossary, source registry
  src/components/     lesson player, questions, boss, hub, panels
  src/three/          the 3D tower (three.js / React Three Fiber)
  public/             Blender model, portraits, sounds
tools/blender/        scripts that build the tower and character busts
tools/sound/          script that synthesises all sound effects
docs/                 roadmap, verification log, asset pipeline
```

Deployment: every push to `main` builds and publishes to GitHub Pages through `.github/workflows/deploy.yml`.

## Credits and licence

Code, story, art and sound are original and released under the [MIT licence](LICENSE). Fonts: Big Shoulders Display, Atkinson Hyperlegible Next and Kalam (SIL Open Font License, via Fontsource). Built with React, three.js, React Three Fiber, drei, Zustand and Blender.
