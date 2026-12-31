import { expect, test, type Locator, type Page } from '@playwright/test';
import tokens from '../../tokens.json' with { type: 'json' };

const title = 'mbT Corporate Design showcase';
const sections = ['palette', 'surfaces', 'typography', 'charts', 'controls', 'status'];

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(title);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText([title]);
});

test.afterEach(async ({ page }) => {
  expect(await page.pageErrors()).toEqual([]);
});

test('native validation, labels, keyboard submission and form reset', async ({ page }) => {
  const field = page.getByRole('textbox', { name: 'Display name' });
  const checkbox = page.getByRole('checkbox', { name: 'Enable notifications' });
  const form = page.getByRole('form', { name: 'Preferences' });
  const status = form.getByRole('status');
  const save = page.getByRole('button', { name: 'Save changes' });
  const values = () => form.evaluate((element: HTMLFormElement) =>
    Object.fromEntries(new FormData(element))
  );

  await page.getByText('Display name').click({ position: { x: 10, y: 8 } });
  await expect(field).toBeFocused();
  await save.click();
  await expect(field).toBeFocused();
  expect(await field.evaluate((input: HTMLInputElement) => input.validity.valueMissing)).toBe(true);
  await field.fill('   ');
  await save.click();
  const mismatch = await field.evaluate((el: HTMLInputElement) => el.validity.patternMismatch);
  expect(mismatch).toBe(true);
  await expect(status).not.toContainText('Demo saved');

  await field.fill('Ada');
  expect(await values()).toEqual({ name: 'Ada', notifications: 'enabled' });
  await page.getByText('Enable notifications').click();
  await expect(checkbox).not.toBeChecked();
  expect(await values()).toEqual({ name: 'Ada' });
  await field.press('Enter');
  await expect(status).toHaveText('Demo saved: Ada · Notifications off');
  await field.press('Tab');
  await expect(checkbox).toBeFocused();
  await expect(checkbox).toHaveCSS('outline-style', 'solid');
  await checkbox.press('Space');
  await expect(checkbox).toBeChecked();
  await save.click();
  await expect(status).toHaveText('Demo saved: Ada · Notifications on');

  await checkbox.uncheck();
  await page.getByRole('button', { name: 'Reset' }).click();
  await expect(status).toHaveText('Defaults restored.');
  await expect(field).toHaveValue('');
  await expect(checkbox).toBeChecked();
  await page.getByRole('button', { name: 'Preview' }).click();
  const dialog = page.getByRole('dialog', { name: 'Preview' });
  await expect(dialog).toContainText('Guest · Notifications on');
  await expect(dialog.getByRole('button', { name: 'Save preview' })).toBeDisabled();
  const close = dialog.getByRole('button', { name: 'Close' });
  await expect(close).toBeFocused();
  for (const key of ['Tab', 'Shift+Tab']) {
    await page.keyboard.press(key);
    await expect(close).toBeFocused();
  }
});

async function checkLayout(container: Locator, row: string[], stacked: boolean, rtl: boolean) {
  const buttons = container.getByRole('button');
  await expect(buttons).toHaveText(stacked ? [...row].reverse() : row);
  const bounds = (await container.boundingBox())!;
  const boxes = await buttons.evaluateAll(nodes => nodes.map(node => {
    const { left, right, top, bottom } = node.getBoundingClientRect();
    return { left, right, top, bottom };
  }));
  for (const [index, box] of boxes.entries()) {
    expect(box.left).toBeGreaterThanOrEqual(bounds.x - 1);
    expect(box.right).toBeLessThanOrEqual(bounds.x + bounds.width + 1);
    if (stacked || index === boxes.length - 1) {
      const endGap = rtl ? box.left - bounds.x : bounds.x + bounds.width - box.right;
      expect(Math.abs(endGap)).toBeLessThan(1);
    }
    if (!index) continue;
    const prev = boxes[index - 1];
    if (stacked) {
      expect(box.top).toBeGreaterThan(prev.bottom);
    } else {
      expect(box.top).toBe(prev.top);
      expect(rtl ? prev.left - box.right : box.left - prev.right).toBeGreaterThan(0);
    }
  }
}

