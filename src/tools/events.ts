/**
 * Event tools: search_events, get_event_detail
 */
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { DocsReader } from '../docs-reader.js';

export function registerEventTools(server: McpServer, reader: DocsReader): void {
  server.tool(
    'search_events',
    'Search for Forge/NeoForge events by name or description. Can filter by event bus (MOD/GAME/FORGE) and mod loader.',
    {
      query: z.string().describe('Event name or keyword to search'),
      bus: z.enum(['MOD', 'GAME', 'FORGE']).optional().describe('Filter by event bus'),
      loader: z.enum(['forge', 'neoforge']).optional().describe('Filter by mod loader'),
      limit: z.number().min(1).max(50).default(20).describe('Max results'),
    },
    async ({ query, bus, loader, limit }) => {
      const events = reader.searchEvents(query, bus, loader, limit);
      if (events.length === 0) {
        return { content: [{ type: 'text', text: `No events found for "${query}".` }] };
      }
      const text = events
        .map((e, i) => {
          const busBadge = e.bus === 'MOD' ? '🔧 MOD' : e.bus === 'GAME' ? '🎮 GAME' : e.bus === 'FORGE' ? '⚒️ FORGE' : '❓';
          const cancelBadge = e.cancelable ? '✅ Cancelable' : '❌ Not cancelable';
          const loaderBadge = e.loader === 'forge' ? ' [Forge]' : e.loader === 'neoforge' ? ' [NeoForge]' : '';
          return `${i + 1}. **${e.name}**${loaderBadge}\n   \`${e.fullPath}\`\n   Bus: ${busBadge} | ${cancelBadge}\n   ${e.desc || ''}`;
        })
        .join('\n\n');
      return { content: [{ type: 'text', text: `Found ${events.length} events:\n\n${text}` }] };
    },
  );

  server.tool(
    'get_event_detail',
    'Get full details of a specific event — fields, bus, cancellability, and usage example code.',
    {
      name: z.string().describe('Event name (e.g. BlockEvent.BreakEvent or PlayerEvent.ItemPickupEvent)'),
    },
    async ({ name }) => {
      const event = reader.getEventDetail(name);
      if (!event) {
        const searchResults = reader.searchEvents(name, undefined, undefined, 5);
        if (searchResults.length > 0) {
          const suggestions = searchResults.map(e => `  - ${e.name} (${e.fullPath})`).join('\n');
          return { content: [{ type: 'text', text: `Event "${name}" not found. Did you mean:\n${suggestions}` }] };
        }
        return { content: [{ type: 'text', text: `Event "${name}" not found.` }] };
      }

      const lines: string[] = [];
      lines.push(`# ${event.name}`);
      lines.push('');
      lines.push(`**Package:** \`${event.fullPath}\``);
      lines.push(`**Bus:** ${event.bus === 'MOD' ? '🔧 MOD Event Bus' : event.bus === 'GAME' ? '🎮 GAME Event Bus' : event.bus === 'FORGE' ? '⚒️ FORGE Event Bus (MinecraftForge.EVENT_BUS)' : '❓ Unknown'}`);
      lines.push(`**Cancelable:** ${event.cancelable ? '✅ Yes' : '❌ No'}`);
      lines.push(`**Extends:** \`${event.superClass}\``);
      if (event.loader !== 'both') lines.push(`**Loader:** ${event.loader}`);
      lines.push('');

      if (event.desc) {
        lines.push('## Description');
        lines.push(event.desc);
        lines.push('');
      }

      if (event.fields.length > 0) {
        lines.push('## Event Fields');
        lines.push('');
        lines.push('| Field | Type | Description |');
        lines.push('|-------|------|-------------|');
        for (const f of event.fields) {
          lines.push(`| \`${f.name}\` | \`${f.type}\` | ${f.desc} |`);
        }
        lines.push('');
      }

      // Generate usage example
      lines.push('## Usage Example');
      lines.push('');
      const simpleName = event.name.replace(/\./g, '$');

      if (event.loader === 'forge' || event.loader === 'both') {
        lines.push('### Forge');
        lines.push('```java');
        if (event.bus === 'MOD') {
          lines.push(`@Mod.EventBusSubscriber(modid = "yourmod", bus = Mod.EventBusSubscriber.Bus.MOD)`);
        } else {
          lines.push(`@Mod.EventBusSubscriber(modid = "yourmod")`);
        }
        lines.push(`public class ${simpleName.replace('Event', '')}Handler {`);
        lines.push(`    @SubscribeEvent`);
        lines.push(`    public static void on${simpleName.replace('Event', '')}(${event.name} event) {`);
        lines.push(`        // Handle event`);
        lines.push(`    }`);
        lines.push(`}`);
        lines.push('```');
        lines.push('');
      }

      if (event.loader === 'neoforge' || event.loader === 'both') {
        lines.push('### NeoForge');
        lines.push('```java');
        if (event.bus === 'MOD') {
          lines.push(`@EventBusSubscriber(modid = "yourmod", bus = EventBusSubscriber.Bus.MOD)`);
        } else {
          lines.push(`@EventBusSubscriber(modid = "yourmod")`);
        }
        lines.push(`public class ${simpleName.replace('Event', '')}Handler {`);
        lines.push(`    @SubscribeEvent`);
        lines.push(`    public static void on${simpleName.replace('Event', '')}(${event.name} event) {`);
        lines.push(`        // Handle event`);
        lines.push(`    }`);
        lines.push(`}`);
        lines.push('```');
      }

      return { content: [{ type: 'text', text: lines.join('\n') }] };
    },
  );
}
