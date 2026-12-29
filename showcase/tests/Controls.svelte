<script lang="ts">
  import '@mbtdi/corporate-design-svelte/tokens.css';
  import {
    ActionGroup, Button, Checkbox, Chip, Dialog, Slider, Snackbar, Switch, TextField, TextLink,
    Tooltip,
  } from '@mbtdi/corporate-design-svelte';

  let name = $state<string>();
  let news = $state<boolean>();
  let enabled = $state<boolean>();
  let level = $state<number>();
  let midpoint = $state<number>();
  let selected = $state(false);
  let submitted = $state(false);
  let changed = $state(false);
  let moved = $state(false);
  let message = $state('');
  let open = $state(false);
  let options = $state(false);
  let delivery = $state(false);
  let pending = $state(false);
  let expanded = $state(false);
  let amount = $state(7);
  let minimum = $state(0);
  let maximum = $state(10);
  let increment = $state(2);
</script>

<form aria-label="Profile">
  <TextField label="Name" name="name" defaultValue="Joe" bind:value={name} />
  <Checkbox label="News" name="news" value="yes" defaultChecked bind:checked={news} />
  <TextField label="Alias" name="alias" defaultValue="Guest" />
  <Checkbox label="Updates" name="updates" defaultChecked />
  <TextField label="Empty" name="empty" defaultValue="Default" value="" />
  <Checkbox label="Off" name="off" defaultChecked checked={false} />
  <output>{name} / {String(news)}</output>
  <button type="reset">Reset</button>
</form>

<form aria-label="Filters" onsubmit={event => { event.preventDefault(); submitted = true; }}>
  <Switch label="Notify" id="notify" name="notify" value="yes" defaultChecked
    bind:checked={enabled} onchange={() => changed = true} />
  <Slider label="Level" id="level" name="level" min={0} max={10} step={2} defaultValue={4}
    bind:value={level} oninput={() => moved = true} />
  <Switch label="Muted" name="muted" defaultChecked checked={false} />
  <Slider label="Zero" name="zero" defaultValue={8} value={0} />
  <Slider label="Midpoint" name="midpoint" min={10} max={20} bind:value={midpoint} />
  <Chip bind:selected>Favorites</Chip>
  <Switch label="Locked" name="locked" disabled checked />
  <Slider label="Limit" name="limit" disabled value={3} />
  <Chip disabled selected>Archived</Chip>
  <output>{String(enabled)} / {level} / {midpoint} / {String(selected)}</output>
  {#if submitted}Submitted{/if}
  {#if changed}Changed{/if}
  {#if moved}Moved{/if}
  <button type="reset">Reset</button>
  <TextLink href="#partial" hreflang="en">Jump to actions</TextLink>
</form>

<section aria-label="Feedback">
  <div style="text-align: end">
    <Tooltip text="The level controls how often notifications are sent.">
      {#snippet trigger(id)}
        <button type="button" aria-describedby={id}>Level help</button>
      {/snippet}
    </Tooltip>
  </div>
  <button type="button" onclick={() => message = 'Filters applied.'}>Show notice</button>
  <Snackbar {message} action={{ label: 'Dismiss', onclick: () => message = '' }} />
</section>

<div id="partial" style="width: 240px">
  <ActionGroup>
    {#snippet neutral()}<Button variant="neutral">Back</Button>{/snippet}
    {#snippet secondary()}
      <Button onclick={() => expanded = !expanded}>
        {expanded ? 'AReallyLongUnbrokenLabelThatMustWrapWithoutOverflow' : 'Details'}
      </Button>
    {/snippet}
  </ActionGroup>
</div>

<button onclick={() => open = true}>Edit</button>
{#if open}
  <Dialog title="Editor" bind:open>
    <div contenteditable="true">Notes</div>
    <button disabled>Unavailable</button>
  </Dialog>
{/if}

<button onclick={() => options = true}>Options</button>
{#if options}
  <Dialog title="Preferences" bind:open={options}>
    <label><input type="radio" name="delivery" /> Daily</label>
    <label><input type="radio" name="delivery" checked /> Weekly</label>
    <button onclick={() => options = false}>Dismiss from parent</button>
    {#snippet actions()}
      <Button>Review</Button>
      <Button disabled={pending} onclick={() => pending = true}>Apply</Button>
    {/snippet}
  </Dialog>
{/if}

<button onclick={() => delivery = true}>Delivery</button>
{#if delivery}
  <Dialog title="Delivery" bind:open={delivery}>
    <p>Delivery speed</p>
    {#snippet actions()}
      <details>
        <summary>More</summary>
        <label><input type="radio" name="speed" checked /> Standard</label>
        <label><input type="radio" name="speed" /> Express</label>
      </details>
    {/snippet}
  </Dialog>
{/if}

<form aria-label="Range normalization">
  <Slider label="Amount" name="amount" min={minimum} max={maximum} step={increment}
    bind:value={amount} />
  <output>{amount}</output>
  <button type="button" onclick={() => maximum = 4}>Lower maximum</button>
  <button type="button" onclick={() => amount = 1}>Set one</button>
  <button type="button" onclick={() => minimum = 1}>Raise minimum</button>
  <button type="button" onclick={() => increment = 3}>Change step</button>
  <button type="reset">Reset</button>
</form>
