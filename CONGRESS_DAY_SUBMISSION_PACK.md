# Bhasha Drishti (ভাষা দৃষ্টি) — Congress Day Submission & Rubric Evidence Pack

- **Event:** International AI Builders Congress (CloudCamp Bangladesh)
- **Phase:** Congress Day (Active · Deadline: Dec 26, 2026, 2:00 PM UTC)
- **Domain / Rubric:** Healthsphere AI — CareAnywhere (AIBC framework v4.0)
- **Team:** Tensor_Titan
- **Lead Builder:** MD. Emon Hossain (@mohammademon10)
- **Repository:** https://github.com/mohammademon10/Bhasha-Drishti
- **Interactive Pitch Slides:** `/slides` inside the live app (exportable to landscape PDF)

---

## 1. Remaining Portal Gaps (From Submission Screenshot PDF)

### Pre-Judgment Score: 375 / 425 (50 pts remaining)
- **AI Detail Usage:** 194 / 232 (**-38 pts**) — add token sizing (`<=512px` JPEG resize), `0.80` abstention guardrail, structured JSON output schema, prompt library & eval checklist notes.
- **Basics:** 141 / 149 (**-8 pts**) — sharpen beneficiary estimate framing, explicit single-frame limitations, and CareAnywhere low-bandwidth workflow summary.
- **Links:** 14 / 17 (**-3 pts**) — attach valid 3-minute YouTube demo URL, deployed web app URL, and pitch deck PDF link.
- **Team:** 6 / 7 (**-1 pt**) — finish MD. Emon Hossain role/bio field.
- **Build Provenance:** 20 / 20 (complete).

### Submission Score: 204 / 215 (+16 bonus, 11 pts remaining)
- **AI-Native Build:** 103 / 110 (**-7 pts**) — include strict JSON schema & abstention fallback details.
- **Proof:** 23 / 25 (**-2 pts**) — attach timestamped YouTube video + live `/api/health`, `/api/labels`, `/api/sign-clips` verification output.
- **Data Lifecycle:** 23 / 25 (**-2 pts**) — specify signer-disjoint split plan, dataset licences, and RAM-only zero-retention frame disposal.
- **Story:** 30 / 30 (complete).
- **Ready to Submit:** 25 / 25 (complete).

> **Critical Rule:** A project without a valid 3-minute YouTube video receives the minimum **Presentation score of 1/20**.

---

## 2. Comparison Against Existing Approaches

| Approach | BdSL Native | Availability | Low Bandwidth | Clinical Safety |
|---|---|---|---|---|
| Human BdSL Interpreter | Full | Scarce & scheduled | In-person / video | Gold standard |
| ASL-Only Sign AI Tools | No (ASL grammar) | Online only | Varies | Mismatch risk for BdSL |
| Generic Text / Chat Apps | No sign support | Any phone | Low | Hard for low-literacy signing |
| **Bhasha Drishti (Ours)** | **BdSLW60-mapped (60)** | **24/7 browser desk** | **Resized frame <=512px** | **80% abstention + human escalation** |

---

## 3. Judge Rubric Evidence Brief (Honest Evidence vs Pending Gaps)

### 1. Impact (1–20) — *Access, triage speed, underserved reach*
- **Beneficiary & importance:** Over 3M deaf and hard-of-hearing people in Bangladesh relying on BdSL across reception, triage, and pharmacy desks.
- **Baseline & improvement (Partial):** 60-class clinical vocabulary, 0.80 abstention gate, and live API latency checks are implemented. Real hospital wait-time baseline is **pending** a 4–6 week clinic pilot.
- **Practical adoption & accessibility:** Browser-only (no gloves/sensors), EN/BN toggle, high-contrast and large-text modes, keyboard shortcuts, and Bengali TTS fallback.
- **Sustainability (Partial):** Free essential access for Deaf users; institutional annual licence + NGO/CSR sponsorship model documented in `docs/BUSINESS_MODEL.md`. Unit pricing remains a hypothesis pending pilot validation.

### 2. Creativity (1–20) — *Multilingual / offline care workflows*
- **Comparison vs existing approaches:** Explicit comparison table above across BdSL fit, availability, bandwidth, and clinical safety.
- **Original AI-enabled workflow:** Bidirectional SmartHospital Desk (patient signing -> Bengali text/speech AND doctor Bengali directive -> decomposed sign guide).
- **Working differentiated implementation:** React + Express/Vercel app with 5 server-side API routes (`/api/health`, `/api/labels`, `/api/predict`, `/api/sign-clips`, `/api/translate-desk`), offline local lexicon fallback in the desk, and localStorage session log.
- **Defensibility (Partial):** Language-specific ontology separation enables future local-community sign-language packs without mixing ASL/BdSL grammar. Community-validated clinical video corpus is pending collection.

