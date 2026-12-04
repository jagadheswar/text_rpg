import type { BattleResponse, BattleState, ClassInfo } from "@/lib/types";

const CONFIGURED_API_BASE =
  process.env.NEXT_PUBLIC_API_URL ??
  (process.env.NODE_ENV === "development" ? "http://localhost:8000" : "");
const API_BASE = CONFIGURED_API_BASE.replace(/\/+$/, "");

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers ?? {}),
    },
  });

  if (!response.ok) {
    let detail = `Request failed with status ${response.status}`;
    try {
      const body = (await response.json()) as {
        detail?: string | Array<{ msg?: string }>;
      };
      if (typeof body.detail === "string") {
        detail = body.detail;
      } else if (Array.isArray(body.detail)) {
        detail = body.detail
          .map((entry) => entry.msg ?? JSON.stringify(entry))
          .join("; ");
      }
    } catch {
      // Keep the generic message when the response body is not JSON.
    }
    throw new ApiError(detail, response.status);
  }

  return (await response.json()) as T;
}

export function getClasses(): Promise<ClassInfo[]> {
  return request<ClassInfo[]>("/api/classes");
}

export function startBattle(
  classChoice: string,
  name = "Hero",
): Promise<BattleResponse> {
  return request<BattleResponse>("/api/battle/start", {
    method: "POST",
    body: JSON.stringify({ class: classChoice, name }),
  });
}

export function takeAction(
  state: BattleState,
  action: string,
): Promise<BattleResponse> {
  return request<BattleResponse>("/api/battle/action", {
    method: "POST",
    body: JSON.stringify({ state, action }),
  });
}

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return "Something went wrong. Please try again.";
}
