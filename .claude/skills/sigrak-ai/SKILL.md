---
name: sigrak-ai
description: Build or review SIGRAK's AI chatbot (system Q&A and the school chatbot) — quick choices and Q&A first, AI last, OpenAI-compatible providers in round robin with failover, Gemini's OpenAI-compatible settings (base URL, thinking budget, empty replies), answer limits, masking personal data, handover. Use for any chatbot, AI answer, provider or AI limit work.
---

# AI assistant

> Copied from Fondasi `.claude/skills/fondasi-ai`@`fe88569` (D-490). SIGRAK's own copy: SIGRAK may adapt it.
> SIGRAK changes: SIGRAK paths and decisions. Fondasi is a reference (D-548); SIGRAK's `D-…` decisions win.

Follow `docs/fondasi/ai-assistant.md` with SIGRAK's decisions: two chatbot modes on the owner's keys (D-393), the
school chatbot on school data under the agreement with masking (D-394, D-446), parents on the public chatbot without
AI (D-443). Content generation on teachers' own Gemini keys is a separate engine (`docs/final/ai-provider-engine.md`; model chain `gemini-helium` → `gemini-3.8-flash` → `gemini-3.5-flash-lite`, D-684, limits D-117;
D-023; no pupils' personal data in prompts, D-347). Re-check a provider's current documentation before adding it
(especially Gemini's OpenAI-compatible endpoint) and record quirks in SIGRAK's docs. Test failover with a provider that
returns 429 and one that returns an empty reply; never log keys or full prompts.
