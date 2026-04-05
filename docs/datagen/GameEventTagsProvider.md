# GameEventTagsProvider

**Package:** `net.minecraft.data.tags`
**Bus:** ❓ Unknown
**Cancelable:** ❌ No
**Extends:** `TagsProvider<GameEvent>`

## Usage Example

### Forge
```java
@Mod.EventBusSubscriber(modid = "yourmod")
public class GameTagsProviderHandler {
    @SubscribeEvent
    public static void onGameTagsProvider(GameEventTagsProvider event) {
        // Handle event
    }
}
```

### NeoForge
```java
@EventBusSubscriber(modid = "yourmod")
public class GameTagsProviderHandler {
    @SubscribeEvent
    public static void onGameTagsProvider(GameEventTagsProvider event) {
        // Handle event
    }
}
```