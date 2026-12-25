<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements';

  interface Props extends Omit<HTMLInputAttributes, 'children' | 'type' | 'role' | 'checked'> {
    label: string;
    checked?: boolean;
    value?: string;
  }

  const uid = $props.id();
  let { label, id, checked = $bindable(), ...attributes }: Props = $props();

  function readChecked() {
    // Let the browser bind the live state, but render the default during SSR.
    return typeof document === 'undefined' ? checked ?? attributes.defaultChecked : checked;
  }
</script>

<label for={id ?? uid}>
  <input {...attributes} id={id ?? uid} type="checkbox" role="switch"
    bind:checked={readChecked, next => checked = Boolean(next)} />
  {label}
</label>

<style>
  label {
    display: flex;
    align-items: center;
    gap: 12px;
    width: fit-content;
    min-height: 44px;
    font: 400 14px/20px var(--cd-font-family);
    letter-spacing: 0.25px;
    color: var(--md-sys-color-on-surface);
    overflow-wrap: anywhere;
    cursor: pointer;
  }

  input {
    appearance: none;
    display: flex;
    flex: none;
    box-sizing: border-box;
    width: 48px;
    height: 28px;
    margin: 0;
    padding: 3px;
    border: 2px solid var(--md-sys-color-outline);
    border-radius: var(--md-sys-shape-corner-full);
    background: var(--md-sys-color-surface-variant);
    color: var(--md-sys-color-on-surface-variant);
    cursor: inherit;
    --layer: 0;
    box-shadow: 0 0 0 6px
      color-mix(in srgb, var(--md-sys-color-primary) calc(var(--layer) * 100%), transparent);
  }

  input::before {
    content: '';
    width: 18px;
    border-radius: inherit;
    background: currentColor;
  }

  input:checked {
    justify-content: flex-end;
    border-color: var(--md-sys-color-primary);
    background: var(--md-sys-color-primary);
    color: var(--md-sys-color-on-primary);
  }

  label:hover input:enabled { --layer: var(--cd-state-hover); }
  label input:enabled:focus-visible {
    --layer: var(--cd-state-focus);
    outline: var(--cd-focus-ring-width) solid var(--cd-focus-ring-color);
    outline-offset: var(--cd-focus-ring-offset);
  }
  label:active input:enabled { --layer: var(--cd-state-pressed); }
  label:has(:disabled) { cursor: not-allowed; color: var(--md-sys-color-on-surface-variant); }
  input:disabled { opacity: 0.5; }

  @media (forced-colors: active) {
    input { appearance: auto; }
    input::before { content: none; }
    input:disabled { opacity: 1; }
  }
</style>
