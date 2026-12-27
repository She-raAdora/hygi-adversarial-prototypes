export const ANALYTICS_DEBUG_STORAGE_KEY = "hygi-analytics-debug-open";

/** Kept separate from the debug panel so normal visits never load its UI code. */
export function isAnalyticsDebugEnabled() {
  if (typeof window === "undefined") return false;
  try {
    return (
      window.location.search.includes("debug=analytics") ||
      localStorage.getItem(ANALYTICS_DEBUG_STORAGE_KEY) === "true"
    );
  } catch {
    return false;
  }
}
