import fs from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

const ROOT = path.resolve(process.argv[2] ?? process.cwd());
const safe = (p) => {
  const abs = path.resolve(ROOT, p);
  if (!abs.startsWith(ROOT + path.sep) && abs !== ROOT)
    throw new Error("Path outside ROOT");
  return abs;
};

const server = new McpServer({
  name: "mini-fs",
  version: "0.0.1",
  capabilities: { tools: {} },
});

server.tool("fs_read_text", { file: z.string() }, async ({ file }) => {
  const text = await fs.readFile(safe(file), "utf8");
  return { content: [{ type: "text", text }] };
});

server.tool(
  "fs_write_text",
  { file: z.string(), text: z.string() },
  async ({ file, text }) => {
    await fs.mkdir(path.dirname(safe(file)), { recursive: true });
    await fs.writeFile(safe(file), text, "utf8");
    return { content: [{ type: "text", text: `Wrote ${file}` }] };
  },
);

await server.connect(new StdioServerTransport());
console.error(`mini-fs MCP server (ROOT=${ROOT})`);
