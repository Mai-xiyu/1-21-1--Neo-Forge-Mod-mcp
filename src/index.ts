#!/usr/bin/env node
/**
 * Minecraft 1.21.1 Forge/NeoForge MCP Server — Entry point.
 * Starts the server using stdio transport.
 */
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { createServer } from './server.js';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function main(): Promise<void> {
  const docsDir = process.env.MC_DOCS_DIR || path.resolve(__dirname, '..', '..', 'docs');

  console.error(`[mc-1.21.1-mcp] Starting Minecraft 1.21.1 Forge/NeoForge MCP Server...`);
  console.error(`[mc-1.21.1-mcp] Docs directory: ${docsDir}`);

  const server = await createServer(docsDir);

  const transport = new StdioServerTransport();
  await server.connect(transport);

  console.error(`[mc-1.21.1-mcp] Server running on stdio`);
}

main().catch((err) => {
  console.error('[mc-1.21.1-mcp] Fatal error:', err);
  process.exit(1);
});