for (const dir of ['ltr', 'rtl']) {
  test(`form order and focus follow available space in ${dir}`, async ({ page }) => {
    await page.evaluate(dir => document.documentElement.dir = dir, dir);
    const group = page.locator('#preferences .actions');
    const row = ['Reset', 'Preview', 'Save changes'];
    const preview = group.getByRole('button', { name: 'Preview' });
    const original = await preview.elementHandle();
    for (const [step, width] of [1280, 320, 1280].entries()) {
      await page.setViewportSize({ width, height: 800 });
      await checkLayout(group, row, width === 320, dir === 'rtl');
      if (step > 0) {
        expect(await original.evaluate(el => el === document.activeElement)).toBe(true);
      }
      await page.getByRole('checkbox', { name: 'Enable notifications' }).focus();
      const buttons = group.getByRole('button');
      for (const index of [0, 1, 2]) {
        await page.keyboard.press('Tab');
        await expect(buttons.nth(index)).toBeFocused();
      }
      for (const index of [1, 0]) {
        await page.keyboard.press('Shift+Tab');
        await expect(buttons.nth(index)).toBeFocused();
      }
      await page.keyboard.press('Tab');
      await expect(preview).toBeFocused();
    }
  });

  test(`preview settles on first open and keeps focus on resize in ${dir}`, async ({ page }) => {
    await page.evaluate(dir => document.documentElement.dir = dir, dir);
    await page.setViewportSize({ width: 320, height: 800 });
    // Both actions can just fit at 320px with some system fonts.
    await page.addStyleTag({
      content: '@media (max-width: 320px) { dialog { max-width: 240px; } }',
    });
    await page.getByLabel('Display name').fill('Lin');
    const opener = page.getByRole('button', { name: 'Preview', exact: true });
    await opener.press('Enter');
    const footer = page.getByRole('dialog', { name: 'Preview' }).locator('footer');
    const save = footer.getByRole('button', { name: 'Save preview' });
    const close = footer.getByRole('button', { name: 'Close' });
    const row = ['Close', 'Save preview'];
    await checkLayout(footer, row, true, dir === 'rtl');
    await expect(save).toBeFocused();
    const original = await save.elementHandle();
    for (const key of ['Tab', 'Shift+Tab']) {
      await page.keyboard.press(key);
      await expect(close).toBeFocused();
      await page.keyboard.press(key);
      await expect(save).toBeFocused();
    }
    for (const width of [1280, 320, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await checkLayout(footer, row, width === 320, dir === 'rtl');
      expect(await original.evaluate(el => el === document.activeElement)).toBe(true);
    }
    await page.keyboard.press('Tab');
    await expect(close).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(save).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(opener).toBeFocused();
  });
}

test('preview is modal, never submits on open and restores keyboard focus', async ({ page }) => {
  const opener = page.getByRole('button', { name: 'Preview', exact: true });
  const dialog = page.getByRole('dialog', { name: 'Preview' });
  const save = dialog.getByRole('button', { name: 'Save preview' });
  const close = dialog.getByRole('button', { name: 'Close' });
  const status = page.locator('#preferences').getByRole('status');
  await page.getByLabel('Display name').fill('Lin');
  await opener.press('Enter');
  await expect(dialog).toBeVisible();
  expect(await dialog.evaluate(element => element.matches(':modal'))).toBe(true);
  await expect(dialog).toContainText('Lin · Notifications on');
  await expect(close).toBeFocused();
  for (const key of ['Tab', 'Shift+Tab']) {
    await page.keyboard.press(key);
    await expect(save).toBeFocused();
    await page.keyboard.press(key);
    await expect(close).toBeFocused();
  }
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
  await expect(status).not.toContainText('Demo saved');

  await opener.press('Space');
  await close.click();
  await expect(opener).toBeFocused();
  await opener.press('Enter');
  await save.click();
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
  await expect(status).toHaveText('Demo saved: Lin · Notifications on');
  await expect(page.locator('.snackbar-example').getByRole('status')).toBeEmpty();
});

test('long names wrap in the preview and confirmation on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const form = page.locator('#preferences');
  const name = 'LongDisplayName'.repeat(12);
  await form.getByRole('textbox').fill(name);
  const preview = form.getByRole('button', { name: 'Preview' });
  await preview.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Preview' });
  await expect(dialog).toContainText(name);
  expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  await dialog.getByRole('button', { name: 'Save preview' }).press('Enter');
  await expect(preview).toBeFocused();
  await expect(form.getByRole('status')).toContainText(name);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('action details are read-only and the state strip adds no tab stops', async ({ page }) => {
  const controls = page.locator('#controls');
  const opener = controls.getByRole('button', { name: 'Action details' });
  const dialog = page.getByRole('dialog', { name: 'Action details' });
  for (const key of ['Escape', 'Enter']) {
    await opener.press('Enter');
    await expect(dialog.getByRole('button')).toHaveText(['Close']);
    const close = dialog.getByRole('button', { name: 'Close' });
    await expect(close).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(close).toBeFocused();
    await page.keyboard.press(key);
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();
  }
  const states = controls.locator('.states');
  await expect(states.getByRole('button')).toHaveCount(1);
  await expect(states.getByRole('button', { name: 'Edit' })).toBeDisabled();
  await expect(states.locator('.caption')).toHaveText([
    '0%', '8%', '12%', '16%', '16%', 'No input',
  ]);
  await expect(states.locator('[data-state="focus"]')).toHaveCSS('outline-style', 'solid');
  const opacities = await states.locator('.layer').evaluateAll(layers =>
    layers.map(layer => Number(getComputedStyle(layer).getPropertyValue('--opacity')))
  );
  expect(opacities).toEqual([0, 0.08, 0.12, 0.16, 0.16]);
});

async function colors(element: Locator, ...tokens: string[]) {
  return element.evaluate((node, names) => {
    const probe = document.createElement('span');
    node.append(probe);
    const result = names.map(name => {
      probe.style.color = `var(${name})`;
      return getComputedStyle(probe).color;
    });
    probe.remove();
    return result;
  }, tokens);
}

async function expectUnobscuredText(label: Locator, value: string) {
  expect(await label.evaluate((node, value) => {
    const text = [...node.childNodes].find(child => child.textContent?.includes(value))!;
    const start = text.textContent!.indexOf(value);
    const range = document.createRange();
    range.setStart(text, start);
    range.setEnd(text, start + value.length);
    const rect = range.getBoundingClientRect();
    return document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2) === node;
  }, value)).toBe(true);
}

for (const theme of ['light', 'dark'] as const) {
  test(`footer links use the link colors in ${theme} mode`, async ({ page }) => {
    if (theme === 'dark') await page.getByRole('button', { name: 'Dark mode' }).click();
    const footer = page.getByRole('contentinfo');
    const [normal, hover] = await colors(footer, '--cd-link', '--cd-link-hover');
    const repository = footer.getByRole('link', { name: 'Repository', exact: true });
    const icon = repository.locator('.account-tree');
    await expect(icon).toHaveCSS('background-color', normal);
    for (const link of await footer.getByRole('link').all()) {
      await expect(link).toHaveCSS('color', normal);
      await link.hover();
      await expect(link).toHaveCSS('color', hover);
    }
    await repository.hover();
    await expect(icon).toHaveCSS('background-color', hover);
  });

  test(`repository icon stays visible in forced ${theme} colors`, async ({ page }) => {
    await page.emulateMedia({ forcedColors: 'active', colorScheme: theme });
    const repository = page.getByRole('link', { name: 'Repository', exact: true });
    const icon = repository.locator('.account-tree');
    const link = await repository.evaluate(node => getComputedStyle(node).color);
    const canvas = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    await expect(icon).toHaveCSS('background-color', link);
    await expect(icon).not.toHaveCSS('background-color', canvas);
  });

  test(`upward help clears the focused range and switch in ${theme} mode`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    if (theme === 'dark') await page.getByRole('button', { name: 'Dark mode' }).click();
    const chart = page.locator('#charts');
    const help = chart.getByRole('button', { name: 'About the target' });
    const tip = chart.getByRole('tooltip');
    const slider = chart.getByRole('slider');
    const label = chart.locator('.slider label');
    const toggle = chart.getByRole('switch', { name: 'Show target' });
    const switchLabel = chart.getByText('Show target', { exact: true });

    for (const enabled of [true, false]) {
      if (!enabled) await toggle.press('Space');
      await expect(slider).toBeEnabled({ enabled });
      await help.evaluate(button => button.scrollIntoView({ block: 'end' }));
      await help.click();
      await expect(help).toBeFocused();
      await expect(tip).toBeVisible();
      const bubble = (await tip.boundingBox())!;
      expect(bubble.y + bubble.height).toBeLessThanOrEqual((await label.boundingBox())!.y);
      await page.keyboard.press('Shift+Tab');
      if (enabled) {
        await expect(slider).toBeFocused();
        await page.keyboard.press('ArrowRight');
        await expect(slider).toHaveAccessibleName('Target: 85%');
        await expect(tip).toBeHidden();
        await expectUnobscuredText(label, '85%');
        await page.keyboard.press('Shift+Tab');
      }
      await expect(toggle).toBeFocused();
      expect(await help.evaluate(button => button.matches(':hover'))).toBe(true);
      await expect(tip).toBeHidden();
      await expectUnobscuredText(label, '85%');
      await expectUnobscuredText(switchLabel, 'Show target');
      expect(await toggle.evaluate((input: HTMLInputElement) => {
        const { x, y, width, height } = input.getBoundingClientRect();
        const thumb = x + width * (input.checked ? 0.75 : 0.25);
        return document.elementFromPoint(thumb, y + height / 2) === input;
      })).toBe(true);
    }
  });

  test(`chart controls update labels, colors and the target in ${theme} mode`, async ({ page }) => {
    if (theme === 'dark') await page.getByRole('button', { name: 'Dark mode' }).click();
    await page.setViewportSize({ width: 320, height: 800 });
    await page.getByRole('link', { name: 'Charts', exact: true }).click();
    const chart = page.locator('#charts');
    const figure = chart.getByRole('figure');
    const bars = figure.locator('.chart-bar');
    const steps = theme === 'light' ? [500, 300, 700] : [400, 300, 600];
    const expected = await colors(figure, ...steps.map(step => `--cd-gray-${step}`),
      '--md-sys-color-tertiary');
    await expect(figure.locator('.value')).toHaveText(['64%', '83%', '71%', '92%']);
    await expect(figure.locator('.row').last()).toContainText('Q4 · latest');
    for (const [i, color] of expected.entries()) {
      await expect(bars.nth(i)).toHaveCSS('background-color', color);
    }
    const chip = chart.getByRole('button', { name: 'Highlight latest' });
    await chip.press('Space');
    await expect(chip).toHaveAttribute('aria-pressed', 'false');
    await expect(bars.last()).toHaveCSS('background-color', expected[0]);
    await chip.click();
    await expect(bars.last()).toHaveCSS('background-color', expected[3]);

    const toggle = chart.getByRole('switch', { name: 'Show target' });
    const slider = chart.getByRole('slider');
    const marker = figure.locator('.marker');
    const track = figure.locator('.track').first();
    const assertTarget = async (target: number) => {
      await expect(slider).toHaveValue(String(target));
      await expect(slider).toHaveAccessibleName(`Target: ${target}%`);
      await expect(figure).toContainText(`Target ${target}%`);
      const { x, width } = (await track.boundingBox())!;
      expect(Math.abs((await marker.boundingBox())!.x - x - width * target / 100)).toBeLessThan(1);
    };
    await assertTarget(80);
    await slider.press('ArrowRight');
    await assertTarget(85);
    await toggle.press('Space');
    await expect(slider).toBeDisabled();
    await expect(marker).toHaveCount(0);
    await expect(figure).not.toContainText('Target');
    await toggle.press('Space');
    await assertTarget(85);
    await slider.press('Home');
    await assertTarget(0);
    const { x, y, width, height } = (await slider.boundingBox())!;
    await page.mouse.move(x + 8, y + height / 2);
    await page.mouse.down();
    await page.mouse.move(x + width / 2, y + height / 2, { steps: 6 });
    await page.mouse.up();
    await assertTarget(50);
    await slider.press('End');
    await assertTarget(100);

    const help = chart.getByRole('button', { name: 'About the target' });
    await help.focus();
    const tip = chart.getByRole('tooltip');
    await expect(tip).toBeVisible();
    await expect(help).toHaveAccessibleDescription(await tip.innerText());
    const bubble = (await tip.boundingBox())!;
    const range = (await chart.locator('.slider label').boundingBox())!;
    expect(bubble.y >= range.y + range.height || bubble.y + bubble.height <= range.y).toBe(true);
    const [surface, text] = await colors(chart, '--md-sys-color-inverse-surface',
      '--md-sys-color-inverse-on-surface');
    await expect(tip.locator('span')).toHaveCSS('background-color', surface);
    await expect(tip.locator('span')).toHaveCSS('color', text);
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(320);
    await page.keyboard.press('Escape');
    await expect(tip).toBeHidden();
    await expect(help).toBeFocused();
    await expect(page.locator('#preferences').getByRole('textbox')).toHaveValue('');
  });

  test(`feedback has distinct announcements and inverse actions in ${theme}`, async ({ page }) => {
    if (theme === 'dark') await page.getByRole('button', { name: 'Dark mode' }).click();
    const feedback = page.locator('#status');
    const example = feedback.locator('.alert-example');
    const select = example.getByRole('combobox', { name: 'Alert type' });
    for (const [status, message] of [
      ['success', 'Report uploaded'], ['warning', 'Storage is almost full'],
      ['error', 'Upload failed'], ['info', 'Reports are available'],
    ]) {
      await select.selectOption(status);
      const role = status === 'error' ? 'alert' : 'status';
      const region = example.getByRole(role);
      await expect(region).toContainText(message);
      await expect(example.getByRole(role === 'alert' ? 'status' : 'alert')).toHaveCount(0);
      const prefix = status === 'error' ? '--md-sys-color' : '--cd';
      const [surface, text] = await colors(example, `${prefix}-${status}-container`,
        `${prefix}-on-${status}-container`);
      await expect(region).toHaveCSS('background-color', surface);
      await expect(region).toHaveCSS('color', text);
    }

    const snackbar = feedback.locator('.snackbar-example');
    const show = snackbar.getByRole('button', { name: 'Show snackbar' });
    const dismiss = snackbar.getByRole('button', { name: 'Dismiss' });
    const notice = snackbar.getByRole('status');
    const [surface, text, accent] = await colors(snackbar, '--md-sys-color-inverse-surface',
      '--md-sys-color-inverse-on-surface', '--md-sys-color-inverse-primary');
    for (const width of [1280, 320]) {
      await page.setViewportSize({ width, height: 800 });
      await show.press('Enter');
      await expect(show).toBeFocused();
      await expect(notice).toHaveText('Your report is ready.');
      await expect(snackbar.locator('div')).toHaveCSS('background-color', surface);
      await expect(notice).toHaveCSS('color', text);
      await expect(dismiss).toHaveCSS('color', text);
      await expect(dismiss).toHaveCSS('text-decoration-color', accent);
      await page.keyboard.press('Tab');
      await expect(dismiss).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(notice).toBeEmpty();
      await expect(dismiss).toHaveCount(0);
      await expect(show).toBeFocused();
    }
  });
}

