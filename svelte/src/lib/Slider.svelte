<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements';

  interface Props extends Omit<HTMLInputAttributes, 'children' | 'type' | 'value'> {
    label: string;
    value?: number;
    defaultValue?: number;
  }

  const uid = $props.id();
  let { label, id, value = $bindable(), ...attributes }: Props = $props();
  let input: HTMLInputElement;

  function readValue() {
    return typeof document === 'undefined' ? value ?? attributes.defaultValue : value;
  }

  function updateValue(next: number | undefined) {
    // On reset the browser resolves missing or off-step defaults to a valid number.
    value = input?.valueAsNumber ?? next;
  }

  $effect(() => {
    // Track constraints too: the browser clamps and rounds without firing an input event.
    attributes.min;
    attributes.max;
    attributes.step;
    attributes.defaultValue;
    const resolved = input.valueAsNumber;
    if (value !== resolved) value = resolved;
  });
</script>

<label for={id ?? uid}>
  {label}
  <span>
    <input {...attributes} id={id ?? uid} type="range" bind:this={input}
      bind:value={readValue, updateValue} />
  </span>
</label>

<style>
  label {
    display: grid;
    font: 500 14px/20px var(--cd-font-family);
    letter-spacing: 0.1px;
    color: var(--md-sys-color-on-surface);
    overflow-wrap: anywhere;
  }

  /* Native range painting can cover the input's own background. */
  span {
    display: flex;
    min-width: 0;
    border-radius: var(--md-sys-shape-corner-full);
    --layer: 0;
    background: color-mix(in srgb,
      var(--md-sys-color-primary) calc(var(--layer) * 100%), transparent);
  }

  span:has(input:enabled:hover) { --layer: var(--cd-state-hover); }
  span:has(input:enabled:focus-visible) { --layer: var(--cd-state-focus); }
  span:has(input:enabled:active) { --layer: var(--cd-state-dragged); }

  input {
    min-width: 0;
    width: 100%;
    height: 44px;
    margin: 0;
    border-radius: inherit;
    accent-color: var(--md-sys-color-primary);
    cursor: pointer;
  }

  input:enabled:focus-visible {
    outline: var(--cd-focus-ring-width) solid var(--cd-focus-ring-color);
    outline-offset: var(--cd-focus-ring-offset);
  }
  label:has(:disabled) { color: var(--md-sys-color-on-surface-variant); }
  input:disabled { cursor: not-allowed; }
</style>
