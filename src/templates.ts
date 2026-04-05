/**
 * Java code generation templates for MC 1.21.1 Forge/NeoForge
 */

// ─── Mod Project ───

export function generateModProject(opts: {
  modId: string; modName: string; packageName: string; loader: 'forge' | 'neoforge';
  description?: string; author?: string;
}): string {
  const { modId, modName, packageName, loader, description, author } = opts;
  const pkgPath = packageName.replace(/\./g, '/');
  const mainClass = toPascalCase(modId);
  const lines: string[] = [];

  lines.push(`# Generated ${loader === 'forge' ? 'Forge' : 'NeoForge'} Mod Project: ${modName}\n`);

  // build.gradle
  if (loader === 'forge') {
    lines.push('## build.gradle\n```groovy');
    lines.push(`plugins {
    id 'net.minecraftforge.gradle' version '[6.0.16,6.2)'
}

version = '1.0.0'
group = '${packageName}'

java.toolchain.languageVersion = JavaLanguageVersion.of(21)

minecraft {
    mappings channel: 'official', version: '1.21.1'
    
    runs {
        client { workingDirectory project.file('run/client') }
        server { workingDirectory project.file('run/server') }
        data {
            workingDirectory project.file('run/data')
            args '--mod', '${modId}', '--all', '--output', file('src/generated/resources/'), '--existing', file('src/main/resources/')
        }
    }
}

dependencies {
    minecraft 'net.minecraftforge:forge:1.21.1-52.0.+'
}`);
    lines.push('```\n');
  } else {
    lines.push('## build.gradle\n```groovy');
    lines.push(`plugins {
    id 'net.neoforged.moddev' version '2.0.+'
}

version = '1.0.0'
group = '${packageName}'

java.toolchain.languageVersion = JavaLanguageVersion.of(21)

neoForge {
    version = '21.1.+'
    
    runs {
        client { client() }
        server { server() }
        data {
            data()
            programArguments.addAll '--mod', '${modId}', '--all', '--output', file('src/generated/resources/').absolutePath, '--existing', file('src/main/resources/').absolutePath
        }
    }
    
    mods {
        ${modId} {
            sourceSet sourceSets.main
        }
    }
}`);
    lines.push('```\n');
  }

  // Main class
  lines.push(`## src/main/java/${pkgPath}/${mainClass}.java\n\`\`\`java`);
  lines.push(`package ${packageName};`);
  lines.push('');

  if (loader === 'forge') {
    lines.push(`import net.minecraftforge.fml.common.Mod;
import net.minecraftforge.fml.javafmlmod.FMLJavaModLoadingContext;
import net.minecraftforge.eventbus.api.IEventBus;
import org.slf4j.Logger;
import com.mojang.logging.LogUtils;

@Mod(${mainClass}.MOD_ID)
public class ${mainClass} {
    public static final String MOD_ID = "${modId}";
    private static final Logger LOGGER = LogUtils.getLogger();

    public ${mainClass}(FMLJavaModLoadingContext context) {
        IEventBus modBus = context.getModEventBus();
        
        // Register deferred registers
        // ModItems.register(modBus);
        // ModBlocks.register(modBus);
        
        LOGGER.info("${modName} initialized!");
    }
}`);
  } else {
    lines.push(`import net.neoforged.fml.common.Mod;
import net.neoforged.bus.api.IEventBus;
import org.slf4j.Logger;
import com.mojang.logging.LogUtils;

@Mod(${mainClass}.MOD_ID)
public class ${mainClass} {
    public static final String MOD_ID = "${modId}";
    private static final Logger LOGGER = LogUtils.getLogger();

    public ${mainClass}(IEventBus modBus) {
        // Register deferred registers
        // ModItems.register(modBus);
        // ModBlocks.register(modBus);
        
        LOGGER.info("${modName} initialized!");
    }
}`);
  }
  lines.push('```\n');

  // mods.toml
  if (loader === 'forge') {
    lines.push('## src/main/resources/META-INF/mods.toml\n```toml');
    lines.push(`modLoader="javafml"
loaderVersion="[52,)"
license="MIT"

[[mods]]
modId="${modId}"
version="\${file.jarVersion}"
displayName="${modName}"
${description ? `description="${description}"` : `description="A Minecraft 1.21.1 Forge mod"`}
${author ? `authors="${author}"` : ''}

[[dependencies.${modId}]]
modId="forge"
type="required"
versionRange="[52,)"
ordering="NONE"
side="BOTH"

[[dependencies.${modId}]]
modId="minecraft"
type="required"
versionRange="[1.21.1,1.22)"
ordering="NONE"
side="BOTH"`);
    lines.push('```');
  } else {
    lines.push('## src/main/resources/META-INF/neoforge.mods.toml\n```toml');
    lines.push(`modLoader="javafml"
loaderVersion="[4,)"
license="MIT"

[[mods]]
modId="${modId}"
version="\${file.jarVersion}"
displayName="${modName}"
${description ? `description="${description}"` : `description="A Minecraft 1.21.1 NeoForge mod"`}
${author ? `authors="${author}"` : ''}

[[dependencies.${modId}]]
modId="neoforge"
type="required"
versionRange="[21.1,)"
ordering="NONE"
side="BOTH"

[[dependencies.${modId}]]
modId="minecraft"
type="required"
versionRange="[1.21.1,1.22)"
ordering="NONE"
side="BOTH"`);
    lines.push('```');
  }

  return lines.join('\n');
}

