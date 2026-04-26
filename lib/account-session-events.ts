export const ACCOUNT_SESSION_REFRESH_EVENT = "lovora:account-session-refresh";

export function notifyAccountSessionRefresh() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(ACCOUNT_SESSION_REFRESH_EVENT));
}
