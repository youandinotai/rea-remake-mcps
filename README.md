# rea-remake-mcps

The **MCP servers** of the rea-remake stack. Exposes the [`rea-remake-anything`](https://github.com/youandinotai/rea-remake-anything) engine to MCP-capable agents.

## Servers

- **`rea-mcp`** (stdio) — `node servers/rea-mcp/index.js`

| Tool | Purpose |
| --- | --- |
| `rea_analyze` | Full structured report for one file |
| `rea_strings` | ASCII + UTF-16LE strings with offsets |
| `rea_secrets` | Credential/IOC scan (masked values) |
| `rea_entropy` | Entropy profile + packed verdict |
| `rea_detect` | File type detection |
| `rea_list_models` | Models served by LM Studio at 127.0.0.1:1234 |

## Run

```powershell
npm install
npm start
```

## DSH wiring

In the DeepSeek Harness profile this server is connected through the `@local/rea-mcps` bundle (`dsh/bundles/rea-mcps` in the umbrella workspace); tools appear as `mcp__rea__<tool>`. The HTTP twin (`mcp__rea_api__<tool>`) comes from the rea API's `/mcp` endpoint.

## License

MIT
