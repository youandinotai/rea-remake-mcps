// rea-remake-mcps — tool definitions shared by the stdio server.

import { analyze, detect, strings, entropyProfile, scanSecrets } from "rea-remake-anything";
import { readFile } from "node:fs/promises";

export const TOOL_DEFINITIONS = [
  {
    name: "rea_analyze",
    description: "Run the full rea-remake analysis on one file: type detection, strings, entropy, secrets, and PE/ELF headers. Returns a structured JSON report.",
    inputSchema: {
      type: "object",
      properties: {
        path: { type: "string", description: "Absolute path of the file to analyze." },
        maxFindings: { type: "integer", description: "Maximum secret findings to return (default 300)." },
      },
      required: ["path"],
    },
  },
  {
    name: "rea_strings",
    description: "Extract printable ASCII and UTF-16LE strings from a file with byte offsets.",
    inputSchema: {
      type: "object",
      properties: { path: { type: "string", description: "Absolute path of the file." } },
      required: ["path"],
    },
  },
  {
    name: "rea_secrets",
    description: "Scan a file for credentials, API keys, tokens, URLs, emails, and IPs. Critical/high values are masked.",
    inputSchema: {
      type: "object",
      properties: {
        path: { type: "string", description: "Absolute path of the file." },
        maxFindings: { type: "integer", description: "Maximum findings (default 300)." },
      },
      required: ["path"],
    },
  },
  {
    name: "rea_entropy",
    description: "Compute the Shannon entropy profile of a file: whole-file entropy, packed-chunk ratio, and a verdict.",
    inputSchema: {
      type: "object",
      properties: { path: { type: "string", description: "Absolute path of the file." } },
      required: ["path"],
    },
  },
  {
    name: "rea_detect",
    description: "Detect the file type from magic bytes and heuristics (PE, ELF, Mach-O, archives, images, scripts, text).",
    inputSchema: {
      type: "object",
      properties: { path: { type: "string", description: "Absolute path of the file." } },
      required: ["path"],
    },
  },
  {
    name: "rea_list_models",
    description: "List the models currently served by the LM Studio dev server at 127.0.0.1:1234.",
    inputSchema: { type: "object", properties: {} },
  },
];

export async function callTool(name, args) {
  switch (name) {
    case "rea_analyze":
      return { content: [{ type: "text", text: JSON.stringify(await analyze(args.path, { maxFindings: args.maxFindings ?? 300 }), null, 2) }] };
    case "rea_strings":
      return { content: [{ type: "text", text: JSON.stringify(strings(await readFile(args.path)), null, 2) }] };
    case "rea_secrets":
      return { content: [{ type: "text", text: JSON.stringify(scanSecrets(await readFile(args.path), { maxFindings: args.maxFindings ?? 300 }), null, 2) }] };
    case "rea_entropy":
      return { content: [{ type: "text", text: JSON.stringify(entropyProfile(await readFile(args.path)), null, 2) }] };
    case "rea_detect":
      return { content: [{ type: "text", text: JSON.stringify(detect(await readFile(args.path), args.path), null, 2) }] };
    case "rea_list_models": {
      try {
        const [lms, ollama] = await Promise.all([
          fetch("http://127.0.0.1:1234/v1/models", { signal: AbortSignal.timeout(8000) }).then((r) => r.json()).catch(() => null),
          fetch("http://127.0.0.1:11434/api/tags", { signal: AbortSignal.timeout(8000) }).then((r) => r.json()).catch(() => null),
        ]);
        return {
          content: [{
            type: "text",
            text: JSON.stringify({
              lmStudioUp: lms != null,
              lmStudioModels: lms?.data ?? [],
              ollamaUp: ollama != null,
              ollamaModels: ollama?.models ?? [],
            }, null, 2),
          }],
        };
      } catch (error) {
        return { content: [{ type: "text", text: JSON.stringify({ error: String(error?.message ?? error) }, null, 2) }], isError: false };
      }
    }
    default:
      return { content: [{ type: "text", text: `Error: unknown tool: ${name}` }], isError: true };
  }
}
