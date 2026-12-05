# Roadmap

Audit Trail is built in phases. Each floor of Novaterra Tower is one world. A floor ships only after its content has been researched against primary sources and checked by a separate fact-check pass (see [VERIFICATION.md](VERIFICATION.md)).

## Phase 1 (shipped)

- Game engine: 3D tower hub, lesson player, six question types, choices with consequences, boss battles, XP and ranks, badges, Codex, Memory Vault (spaced repetition), audit trail log, Portfolio Forge, settings, save export and import.
- Floor 1, **Day Zero**: what GRC is, the CIA triad, policies, standards, procedures and guidelines, controls and ISO 27001 Annex A themes.
- Floor 2, **The Risk Engine**: risk, the four building blocks, heat maps, inherent and residual risk, SLE, ARO, ALE, FAIR, appetite and tolerance, the risk register, risk responses, and the Launch Committee boss.
- Portfolio Forge: risk register with Markdown and CSV export.

## Phase 2 (shipped)

- Floor 3, **The Certification Siege**: ISO/IEC 27001:2022 from what a certificate proves to the Stage 2 audit, in eight lessons framed as a 180-day countdown, with the Stage 2 Audit boss (an evidence locker).
- New: spot-the-flaw document questions, an evidence-mode boss, Farah Siddiqui (lead auditor), a Statement of Applicability builder for all 93 Annex A controls in the Portfolio Forge, and a countdown-clock ambience.

## Phase 3 (shipped)

- Floor 4, **The Federal Grid**: NIST CSF 2.0, profiles and tiers, SP 800-53 Rev. 5 and its baselines, FIPS 199, the Risk Management Framework and crosswalks, in eight lessons, with the Authorization to Operate boss.
- Floor 5, **The Six-Hour Clock**: incident response from triage to lessons learned, evidence handling, CERT-In’s six-hour rule and breach clocks across laws, in seven lessons, with a boss played against a live incident clock.
- New: the CSF wheel, memory-match pairs and rating-table questions, a clock-mode boss where choices cost minutes and Ruth Calloway (authorizing official). Floor 5 reuses the countdown-clock ambience.

## Phase 4: player journey (shipped)

- **Your starting point:** after your name, pick New to tech, Working in IT, or In cyber and moving to GRC. Your path shows how much is left and how long it takes at 10 or 20 minutes a day. Anyone can take the Floor 1 placement check (7 of 8 right opens Floor 2 straight away).
- **Daily streak:** a streak day needs 10 minutes of active learning (days before 5 December 2026 keep the old one-minute rule, so nobody loses a streak). Five free streak freezes a month cover missed days automatically. Rewards with XP and a badge at 7, 15, 30, 50, 90, 150, 200, 250, 300, 365, 500, 730 and 1,000 days, and the flame changes colour at 7, 30, 90 and 365.
- **Daily reminder:** add a 10-minute daily event to Google Calendar, or download an .ics file for Apple Calendar, Outlook and others. The game stores nothing.
- **Career ladder:** GRC Intern, GRC Analyst, GRC Consultant, GRC Manager, Director of Information Security and CISO, each with what the job does and sourced, dated market pay for India and the US.
- **Backup codes:** copy your whole save as a short code, or download it as a file, and restore it on any device after a preview.
- **Founding pass:** after your first lesson, and again at a few milestones (never more than once a week), the game shows what founding members get. Floors 1 to 5 stay free.
- **More sound:** hover ticks on mouse devices, panel sounds, a voice blip for each character as they talk, rising chimes for answers in a row, and new sounds for streaks, rewards, freezes and saves.

## Phase 5: characters, exams and certificates (shipped)

- **Player character:** a hologram of the player in two looks, with six versions, one per rank, each adding clothes, a pose, props and a brighter projector. Shown in the top bar, story scenes, the career file and the promotion screen.
- **Floor 3 exam, ISO/IEC 27001 Essentials:** 20 questions from a pool of 38 across eight topics, 30 minutes, 85% to pass, a new mix on every attempt, results by topic and a full answer review. Free to take, with 150 XP and a badge for the first pass.
- **Certificates:** passing shows the certificate of completion as a preview in the free game. The printable version (with an editable name and print or save as PDF) is in the Pro edition (`npm run build:pro`). The certificate says plainly that it isn't an ISO or IEC certification or a professional credential.

## Phase 6: the office (shipped)

- **Novaterra Pay's office floor**, an isometric night scene rendered in Blender with the cast as holograms (Meera in her cabin, Kabir in the boardroom, Farah in the exam room). Tap a room and your character walks there along the corridor; each room opens part of the game and shows live status (next lesson, boss ready, exam ready, questions to review).
- **Free and Pro:** the free game has your desk, Meera's cabin, the boardroom, the cafeteria and the exam room. Pro floors add their own rooms, starting with the Bharat Data Vault, which free players see locked.

## Phase 7: more floor exams (shipped)

- **NIST Frameworks Essentials** (Floor 4, 38 questions) and **Incident Response Essentials** (Floor 5, 36 questions), in the same exam room with the same rules: 20 questions per attempt, 30 minutes, 85% to pass, certificate preview on a pass. Every new floor gets its own exam when it ships.

## Next floors

| Floor | World | What it will teach |
|---|---|---|
| 6 | Bharat Data Vault | DPDP Act 2023 and DPDP Rules 2025 with their phased commencement, consent and notice, Significant Data Fiduciaries, the Data Protection Board; RBI and SEBI CSCRF overview. Forge: DPDP readiness assessment. |
| 7 | Borderless | GDPR, DPIAs, privacy by design, cross-border transfers. |
| 8 | The Hospital Contract | HIPAA Privacy, Security and Breach Notification Rules, BAAs, and the status of the proposed Security Rule overhaul. |
| 9 | The Payment Gateway | PCI DSS v4.0.1: scoping, the 12 requirements, SAQ vs RoC, customized approach. |
| 10 | Chain of Trust | Third-party risk, SOC 2 Type I and II, business continuity (ISO 22301), BIA, RTO and RPO. Forge: vendor risk assessment. |
| 11 | The Auditor’s Gauntlet | Audit planning, evidence, sampling, ITGCs, findings and CAPA, COBIT, the Three Lines Model. Auditor-interview boss. |
| 12 | The Machine Mind | NIST AI RMF and its Generative AI Profile, ISO/IEC 42001, ISO/IEC 23894, EU AI Act (with the Digital Omnibus timeline changes), OWASP Top 10 for LLM applications, AI impact assessments. |
| 13 | The Boardroom | KRIs and KPIs, board reporting, control crosswalks, continuous control monitoring, compliance as code (OSCAL). |
| Crown | Capstone | Run a full readiness programme for Novaterra; the result becomes a portfolio. |

Also planned: Interview Arena (mock GRC interviews with scoring rubrics), Crosswalk Explorer, Regulation Radar (dated changelog of rule changes), and lessons tagged to ISACA CISA, CISM, CRISC and AAISM exam areas.
