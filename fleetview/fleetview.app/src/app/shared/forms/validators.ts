import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Prüfungen für schnelle Rückmeldung im Formular. Das Backend prüft dieselben Regeln noch einmal.
 * Fehlerschlüssel → Meldung: siehe `common.validation.*` in de.json (Anzeige im FormFieldComponent).
 */

const VIN_PATTERN = /^[A-HJ-NPR-Z0-9]{17}$/;
const LICENSE_PLATE_PATTERN = /^[A-ZÄÖÜ]{1,3}-[A-Z]{1,2} [1-9][0-9]{0,3}[EH]?$/;

/** Großschreibung und einfache Leerzeichen – so speichert es auch das Backend. */
export function normalizeCode(value: string): string {
  return value.toUpperCase().split(/\s+/).filter(Boolean).join(' ');
}

/** FIN: genau 17 Zeichen ohne I, O und Q */
export const vinValidator: ValidatorFn = (control: AbstractControl<string>): ValidationErrors | null =>
  !control.value || VIN_PATTERN.test(normalizeCode(control.value)) ? null : { vin: true };

/** Deutsches Kennzeichen, z. B. „OS-ST 104“ */
export const licensePlateValidator: ValidatorFn = (control: AbstractControl<string>): ValidationErrors | null =>
  !control.value || LICENSE_PLATE_PATTERN.test(normalizeCode(control.value)) ? null : { licensePlate: true };

/** km-Stand darf nicht kleiner werden als der bisherige */
export function mileageNotBelow(previous: number): ValidatorFn {
  return (control: AbstractControl<number | null>): ValidationErrors | null =>
    control.value !== null && control.value < previous ? { mileageDecreased: { previous } } : null;
}
