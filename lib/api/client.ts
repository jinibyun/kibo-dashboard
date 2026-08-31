import type { ApiErrorResponse } from "@/lib/types/api";

async function parseJson<T>(response: Response): Promise<T> {
  const data = (await response.json()) as T | ApiErrorResponse;

  if (!response.ok || ("error" in (data as object) && (data as ApiErrorResponse).error)) {
    const errorData = data as ApiErrorResponse;
    throw new Error(errorData.message || "요청 처리 중 오류가 발생했습니다.");
  }

  return data as T;
}

export async function apiGet<T>(url: string): Promise<T> {
  const response = await fetch(url, {
    method: "GET",
    cache: "no-store",
  });

  return parseJson<T>(response);
}

export async function apiPut<TResponse, TBody>(
  url: string,
  body: TBody
): Promise<TResponse> {
  const response = await fetch(url, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return parseJson<TResponse>(response);
}

export async function apiDelete<TResponse>(url: string): Promise<TResponse> {
  const response = await fetch(url, { method: "DELETE" });
  return parseJson<TResponse>(response);
}

export async function apiPost<TResponse, TBody>(
  url: string,
  body: TBody
): Promise<TResponse> {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  return parseJson<TResponse>(response);
}
