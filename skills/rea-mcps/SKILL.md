---
name: rea-mcps
description: Use this skill to call the rea-remake MCP servers from an agent — `rea-mcp` (stdio) exposes analyze/strings/secrets/entropy/detect tools, and `rea-api` (streamable HTTP) exposes the same engine through the local API. Use when the task is reverse engineering, file analysis, or credential triage, and an MCP tool is the right transport.
---

# REA-MCPS

`repos/rea-remake-mcps` ships MCP servers that expose the rea-remake-anything engine to MCP-capable agents, including this DeepSeek Harness session.

## Servers

- **`rea-mcp` (stdio)** — `servers/rea-mcp/index.js`, run with `node`. Tools:
  - `rea_analyze` — full report for one file (recommended default).
  - `rea_strings` — ASCII/UTF-16 strings with offsets.
  - `rea_secrets` — credential/IOC findings, severity counts, masked values.
  - `rea_entropy` — entropy profile and packed-region verdict.
  - `rea_detect` — file type detection.
  - `rea_list_models` — models LM Studio currently serves at 127.0.0.1:1234.
- **`rea-api` (streamable HTTP)** — the `POST /mcp` endpoint of the rea API on 127.0.0.1:7310; same tool family, HTTP transport. Use this when the API dev server is running.

In this DSH session both are wired through the `@local/rea-mcps` bundle: tools appear as `mcp__rea__<tool>` (stdio) and `mcp__rea_api__<tool>` (HTTP).

## Calling guidance

1. Prefer `mcp__rea__rea_analyze` for one-shot triage; it returns the complete structured report.
2. When a report is too large, call the narrower tools (`rea_secrets`, `rea_entropy`) with the same `path` argument.
3. Evidence discipline: report file type, size, entropy verdict, secret severities, and header facts with the exact values the tool returned. Do not claim a credential is live.
4. If `mcp__rea__*` tools are missing from the tool list, the stdio server failed to connect — check `repos/rea-remake-mcps` has `node_modules` installed (`npm install`), then restart DSH.

## Layout

- `repos/rea-remake-mcps/servers/rea-mcp/index.js` — stdio server implementation.
- `repos/rea-remake-mcps/servers/rea-mcp/tools.js` — tool definitions.
- Repo: <https://github.com/youandinotai/rea-remake-mcps>.