### 3. Validity & Commercial Viability (1–20) — *Clinically reviewed scenarios, safe escalation, pilot & economics*
- **Working functionality & tests:** Clean `tsc` + Vite build, verified 200 OK responses on `/api/health`, `/api/labels`, `/api/sign-clips`, and 400 validation on empty/malformed POST bodies.
- **Datasets, metrics & expert validation (Partial):** 7 open references documented (BdSLW60, RSBdSL38/Mendeley, BdSL47, Zenodo, MPII Human Pose, Olikbochon, Archive.org). Formal sign-off by hospital clinicians and Deaf/BdSL interpreters is pending.
- **Customer discovery (Pending):** Structured interview guide ready (5–8 Deaf/BdSL users, 3–5 teachers/interpreters, 3 institutional admins). Zero fabricated LOIs or pilot counts claimed.
- **Pricing & unit economics (Partial):** Downscaled JPEG frames (`<=512px`, `0.72` quality) control per-scan inference cost. Exact cost-per-desk requires live pilot logs.

### 4. Relevance & Technical Excellence (1–20) — *Privacy, clinical boundaries, interoperability, low bandwidth*
- **Challenge coverage:** Directly addresses SmartHospital / CareAnywhere communication barriers with safe human escalation.
- **Data, architecture & interoperability:** Stateless JSON REST API ready for hospital kiosk/HIS integration; unified `server.ts` runs locally on Node or deploys to Vercel.
- **Security, privacy & responsible AI:** Server-side-only API keys (`process.env`), ephemeral RAM frame handling, 2.5 MB cap, strict MIME & JSON schema validation, 0.80 abstention gate, and explicit ban on face/age/gender identification or medical diagnoses.
- **Low-bandwidth reliability:** Resized frames (`<=512px`) reduce upload bandwidth; Communication Desk includes deterministic offline local lexicon decomposition.

### 5. Presentation & Demonstration (1–20) — *Patient intake -> triage -> referral within 180s*
- **Clear problem & value prop:** Covered in Slides 01–03 (`/slides`).
- **Authentic walkthrough:** Live modules wired at `/translator`, `/phrasebook`, `/desk`, and `/dictionary`.
- **Traceable proof & limitations:** Built-in Live API Check inside the **Congress Day Kit** tab at `/slides`.
- **Pending critical action:** Record & upload the valid 3-minute YouTube video below with chapter timestamps.

---

## 4. 180-Second Video Script (Copy & Read for YouTube)

- **0:00 – 0:20 | Hook & Beneficiary (Slide 01 -> Slide 02)**
  > "In Bangladesh, over 3 million deaf and hard-of-hearing people rely on Bengali Sign Language. At a hospital desk, the lack of interpreters can turn a simple symptom into a safety risk. Bhasha Drishti bridges that gap right inside a standard browser."
- **0:20 – 0:55 | Patient Intake (`/translator`)**
  > "First, patient intake. The patient signs in front of a regular webcam—frames are resized for low-bandwidth clinic networks and processed in ephemeral RAM only. Here, a clear sign produces natural Bengali text and speech. And if a sign is unclear below 80% confidence, it safely abstains and asks to repeat instead of guessing."
- **0:55 – 1:30 | Triage & Escalation (`/phrasebook`)**
  > "Next, triage. For urgent cases like chest discomfort or breathing distress, one-tap clinical phrases speak immediately in Bengali so staff can escalate quickly to a doctor or human interpreter—remember, Bhasha Drishti supports human care and never invents medical diagnoses."
- **1:30 – 2:00 | Referral & 2-Way Desk (`/desk`)**
  > "Third, referral and pharmacy handoff. Using our two-way SmartHospital Desk, a doctor or receptionist enters a Bengali directive. Even offline, our local lexicon decomposes it into step-by-step sign guidance alongside English clinical text, completing the intake-to-referral loop."
- **2:00 – 2:30 | Proof, Architecture & Safety (`/slides` -> Congress Day Kit)**
  > "Under the hood, React talks to five server-side REST routes with keys strictly hidden on the server, strict JSON validation, and zero raw video storage. Live health, labels, and sign-clip checks respond in real time, grounded in BdSLW60 and six additional open references."
- **2:30 – 3:00 | Honest Limits, Pilot & Close (Slide 09 -> Slide 11)**
  > "We are transparent about what is next: field triage metrics, signed hospital pilots, and community-validated video clips come in our 4-to-6-week pilot—while essential access stays free for Deaf users through institutional licensing. I am MD. Emon Hossain from Team Tensor_Titan. Thank you."
