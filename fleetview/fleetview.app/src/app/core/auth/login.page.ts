import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { IconComponent } from '../../shared/ui/icon/icon';
import { AuthStore, safeReturnUrl } from './auth.store';

/** Anmeldung (ohne Shell). Die Logik liegt im AuthStore, die Seite sammelt nur die Eingaben. */
@Component({
  selector: 'app-login-page',
  imports: [ReactiveFormsModule, TranslatePipe, IconComponent],
  templateUrl: './login.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class LoginPage {
  /** aus dem Query-Parameter `?returnUrl=` (withComponentInputBinding) */
  readonly returnUrl = input<string>();

  protected readonly auth = inject(AuthStore);
  private readonly router = inject(Router);

  protected readonly form = inject(NonNullableFormBuilder).group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  protected async submit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { email, password } = this.form.getRawValue();
    if (await this.auth.login(email, password)) {
      await this.router.navigateByUrl(safeReturnUrl(this.returnUrl()));
    }
  }
}
