import { hydrate, mount } from 'svelte';
import Controls from './Controls.svelte';

if (new URL(import.meta.url).searchParams.has('mount')) {
  document.body.replaceChildren();
  mount(Controls, { target: document.body });
} else {
  hydrate(Controls, { target: document.body, recover: false });
}
