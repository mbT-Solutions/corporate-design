<script lang="ts">
  import { TextLink, theme } from '@mbtdi/corporate-design-svelte';
  import { brand, elevation, ramps, shapes, typography } from '../../tokens.json';

  const anchors = Object.entries(brand).flatMap(([key, color]) =>
    typeof color === 'string' ? [] : [{ key, ...color }]
  );
  const scales = Object.entries(ramps).filter(([key]) => key !== 'ramp_comments');
  const levels = Object.entries(elevation).filter(([key]) => key !== 'comment');
  const corners = Object.entries(shapes).filter(([key]) => key !== 'comment');
  const roles = [
    'primary', 'secondary', 'tertiary', 'primary-fixed',
    'surface', 'surface-variant', 'outline', 'outline-variant',
  ];
  const surfaces = ['lowest', 'low', 'base', 'high', 'highest'];
  const specimens = [
    ['display-large', 'Overview'],
    ['headline-medium', 'Team activity'],
    ['title-large', 'Weekly report'],
    ['body-large', 'Your report is ready to share.'],
    ['label-medium', 'Download PDF'],
  ] as const;

  function title(key: string) {
    return key[0].toUpperCase() + key.slice(1).replaceAll('-', ' ');
  }

  function readRoles() {
    const style = getComputedStyle(document.documentElement);
    return roles.map(role => {
      const token = `--md-sys-color-${role}`;
      const color = style.getPropertyValue(token).trim().toUpperCase();
      // The production CSS minifier can shorten a six-digit hex value.
      const hex = color.replace(/^#(\w)(\w)(\w)$/, '#$1$1$2$2$3$3');
      return { role, token, hex };
    });
  }
</script>

<section id="palette" aria-labelledby="palette-title">
  <p class="intro">These colors are the foundation of the design.</p>
  <ul class="anchors" aria-label="Fixed brand colors">
    {#each anchors as { key, name, hex }}
      <li data-anchor={key}>
        <div class="fill" style:background="var(--cd-{key})"></div>
        <strong>{title(name)}</strong>
        <div class="caption"><span>RAL {key.slice(3)}</span> <code>{hex}</code></div>
      </li>
    {/each}
  </ul>

  <div class="chapter">
    <div class="guidance">
      <h2 id="palette-title">Color palette</h2>
      <p>
        Reserve orange with black text for the main action, active section and chart highlight.
      </p>
    </div>
    <div>
      <h3 class="example-title">Color roles <span class="caption">{$theme} mode</span></h3>
      <ul class="roles">
        {#key $theme}
          {#each readRoles() as { role, token, hex }}
            <li data-role={role}>
              <div class="fill" style:background="var({token})"></div>
              {title(role)}
              <code class="caption">{hex}</code>
            </li>
          {/each}
        {/key}
      </ul>
    </div>

    <div class="guidance">
      <h3 class="example-title">Color ramps</h3>
      <p>
        Use ramps only when no role fits, like gray 400 (light) or 600 (dark)
        for disabled outlines.
      </p>
      <p>
        Use dedicated tones for underlined links and
        <TextLink href="#status">status colors</TextLink>.
      </p>
    </div>
    <div class="ramps">
      {#each scales as [family, steps]}
        <div>
          <h4>{title(family)}</h4>
          <ol data-ramp={family}>
            {#each Object.keys(steps) as step}
              <li class="caption">
                <div class="fill" style:background="var(--cd-{family}-{step})"></div>
                {step}
              </li>
            {/each}
          </ol>
        </div>
      {/each}
    </div>
  </div>
</section>

<section class="chapter" id="surfaces">
  <div class="guidance">
    <h2>Surfaces</h2>
    <p>
      Keep light pages white and reserve anthracite for branding and structure.
    </p>
    <p>
      Use outlines for fields and hairlines for dividers.
    </p>
  </div>
  <div class="examples">
    <div>
      <h3 class="example-title">Surface containers</h3>
      <ul class="containers">
        {#each surfaces as name}
          {@const token = name === 'base' ? 'surface-container' : `surface-container-${name}`}
          <li>
            <div class="fill" style:background="var(--md-sys-color-{token})"></div>
            {title(name)}
          </li>
        {/each}
      </ul>
    </div>
    <div class="applications">
      <div>
        <div class="field">Input fill</div>
        <p class="caption">Surface variant · outline</p>
      </div>
      <div>
        <div class="selection">✓ Selected</div>
        <p class="caption">Primary container</p>
      </div>
      <div>
        <div class="sheet">Elevated sheet</div>
        <p class="caption">Highest · level 3</p>
      </div>
    </div>
    <div>
      <h3 class="example-title">Shadow elevation</h3>
      <ul class="elevations">
        {#each levels as [key, distance]}
          {@const level = key.slice(5)}
          <li>
            <div class="shadow" style:--depth="var(--md-sys-elevation-{level})">{level}</div>
            <span class="caption">{distance} px</span>
          </li>
        {/each}
      </ul>
    </div>
    <div>
      <h3 class="example-title">Corner radius</h3>
      <ul class="corners">
        {#each corners as [name, radius]}
          <li>
            <div class="shape" style:border-radius="var(--md-sys-shape-corner-{name})"></div>
            {title(name)}
            <span class="caption">{radius === null ? 'Pill' : `${radius} px`}</span>
          </li>
        {/each}
      </ul>
    </div>
  </div>
</section>

<section class="chapter" id="typography">
  <div class="guidance">
    <h2>Typography</h2>
    <p>
      Use DejaVu Sans for the interface and Mono for measurements.
      Specimens show size / line height in pixels.
    </p>
  </div>
  <div>
    {#each specimens as [role, text]}
      {@const metrics = typography.styles[role]}
      <div class="specimen">
        <span style:font="var(--{role})" style:letter-spacing="var(--{role}-tracking)">{text}</span>
        <span class="caption">{title(role)} · {metrics.size} / {metrics.line} px</span>
      </div>
    {/each}
    <details>
      <summary>Full type scale</summary>
      {#each Object.entries(typography.styles) as [role, metrics]}
        <div class="specimen" data-type={role}>
          <span style:font="var(--{role})" style:letter-spacing="var(--{role}-tracking)">
            Aa 01
          </span>
          <span class="caption">{title(role)} · {metrics.size} / {metrics.line} px</span>
        </div>
      {/each}
    </details>
  </div>
</section>

<style>
  ul, ol {
    display: grid;
    grid-auto-columns: minmax(0, 1fr);
    grid-auto-flow: column;
    gap: 20px 12px;
    padding: 0;
    margin: 0;
    list-style: none;
  }

  .fill {
    height: 56px;
    margin-bottom: 10px;
    border-radius: var(--md-sys-shape-corner-small);
  }

  .intro {
    margin: 0 0 12px;
    font: var(--body-large);
    letter-spacing: var(--body-large-tracking);
    text-wrap: pretty;
  }

  .anchors { margin-bottom: clamp(40px, 5vw, 68px); }
  .anchors .fill {
    height: clamp(120px, 13vw, 164px);
    border-radius: var(--md-sys-shape-corner-medium);
    margin-bottom: 16px;
  }

  .anchors strong {
    display: block;
    font: var(--title-medium);
    font-weight: bold;
    letter-spacing: var(--title-medium-tracking);
  }

  .anchors .caption {
    display: flex;
    flex-wrap: wrap;
    gap: 0 16px;
    margin-top: 4px;
  }

  .anchors code { font: inherit; }
  .example-title .caption { margin-inline-start: 10px; }
  .roles { grid-template-columns: repeat(4, minmax(0, 1fr)); grid-auto-flow: row; }
  .roles code, .corners span { display: block; margin-top: 4px; }
  [data-role="surface"] .fill, .containers .fill {
    border: 1px solid var(--md-sys-color-outline-variant);
  }

  .ramps, .examples { display: grid; gap: 20px; }
  .ramps h4 {
    margin: 0 0 8px;
    font: var(--label-large);
    letter-spacing: var(--label-large-tracking);
  }

  .ramps ol { gap: 10px 2px; text-align: center; }
  .ramps .fill {
    height: 36px;
    border-radius: var(--md-sys-shape-corner-extra-small);
    margin-bottom: 6px;
  }

  .examples { gap: 36px; }
  .applications {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 20px;
    padding-top: 28px;
    border-top: 1px solid var(--md-sys-color-outline-variant);
  }
  .applications p { margin: 10px 0 0; }
  .applications div > div { padding: 16px; border-radius: var(--md-sys-shape-corner-small); }
  .field {
    background: var(--md-sys-color-surface-variant);
    color: var(--md-sys-color-on-surface-variant);
    border: 1px solid var(--md-sys-color-outline);
  }
  .selection {
    background: var(--md-sys-color-primary-container);
    color: var(--md-sys-color-on-primary-container);
  }
  .sheet, .shadow {
    --depth: var(--md-sys-elevation-3);
    background: var(--md-sys-color-surface-container-highest);
    box-shadow: 0 calc(var(--depth) / 2) var(--depth)
      color-mix(in srgb, var(--md-sys-color-shadow) 30%, transparent);
  }

  .elevations { gap: 20px; }
  .elevations li { text-align: center; }
  .shadow {
    padding: 20px 0;
    margin-bottom: 14px;
    background: var(--md-sys-color-surface-container-low);
    border: 1px solid var(--md-sys-color-outline-variant);
    border-radius: var(--md-sys-shape-corner-small);
  }
  .shape {
    height: 72px;
    margin-bottom: 12px;
    background: var(--md-sys-color-secondary-container);
  }

  .specimen {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 6px 16px;
    padding-block: 18px;
    border-bottom: 1px solid var(--md-sys-color-outline-variant);
  }
  .specimen:first-child { padding-top: 0; }
  summary {
    width: fit-content;
    padding-block: 16px;
    font: var(--label-large);
    letter-spacing: var(--label-large-tracking);
    cursor: pointer;
  }
  summary:focus-visible {
    outline: var(--cd-focus-ring-width) solid var(--cd-focus-ring-color);
    outline-offset: var(--cd-focus-ring-offset);
  }

  @media (min-width: 761px) and (max-width: 880px) {
    .anchors strong { font: var(--title-small); font-weight: bold; }
    .anchors .caption { column-gap: 8px; }
  }
  @media (max-width: 760px) {
    .anchors, .roles, .corners, .elevations { grid-auto-flow: row; }
    .roles { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .corners, .elevations { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .anchors { gap: 6px; }
    .anchors li {
      display: grid;
      grid-template-columns: 30% minmax(0, 1fr);
      align-items: center;
      column-gap: 16px;
    }
    .anchors .fill { grid-row: span 2; height: 60px; margin: 0; }
    .anchors strong { align-self: end; }
    .anchors .caption { margin: 0; align-self: start; }
  }
  @media (max-width: 600px) {
    .applications { grid-template-columns: minmax(0, 1fr); }
    .containers, .ramps ol { grid-auto-flow: row; }
    .containers { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .ramps ol { grid-template-columns: repeat(6, minmax(0, 1fr)); }
    .specimen { flex-direction: column; }
  }
</style>
