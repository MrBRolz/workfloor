# Workfloor

[![Made with pollinations.ai](https://raw.githubusercontent.com/pollinations/pollinations/main/packages/ui/src/brand/badge-made-with.svg)](https://pollinations.ai/?ref=badge)

A rotating tower of project desks where Pollinations agents prepare drafts for people to approve, hold or revise. Visitors use the public Floret fallback; the account owner can also use four private agents while Community Publisher Access is pending.

[Open the app](https://workfloor-production.up.railway.app) · [Catalog submission](https://github.com/pollinations/pollinations/issues/21908)

## Use it

Turn the tower or choose a floor. Pick an available Pollinations agent, write a brief, connect Pollinations and run a shift. Review the returned work, approve or hold it with a note, revise it, and export the result. Browse the company directory or apply for a public office through the GitHub issue form.

The Connect Pollinations control uses official Pollinations Pay with Workfloor’s public App Key. Developer earnings are enabled: requests include a 25% markup over base rates, of which Workfloor receives 20% of the total user charge. Visitors authorize their own generation budget and expiry. No shared provider key is bundled, no account-management permission is requested, and credentials are not written to this repository. Choose a small budget and short expiry on the consent screen. Requests may be billed even if you cancel them.

## Implementation and privacy

The catalog is fetched from `/v1/models?agent=true`. A connected visitor sees private agents their key may use; an anonymous visitor sees only public agents. Each floor prefers its own `community/MrBRolz/workfloor-*` agent when available; otherwise it uses the public Floret fallback. The four Workfloor agents are private pending [Community Publisher Access #21910](https://github.com/pollinations/pollinations/issues/21910). Each shift calls the selected live agent. Tokens and enabled tools use the agent’s live rates. Four demo project desks and additional local offices are transparently labelled. Approval records a local human decision; it does not send outreach or perform external actions. Reports and office settings stay in localStorage. Public directory applications are manual GitHub issues, with no rent charge.

This is a browser-only static app with no application server or analytics. It loads the pinned official `@pollinations/ui@0.1.0-alpha.56` Connect component from jsDelivr and sends API requests directly to `gen.pollinations.ai`. Browser storage can be cleared through browser settings. Model prices and availability can change.

## Hosting

Production is hosted as a static Railway Website, serving `dist/` with no application server. The App Key permits the exact callback `https://workfloor-production.up.railway.app/`. The previous ChatGPT Site remains available during migration; reports and local offices stored under that hostname do not automatically move to the Railway hostname. Export any reports you want to retain from the old site.

## Run locally

Requires Node 22+ for tests and Python 3 for a static server. There is no build step or dependency install.

```sh
npm test
python3 -m http.server 4311 --directory dist
```

Open http://localhost:4311. Camera and microphone features require localhost or HTTPS and explicit browser permission.

## Validation

`npm test` checks the core data and behavior independently of provider calls. Provider-connected end-to-end verification is documented in `VALIDATION.md`.

## License

MIT. Source by MrBRolz.