// ─── Block ───

export function generateBlock(opts: {
  name: string; modId: string; packageName: string; loader: 'forge' | 'neoforge';
  hasBlockEntity: boolean; hasState: boolean; material?: string;
}): string {
  const { name, modId, packageName, loader, hasBlockEntity, hasState, material } = opts;
  const lines: string[] = [];
  const baseMaterial = material || 'Blocks.STONE';

  lines.push(`# Generated Block: ${name}\n`);

  // Block class
  lines.push(`## ${name}.java\n\`\`\`java`);
  lines.push(`package ${packageName}.block;\n`);
  lines.push(`import net.minecraft.world.level.block.${hasBlockEntity ? 'BaseEntityBlock' : 'Block'};`);
  lines.push(`import net.minecraft.world.level.block.state.BlockBehaviour;`);
  lines.push(`import net.minecraft.world.level.block.state.BlockState;`);
  lines.push(`import net.minecraft.world.level.block.Blocks;`);

  if (hasState) {
    lines.push(`import net.minecraft.world.level.block.state.StateDefinition;`);
    lines.push(`import net.minecraft.world.level.block.state.properties.BooleanProperty;`);
  }
  if (hasBlockEntity) {
    lines.push(`import net.minecraft.world.level.block.entity.BlockEntity;`);
    lines.push(`import net.minecraft.world.level.block.entity.BlockEntityTicker;`);
    lines.push(`import net.minecraft.world.level.block.entity.BlockEntityType;`);
    lines.push(`import net.minecraft.world.level.block.RenderShape;`);
    lines.push(`import net.minecraft.world.level.Level;`);
    lines.push(`import net.minecraft.core.BlockPos;`);
    lines.push(`import org.jetbrains.annotations.Nullable;`);
  }

  lines.push('');
  lines.push(`public class ${name} extends ${hasBlockEntity ? 'BaseEntityBlock' : 'Block'} {`);

  if (hasState) {
    lines.push(`    public static final BooleanProperty ACTIVE = BooleanProperty.create("active");`);
    lines.push('');
  }

  lines.push(`    public ${name}() {`);
  lines.push(`        super(BlockBehaviour.Properties.ofFullCopy(${baseMaterial}));`);
  if (hasState) {
    lines.push(`        this.registerDefaultState(this.stateDefinition.any().setValue(ACTIVE, false));`);
  }
  lines.push(`    }`);

  if (hasState) {
    lines.push('');
    lines.push(`    @Override`);
    lines.push(`    protected void createBlockStateDefinition(StateDefinition.Builder<Block, BlockState> builder) {`);
    lines.push(`        builder.add(ACTIVE);`);
    lines.push(`    }`);
  }

  if (hasBlockEntity) {
    lines.push('');
    lines.push(`    @Override`);
    lines.push(`    public RenderShape getRenderShape(BlockState state) {`);
    lines.push(`        return RenderShape.MODEL;`);
    lines.push(`    }`);
    lines.push('');
    lines.push(`    @Nullable`);
    lines.push(`    @Override`);
    lines.push(`    public BlockEntity newBlockEntity(BlockPos pos, BlockState state) {`);
    lines.push(`        return new ${name}Entity(pos, state);`);
    lines.push(`    }`);
    lines.push('');
    lines.push(`    @Nullable`);
    lines.push(`    @Override`);
    lines.push(`    public <T extends BlockEntity> BlockEntityTicker<T> getTicker(Level level, BlockState state, BlockEntityType<T> type) {`);
    lines.push(`        // return createTickerHelper(type, ModBlockEntities.${toSnakeCase(name)}_ENTITY.get(), ${name}Entity::tick);`);
    lines.push(`        return null; // TODO: wire up BlockEntity type`);
    lines.push(`    }`);
  }

  lines.push(`}`);
  lines.push('```\n');

  // Registration snippet
  lines.push('## Registration\n```java');
  if (loader === 'forge') {
    lines.push(`// In ModBlocks.java`);
    lines.push(`public static final DeferredRegister<Block> BLOCKS = DeferredRegister.create(ForgeRegistries.BLOCKS, "${modId}");`);
    lines.push(`public static final RegistryObject<Block> ${toSnakeCase(name).toUpperCase()} = BLOCKS.register("${toSnakeCase(name)}", ${name}::new);`);
  } else {
    lines.push(`// In ModBlocks.java`);
    lines.push(`public static final DeferredRegister.Blocks BLOCKS = DeferredRegister.createBlocks("${modId}");`);
    lines.push(`public static final DeferredBlock<Block> ${toSnakeCase(name).toUpperCase()} = BLOCKS.registerBlock("${toSnakeCase(name)}", ${name}::new);`);
  }
  lines.push('```');

  return lines.join('\n');
}

