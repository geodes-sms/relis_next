export type ApiStatus =
  | { state: "loading" }
  | { state: "connected"; message: string }
  | { state: "error"; message: string };

/** Validate the external response before presenting connectivity state. */
export async function checkApi(apiUrl: string, fetch: typeof globalThis.fetch = globalThis.fetch): Promise<ApiStatus> {
  try {
    const response = await fetch(`${apiUrl}/health`);
    const payload: unknown = await response.json();
    if (
      !response.ok ||
      typeof payload !== "object" ||
      payload === null ||
      !("status" in payload) ||
      payload.status !== "ok" ||
      !("message" in payload) ||
      typeof payload.message !== "string"
    ) {
      return { state: "error", message: "Unable to connect to the ReLiS API." };
    }
    return { state: "connected", message: payload.message };
  } catch {
    return { state: "error", message: "Unable to connect to the ReLiS API." };
  }
}
