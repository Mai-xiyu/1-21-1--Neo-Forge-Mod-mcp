/**
 * Search tools: search_docs, search_api
 */
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { DocsReader } from '../docs-reader.js';

export function registerSearchTools(server: McpServer, reader: DocsReader): void {
  server.tool(
    'search_docs',
    'Full-text search across all Minecraft 1.21.1 + Forge/NeoForge documentation. Supports class names, method names, keywords, CamelCase splitting and fuzzy matching.',
    {
      query: z.string().describe('Search query — class name, method name, or keyword'),
      category: z.string().optional().describe('Filter by category (e.g. blocks, items, entities, events)'),
      loader: z.enum(['forge', 'neoforge']).optional().describe('Filter by mod loader'),
      limit: z.number().min(1).max(50).default(20).describe('Max results to return'),
    },
    async ({ query, category, loader, limit }) => {
      const results = reader.searchDocs(query, category, loader, limit);
      if (results.length === 0) {
        return { content: [{ type: 'text', text: `No results found for "${query}".` }] };
      }
      const text = results
        .map((r, i) => {
          const badge = r.type === 'event' ? '🔔' : r.type === 'class' ? '📦' : '🔧';
          const loaderBadge = r.loader === 'forge' ? ' [Forge]' : r.loader === 'neoforge' ? ' [NeoForge]' : '';
          return `${i + 1}. ${badge} **${r.name}** (score: ${r.score})${loaderBadge}\n   \`${r.fullPath}\`\n   ${r.desc || '(no description)'}\n   Category: ${r.category}`;
        })
        .join('\n\n');
      return { content: [{ type: 'text', text: `Found ${results.length} results for "${query}":\n\n${text}` }] };
    },
  );

  server.tool(
    'search_api',
    'Structured API search — filter by class name, method name, return type, category, and mod loader.',
    {
      className: z.string().optional().describe('Filter by class name (partial match)'),
      methodName: z.string().optional().describe('Filter by method name (partial match)'),
      returnType: z.string().optional().describe('Filter by return type (partial match)'),
      category: z.string().optional().describe('Filter by category'),
      loader: z.enum(['forge', 'neoforge']).optional().describe('Filter by mod loader'),
      limit: z.number().min(1).max(50).default(20).describe('Max results to return'),
    },
    async ({ className, methodName, returnType, category, loader, limit }) => {
      const results = reader.searchApi({ className, methodName, returnType, category, loader, limit });
      if (results.length === 0) {
        return { content: [{ type: 'text', text: 'No matching API entries found.' }] };
      }
      const text = results
        .map((e, i) => {
          const paramStr = e.params.map(p => `${p.type} ${p.name}`).join(', ');
          const sig = e.returnType ? `${e.returnType} ${e.className}.${e.name}(${paramStr})` : `class ${e.className}`;
          const loaderBadge = e.loader === 'forge' ? ' [Forge]' : e.loader === 'neoforge' ? ' [NeoForge]' : '';
          return `${i + 1}. \`${sig}\`${loaderBadge}\n   ${e.fullPath}\n   ${e.desc || ''}`;
        })
        .join('\n\n');
      return { content: [{ type: 'text', text: `Found ${results.length} API entries:\n\n${text}` }] };
    },
  );
}