for (const width of [320, 1280]) {
  test(`footer follows content and aligns links at ${width}px`, async ({ page }) => {
    const height = 800;
    await page.setViewportSize({ width, height });
    const footer = page.getByRole('contentinfo');
    const impressum = footer.getByRole('link', { name: 'Impressum', exact: true });
    const repository = footer.getByRole('link', { name: 'Repository', exact: true });
    await expect(footer).not.toBeInViewport();
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect(footer).toBeInViewport({ ratio: 1 });
    await expect(impressum).toBeVisible();
    await expect(impressum).toHaveText('Impressum');
    await expect(impressum).toHaveAttribute('href', 'https://mbtdi.com/impressum');
    await expect(impressum).not.toHaveAttribute('target');
    await expect(repository).toHaveAttribute('href',
      'https://github.com/mbT-Solutions/corporate-design');
    await expect(repository).toHaveAttribute('target', '_blank');
    await expect(repository).toHaveAttribute('rel', /\bnoopener\b/);
    await expect(repository).toHaveText('');
    const icon = repository.locator('[aria-hidden="true"] .account-tree');
    await expect(icon).toBeVisible();
    expect(await icon.boundingBox()).toMatchObject({ width: 24, height: 24 });
    const mask = await icon.evaluate(node => getComputedStyle(node).maskImage);
    const url = mask.match(/^url\("(data:image\/svg\+xml.+)"\)$/);
    expect(url).not.toBeNull();
    await page.evaluate(async src => {
      const image = new Image();
      image.src = src;
      await image.decode();
    }, url![1]);
    await impressum.press('Tab');
    await expect(repository).toBeFocused();
    await expect(repository).toHaveCSS('outline-style', 'solid');

    const main = (await page.getByRole('main').boundingBox())!;
    const left = (await impressum.boundingBox())!;
    const right = (await repository.boundingBox())!;
    expect(right).toMatchObject({ width: 44, height: 44 });
    expect(Math.abs(left.x - main.x)).toBeLessThan(1);
    expect(Math.abs(right.x + right.width - main.x - main.width)).toBeLessThan(1);
    expect((await footer.boundingBox())!.y).toBeGreaterThanOrEqual(main.y + main.height);
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(width);

    await page.addStyleTag({ content: 'main.wrap > * { display: none }' });
    await page.evaluate(() => window.scrollTo(0, 0));
    const short = (await footer.boundingBox())!;
    expect(Math.abs(short.y + short.height - height)).toBeLessThanOrEqual(1);
  });

  test(`theme icon and tooltip show the next theme at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    const header = page.getByRole('banner');
    const toggle = header.getByRole('button');
    const icon = toggle.locator('svg');
    const tip = header.getByRole('tooltip');
    const nav = header.getByRole('navigation');
    const checkTarget = async (label: string) => {
      await expect(toggle).toHaveAccessibleName(label);
      await expect(toggle).toHaveAccessibleDescription(label);
      await expect(toggle).toHaveText('');
      await expect(tip).toBeVisible();
      await expect(tip).toHaveText(label);
      await expect(icon.locator('circle')).toHaveCount(label === 'Light mode' ? 1 : 0);
    };

    await expect(toggle).toHaveCSS('border-width', '0px');
    await expect(icon).toHaveAttribute('aria-hidden', 'true');
    expect(await toggle.boundingBox()).toMatchObject({ width: 44, height: 44 });
    expect(await icon.boundingBox()).toMatchObject({ width: 24, height: 24 });
    await expect(tip).toBeHidden();
    await toggle.hover();
    await checkTarget('Dark mode');
    await page.keyboard.press('Escape');
    await expect(tip).toBeHidden();
    await page.mouse.move(0, 0);

    if (width === 1280) await nav.getByRole('link').last().focus();
    await page.keyboard.press('Tab');
    await expect(toggle).toBeFocused();
    await expect(toggle).toHaveCSS('outline-style', 'solid');
    await checkTarget('Dark mode');
    await page.keyboard.press('Space');
    await checkTarget('Light mode');
    await page.keyboard.press('Escape');
    await expect(tip).toBeHidden();
    await expect(toggle).toBeFocused();
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(toggle).toHaveAccessibleName('Light mode');
    await toggle.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await checkTarget('Dark mode');

    const bubble = (await tip.boundingBox())!;
    const button = (await toggle.boundingBox())!;
    if (width === 320) {
      expect(bubble.x + bubble.width).toBeLessThanOrEqual(button.x);
      expect(bubble.y + bubble.height).toBeLessThanOrEqual((await nav.boundingBox())!.y);
    } else {
      expect(bubble.y).toBeGreaterThanOrEqual(button.y + button.height);
    }
    await nav.getByRole('link', { name: 'Surfaces' }).click();
    await expect(page).toHaveURL(/#surfaces$/);
    await expect(tip).toBeHidden();
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  });
}

test('theme persists, updates palette and uses paired status and CTA colors', async ({ page }) => {
  const palette = page.locator('[data-role="primary"] code');
  const light = await palette.innerText();
  const fixed = page.locator('[data-role="primary-fixed"] code');
  const fixedValue = await fixed.innerText();
  const anchors = page.locator('[data-anchor] code');
  const anchorValues = Object.values(tokens.brand).flatMap(color =>
    typeof color === 'string' ? [] : [color.hex]
  );
  for (const theme of ['light', 'dark']) {
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    await expect(anchors).toHaveText(anchorValues);
    await expect(fixed).toHaveText(fixedValue);
    const roles = page.locator('[data-role]');
    await expect(roles).toHaveCount(8);
    const roleMatches = await roles.evaluateAll(items => {
      const style = getComputedStyle(document.documentElement);
      return items.every(item => {
        const role = item.getAttribute('data-role');
        const color = style.getPropertyValue(`--md-sys-color-${role}`).trim().toUpperCase();
        const probe = document.createElement('span');
        item.append(probe);
        probe.style.color = color;
        const expected = getComputedStyle(probe).color;
        const hex = item.querySelector('code')!.textContent!;
        probe.style.color = hex;
        const matches = /^#[0-9A-F]{6}$/.test(hex) && getComputedStyle(probe).color === expected &&
          getComputedStyle(item.querySelector('.fill')!).backgroundColor === expected;
        probe.remove();
        return matches;
      });
    });
    expect(roleMatches).toBe(true);
    const primary = 'button[data-variant="primary"]';
    await expect(page.locator('#preferences').locator(primary)).toHaveText(['Save changes']);
    const preview = page.locator('dialog').filter({ hasText: 'Save preview' });
    await expect(preview.locator(primary)).toHaveText(['Save preview']);
    await expect(page.locator('.badges span')).toHaveText(['Success', 'Warning', 'Error', 'Info']);
    const pairs = await page.evaluate(() => {
      const root = getComputedStyle(document.documentElement);
      const probe = document.createElement('span');
      document.body.append(probe);
      const token = (name: string) => {
        probe.style.color = root.getPropertyValue(name);
        return getComputedStyle(probe).color;
      };
      const paired = (element: Element, family: string, role: string) => {
        const style = getComputedStyle(element);
        return style.backgroundColor === token(`${family}-${role}`) &&
          style.color === token(`${family}-on-${role}`);
      };
      const badges = [...document.querySelectorAll('.badges span')];
      const primary = document.querySelectorAll('button[data-variant="primary"]');
      const secondary = document.querySelector('#preferences button[data-variant="secondary"]')!;
      const reset = document.querySelector('#preferences button[data-variant="neutral"]')!;
      const neutral = getComputedStyle(reset);
      return badges.every(badge => {
        const status = badge.textContent.trim().toLowerCase();
        return paired(badge, status === 'error' ? '--md-sys-color' : '--cd', `${status}-container`);
      }) && [...primary].every(button => paired(button, '--md-sys-color', 'tertiary'))
        && paired(secondary, '--md-sys-color', 'primary')
        && neutral.backgroundColor === getComputedStyle(probe).backgroundColor
        && neutral.color === token('--md-sys-color-primary')
        && neutral.borderColor === token('--md-sys-color-outline')
        && paired(document.querySelector('nav [aria-current]')!, '--md-sys-color', 'tertiary');
    });
    expect(pairs).toBe(true);
    if (theme === 'light') {
      await page.getByRole('button', { name: 'Dark mode' }).click();
      await expect(palette).not.toHaveText(light);
      expect(await page.evaluate(() => localStorage.getItem('cd-theme'))).toBe('dark');
      await page.reload();
      await expect(page.getByRole('button', { name: 'Light mode' })).toBeVisible();
      await expect(palette).not.toHaveText(light);
    }
  }
});

async function paintedContrast(control: Locator) {
  // Computed backgroundColor alone misses inset shadows. Sample the painted label backdrop.
  const png = (await control.screenshot()).toString('base64');
  return control.evaluate(async (element, png) => {
    const image = new Image();
    image.src = `data:image/png;base64,${png}`;
    await image.decode();
    const context = document.createElement('canvas').getContext('2d')!;
    const luminance = () => {
      const [r, g, b] = Array.from(context.getImageData(0, 0, 1, 1).data, byte => {
        const c = byte / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    // Inside the left padding, clear of the border, icon and text.
    context.drawImage(image, 10, Math.floor(image.height / 2), 1, 1, 0, 0, 1, 1);
    const background = luminance();
    context.fillStyle = getComputedStyle(element).color;
    context.fillRect(0, 0, 1, 1);
    const text = luminance();
    return (Math.max(background, text) + 0.05) / (Math.min(background, text) + 0.05);
  }, png);
}

test('active link and CTA retain AA contrast on focus and press', async ({ page }) => {
  for (const theme of ['light', 'dark']) {
    if (theme === 'dark') await page.getByRole('button', { name: 'Dark mode' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    const active = page.locator('nav [aria-current]');
    const cta = page.getByRole('button', { name: 'Save changes' });
    for (const control of [active, cta]) {
      await page.keyboard.press('Tab');
      // Tabbing from the theme toggle scrolls back to the first inline link.
      if (control === active) await expect(active).toHaveText('Palette');
      await control.focus();
      await expect(control).toHaveCSS('outline-style', 'solid');
      expect(await paintedContrast(control)).toBeGreaterThanOrEqual(4.5);
      await control.hover();
      await page.mouse.down();
      expect(await control.evaluate(element => element.matches(':active'))).toBe(true);
      expect(await paintedContrast(control)).toBeGreaterThanOrEqual(4.5);
      await page.mouse.move(0, 0);
      await page.mouse.up();
    }
  }
});

async function expectBelowMasthead(target: Locator) {
  const header = target.page().getByRole('banner');
  await expect(target).toBeInViewport({ ratio: 1 });
  const bar = (await header.boundingBox())!;
  expect(bar.y).toBe(0);
  expect((await target.boundingBox())!.y).toBeGreaterThanOrEqual(bar.y + bar.height + 4);
}

async function expectPaletteStart(page: Page) {
  await expectBelowMasthead(page.locator('#palette > p'));
  await expectBelowMasthead(page.locator('[data-anchor] .fill').first());
}

test('direct fragments, unknown hashes and inline links keep a single current section',
  async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    const active = page.locator('nav [aria-current="location"]');
    await page.goto('/?direct#surfaces');
    await expect(active).toHaveText(['Surfaces']);
    await expectBelowMasthead(page.locator('#surfaces h2'));
    await page.goto('/#unknown');
    await expect(active).toHaveText(['Palette']);
    const link = page.locator('#palette').getByRole('link', { name: 'status colors' });
    await expect(link).toHaveCSS('text-decoration-line', 'underline');
    const rest = await link.evaluate(element => getComputedStyle(element).color);
    await link.hover();
    await expect(link).not.toHaveCSS('color', rest);
    await page.mouse.move(0, 0);
    await page.keyboard.press('Tab');
    await link.focus();
    await expect(link).toHaveCSS('outline-style', 'solid');
    await link.press('Enter');
    await expect(active).toHaveText(['Status']);
    await expect(active).toBeInViewport({ ratio: 1 });
    await expectBelowMasthead(page.locator('#status h2'));
    await page.locator('#controls').getByRole('link', { name: 'chart target' }).click();
    await expect(active).toHaveText(['Charts']);
    await expect(active).toBeInViewport({ ratio: 1 });
    await expectBelowMasthead(page.locator('#charts h2'));
  });

for (const width of [320, 1280]) {
  test(`scrolling tracks each section without changing history at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1050 });
    await page.goto(`/?scroll=${width}#charts`);
    const active = page.locator('nav [aria-current]');
    await expect(active).toHaveText(['Charts']);
    const historyEntry = () => page.evaluate(() => [location.href, history.length]);
    const initial = await historyEntry();
    for (const id of [...sections, ...sections.slice(0, -1).reverse()]) {
      if (id === 'palette') await page.evaluate(() => window.scrollTo(0, 0));
      else if (id === 'status') {
        await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      } else {
        await page.locator(`#${id}`).evaluate(section => {
          const margin = parseFloat(getComputedStyle(section).scrollMarginTop);
          window.scrollBy(0, section.getBoundingClientRect().top - margin + 32);
        });
      }
      await expect(active).toHaveAttribute('href', `#${id}`);
      await expect(active).toHaveAttribute('aria-current', 'location');
      await expect(active).toBeInViewport({ ratio: 1 });
      expect(await historyEntry()).toEqual(initial);
      if (id === 'status') {
        // A shorter viewport moves the bottom away without moving the reader.
        const bottom = await page.evaluate(() => scrollY);
        await page.setViewportSize({ width, height: 900 });
        await expect(active).toHaveText(['Controls']);
        expect(await page.evaluate(() => scrollY)).toBe(bottom);
      }
    }

    // The URL still ends in #charts. A repeated jump need not fire hashchange.
    await page.locator('nav [href="#charts"]').click();
    await expect(active).toHaveText(['Charts']);
    await expectBelowMasthead(page.locator('#charts h2'));

    // Isolate reflow from browser scroll anchoring. The hash must not pull us back.
    await page.addStyleTag({ content: 'html { overflow-anchor: none; }' });
    const y = await page.evaluate(() => scrollY);
    const scale = page.locator('#typography details');
    await scale.evaluate((element: HTMLDetailsElement) => element.open = true);
    await expect(active).toHaveText(['Typography']);
    expect(await page.evaluate(() => scrollY)).toBe(y);
    await scale.evaluate((element: HTMLDetailsElement) => element.open = false);
    await expect(active).toHaveText(['Charts']);
    expect(await page.evaluate(() => scrollY)).toBe(y);
  });
}

