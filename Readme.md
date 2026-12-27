# Corporate Design — Svelte + Material 3

> ⚠&#xFE0F; This project contains significant AI-generated code. Runtime behavior is not yet
> battle-tested. Use at your own risk.

Color world: **Jet Black · Anthracite Grey · Traffic White** with **Pure Orange** as the only accent
color and **Signal Blue** reserved for info/status.

Two targets: **Svelte / SvelteKit** with native Svelte components or optional
[`@material/web`](https://github.com/material-components/material-web), and **Android apps using
Jetpack Compose Material 3**. Light is the CSS fallback (`:root`). The first visit follows the OS
preference (`prefers-color-scheme`), later visits the stored choice. Dark mode uses `data-theme` on
`<html>` (web) or the `darkTheme` parameter (Android).

| File                      | Purpose                                                                                                                                           |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tokens.json`             | **Single source of truth**: brand anchors, ramps, roles, semantic colors, typography, shapes, elevation                                           |
| `templates/*.kt`          | Kotlin sources for the theme wrapper, actions and other controls                                                                                   |
| `generate.py`             | Generates CSS, Kotlin and the key-token table. `--check` verifies sync and contrast without writing                                               |
| `tokens.css`              | Material 3 system tokens (`--md-sys-color-*`) for light and dark — except the intentionally omitted `surface-tint` — plus brand anchors and ramps |
| `svelte/`                 | Private Svelte 5 package with typed components, theme and tokens                                                                                  |
| `svelte/src/lib/theme.ts` | Svelte store: `initTheme()` applies `data-theme` to `<html>`, persists the choice, reads the system pref                                          |
| `android/CdColor.kt`      | The same tokens as Compose `ColorScheme`s (`CdLightColors`, `CdDarkColors`) plus brand/ramp constants                                             |
| `android/CdType.kt`       | `CdTypography` — the typescale (`FontFamily.Default` maps to Roboto; swap in one place)                                                           |
| `android/CdShape.kt`      | `CdShapes` — the corner-radius scale                                                                                                              |
| `android/CdSemantic.kt`   | Success/warning/info/link colors — outside the M3 `ColorScheme`, via `cdSemanticColors()` / `LocalCdSemanticColors`                               |
| `android/CdTheme.kt`      | `CdTheme()` composable — the `theme.ts` analog: system dark mode by default, override via `darkTheme`                                             |
| `android/CdActions.kt`    | `CdButton`, `CdActionPriority` and responsive `CdActionGroup`                                                                                     |
| `android/CdComponents.kt` | Switch, slider, filter chip, snackbar host, tooltip and inline link styles                                                                          |
| `android/CdForms.kt`      | Text field, checkbox, radio controls, menu, select, date and time pickers, search and segmented buttons                                              |
| `android/CdFeedback.kt`   | Card, badge, alert, dialog, modal bottom sheet, progress indicators, loading and empty states                                                        |
| `android/CdNavigation.kt` | Navigation bar and rail, tabs, icon button, floating action button and theme toggle                                                                 |

Brand anchors (original RAL codes — do not modify): RAL 9005 `#0A0A0A`, RAL 7016 `#383E42`, RAL 9016
`#F1F0EA`, RAL 2004 `#E75B12`, RAL 5005 `#005387`.

---

## Action hierarchy

Choose by task, not by Material color name:

| Action | Use | Material styling |
| --- | --- | --- |
| Primary | Main commitment, such as Save | Orange `tertiary` with black `on-tertiary` |
| Secondary (default) | Supporting action, such as Preview | `primary` / `on-primary` |
| Neutral | Close, cancel or reset | Outlined, with `primary` text |

Use **zero or one primary action per independent active task**, not one per group. A modal
is a separate task while the page behind it is inert. A read-only dialog can have just Close.
Use secondary or neutral buttons for repeated actions such as Edit on each list item.
Preserve the order of navigation links and separate destructive actions from the main group.
These are authoring rules, not a global runtime count.

Align actions to the logical end. In a row, use **neutral → secondary → primary** in reading
order. RTL mirrors the row, putting the primary on the left. When the buttons and gaps do not
fit, stack **primary → secondary → neutral** from top to bottom. Omit unused priorities.
Reading and keyboard order follow the layout. Do not reverse only the visuals or force Tab order.

## Svelte 5 components

Build the private `@mbt/corporate-design-svelte` package **before installing or packing** it. From
this repository with Node.js 22.12+ and npm:

```bash
npm --prefix svelte install
npm --prefix svelte run build
```

The build packages `svelte/src/lib/` first, then copies the root `tokens.css` directly to
`svelte/build/tokens.css`.

In a Svelte app (peer dependency `svelte@^5.46.4`), run `npm install ../corporate-design/svelte`
with the correct relative path. The default npm link picks up rebuilds. In Vite, add
`resolve: { dedupe: ['svelte'] }` for a single runtime. If you restrict `server.fs.allow`, include
the package's `svelte/build` directory. After changing components, the theme or root tokens, rebuild
`svelte` and restart the app. For a standalone copy, run `npm pack` inside `svelte/` and install the
resulting `.tgz` in the app. Repack and reinstall to refresh that copy. No registry publication is
needed.

Import CSS once and initialize the theme once on the client. For example, in a root SvelteKit
layout:

```svelte
<script lang="ts">
  import { onMount, type Snippet } from 'svelte';
  import '@mbt/corporate-design-svelte/tokens.css';
  import { initTheme, ThemeToggle } from '@mbt/corporate-design-svelte';

  let { children }: { children: Snippet } = $props();
  onMount(() => { initTheme(); });
</script>

<ThemeToggle />
{@render children()}
```

`<ThemeToggle />` is an icon-only button. Its 24px moon or sun shows the theme you can switch
to. The borderless button keeps a 44px touch target. Its accessible label and tooltip update
between “Dark mode” and “Light mode”. Supply an `icon(next)` snippet to replace the built-in
icon. It receives the target theme (`'dark'` or `'light'`).

For plain Svelte, call `initTheme()` before mounting. The package root and
`@mbt/corporate-design-svelte/theme` share the same `theme`, `initTheme`, `toggleTheme` and
`setTheme`. If migrating from direct source imports, either switch all theme imports or initialize
**only** the source store and pass it to `<ThemeToggle store={theme} />`. Do not initialize both
stores. See the optional first-paint script below.

```svelte
<script lang="ts">
  import { ActionGroup, Alert, Badge, Button, Card, Checkbox, Dialog, Navigation, TextField }
    from '@mbt/corporate-design-svelte';

  let { save }: { save: (name: string, alerts: boolean) => void } = $props();
  let name = $state('');
  let alerts = $state<boolean>();
  let open = $state(false);
</script>

<Navigation label="Account" active="/settings" links={[
  { label: 'Home', href: '/' }, { label: 'Settings', href: '/settings' },
]} />
<Card>
  <Badge status="success">Online</Badge>
  <form id="settings" onsubmit={event => {
    event.preventDefault();
    save(name, !!alerts);
    open = false;
  }}>
    <TextField label="Display name" name="name" required bind:value={name} />
    <Checkbox label="Notifications" name="alerts" defaultChecked bind:checked={alerts} />
    <ActionGroup>
      {#snippet neutral()}<Button variant="neutral" type="reset">Reset</Button>{/snippet}
      {#snippet secondary()}
        <Button onclick={() => open = true} aria-haspopup="dialog">Preview</Button>
      {/snippet}
      {#snippet primary()}<Button variant="primary" type="submit">Save</Button>{/snippet}
    </ActionGroup>
  </form>
</Card>
<Dialog title="Preview" bind:open>
  <Alert status="info">{name || 'Guest'}: notifications {alerts ? 'on' : 'off'}</Alert>
  {#snippet primary()}
    <Button variant="primary" type="submit" form="settings" disabled={!name}>Save</Button>
  {/snippet}
</Dialog>
```

**Breaking migration:** change old explicit `variant="primary"` to `variant="secondary"` to
keep the black/white fill. Change old `variant="cta"` to `variant="primary"`. There is no `cta`
alias. Omitting `variant` keeps the same appearance.

- `Button` defaults to `type="button"` and `variant="secondary"`. Use `type="submit"` or
  `type="reset"` for native form actions.
- `ActionGroup` takes optional `neutral`, `secondary` and `primary` snippets. Supply a matching
  button in each. The group starts stacked during SSR and measures available space after mount.
- `TextField` binds a string (`text`, `email`, `password`, `search`, `tel`, `url`). `Checkbox` binds
  a boolean and accepts a separate submission `value`. Native attributes, classes and events reach
  the controls. Leave bindings undefined initially to use `defaultValue` or `defaultChecked`. Native
  form reset restores those defaults and updates bindings.
- `Card` groups content without adding interaction. `Badge` is static. `Alert` announces errors as
  alerts and other updates as status. Both accept `status="success"`, `"warning"`, `"error"` or
  `"info"`.
- `Dialog` uses native modal behavior. Supply a title, bind `open` and close via Escape, the
  neutral Close button or setting `open` to false. Use `primary()` for the optional main action.
  The existing `actions()` snippet is a supporting block between Close and the main action.
  Its controls keep their native Tab behavior and caller-defined order, even when they wrap.
- `Navigation` wraps ordinary links. Update `active` to match the current `href` (including `#` for
  section links). The first match gets `aria-current`.

### Selection, links and feedback

```svelte
<script lang="ts">
  import { Button, Chip, Slider, Snackbar, Switch, TextLink, Tooltip }
    from '@mbt/corporate-design-svelte';

  let latest = $state(true);
  let enabled = $state<boolean>();
  let target = $state<number>();
  let message = $state('');
</script>

<Chip bind:selected={latest}>Highlight latest</Chip>
<Switch label="Show target" name="marker" value="show" defaultChecked bind:checked={enabled} />
<Slider label="Target (%)" name="target" min={0} max={100} step={5}
  defaultValue={80} bind:value={target} disabled={enabled === false} />
<Tooltip text="Bars past the line beat the delivery target.">
  {#snippet trigger(id)}
    <Button variant="neutral" aria-describedby={id}>About the target</Button>
  {/snippet}
</Tooltip>
<TextLink href="/reports">All reports</TextLink>
<Button onclick={() => message = enabled ? `Target: ${target}%` : 'Target hidden'}>
  Show target summary
</Button>
<Snackbar {message} action={{ label: 'Dismiss', onclick: () => message = '' }} />
```

- `Switch` binds a boolean `checked`. Its separate `value` is submitted only when checked and
  enabled. `Slider` binds a numeric `value` and uses native range bounds, steps and keyboard input.
  Leave bindings undefined for `defaultChecked` or `defaultValue`. Explicit `false` and `0` take
  precedence on first render. Native form reset restores the defaults and updates both bindings.
- `Chip` is a non-submit toggle button. Bind `selected` and keep its label stable. `TextLink` is an
  underlined anchor for body or card text. Supply `href` and any other native link attributes.
- `Tooltip` takes plain `text` and a `trigger(id)` snippet. Render one focusable control and set its
  `aria-describedby` to `id`. A help button works for touch, hover and keyboard focus. Escape hides
  the tooltip. Keep essential instructions visible outside it.
- Keep `Snackbar` mounted. Set `message` to announce a polite update and clear it to dismiss.
  The caller controls timing and the optional `action` (`label` and `onclick`). The action button
  sits outside the announced message.

## Showcase and checks

The [mbT Corporate Design showcase](showcase/) is a single scrollable guide to the design rules.
After building `svelte`, start it at <http://127.0.0.1:8000/>:

```bash
npm --prefix showcase install
npm --prefix showcase run dev
```

Switch themes to compare fixed RAL colors with live roles. Explore the ramps, surfaces, shadows
and corners, then expand the full type scale. Try the chart highlight and target, resize the
preferences form and tab through the actions. Compare the preview and read-only dialogs, choose
an alert type and dismiss the snackbar.

Stop the dev server before the browser tests. They use `/usr/bin/chromium` if present. Otherwise run
`npx playwright install chromium` inside `showcase/` first. The consumer test uses GNU `mktemp` and
npm to install the actual archive in an isolated directory.

```bash
npm --prefix svelte run check
npm --prefix svelte run build
npm --prefix svelte run test:consumer
npm --prefix showcase run check
npm --prefix showcase run build
npm --prefix showcase test
python3 -B generate.py --check
```

## Legacy setup: direct token and theme imports

Existing apps can keep their `@corporate-design` alias pointing at the repository root. Update the
theme path to `@corporate-design/svelte/src/lib/theme.ts`. Use these imports **instead of** the
package CSS and theme above.

### 1. Import the tokens once

In SvelteKit, in your root layout:

```svelte
<!-- src/routes/+layout.svelte -->
<script>
  import '@corporate-design/tokens.css';
  import { initTheme } from '@corporate-design/svelte/src/lib/theme.ts';

  initTheme();
</script>

<slot />
```

`initTheme()` reads the stored or system preference, applies it to `<html>`, and wires persistence —
importing the module alone has no side effects. It is SSR-safe (no-op on the server), so calling it
in the root layout is enough. On a dark OS the first paint is dark, even though the CSS `:root`
fallback is light.

### 2. Avoid the flash of light theme

Put this inline script at the end of `<head>` in `app.html` (before the app renders). Keep it in
sync with `svelte/src/lib/theme.ts`:

```html
<script>
    // keep in sync with svelte/src/lib/theme.ts
    let t = null;
    try {
        t = localStorage.getItem("cd-theme");
    } catch {
        // storage blocked — fall back to the system preference
    }
    document.documentElement.dataset.theme =
        t === "dark" || (!t && matchMedia("(prefers-color-scheme: dark)").matches)
            ? "dark"
            : "light";
</script>
```

### 3. Toggle the theme anywhere

```svelte
<script lang="ts">
  import { theme, toggleTheme } from '@corporate-design/svelte/src/lib/theme.ts';
</script>

<button onclick={toggleTheme}>
  {$theme === 'light' ? 'Dark mode' : 'Light mode'}
</button>
```

(`onclick` is Svelte 5 syntax; use `on:click` in Svelte 4.)

### 4. Optional: use Material Web components

```bash
npm install @material/web
```

Material Web's default filled button is a **secondary action**. Scope the orange pair to
the primary button only. This styling example uses the direct alias and Svelte 5:

```svelte
<script>
  import '@material/web/button/filled-button.js';
  import '@material/web/button/outlined-button.js';
  import ActionGroup from '@corporate-design/svelte/src/lib/ActionGroup.svelte';
</script>

<ActionGroup>
  {#snippet neutral()}
    <md-outlined-button type="reset">Reset</md-outlined-button>
  {/snippet}
  {#snippet secondary()}
    <md-filled-button type="button">Preview</md-filled-button>
  {/snippet}
  {#snippet primary()}
    <md-filled-button class="primary" type="submit">Save</md-filled-button>
  {/snippet}
</ActionGroup>

<style>
  md-filled-button.primary {
    --md-sys-color-primary: var(--md-sys-color-tertiary);
    --md-sys-color-on-primary: var(--md-sys-color-on-tertiary);
  }
</style>
```

---

## Android (Jetpack Compose Material 3)

### 1. Copy the ten files

Copy all `android/*.kt` into your app module (e.g. `app/src/main/kotlin/<your-package>/corporatedesign/`).
Adjust the `package` line in the copies to your module's package path. Do not also copy
`templates/`. The files use Compose Material 3 and its Compose dependencies.

The full setup requires **Material 3 1.4.0+**. Version 1.4.0 introduced both the `*Fixed`
parameters for `lightColorScheme()` and `darkColorScheme()` and the `TooltipAnchorPosition`
API used by `CdTooltip`. In 1.4.0, use `@OptIn(ExperimentalMaterial3Api::class)` on functions
calling `CdTooltip`, `CdTimePicker` or `CdModalBottomSheet`. `CdSelect` and `CdSearchBar`
opt in internally. No icon pack or navigation library is required.

### 2. Wrap your app

Put a root Material 3 `Surface` or `Scaffold` **inside** `CdTheme`. The theme supplies the
scheme but does not paint the screen or set `LocalContentColor`. `Surface` defaults to
`surface` and `onSurface`. A `Column` with only a background can leave text and icons black
in dark mode. Let nested containers supply their own content colors.

```kotlin
CdTheme {
    Surface(modifier = Modifier.fillMaxSize()) {
        AppNavHost() // your content
    }
}
```

For a root `Scaffold`, use `containerColor = MaterialTheme.colorScheme.surface` and
`contentColor = MaterialTheme.colorScheme.onSurface` and apply its inner padding to your content.

By default `CdTheme` follows the system dark-mode setting. To override it, pass `darkTheme = true` /
`darkTheme = false`. `CdTheme` also applies `CdTypography` and `CdShapes`.

**Persisted choice (the `theme.ts` analog):** Compose has no `localStorage` — persistence is the
app's job. `rememberCdThemeState` gives you toggleable state and a hook to store it:

```kotlin
val themeState = rememberCdThemeState(
    initial = savedDark,                       // e.g. read from DataStore
    onThemeChange = { dark -> saveDark(dark) }, // e.g. write to DataStore
)

CdTheme(state = themeState) {
    Surface(modifier = Modifier.fillMaxSize()) {
        Column {
            CdThemeToggle(
                nextModeLabel = if (themeState.isDark) "Use light mode" else "Use dark mode",
                onToggle = themeState::toggle,
            )
        }
    }
}
```

### 3. Use the actions, controls and colors

All examples below assume the root `Surface` or `Scaffold` inside `CdTheme` shown above.
Use `CdButton` and supply one matching button per `CdActionGroup` slot.
The group measures the buttons against the available width, including spacing. Long labels
can trigger stacking even on a wide device. Omit `primary` when there is no main action.
In a short host the group scrolls vertically when needed. If a scrolling parent provides
unbounded height, the group takes its full height and the parent handles scrolling.

```kotlin
@Composable
fun SettingsActions(
    reset: () -> Unit,
    preview: () -> Unit,
    save: () -> Unit,
    canSave: Boolean,
) {
    CdActionGroup(
        neutral = {
            CdButton(onClick = reset, priority = CdActionPriority.Neutral) { Text("Reset") }
        },
        secondary = { CdButton(onClick = preview) { Text("Preview") } },
        primary = {
            CdButton(
                onClick = save,
                priority = CdActionPriority.Primary,
                enabled = canSave,
            ) { Text("Save") }
        },
    )
}
```

`CdButton` defaults to `CdActionPriority.Secondary`. Both components accept a `modifier`.
Neutral uses an `OutlinedButton`. The secondary fill uses Material `primary`, **not** Material
`secondary`. Primary uses `tertiary` with `onTertiary` content.

Keep state in the caller. For example, inside a `Column` in the root `Surface`:

```kotlin
CdSwitch("Notifications", notifications, onNotificationsChange)
CdSlider(
    label = "Volume",
    value = volume,
    valueLabel = "${volume.toInt()}%",
    onValueChange = onVolumeChange,
    valueRange = 0f..100f,
    steps = 9,
    enabled = notifications,
)
CdFilterChip("Unread", unreadOnly, onClick = { onUnreadChange(!unreadOnly) })
```

Pass a localized slider value with units. The label and value are announced on the adjustable
control. `steps` counts the stops between the endpoints.

On the root `Scaffold`, set `snackbarHost = { CdSnackbarHost(hostState) }` with
`val hostState = remember { SnackbarHostState() }`. In a coroutine, call
`hostState.showSnackbar("Archived", actionLabel = "Undo", withDismissAction = true)` and
handle `SnackbarResult.ActionPerformed` to undo. Omit `actionLabel` for a message only.

For optional help, opt in with `@OptIn(ExperimentalMaterial3Api::class)` and use
`CdTooltip("Volume help", "Adjusts notification sounds", rememberTooltipState())`.
Tap, long press or focus the button and press Enter or Space. Keep essential instructions inline.

Use `cdTextLinkStyles()` on a `LinkAnnotation` in a paragraph or card. The caller supplies
the URL or a `LinkAnnotation.Clickable` handler:

```kotlin
val styles = cdTextLinkStyles()
Text(buildAnnotatedString {
    append("Read the ")
    withLink(LinkAnnotation.Url("https://example.org/help", styles)) { append("guide") }
    append(".")
})
```

#### Forms and search

Supply localized strings, state and callbacks from your screen. A non-null `errorText`
replaces supporting text and sets the field's error semantics.
Pass `readOnly`, `keyboardOptions` or `visualTransformation` as needed.

```kotlin
CdTextField("Email", email, onEmailChange, supportingText = "Work address", errorText = emailError)
CdCheckbox("Send receipts", receipts, onReceiptsChange)

val plans = listOf(CdOption("free", "Free"), CdOption("pro", "Pro"))
CdRadioGroup(plans, plan, onPlanChange)
// Alternative presentations of the same choice:
CdSegmentedButtons(plans, plan, onPlanChange)
CdSelect("Plan", plans, plan, onPlanChange, selectOpen, onSelectOpenChange)
```

Use unique, stable keys, not translated labels. The group and select accept `null` for no
selection. For custom radio layouts, place `CdRadioButton("Free", plan == "free", { onPlanChange("free") })`
and its peers in a `Column(Modifier.selectableGroup())`. The whole labeled row is one target.
Use `enabled = false` to disable a control.

`CdDropdownMenu` runs actions rather than storing a selection. Both menu types request
`onExpandedChange(false)` on dismissal or choice. Keep expansion state separate for each.

```kotlin
val actions = listOf(CdOption("share", "Share"), CdOption("archive", "Archive"))
CdDropdownMenu("More", actions, menuOpen, onMenuOpenChange, onAction)

CdSearchBar(
    label = "Search files",
    query = query,
    onQueryChange = onQueryChange,
    onSearch = {
        onSubmit(it)
        onSearchOpenChange(false)
    },
    expanded = searchOpen,
    onExpandedChange = onSearchOpenChange,
) {
    results.forEach { Text(it) }
}
```

Give the search bar room to expand. Filter results in the caller and decide when to collapse
after a search or result click. For pickers, create draft state **inside** the conditional
editor so cancellation discards it. Copy values to the app only on confirmation:

```kotlin
val date = rememberDatePickerState(initialSelectedDateMillis = savedDate)
val time = rememberTimePickerState(
    initialHour = savedHour,
    initialMinute = savedMinute,
    is24Hour = use24h,
)
CdDatePicker(date)
CdTimePicker(time)
```

`date.selectedDateMillis` is midnight UTC for the chosen day, or `null` for no selection.
`time.hour` is 0–23 and `time.minute` is 0–59. `is24Hour` chooses 12/24-hour display only.

#### Feedback and overlays

`CdCard` is not clickable. `CdBadge` is static. `CdAlert` announces errors assertively and
other changes politely. Include the status in the message so color is not the only cue.

```kotlin
CdCard {
    CdBadge(CdStatus.Success, "Saved")
    CdAlert(CdStatus.Warning, "Warning: storage almost full")
    CdAlert(CdStatus.Error, "Error: upload failed")
    CdAlert(CdStatus.Info, "Info: sync runs nightly")
}
```

Compose overlays only while visible. Clear the visibility flag on dismissal, including
Back, scrim and the dialog's neutral close button. Omit `confirmButton` for a message only.
The caller handles confirmation and closes the dialog.

```kotlin
if (showDialog) {
    CdDialog(
        title = "Archive file?",
        closeLabel = "Cancel",
        onDismissRequest = closeDialog,
        confirmButton = { CdButton(onClick = archiveAndClose) { Text("Archive") } },
    ) { Text("You can restore this file later.") }
}
if (showSheet) {
    CdModalBottomSheet(rememberModalBottomSheetState(), onDismissRequest = closeSheet) {
        Text("File details")
    }
}
```

Use a localized accessible label for each progress indicator. Pass a fraction from `0f` to
`1f`, or omit `progress` (default `null`) when the total is unknown. Show one state at a time:

```kotlin
CdLinearProgressIndicator("Uploading", progress = 0.5f)
CdCircularProgressIndicator("Connecting")
CdLoadingState("Loading files")
CdEmptyState("No files", description = "Try another search.") {
    CdButton(onClick = clearSearch) { Text("Clear search") }
}
```

#### Navigation and icon actions

Share stable destination keys between layouts and update the route in `onNavigate`.
Supply decorative icon lambdas such as `{ Icon(homeVector, contentDescription = null) }`.
Let icons inherit the content color. Labels supply the accessible names.

```kotlin
val destinations = listOf(
    CdDestination("home", "Home", homeIcon),
    CdDestination("files", "Files", filesIcon),
)
if (wide) {
    CdNavigationRail(destinations, route, onNavigate)
} else {
    CdNavigationBar(destinations, route, onNavigate)
}
CdTabs(listOf("Recent", "Shared"), selectedTab, onTabChange)
CdIconButton("Refresh", refresh, enabled = !busy, icon = refreshIcon)
CdFloatingActionButton("Add file", addFile, icon = addIcon)
```

Pass a valid zero-based tab index. The floating action button uses `primary` / `onPrimary`
by default. Set `primary = true` only for the view's sole orange action (`tertiary` /
`onTertiary`). The selected navigation indicator uses the same orange and black pair.

#### Colors

Read **Material 3 role** colors from `MaterialTheme.colorScheme` instead of hardcoding them. Status
(`success`/`warning`/`info`) and `link` live outside the `ColorScheme` and are read via
`cdSemanticColors()` / `LocalCdSemanticColors`. Inside `CdTheme` they follow the active mode:

```kotlin
val semantic = cdSemanticColors() // follows CdTheme's active mode
Text("Saved", color = semantic.success)
```

`cdSemanticColors(darkTheme = …)` remains for explicit overrides. Outside a `CdTheme`, pass the flag
explicitly — the CompositionLocal's default is light.

The `Cd*` ramp constants (`CdOrange500` = RAL 2004, `CdGray800` = RAL 7016, `CdBlue800` = RAL 5005)
are for cases outside the role system — link text (`CdOrange700`), charts, branded splash surfaces.
Prefer roles first.

### 4. Platform theme (status bar / window)

`CdTheme` themes Compose only. Keep the platform theme minimal — e.g. a transparent status bar over
`CdTheme`'s `surface` color, `windowLightStatusBar` = `true` in light / `false` in dark
(`values/themes.xml` + `values-night/themes.xml`).

---

## Key tokens

<!-- key-tokens:start (generated by generate.py) -->

**Material roles** (`--md-sys-color-*`):

| Role                                     | Light                 | Dark                  | Usage                                        |
|------------------------------------------|-----------------------|-----------------------|----------------------------------------------|
| `primary` / `on-primary`                 | `#0A0A0A` / `#F1F0EA` | `#F1F0EA` / `#0A0A0A` | secondary buttons, switches, sliders         |
| `primary-container` / `on-`              | `#383E42` / `#F1F0EA` | `#2C3032` / (same)    | tonal containers, selected states            |
| `tertiary` / `on-tertiary`               | `#E75B12` / `#0A0A0A` | `#FF8A3D` / (same)    | primary action (optional orange CTA)         |
| `tertiary-container` / `on-`             | `#F6E9E2` / `#723615` | `#4F2712` / `#EBBEA5` | orange-tinted chips, highlights              |
| `surface` / `on-surface`                 | `#FFFFFF` / `#0A0A0A` | `#131516` / `#F1F0EA` | backgrounds / text                           |
| `surface-container-highest`              | `#E1E3E5`             | `#383E42`             | elevated cards, sheets                       |
| `surface-variant` / `on-`                | `#F1F0EA` / `#606A71` | `#212426` / `#A2AAAF` | input fills, secondary text                  |
| `outline` / `outline-variant`            | `#7D8991` / `#E1E3E5` | (same) / `#3A3F42`    | input borders / decorative lines             |
| `error` / `on-error`                     | `#A33030` / `#F1F0EA` | `#FF5A5A` / `#2E1414` | error states                                 |
| `inverse-surface` / `inverse-on-surface` | `#212426` / `#F1F0EA` | `#F1F0EA` / `#212426` | snackbars, tooltips                          |
| `inverse-primary`                        | `#FF8A3D`             | `#E75B12`             | accent on inverse surfaces (snackbar action) |

**Semantic extensions** (`--cd-*`):

| Role                     | Light                 | Dark                  | Usage                                       |
|--------------------------|-----------------------|-----------------------|---------------------------------------------|
| `success` / `on-success` | `#256E43` / `#F1F0EA` | `#5BE38A` / `#0F2A19` | confirmations, online states                |
| `warning` / `on-warning` | `#8A5A00` / `#F1F0EA` | `#FFC53D` / `#2E2000` | cautions, degraded states                   |
| `info` / `on-info`       | `#005387` / `#F1F0EA` | `#5AC8FA` / `#092434` | neutral hints, tips (signal blue, ral 5005) |
| `link` / `link-hover`    | `#954216` / `#723615` | `#FF8A3D` / `#EBBEA5` | text links on body and card surfaces        |

`(same)` = identical to the light value; `—` = not defined for that mode.
<!-- key-tokens:end (generated by generate.py) -->

The full set of roles (including `*-fixed`, `surface-container-*`, `scrim`, `shadow`) is in
`tokens.css`. `surface-tint` is intentionally not emitted: no tint overlays are used, and emitting
it would tint M3 surfaces black (light) or white (dark). Compose keeps the library default value for
compatibility.

The key-token table above does not list the status containers — `error-container`,
`success-container`, `warning-container`, `info-container` and their `on-*` colors are only in
`tokens.css` (and `CdColor.kt` / `CdSemantic.kt`), which is the full reference.

---

## Design rules

1. **The page background is always white** in light mode (`--md-sys-color-surface: #FFFFFF`). Grey
   is structure — never the page background; component surfaces may use the grey
   `surface-container-*` / `surface-variant` roles (cards, sheets, input fills). RAL 9016 as
   `surface-variant` is deliberate: traffic white doubles as the warm off-white for input fills and
   quiet containers — a surface tint, not white used as an accent.
2. **Orange has three fixed jobs:** CTA button, active navigation item, chart highlight. Do not
   scatter orange decoratively — its impact lives in its scarcity.
3. **Text on orange is always black** (`--md-sys-color-on-tertiary`), never white (white on RAL 2004
   = 3.6:1, fails AA for body text).
4. **The primary action is the optional orange CTA.** Use at most one per independent task.
   The Material `primary` role stays jet black (light) / traffic white (dark) and fills
   secondary buttons. Follow the [action hierarchy](#action-hierarchy) on both platforms.
5. **Text links** use the `--cd-link` / `--cd-link-hover` tokens: orange-700 (`#954216`, 6.8:1) on
   light, orange-400 (`#FF8A3D`, 7.8:1) on dark. Never RAL 2004 directly. Hover uses `link-hover` —
   one ramp step darker on light, one step lighter on dark; it never becomes RAL 2004.
6. **Keep dynamic color off.** Do not use Material You / wallpaper theming — it would replace the
   brand palette. Do not call `ColorScheme.fromSeed()` equivalents; the tokens above are the scheme.
7. **RAL 7016 is a structural color, never the page background.** It appears on hero/brand surfaces,
   as the light `primary-container` / `primary-fixed` (with traffic-white content, 9.5:1), and as
   dark `surface-container-highest`. Do not use it behind body content.
8. **Status colors** stay tinted background + dark text (success/warning/error/info pattern);
   warning is deliberately yellow/amber, never orange. In dark mode the solid status accents are
   high-chroma: use them for fills, icons, borders and large text on
   `surface`/`background`/`surface-container`; for body-size text on
   `surface-container-high`/`-highest`, use the matching `on-*-container` color instead.
9. **Signal Blue (RAL 5005) is info only.** It backs the `info` status family (solid accent, tinted
   container) — never a button, nav item or accent. Info-adjacent visuals may use the blue ramp (see
   ramp guide).

---

## Changing tokens (codegen)

Edit `tokens.json` for token values and role guidance. It drives `tokens.css`, the key-token
table and the color, type, shape and semantic Kotlin files. Edit `templates/*.kt` for the
Kotlin theme wrapper, actions, controls, forms, feedback and navigation. The generator adds a source
header to each template. Never edit `tokens.css` or `android/*.kt` by hand:

```bash
python3 generate.py          # regenerate all outputs, fails on WCAG violations
python3 generate.py --check  # verify outputs are in sync + contrast, write nothing
```

The script re-computes every `on-*` contrast ratio (≥ 4.5:1, including the `on-*-fixed-variant`
pairs on their `*-fixed-dim` containers), `link` / `link-hover` against `background`,
`surface-variant` and `surface-container-highest` (≥ 4.5:1), and `outline` against the background (≥
3:1), and refuses to emit anything that fails. The key-tokens tables above are regenerated in place
between the `key-tokens` markers.

**Versioning:** `Version.txt` holds the version (semver). Any change to token _values_ is at least a
minor bump; refactors without value changes bump the patch. A bump moves all artifacts in lockstep.

---

## Ramp guide

The ramps are full scales; roles and rules pick from them. When something sits outside the role
system, pick by job, not by taste:

| Job                                        | Light mode                            | Dark mode                    |
| ------------------------------------------ | ------------------------------------- | ---------------------------- |
| Disabled element                           | gray-400 (outline tone)               | gray-600                     |
| Decorative hairline                        | gray-200 (`outline-variant`)          | `outline-variant`            |
| Chart series (beyond the orange highlight) | gray-500, gray-300, gray-700          | gray-400, gray-300, gray-600 |
| Illustration / brand surfaces              | RAL anchors and ramp steps around 500 | steps around 300–400         |

Grey steps not named by a role are intentionally free — but prefer roles first; reach for raw ramp
steps only for cases the role system does not cover (charts, illustrations, brand moments). The blue
ramp is derived from RAL 5005 and backs the `info` role — outside that, use it only for
info-adjacent visuals (help illustrations, info charts), never as an accent. `success` and `warning`
are hand-tuned green/amber and intentionally have no ramp — the four brand ramps are
grey/orange/red/blue. Add green/amber ramps only if a third success/warning shade is ever needed.

In dark mode `error` uses `red-400` with `red-900`/`red-950` for the container and on-color, and
`red-200` as the `on-error-container` text color; `info` uses `blue-300` with `blue-900`/`blue-950`
for the container and on-color, and `blue-200` as the `on-info-container` text color.

---

## Interaction states & focus

- **State layers** (hover/focus/pressed/dragged) follow the M3 overlay opacities, exposed as
  `--cd-state-hover: 0.08`, `--cd-state-focus: 0.12`, `--cd-state-pressed/dragged: 0.16`. Overlay
  `on-*` color at these opacities on top of the container color; never swap container colors for
  hover. The orange primary action stays `tertiary`, never `orange-600`. A full dark overlay
  can reduce the light-theme label contrast below AA. The Svelte primary button limits the
  layer to an inset edge so the background behind the black label stays unchanged.
- **Focus ring**: `--cd-focus-ring-*` (2px `outline` color, 2px offset). Visible keyboard focus is
  mandatory; `outline` at 3.6:1 on white clears the 3:1 non-text minimum.
- Compose: M3 components apply state layers automatically; for custom composables use
  `Modifier.clickable` with the same 0.08/0.12/0.16 opacities.

---

## Typography

The typescale is M3's role/size grid set in **DejaVu Sans** (mono: DejaVu Sans Mono). CSS exposes it
as `--md-sys-typescale-*` shorthand values plus `--cd-font-family`; the family is one variable, so
swapping the brand font later touches exactly one line in `tokens.json`.

**Shapes:** `none` and `full` are not `Shapes` slots. `full` is a pill: CSS
`--md-sys-shape-corner-full: 9999px`; Compose `RoundedCornerShape(percent = 50)`.

Emoji render through per-glyph font fallback (Noto/Apple/Segoe emoji) — no font stacks emoji
natively; DejaVu's missing emoji are a non-issue on the web.

On Android, DejaVu Sans is not part of the system: `CdType.kt` ships `FontFamily.Default` (Roboto)
and the typescale on top. To use DejaVu there, bundle the TTFs in `res/font/` and change
`CdFontFamily` — one place.
