# Pao-Sit System Blueprint

## 1. Project Goal

Pao-Sit is a GovTech prototype for converting laws and welfare-rights documents into structured benefit data, then matching those benefits against mock citizen profiles.

Core goal:

แปลงกฎหมาย/เอกสารสิทธิ์เป็นฐานข้อมูลสิทธิ์ และนำไปจับคู่กับ mock citizen profile

This project is not a citizen welfare lookup site. The long-term product direction is a proactive welfare platform where the system helps discover eligible citizens before they need to search for benefits themselves.

## 2. System Overview

Current and planned data flow:

```text
PDF Upload
→ M0 Document Quality Check
→ Document Routing
→ Law Parser OR Benefit Reference Parser
→ Law-linked Benefit Database
→ Mock Citizen Profile
→ Matching Engine
→ Dashboard
```

Purpose of each stage:

- PDF Upload: officer uploads a law PDF or benefit-reference PDF.
- M0 Document Quality Check: checks whether the extracted text is usable and classifies the document.
- Document Routing: sends law-like documents to law parsing and reference-like documents to benefit extraction.
- Law Parser: extracts articles, definitions, rights, eligibility rules, and JSON logic.
- Benefit Reference Parser: extracts benefit records from reference grids or welfare catalogs.
- Law-linked Benefit Database: stores prototype benefit records with legal evidence.
- Mock Citizen Profile: provides non-real demo citizens for matching.
- Matching Engine: compares structured benefits/rules against mock citizen profiles.
- Dashboard: shows matched benefits and review-ready results.

## 3. Module Map

### M0 Document Ingestion

Accepts uploaded PDFs, extracts raw text, checks quality, cleans text, and routes documents by type.

### M1 Law Parser

Parses law-style documents. Current MVP extracts articles, legal definitions, rights, eligibility conditions, and simple rule-based JSON logic.

### M2 Benefit Builder

Converts extracted benefit snippets into clean structured benefit records for prototype use.

### M3 Law/Benefit Database

Static or local prototype data store for laws, benefits, evidence snippets, and source references. Current implementation includes static `benefits.ts`.

### M4 Mock Citizen Profile

Mock-only citizen data for prototype matching. No real citizen data should be used.

### M5 Matching Engine

Planned module that will compare structured eligibility rules and benefit conditions against mock citizen profiles.

### M6 Citizen Dashboard

Planned UI for showing matched rights/benefits for a mock citizen profile.

### M7 Officer Review

Human-in-the-loop review layer. Officers must review extracted rules and matched results before anything is considered approved.

### M8 Consent

Planned prototype module for modeling consent and user permission flows.

### M9 Dossier

Planned module for generating review-ready benefit/approval dossiers from matched evidence.

### M10 Fulfillment Mock

Planned mock delivery layer for showing how benefits could be delivered or notified. No real fulfillment integration.

## 4. Current Implementation Status

- M0 Quality Check: done
- Document Analysis Card: done
- Text Cleaner: done
- Article Splitter: done
- Definition Extractor: done
- Rights Extractor: done
- Eligibility Extractor: MVP done
- Benefit Extractor: MVP done
- Benefit Builder: MVP done
- `benefits.ts`: prototype data done
- Matching Engine: not started
- Dashboard: not started

## 5. File Responsibility Map

- `src/utils/documentQualityCheck.ts`: runs M0 quality diagnostics on raw extracted text, including Thai ratio, anchors, document type, parse readiness, and warnings.
- `src/utils/textCleaner.ts`: cleans extracted text before downstream parsing, including normalization, page artifacts, watermark removal, and preprocessing reporting.
- `src/utils/articleSplitter.ts`: splits cleaned law text into article sections such as `มาตรา ๑`, `มาตรา ๒`, and `มาตรา ๑๕/๑`.
- `src/utils/definitionExtractor.ts`: extracts legal definitions from Article 3-style definition sections.
- `src/utils/rightsExtractor.ts`: extracts numbered rights or benefits from Article 11-style sections.
- `src/utils/eligibilityExtractor.ts`: MVP rule extractor for `ผู้สูงอายุ`, currently producing age and nationality conditions.
- `src/utils/benefitDataExtractor.ts`: extracts benefit records from benefit-reference PDF text using visible headings and raw evidence.
- `src/utils/benefitBuilder.ts`: converts extracted benefit records into a consistent structured benefit schema.
- `src/utils/jsonLogicBuilder.ts`: builds simple rule-based JSON logic from extracted eligibility rules.
- `src/data/benefits.ts`: static prototype benefit database manually structured from the BKK Rights Grid PDF.
- `src/components/legalParser/DocumentAnalysisCard.jsx`: displays M0 quality report in the UI.
- `src/components/legalParser/LawIngestionResult.jsx`: displays benefits found from an uploaded document.
- `src/components/legalParser/LegalTextInput.jsx`: upload/input component that coordinates PDF extraction, M0 checks, cleaning, rule extraction, benefit extraction, and parent callbacks.
- `src/pages/LegalParserPage.jsx`: page-level composition for Legal Parser UI, result cards, quality card, ingestion result, review, and save flow.

## 6. Next Development Order

### Step 1: M0 Route Pipeline

Add explicit routing after quality check:

- `law` → law parser pipeline
- `benefit-reference` → benefit reference extractor pipeline
- `unknown` → warning state, still non-blocking during prototype

### Step 2: Law Database

Create a structured law database for parsed laws, articles, definitions, rights, eligibility rules, source document metadata, and evidence snippets.

### Step 3: Benefit Database Normalization

Normalize extracted and static benefits into one consistent benefit database shape. Keep raw evidence and source references.

### Step 4: Mock Citizen Profiles

Create multiple mock-only citizen profiles that cover age, disability, income, family, health, and housing scenarios.

### Step 5: Matching Engine

Implement rule-based matching between mock citizens and structured benefit conditions. Matching must explain why each benefit was or was not matched.

### Step 6: Dashboard

Create a prototype dashboard showing:

- mock citizen profile
- matched benefits
- unmatched benefits
- evidence
- confidence/warnings
- officer review actions

## 7. Important Rules

- Prototype only.
- Use mock citizen data only.
- Do not use real citizen data.
- Do not connect government APIs yet.
- Human review is required before any official use.
- Do not guess missing legal conditions.
- If a condition, amount, agency, or source is not visible in the PDF, keep it as `null` or `[]`.
- Preserve raw evidence snippets so reviewers can trace each extracted record back to the source text.
- Keep AI and Typhoon usage separate from deterministic rule-based parsing unless explicitly requested.
