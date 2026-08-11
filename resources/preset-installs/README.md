# Preset installs

## Current policy (2026-08)

- **Local skills only**: bundled under `skills/` and installed via `installMode: "dir"`.
- **No LawHub / JurisHub package pull** for Setup or upgrade presets.
- **Remote skill distribution** is deferred to a future **self-hosted admin backend**
  (skills / MCP / models registry). Keep `installMode: "market"` code paths as a
  temporary compatibility surface for tests and future wiring — do not re-enable
  LawHub in production manifests until that backend exists.

## Local skills (v1.0)

| id | role |
| --- | --- |
| `citation-guard` | citation self-check before legal answers |
| `legal-statute-search` | statute search via 北大法宝 MCP |
| `legal-case-search` | case search via 北大法宝 MCP |
| `legal-case-analyze` | case comparison on retrieved text only |

Source of truth for content lives in `lvzhu/skills/`; copies here are the install artifacts.

## After editing a skill artifact

Recompute directory sha256 and update `manifest.json`:

```bash
node scripts/bundle-preset-artifacts.mjs --skip-remote-skill-validation
```
