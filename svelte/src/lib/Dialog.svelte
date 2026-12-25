<script lang="ts">
  import { tick, untrack, type Snippet } from 'svelte';
  import ActionGroup from './ActionGroup.svelte';
  import Button from './Button.svelte';

  interface Props {
    title: string;
    open?: boolean;
    children: Snippet;
    /** Supporting actions in caller-defined order, between Close and the primary action. */
    actions?: Snippet;
    /** The optional main action. Render a primary Button here. */
    primary?: Snippet;
  }

  const titleId = $props.id();
  let { title, open = $bindable(false), children, actions, primary }: Props = $props();
  let dialog: HTMLDialogElement;
  let heading: HTMLHeadingElement;
  let footer: HTMLElement;
  let group: ActionGroup;
  const lastFocused = new WeakSet<HTMLInputElement>();

  $effect(() => {
    if (!open) return;
    const modal = dialog;
    const opener = document.activeElement;
    modal.showModal();
    // Keep native body focus. Only settle the action order on open, never on later resizes.
    if (footer.contains(document.activeElement)) untrack(focusFirstAction);
    return () => {
      if (modal.open) modal.close();
      // An {#if} parent can detach the dialog before native focus restoration.
      if (document.activeElement === document.body && opener instanceof HTMLElement &&
          opener.isConnected) {
        opener.focus();
      }
    };
  });

  async function focusFirstAction() {
    await group.measure();
    if (dialog?.open && footer.contains(document.activeElement)) actionBoundary('first')?.focus();
  }

  function canTab(element: HTMLElement) {
    const editable = element.isContentEditable && !element.parentElement?.isContentEditable &&
      !element.hasAttribute('tabindex');
    return (element.tabIndex >= 0 || editable) && !element.matches(':disabled') &&
      !element.closest('[inert]') && element.checkVisibility({ visibilityProperty: true });
  }

  function namedRadio(target: EventTarget | null): target is HTMLInputElement {
    return target instanceof HTMLInputElement && target.type === 'radio' && target.name !== '';
  }

  function radioGroup(radio: HTMLInputElement) {
    return [...dialog.querySelectorAll<HTMLInputElement>('input[type=radio]')].filter(
      peer => peer.name === radio.name && peer.form === radio.form
    );
  }

  function actionBoundary(edge: 'first' | 'last') {
    const elements = [...footer.querySelectorAll<HTMLElement>('*')];
    if (edge === 'last') elements.reverse();
    return elements.find(element => {
      if (!canTab(element)) return false;
      if (!namedRadio(element)) return true;
      // A group has one stop. Without a usable selection, re-enter at the last focused
      // member, or at the near end of the group if it hasn't been visited yet.
      const options = radioGroup(element).filter(canTab);
      const stop = options.find(option => option.checked) ??
        options.find(option => lastFocused.has(option));
      return !stop || stop === element;
    });
  }

  function dismiss() {
    dialog.close();
    open = false;
  }

  function handleClose() {
    // A native close event may arrive after the dialog has already reopened.
    if (dialog && !dialog.open) open = false;
  }

  function handleTab(event: KeyboardEvent) {
    if (event.key !== 'Tab' || event.defaultPrevented) return;
    // Let the browser choose the next stop, including radio groups and editable content.
    if (event.shiftKey) {
      heading.tabIndex = 0;
    } else if (event.target === actionBoundary('last')) {
      dialog.focus();
    }
  }

  function handleFocus(event: FocusEvent) {
    // The heading is a temporary boundary only during reverse navigation.
    heading.removeAttribute('tabindex');
    if (event.target === heading) actionBoundary('last')?.focus();
    if (namedRadio(event.target)) {
      for (const peer of radioGroup(event.target)) lastFocused.delete(peer);
      lastFocused.add(event.target);
    }
  }

  function focusClose() {
    footer.querySelector<HTMLButtonElement>('[data-dialog-close]')?.focus();
  }

  async function handleFocusOut({ target, relatedTarget }: FocusEvent) {
    if (relatedTarget || !(target instanceof HTMLElement) || !target.matches(':disabled') ||
        target.closest('dialog') !== dialog) return;

    // Let dismissal and deliberate focus changes finish before recovering lost focus.
    await tick();
    if (open && dialog?.matches(':modal') && document.hasFocus() &&
        document.activeElement === document.body) {
      focusClose();
    }
  }
</script>

<dialog bind:this={dialog} aria-labelledby={titleId} oncancel={() => open = false}
  onclose={handleClose} onkeydown={handleTab} onfocusin={handleFocus} onfocusout={handleFocusOut}>
  <h2 bind:this={heading} id={titleId}>{title}</h2>
  {@render children()}
  <footer bind:this={footer}>
    {#snippet supporting()}
      <div class="supporting">{@render actions?.()}</div>
    {/snippet}
    <ActionGroup bind:this={group} {primary} secondary={actions && supporting}>
      {#snippet neutral()}
        <Button data-dialog-close variant="neutral" onclick={dismiss}>Close</Button>
      {/snippet}
    </ActionGroup>
  </footer>
</dialog>

<style>
  dialog {
    box-sizing: border-box;
    width: min(440px, 90%);
    max-height: 90dvh;
    padding: 24px;
    border: 1px solid var(--md-sys-color-outline-variant);
    border-radius: var(--md-sys-shape-corner-large);
    background: var(--md-sys-color-surface-container);
    color: var(--md-sys-color-on-surface);
    font: 400 16px/24px var(--cd-font-family);
    overflow-wrap: anywhere;
  }

  dialog::backdrop { background: var(--md-sys-color-scrim); opacity: 0.5; }
  h2 { margin: 0 0 16px; font-size: 22px; line-height: 28px; }
  footer { margin-top: 24px; }
  .supporting {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 12px;
    min-width: 0;
  }

  @media (forced-colors: active) {
    dialog { border-color: currentColor; }
  }
</style>
