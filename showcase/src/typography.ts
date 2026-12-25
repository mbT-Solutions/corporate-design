import { typography } from '../../tokens.json';

export function applyTypography() {
  const root = document.documentElement.style;
  for (const [role, { weight, size, line, tracking }] of Object.entries(typography.styles)) {
    // Letter spacing isn't part of the CSS font shorthand.
    root.setProperty(`--${role}`, `${weight} ${size}px/${line}px var(--cd-font-family)`);
    root.setProperty(`--${role}-tracking`, `${tracking}px`);
  }
}
