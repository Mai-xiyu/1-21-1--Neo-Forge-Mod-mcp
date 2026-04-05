# DynamicFluidContainerModel

**Package:** `net.neoforged.neoforge.client.model`
**Type:** class
**Implements:** `IUnbakedGeometry<DynamicFluidContainerModel>`
**Side:** 🖥️ Client
**Loader:** 🔧 NeoForge

## Description

A dynamic fluid container model, capable of re-texturing itself at runtime to match the contained fluid.



Composed of a base layer, a fluid layer (applied with a mask) and a cover layer (optionally applied with a mask).
The entire model may optionally be flipped if the fluid is gaseous, and the fluid layer may glow if light-emitting.



Fluid tinting requires registering a separate `ItemColor`. An implementation is provided in `Colors`.
@see Colors

## Methods

### DynamicFluidContainerModel

```java
private DynamicFluidContainerModel(Fluid fluid, boolean flipGas, boolean coverIsMask, boolean applyFluidLuminosity)
```

**Parameters:**

- `fluid` (`Fluid`)
- `flipGas` (`boolean`)
- `coverIsMask` (`boolean`)
- `applyFluidLuminosity` (`boolean`)

**Returns:** `private`

### getLayerRenderTypes

```java
public static RenderTypeGroup getLayerRenderTypes(boolean unlit)
```

**Parameters:**

- `unlit` (`boolean`)

**Returns:** `public static RenderTypeGroup`

### withFluid

```java
public DynamicFluidContainerModel withFluid(Fluid newFluid)
```

**Parameters:**

- `newFluid` (`Fluid`)

**Returns:** `DynamicFluidContainerModel`

### DynamicFluidContainerModel

```java
return new DynamicFluidContainerModel()
```

**Returns:** `return new`

### bake

```java
public BakedModel bake(IGeometryBakingContext context, ModelBaker baker, Function<Material, TextureAtlasSprite> spriteGetter, ModelState modelState, ItemOverrides overrides)
```

**Parameters:**

- `context` (`IGeometryBakingContext`)
- `baker` (`ModelBaker`)
- `spriteGetter` (`Function<Material, TextureAtlasSprite>`)
- `modelState` (`ModelState`)
- `overrides` (`ItemOverrides`)

**Returns:** `BakedModel`

### Loader

```java
private Loader()
```

**Returns:** `private`

### read

```java
public DynamicFluidContainerModel read(JsonObject jsonObject, JsonDeserializationContext deserializationContext)
```

**Parameters:**

- `jsonObject` (`JsonObject`)
- `deserializationContext` (`JsonDeserializationContext`)

**Returns:** `DynamicFluidContainerModel`

### RuntimeException

```java
throw new RuntimeException("Bucket model requires 'fluid' value.")
```

**Parameters:**

- `value."` (`"Bucket model requires 'fluid'`)

**Returns:** `throw new`

### DynamicFluidContainerModel

```java
create new model with correct liquid
            return new DynamicFluidContainerModel()
```

**Returns:** `create new model with correct liquid
            return new`

### ContainedFluidOverrideHandler

```java
private ContainedFluidOverrideHandler(ItemOverrides nested, ModelBaker baker, IGeometryBakingContext owner, DynamicFluidContainerModel parent)
```

**Parameters:**

- `nested` (`ItemOverrides`)
- `baker` (`ModelBaker`)
- `owner` (`IGeometryBakingContext`)
- `parent` (`DynamicFluidContainerModel`)

**Returns:** `private`

### resolve

```java
public BakedModel resolve(BakedModel originalModel, ItemStack stack, ClientLevel level, LivingEntity entity, int seed)
```

**Parameters:**

- `originalModel` (`BakedModel`)
- `stack` (`ItemStack`)
- `level` (`ClientLevel`)
- `entity` (`LivingEntity`)
- `seed` (`int`)

**Returns:** `BakedModel`

### getColor

```java
public int getColor(ItemStack stack, int tintIndex)
```

**Parameters:**

- `stack` (`ItemStack`)
- `tintIndex` (`int`)

**Returns:** `int`

## Inner Classes

| Name | Type | Description |
|------|------|-------------|
| `Loader` | class |  |
| `Colors` | class |  |
