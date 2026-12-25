<script lang="ts">
  import type { Snippet } from 'svelte';
  import { statusColors, type Status } from './status.js';

  let { status, children }: { status: Status; children: Snippet } = $props();
  const colors = $derived(statusColors(status));
</script>

<span style:background={colors.background} style:color={colors.color}>
  {@render children()}
</span>

<style>
  span {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 14px;
    border-radius: var(--md-sys-shape-corner-full);
    font: 500 14px/20px var(--cd-font-family);
    letter-spacing: 0.1px;
    overflow-wrap: anywhere;
  }
</style>
