<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { HTMLButtonAttributes } from 'svelte/elements';

  interface Props extends Omit<HTMLButtonAttributes, 'type' | 'aria-pressed'> {
    selected?: boolean;
    children: Snippet;
  }

  let { selected = $bindable(false), children, onclick, ...attributes }: Props = $props();
</script>

<button {...attributes} type="button" aria-pressed={selected}
  onclick={event => {
    onclick?.(event);
    if (!event.defaultPrevented) selected = !selected;
  }}>
  <span aria-hidden="true">✓</span>
  {@render children()}
</button>

<style>
  button {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    box-sizing: border-box;
    min-height: 44px;
    max-width: 100%;
    padding: 8px 14px;
    border: 1px solid var(--md-sys-color-outline);
    border-radius: var(--md-sys-shape-corner-small);
    background: transparent;
    color: var(--md-sys-color-on-surface);
    font: 500 14px/20px var(--cd-font-family);
    letter-spacing: 0.1px;
    overflow-wrap: anywhere;
    cursor: pointer;
    --layer: 0;
    box-shadow: inset 0 0 0 100vmax
      color-mix(in srgb, currentColor calc(var(--layer) * 100%), transparent);
  }

  button[aria-pressed="false"] span { visibility: hidden; }
  button[aria-pressed="true"] {
    background: var(--md-sys-color-tertiary-container);
    color: var(--md-sys-color-on-tertiary-container);
    border-color: currentColor;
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
