# Validation

Checked on 11 December 2026.

- 6 Node tests passed: finished deliverables, agent filtering, office validation, and a JSON report wrapped in actual agent-style tool activity/prose.
- Public HTTPS app connected through Pollinations Pay with a 0.03 USD, one-day, Quest-only text grant.
- Loaded the live agent catalog and ran `community/pollinations-ai/floret` for Small Hours Studio's reading-room creative brief.
- The real agent performed a web-search tool call and returned a finished brief with uncertainties and owner decisions. `example-shift.json` preserves the structured work, selected agent and date without tool-result excerpts or keys.
- Held the draft with an owner's note and exported the report. This records a browser-local decision and takes no external action.
- Live output revealed prose surrounding the JSON; parsing now extracts the final JSON fence and keeps plain-text fallback for other agents. Previously saved fallback drafts are upgraded when possible.

Provider availability and pricing can change. Tests do not guarantee future model output quality.

The four private MrBRolz agents were subsequently created and each was successfully called through the public Workfloor app using its existing approved connection. Their complete reports are in `examples/`. An initially token-truncated Clear Desk reply led to a shorter brief; the complete retry was exported. The app now requests compact JSON and rejects replies marked `finish_reason: length` instead of saving them as finished work. Owner-authorized private catalog discovery and per-floor model selection were verified live. Public publishing remains pending publisher access.
