<script lang="ts">
  import type { Snippet } from 'svelte';
  import TextLink from './TextLink.svelte';

  interface Link {
    href: string;
    label: string;
  }

  interface Props {
    links?: readonly Link[];
    iconLinks?: readonly (Link & { icon: Snippet })[];
  }

  let { links = [], iconLinks = [] }: Props = $props();
</script>

{#if links.length || iconLinks.length}
  <footer>
    {#if links.length}
      <div>
        {#each links as { href, label }}
          <TextLink {href}>{label}</TextLink>
        {/each}
      </div>
    {/if}
    {#if iconLinks.length}
      <div class="icons">
        {#each iconLinks as { href, label, icon }}
          <TextLink {href} aria-label={label} target="_blank" rel="noopener noreferrer">
            <span aria-hidden="true">{@render icon()}</span>
          </TextLink>
        {/each}
      </div>
    {/if}
  </footer>
{/if}

<style>
  footer, div {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px 24px;
    min-width: 0;
  }

  footer {
    padding-block: 16px;
    border-top: 1px solid var(--md-sys-color-outline-variant);
  }

  .icons {
    margin-inline-start: auto;
    justify-content: flex-end;
    gap: 8px;
  }

  span {
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
  }
</style>
