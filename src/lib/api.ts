export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:5000";

export interface AISettings {
  provider: string;
  apiKey: string;
  model: string;
  baseUrl: string;
}

const STORAGE_KEY = "prep2pro.ai";
export const OPEN_AI_SETTINGS = "prep2pro:open-ai-settings";

/** The key lives only in this browser: until the tab closes, or longer if remembered. */
export const loadAISettings = (): (AISettings & { remember: boolean }) | null => {
  try {
    const remembered = localStorage.getItem(STORAGE_KEY);
    const stored = remembered ?? sessionStorage.getItem(STORAGE_KEY);
    return stored ? { ...JSON.parse(stored), remember: remembered !== null } : null;
  } catch {
    return null;
  }
};

export const clearAISettings = () => {
  localStorage.removeItem(STORAGE_KEY);
  sessionStorage.removeItem(STORAGE_KEY);
};

export const saveAISettings = (settings: AISettings, remember: boolean) => {
  clearAISettings();
  (remember ? localStorage : sessionStorage).setItem(STORAGE_KEY, JSON.stringify(settings));
};

export const openAISettings = () => window.dispatchEvent(new Event(OPEN_AI_SETTINGS));

export const aiHeaders = (settings: AISettings | null = loadAISettings()): Record<string, string> =>
  settings
    ? {
        "X-LLM-Provider": settings.provider,
        "X-LLM-Key": settings.apiKey,
        "X-LLM-Model": settings.model,
        ...(settings.provider === "custom" && { "X-LLM-Base-URL": settings.baseUrl }),
      }
    : {};

/** POST to the API and return the response, with a readable message on failure. */
export const post = async (
  path: string,
  { body, headers, accept = [] }: { body?: BodyInit; headers?: Record<string, string>; accept?: number[] } = {}
) => {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, { method: "POST", body, headers });
  } catch {
    throw new Error("Could not reach the server. Check that it is running.");
  }
  // Server crashes return HTML rather than JSON.
  const data = await response.json().catch(() => null);
  if (!data || (!response.ok && !accept.includes(response.status))) {
    throw new Error(data?.error || "Something went wrong on the server. Please try again.");
  }
  return { status: response.status, data };
};
