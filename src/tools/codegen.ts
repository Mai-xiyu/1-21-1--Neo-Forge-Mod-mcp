/**
 * Code generation tools for MC 1.21.1 Forge/NeoForge
 */
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { generateModProject, generateBlock, generateItem, generateEntity, generateEventHandler, generateNetworkPacket, generateDataProvider } from '../templates.js';

export function registerCodegenTools(server: McpServer): void {
  server.tool(
    'generate_mod_project',
    'Scaffold a complete Forge or NeoForge mod project — build.gradle, main class, mods.toml/neoforge.mods.toml.',
    {
      modId: z.string().regex(/^[a-z][a-z0-9_]*$/).describe('Mod ID (lowercase, underscores)'),
      modName: z.string().describe('Human-readable mod name'),
      packageName: z.string().describe('Java package (e.g. com.example.mymod)'),
      loader: z.enum(['forge', 'neoforge']).describe('Target mod loader'),
      description: z.string().optional().describe('Mod description'),
      author: z.string().optional().describe('Author name'),
    },
    async (args) => {
      const result = generateModProject(args);
      return { content: [{ type: 'text', text: result }] };
    },
  );

  server.tool(
    'generate_block',
    'Generate block code with optional BlockEntity and BlockState properties.',
    {
      name: z.string().describe('Block name in PascalCase (e.g. MyCustomBlock)'),
      modId: z.string().describe('Mod ID'),
      packageName: z.string().describe('Java package'),
      loader: z.enum(['forge', 'neoforge']).describe('Target mod loader'),
      hasBlockEntity: z.boolean().default(false).describe('Generate matching BlockEntity'),
      hasState: z.boolean().default(false).describe('Generate BlockState properties'),
      material: z.string().optional().describe('Base block to copy properties from (e.g. Blocks.STONE)'),
    },
    async (args) => {
      const result = generateBlock(args);
      return { content: [{ type: 'text', text: result }] };
    },
  );

  server.tool(
    'generate_item',
    'Generate item code with optional food properties.',
    {
      name: z.string().describe('Item name in PascalCase (e.g. MyCustomItem)'),
      modId: z.string().describe('Mod ID'),
      packageName: z.string().describe('Java package'),
      loader: z.enum(['forge', 'neoforge']).describe('Target mod loader'),
      isFood: z.boolean().default(false).describe('Generate food properties'),
      maxStackSize: z.number().min(1).max(64).default(64).describe('Max stack size'),
    },
    async (args) => {
      const result = generateItem(args);
      return { content: [{ type: 'text', text: result }] };
    },
  );

  server.tool(
    'generate_entity',
    'Generate entity code (LivingEntity, Projectile, or misc).',
    {
      name: z.string().describe('Entity name in PascalCase'),
      modId: z.string().describe('Mod ID'),
      packageName: z.string().describe('Java package'),
      loader: z.enum(['forge', 'neoforge']).describe('Target mod loader'),
      type: z.enum(['living', 'projectile', 'misc']).describe('Entity type base class'),
    },
    async (args) => {
      const result = generateEntity(args);
      return { content: [{ type: 'text', text: result }] };
    },
  );

  server.tool(
    'generate_event_handler',
    'Generate an event handler class for a specific event.',
    {
      eventClass: z.string().describe('Full event class name (e.g. net.minecraftforge.event.level.BlockEvent.BreakEvent)'),
      modId: z.string().describe('Mod ID'),
      packageName: z.string().describe('Java package'),
      loader: z.enum(['forge', 'neoforge']).describe('Target mod loader'),
      bus: z.enum(['MOD', 'GAME', 'FORGE']).default('GAME').describe('Event bus (MOD for lifecycle events, GAME/FORGE for gameplay events)'),
    },
    async (args) => {
      const result = generateEventHandler(args);
      return { content: [{ type: 'text', text: result }] };
    },
  );

  server.tool(
    'generate_network_packet',
    'Generate network packet code for client-server communication.',
    {
      name: z.string().describe('Packet name in PascalCase'),
      modId: z.string().describe('Mod ID'),
      packageName: z.string().describe('Java package'),
      loader: z.enum(['forge', 'neoforge']).describe('Target mod loader'),
      direction: z.enum(['serverbound', 'clientbound']).describe('Packet direction'),
      fields: z.array(z.object({
        name: z.string(),
        type: z.string(),
      })).describe('Packet fields'),
    },
    async (args) => {
      const result = generateNetworkPacket(args);
      return { content: [{ type: 'text', text: result }] };
    },
  );

  server.tool(
    'generate_data_provider',
    'Generate DataGen provider code (recipe, loot, tag, model, language).',
    {
      type: z.enum(['recipe', 'loot', 'tag', 'model', 'language']).describe('Provider type'),
      modId: z.string().describe('Mod ID'),
      packageName: z.string().describe('Java package'),
      loader: z.enum(['forge', 'neoforge']).describe('Target mod loader'),
    },
    async (args) => {
      const result = generateDataProvider(args);
      return { content: [{ type: 'text', text: result }] };
    },
  );
}
