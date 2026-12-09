import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { startWith, switchMap } from 'rxjs';

/** Fehler, deren Meldung über einen Schlüssel `common.validation.<name>` kommt (Reihenfolge = Priorität). */
const KNOWN_ERRORS = [
  'required', 'email', 'min', 'max', 'minlength', 'maxlength',
  'vin', 'licensePlate', 'licensePlateTaken', 'mileageDecreased', 'passwordMismatch',
] as const;

/**
 * Feld mit Label, Hinweis und Fehlermeldung. Das eigentliche Eingabeelement wird hineingelegt
 * und braucht `[id]="fieldId"` sowie `aria-describedby="<fieldId>-message"`.
 *
 * Fehler vom Backend stehen als `{ server: 'Meldung' }` am Control und werden direkt angezeigt.
 */
@Component({
  selector: 'app-form-field',
  imports: [TranslatePipe],
  host: { class: 'block' },
  template: `
    <label [for]="fieldId()" class="block text-sm font-medium text-ink">
      {{ labelKey() | translate }}
      @if (optional()) {
        <span class="font-normal text-ink-muted">{{ 'common.validation.optional' | translate }}</span>
      }
    </label>
    <div class="mt-1.5"><ng-content /></div>
    <p [id]="fieldId() + '-message'" class="mt-1 min-h-5 text-sm" [class.text-danger-ink]="error()" [class.text-ink-muted]="!error()">
      @if (error(); as e) {
        {{ e.server ?? (e.key | translate: e.params) }}
      } @else if (hintKey()) {
        {{ hintKey()! | translate }}
      }
    </p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormFieldComponent {
  readonly fieldId = input.required<string>();
  readonly labelKey = input.required<string>();
  readonly control = input.required<AbstractControl>();
  readonly hintKey = input<string>();
  readonly optional = input(false);

  /** Jede Änderung am Control (Wert, Status, berührt) löst eine Neuberechnung aus – auch ohne Zone.js. */
  private readonly controlEvents = toSignal(
    toObservable(this.control).pipe(switchMap((control) => control.events.pipe(startWith(null)))),
  );

  protected readonly error = computed(() => {
    this.controlEvents();
    const control = this.control();
    const errors = control.errors;
    if (!errors || !(control.touched || control.dirty)) return null;
    if (typeof errors['server'] === 'string') return { server: errors['server'] as string, key: '', params: {} };
    const name = KNOWN_ERRORS.find((key) => key in errors) ?? 'invalid';
    const params = typeof errors[name] === 'object' ? (errors[name] as Record<string, unknown>) : {};
    return { server: null, key: `common.validation.${name}`, params };
  });
}