// ─── Item ───

export function generateItem(opts: {
  name: string; modId: string; packageName: string; loader: 'forge' | 'neoforge';
  isFood: boolean; maxStackSize: number;
}): string {
  const { name, modId, packageName, loader, isFood, maxStackSize } = opts;
  const lines: string[] = [];

  lines.push(`# Generated Item: ${name}\n`);

  lines.push(`## ${name}.java\n\`\`\`java`);
  lines.push(`package ${packageName}.item;\n`);
  lines.push(`import net.minecraft.world.item.Item;`);
  if (isFood) {
    lines.push(`import net.minecraft.world.food.FoodProperties;`);
  }
  lines.push('');
  lines.push(`public class ${name} extends Item {`);
  lines.push(`    public ${name}() {`);

  if (isFood) {
    lines.push(`        super(new Item.Properties()`);
    lines.push(`            .stacksTo(${maxStackSize})`);
    lines.push(`            .food(new FoodProperties.Builder()`);
    lines.push(`                .nutrition(4)`);
    lines.push(`                .saturationModifier(0.3f)`);
    lines.push(`                .build()));`);
  } else {
    lines.push(`        super(new Item.Properties().stacksTo(${maxStackSize}));`);
  }

  lines.push(`    }`);
  lines.push(`}`);
  lines.push('```\n');

  lines.push('## Registration\n```java');
  if (loader === 'forge') {
    lines.push(`public static final RegistryObject<Item> ${toSnakeCase(name).toUpperCase()} = ITEMS.register("${toSnakeCase(name)}", ${name}::new);`);
  } else {
    lines.push(`public static final DeferredItem<Item> ${toSnakeCase(name).toUpperCase()} = ITEMS.registerItem("${toSnakeCase(name)}", ${name}::new);`);
  }
  lines.push('```');

  return lines.join('\n');
}

