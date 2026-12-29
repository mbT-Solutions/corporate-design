# mbT Corporate Design

> &#x26A0;&#xFE0F; This project contains significant AI-generated code, which is not yet
> battle-tested. Use at your own risk.

Take a look at the [showcase] to get an impression.

## Svelte 5 components

```bash
npm install @mbtdi/corporate-design-svelte
```

Requires Svelte `^5.46.4`. In your root SvelteKit layout (`src/routes/+layout.svelte`),
import the tokens once and initialize the theme on the client:

```svelte
<script lang="ts">
  import { onMount, type Snippet } from 'svelte';
  import '@mbtdi/corporate-design-svelte/tokens.css';
  import { initTheme, ThemeToggle } from '@mbtdi/corporate-design-svelte';

  let { children }: { children: Snippet } = $props();
  onMount(() => { initTheme(); });
</script>

<ThemeToggle />
{@render children()}
```

## Android (Jetpack Compose Material 3)

Requires Material 3 `1.4.0` or later. Copy all `.kt` files from [android/](android/) into
your app module and update their `package` declarations to match your app.

Wrap your content in a Material 3 `Surface` inside `CdTheme`:

```kotlin
CdTheme {
    Surface(modifier = Modifier.fillMaxSize()) {
        AppNavHost() // your content
    }
}
```

[showcase]: https://design.mbtdi.com/
