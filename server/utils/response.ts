import { NextResponse } from 'next/server';

export function sendSuccess<T>(data: T, message = 'Success', status = 200) {
  return NextResponse.json(
    {
      success: true,
      message,
      data,
    },
    { status },
  );
}

export function sendError(
  message = 'Error',
  code = 'UNKNOWN_ERROR',
  status = 500,
  errors?: unknown,
) {
  return NextResponse.json(
    {
      success: false,
      message,
      code,
      ...(errors !== undefined ? { errors } : {}),
    },
    { status },
  );
}