test('scrolling preserves keyboard focus and reveals the current link on exit', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  const toggle = page.getByRole('banner').getByRole('button');
  await toggle.click();
  await page.keyboard.press('Tab');
  const palette = page.locator('nav [href="#palette"]');
  await expect(palette).toBeFocused();
  const y = await page.evaluate(() => {
    window.scrollTo(0, document.documentElement.scrollHeight);
    return scrollY;
  });
  const active = page.locator('nav [aria-current]');
  await expect(active).toHaveText(['Status']);
  await expect(palette).toBeFocused();
  await expect(palette).toBeInViewport({ ratio: 1 });
  await page.keyboard.press('Shift+Tab');
  await expect(toggle).toBeFocused();
  await expect(active).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => scrollY)).toBe(y);
});

test('tabbing through sticky links preserves the reading position', async ({ page }) => {
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: width === 320 ? 640 : 790 });
    await page.goto(`/?width=${width}#controls`);
    await expectBelowMasthead(page.getByRole('heading', { name: 'Form controls' }));
    const nav = page.getByRole('navigation');
    const y = await page.evaluate(() => scrollY);
    await page.getByRole('banner').getByRole('button').click();
    for (const id of width === 320 ? sections : [...sections].reverse()) {
      await page.keyboard.press(width === 320 ? 'Tab' : 'Shift+Tab');
      const link = nav.locator(`[href="#${id}"]`);
      await expect(link).toBeFocused();
      const row = (await nav.boundingBox())!;
      const box = (await link.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(row.x + 4);
      expect(box.x + box.width).toBeLessThanOrEqual(row.x + row.width - 4);
      expect(await page.evaluate(() => scrollY)).toBe(y);
    }
  }
});

