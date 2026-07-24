# MediSync — The Invisible Health Ledger

**A patient-owned health record platform that turns any medical document — typed or handwritten — into a structured, searchable, multilingual health timeline, with automatic drug-conflict detection, grounded AI chat over your own records, and consent-based sharing.**

🔗 **Live App:** https://medi-sync-livid.vercel.app
🔑 **Demo login:** `demo@medisync.app` / `Demo@2026`

---

## Table of Contents

1. [The Problem](#the-problem)
2. [Our Solution](#our-solution)
3. [Key Features](#key-features)
4. [Tech Stack](#tech-stack)
5. [System Architecture](#system-architecture)
6. [How It Works](#how-it-works)
7. [Innovation Highlights](#innovation-highlights)
8. [Free vs Premium](#free-vs-premium)
9. [Setup & Installation](#setup--installation)
10. [Known Limitations](#known-limitations)
11. [Roadmap](#roadmap)
12. [Acknowledgements & Attribution](#acknowledgements--attribution)

---

## The Problem

A typical Indian patient's health history is scattered across paper prescriptions, lab PDFs emailed by diagnostic labs, discharge summaries photographed on a phone, and vaccination cards in a drawer. Nobody — not the patient, not the next doctor — has the full picture.

Three failures compound each other:

- 💊 **Drug interactions across prescriptions from different doctors are invisible.** Neither prescriber sees the other's list.
- 📉 **Patients can't read their own lab reports** without searching the internet.
- 🌐 **Language locks people out.** Most PHR tools are English-only, shutting out a huge population more comfortable in a regional language.

## Our Solution

MediSync lets a patient photograph or upload **any** medical document and automatically:

- Extracts structured data (medications, lab values, diagnoses) via OCR + LLM extraction, with a vision-model path for handwritten and scanned content
- Generates a patient-friendly summary in the patient's **own Indian language**, with on-demand audio narration
- Checks new medications against the patient's full history for dangerous interactions, severity-ranked and explained in plain language
- Lets the patient **ask questions about their own records** in natural language — answered strictly from their uploaded documents, with citations
- Builds a chronological, searchable timeline and lets the patient share **time-limited, revocable** links with clinicians
- Lets the patient correct any AI extraction with a "✓ Verified" marker, rather than blindly trusting AI output

The patient stays in control at every step — nothing is shared, summarized, or interpreted without their initiation.

## Key Features

### 📄 Universal document ingestion
Upload a photo, scan, or PDF. The pipeline picks the right extraction path automatically: native text extraction for typed PDFs, and a vision-model path for handwritten prescriptions and photographed scans where OCR alone fails.

### 🧠 AI-structured extraction, not a text dump
Every document is parsed into medications, lab values (with reference ranges), diagnoses, and a summary — branching by document type (prescription, lab report, discharge summary, imaging, vaccination) so the output actually fits what was uploaded.

### 💬 Ask Your Records — grounded AI chat
Ask questions in plain language and get answers drawn **only** from your own uploaded records, with source cards linking back to the exact document. A deterministic similarity threshold decides relevance *in code, before the model runs* — if nothing in your records clears the bar, the app refuses instead of guessing. No LLM call, no invented medical facts.

### 💊 Drug-conflict detection
Every new medication is checked against the patient's active medication list using a curated, clinically-significant interaction dataset. Conflicts are severity-ranked (minor / moderate / major), explained in the patient's own language, and surfaced instantly via toast plus a dedicated Alerts page.

### 🩺 Personalised check-up suggestions
Grounded in the patient's actual results, MediSync suggests follow-ups worth discussing with a doctor — each linked to the record it came from. Generated once on upload and cached, never regenerated on login. Follow-ups only: no diagnoses, no treatment advice.

### 🌐 11 Indian languages, end to end
English, Hindi, Bengali, Gujarati, Kannada, Malayalam, Marathi, Odia, Punjabi, Tamil, and Telugu — covering the UI, AI summaries, conflict explanations, chat answers, and audio narration. Set at signup, changeable anytime.

### 🔊 Audio narration with caching
Any summary can be read aloud in the patient's language. Identical text + language is synthesized once and cached — replays are instant and free.

### 🔗 Granular, time-limited sharing
Select records, set an expiry, optionally label a recipient, and generate a read-only link. The clinician sees the **original document** alongside the summary — no account needed. Revoke instantly; a full access log shows who viewed what, when.

### 🖨️ Documents-only PDF export
Select records from the timeline and print just the **original documents** — no summaries, tables, or app chrome. A clean, doctor-ready printout, generated entirely client-side.

### ✏️ Human-in-the-loop correction
AI extraction can be wrong. Every extracted medication and lab value is directly editable, with a "✓ Verified" badge marking human-confirmed data — addressing hallucination risk honestly instead of hiding it.

### 📱 Installable PWA
Add to home screen on iOS, Android, or desktop (Chrome / Edge / Safari) for an app-like experience with offline app-shell loading. No app store, no download.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui |
| Backend | FastAPI (Python 3.11), Uvicorn |
| Database | Supabase (PostgreSQL + pgvector, Row-Level Security) |
| Auth | Supabase Auth (JWT) |
| File storage | Supabase Storage (private buckets, signed URLs) |
| OCR | PyMuPDF (native text), Tesseract (fallback) |
| Vision / handwritten & scanned docs | Google Gemini Vision (`gemini-2.5-flash`) |
| LLM — extraction, summaries, chat, conflicts | Groq (`openai/gpt-oss-120b`) with automatic Gemini (`gemini-2.5-flash`) fallback |
| Embeddings / retrieval | Gemini `gemini-embedding-001` (768-dim) + pgvector cosine search |
| Optional NER signal | BioBERT (`dmis-lab/biobert-base-cased-v1.2`) — off by default |
| Drug interaction detection | Curated clinical dataset + LLM-generated explanations |
| Internationalization | next-intl (11 Indian languages) |
| Text-to-speech | Sarvam AI Bulbul v3 (server-side cached) |
| API testing / reliability | slowapi rate limiting on public routes |
| Deployment | Vercel (frontend), Railway (backend) |
| CI/CD | GitHub auto-deploy on push to `main` |

## System Architecture

```
┌─────────────────┐         ┌──────────────────┐         ┌─────────────────┐
│   Next.js PWA   │ ◄─────► │  FastAPI Backend │ ◄─────► │    Supabase     │
│ (Vercel, React) │  REST   │    (Railway)     │         │ Postgres+pgvector│
│                 │  + JWT  │                  │         │  Auth + Storage │
└─────────────────┘         └──────────────────┘         └─────────────────┘
                                      │
                  ┌───────────────────┼───────────────────┐
                  ▼                   ▼                   ▼
           ┌─────────────┐   ┌────────────────┐   ┌──────────────┐
           │  Groq LLM   │   │  Gemini        │   │  Sarvam TTS  │
           │ (primary)   │──►│  Vision · Embed│   │  (cached)    │
           │             │ ↳ │  · LLM fallback│   │              │
           └─────────────┘   └────────────────┘   └──────────────┘
```

**Document processing pipeline:**

```
Upload → Content-type decision
            ├─ Typed PDF → native text extraction (PyMuPDF)
            └─ Image / scanned PDF → Gemini Vision extraction
                        ↓
         LLM structured extraction — JSON: medications, lab values,
         diagnoses, document-type-aware summary
                        ↓
         Reference range fallback (document-provided → else curated
         standard ranges, clearly labeled by source)
                        ↓
         Persist to Supabase (RLS-scoped to the patient)
                        ↓
         ┌──────────────┬──────────────┬──────────────┐
         ▼              ▼              ▼              ▼
   Chunk + embed   Drug-conflict   Check-up      Multilingual
   → pgvector      check           suggestions   summary + TTS
   (powers chat)                   (cached)
```

**Ask Your Records (RAG) flow:**

```
Question → embed query → pgvector cosine search (RLS-scoped)
                                  ↓
                    Similarity floor — deterministic gate
                    ├─ below floor → REFUSE (no LLM call)
                    └─ clears floor → LLM answers from retrieved
                                      chunks only → answer + sources
```

## How It Works

1. **Sign up** → pick a preferred language from 11 Indian languages (changeable anytime).
2. **Upload a document** — a photo of a prescription, a lab report PDF, a discharge summary.
3. The system extracts structured data and generates a summary **in the chosen language**, tailored to the document type.
4. If a new medication conflicts with an existing one, an alert fires immediately with severity and a plain-language explanation.
5. The record appears on the **Timeline** alongside all previous records, chronologically.
6. **Ask questions** about your records in the chat panel — answers come with source links, or an honest refusal.
7. Listen via **TTS**, correct any extraction inline, **export** original documents to PDF, or **share** records with a doctor via a time-limited link.
8. The doctor opens the link — no account needed — and sees the original document plus the summary, read-only, until it expires or is revoked.

## Innovation Highlights

- 🛡️ **Refusal by construction.** Relevance is decided by a deterministic similarity threshold *before* any model runs. If the patient's records can't answer, the app refuses without spending a token. The chat is structurally incapable of inventing a medical fact.
- ⚖️ **Deterministic matching, generative explanation.** Drug conflicts are matched against a curated, auditable dataset — not an LLM guessing about drug pairs. The LLM only explains the match in localized plain language, keeping safety-critical logic deterministic.
- 🔍 **Source-transparent reference ranges.** MediSync uses the document's own range when present, falls back to a curated standard when absent, and **visibly labels which** — a clinical-safety distinction most consumer apps skip.
- 📋 **Document-type-aware summaries.** A prescription summary and a lab report summary read completely differently, by design.
- ✏️ **Correction over blind trust.** Patients edit AI-extracted data directly, with a verified-status indicator.
- 🌐 **Multilingual depth, not UI translation.** Language support runs through the AI-generated content itself — summaries, conflict explanations, chat answers, audio — not just static interface strings.
- ♻️ **Provider redundancy.** Every AI call tries Groq first and auto-retries on Gemini, so a provider outage doesn't take the app down.

## Free vs Premium

MediSync is freemium with one firm rule: **safety is never paywalled.**

**Free forever** — document upload & parsing, searchable timeline, **drug-conflict detection and safety alerts**, documents-only PDF export, multilingual interface.

**Premium (7-day free trial)** — Ask Your Records chat, AI summaries, audio narration, check-up suggestions, and creating shareable doctor links.

Access is computed in the database and enforced server-side (402 on gated routes), so it can't be bypassed from the browser.

## Setup & Installation

```bash
git clone https://github.com/Suyash728/MediSync.git
cd MediSync

# Backend
cd backend
python3.11 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env          # Supabase, Groq, Gemini, Sarvam keys

# Frontend
cd ../frontend
npm install
cp .env.local.example .env.local   # Supabase + backend URL

# From project root — runs both servers
npm run dev
```

Required environment variables are documented in `backend/.env.example` and `frontend/.env.local.example`.

**Optional scripts:**
```bash
python backend/scripts/seed_demo.py                        # seed demo data
python backend/scripts/backfill_embeddings.py --user-id X  # embed existing records for chat
```

> ⚠️ Set `USE_LOCAL_NER=false` in production — BioBERT pulls in torch (~400 MB) and will exceed small deployment tiers.

## Known Limitations

Transparency about limitations is part of building a trustworthy health product.

- **Handwriting OCR accuracy.** Even with a vision-model fallback, doctors' handwriting is genuinely hard to parse perfectly. Mitigated with the manual-edit / Verified flow rather than claiming perfect extraction.
- **Drug interaction coverage.** The dataset covers ~100 clinically significant pairs across major drug classes. A production deployment would integrate a licensed clinical decision support API (First Databank, Multum) for comprehensive coverage.
- **ABDM / ABHA integration.** Endpoints are scaffolded but not functional — sandbox approval is a multi-week process still pending. The app degrades gracefully: all core functionality works fully independent of ABDM.
- **AI-generated translations.** The 11-language UI translations were LLM-assisted and would benefit from native-speaker review before a production launch.
- **Not medical advice.** MediSync organizes and explains a patient's own records. It does not diagnose, prescribe, or replace a clinician.

## Roadmap

- 🏥 **ABDM M1/M3 integration** once sandbox access is approved
- 🗣️ **Voice input** — ask your records by speaking, in any supported language
- 📊 **Lab-value trend charts** — track HbA1c, cholesterol and more across uploads
- 🔬 **Licensed clinical decision support API** for comprehensive interaction coverage
- 👨‍👩‍👧 **Family / dependent profiles** under one account
- 📱 **Native mobile app** complementing the web clinician view

## Acknowledgements & Attribution

- Document parsing and summarization pipeline adapted from our own prior project, [MedInsight](https://github.com/Suyash728/MedInsight)
- Drug interaction and reference range datasets independently curated for this project
- All third-party APIs and models are disclosed in the [Tech Stack](#tech-stack) section above
