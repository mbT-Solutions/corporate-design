<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements';

  interface Props extends Omit<HTMLInputAttributes, 'children' | 'type' | 'value'> {
    label: string;
    type?: 'text' | 'email' | 'password' | 'search' | 'tel' | 'url';
    value?: string;
    defaultValue?: string;
  }

  const uid = $props.id();
  let { label, id, type = 'text', value = $bindable(), ...attributes }: Props = $props();

  function readValue() {
    // An undefined binding masks defaultValue in SSR. Let the browser bind the live value.
    return typeof document === 'undefined' ? value ?? attributes.defaultValue : value;
  }
</script>

<label for={id ?? uid}>
  {label}
  <input {...attributes} id={id ?? uid} {type} bind:value={readValue, next => value = next} />
</label>

<style>
  label {
    display: grid;
    gap: 6px;
    font: 500 14px/20px var(--cd-font-family);
    letter-spacing: 0.1px;
    color: var(--md-sys-color-on-surface);
  }

  input {
    box-sizing: border-box;
    min-width: 0;
    width: 100%;
    padding: 11px 14px;
    border: 1px solid var(--md-sys-color-outline);
    border-radius: var(--md-sys-shape-corner-small);
    background: var(--md-sys-color-surface);
    color: inherit;
    font: 400 16px/24px var(--cd-font-family);
    letter-spacing: 0.5px;
    --layer: 0;
    box-shadow: inset 0 0 0 100vmax
      color-mix(in srgb, currentColor calc(var(--layer) * 100%), transparent);
  }

  input::placeholder { color: var(--md-sys-color-on-surface-variant); opacity: 1; }
  input:enabled:hover { --layer: var(--cd-state-hover); }
  input:enabled:focus-visible {
    --layer: var(--cd-state-focus);
    outline: var(--cd-focus-ring-width) solid var(--cd-focus-ring-color);
    outline-offset: var(--cd-focus-ring-offset);
  }
  input:enabled:active { --layer: var(--cd-state-pressed); }
  input:user-invalid, input[aria-invalid="true"] { border-color: var(--md-sys-color-error); }
  input:disabled { opacity: 0.5; cursor: not-allowed; }

  @media (forced-colors: active) {
    input:disabled { opacity: 1; }
  }
</style>
