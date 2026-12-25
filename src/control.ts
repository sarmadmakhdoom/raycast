import { closeMainWindow, getPreferenceValues, open, openExtensionPreferences, showToast, Toast } from "@raycast/api";

/**
 * Control Account from Raycast.
 *
 * Each developer has a key of their own for each system (in the extension's preferences), made on the server:
 *   GrandCentral:  php artisan control-account:key you@studio98.com
 *   RaveRetailer:  php artisan staff-login:key you@studio98.com
 *   AI 98:         php artisan control-account:key you@studio98.com
 * The key lists the accounts and asks for a link that opens one. The link works once, for a minute.
 */
export type ControlSystem = "gc" | "rave" | "ai";

export const CONTROL_URL: Record<ControlSystem, string> = {
  gc: "https://app.grandcentr.al/api/alfred",
  rave: "https://admin.raveretailer.com/alfred",
  ai: "https://api.studio98.ai/api/admin/raycast",
};

export function controlHeaders(system: ControlSystem): Record<string, string> {
  const keys = getPreferenceValues<{ GC_CONTROL_KEY?: string; RAVE_CONTROL_KEY?: string; AI_CONTROL_KEY?: string }>();
  const key = ({ gc: keys.GC_CONTROL_KEY, rave: keys.RAVE_CONTROL_KEY, ai: keys.AI_CONTROL_KEY }[system] ?? "").trim();
  // AI 98 takes the key in a header of its own: its rate limit empties Authorization of a token it doesn't know.
  return system === "ai"
    ? { "X-Control-Account-Key": key, Accept: "application/json" }
    : { Authorization: `Bearer ${key}`, Accept: "application/json" };
}

/** For useFetch: the list did not load, most often because the key is missing, wrong or revoked. */
export function listFailed(error: Error) {
  showToast({
    style: Toast.Style.Failure,
    title: "The accounts could not be loaded",
    message: `${error.message}. Check your Control Account key.`,
    primaryAction: { title: "Open Preferences", onAction: () => openExtensionPreferences() },
  });
}

/** Asks the server for a one-time link and opens it in the browser. */
export async function openControlLink(system: ControlSystem, path: string, title: string) {
  const toast = await showToast({ style: Toast.Style.Animated, title: `Opening ${title}…` });
  try {
    // GrandCentral and AI 98 ask with POST. The Rave admin site has no POST without its login page's form token.
    const response = await fetch(`${CONTROL_URL[system]}/${path}`, { method: system === "rave" ? "GET" : "POST", headers: controlHeaders(system) });
    const body = (await response.json().catch(() => ({}))) as { url?: string; message?: string };
    if (!response.ok || !body.url) {
      throw new Error(response.status === 401 ? "Your Control Account key was not accepted" : body.message || `The server answered ${response.status}`);
    }
    // Straight away: the link stops working after a minute.
    await open(body.url);
    await toast.hide();
    await closeMainWindow();
  } catch (error) {
    toast.style = Toast.Style.Failure;
    toast.title = `${title} could not be opened`;
    toast.message = error instanceof Error ? error.message : String(error);
    toast.primaryAction = { title: "Open Preferences", onAction: () => openExtensionPreferences() };
  }
}
