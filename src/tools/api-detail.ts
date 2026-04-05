/**
 * API detail tools: get_api_detail, get_document, get_document_section
 */
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { DocsReader } from '../docs-reader.js';

export function registerApiDetailTools(server: McpServer, reader: DocsReader): void {
  server.tool(
    'get_api_detail',
    'Get full documentation for a specific class — method signatures, JavaDoc, annotations, parameters. Pass full class name (e.g. net.minecraft.world.level.block.Block) or simple name (e.g. Block).',
    {
      name: z.string().describe('Full class name (e.g. net.minecraft.world.level.block.Block) or simple name (e.g. Block)'),
    },
    async ({ name }) => {
      const detail = reader.getApiDetail(name);
      if (!detail) {
        // Try search as fallback
        const results = reader.searchDocs(name, undefined, undefined, 5);
        if (results.length > 0) {
          const suggestions = results.map(r => `  - ${r.name} (${r.fullPath})`).join('\n');
          return { content: [{ type: 'text', text: `Class "${name}" not found. Did you mean:\n${suggestions}` }] };
        }
        return { content: [{ type: 'text', text: `Class "${name}" not found in documentation.` }] };
      }
      return { content: [{ type: 'text', text: detail }] };
    },
  );

  server.tool(
    'get_document',
    'Read a complete Markdown documentation page. Use list_documents to find available pages.',
    {
      path: z.string().describe('Document path relative to docs root (e.g. blocks/Block.md)'),
    },
    async ({ path: docPath }) => {
      const content = reader.getDocument(docPath);
      if (!content) {
        return { content: [{ type: 'text', text: `Document "${docPath}" not found.` }] };
      }
      return { content: [{ type: 'text', text: content }] };
    },
  );

  server.tool(
    'get_document_section',
    'Read a specific section of a documentation page by heading title.',
    {
      path: z.string().describe('Document path relative to docs root'),
      section: z.string().describe('Section heading to extract (partial match supported)'),
    },
    async ({ path: docPath, section }) => {
      const content = reader.getDocumentSection(docPath, section);
      if (!content) {
        return { content: [{ type: 'text', text: `Section "${section}" not found in "${docPath}".` }] };
      }
      return { content: [{ type: 'text', text: content }] };
    },
  );
}
