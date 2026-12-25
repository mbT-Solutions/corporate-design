<script lang="ts">
  import type { Snippet } from 'svelte';
  import { on } from 'svelte/events';

  interface Props {
    text: string;
    /** Render one focusable control with aria-describedby set to this ID. */
    trigger: Snippet<[id: string]>;
  }

  const id = $props.id();
  let { text, trigger }: Props = $props();
  let anchor: HTMLSpanElement;
  let popup: HTMLSpanElement;
  let open = $state(false);
  let above = $state(false);

  function position() {
    const rect = anchor.getBoundingClientRect();
    const width = popup.offsetWidth;
    const center = rect.left + (rect.width - width) / 2;
    const rightLimit = document.documentElement.clientWidth - width - 8;
    const left = Math.max(8, Math.min(center, rightLimit)) - rect.left;
    popup.style.setProperty('--tooltip-left', `${left}px`);
    const below = window.innerHeight - rect.bottom;
    above = below < popup.offsetHeight && rect.top > below;
  }

  $effect(() => {
    if (!open) return;
    position();
    const resize = new ResizeObserver(position);
    resize.observe(popup);
    resize.observe(anchor);
    const scroll = on(window, 'scroll', position, { capture: true });
    const viewport = on(window, 'resize', position);
    const escape = on(window, 'keydown', event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        open = false;
      }
    });
    // A parked pointer must not keep hover help over the next focused control.
    function dismissOutside(event: Event) {
      if (!event.composedPath().includes(anchor)) open = false;
    }
    const pointer = on(window, 'pointerdown', dismissOutside);
    const focus = on(window, 'focusin', dismissOutside);
    return () => {
      resize.disconnect();
      scroll();
      viewport();
      escape();
      pointer();
      focus();
    };
  });
</script>

<span class="anchor" role="presentation" bind:this={anchor}
  onfocusin={() => open = true}
  onfocusout={() => open = false}
  onpointerenter={event => {
    if (event.pointerType !== 'touch') open = true;
  }}
  onpointerleave={event => {
    if (event.pointerType !== 'touch' && !anchor.matches(':focus-within')) open = false;
  }}
  onclick={() => open = true}>
  {@render trigger(id)}
  <span bind:this={popup} {id} role="tooltip" class={{ above }} hidden={!open}>
    <span class="text">{text}</span>
  </span>
</span>

<style>
  .anchor {
    position: relative;
    display: inline-flex;
    max-width: 100%;
  }

  [role="tooltip"] {
    position: absolute;
    z-index: 1;
    top: 100%;
    left: var(--tooltip-left);
    width: max-content;
    max-width: min(280px, 90vw);
    /* Keep the gap inside the hover target. */
    padding-block: 4px;
  }

  [role="tooltip"].above { top: auto; bottom: 100%; }

  .text {
    display: block;
    padding: 6px 10px;
    border-radius: var(--md-sys-shape-corner-extra-small);
    background: var(--md-sys-color-inverse-surface);
    color: var(--md-sys-color-inverse-on-surface);
    font: 400 12px/16px var(--cd-font-family);
    letter-spacing: 0.4px;
    text-align: start;
    overflow-wrap: anywhere;
  }
</style>
