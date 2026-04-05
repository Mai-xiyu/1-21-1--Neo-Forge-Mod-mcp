/**
 * Browse tools: browse_api_category, list_documents, get_registry_info
 */
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { DocsReader } from '../docs-reader.js';

export function registerBrowseTools(server: McpServer, reader: DocsReader): void {
  server.tool(
    'browse_api_category',
    'Browse API categories and their contents. Call with no arguments to list all categories, or specify a category to see its classes.',
    {
      category: z.string().optional().describe('Category to browse (e.g. blocks, items, entities). Omit to list all categories.'),
    },
    async ({ category }) => {
      if (!category) {
        const categories = reader.getCategories();
        const lines: string[] = ['# API Categories\n'];
        for (const cat of categories) {
          const info = reader.browseCategory(cat);
          if (info) {
            lines.push(`- **${cat}**: ${info.classes.length} classes, ${info.methods} methods, ${info.events} events`);
          }
        }
        return { content: [{ type: 'text', text: lines.join('\n') }] };
      }

      const info = reader.browseCategory(category);
      if (!info) {
        return { content: [{ type: 'text', text: `Category "${category}" not found. Use browse_api_category without arguments to see all categories.` }] };
      }

      const lines: string[] = [`# ${category}\n`];
      lines.push(`**Classes:** ${info.classes.length} | **Methods:** ${info.methods} | **Events:** ${info.events}\n`);
      lines.push('## Classes\n');
      for (const cls of info.classes.sort()) {
        lines.push(`- ${cls}`);
      }
      return { content: [{ type: 'text', text: lines.join('\n') }] };
    },
  );

  server.tool(
    'list_documents',
    'List all documentation pages in a category, or list all categories if no category specified.',
    {
      category: z.string().optional().describe('Category to list documents for'),
    },
    async ({ category }) => {
      const docs = reader.listDocuments(category);
      if (docs.length === 0) {
        return { content: [{ type: 'text', text: category ? `No documents found in category "${category}".` : 'No categories found.' }] };
      }
      const label = category ? `Documents in "${category}"` : 'Available categories';
      return { content: [{ type: 'text', text: `# ${label}\n\n${docs.map(d => `- ${d}`).join('\n')}` }] };
    },
  );

  server.tool(
    'get_registry_info',
    'Get information about Minecraft/Forge/NeoForge registries (Block, Item, EntityType, etc.).',
    {
      registryType: z.string().describe('Registry type to query (e.g. Block, Item, EntityType, Biome, Enchantment)'),
    },
    async ({ registryType }) => {
      const entries = reader.getRegistryInfo(registryType);
      if (entries.length === 0) {
        return { content: [{ type: 'text', text: `No registry entries found for "${registryType}".` }] };
      }
      const text = entries
        .map((e, i) => `${i + 1}. **${e.name}** — \`${e.fullPath}\`\n   ${e.desc || ''}`)
        .join('\n\n');
      return { content: [{ type: 'text', text: `Registry info for "${registryType}":\n\n${text}` }] };
    },
  );
}