test('reverse tab clears the sticky header', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  const field = page.getByRole('textbox', { name: 'Display name' });
  await page.getByRole('checkbox', { name: 'Enable notifications' }).focus();
  // Leave the previous control partly behind the header before tabbing back.
  await field.evaluate(input => {
    const bottom = document.querySelector('header')!.getBoundingClientRect().bottom;
    window.scrollBy(0, input.getBoundingClientRect().top - bottom + 12);
  });
  await page.keyboard.press('Shift+Tab');
  await expect(field).toBeFocused();
  await expectBelowMasthead(field);
});

for (const theme of ['light', 'dark']) {
  test(`a taller header only realigns an anchored section in ${theme}`, async ({ page }) => {
    if (theme === 'dark') await page.getByRole('button', { name: 'Dark mode' }).click();
    const swatch = page.locator('[data-anchor] .fill').first();
    const resizes = [[568, 320, 320, 568], [521, 640, 520, 640], [640, 360, 360, 640]];
    const resize = async (width: number, height: number) => {
      await page.setViewportSize({ width, height });
      // Let the header observer run before checking the scroll position.
      await page.evaluate(() => new Promise<void>(resolve =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      ));
    };
    for (const [width, height, nextWidth, nextHeight] of resizes) {
      await resize(width, height);
      await page.goto(`/?width=${width}#palette`);
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      await expectPaletteStart(page);
      await resize(nextWidth, nextHeight);
      await expectPaletteStart(page);

      if (width === 640) {
        // A link jump can also cause a scroll event during rotation.
        await resize(width, height);
        await page.locator('nav [href="#status"]').click();
        await page.locator('nav [href="#palette"]').click();
        await expect(page.locator('nav [aria-current]')).toHaveText('Palette');
        await expectPaletteStart(page);
        await resize(nextWidth, nextHeight);
        await expectPaletteStart(page);
      }

      await resize(width, height);
      await page.locator('nav [href="#palette"]').click();
      await page.evaluate(() => window.scrollBy(0, 200));
      await resize(nextWidth, nextHeight);
      expect((await swatch.boundingBox())!.y).toBeLessThan(0);
    }
  });
}

