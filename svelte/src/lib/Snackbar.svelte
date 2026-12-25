<script lang="ts">
  import { tick } from 'svelte';

  interface Props {
    /** Clear the message to dismiss without unmounting the live region. */
    message: string;
    action?: { label: string; onclick: () => void };
  }

  let { message, action }: Props = $props();
  let previous: EventTarget | null;

  async function activate(event: MouseEvent) {
    const button = event.currentTarget;
    action?.onclick();
    await tick();
    // Only recover lost focus. An action can deliberately focus another control.
    if (button instanceof HTMLElement && !button.isConnected &&
        document.activeElement === document.body && previous instanceof HTMLElement) {
      previous.focus();
    }
  }
</script>

<div class={{ visible: message }}>
  <span role="status">{message}</span>
  {#if message && action}
    <button type="button" onfocus={event => previous = event.relatedTarget} onclick={activate}>
      {action.label}
    </button>
  {/if}
</div>

<style>
  div:not(.visible) { position: absolute; }
  .visible {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    column-gap: 16px;
    width: fit-content;
    max-width: 100%;
    box-sizing: border-box;
    padding: 4px 12px 4px 16px;
    border-radius: var(--md-sys-shape-corner-small);
    background: var(--md-sys-color-inverse-surface);
    color: var(--md-sys-color-inverse-on-surface);
    font: 400 14px/20px var(--cd-font-family);
    letter-spacing: 0.25px;
    overflow-wrap: anywhere;
  }

  .visible span { padding-block: 10px; }

  button {
    margin-inline-start: auto;
    min-height: 44px;
    padding: 8px;
    border: 0;
    border-radius: var(--md-sys-shape-corner-small);
    background: transparent;
    color: inherit;
    font: 500 14px/20px var(--cd-font-family);
    letter-spacing: 0.1px;
    overflow-wrap: anywhere;
    text-decoration: underline 2px var(--md-sys-color-inverse-primary);
    text-underline-offset: 0.2em;
    cursor: pointer;
    --layer: 0;
    box-shadow: inset 0 0 0 100vmax
      color-mix(in srgb, currentColor calc(var(--layer) * 100%), transparent);
  }

  button:hover { --layer: var(--cd-state-hover); }
  button:focus-visible {
    --layer: var(--cd-state-focus);
    outline: var(--cd-focus-ring-width) solid currentColor;
    outline-offset: var(--cd-focus-ring-offset);
  }
  button:active { --layer: var(--cd-state-pressed); }
</style>
