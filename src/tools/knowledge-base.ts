/**
 * Knowledge base tools: get_modding_knowledge, list_knowledge_topics
 */
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

interface KnowledgeEntry {
  title: string;
  description: string;
  content: string;
  tags: string[];
}

const KNOWLEDGE_BASE: Record<string, KnowledgeEntry> = {
  'deferred-register': {
    title: 'DeferredRegister Pattern',
    description: 'How to properly register blocks, items, entities, etc.',
    tags: ['registration', 'blocks', 'items', 'entities'],
    content: `# DeferredRegister Pattern (MC 1.21.1)

DeferredRegister is the standard way to register game objects in both Forge and NeoForge.

## Forge Example
\`\`\`java
public class ModItems {
    public static final DeferredRegister<Item> ITEMS = 
        DeferredRegister.create(ForgeRegistries.ITEMS, "yourmod");

    public static final RegistryObject<Item> MY_ITEM = 
        ITEMS.register("my_item", () -> new Item(new Item.Properties()));

    public static void register(IEventBus bus) {
        ITEMS.register(bus);
    }
}
\`\`\`

## NeoForge Example
\`\`\`java
public class ModItems {
    public static final DeferredRegister.Items ITEMS = 
        DeferredRegister.createItems("yourmod");

    public static final DeferredItem<Item> MY_ITEM = 
        ITEMS.registerSimpleItem("my_item", new Item.Properties());

    public static void register(IEventBus bus) {
        ITEMS.register(bus);
    }
}
\`\`\`

## Key Rules
- ALWAYS register via DeferredRegister, NEVER call Registry.register() directly
- Call DeferredRegister.register(bus) in your mod constructor with the MOD bus
- Use RegistryObject<T> (Forge) or DeferredHolder<T, T> (NeoForge) for references
- Registration happens during mod loading, before the game starts
`,
  },

  'event-system': {
    title: 'Event System Architecture',
    description: 'MOD bus vs GAME/FORGE bus, event subscription patterns.',
    tags: ['events', 'bus', 'lifecycle'],
    content: `# Event System (MC 1.21.1)

## Forge Event Buses
- **MOD bus** (Mod.EventBusSubscriber.Bus.MOD): Registration & lifecycle events
  - FMLCommonSetupEvent, FMLClientSetupEvent
  - RegisterEvent, ModelEvent.BakingCompleted
- **FORGE bus** (MinecraftForge.EVENT_BUS): Gameplay events
  - BlockEvent, PlayerEvent, EntityEvent, TickEvent
  - ServerStartingEvent, ServerStoppingEvent

## NeoForge Event Buses
- **MOD bus** (EventBusSubscriber.Bus.MOD): Registration & lifecycle events
  - Same as Forge MOD bus
- **GAME bus** (NeoForge.EVENT_BUS): Gameplay events
  - Same events, different bus reference

## Subscription Methods

### Static annotation (recommended)
\`\`\`java
// Forge
@Mod.EventBusSubscriber(modid = "yourmod", bus = Mod.EventBusSubscriber.Bus.MOD)
public class ModEvents {
    @SubscribeEvent
    public static void onCommonSetup(FMLCommonSetupEvent event) { }
}

// NeoForge
@EventBusSubscriber(modid = "yourmod", bus = EventBusSubscriber.Bus.MOD)
public class ModEvents {
    @SubscribeEvent
    public static void onCommonSetup(FMLCommonSetupEvent event) { }
}
\`\`\`

### Manual registration
\`\`\`java
// Forge
MinecraftForge.EVENT_BUS.register(MyHandler.class); // static methods
MinecraftForge.EVENT_BUS.addListener(this::onBlockBreak); // instance method

// NeoForge
NeoForge.EVENT_BUS.register(MyHandler.class);
NeoForge.EVENT_BUS.addListener(this::onBlockBreak);
\`\`\`

## Key Rules
- @SubscribeEvent methods in @EventBusSubscriber MUST be static
- MOD bus events fire during mod loading
- GAME/FORGE bus events fire during gameplay
- Use Dist.CLIENT value for client-only event handlers
`,
  },

  'client-server-separation': {
    title: 'Client/Server Separation',
    description: 'Avoiding crashes from client/server class mixing.',
    tags: ['sides', 'client', 'server', 'dist'],
    content: `# Client/Server Separation (MC 1.21.1)

Minecraft has logical sides (client/server threads) and physical sides (client JAR / dedicated server JAR).

## Rules
1. **NEVER** import client classes in server-side code
2. Use \`level.isClientSide\` to check logical side
3. Client-only code must be in dedicated client packages or guarded

## Physical Side Safety
\`\`\`java
// Safe: event only fires on client
@Mod.EventBusSubscriber(modid = "yourmod", value = Dist.CLIENT)
public class ClientEvents {
    @SubscribeEvent
    public static void onClientSetup(FMLClientSetupEvent event) {
        // Safe to use client classes here
    }
}
\`\`\`

## Logical Side Check
\`\`\`java
@SubscribeEvent
public static void onPlayerTick(TickEvent.PlayerTickEvent event) {
    if (event.player.level().isClientSide) {
        // Client logic (rendering, etc.)
    } else {
        // Server logic (saving, syncing, etc.)
    }
}
\`\`\`

## Common Client Classes to Avoid on Server
- Minecraft (the game instance)
- Screen, GuiComponent
- Any renderer/model classes
- ClientLevel (use Level or ServerLevel)
`,
  },

  'datagen': {
    title: 'Data Generation',
    description: 'Generate JSON data files programmatically.',
    tags: ['datagen', 'recipes', 'loot', 'tags', 'models'],
    content: `# Data Generation (MC 1.21.1)

DataGen generates JSON files (recipes, loot tables, tags, models, etc.) from Java code.

## Setup - Forge
\`\`\`java
@Mod.EventBusSubscriber(modid = "yourmod", bus = Mod.EventBusSubscriber.Bus.MOD)
public class DataGenerators {
    @SubscribeEvent
    public static void gatherData(GatherDataEvent event) {
        DataGenerator gen = event.getGenerator();
        PackOutput output = gen.getPackOutput();
        
        gen.addProvider(event.includeServer(), new ModRecipeProvider(output, event.getLookupProvider()));
        gen.addProvider(event.includeServer(), new ModLootTableProvider(output, event.getLookupProvider()));
        gen.addProvider(event.includeClient(), new ModBlockModelProvider(output, event.getExistingFileHelper()));
    }
}
\`\`\`

## Setup - NeoForge
\`\`\`java
@EventBusSubscriber(modid = "yourmod", bus = EventBusSubscriber.Bus.MOD)
public class DataGenerators {
    @SubscribeEvent
    public static void gatherData(GatherDataEvent event) {
        DataGenerator gen = event.getGenerator();
        PackOutput output = gen.getPackOutput();
        
        gen.addProvider(event.includeServer(), new ModRecipeProvider(output, event.getLookupProvider()));
        gen.addProvider(event.includeServer(), new ModLootTableProvider(output, event.getLookupProvider()));
    }
}
\`\`\`

## Run DataGen
- Forge: \`./gradlew runData\`
- NeoForge: \`./gradlew runData\`
`,
  },

  'networking': {
    title: 'Network Communication',
    description: 'Client-server packet communication patterns.',
    tags: ['networking', 'packets', 'sync'],
    content: `# Networking (MC 1.21.1)

## Forge: SimpleChannel
\`\`\`java
public class ModNetwork {
    private static final String PROTOCOL_VERSION = "1";
    public static final SimpleChannel CHANNEL = NetworkRegistry.newSimpleChannel(
        ResourceLocation.fromNamespaceAndPath("yourmod", "main"),
        () -> PROTOCOL_VERSION,
        PROTOCOL_VERSION::equals,
        PROTOCOL_VERSION::equals
    );

    public static void register() {
        int id = 0;
        CHANNEL.registerMessage(id++, MyPacket.class, MyPacket::encode, MyPacket::decode, MyPacket::handle);
    }
}
\`\`\`

## NeoForge: CustomPacketPayload
\`\`\`java
public record MyPacket(int value) implements CustomPacketPayload {
    public static final CustomPacketPayload.Type<MyPacket> TYPE = 
        new CustomPacketPayload.Type<>(ResourceLocation.fromNamespaceAndPath("yourmod", "my_packet"));
    
    public static final StreamCodec<FriendlyByteBuf, MyPacket> STREAM_CODEC =
        StreamCodec.composite(
            ByteBufCodecs.INT, MyPacket::value,
            MyPacket::new
        );

    @Override
    public Type<? extends CustomPacketPayload> type() {
        return TYPE;
    }
}

// Register in mod constructor
@SubscribeEvent
public static void onRegisterPayloads(RegisterPayloadHandlersEvent event) {
    PayloadRegistrar registrar = event.registrar("yourmod");
    registrar.playToServer(MyPacket.TYPE, MyPacket.STREAM_CODEC, MyPacket::handle);
}
\`\`\`
`,
  },

  'capabilities': {
    title: 'Capability System',
    description: 'Attaching data and functionality to game objects.',
    tags: ['capabilities', 'storage', 'attach'],
    content: `# Capabilities (MC 1.21.1)

## Forge: LazyOptional Pattern
\`\`\`java
// Define capability
@AutoRegister
public class ModCapabilities {
    public static final Capability<IMyData> MY_DATA = CapabilityManager.get(new CapabilityToken<>() {});
}

// Attach to player
@Mod.EventBusSubscriber(modid = "yourmod")
public class CapabilityEvents {
    @SubscribeEvent
    public static void onAttachCapabilities(AttachCapabilitiesEvent<Entity> event) {
        if (event.getObject() instanceof Player) {
            event.addCapability(
                ResourceLocation.fromNamespaceAndPath("yourmod", "my_data"),
                new MyDataProvider()
            );
        }
    }
}

// Query
player.getCapability(ModCapabilities.MY_DATA).ifPresent(data -> {
    // use data
});
\`\`\`

## NeoForge: New Capability System
\`\`\`java
// Register capability
@EventBusSubscriber(modid = "yourmod", bus = EventBusSubscriber.Bus.MOD)
public class ModCapabilities {
    public static final BlockCapability<IMyHandler, @Nullable Direction> MY_HANDLER =
        BlockCapability.createSided(ResourceLocation.fromNamespaceAndPath("yourmod", "my_handler"), IMyHandler.class);

    @SubscribeEvent
    public static void registerCaps(RegisterCapabilitiesEvent event) {
        event.registerBlockEntity(MY_HANDLER, ModBlockEntities.MY_BE.get(), (be, side) -> be.getHandler(side));
    }
}

// Query
IMyHandler handler = level.getCapability(ModCapabilities.MY_HANDLER, pos, direction);
\`\`\`
`,
  },

  'creative-tabs': {
    title: 'Creative Mode Tabs',
    description: 'Registering custom creative mode tabs.',
    tags: ['creative', 'tabs', 'items'],
    content: `# Creative Mode Tabs (MC 1.21.1)

## Forge
\`\`\`java
public class ModCreativeTabs {
    public static final DeferredRegister<CreativeModeTab> TABS = 
        DeferredRegister.create(Registries.CREATIVE_MODE_TAB, "yourmod");

    public static final RegistryObject<CreativeModeTab> MY_TAB = TABS.register("my_tab",
        () -> CreativeModeTab.builder()
            .title(Component.translatable("creativetab.yourmod.my_tab"))
            .icon(() -> new ItemStack(ModItems.MY_ITEM.get()))
            .displayItems((params, output) -> {
                output.accept(ModItems.MY_ITEM.get());
                output.accept(ModBlocks.MY_BLOCK.get());
            })
            .build()
    );
}
\`\`\`

## NeoForge
\`\`\`java
public class ModCreativeTabs {
    public static final DeferredRegister<CreativeModeTab> TABS = 
        DeferredRegister.create(Registries.CREATIVE_MODE_TAB, "yourmod");

    public static final DeferredHolder<CreativeModeTab, CreativeModeTab> MY_TAB = TABS.register("my_tab",
        () -> CreativeModeTab.builder()
            .title(Component.translatable("creativetab.yourmod.my_tab"))
            .icon(() -> new ItemStack(ModItems.MY_ITEM.get()))
            .displayItems((params, output) -> {
                output.accept(ModItems.MY_ITEM.get());
            })
            .build()
    );
}
\`\`\`
`,
  },

  'block-entity': {
    title: 'Block Entity (Tile Entity)',
    description: 'Creating block entities for blocks that store data or have logic.',
    tags: ['block-entity', 'tile-entity', 'data'],
    content: `# Block Entity (MC 1.21.1)

## Registration
\`\`\`java
// Forge
public class ModBlockEntities {
    public static final DeferredRegister<BlockEntityType<?>> BLOCK_ENTITIES =
        DeferredRegister.create(ForgeRegistries.BLOCK_ENTITY_TYPES, "yourmod");

    public static final RegistryObject<BlockEntityType<MyBlockEntity>> MY_BE =
        BLOCK_ENTITIES.register("my_be", () ->
            BlockEntityType.Builder.of(MyBlockEntity::new, ModBlocks.MY_BLOCK.get()).build(null));
}

// NeoForge
public class ModBlockEntities {
    public static final DeferredRegister<BlockEntityType<?>> BLOCK_ENTITIES =
        DeferredRegister.create(Registries.BLOCK_ENTITY_TYPE, "yourmod");

    public static final DeferredHolder<BlockEntityType<?>, BlockEntityType<MyBlockEntity>> MY_BE =
        BLOCK_ENTITIES.register("my_be", () ->
            BlockEntityType.Builder.of(MyBlockEntity::new, ModBlocks.MY_BLOCK.get()).build(null));
}
\`\`\`

## BlockEntity Class
\`\`\`java
public class MyBlockEntity extends BlockEntity {
    private int storedValue = 0;

    public MyBlockEntity(BlockPos pos, BlockState state) {
        super(ModBlockEntities.MY_BE.get(), pos, state);
    }

    @Override
    protected void saveAdditional(CompoundTag tag, HolderLookup.Provider registries) {
        super.saveAdditional(tag, registries);
        tag.putInt("stored_value", storedValue);
    }

    @Override
    protected void loadAdditional(CompoundTag tag, HolderLookup.Provider registries) {
        super.loadAdditional(tag, registries);
        storedValue = tag.getInt("stored_value");
    }

    // For tick logic
    public static void tick(Level level, BlockPos pos, BlockState state, MyBlockEntity be) {
        // Called every tick
    }
}
\`\`\`

## Block with BlockEntity
\`\`\`java
public class MyBlock extends BaseEntityBlock {
    public MyBlock(Properties props) { super(props); }

    @Override
    public RenderShape getRenderShape(BlockState state) {
        return RenderShape.MODEL;
    }

    @Override
    public BlockEntity newBlockEntity(BlockPos pos, BlockState state) {
        return new MyBlockEntity(pos, state);
    }

    @Override
    public <T extends BlockEntity> BlockEntityTicker<T> getTicker(Level level, BlockState state, BlockEntityType<T> type) {
        return createTickerHelper(type, ModBlockEntities.MY_BE.get(), MyBlockEntity::tick);
    }
}
\`\`\`
`,
  },

  'access-transformers': {
    title: 'Access Transformers',
    description: 'Widening access to private/protected Minecraft classes and methods.',
    tags: ['access-transformers', 'AT', 'reflection'],
    content: `# Access Transformers (MC 1.21.1)

Access Transformers allow you to change access levels of vanilla Minecraft classes, methods, and fields.

## Forge: accesstransformer.cfg
Location: \`src/main/resources/META-INF/accesstransformer.cfg\`

\`\`\`
# Make a class public
public net.minecraft.world.level.Level f_46441_ # isRaining

# Make a method public
public net.minecraft.world.entity.Entity m_6034_() # getEyeHeight

# Make a field public and non-final
public-f net.minecraft.world.item.Item f_41370_ # maxStackSize
\`\`\`

Configure in build.gradle:
\`\`\`groovy
minecraft {
    accessTransformers {
        file('src/main/resources/META-INF/accesstransformer.cfg')
    }
}
\`\`\`

## NeoForge: accesstransformer.cfg
Location: \`src/main/resources/META-INF/accesstransformer.cfg\`

NeoForge uses Mojang mappings directly, so use human-readable names:
\`\`\`
# Make field public
public net.minecraft.world.level.Level isRaining

# Make method public
public net.minecraft.world.entity.Entity getEyeHeight()F

# Public + remove final
public-f net.minecraft.world.item.Item maxStackSize
\`\`\`

Configure in build.gradle:
\`\`\`groovy
neoForge {
    accessTransformers {
        publish(project.file('src/main/resources/META-INF/accesstransformer.cfg'))
    }
}
\`\`\`

## Key Difference
- **Forge 1.21.1**: Uses SRG names (f_XXXXX_, m_XXXXX_) in AT files
- **NeoForge 1.21.1**: Uses Mojang mapped names directly
`,
  },

  'mod-config': {
    title: 'Mod Configuration System',
    description: 'Creating and using mod config files.',
    tags: ['config', 'settings', 'forge-config'],
    content: `# Mod Configuration (MC 1.21.1)

## Forge
\`\`\`java
public class ModConfig {
    public static final ForgeConfigSpec COMMON;
    public static final ForgeConfigSpec.BooleanValue ENABLE_FEATURE;
    public static final ForgeConfigSpec.IntValue MAX_COUNT;

    static {
        ForgeConfigSpec.Builder builder = new ForgeConfigSpec.Builder();
        
        builder.push("general");
        ENABLE_FEATURE = builder
            .comment("Enable the special feature")
            .define("enableFeature", true);
        MAX_COUNT = builder
            .comment("Maximum count")
            .defineInRange("maxCount", 10, 1, 100);
        builder.pop();

        COMMON = builder.build();
    }
}

// Register in mod constructor
ModLoadingContext.get().registerConfig(
    net.minecraftforge.fml.config.ModConfig.Type.COMMON, ModConfig.COMMON);
\`\`\`

## NeoForge
\`\`\`java
public class ModConfig {
    public static final ModConfigSpec COMMON;
    public static final ModConfigSpec.BooleanValue ENABLE_FEATURE;
    public static final ModConfigSpec.IntValue MAX_COUNT;

    static {
        ModConfigSpec.Builder builder = new ModConfigSpec.Builder();
        
        builder.push("general");
        ENABLE_FEATURE = builder
            .comment("Enable the special feature")
            .define("enableFeature", true);
        MAX_COUNT = builder
            .comment("Maximum count")
            .defineInRange("maxCount", 10, 1, 100);
        builder.pop();

        COMMON = builder.build();
    }
}

// Register in mod constructor
ModLoadingContext.get().registerConfig(
    net.neoforged.fml.config.ModConfig.Type.COMMON, ModConfig.COMMON);
\`\`\`
`,
  },

  'mixins': {
    title: 'Mixin System',
    description: 'Using Mixins to modify vanilla Minecraft code at runtime.',
    tags: ['mixin', 'injection', 'modify'],
    content: `# Mixin System (MC 1.21.1)

Both Forge and NeoForge support SpongePowered Mixins for bytecode modification.

## Setup
Add to your mixin config (\`yourmod.mixins.json\`):
\`\`\`json
{
  "required": true,
  "minVersion": "0.8",
  "package": "com.example.yourmod.mixin",
  "compatibilityLevel": "JAVA_21",
  "mixins": ["ExampleMixin"],
  "client": ["ClientExampleMixin"],
  "injectors": {
    "defaultRequire": 1
  }
}
\`\`\`

## Example Mixin
\`\`\`java
@Mixin(Player.class)
public abstract class PlayerMixin {
    @Inject(method = "tick", at = @At("HEAD"))
    private void onTick(CallbackInfo ci) {
        // Injected at the start of Player.tick()
    }

    @ModifyReturnValue(method = "getMaxHealth", at = @At("RETURN"))
    private float modifyMaxHealth(float original) {
        return original + 10.0f;
    }

    @Redirect(method = "attack", at = @At(value = "INVOKE", target = "Lnet/minecraft/world/entity/Entity;hurt(Lnet/minecraft/world/damagesource/DamageSource;F)Z"))
    private boolean redirectHurt(Entity entity, DamageSource source, float amount) {
        return entity.hurt(source, amount * 2.0f);
    }
}
\`\`\`

## Key Rules
- Mixins run at load time — errors crash the game
- Use @Inject for adding code, @Redirect for replacing calls
- Use @Shadow to access private fields/methods of the target class
- Test thoroughly — Mixin errors are hard to debug
- Prefer events over Mixins when possible
`,
  },
};

