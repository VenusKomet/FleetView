import { AbstractControl, AsyncValidatorFn, ValidationErrors } from '@angular/forms';
import { Observable, catchError, map, of, switchMap, timer } from 'rxjs';

/**
 * Prüft beim Tippen (300 ms verzögert) gegen die API, ob das Kennzeichen schon vergeben ist.
 * Bei Netzwerkfehlern kein Fehler am Feld – das Backend lehnt Doppelte beim Speichern ohnehin ab.
 */
export function licensePlateAvailable(
  isTaken: (licensePlate: string) => Observable<boolean>,
): AsyncValidatorFn {
  return (control: AbstractControl<string>): Observable<ValidationErrors | null> =>
    timer(300).pipe(
      switchMap(() => isTaken(control.value)),
      map((taken) => (taken ? { licensePlateTaken: true } : null)),
      catchError(() => of(null)),
    );
}
