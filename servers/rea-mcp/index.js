#!/usr/bin/env node
// rea-mcp — stdio MCP server exposing the rea-remake-anything engine.

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { callTool } from "./tools.js";

const server = new McpServer({ name: "rea-mcp", version: "0.1.0" }, { capabilities: { tools: {} } });

const pathArg = { path: z.string().describe("Absolute path of the file.") };

server.registerTool("rea_analyze", {
  title: "Rea analyze",
  description:
    "Run the full rea-remake analysis on one file: type detection, strings, entropy, secrets, and PE/ELF headers. Returns a structured JSON report.",
  inputSchema: {
    path: z.string().describe("Absolute path of the file to analyze."),
    maxFindings: z.number().int().positive().optional().describe("Maximum secret findings to return (default 300)."),
  },
}, async (args) => callTool("rea_analyze", args));

server.registerTool("rea_strings", {
  title: "Rea strings",
  description: "Extract printable ASCII and UTF-16LE strings from a file with byte offsets.",
  inputSchema: pathArg,
}, async (args) => callTool("rea_strings", args));

server.registerTool("rea_secrets", {
  title: "Rea secrets",
  description: "Scan a file for credentials, API keys, tokens, URLs, emails, and IPs. Critical/high values are masked.",
  inputSchema: {
    path: z.string().describe("Absolute path of the file."),
    maxFindings: z.number().int().positive().optional().describe("Maximum findings (default 300)."),
  },
}, async (args) => callTool("rea_secrets", args));

server.registerTool("rea_entropy", {
  title: "Rea entropy",
  description: "Compute the Shannon entropy profile of a file: whole-file entropy, packed-chunk ratio, and a verdict.",
  inputSchema: pathArg,
}, async (args) => callTool("rea_entropy", args));

server.registerTool("rea_detect", {
  title: "Rea detect",
  description: "Detect the file type from magic bytes and heuristics (PE, ELF, Mach-O, archives, images, scripts, text).",
  inputSchema: pathArg,
}, async (args) => callTool("rea_detect", args));

server.registerTool("rea_list_models", {
  title: "Rea list models",
  description: "List the models currently served by the LM Studio dev server at 127.0.0.1:1234.",
  inputSchema: {},
}, async () => callTool("rea_list_models", {}));

const transport = new StdioServerTransport();
await server.connect(transport);
