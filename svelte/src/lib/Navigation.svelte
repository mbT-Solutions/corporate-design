<script lang="ts">
  interface Props {
    label: string;
    links: readonly { label: string; href: string }[];
    active?: string;
  }

  let { label, links, active }: Props = $props();
  const current = $derived(links.findIndex(link => link.href === active));
  const destination = $derived(active?.startsWith('#') ? 'location' : 'page');
</script>

<nav aria-label={label}>
  {#each links as { href, label }, index}
    <a {href} aria-current={index === current ? destination : undefined}>
      {label}
    </a>
  {/each}
</nav>

<style>
  nav {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 4px;
  }

  a {
    padding: 12px 16px;
    border-radius: var(--md-sys-shape-corner-full);
    color: var(--md-sys-color-on-surface-variant);
    text-decoration: none;
    font: 500 14px/20px var(--cd-font-family);
    letter-spacing: 0.1px;
    overflow-wrap: anywhere;
    --layer: 0;
    box-shadow: inset 0 0 0 var(--layer-width, 100vmax)
      color-mix(in srgb, currentColor calc(var(--layer) * 100%), transparent);
  }

  a[aria-current] {
    /* Keep the state layer at the edge to preserve the label's contrast. */
    --layer-width: var(--cd-focus-ring-width);
    background: var(--md-sys-color-tertiary);
    color: var(--md-sys-color-on-tertiary);
  }

  a:hover { --layer: var(--cd-state-hover); }
  a:focus-visible {
    --layer: var(--cd-state-focus);
    outline: var(--cd-focus-ring-width) solid var(--cd-focus-ring-color);
    outline-offset: var(--cd-focus-ring-offset);
  }
  a:active { --layer: var(--cd-state-pressed); }

  @media (max-width: 480px) {
    nav { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(126px, 100%), 1fr)); }
    a { text-align: center; padding-inline: 8px; }
  }

  @media (forced-colors: active) {
    a[aria-current] { text-decoration: underline; }
  }
</style>
