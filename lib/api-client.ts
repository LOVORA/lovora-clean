export type ApiFailure = {
  ok?: false;
  error?: string;
  errorCode?: string;
  message?: string;
  details?: Record<string, unknown>;
};

export class ApiClientError extends Error {
  status: number;
  errorCode?: string;
  details?: Record<string, unknown>;

  constructor(
    message: string,
    options?: { status?: number; errorCode?: string; details?: Record<string, unknown> },
  ) {
    super(message);
    this.name = "ApiClientError";
    this.status = options?.status ?? 500;
    this.errorCode = options?.errorCode;
    this.details = options?.details;
  }
}

export function getFriendlyNetworkErrorMessage(error: unknown) {
  if (error instanceof ApiClientError) {
    return error.message;
  }

  if (error instanceof TypeError) {
    return "Network request failed. Please try again.";
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Something went wrong. Please try again.";
}

export async function fetchJson<T>(input: RequestInfo | URL, init?: RequestInit): Promise<T> {
  let response: Response;

  try {
    response = await fetch(input, init);
  } catch (error) {
    throw new ApiClientError(getFriendlyNetworkErrorMessage(error), {
      status: 0,
      errorCode: "NETWORK_REQUEST_FAILED",
    });
  }

  const payload = (await response.json().catch(() => null)) as
    | (T & { ok?: boolean })
    | ApiFailure
    | null;

  if (!response.ok || (payload && "ok" in payload && payload.ok === false)) {
    const failure = payload as ApiFailure | null;
    throw new ApiClientError(
      failure?.message || failure?.error || "Request failed.",
      {
        status: response.status,
        errorCode: failure?.errorCode,
        details: failure?.details,
      },
    );
  }

  return (payload ?? {}) as T;
}
