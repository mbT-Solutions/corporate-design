<script lang="ts">
  import { onMount } from 'svelte';
  import {
    ActionGroup, Alert, Badge, Button, Card, Checkbox, Dialog, Footer, Navigation,
    Snackbar, TextField, TextLink, ThemeToggle, type Status,
  } from '@mbtdi/corporate-design-svelte';
  import { state_layers } from '../../tokens.json';
  import ChartExample from './ChartExample.svelte';
  import Foundations from './Foundations.svelte';

  const links = [
    { href: '#palette', label: 'Palette' },
    { href: '#surfaces', label: 'Surfaces' },
    { href: '#typography', label: 'Typography' },
    { href: '#charts', label: 'Charts' },
    { href: '#controls', label: 'Controls' },
    { href: '#status', label: 'Status' },
  ];
  const statuses = ['success', 'warning', 'error', 'info'] as const;
  const messages = {
    success: 'Report uploaded. Your team can view it now.',
    warning: 'Storage is almost full. Check your available space.',
    error: 'Upload failed. Check your connection and try again.',
    info: 'Reports are available for 30 days.',
  };
  const layers = ['rest', 'hover', 'focus', 'pressed', 'dragged'] as const;
  const icons = {
    preview: 'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
    check: 'M4 12l5 5L20 6',
    success: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M8 12l3 3 5-6',
    warning: 'M12 3 2 20h20ZM12 10v4m0 3v.1',
    error: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 9l6 6m0-6-6 6',
    info: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v5m0-9v.1',
  };

  let active = $state(links[0].href);
  let masthead: HTMLElement;

  function revealLink(link: Element | null) {
    if (!link) return;
    const nav = link.closest('nav')!;
    if (nav.scrollWidth <= nav.clientWidth) return;
    const { left, right } = link.getBoundingClientRect();
    const bounds = nav.getBoundingClientRect();
    const gap = parseFloat(getComputedStyle(nav).paddingLeft);
    if (left < bounds.left + gap) nav.scrollBy(left - bounds.left - gap, 0);
    else if (right > bounds.right - gap) nav.scrollBy(right - bounds.right + gap, 0);
  }

  const focusedLink = () => masthead.querySelector('nav a:focus-visible');
  const activeLink = () => masthead.querySelector(`nav a[href="${active}"]`);

  function restoreActive(event: FocusEvent) {
    if (event.relatedTarget instanceof Element && event.relatedTarget.closest('nav')) return;
    revealLink(activeLink());
  }

  onMount(() => {
    const root = document.documentElement;
    const sections = links.map(link => document.getElementById(link.href.slice(1))!);
    const headerOffset = () => masthead.getBoundingClientRect().height + 8;
    let clearance = 0;
    let aligned: HTMLElement | undefined;

    function updateCurrent(resized: boolean) {
      aligned = undefined;
      let current = sections[0];
      for (const section of sections) {
        const top = section.getBoundingClientRect().top;
        if (top > clearance + 1) break;
        current = section;
        if (top >= clearance - 1 && location.hash === `#${section.id}`) aligned = section;
      }
      // The final section can be too short to reach the masthead.
      if (scrollY > 0 && scrollY + root.clientHeight >= root.scrollHeight - 1) {
        current = sections[sections.length - 1];
      }
      const href = `#${current.id}`;
      if (resized || active !== href) {
        active = href;
        revealLink(focusedLink() ?? activeLink());
      }
    }

    function trackPosition() {
      // Reflow can fire scroll before the header observer checks the old alignment.
      if (headerOffset() === clearance) updateCurrent(false);
    }

    function measure() {
      const previous = clearance;
      clearance = headerOffset();
      if (clearance !== previous) {
        root.style.setProperty('--masthead-clearance', `${clearance}px`);
      }
      if (clearance > previous) {
        const target = sections.find(section => `#${section.id}` === location.hash);
        if (target && (!previous || target === aligned)) {
          const top = target.getBoundingClientRect().top;
          if (!previous || (top >= 0 && top < clearance)) target.scrollIntoView();
        }
      }
      updateCurrent(true);
    }
    measure();
    window.addEventListener('scroll', trackPosition);
    window.addEventListener('hashchange', trackPosition);
    window.addEventListener('popstate', trackPosition);
    window.addEventListener('resize', measure);
    const observer = new ResizeObserver(measure);
    observer.observe(masthead, { box: 'border-box' });
    for (const section of sections) observer.observe(section, { box: 'border-box' });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', trackPosition);
      window.removeEventListener('hashchange', trackPosition);
      window.removeEventListener('popstate', trackPosition);
      window.removeEventListener('resize', measure);
      root.style.removeProperty('--masthead-clearance');
    };
  });

  let name = $state('');
  let notifications = $state<boolean>();
  let preview = $state(false);
  let details = $state(false);
  let selected = $state<Status>('info');
  let notice = $state('');
  let result = $state<'saved' | 'reset'>();
  const summary = $derived(
    `${name.trim() || 'Guest'} · Notifications ${notifications ? 'on' : 'off'}`
  );
</script>