// ─── Entity ───

export function generateEntity(opts: {
  name: string; modId: string; packageName: string; loader: 'forge' | 'neoforge';
  type: 'living' | 'projectile' | 'misc';
}): string {
  const { name, modId, packageName, loader, type } = opts;
  const lines: string[] = [];
  const baseClass = type === 'living' ? 'Mob' : type === 'projectile' ? 'ThrowableProjectile' : 'Entity';

  lines.push(`# Generated Entity: ${name} (${type})\n`);

  lines.push(`## ${name}.java\n\`\`\`java`);
  lines.push(`package ${packageName}.entity;\n`);
  lines.push(`import net.minecraft.world.entity.${type === 'living' ? 'Mob' : type === 'projectile' ? 'projectile.ThrowableProjectile' : 'Entity'};`);
  lines.push(`import net.minecraft.world.entity.EntityType;`);
  lines.push(`import net.minecraft.world.level.Level;`);

  if (type === 'living') {
    lines.push(`import net.minecraft.world.entity.ai.attributes.AttributeSupplier;`);
    lines.push(`import net.minecraft.world.entity.ai.attributes.Attributes;`);
  }

  lines.push('');
  lines.push(`public class ${name} extends ${baseClass} {`);
  lines.push(`    public ${name}(EntityType<? extends ${baseClass}> type, Level level) {`);
  lines.push(`        super(type, level);`);
  lines.push(`    }`);

  if (type === 'living') {
    lines.push('');
    lines.push(`    public static AttributeSupplier.Builder createAttributes() {`);
    lines.push(`        return Mob.createMobAttributes()`);
    lines.push(`            .add(Attributes.MAX_HEALTH, 20.0)`);
    lines.push(`            .add(Attributes.MOVEMENT_SPEED, 0.25)`);
    lines.push(`            .add(Attributes.ATTACK_DAMAGE, 3.0);`);
    lines.push(`    }`);
  }

  if (type === 'misc') {
    lines.push('');
    lines.push(`    @Override`);
    lines.push(`    protected void defineSynchedData(SynchedEntityData.Builder builder) {`);
    lines.push(`        // Define synched data here`);
    lines.push(`    }`);
    lines.push('');
    lines.push(`    @Override`);
    lines.push(`    protected void readAdditionalSaveData(CompoundTag tag) { }`);
    lines.push('');
    lines.push(`    @Override`);
    lines.push(`    protected void addAdditionalSaveData(CompoundTag tag) { }`);
  }

  lines.push(`}`);
  lines.push('```\n');

  lines.push('## Registration\n```java');
  if (loader === 'forge') {
    lines.push(`public static final RegistryObject<EntityType<${name}>> ${toSnakeCase(name).toUpperCase()} =`);
    lines.push(`    ENTITIES.register("${toSnakeCase(name)}", () ->`);
    lines.push(`        EntityType.Builder.of(${name}::new, MobCategory.CREATURE)`);
    lines.push(`            .sized(0.6f, 1.8f)`);
    lines.push(`            .build("${modId}:${toSnakeCase(name)}"));`);
  } else {
    lines.push(`public static final DeferredHolder<EntityType<?>, EntityType<${name}>> ${toSnakeCase(name).toUpperCase()} =`);
    lines.push(`    ENTITIES.register("${toSnakeCase(name)}", () ->`);
    lines.push(`        EntityType.Builder.of(${name}::new, MobCategory.CREATURE)`);
    lines.push(`            .sized(0.6f, 1.8f)`);
    lines.push(`            .build("${modId}:${toSnakeCase(name)}"));`);
  }
  lines.push('```');

  return lines.join('\n');
}

