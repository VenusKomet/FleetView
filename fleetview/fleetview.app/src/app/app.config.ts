import { registerLocaleData } from '@angular/common';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import localeDe from '@angular/common/locales/de';
import {
  ApplicationConfig,
  LOCALE_ID,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { provideTranslateHttpLoader } from '@ngx-translate/http-loader';

import { routes } from './app.routes';
import { authInterceptor } from './core/auth/auth.interceptor';
import { AuthStore } from './core/auth/auth.store';
import { errorInterceptor } from './core/http/error.interceptor';

// Datum, Zahlen und Euro formatiert Angular über die Locale, nicht ngx-translate.
registerLocaleData(localeDe);

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    // Reihenfolge: errorInterceptor außen, authInterceptor innen. So erneuert der authInterceptor
    // bei 401 erst den Token, und der errorInterceptor sieht nur das Endergebnis.
    provideHttpClient(withInterceptors([errorInterceptor, authInterceptor])),
    // Beim Neuladen per Refresh-Cookie wieder anmelden, bevor das Routing startet
    provideAppInitializer(() => inject(AuthStore).restoreSession()),
    { provide: LOCALE_ID, useValue: 'de-DE' },
    provideTranslateService({
      // useHttpBackend: Übersetzungen laufen nicht durch die Interceptors (kein Token nötig).
      loader: provideTranslateHttpLoader({ prefix: '/i18n/', suffix: '.json', useHttpBackend: true }),
      lang: 'de',
      fallbackLang: 'de',
    }),
  ],
};
