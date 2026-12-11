# Workfloor managed agents

All four configurations have been created as **private agents** in the Pollinations account linked to GitHub **MrBRolz**. They are not public catalog agents yet: [Community Publisher Access #21910](https://github.com/pollinations/pollinations/issues/21910) is pending and the dashboard disables Public. See `deployment-status.json` for the observed model IDs. The current public demo uses an existing public agent and labels the actual selected model.

Each prompt returns finished work, uncertainties and owner decisions. The initial base model is `openai/gpt-5.4-nano`; the initial MCP tool list is empty. Field Notes analyses supplied sources and explicitly cannot browse. Callers pay the base-model charges from their own balance. No price, independent service-level guarantee or per-user rate limit is claimed for these managed agents.

The existing private agents should be edited to Public after publisher approval; do not create duplicates. For a fresh installation, an authorized account owner can create a configuration using the official CLI, for example:

```sh
polli agents create --config agents/workfloor-small-hours.json --name workfloor-small-hours --title "Small Hours Studio" --visibility public
```

Use corresponding names/titles for `workfloor-clear-desk`, `workfloor-field-notes`, and `workfloor-good-copy`. Confirm the current model ID and account permissions before publishing. Creation requires account-management access; the app's generation-only authorization cannot create agents. Never put an account key in this repository or the issue requesting publisher access.

Once published, refresh Workfloor's live agent catalog and choose the new agent for its floor. The app stores that choice locally and sends future shifts to that exact published model.