// ─── Event Handler ───

export function generateEventHandler(opts: {
  eventClass: string; modId: string; packageName: string; loader: 'forge' | 'neoforge'; bus: string;
}): string {
  const { eventClass, modId, packageName, loader, bus } = opts;
  const eventSimple = eventClass.split('.').pop()!;
  const handlerName = eventSimple.replace('Event', '') + 'Handler';
  const lines: string[] = [];

  lines.push(`# Generated Event Handler: ${handlerName}\n`);
  lines.push('```java');
  lines.push(`package ${packageName}.event;\n`);
  lines.push(`import ${eventClass};`);

  if (loader === 'forge') {
    lines.push(`import net.minecraftforge.eventbus.api.SubscribeEvent;`);
    lines.push(`import net.minecraftforge.fml.common.Mod;`);
    lines.push('');
    if (bus === 'MOD') {
      lines.push(`@Mod.EventBusSubscriber(modid = "${modId}", bus = Mod.EventBusSubscriber.Bus.MOD)`);
    } else {
      lines.push(`@Mod.EventBusSubscriber(modid = "${modId}")`);
    }
  } else {
    lines.push(`import net.neoforged.bus.api.SubscribeEvent;`);
    lines.push(`import net.neoforged.fml.common.EventBusSubscriber;`);
    lines.push('');
    if (bus === 'MOD') {
      lines.push(`@EventBusSubscriber(modid = "${modId}", bus = EventBusSubscriber.Bus.MOD)`);
    } else {
      lines.push(`@EventBusSubscriber(modid = "${modId}")`);
    }
  }

  lines.push(`public class ${handlerName} {`);
  lines.push(`    @SubscribeEvent`);
  lines.push(`    public static void on${eventSimple.replace('Event', '')}(${eventSimple} event) {`);
  lines.push(`        // TODO: Handle ${eventSimple}`);
  lines.push(`    }`);
  lines.push(`}`);
  lines.push('```');

  return lines.join('\n');
}

// ─── Network Packet ───

