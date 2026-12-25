<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { HTMLButtonAttributes } from 'svelte/elements';

  interface Props extends HTMLButtonAttributes {
    variant?: 'primary' | 'secondary' | 'neutral';
    children: Snippet;
  }

  let { variant = 'secondary', type = 'button', children, ...attributes }: Props = $props();
</script>

<button {...attributes} {type} data-variant={variant}>
  {@render children()}
</button>

<style>
  button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    box-sizing: border-box;
    min-height: 44px;
    max-width: 100%;
    padding: 10px 18px;
    border-radius: var(--md-sys-shape-corner-full);
    border: 1px solid transparent;
    background: var(--md-sys-color-primary);
    color: var(--md-sys-color-on-primary);
    font: 500 14px/20px var(--cd-font-family);
    letter-spacing: 0.1px;
    overflow-wrap: anywhere;
    cursor: pointer;
    --layer: 0;
    box-shadow: inset 0 0 0 var(--layer-width, 100vmax)
      color-mix(in srgb, currentColor calc(var(--layer) * 100%), transparent);
  }

  button[data-variant="neutral"] {
    background: transparent;
    color: var(--md-sys-color-primary);
    border-color: var(--md-sys-color-outline);
  }

  button[data-variant="neutral"][data-theme-toggle] {
    width: 44px;
    height: 44px;
    padding: 0;
    border: 0;
  }

  button[data-variant="primary"] {
    /* A full dark layer behind the label would reduce light-theme contrast below AA. */
    --layer-width: var(--cd-focus-ring-width);
    background: var(--md-sys-color-tertiary);
    color: var(--md-sys-color-on-tertiary);
  }

  button:enabled:hover { --layer: var(--cd-state-hover); }
  button:enabled:focus-visible {
    --layer: var(--cd-state-focus);
    outline: var(--cd-focus-ring-width) solid var(--cd-focus-ring-color);
    outline-offset: var(--cd-focus-ring-offset);
  }
  button:enabled:active { --layer: var(--cd-state-pressed); }
  button:disabled { opacity: 0.5; cursor: not-allowed; }

  @media (forced-colors: active) {
    button:disabled { opacity: 1; }
  }
</style>
