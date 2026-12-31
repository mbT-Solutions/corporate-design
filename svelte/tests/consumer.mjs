import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const cwd = execFileSync('mktemp', ['--tmpdir', '--directory', 'agent-XXXXXX']).toString().trim();
const write = (file, content) => writeFileSync(join(cwd, file), content);
const run = (command, ...args) => execFileSync(command, args, { cwd, stdio: 'inherit' });

try {
  const [pack] = JSON.parse(execFileSync('npm', ['pack', '--json', '--pack-destination', cwd]));
  assert.equal(pack.name, '@mbtdi/corporate-design-svelte');
  const files = new Set(pack.files.map(({ path }) => path));
  assert.ok(files.has('Readme.md'), 'Missing package Readme.md');
  for (const path of files) {
    assert.doesNotMatch(path, /^(src|scripts)\//);
  }
  const { exports } = JSON.parse(readFileSync('package.json'));
  for (const entry of Object.values(exports)) {
    const targets = typeof entry === 'string' ? [entry] : Object.values(entry);
    for (const target of targets) {
      assert.ok(files.has(target.slice(2)), `Missing export: ${target}`);
    }
  }

  const { devDependencies } = JSON.parse(readFileSync('../showcase/package.json'));
  delete devDependencies['@playwright/test'];
  write('package.json', JSON.stringify({
    private: true, type: 'module', devDependencies,
    dependencies: { '@mbtdi/corporate-design-svelte': `file:./${pack.filename}` },
    scripts: {
      check: 'svelte-check --tsconfig ./tsconfig.json',
      build: 'vite build && vite build --ssr server.js --outDir ssr',
    },
  }));
  run('npm', 'install', '--prefer-offline', '--no-audit', '--no-fund');

  const installed = join(cwd, 'node_modules/@mbtdi/corporate-design-svelte');
  const manifest = JSON.parse(readFileSync(join(installed, 'package.json')));
  assert.equal(manifest.publishConfig?.access, 'public');
  assert.equal(Object.hasOwn(manifest, 'private'), false);
  assert.equal(manifest.license, 'MIT');
  const license = readFileSync(join(installed, 'build/License.txt'));
  assert.deepEqual(license, readFileSync('../License.txt'));
  const css = readFileSync(join(installed, 'build/tokens.css'));
  assert.deepEqual(css, readFileSync('../tokens.css'));
  for (const path of files) {
    if (path.endsWith('.js') || path.endsWith('.d.ts')) {
      const source = readFileSync(join(installed, path), 'utf8');
      assert.doesNotMatch(source, /['"](?:\.\.\/|\/|.*\/src\/|\$lib\/)/, path);
    }
  }

  mkdirSync(join(cwd, 'src'));
  copyFileSync('../showcase/tsconfig.json', join(cwd, 'tsconfig.json'));
  write('vite.config.js', `
    import { svelte } from '@sveltejs/vite-plugin-svelte';
    export default { plugins: [svelte()] };
  `);
  write('index.html', '<div id="app"></div><script type="module" src="/src/main.ts"></script>');
  write('src/main.ts', `
    import { createRawSnippet, mount, type ComponentProps } from 'svelte';
    import {
      Button, Chip, Footer, Slider, Snackbar, Switch, TextLink, ThemeToggle, Tooltip, initTheme,
    } from '@mbtdi/corporate-design-svelte';
    import App from './App.svelte';
    // @ts-expect-error Invalid variants must not type-check.
    const invalid: ComponentProps<typeof Button>['variant'] = 'unknown';
    // @ts-expect-error The old CTA variant has been replaced, not aliased.
    const removed: ComponentProps<typeof Button>['variant'] = 'cta';
    // @ts-expect-error Sliders bind numbers, not strings.
    const text: ComponentProps<typeof Slider>['value'] = '1';
    // @ts-expect-error Switch state is separate from its submission value.
    const state: ComponentProps<typeof Switch>['checked'] = 'yes';
    // @ts-expect-error Chips cannot submit forms.
    const submit: ComponentProps<typeof Chip>['type'] = 'submit';
    // @ts-expect-error Links require a destination.
    const destination: ComponentProps<typeof TextLink>['href'] = undefined;
    const help = createRawSnippet<[]>(() => ({ render: () => '<svg></svg>' }));
    // @ts-expect-error Icon links require an accessible label.
    const unlabeled: ComponentProps<typeof Footer>['iconLinks'] = [{ href: '/help', icon: help }];
    // @ts-expect-error A snackbar action needs a handler as well as a label.
    const action: ComponentProps<typeof Snackbar>['action'] = { label: 'Dismiss' };
    // @ts-expect-error A tooltip describes its trigger with plain text.
    const description: ComponentProps<typeof Tooltip>['text'] = 1;
    // @ts-expect-error A custom theme icon must be a snippet.
    const icon: ComponentProps<typeof ThemeToggle>['icon'] = 'moon';
    initTheme();
    mount(App, { target: document.getElementById('app')! });
  `);
  write('src/App.svelte', `
    <script lang="ts">
      import '@mbtdi/corporate-design-svelte/tokens.css';
      import {
        ActionGroup, Alert, Badge, Button, Card, Checkbox, Chip, Dialog, Footer, Navigation,
        Slider, Snackbar, Switch, TextField, TextLink, ThemeToggle, Tooltip, theme,
      } from '@mbtdi/corporate-design-svelte';
      import {
        theme as shared, setTheme, toggleTheme, type Theme,
      } from '@mbtdi/corporate-design-svelte/theme';

      if (shared !== theme) throw new Error('Duplicate theme store');
      let value = $state<string>();
      let checked = $state<boolean>();
      let enabled = $state<boolean>();
      let level = $state<number>();
      let selected = $state(true);
      let message = $state('Changes saved');
      let open = $state(false);
      const current: Theme = $derived($theme);
    </script>
    <Navigation label="Main" links={[{ href: '/', label: 'Home' }]} active="/" />
    <ThemeToggle />
    <ThemeToggle store={shared} aria-describedby="hint" onclick={event => event.preventDefault()}>
      {#snippet icon(next)}<span aria-hidden="true" data-icon={next}></span>{/snippet}
    </ThemeToggle>
    <span id="hint">Theme preference</span>
    <Card>
      <TextField label="Name" name="name" bind:value defaultValue="Sample"
        oninput={e => e.currentTarget.checkValidity()} />
      <Checkbox label="Subscribe" name="news" bind:checked value="yes" defaultChecked
        onchange={toggleTheme} />
      <TextField label="Alias" name="alias" defaultValue="Guest" />
      <Checkbox label="Updates" name="updates" defaultChecked />
      <TextField label="Empty" name="empty" defaultValue="Default" value="" />
      <Checkbox label="Off" name="off" defaultChecked checked={false} />
      <Switch label="Notify" name="notify" value="yes" defaultChecked bind:checked={enabled}
        onchange={e => e.currentTarget.checkValidity()} />
      <Switch label="Muted" name="muted" defaultChecked checked={false} />
      <Slider label="Level" name="level" min={0} max={10} step={2} defaultValue={4}
        bind:value={level} oninput={e => e.currentTarget.valueAsNumber} />
      <Slider label="Zero" name="zero" defaultValue={8} value={0} />
      <Chip bind:selected>Favorites</Chip>
      <TextLink href="#notes" hreflang="en">Notes</TextLink>
      <Tooltip text="About this value">
        {#snippet trigger(id)}
          <button type="button" aria-describedby={id}>Help</button>
        {/snippet}
      </Tooltip>
      <Snackbar {message} action={{ label: 'Dismiss', onclick: () => message = '' }} />
      <Snackbar message="No action" />
      <ActionGroup>
        {#snippet neutral()}<Button variant="neutral">Cancel</Button>{/snippet}
        {#snippet primary()}<Button variant="primary">Confirm</Button>{/snippet}
        {#snippet secondary()}<Button onclick={() => open = true}>Open</Button>{/snippet}
      </ActionGroup>
      <Badge status="success">Online</Badge>
      <Alert status="error">Offline</Alert>
    </Card>
    <Dialog title="Details" bind:open>
      <ActionGroup>
        {#snippet secondary()}
          <Button variant="secondary" onclick={() => setTheme(current)}>Apply</Button>
        {/snippet}
      </ActionGroup>
    </Dialog>
    {#snippet help()}<svg data-icon="help"></svg>{/snippet}
    <Footer
      links={[{ href: '/privacy', label: 'Privacy policy' }]}
      iconLinks={[{ href: '/help', label: 'Help center', icon: help }]}
    />
  `);
  write('server.js', `
    import assert from 'node:assert/strict';
    import { render } from 'svelte/server';
    import App from './src/App.svelte';
    const { body } = render(App);
    const markers = [
      '<nav', 'Name', 'Subscribe', 'Open', 'Online', 'role="alert"', '<dialog',
      'Privacy policy', 'aria-label="Help center"', 'data-icon="help"',
    ];
    for (const text of markers) {
      assert.ok(body.includes(text), text);
    }
    const buttons = body.match(/<button[^>]*>.*?<\\/button>/gs);
    const tips = body.match(/<span [^>]*role="tooltip"[^>]*>.*?<\\/span>/gs);
    function checkTooltip(button, text) {
      const ids = button.match(/aria-describedby="([^"]+)"/)[1].split(' ');
      const tip = tips.find(tip => ids.some(id => tip.includes('id="' + id + '"')));
      assert.match(tip, /\\shidden\\b/);
      assert.ok(tip.includes(text));
    }
    const toggles = buttons.filter(button => button.includes('data-theme-toggle'));
    assert.equal(toggles.length, 2);
    for (const toggle of toggles) {
      assert.match(toggle, /type="button"/);
      assert.match(toggle, /aria-label="Dark mode"/);
      assert.equal(toggle.replace(/<[^>]*>/g, '').trim(), '');
      checkTooltip(toggle, 'Dark mode');
    }
    assert.match(toggles[0], /<svg [^>]*aria-hidden="true"[^>]*width="24"[^>]*height="24"/);
    assert.match(toggles[1], /aria-describedby="hint /);
    assert.match(toggles[1], /data-icon="dark"/);
    assert.doesNotMatch(toggles[1], /<svg/);
    const actions = buttons.filter(button => /Confirm|Open|Cancel|Apply/.test(button));
    assert.deepEqual(actions.map(button => button.match(/Confirm|Open|Cancel|Apply/)[0]),
      ['Confirm', 'Open', 'Cancel', 'Apply']);
    assert.match(actions[1], /data-variant="secondary"/);
    assert.match(actions[1], /type="button"/);
    const inputs = body.match(/<input[^>]*>/g);
    const field = name => inputs.find(input => input.includes('name="' + name + '"'));
    assert.match(field('name'), /value="Sample"/);
    assert.match(field('news'), /\\schecked\\b/);
    assert.match(field('alias'), /value="Guest"/);
    assert.match(field('updates'), /\\schecked\\b/);
    assert.match(field('empty'), /value=""/);
    assert.doesNotMatch(field('off'), /\\schecked\\b/);
    assert.match(field('notify'), /role="switch"/);
    assert.match(field('notify'), /\\schecked\\b/);
    assert.match(field('notify'), /value="yes"/);
    assert.doesNotMatch(field('muted'), /\\schecked\\b/);
    assert.match(field('level'), /type="range"/);
    assert.match(field('level'), /value="4"/);
    assert.match(field('zero'), /value="0"/);
    const chip = buttons.find(button => button.includes('Favorites'));
    assert.match(chip, /type="button"/);
    assert.match(chip, /aria-pressed="true"/);
    const link = body.match(/<a [^>]*href="#notes"[^>]*>/);
    assert.match(link[0], /hreflang="en"/);
    checkTooltip(buttons.find(button => button.includes('Help')), 'About this value');
    const messages = body.match(/<span [^>]*role="status"[^>]*>.*?<\\/span>/gs);
    assert.equal(messages.length, 2);
    assert.match(messages[0], /Changes saved/);
    assert.doesNotMatch(messages[0], /Dismiss/);
    assert.match(messages[1], /No action/);
    assert.match(buttons.find(button => button.includes('Dismiss')), /type="button"/);
  `);
  run('npm', 'run', 'check');
  run('npm', 'run', 'build');
  run('node', 'ssr/server.js');
  console.log(`Packed consumer passed: ${pack.filename}`);
} finally {
  rmSync(cwd, { recursive: true, force: true });
}