export function generateNetworkPacket(opts: {
  name: string; modId: string; packageName: string; loader: 'forge' | 'neoforge';
  direction: string; fields: { name: string; type: string }[];
}): string {
  const { name, modId, packageName, loader, direction, fields } = opts;
  const lines: string[] = [];

  lines.push(`# Generated Network Packet: ${name}\n`);

  if (loader === 'forge') {
    lines.push('```java');
    lines.push(`package ${packageName}.network;\n`);
    lines.push(`import net.minecraft.network.FriendlyByteBuf;`);
    lines.push(`import net.minecraftforge.network.NetworkEvent;`);
    lines.push(`import java.util.function.Supplier;\n`);
    lines.push(`public class ${name} {`);

    for (const f of fields) {
      lines.push(`    private final ${f.type} ${f.name};`);
    }

    lines.push('');
    lines.push(`    public ${name}(${fields.map(f => `${f.type} ${f.name}`).join(', ')}) {`);
    for (const f of fields) {
      lines.push(`        this.${f.name} = ${f.name};`);
    }
    lines.push(`    }\n`);

    lines.push(`    public static void encode(${name} msg, FriendlyByteBuf buf) {`);
    for (const f of fields) {
      lines.push(`        buf.write${getWriteMethod(f.type)}(msg.${f.name});`);
    }
    lines.push(`    }\n`);

    lines.push(`    public static ${name} decode(FriendlyByteBuf buf) {`);
    lines.push(`        return new ${name}(${fields.map(f => `buf.read${getWriteMethod(f.type)}()`).join(', ')});`);
    lines.push(`    }\n`);

    lines.push(`    public static void handle(${name} msg, Supplier<NetworkEvent.Context> ctx) {`);
    lines.push(`        ctx.get().enqueueWork(() -> {`);
    lines.push(`            // TODO: Handle on ${direction === 'serverbound' ? 'server' : 'client'}`);
    lines.push(`        });`);
    lines.push(`        ctx.get().setPacketHandled(true);`);
    lines.push(`    }`);
    lines.push(`}`);
    lines.push('```');
  } else {
    lines.push('```java');
    lines.push(`package ${packageName}.network;\n`);
    lines.push(`import net.minecraft.network.FriendlyByteBuf;`);
    lines.push(`import net.minecraft.network.codec.ByteBufCodecs;`);
    lines.push(`import net.minecraft.network.codec.StreamCodec;`);
    lines.push(`import net.minecraft.network.protocol.common.custom.CustomPacketPayload;`);
    lines.push(`import net.minecraft.resources.ResourceLocation;`);
    lines.push(`import net.neoforged.neoforge.network.handling.IPayloadContext;\n`);

    const paramList = fields.map(f => `${f.type} ${f.name}`).join(', ');
    lines.push(`public record ${name}(${paramList}) implements CustomPacketPayload {`);
    lines.push(`    public static final Type<${name}> TYPE = new Type<>(ResourceLocation.fromNamespaceAndPath("${modId}", "${toSnakeCase(name)}"));`);
    lines.push('');
    lines.push(`    public static final StreamCodec<FriendlyByteBuf, ${name}> STREAM_CODEC =`);
    if (fields.length === 1) {
      lines.push(`        StreamCodec.composite(`);
      lines.push(`            ${getStreamCodec(fields[0].type)}, ${name}::${fields[0].name},`);
      lines.push(`            ${name}::new`);
      lines.push(`        );`);
    } else {
      lines.push(`        StreamCodec.composite(`);
      for (let i = 0; i < fields.length; i++) {
        const comma = i < fields.length - 1 ? ',' : ',';
        lines.push(`            ${getStreamCodec(fields[i].type)}, ${name}::${fields[i].name}${comma}`);
      }
      lines.push(`            ${name}::new`);
      lines.push(`        );`);
    }

    lines.push('');
    lines.push(`    @Override`);
    lines.push(`    public Type<? extends CustomPacketPayload> type() {`);
    lines.push(`        return TYPE;`);
    lines.push(`    }\n`);

    lines.push(`    public static void handle(${name} msg, IPayloadContext ctx) {`);
    lines.push(`        ctx.enqueueWork(() -> {`);
    lines.push(`            // TODO: Handle on ${direction === 'serverbound' ? 'server' : 'client'}`);
    lines.push(`        });`);
    lines.push(`    }`);
    lines.push(`}`);
    lines.push('```');
  }

  return lines.join('\n');
}

// ─── Data Provider ───

