export const DEMO_RESET_EVENT = 'mira:reset-demo-state';

export function requestDemoReset() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(DEMO_RESET_EVENT));
  }
}
