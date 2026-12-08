import { FormGroup } from '@angular/forms';

import { ApiError } from '../../core/http/api-error';

/**
 * Hängt Feldfehler des Backends (DRF, Status 400) an die passenden Formularfelder: `setErrors({ server })`.
 * `fieldMap` übersetzt API-Feldnamen in Control-Namen, wenn sie abweichen.
 * Rückgabe: Meldungen, die keinem Feld zugeordnet werden konnten (für einen Hinweis über dem Formular).
 */
export function applyServerErrors(
  form: FormGroup,
  error: ApiError,
  fieldMap: Readonly<Record<string, string>> = {},
): string[] {
  const unmatched: string[] = [];
  for (const [apiField, messages] of Object.entries(error.fieldErrors)) {
    const control = form.get(fieldMap[apiField] ?? apiField);
    if (control) {
      control.setErrors({ server: messages.join(' ') });
      control.markAsTouched();
    } else {
      unmatched.push(...messages);
    }
  }
  if (error.detail) unmatched.push(error.detail);
  return unmatched;
}