for (const width of [320, 768, 1280]) {
  test(`section navigation follows hash history at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    const nav = page.getByRole('navigation', { name: 'Showcase sections' });
    const bar = (await page.locator('.bar').boundingBox())!;
    const brand = (await page.locator('.brand').boundingBox())!;
    const toggle = (await page.getByRole('banner').getByRole('button').boundingBox())!;
    const row = (await nav.boundingBox())!;
    expect(brand.x).toBeCloseTo(bar.x);
    expect(toggle.x + toggle.width).toBeCloseTo(bar.x + bar.width);
    if (width === 320) {
      expect(row.y).toBeGreaterThanOrEqual(toggle.y + toggle.height);
    } else {
      expect(row.x).toBeGreaterThan(brand.x + brand.width);
      expect(row.x + row.width).toBeLessThan(toggle.x);
    }
    const active = nav.locator('[aria-current]');
    await expect(active).toHaveCount(1);
    await expect(active).toHaveText('Palette');
    const links = nav.getByRole('link');
    expect(await links.evaluateAll(nodes => nodes.map(node => node.getAttribute('href'))))
      .toEqual(sections.map(id => `#${id}`));
    for (const id of sections) {
      await nav.locator(`[href="#${id}"]`).click();
      await expect(active).toHaveAttribute('aria-current', 'location');
      await expect(active).toHaveAttribute('href', `#${id}`);
      await expect(page.locator(`#${id}`)).toBeInViewport();
      if (id === 'palette') await expectPaletteStart(page);
      else await expectBelowMasthead(page.locator(`#${id} h2`).first());
    }
    await nav.getByRole('link', { name: 'Controls' }).press('Enter');
    await expect(page).toHaveURL(/#controls$/);
    await expect(active).toHaveText('Controls');
    await expect(page.locator('#controls')).toBeInViewport();
    await nav.getByRole('link', { name: 'Status' }).click();
    await expect(active).toHaveText('Status');
    await page.goBack();
    await expect(active).toHaveText('Controls');
    await expectBelowMasthead(page.getByRole('heading', { name: 'Form controls' }));
    await page.goForward();
    await expect(active).toHaveText('Status');
    await expectBelowMasthead(page.locator('#status h2'));
    await nav.getByRole('link', { name: 'Palette' }).click();
    await expect(active).toHaveText('Palette');
    await expectPaletteStart(page);
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(width);
  });

  test(`foundation scales fit both themes at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    const palette = page.locator('#palette');
    const intro = palette.locator(':scope > p');
    await expect(intro).toHaveText('These colors are the foundation of the design.');
    const heading = (await page.locator('h1').boundingBox())!;
    const copy = (await intro.boundingBox())!;
    const swatches = (await palette.locator('.anchors').boundingBox())!;
    const gap = swatches.y - copy.y - copy.height;
    expect(gap).toBeGreaterThan(0);
    expect(gap).toBeLessThan(copy.y - heading.y - heading.height);
    await expect(palette.locator('[data-anchor]')).toHaveCount(5);
    for (const [family, steps] of Object.entries(tokens.ramps)) {
      if (family === 'ramp_comments') continue;
      await expect(palette.locator(`[data-ramp="${family}"] li`)).toHaveText(Object.keys(steps));
    }
    await expect(page.locator('.containers li')).toHaveCount(5);
    await expect(page.locator('.elevations li')).toHaveCount(6);
    await expect(page.locator('.corners li')).toHaveCount(7);
    await expect(page.locator('.corners li').last()).toContainText('Pill');
    await page.locator('#typography summary').press('Enter');
    const metrics = await page.locator('[data-type]').evaluateAll(items => items.map(item => {
      const style = getComputedStyle(item.querySelector('span')!);
      return [item.dataset.type, style.fontSize, style.lineHeight, style.letterSpacing];
    }));
    expect(metrics).toEqual(Object.entries(tokens.typography.styles).map(
      ([role, { size, line, tracking }]) =>
        [role, `${size}px`, `${line}px`, tracking ? `${tracking}px` : 'normal']
    ));
    for (const theme of ['light', 'dark']) {
      if (theme === 'dark') await page.getByRole('button', { name: 'Dark mode' }).click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scrollWidth).toBeLessThanOrEqual(width);
      const unpainted = await page.locator('#palette .fill, #surfaces .fill, .shape')
        .evaluateAll(items => items.filter(item => {
          const fill = getComputedStyle(item).backgroundColor;
          return fill === getComputedStyle(document.documentElement).backgroundColor;
        }).length);
      expect(unpainted).toBe(0);
    }
  });
}
