<script lang="ts">
  import { Chip, Slider, Switch, Tooltip, theme } from '@mbtdi/corporate-design-svelte';

  const quarters = [64, 83, 71, 92];
  const series = $derived($theme === 'light' ? [500, 300, 700] : [400, 300, 600]);
  let highlighted = $state(true);
  let showTarget = $state(true);
  let target = $state(80);
  const bars = $derived(quarters.map((value, index) => {
    const latest = index === quarters.length - 1;
    const color = latest && highlighted
      ? '--md-sys-color-tertiary' : `--cd-gray-${series[index] ?? series[0]}`;
    return { value, latest, color };
  }));
</script>

<section id="charts" class="chapter">
  <div class="guidance">
    <h2>Charts</h2>
    <p>
      Label every value and highlight one in orange.
      Drag the target or use the arrow keys.
    </p>
  </div>
  <div>
    <figure>
      <figcaption class="example-title">
        On-time deliveries
        {#if showTarget}<span class="caption">Target {target}%</span>{/if}
      </figcaption>
      <div class="plot">
        {#each bars as { value, latest, color }, index}
          <div class="row">
            <span>Q{index + 1}{latest ? ' · latest' : ''}</span>
            <div class="track" aria-hidden="true">
              <div class="chart-bar" style:width="{value}%" style:background="var({color})"></div>
            </div>
            <span class="value">{value}%</span>
          </div>
        {/each}
        {#if showTarget}
          <div class="marker" aria-hidden="true" style:inset-inline-start="{target}%"></div>
        {/if}
      </div>
    </figure>

    <div class="chart-controls">
      <Chip bind:selected={highlighted}>Highlight latest</Chip>
      <Switch label="Show target" bind:checked={showTarget} />
      <div class="target">
        <div class="slider">
          <Slider label="Target: {target}%" min={0} max={100} step={5} bind:value={target}
            aria-valuetext="{target}%" disabled={!showTarget} />
        </div>
        <Tooltip text="Bars past the dashed line beat the on-time delivery target.">
          {#snippet trigger(id)}
            <button type="button" aria-label="About the target" aria-describedby={id}>
              <span>?</span>
            </button>
          {/snippet}
        </Tooltip>
      </div>
    </div>
  </div>
</section>

<style>
  figure { margin: 0; }
  figcaption, .target, .chart-controls {
    display: flex;
    align-items: center;
  }
  figcaption { flex-wrap: wrap; justify-content: space-between; gap: 8px; }
  .caption, .marker { border-inline-start: 2px dashed var(--md-sys-color-on-surface); }
  .caption { padding-inline-start: 8px; }

  .plot {
    position: relative;
    display: grid;
    grid-template-columns: 84px minmax(0, 1fr) 4ch;
    gap: 18px 16px;
    padding-block: 10px;
  }
  .row {
    grid-column: 1 / -1;
    display: grid;
    grid-template-columns: subgrid;
    align-items: center;
  }
  .track {
    height: 28px;
    background: var(--md-sys-color-surface-container-low);
  }
  .chart-bar {
    height: 100%;
    border-start-end-radius: var(--md-sys-shape-corner-extra-small);
    border-end-end-radius: var(--md-sys-shape-corner-extra-small);
  }
  .value {
    font-family: var(--cd-font-family-mono);
    text-align: end;
  }
  .marker {
    position: absolute;
    grid-column: 2 / 3;
    inset-block: 0;
    background: var(--md-sys-color-surface);
    pointer-events: none;
  }

  .chart-controls {
    margin-top: 24px;
    padding-top: 20px;
    border-top: 1px solid var(--md-sys-color-outline-variant);
    gap: 16px 28px;
    flex-wrap: wrap;
  }
  /* Let the tooltip anchor clear the whole label, not just the range track. */
  .target { flex: 1 1 212px; align-items: stretch; gap: 8px; }
  .slider { flex: 1; min-width: 0; }
  button {
    align-self: end;
    min-width: 44px;
    min-height: 44px;
    border: 0;
    border-radius: var(--md-sys-shape-corner-full);
    --layer: 0;
    background: color-mix(in srgb, currentColor calc(var(--layer) * 100%), transparent);
    color: var(--md-sys-color-primary);
    font: var(--title-medium);
    font-weight: bold;
    cursor: help;
  }
  button:hover { --layer: var(--cd-state-hover); }
  button:focus-visible {
    --layer: var(--cd-state-focus);
    outline: var(--cd-focus-ring-width) solid var(--cd-focus-ring-color);
    outline-offset: var(--cd-focus-ring-offset);
  }
  button:active { --layer: var(--cd-state-pressed); }
  button span {
    display: block;
    width: 20px;
    margin: auto;
    border: 1px solid currentColor;
    border-radius: var(--md-sys-shape-corner-full);
    font-size: 13px;
    line-height: 18px;
  }

  @media (max-width: 520px) {
    .plot { grid-template-columns: 76px minmax(0, 1fr) 4ch; column-gap: 8px; }
    .chart-controls { display: grid; justify-items: start; gap: 10px; }
    .target { justify-self: stretch; }
  }
  @media (forced-colors: active) {
    .chart-bar { border: 2px solid currentColor; }
    .track { outline: 1px solid currentColor; }
  }
</style>
