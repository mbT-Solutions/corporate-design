<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements';

  interface Props extends Omit<HTMLInputAttributes, 'children' | 'type' | 'checked'> {
    label: string;
    checked?: boolean;
    value?: string;
  }

  const uid = $props.id();
  let { label, id, checked = $bindable(), ...attributes }: Props = $props();

  function readChecked() {
    // An undefined binding masks defaultChecked in SSR. Keep explicit false intact.
    return typeof document === 'undefined' ? checked ?? attributes.defaultChecked : checked;
  }
</script>

<label for={id ?? uid}>
  <input {...attributes} id={id ?? uid} type="checkbox"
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
    cursor: pointer;
  }

  input {
    flex: none;
    width: 20px;
    height: 20px;
    margin: 0;
    accent-color: var(--md-sys-color-primary);
    cursor: inherit;
    --layer: 0;
    box-shadow: 0 0 0 6px
      color-mix(in srgb, var(--md-sys-color-primary) calc(var(--layer) * 100%), transparent);
  }

  label:hover input:enabled { --layer: var(--cd-state-hover); }
  label input:enabled:focus-visible {
    --layer: var(--cd-state-focus);
    outline: var(--cd-focus-ring-width) solid var(--cd-focus-ring-color);
    outline-offset: var(--cd-focus-ring-offset);
  }
  label:active input:enabled { --layer: var(--cd-state-pressed); }
  label:has(:disabled) { cursor: not-allowed; color: var(--md-sys-color-on-surface-variant); }
</style>
