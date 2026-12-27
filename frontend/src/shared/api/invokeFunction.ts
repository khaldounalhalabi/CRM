import { requireSupabase } from "./requireSupabase";
export async function invokeFunction<T>(
  name: string,
  body: Record<string, unknown> = {},
): Promise<T> {
  const { data, error } = await requireSupabase().functions.invoke<T>(name, {
    body,
  });
  if (error) {
    if ("context" in error && error.context instanceof Response) {
      const response = await error.context.json().catch(() => null);
      if (typeof response?.error === "string") throw new Error(response.error);
    }
    throw new Error(error.message);
  }
  if (!data) throw new Error("No response from CRM.");
  return data;
}