export function generateDataProvider(opts: {
  type: string; modId: string; packageName: string; loader: 'forge' | 'neoforge';
}): string {
  const { type, modId, packageName, loader } = opts;
  const lines: string[] = [];
  const className = `Mod${toPascalCase(type)}Provider`;

  lines.push(`# Generated DataGen Provider: ${className}\n`);
  lines.push('```java');
  lines.push(`package ${packageName}.datagen;\n`);

  switch (type) {
    case 'recipe':
      lines.push(`import net.minecraft.core.HolderLookup;`);
      lines.push(`import net.minecraft.data.PackOutput;`);
      lines.push(`import net.minecraft.data.recipes.*;`);
      lines.push(`import java.util.concurrent.CompletableFuture;\n`);
      lines.push(`public class ${className} extends RecipeProvider {`);
      lines.push(`    public ${className}(PackOutput output, CompletableFuture<HolderLookup.Provider> registries) {`);
      lines.push(`        super(output, registries);`);
      lines.push(`    }\n`);
      lines.push(`    @Override`);
      lines.push(`    protected void buildRecipes(RecipeOutput output) {`);
      lines.push(`        // ShapedRecipeBuilder.shaped(RecipeCategory.MISC, ModItems.MY_ITEM.get())`);
      lines.push(`        //     .pattern("ABA")`);
      lines.push(`        //     .pattern(" C ")`);
      lines.push(`        //     .define('A', Items.IRON_INGOT)`);
      lines.push(`        //     .define('B', Items.DIAMOND)`);
      lines.push(`        //     .define('C', Items.STICK)`);
      lines.push(`        //     .unlockedBy("has_diamond", has(Items.DIAMOND))`);
      lines.push(`        //     .save(output);`);
      lines.push(`    }`);
      lines.push(`}`);
      break;

    case 'loot':
      lines.push(`import net.minecraft.core.HolderLookup;`);
      lines.push(`import net.minecraft.data.PackOutput;`);
      lines.push(`import net.minecraft.data.loot.LootTableProvider;`);
      lines.push(`import net.minecraft.data.loot.BlockLootSubProvider;`);
      lines.push(`import net.minecraft.world.flag.FeatureFlags;`);
      lines.push(`import net.minecraft.world.level.block.Block;`);
      lines.push(`import java.util.*;`);
      lines.push(`import java.util.concurrent.CompletableFuture;\n`);
      lines.push(`public class ${className} extends LootTableProvider {`);
      lines.push(`    public ${className}(PackOutput output, CompletableFuture<HolderLookup.Provider> registries) {`);
      lines.push(`        super(output, Set.of(), List.of(`);
      lines.push(`            new SubProviderEntry(ModBlockLoot::new, LootContextParamSets.BLOCK)`);
      lines.push(`        ), registries);`);
      lines.push(`    }\n`);
      lines.push(`    private static class ModBlockLoot extends BlockLootSubProvider {`);
      lines.push(`        protected ModBlockLoot(HolderLookup.Provider registries) {`);
      lines.push(`            super(Set.of(), FeatureFlags.REGISTRY.allFlags(), registries);`);
      lines.push(`        }\n`);
      lines.push(`        @Override`);
      lines.push(`        protected void generate() {`);
      lines.push(`            // dropSelf(ModBlocks.MY_BLOCK.get());`);
      lines.push(`        }\n`);
      lines.push(`        @Override`);
      lines.push(`        protected Iterable<Block> getKnownBlocks() {`);
      lines.push(`            return List.of(); // return ModBlocks.BLOCKS.getEntries().stream()...`);
      lines.push(`        }`);
      lines.push(`    }`);
      lines.push(`}`);
      break;

    case 'tag':
      lines.push(`import net.minecraft.core.HolderLookup;`);
      lines.push(`import net.minecraft.data.PackOutput;`);
      lines.push(`import net.minecraft.data.tags.ItemTagsProvider;`);
      lines.push(`import net.minecraft.data.tags.BlockTagsProvider;`);
      lines.push(`import net.minecraft.tags.BlockTags;`);
      lines.push(`import java.util.concurrent.CompletableFuture;\n`);
      if (loader === 'forge') {
        lines.push(`import net.minecraftforge.common.data.ExistingFileHelper;\n`);
      }
      lines.push(`public class ${className} extends BlockTagsProvider {`);
      if (loader === 'forge') {
        lines.push(`    public ${className}(PackOutput output, CompletableFuture<HolderLookup.Provider> registries, ExistingFileHelper existingFileHelper) {`);
        lines.push(`        super(output, registries, "${modId}", existingFileHelper);`);
      } else {
        lines.push(`    public ${className}(PackOutput output, CompletableFuture<HolderLookup.Provider> registries) {`);
        lines.push(`        super(output, registries, "${modId}", null);`);
      }
      lines.push(`    }\n`);
      lines.push(`    @Override`);
      lines.push(`    protected void addTags(HolderLookup.Provider provider) {`);
      lines.push(`        // tag(BlockTags.MINEABLE_WITH_PICKAXE).add(ModBlocks.MY_BLOCK.get());`);
      lines.push(`        // tag(BlockTags.NEEDS_IRON_TOOL).add(ModBlocks.MY_BLOCK.get());`);
      lines.push(`    }`);
      lines.push(`}`);
      break;

    case 'model':
      lines.push(`import net.minecraft.data.PackOutput;`);
      lines.push(`import net.minecraft.resources.ResourceLocation;`);
      if (loader === 'forge') {
        lines.push(`import net.minecraftforge.client.model.generators.BlockModelProvider;`);
        lines.push(`import net.minecraftforge.common.data.ExistingFileHelper;\n`);
        lines.push(`public class ${className} extends BlockModelProvider {`);
        lines.push(`    public ${className}(PackOutput output, ExistingFileHelper existingFileHelper) {`);
        lines.push(`        super(output, "${modId}", existingFileHelper);`);
      } else {
        lines.push(`import net.neoforged.neoforge.client.model.generators.BlockModelProvider;`);
        lines.push(`import net.neoforged.neoforge.common.data.ExistingFileHelper;\n`);
        lines.push(`public class ${className} extends BlockModelProvider {`);
        lines.push(`    public ${className}(PackOutput output, ExistingFileHelper existingFileHelper) {`);
        lines.push(`        super(output, "${modId}", existingFileHelper);`);
      }
      lines.push(`    }\n`);
      lines.push(`    @Override`);
      lines.push(`    protected void registerModels() {`);
      lines.push(`        // cubeAll("my_block", modLoc("block/my_block"));`);
      lines.push(`    }`);
      lines.push(`}`);
      break;

    case 'language':
      lines.push(`import net.minecraft.data.PackOutput;\n`);
      if (loader === 'forge') {
        lines.push(`import net.minecraftforge.common.data.LanguageProvider;\n`);
      } else {
        lines.push(`import net.neoforged.neoforge.common.data.LanguageProvider;\n`);
      }
      lines.push(`public class ${className} extends LanguageProvider {`);
      lines.push(`    public ${className}(PackOutput output) {`);
      lines.push(`        super(output, "${modId}", "en_us");`);
      lines.push(`    }\n`);
      lines.push(`    @Override`);
      lines.push(`    protected void addTranslations() {`);
      lines.push(`        // add(ModBlocks.MY_BLOCK.get(), "My Block");`);
      lines.push(`        // add(ModItems.MY_ITEM.get(), "My Item");`);
      lines.push(`    }`);
      lines.push(`}`);
      break;
  }

  lines.push('```');
  return lines.join('\n');
}

// ─── Utilities ───

function toPascalCase(str: string): string {
  return str.split(/[-_]/).map(s => s.charAt(0).toUpperCase() + s.slice(1)).join('');
}

function toSnakeCase(str: string): string {
  return str.replace(/([a-z])([A-Z])/g, '$1_$2').toLowerCase();
}

function getWriteMethod(javaType: string): string {
  switch (javaType) {
    case 'int': return 'Int';
    case 'long': return 'Long';
    case 'float': return 'Float';
    case 'double': return 'Double';
    case 'boolean': return 'Boolean';
    case 'String': return 'Utf';
    case 'BlockPos': return 'BlockPos';
    case 'UUID': return 'UUID';
    default: return 'Int';
  }
}

function getStreamCodec(javaType: string): string {
  switch (javaType) {
    case 'int': return 'ByteBufCodecs.INT';
    case 'long': return 'ByteBufCodecs.VAR_LONG';
    case 'float': return 'ByteBufCodecs.FLOAT';
    case 'double': return 'ByteBufCodecs.DOUBLE';
    case 'boolean': return 'ByteBufCodecs.BOOL';
    case 'String': return 'ByteBufCodecs.STRING_UTF8';
    default: return 'ByteBufCodecs.INT';
  }
}
