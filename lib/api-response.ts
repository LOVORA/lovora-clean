import { NextResponse } from "next/server";

export type ApiErrorShape = {
  ok: false;
  error: string;
  errorCode: string;
  message: string;
  details?: Record<string, unknown>;
};

export function apiOk<T extends Record<string, unknown>>(payload?: T, init?: ResponseInit) {
  return NextResponse.json(
    {
      ok: true,
      ...(payload ?? {}),
    },
    init,
  );
}

export function apiError(args: {
  status?: number;
  error: string;
  errorCode: string;
  message?: string;
  details?: Record<string, unknown>;
}) {
  return NextResponse.json(
    {
      ok: false,
      error: args.error,
      errorCode: args.errorCode,
      message: args.message ?? args.error,
      ...(args.details ? { details: args.details } : {}),
    } satisfies ApiErrorShape,
    { status: args.status ?? 500 },
  );
}
