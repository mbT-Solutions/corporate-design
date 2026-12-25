<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { HTMLButtonAttributes } from 'svelte/elements';
  import Button from './Button.svelte';
  import Tooltip from './Tooltip.svelte';
  import { theme, type Theme } from './theme.js';

  interface Props extends Omit<HTMLButtonAttributes, 'type' | 'children'> {
    store?: typeof theme;
    icon?: Snippet<[Theme]>;
  }

  let { store = theme, icon, onclick, ...attributes }: Props = $props();
  const next = $derived($store === 'light' ? 'dark' : 'light');
  const label = $derived(next === 'dark' ? 'Dark mode' : 'Light mode');
</script>

<Tooltip text={label}>
  {#snippet trigger(id)}
    <Button {...attributes} type="button" variant="neutral" data-theme-toggle aria-label={label}
      aria-describedby={[attributes['aria-describedby'], id].filter(Boolean).join(' ')}
      onclick={(event) => {
        onclick?.(event);
        if (!event.defaultPrevented) store.set(next);
      }}>
      {#if icon}
        {@render icon(next)}
      {:else}
        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          {#if next === 'dark'}
            <path d="M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z" />
          {:else}
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
          {/if}
        </svg>
      {/if}
    </Button>
  {/snippet}
</Tooltip>
