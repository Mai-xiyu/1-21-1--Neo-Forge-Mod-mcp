# RegisterMenuScreensEvent

**Package:** `net.neoforged.neoforge.client.event`
**Bus:** ❓ Unknown
**Cancelable:** ❌ No
**Extends:** `Event`
**Loader:** 🔧 NeoForge

## Usage Example

### NeoForge
```java
@EventBusSubscriber(modid = "yourmod")
public class RegisterMenuScreensHandler {
    @SubscribeEvent
    public static void onRegisterMenuScreens(RegisterMenuScreensEvent event) {
        // Handle event
    }
}
```