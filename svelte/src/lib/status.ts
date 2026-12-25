export type Status = 'success' | 'warning' | 'error' | 'info';

export function statusColors(status: Status) {
  const prefix = status === 'error' ? '--md-sys-color' : '--cd';
  return {
    background: `var(${prefix}-${status}-container)`,
    color: `var(${prefix}-on-${status}-container)`,
  };
}
