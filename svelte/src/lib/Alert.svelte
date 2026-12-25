<script lang="ts">
  import type { Snippet } from 'svelte';
  import { statusColors, type Status } from './status.js';

  let { status = 'info', children }: { status?: Status; children: Snippet } = $props();
  const colors = $derived(statusColors(status));
</script>

<div role={status === 'error' ? 'alert' : 'status'}
  style:background={colors.background} style:color={colors.color}>
  {@render children()}
</div>

<style>
  div {
    padding: 12px 16px;
    border-radius: var(--md-sys-shape-corner-small);
    font: 400 14px/20px var(--cd-font-family);
    letter-spacing: 0.25px;
    overflow-wrap: anywhere;
  }
</style>
