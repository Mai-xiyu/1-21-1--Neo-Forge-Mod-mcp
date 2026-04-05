/**
 * Minecraft 1.21.1 Forge/NeoForge MCP Server — core server setup.
 */
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { DocsReader } from './docs-reader.js';
import { registerSearchTools } from './tools/search.js';
import { registerApiDetailTools } from './tools/api-detail.js';
import { registerEventTools } from './tools/events.js';
import { registerBrowseTools } from './tools/browse.js';
import { registerCodegenTools } from './tools/codegen.js';
import { registerReviewTools } from './tools/review.js';
import { registerKnowledgeBaseTools } from './tools/knowledge-base.js';

const SERVER_INSTRUCTIONS = `You are a Minecraft 1.21.1 modding assistant with access to the complete Minecraft + Forge/NeoForge API documentation and code generation tools.

## Environment
- Minecraft: 1.21.1
- Forge: 52.0.x (MinecraftForge)
- NeoForge: 21.1.x
- Java: 21 (recommended), 17 (minimum)
- Mappings: Mojang official mappings + Parchment (for parameter names)
- Build system: Gradle with ForgeGradle / NeoGradle / ModDevGradle

## Important: Mappings Context
MC 1.21.1 still uses Mojang official mappings. Source code available in Gradle cache
is deobfuscated using these mappings, so class/method/field names are human-readable.
Parchment mappings add parameter names on top of Mojang mappings.

## Available Tools

### Documentation Search
- **search_docs**: Full-text search — class names, method names, keywords, supports CamelCase splitting and fuzzy matching
- **search_api**: Structured search — by class name, method name, return type, category
- **get_api_detail**: Get full class documentation — method signatures, JavaDoc, annotations, parameters
- **get_document**: Read a Markdown documentation page
- **get_document_section**: Extract a specific section by heading

### Event System
- **search_events**: Search events — by name/keyword, filterable by MOD/GAME/FORGE bus
- **get_event_detail**: Get event details — fields, bus, cancellability, with usage example code

### Navigation
- **browse_api_category**: Browse API categories and their contents
- **list_documents**: List all documents in a category
- **get_registry_info**: Query registry information (Block, Item, EntityType, etc.)

### Code Generation
- **generate_mod_project**: Scaffold a complete Mod project (build.gradle, main class, mods.toml)
- **generate_block**: Generate block code (with optional BlockEntity / BlockState)
- **generate_item**: Generate item code (with optional food properties)
- **generate_entity**: Generate entity code (living, projectile, or misc)
- **generate_event_handler**: Generate event handler class
- **generate_network_packet**: Generate network packet code
- **generate_data_provider**: Generate DataGen provider (recipe, loot, tag, model, language)

### Code Review
- **review_mod_code**: Review Java code for common Forge/NeoForge mistakes

### Knowledge Base
- **get_modding_knowledge**: Get best practices and patterns for a topic
- **list_knowledge_topics**: List all available knowledge base topics

## Mandatory Rules for MC 1.21.1 Modding

### Forge-specific (MinecraftForge 52.0.x)
1. **DeferredRegister**: Use DeferredRegister for registration. Never use direct Registry calls.
2. **Event Bus**: 
   - MOD bus: Lifecycle events (FMLCommonSetupEvent, RegisterEvent, etc.)
   - FORGE bus: Gameplay events (BlockEvent, PlayerEvent, etc.)
   - @Mod.EventBusSubscriber methods MUST be static
3. **Networking**: Use SimpleChannel for Forge networking
4. **Capabilities**: Use AttachCapabilitiesEvent + LazyOptional pattern

### NeoForge-specific (21.1.x)
1. **DeferredRegister**: Use DeferredRegister.create() for registration
2. **Event Bus**: 
   - MOD bus: Lifecycle events (FMLCommonSetupEvent, RegisterEvent, etc.)
   - GAME bus (NeoForge.EVENT_BUS): Gameplay events
   - @EventBusSubscriber methods MUST be static
3. **Networking**: Use CustomPacketPayload (NOT SimpleChannel)
4. **Capabilities**: Use the new NeoForge capability system (RegisterCapabilitiesEvent)

### Common Rules
1. **Client/Server Separation**: 
   - NEVER reference client classes from server code
   - Use level.isClientSide to check logical side
   - Use @OnlyIn(Dist.CLIENT) / @EventBusSubscriber(value = Dist.CLIENT) for client-only code
2. **Data Generation**: Prefer DataGen over hand-writing JSON files
3. **Codecs**: Use Mojang Codecs for serialization when possible
4. **Mappings**: MC 1.21.1 uses Mojang official mappings — source names are human-readable

## Workflow Guidelines
1. When asked about an API, FIRST use search_api or search_docs to find the correct class/method
2. Then use get_api_detail to get exact signatures and parameters
3. Before writing event handlers, use search_events/get_event_detail to verify event names and parameters
4. Use the knowledge base for patterns and best practices
5. Use code generation tools for scaffolding, then customize
6. Use review_mod_code to check code before presenting it to the user
7. Always clarify whether the user is targeting Forge or NeoForge, as APIs differ
`;

export async function createServer(docsDir: string): Promise<McpServer> {
  const server = new McpServer({
    name: 'minecraft-1.21.1-modding',
    version: '1.0.0',
  });

  const reader = new DocsReader(docsDir);
  reader.load();

  const stats = reader.getStats();
  console.error(`[mc-1.21.1-mcp] Loaded: ${stats.classes} classes, ${stats.methods} methods, ${stats.events} events, ${stats.categories} categories`);

  // Register all tool groups
  registerSearchTools(server, reader);
  registerApiDetailTools(server, reader);
  registerEventTools(server, reader);
  registerBrowseTools(server, reader);
  registerCodegenTools(server);
  registerReviewTools(server);
  registerKnowledgeBaseTools(server);

  // Server instructions resource
  server.resource(
    'modding-instructions',
    'mc-modding://instructions',
    { description: 'MC 1.21.1 Forge/NeoForge MCP server instructions and modding rules', mimeType: 'text/markdown' },
    async () => ({
      contents: [{ uri: 'mc-modding://instructions', text: SERVER_INSTRUCTIONS, mimeType: 'text/markdown' }],
    }),
  );

  // API index resource
  server.resource(
    'api-index',
    'api-index://full',
    { description: 'Complete API index for browsing all available APIs', mimeType: 'application/json' },
    async () => {
      const categories = reader.getCategories();
      const index: Record<string, { classes: number; methods: number; events: number }> = {};
      for (const cat of categories) {
        const info = reader.browseCategory(cat);
        if (info) index[cat] = { classes: info.classes.length, methods: info.methods, events: info.events };
      }
      return {
        contents: [{
          uri: 'api-index://full',
          text: JSON.stringify(index, null, 2),
          mimeType: 'application/json',
        }],
      };
    },
  );

  return server;
}