{#snippet glyph(path: string)}
  <svg class="glyph" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d={path} />
  </svg>
{/snippet}

{#snippet accountTree()}
  <span class="account-tree"></span>
{/snippet}

<header class="masthead" bind:this={masthead}
  onfocusin={() => revealLink(focusedLink())} onfocusout={restoreActive}>
  <div class="wrap bar">
    <strong class="brand">mbT</strong>
    <Navigation label="Showcase sections" {links} {active} />
    <ThemeToggle />
  </div>
</header>

<main class="wrap">
  <div class="opening">
    <h1>mbT Corporate Design <span>showcase</span></h1>
  </div>

  <Foundations />
  <ChartExample />

  <section id="controls" class="chapter">
    <div class="guidance">
      <h2>Form controls</h2>
      <p>
        Limit each task to one orange action. Use the primary color for secondary buttons.
      </p>
      <p>
        Place the primary action last in rows and first in stacks. Match Tab order to layout.
      </p>
      <Button variant="neutral" aria-haspopup="dialog" onclick={() => details = true}>
        Action details
      </Button>
      <Dialog title="Action details" bind:open={details}>
        <p>
          Treat modals as separate tasks. Read-only dialogs need only Close.
        </p>
        <p>
          Keep repeated actions secondary or neutral. Separate destructive actions.
        </p>
      </Dialog>
    </div>
    <div>
      <Card>
        <h3 class="example-title" id="preferences-title">Preferences</h3>
        <form id="preferences" aria-labelledby="preferences-title"
          onsubmit={(event) => {
            event.preventDefault();
            preview = false;
            result = 'saved';
          }}
          oninput={() => result = undefined}
          onreset={() => result = 'reset'}
        >
          <TextField label="Display name" name="name" required pattern=".*\S.*"
            placeholder="Enter your name" bind:value={name} />
          <Checkbox label="Enable notifications" name="notifications" value="enabled"
            defaultChecked bind:checked={notifications} />
          <div class="actions">
            <ActionGroup>
              {#snippet neutral()}<Button type="reset" variant="neutral">Reset</Button>{/snippet}
              {#snippet secondary()}
                <Button onclick={() => preview = true} aria-haspopup="dialog">
                  {@render glyph(icons.preview)} Preview
                </Button>
              {/snippet}
              {#snippet primary()}
                <Button type="submit" variant="primary">
                  {@render glyph(icons.check)} Save changes
                </Button>
              {/snippet}
            </ActionGroup>
          </div>
          <Alert status={result === 'saved' ? 'success' : 'info'}>
            {#if result === 'saved'}
              Demo saved: {summary}
            {:else if result === 'reset'}
              Defaults restored.
            {:else}
              Changes only apply to this demo.
            {/if}
          </Alert>
        </form>
      </Card>
      <Dialog title="Preview" bind:open={preview}>
        <p>{summary}</p>
        {#snippet primary()}
          <Button variant="primary" type="submit" form="preferences" disabled={!name.trim()}>
            Save preview
          </Button>
        {/snippet}
      </Dialog>
    </div>

    <div class="guidance">
      <h3 class="example-title">Interaction states</h3>
      <p>
        Overlay the foreground color. On orange, shade only the edge to preserve contrast.
      </p>
    </div>
    <div>
      <ul class="states">
        {#each layers as state}
          <li>
            <div class="layer" data-state={state}
              style:--opacity={state === 'rest' ? '0' : `var(--cd-state-${state})`}></div>
            {state[0].toUpperCase() + state.slice(1)}
            <span class="caption">{state === 'rest' ? 0 : state_layers[state] * 100}%</span>
          </li>
        {/each}
        <li>
          <Button disabled>Edit</Button>
          Disabled
          <span class="caption">No input</span>
        </li>
      </ul>
      <p class="state-note">
        Tab to Preview for the focus ring or drag the
        <TextLink href="#charts">chart target</TextLink>.
      </p>
    </div>
  </section>

  <section id="status" class="chapter">
    <div class="guidance">
      <h2>Status</h2>
      <p>
        Add a label and icon. Use amber for warnings and signal blue only for information.
      </p>
      <p>
        In dark mode, use bright accents for icons and large text, not small type.
      </p>
    </div>
    <div class="feedback">
      <div>
        <h3 class="example-title">Status badges</h3>
        <div class="badges">
          {#each statuses as status}
            <Badge {status}>
              {@render glyph(icons[status])} {status[0].toUpperCase() + status.slice(1)}
            </Badge>
          {/each}
        </div>
      </div>
      <div class="alert-example">
        <label>
          Alert type
          <select bind:value={selected}>
            {#each statuses as status}
              <option value={status}>{status[0].toUpperCase() + status.slice(1)}</option>
            {/each}
          </select>
        </label>
        <Alert status={selected}>{messages[selected]}</Alert>
        <p>Screen readers announce errors immediately and other updates between phrases.</p>
      </div>
      <div>
        <h3 class="example-title">Snackbar</h3>
        <p>Show brief feedback on an inverse surface.</p>
        <div class="snackbar-example">
          <Button onclick={() => notice = 'Your report is ready.'}>Show snackbar</Button>
          <Snackbar message={notice} action={{ label: 'Dismiss', onclick: () => notice = '' }} />
        </div>
      </div>
    </div>
  </section>
</main>

<div class="wrap">
  <Footer
    links={[{ href: 'https://mbtdi.com/impressum', label: 'Impressum' }]}
    iconLinks={[{
      href: 'https://github.com/mbT-Solutions/corporate-design',
      label: 'Repository',
      icon: accountTree,
    }]}
  />
</div>
