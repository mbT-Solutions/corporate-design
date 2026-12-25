import { expect, test } from '@playwright/test';
import { createServer } from 'vite';

let body: string;

test.beforeAll(async () => {
  const server = await createServer({
    cacheDir: 'node_modules/.vite-tests',
    // Match the dev client's HMR snippet markers without starting a second WebSocket server.
    server: { middlewareMode: true, ws: false, watch: null },
  });
  try {
    const { render } = await server.ssrLoadModule('svelte/server');
    const { default: Controls } = await server.ssrLoadModule('/tests/Controls.svelte');
    body = render(Controls).body;
  } finally {
    await server.close();
  }
});

test.beforeEach(async ({ page }) => {
  await page.route('/controls', route => route.fulfill({
    contentType: 'text/html; charset=utf-8', body: `<!doctype html><body>${body}</body>`,
  }));
  await page.goto('/controls');
});

test.afterEach(async ({ page }) => {
  expect(await page.pageErrors()).toEqual([]);
  const messages = await page.consoleMessages();
  expect(messages.filter(message => /hydration|mismatch/i.test(message.text()))).toEqual([]);
});

test('partial group hydrates once and responds to intrinsic width changes', async ({ page }) => {
  const group = page.locator('#partial');
  const buttons = group.getByRole('button');
  await expect(buttons).toHaveText(['Details', 'Back']);
  await page.addScriptTag({ type: 'module', url: '/tests/hydrate.ts' });
  await expect(buttons).toHaveText(['Back', 'Details']);
  await expect(group.locator('[data-variant="primary"]')).toHaveCount(0);
  const action = group.locator('[data-variant="secondary"]');
  for (let i = 0; i < 2; i++) {
    await action.press('Enter');
    await expect(buttons).toHaveText([/LongUnbrokenLabel/, 'Back']);
    await expect(action).toBeFocused();
    expect(await group.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    expect(await action.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    await page.keyboard.press('Enter');
    await expect(buttons).toHaveText(['Back', 'Details']);
    await expect(action).toBeFocused();
  }
});

test('SSR defaults survive hydration, edits and native reset', async ({ page }) => {
  const profile = page.getByRole('form', { name: 'Profile' });
  const values = () => profile.evaluate((form: HTMLFormElement) =>
    Object.fromEntries(new FormData(form))
  );
  const initial = { name: 'Joe', news: 'yes', alias: 'Guest', updates: 'on', empty: '' };
  expect(await values()).toEqual(initial);
  await page.addScriptTag({ type: 'module', url: '/tests/hydrate.ts' });
  await expect(profile.locator('output')).toHaveText('Joe / true');
  expect(await values()).toEqual(initial);
  await page.getByLabel('Name').fill('Edited');
  await page.getByLabel('News').uncheck();
  await page.getByLabel('Alias').fill('New alias');
  await page.getByLabel('Updates').uncheck();
  await expect(profile.locator('output')).toHaveText('Edited / false');
  await profile.getByRole('button', { name: 'Reset' }).click();
  await expect(profile.locator('output')).toHaveText('Joe / true');
  expect(await values()).toEqual({ ...initial, empty: 'Default', off: 'on' });
});

test('switches and sliders hydrate with defaults, keyboard input and reset', async ({ page }) => {
  const filters = page.getByRole('form', { name: 'Filters' });
  const values = () => filters.evaluate((form: HTMLFormElement) =>
    Object.fromEntries(new FormData(form))
  );
  const initial = { notify: 'yes', level: '4', zero: '0', midpoint: '15' };
  const notify = filters.getByRole('switch', { name: 'Notify' });
  const level = filters.getByRole('slider', { name: 'Level' });
  const output = filters.locator('output');
  expect(await values()).toEqual(initial);
  await page.addScriptTag({ type: 'module', url: '/tests/hydrate.ts' });
  await expect(output).toHaveText('true / 4 / 15 / false');
  expect(await values()).toEqual(initial);
  await expect(notify).toHaveId('notify');
  await expect(level).toHaveId('level');
  await expect(filters.getByRole('switch', { name: 'Locked' })).toBeDisabled();
  await expect(filters.getByRole('slider', { name: 'Limit' })).toBeDisabled();
  await notify.press('Space');
  await expect(notify).not.toBeChecked();
  await expect(filters).toContainText('Changed');
  await level.press('ArrowRight');
  await expect(filters).toContainText('Moved');
  await expect(output).toHaveText('false / 6 / 15 / false');
  expect(await values()).toEqual({ level: '6', zero: '0', midpoint: '15' });
  await level.press('End');
  await level.press('ArrowRight');
  await expect(level).toHaveValue('10');
  await level.press('Home');
  await level.press('ArrowLeft');
  await expect(level).toHaveValue('0');
  await filters.getByLabel('Midpoint').press('End');
  await expect(output).toHaveText('false / 0 / 20 / false');
  await filters.getByRole('button', { name: 'Reset' }).click();
  await expect(output).toHaveText('true / 4 / 15 / false');
  expect(await values()).toEqual({ ...initial, muted: 'on', zero: '8' });
});

for (const mode of ['mount', 'hydrate']) {
  test(`slider binding follows native range normalization on ${mode}`, async ({ page }) => {
    const url = mode === 'mount' ? '/tests/hydrate.ts?mount' : '/tests/hydrate.ts';
    await page.addScriptTag({ type: 'module', url });
    const form = page.getByRole('form', { name: 'Range normalization' });
    const slider = form.getByRole('slider');
    const check = async (expected: number) => {
      await expect(slider).toHaveValue(String(expected));
      await expect(form.locator('output')).toHaveText(String(expected));
      expect(await form.evaluate((node: HTMLFormElement) =>
        new FormData(node).get('amount')
      )).toBe(String(expected));
    };
    // At 0..10 with step 2 the browser rounds the initial 7 up to 8.
    await check(8);
    await form.getByText('Lower maximum').click();
    await check(4);
    await form.getByText('Set one').click();
    await check(2);
    await form.getByText('Raise minimum').click();
    await check(3);
    await form.getByText('Change step').click();
    await check(4);
    await slider.press('Home');
    await check(1);
    await form.getByText('Reset').click();
    await check(4);
  });
}

test('range responds to dragging and applies the dragged layer', async ({ page }) => {
  await page.addScriptTag({ type: 'module', url: '/tests/hydrate.ts' });
  const level = page.getByRole('slider', { name: 'Level' });
  await level.press('Home');
  const { x, y, width, height } = (await level.boundingBox())!;
  await page.mouse.move(x + 8, y + height / 2);
  const layer = () => level.evaluate(input => getComputedStyle(input.parentElement!).backgroundColor);
  const hover = await layer();
  await page.mouse.down();
  await page.mouse.move(x + width - 8, y + height / 2, { steps: 5 });
  await expect(level).toHaveValue('10');
  expect(await layer()).not.toBe(hover);
  expect(await level.evaluate(input => {
    const style = getComputedStyle(input);
    return style.getPropertyValue('--layer') === style.getPropertyValue('--cd-state-dragged');
  })).toBe(true);
  await page.mouse.up();
});

test('chip toggles without submitting and text links work by keyboard', async ({ page }) => {
  await page.addScriptTag({ type: 'module', url: '/tests/hydrate.ts' });
  const filters = page.getByRole('form', { name: 'Filters' });
  const chip = filters.getByRole('button', { name: 'Favorites' });
  await expect(chip).toHaveAttribute('aria-pressed', 'false');
  await chip.press('Space');
  await expect(chip).toHaveAttribute('aria-pressed', 'true');
  await expect(chip.getByText('✓')).toBeVisible();
  await expect(filters.locator('output')).toHaveText('true / 4 / 15 / true');
  await chip.press('Enter');
  await expect(chip).toHaveAttribute('aria-pressed', 'false');
  await expect(chip.getByText('✓')).not.toBeVisible();
  await expect(filters).not.toContainText('Submitted');
  await expect(filters.getByRole('button', { name: 'Archived' })).toBeDisabled();
  await chip.press('Tab');
  await expect(filters.getByRole('button', { name: 'Reset' })).toBeFocused();
  const link = filters.getByRole('link', { name: 'Jump to actions' });
  await expect(link).toHaveAttribute('hreflang', 'en');
  await link.press('Enter');
  await expect(page).toHaveURL(/#partial$/);
});

test('tooltip describes one trigger and Escape keeps focus without reopening', async ({ page }) => {
  const help = page.getByRole('button', { name: 'Level help' });
  const tooltip = page.locator('[role="tooltip"]');
  const id = await help.getAttribute('aria-describedby');
  expect(id).toBeTruthy();
  await expect(tooltip).toHaveId(id!);
  await expect(tooltip).toBeHidden();
  await page.addScriptTag({ type: 'module', url: '/tests/hydrate.ts' });
  await expect(help).toHaveAccessibleDescription(
    'The level controls how often notifications are sent.'
  );
  await expect(tooltip).toHaveId(id!);
  await page.getByRole('link', { name: 'Jump to actions' }).press('Tab');
  await expect(help).toBeFocused();
  await expect(tooltip).toBeVisible();
  await help.hover();
  await page.keyboard.press('Escape');
  await expect(tooltip).toBeHidden();
  await expect(help).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(tooltip).toBeVisible();
  await page.mouse.move(0, 0);
  await expect(tooltip).toBeVisible();
  await help.hover();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Show notice' })).toBeFocused();
  expect(await help.evaluate(button => button.matches(':hover'))).toBe(true);
  await expect(tooltip).toBeHidden();
});

test('tooltip stays visible across the gap and fits a narrow viewport', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 480 });
  await page.addScriptTag({ type: 'module', url: '/tests/hydrate.ts' });
  const help = page.getByRole('button', { name: 'Level help' });
  const tooltip = page.getByRole('tooltip');
  await help.hover();
  await expect(tooltip).toBeVisible();
  const box = (await tooltip.boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(320);
  expect(box.y).toBeGreaterThanOrEqual(0);
  expect(box.y + box.height).toBeLessThanOrEqual(480);
  const trigger = (await help.boundingBox())!;
  await page.mouse.move(trigger.x + trigger.width / 2, box.y + box.height / 2, { steps: 20 });
  await expect(tooltip).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(tooltip).toBeHidden();
  await help.hover();
  await expect(tooltip).toBeVisible();
  await page.mouse.move(0, 0);
  await expect(tooltip).toBeHidden();
  await help.hover();
  await expect(tooltip).toBeVisible();
  await page.getByRole('button', { name: 'Show notice' }).focus();
  await expect(tooltip).toBeHidden();
});

test.describe('touch help', () => {
  test.use({ hasTouch: true });

  test('tap opens the tooltip and an outside tap dismisses it', async ({ page }) => {
    await page.addScriptTag({ type: 'module', url: '/tests/hydrate.ts' });
    const help = page.getByRole('button', { name: 'Level help' });
    const tooltip = page.getByRole('tooltip');
    await help.tap();
    await expect(tooltip).toBeVisible();
    await page.getByRole('button', { name: 'Show notice' }).tap();
    await expect(tooltip).toBeHidden();
  });
});

test('snackbar announces only its message and restores focus on dismissal', async ({ page }) => {
  await page.addScriptTag({ type: 'module', url: '/tests/hydrate.ts' });
  const feedback = page.getByRole('region', { name: 'Feedback' });
  const show = feedback.getByRole('button', { name: 'Show notice' });
  const status = feedback.getByRole('status');
  const dismiss = feedback.getByRole('button', { name: 'Dismiss' });
  await expect(status).toBeEmpty();
  await expect(dismiss).toHaveCount(0);
  for (const key of ['Enter', 'Space']) {
    await show.press(key);
    await expect(show).toBeFocused();
    await expect(status).toHaveText('Filters applied.');
    await expect(status.getByRole('button')).toHaveCount(0);
    await page.keyboard.press('Tab');
    await expect(dismiss).toBeFocused();
    await page.keyboard.press(key);
    await expect(status).toBeEmpty();
    await expect(dismiss).toHaveCount(0);
    await expect(show).toBeFocused();
  }
});

test('conditional dialog wraps editable content and restores the opener', async ({ page }) => {
  await page.addScriptTag({ type: 'module', url: '/tests/hydrate.ts' });
  const opener = page.getByRole('button', { name: 'Edit' });
  await opener.press('Enter');
  const editor = page.getByText('Notes');
  const close = page.getByRole('button', { name: 'Close' });
  await expect(editor).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(close).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(editor).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(close).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(editor).toBeFocused();
  await close.press('Enter');
  await expect(page.locator('dialog')).toHaveCount(0);
  await expect(opener).toBeFocused();
});

test('Tab returns to the selected radio and parent dismissal restores focus', async ({ page }) => {
  await page.addScriptTag({ type: 'module', url: '/tests/hydrate.ts' });
  const opener = page.getByRole('button', { name: 'Options' });
  await opener.press('Enter');
  const actions = page.locator('footer button');
  await expect(actions).toHaveText(['Close', 'Review', 'Apply']);
  const close = page.getByRole('button', { name: 'Close' });
  await close.press('Tab');
  await expect(actions.nth(1)).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(actions.last()).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Weekly')).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(actions.last()).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(actions.nth(1)).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(close).toBeFocused();
  await page.addStyleTag({ content: 'dialog { max-width: 220px; }' });
  await expect(actions).toHaveText(['Review', 'Apply', 'Close']);
  const review = (await actions.first().boundingBox())!;
  const apply = (await actions.nth(1).boundingBox())!;
  expect(apply.y).toBeGreaterThan(review.y + review.height);
  await expect(close).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Weekly')).toBeFocused();
  await page.getByRole('button', { name: 'Dismiss from parent' }).press('Enter');
  await expect(page.locator('dialog')).toHaveCount(0);
  await expect(opener).toBeFocused();
});

test('legacy footer wraps through a summary and the checked radio', async ({ page }) => {
  await page.addScriptTag({ type: 'module', url: '/tests/hydrate.ts' });
  const opener = page.getByRole('button', { name: 'Delivery' });
  await opener.press('Enter');
  const close = page.getByRole('button', { name: 'Close' });
  const more = page.locator('summary');
  const standard = page.getByLabel('Standard');
  await expect(close).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(more).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(close).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(more).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await expect(standard).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(close).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(standard).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(more).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(close).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(opener).toBeFocused();
});

for (const [mode, stops] of [
  ['no selection', ['Standard']],
  ['disabled selection', ['Express']],
  ['hidden selection', ['Express']],
  ['different forms', ['Standard', 'Express']],
  ['different names', ['Standard', 'Express']],
] as const) {
  test(`legacy footer radio traversal with ${mode}`, async ({ page }) => {
    await page.addScriptTag({ type: 'module', url: '/tests/hydrate.ts' });
    await page.getByRole('button', { name: 'Delivery' }).press('Enter');
    const close = page.getByRole('button', { name: 'Close' });
    const more = page.locator('summary');
    await more.press('Enter');
    await page.getByLabel('Standard').evaluate((radio: HTMLInputElement, mode) => {
      if (mode === 'no selection') radio.checked = false;
      if (mode === 'disabled selection') radio.disabled = true;
      if (mode === 'hidden selection') radio.hidden = true;
      if (mode === 'different names') radio.name = 'other';
      if (mode === 'different forms') {
        document.querySelector('form[aria-label="Profile"]')!.id = 'profile';
        radio.setAttribute('form', 'profile');
      }
    }, mode);

    for (const name of stops) {
      await page.keyboard.press('Tab');
      await expect(page.getByLabel(name)).toBeFocused();
    }
    await page.keyboard.press('Tab');
    await expect(close).toBeFocused();
    for (const name of [...stops].reverse()) {
      await page.keyboard.press('Shift+Tab');
      await expect(page.getByLabel(name)).toBeFocused();
    }
    await page.keyboard.press('Shift+Tab');
    await expect(more).toBeFocused();
  });
}

test('reverse entry into an unvisited, unselected group starts at the end', async ({ page }) => {
  await page.addScriptTag({ type: 'module', url: '/tests/hydrate.ts' });
  await page.getByRole('button', { name: 'Delivery' }).press('Enter');
  await page.locator('summary').press('Enter');
  await page.getByLabel('Standard').evaluate((radio: HTMLInputElement) => radio.checked = false);
  const close = page.getByRole('button', { name: 'Close' });
  await close.press('Shift+Tab');
  await expect(page.getByLabel('Express')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(close).toBeFocused();
});

test('disabling a focused modal action recovers focus on Close', async ({ page }) => {
  await page.addScriptTag({ type: 'module', url: '/tests/hydrate.ts' });
  const opener = page.getByRole('button', { name: 'Options' });
  await opener.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Preferences' });
  const apply = dialog.getByRole('button', { name: 'Apply' });
  await apply.focus();
  await expect(apply).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(apply).toBeDisabled();
  await expect(dialog.getByRole('button', { name: 'Close' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(dialog.getByRole('button', { name: 'Review' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Weekly')).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(dialog.getByRole('button', { name: 'Review' })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(dialog.getByRole('button', { name: 'Close' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
});
