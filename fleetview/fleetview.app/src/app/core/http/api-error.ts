import { HttpErrorResponse } from '@angular/common/http';

/** Einheitliche Fehlerform für alle API-Aufrufe. Der errorInterceptor wandelt jede Fehlerantwort hierin um. */
export interface ApiError {
  readonly kind: 'api-error';
  /** HTTP-Status, 0 bei Netzwerkfehler */
  readonly status: number;
  /** Übersetzungsschlüssel für eine allgemeine Meldung */
  readonly messageKey: string;
  /** Meldung des Backends (DRF `detail`), falls vorhanden */
  readonly detail: string | null;
  /** Feldfehler von DRF bei 400, z. B. { license_plate: ['…'] } */
  readonly fieldErrors: Readonly<Record<string, string[]>>;
}

export function isApiError(error: unknown): error is ApiError {
  return typeof error === 'object' && error !== null && (error as ApiError).kind === 'api-error';
}

/** HTTP-Status aus einem rohen oder bereits umgewandelten Fehler; null, wenn es kein HTTP-Fehler ist. */
export function httpStatus(error: unknown): number | null {
  if (error instanceof HttpErrorResponse) return error.status;
  if (isApiError(error)) return error.status;
  return null;
}

export function isServerOrNetworkError(status: number | null): boolean {
  return status === 0 || (status !== null && status >= 500);
}

export function toApiError(error: unknown): ApiError {
  if (isApiError(error)) return error;

  const status = error instanceof HttpErrorResponse ? error.status : 0;
  const body = parseBody(error instanceof HttpErrorResponse ? error.error : null);
  // DRF: { detail: "…" } – oder eine Liste, wenn eine View selbst eine ValidationError wirft
  const detail =
    isRecord(body) && typeof body['detail'] === 'string'
      ? body['detail']
      : Array.isArray(body) && body.length > 0 && body.every((m) => typeof m === 'string')
        ? body.join(' ')
        : null;

  return {
    kind: 'api-error',
    status,
    messageKey: messageKeyFor(status),
    detail,
    fieldErrors: status === 400 && isRecord(body) ? extractFieldErrors(body) : {},
  };
}

/** Endpunkte ohne Antwortinhalt (204) fragen Text an; ein Fehler kommt dann als JSON-String */
function parseBody(body: unknown): unknown {
  if (typeof body !== 'string') return body;
  try {
    return JSON.parse(body);
  } catch {
    return null;
  }
}

function messageKeyFor(status: number): string {
  if (status === 0) return 'common.errors.network';
  if (status === 400) return 'common.errors.validation';
  if (status === 401) return 'common.errors.unauthorized';
  if (status === 403) return 'common.errors.forbidden';
  if (status === 404) return 'common.errors.notFound';
  if (status >= 500) return 'common.errors.server';
  return 'common.errors.unknown';
}

function extractFieldErrors(body: Record<string, unknown>): Record<string, string[]> {
  const result: Record<string, string[]> = {};
  for (const [field, value] of Object.entries(body)) {
    if (field === 'detail') continue;
    if (Array.isArray(value)) result[field] = value.map(String);
    else if (typeof value === 'string') result[field] = [value];
  }
  return result;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
