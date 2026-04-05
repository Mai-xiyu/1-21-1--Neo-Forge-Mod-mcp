# NeoForgeAdvancementProvider

**Package:** `net.neoforged.neoforge.common.data.internal`
**Type:** class
**Extends:** `AdvancementProvider`
**Loader:** 🔧 NeoForge

## Methods

### NeoForgeAdvancementProvider

```java
public NeoForgeAdvancementProvider(PackOutput output, CompletableFuture<HolderLookup.Provider> registries, ExistingFileHelper existingFileHelper)
```

**Parameters:**

- `output` (`PackOutput`)
- `registries` (`CompletableFuture<HolderLookup.Provider>`)
- `existingFileHelper` (`ExistingFileHelper`)

**Returns:** `public`

### getVanillaAdvancementProviders

```java
private static List<AdvancementGenerator> getVanillaAdvancementProviders(PackOutput output, CompletableFuture<HolderLookup.Provider> registries)
```

**Parameters:**

- `output` (`PackOutput`)
- `registries` (`CompletableFuture<HolderLookup.Provider>`)

**Returns:** `private static List<AdvancementGenerator>`

### replaceMatchToolCriteria

```java
private static BiFunction<Criterion<?>, HolderLookup.Provider, Criterion<?>> replaceMatchToolCriteria(ItemAbility itemAbility, ItemLike[]... targetItem)
```

**Parameters:**

- `itemAbility` (`ItemAbility`)
- `targetItem` (`ItemLike[]...`)

**Returns:** `private static BiFunction<Criterion<?>, HolderLookup.Provider, Criterion<?>>`

### replaceInteractCriteria

```java
private static BiFunction<Criterion<?>, HolderLookup.Provider, Criterion<?>> replaceInteractCriteria(ItemPredicate replacement, ItemLike[]... targetItem)
```

**Parameters:**

- `replacement` (`ItemPredicate`)
- `targetItem` (`ItemLike[]...`)

**Returns:** `private static BiFunction<Criterion<?>, HolderLookup.Provider, Criterion<?>>`

### predicateMatches

```java
private static boolean predicateMatches(ItemPredicate predicate, ItemLike[]... targets)
```

**Parameters:**

- `predicate` (`ItemPredicate`)
- `targets` (`ItemLike[]...`)

**Returns:** `private static boolean`

### replaceWearingPredicate

```java
private static BiFunction<Criterion<?>, HolderLookup.Provider, Criterion<?>> replaceWearingPredicate(EntitySubPredicate subPredicate, Predicate<EntityEquipmentPredicate> shouldReplace)
```

**Parameters:**

- `subPredicate` (`EntitySubPredicate`)
- `shouldReplace` (`Predicate<EntityEquipmentPredicate>`)

**Returns:** `private static BiFunction<Criterion<?>, HolderLookup.Provider, Criterion<?>>`

### replacePlayerPredicate

```java
return replacePlayerPredicate(condition -> { boolean invert = false; if (condition instanceof InvertedLootItemCondition inverted)
```

**Parameters:**

- `inverted` (`condition -> { boolean invert = false; if (condition instanceof InvertedLootItemCondition`)

**Returns:** `return`

### IllegalStateException

```java
throw new IllegalStateException("Attempting to replace an entity predicate that already has a sub predicate")
```

**Parameters:**

- `predicate"` (`"Attempting to replace an entity predicate that already has a sub`)

**Returns:** `throw new`

### replacePlayerPredicate

```java
private static BiFunction<Criterion<?>, HolderLookup.Provider, Criterion<?>> replacePlayerPredicate(UnaryOperator<LootItemCondition> replacer, Predicate<LootItemCondition> shouldSkipReplacement)
```

**Parameters:**

- `replacer` (`UnaryOperator<LootItemCondition>`)
- `shouldSkipReplacement` (`Predicate<LootItemCondition>`)

**Returns:** `private static BiFunction<Criterion<?>, HolderLookup.Provider, Criterion<?>>`

### replacePlayerPredicate

```java
<T extends SimpleCriterionTrigger.SimpleInstance> private static <T extends SimpleCriterionTrigger.SimpleInstance> Criterion<T> replacePlayerPredicate(Criterion<T> old, ContextAwarePredicate newPlayer, HolderLookup.Provider registries)
```

**Parameters:**

- `old` (`Criterion<T>`)
- `newPlayer` (`ContextAwarePredicate`)
- `registries` (`HolderLookup.Provider`)

**Returns:** `private static <T extends SimpleCriterionTrigger.SimpleInstance> Criterion<T>`

### getPrivateValue

```java
<T, C> private static <T, C> T getPrivateValue(Class<C> clazz, C inst, String name)
```

**Parameters:**

- `clazz` (`Class<C>`)
- `inst` (`C`)
- `name` (`String`)

**Returns:** `private static <T, C> T`

### generate

```java
public void generate(HolderLookup.Provider registries, Consumer<AdvancementHolder> saver, ExistingFileHelper existingFileHelper)
```

**Parameters:**

- `registries` (`HolderLookup.Provider`)
- `saver` (`Consumer<AdvancementHolder>`)
- `existingFileHelper` (`ExistingFileHelper`)