export function registerKnowledgeBaseTools(server: McpServer): void {
  server.tool(
    'get_modding_knowledge',
    'Get best practices and patterns for a specific modding topic. Covers both Forge and NeoForge patterns.',
    {
      topic: z.string().describe('Topic to look up (e.g. deferred-register, event-system, networking, capabilities, datagen, mixins)'),
    },
    async ({ topic }) => {
      const lowerTopic = topic.toLowerCase();

      // Direct match
      if (KNOWLEDGE_BASE[lowerTopic]) {
        return { content: [{ type: 'text', text: KNOWLEDGE_BASE[lowerTopic].content }] };
      }

      // Tag/keyword search
      for (const [key, entry] of Object.entries(KNOWLEDGE_BASE)) {
        if (entry.tags.some(t => t.includes(lowerTopic) || lowerTopic.includes(t)) ||
            entry.title.toLowerCase().includes(lowerTopic) ||
            key.includes(lowerTopic)) {
          return { content: [{ type: 'text', text: entry.content }] };
        }
      }

      const topics = Object.entries(KNOWLEDGE_BASE).map(([k, v]) => `  - **${k}**: ${v.description}`).join('\n');
      return { content: [{ type: 'text', text: `Topic "${topic}" not found. Available topics:\n${topics}` }] };
    },
  );

  server.tool(
    'list_knowledge_topics',
    'List all available knowledge base topics with descriptions.',
    {},
    async () => {
      const lines = ['# Knowledge Base Topics\n'];
      for (const [key, entry] of Object.entries(KNOWLEDGE_BASE)) {
        lines.push(`- **${key}**: ${entry.description}`);
        lines.push(`  Tags: ${entry.tags.join(', ')}`);
      }
      return { content: [{ type: 'text', text: lines.join('\n') }] };
    },
  );
}
