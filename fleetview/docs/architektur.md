# Angular-Architektur – Fuhrparkverwaltung

Stand: 08.12.2026. Das Frontend ist eine Angular-22-Single-Page-App mit Standalone-Komponenten, Signals und einem NgRx Signal Store pro Feature. Sie spricht nur mit der Django-REST-API unter `/api` (gleiche Origin über nginx). Vorlage für die Oberfläche sind die Screens in `docs/design/`. Das Datenmodell steht in `docs/datenmodell.md`.

## Leitentscheidungen

| Entscheidung | Festlegung | Grund |
| --- | --- | --- |
| Komponentenmodell | Nur Standalone-Komponenten, keine NgModules | Standard seit Angular 17, weniger Boilerplate |
| Reaktivität | Signals (`signal`, `computed`, `input()`, `output()`), Zoneless Change Detection | Standard in Angular 22, einfacheres Debugging |
| State | `@ngrx/signals` – ein Store pro Feature, kein globaler Redux-Store | 14 Fahrzeuge, wenige Nutzer: globales NgRx wäre überdimensioniert |
| HTTP | `HttpClient` mit `httpResource()` für Lesezugriffe, Methoden im Store für Schreibzugriffe | Lade- und Fehlerzustand gibt es dann gratis als Signal |
| Typen | TypeScript-Interfaces aus dem OpenAPI-Schema generiert | Backend und Frontend bleiben deckungsgleich |
| Templates | Neuer Control Flow (`@if`, `@for`, `@defer`) | Lesbarer, schneller als `*ngIf`/`*ngFor` |
| Styling | Tailwind für Layout und Abstände, SCSS nur für Komponenten-Sonderfälle | Wie im Tech-Stack festgelegt |
| Übersetzung | ngx-translate (`@ngx-translate/core` + `@ngx-translate/http-loader`), vorerst nur `de.json` | Alle Texte sind von Anfang an Schlüssel; eine weitere Sprache ist später nur eine neue JSON-Datei |
| UI-Zustand | Seitenleiste ein-/ausgeklappt und Sprache pro Nutzer im `localStorage` | bleibt nach dem Neuladen erhalten, ohne Backend-Aufwand |
| Tests | Keine automatisierten Tests zugesagt; Komponenten trotzdem testbar halten (Logik im Store, nicht im Template) | Laut Antrag nur manuelle Prüfung im Browser |

**Screens → Features:** Übersicht = `dashboard`, Fahrzeugliste + Fahrzeugdetail (mit Werkstatt-Panel) = `vehicles`, Belegungsplan + Meine Buchungen = `usage`, Wartung & Termine = `maintenance`, Einstellungen (Stammdaten in Tabs) = `settings`. Navbar und Seitenleiste gehören zur Shell in `core/layout`. Werkstattbesuche haben keine eigene Seite: Die Historie steht im Fahrzeugdetail, erfasst wird über ein Seitenpanel.

## Ordnerstruktur

Drei Ebenen: `core` (einmal pro App), `shared` (wiederverwendbar, ohne Fachlogik) und `features` (je ein fachlicher Bereich mit eigenem Store). Ein Feature importiert nie aus einem anderen Feature – Gemeinsames wandert nach `shared` oder `core`.

```text
public/
└─ i18n/de.json            // alle Texte als Schlüssel, z. B. "vehicles.list.title"
src/app/
├─ app.config.ts            // provideRouter, provideHttpClient(withInterceptors), provideTranslateService, Zoneless
├─ app.routes.ts
├─ core/
│  ├─ api/                  // generierte Models + Services aus OpenAPI (nicht von Hand ändern)
│  ├─ auth/                 // AuthStore, JWT-Handling, authGuard, roleGuard, auth.interceptor.ts
│  ├─ http/                 // error.interceptor.ts, api-error.ts
│  ├─ layout/               // ShellComponent, navbar, account-menu, change-password-panel, sidebar, layout.store.ts, toast-outlet, not-found.page
│  ├─ master-data/          // MasterDataStore (Stammdaten für mehrere Features)
│  ├─ vehicles/             // VehiclesStore (Fahrzeuge, gebraucht von Fahrzeuge, Wartung, Übersicht, Nutzung)
│  ├─ maintenance/          // MaintenanceStore, WorkshopVisitsStore + Fälligkeitsberechnung (Wartung, Fahrzeugliste, Seitenleiste)
│  └─ usage/                // UsageStore + Regeln (Belegungsplan, Meine Buchungen, Fahrzeugdetail, Übersicht)
├─ shared/
│  ├─ ui/                   // status-badge, kpi-card, tabs, side-panel, icon, asset-timeline (Monat), day-timeline (Stunden)
│  ├─ forms/                // form-field, date-range-input, validators (km, Kennzeichen, FIN)
│  └─ pipes/                // km.pipe, due-label.pipe, euro.pipe
└─ features/
   ├─ dashboard/            // nur Fuhrparkleitung
   ├─ vehicles/
   │  ├─ vehicles.routes.ts
   │  ├─ data/vehicle-form.ts, license-plate-available.validator.ts
   │  ├─ pages/vehicle-list.page.ts, vehicle-detail.page.ts, vehicle-form.page.ts
   │  └─ ui/vehicle-filter-bar, vehicle-table, vehicle-facts, workshop-visit-panel
   ├─ usage/                // Belegungsplan, Meine Buchungen, Buchen/Abholen/Zurückgeben
   ├─ maintenance/          // Terminliste, Terminformular, WorkshopVisitStore
   └─ settings/             // Einstellungen: ein Tab je Stammdaten-Bereich (MasterDataStore); Admin-Tabs mit EmployeeAccountsStore in data/
```

Jedes Feature hat dieselbe Innenaufteilung: `pages/` (an Routen gebunden, kennen den Store), `ui/` (reine Darstellung über `input()`/`output()`), `data/` (Store und feature-spezifische Mapper).

**Stores, die mehrere Features brauchen, liegen in `core/`** (`VehiclesStore`, `MaintenanceStore`, `WorkshopVisitsStore`, `UsageStore`, `MasterDataStore`), denn ein Feature importiert nie aus einem anderen Feature. Im Feature-Ordner `data/` bleibt, was nur dieses Feature braucht (Formulare, Mapper, eigene Stores).

## Routing

Jedes Feature wird lazy geladen; die Shell mit Navbar und Seitenleiste liegt um alle geschützten Routen. Filter der Fahrzeugliste und der gewählte Monat im Belegungsplan stehen als Query-Parameter in der URL, damit Links teilbar sind und „Zurück“ funktioniert.

| Pfad | Seite (Screen) | Guard |
| --- | --- | --- |
| `/login` | Anmeldung (ohne Shell) | – |
| `/` | Startseite: Fuhrparkleitung → Übersicht, Mitarbeiter → Weiterleitung auf `/meine-buchungen` | `authGuard` |
| `/meine-buchungen` | Meine Buchungen (abholen, zurückgeben) | `authGuard` |
| `/belegung?monat=2026-12&auswahl=&datum=&pool=` | Belegungsplan mit Detailpanel und Tagesansicht | `authGuard` |
| `/fahrzeuge?status=&typ=&q=&faellig=` | Fahrzeugliste mit Filter | `authGuard` |
| `/fahrzeuge/:id?tab=historie\|termine\|nutzung&werkstatt=offen` | Fahrzeugdetail, Werkstatt-Panel per Query-Parameter | `authGuard`, Panel nur `fleet_manager` |
| `/fahrzeuge/neu`, `/fahrzeuge/:id/bearbeiten` | Fahrzeugformular | `roleGuard('fleet_manager')` |
| `/wartung` | Wartung & Termine | `roleGuard('fleet_manager')` |
| `/einstellungen?tab=fahrzeugdaten\|werkstaetten\|leistungsarten\|mitarbeiter\|pools` | Einstellungen; die Tabs „mitarbeiter“ und „pools“ nur für `admin` | `roleGuard('fleet_manager', 'admin')` |

```ts
// app.routes.ts
export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./core/auth/login.page') },
  {
    path: '',
    component: ShellComponent,                // Navbar + Seitenleiste + <router-outlet>
    canActivate: [authGuard],
    children: [
      { path: '', canMatch: [roleGuard('fleet_manager')], loadComponent: () => import('./features/dashboard/dashboard.page') },
      { path: '', pathMatch: 'full', redirectTo: 'meine-buchungen' },
      { path: 'meine-buchungen', loadComponent: () => import('./features/usage/pages/my-bookings.page') },
      { path: 'belegung', loadComponent: () => import('./features/usage/pages/usage-plan.page') },
      { path: 'fahrzeuge', loadChildren: () => import('./features/vehicles/vehicles.routes') },
      { path: 'wartung', canMatch: [roleGuard('fleet_manager')], loadChildren: () => import('./features/maintenance/maintenance.routes') },
      { path: 'einstellungen', canMatch: [roleGuard('fleet_manager', 'admin')], loadComponent: () => import('./features/settings/settings.page') },
    ],
  },
  { path: '**', redirectTo: '' }, // ohne Anmeldung; angemeldet greift der '**'-Eintrag in der Shell (Seite nicht gefunden)
];
```

Mit `withComponentInputBinding()` kommen `:id` und Query-Parameter direkt als `input()` in die Page-Komponente, ohne `ActivatedRoute`. Die beiden Routen mit leerem Pfad nutzen `canMatch`: Wer nicht `fleet_manager` ist, fällt auf die Weiterleitung zu „Meine Buchungen“ durch. Rollennamen: `employee`, `fleet_manager`, `admin` (Einträge in der Tabelle `Role`).

## Datenfluss: API, Stores, Models

Daten fließen in eine Richtung: Die Page ruft eine Store-Methode auf, der Store spricht über den generierten API-Service mit Django, und das Ergebnis kommt als Signal zurück in die Komponenten. Nur der Store kennt HTTP.

```mermaid
flowchart LR
    subgraph Browser["Browser · Angular-App"]
        UI["UI-Komponenten<br/>nur input()/output()"] <--> Page["Page-Komponente<br/>an Route gebunden"]
        Page --> Store["Feature-Store<br/>State + computed()"]
        Store --> Api["API-Service<br/>aus OpenAPI generiert"]
    end
    subgraph Server["Server · docker compose"]
        Nginx["nginx<br/>liefert Angular aus, /api ans Backend"] --> Django["Django REST<br/>Serializer, Rechte über Role"]
        Django --> DB[("PostgreSQL")]
    end
    Api -- "HttpClient · Interceptors (Token, Fehler)" --> Nginx
```

**Models aus dem OpenAPI-Schema.** Django liefert mit `drf-spectacular` ein Schema unter `/api/schema/`. Daraus erzeugt `ng-openapi-gen` (oder `openapi-typescript`) Interfaces wie `Vehicle`, `Booking`, `Appointment`, `WorkshopVisit` und passende Services in `core/api/`. Nach jeder API-Änderung: Schema neu ziehen, generieren, Typfehler beheben.

**Ein Store pro Feature (Beispiel `vehicles`):**

```ts
export const VehiclesStore = signalStore(
  withState({ vehicles: [] as Vehicle[], filter: initialFilter, loading: false, error: null as string | null }),
  withComputed(({ vehicles, filter }) => ({
    filtered: computed(() => applyFilter(vehicles(), filter())),
    countByStatus: computed(() => countBy(vehicles(), v => v.status)),
  })),
  withMethods((store, api = inject(VehiclesApi)) => ({
    setFilter(f: Partial<VehicleFilter>) { patchState(store, s => ({ filter: { ...s.filter, ...f } })); },
    load: rxMethod<void>(pipe(
      tap(() => patchState(store, { loading: true })),
      switchMap(() => api.list().pipe(tapResponse({
        next: vehicles => patchState(store, { vehicles, loading: false }),
        error: (e: ApiError) => patchState(store, { error: e.message, loading: false }),
      }))),
    )),
  })),
  withHooks({ onInit: store => store.load() }),
);
```

| Store | Hält | Wichtige `computed()` |
| --- | --- | --- |
| `AuthStore` (core) | angemeldeter Employee, Rollen, Access-Token (nur im Speicher) | `isEmployeeOnly`, `isFleetManager`, `isAdmin` |
| `LayoutStore` (core) | Seitenleiste eingeklappt, Sprache | – |
| `VehiclesStore` (core) | Fahrzeuge, Filter, ausgewähltes Fahrzeug | `filtered`, `countByStatus` |
| `UsageStore` (core) | Buchungen im sichtbaren Monat, Auswahl im Plan, eigene Buchungen | `barsByVehicle`, `myBookings`, `selection`, `conflicts` |
| `MaintenanceStore` (core) | offene und geplante Termine | `overdue`, `dueIn30Days`, `later`, `attentionCount`, `nextByVehicle` |
| `WorkshopVisitsStore` (core) | Werkstattbesuche, offener Besuch im Panel, Positionen | `total`, `followUpSuggestions` |
| `MasterDataStore` (core) | Hersteller, Modelle, Typen, Leistungsarten, Werkstätten, Abteilungen, Pools | Auswahllisten für Selects, `hasMultiplePools` |
| `EmployeeAccountsStore` (settings) | Mitarbeiterkonten für den Admin-Tab | `sorted` |

Das Dashboard hat keinen eigenen Store, sondern liest aus `VehiclesStore`, `UsageStore` und `MaintenanceStore`. Filtern bei 14 Fahrzeugen clientseitig; bei den Buchungen lädt der Store nur den sichtbaren Monat (`?from=&to=`).

## Komponenten je Screen

Jede Seite besteht aus einer Page-Komponente (kennt Store und Route) und mehreren UI-Komponenten (nur `input()`/`output()`). Komponenten aus `shared/ui` tauchen in mehreren Screens auf und werden deshalb zuerst gebaut.

| Screen | Page | UI-Komponenten im Feature | Aus `shared/ui` / `core/layout` |
| --- | --- | --- | --- |
| Shell (jede Seite) | `ShellComponent` | – | `Navbar` mit `AccountMenu` (Sprache, Passwort ändern, Abmelden), `Sidebar` (Icons, einklappbar) |
| Übersicht | `DashboardPage` | `FleetStatusBar`, `DueAppointmentList`, `ActiveUsageList`, `RecentVisitsTable` | `KpiCard`, `StatusBadge` |
| Fahrzeugliste | `VehicleListPage` | `VehicleFilterBar` (Suche, Typ, Status-Chips, „Termin fällig“), `VehicleTable` | `StatusBadge`, `DataTable`, `EmptyState` |
| Fahrzeugdetail | `VehicleDetailPage` | `VehicleHeader`, `VehicleFacts`, `VehicleCostSummary`, Tabs: `VisitHistoryTable`, `AppointmentTable`, `UsageHistoryTable`; `WorkshopVisitPanel` (Positionen, erledigte Termine, Abschließen) | `SidePanel`, `Tabs`, `StatusBadge`, `AlertBanner` |
| Fahrzeugformular | `VehicleFormPage` | `VehicleForm` (Hersteller → Modell abhängig) | `FormField` |
| Belegungsplan | `UsagePlanPage` | `AssetTimeline` (Monat), `DayTimeline` (Stunden), `SelectionPanel` mit `UsageDetails`, `WorkshopStayDetails`, `AppointmentDetails`, `BookingForm` | `StatusBadge` |
| Meine Buchungen | `MyBookingsPage` | `CurrentBookingCard` (Abholen → Zurückgeben), `ReturnForm` (km-Stand, Hinweis), `UpcomingBookingList`, `TripHistoryTable` | `ConfirmDialog` |
| Wartung & Termine | `MaintenancePage` | `AppointmentGroup` (überfällig / 30 Tage / später), `AppointmentForm` | `StatusBadge` |
| Einstellungen | `SettingsPage` | Tabs: `VehicleCatalogTab` (Hersteller, Modelle, Typen), `WorkshopsTab`, `ServiceTypesTab`, `EmployeesTab` (Admin), `DepartmentsPoolsTab` (Admin) | `Tabs`, `DataTable`, `ConfirmDialog` |

**`AssetTimeline` – die Belegungsplan-Komponente.** Sie ist die aufwendigste Komponente und bleibt generisch: Sie zeigt Fahrzeuge, weiß aber nichts über Fahrzeuge oder Rollen.

```ts
@Component({ selector: 'app-asset-timeline', changeDetection: ChangeDetectionStrategy.OnPush, ... })
export class AssetTimelineComponent {
  range = input.required<{ from: Date; to: Date }>();        // z. B. 01.12.–31.12.
  rows = input.required<TimelineRow[]>();                     // { id, label, sublabel }
  bars = input.required<TimelineBar[]>();                     // { id, rowId, start, end, kind, label }
  markers = input<TimelineMarker[]>([]);                      // fällige Termine: { id, rowId, date, label }
  selectedId = input<string | null>(null);
  today = input<Date>(new Date());

  barClick = output<TimelineBar>();                           // → Detailpanel (Nutzung oder Werkstatt)
  markerClick = output<TimelineMarker>();                     // → Termin-Details
  freeSlotClick = output<{ rowId: string; day: Date }>();     // → Buchungsformular, vorausgefüllt

  days = computed(() => eachDay(this.range()));
  placed = computed(() => this.bars().map(b => ({ ...b, col: toGridColumn(b, this.range()) })));
}
```

Darstellung über CSS Grid (`grid-template-columns: 170px repeat(31, 1fr)`); jeder freie Tag ist ein `<button>` in seiner Zelle, Balken und Marker liegen darüber. `kind` (`active`, `reserved`, `done`, `workshop`, `mine`, `occupied`) steuert die Farbe. Der `UsageStore` baut die Balken je nach Rolle: Für `employee` werden fremde Buchungen zu `occupied` mit dem Text „belegt“, ohne Namen und Zweck (Datensparsamkeit). Die API liefert diese Felder für Mitarbeiter gar nicht erst aus. Dieselbe Komponente mit Stunden statt Tagen ergibt die Tagesansicht. Verschieben per Ziehen ist eine Kann-Erweiterung.

## Shell: Navbar, Seitenleiste, Übersetzung

Die `ShellComponent` umschließt alle angemeldeten Seiten: Die Navbar steht oben, die Seitenleiste links, und nur der Inhaltsbereich scrollt. Auf schmalen Bildschirmen klappt die Seitenleiste zu einem Menü zusammen.

- **Navbar:** links Logo, App-Name und Firmenname; rechts ein Konto-Button, der das `AccountMenu` öffnet. Darin stehen Name, Rolle, Personalnummer, die Sprachauswahl, „Passwort ändern“ und „Abmelden“. Das Menü schließt sich bei `Esc` und bei Klick daneben.
- **Seitenleiste:** Icon plus Text je Menüpunkt, das Menü hängt von der Rolle ab (`employee`: Meine Buchungen, Belegungsplan, Fahrzeuge). Unten links schaltet ein Button zwischen 248 px und 72 px Breite um; im eingeklappten Zustand haben die Einträge einen Tooltip und ein `aria-label`. „Einstellungen“ sehen nur `fleet_manager` und `admin`.

Der Zustand der Shell liegt im `LayoutStore` und wird im `localStorage` gespeichert. Der Schlüssel enthält die Employee-ID, damit an einem geteilten Rechner jeder seine eigene Einstellung behält:

```ts
export const LayoutStore = signalStore(
  { providedIn: 'root' },
  withState({ sidebarCollapsed: false, language: 'de' }),
  withMethods((store, auth = inject(AuthStore), translate = inject(TranslateService)) => ({
    restore() {                                   // nach dem Login aufrufen
      const saved = readPrefs(auth.employeeId());  // liest localStorage, try/catch
      patchState(store, saved);
      translate.use(store.language());
    },
    toggleSidebar() { patchState(store, s => ({ sidebarCollapsed: !s.sidebarCollapsed })); },
    setLanguage(language: string) { patchState(store, { language }); translate.use(language); },
  })),
  withHooks({
    onInit(store, auth = inject(AuthStore)) {
      effect(() => writePrefs(auth.employeeId(), { sidebarCollapsed: store.sidebarCollapsed(), language: store.language() }));
    },
  }),
);
```

**Übersetzung mit ngx-translate.** Zu Beginn gibt es nur Deutsch. Trotzdem steht kein Text direkt im Template, sondern jeder als Schlüssel in `public/i18n/de.json`. Eine zweite Sprache ist dann nur eine neue Datei (`en.json`) plus ein Eintrag in der Sprachauswahl.

```ts
// app.config.ts
// errorInterceptor außen: sieht erst das Ergebnis, nachdem der authInterceptor bei 401 den Token erneuert hat
provideHttpClient(withInterceptors([errorInterceptor, authInterceptor])),
provideTranslateService({
  loader: provideTranslateHttpLoader({ prefix: '/i18n/', suffix: '.json' }),
  lang: 'de',
  fallbackLang: 'de',
}),
```

```html
<h1>{{ 'vehicles.list.title' | translate }}</h1>
<button>{{ 'common.actions.save' | translate }}</button>
```

- Schlüssel nach dem Muster `feature.bereich.text`; gemeinsame Begriffe unter `common.*`.
- Fehlermeldungen der Validatoren und Statusnamen laufen ebenfalls über Schlüssel, zum Beispiel `status.vehicle.in_use`.
- Datum, Zahlen und Euro formatiert Angular über die Locale `de-DE` (`registerLocaleData`), nicht über ngx-translate.
- Die Sprachauswahl im Konto-Menü bietet vorerst nur „Deutsch“ an.
- Vor der Installation prüfen, welche ngx-translate-Version zu Angular 22 passt (https://ngx-translate.org/reference/configuration/).

## Formulare, Validierung, Fehler und Rechte

Formulare sind typisierte Reactive Forms (`FormGroup<…>` mit `nonNullable`); das Backend prüft trotzdem alles noch einmal, das Frontend prüft nur für schnelle Rückmeldung.

| Formular | Regel | Meldung |
| --- | --- | --- |
| Fahrzeug | FIN genau 17 Zeichen, ohne I, O, Q | „Die FIN hat 17 Zeichen ohne I, O und Q.“ |
| Fahrzeug | Kennzeichen eindeutig (Async-Validator gegen `/api/vehicles/?license_plate=`) | „Dieses Kennzeichen gibt es schon.“ |
| Buchung | Ende nach Start; keine Überschneidung mit anderer Buchung oder Werkstatt | Hinweis mit freiem Zeitfenster |
| Abholen / Zurückgeben | `mileage_start` ≥ aktueller km-Stand, `mileage_end` ≥ `mileage_start` | „Der km-Stand darf nicht kleiner werden.“ |
| Werkstattbesuch | mindestens eine Position, Kosten ≥ 0 | – |
| Termin | `due_date` oder `due_mileage` muss gesetzt sein | „Datum oder km-Stand angeben.“ |

Die Überschneidungsprüfung läuft im `UsageStore` über die geladenen Buchungen; das Backend lehnt Überschneidungen zusätzlich ab (siehe `docs/datenmodell.md`).

**Fehlerbehandlung.** Ein `errorInterceptor` wandelt jede HTTP-Antwort in ein einheitliches `ApiError` um:

- `400` mit Feldfehlern von DRF → Fehler direkt an die passenden Formularfelder hängen (`setErrors({ server: … })`)
- `401` → erst Token erneuern, sonst abmelden und zur Anmeldung mit `returnUrl`
- `403` → Toast „Dafür fehlt dir die Berechtigung.“
- `5xx` oder Netzwerkfehler → Toast mit „Erneut versuchen“
- unbekannte Adresse oder fehlende Rolle für eine Route → Seite „Seite nicht gefunden“ in der Shell (`path: '**'` unter den geschützten Routen)

**Anmeldung per JWT** mit `djangorestframework-simplejwt`:

1. `POST /api/auth/token/` liefert einen Access-Token (15 Minuten) im Antwort-Body und setzt den Refresh-Token als `HttpOnly`-, `Secure`-, `SameSite=Strict`-Cookie.
2. Der `AuthStore` hält den Access-Token nur im Arbeitsspeicher (Signal), nie im `localStorage`.
3. Der `authInterceptor` hängt `Authorization: Bearer …` an jede Anfrage an `/api`.
4. Bei `401` ruft er einmal `POST /api/auth/token/refresh/` auf, wiederholt die Anfrage und meldet bei erneutem Fehler ab.
5. Beim Neuladen holt `provideAppInitializer` per Refresh einen neuen Access-Token, danach lädt der Store den Employee samt Rollen von `/api/auth/me/`.
6. Abmelden: `POST /api/auth/logout/` setzt den Refresh-Token auf die Blacklist und löscht das Cookie.

| Rolle | Darf | Sieht im Belegungsplan |
| --- | --- | --- |
| `employee` | für sich selbst buchen, eigene Buchungen ändern/stornieren, abholen und zurückgeben (km-Stand), Fahrzeugliste ansehen | Belegung aller Fahrzeuge, aber nur bei eigenen Buchungen Name und Zweck |
| `fleet_manager` | zusätzlich für andere buchen, Fahrzeuge, Termine und Werkstattbesuche pflegen, Dashboard, Einstellungen | alle Details |
| `admin` | zusätzlich Einstellungs-Tabs Mitarbeiter & Rollen, Abteilungen & Pools | alle Details |

Im Frontend schützt `roleGuard` die Routen, und die Seitenleiste zeigt je Rolle ein anderes Menü. Das ist nur Komfort: Die eigentliche Prüfung passiert in den DRF-Permissions, zum Beispiel `IsOwnBookingOrFleetManager`. Bei Buchungen eines `employee` setzt das Backend den Fahrer selbst aus dem Token, ein mitgeschicktes Feld wird ignoriert.

## Styling: Tailwind und SCSS

Die Farben aus dem UI-Entwurf werden einmal als Design-Tokens in Tailwind hinterlegt; Komponenten verwenden nur diese Namen, nie Hex-Werte.

| Token | Wert | Verwendung |
| --- | --- | --- |
| `primary` | #1F5FAD | Hauptbuttons, Links, aktiver Tab |
| `surface` / `canvas` | #FFFFFF / #F3F5F7 | Karten / Seitenhintergrund |
| `ink` / `ink-muted` | #17202A / #5A6573 | Text / Nebentext (Kontrast ≥ 4,5:1) |
| `line` | #E2E6EB | Rahmen, Trennlinien |
| `nav` | #16212E | Seitenleiste |
| `status-free` | #E3F4EA auf #1D6B3F | Verfügbar |
| `status-use` | #E4EEFB auf #1F4F8F | In Nutzung, geplant |
| `status-shop` | #FDEBD9 auf #8A4208 | In Werkstatt, bald fällig |
| `status-off` | #ECEEF1 auf #3E4955 | Außer Dienst, offen |
| `danger` | #FCE4E4 auf #A61B1B | Überfällig, Fehler |
| `chart-free` / `chart-use` / `chart-shop` / `chart-off` | #2E8B57 / #2F6FC6 / #E0812B / #9AA3AE | Flächen im Flottenstatus-Balken der Übersicht |

In Tailwind v4 stehen die Tokens in `src/styles.css` im `@theme`-Block (`--color-primary: #1F5FAD;` …), danach gibt es Klassen wie `bg-primary` und `text-ink-muted`. Schrift: Inter, Zahlen mit `tabular-nums`.

**Wann SCSS?** Nur in Komponenten, wo Tailwind-Klassen unlesbar würden: das Grid der `AssetTimeline`, `:host`-Styles, Zustände wie `[aria-selected=true]`. Wiederkehrende Kombinationen (Button, Badge, Karte) werden Angular-Komponenten mit `input()` für die Variante, keine `@apply`-Sammlungen. Der `StatusBadge` mappt den Status aus der API auf die Token-Klasse, damit die Farblogik an genau einer Stelle steht.

## Umsetzungsreihenfolge (Phase 3, 36 Std.)

Gebaut wird in der Reihenfolge der Abhängigkeiten: erst Gerüst und gemeinsame Bausteine, dann die Fahrzeuge, auf die alle anderen Features verweisen. Pro Feature erst Backend (Modell, API), dann OpenAPI-Typen neu erzeugen, dann Frontend.

| Schritt | Std. | Inhalt im Frontend | Fertig, wenn |
| --- | --- | --- | --- |
| 1 Setup | 4 | `ng new`, Tailwind, Tokens, ngx-translate mit `de.json`, Shell mit Navbar, Konto-Menü und einklappbarer Seitenleiste (`LayoutStore`), Routing, Interceptors, OpenAPI-Generierung, JWT-Login mit Refresh | Anmeldung als `employee` und `fleet_manager` klappt, jede Rolle sieht ihr Menü, Einklappen übersteht das Neuladen |
| 2 Fahrzeuge | 6 | `VehiclesStore`, Liste, Detail (Stammdaten), Formular, `StatusBadge`, `MasterDataStore`, Einstellungen-Tab „Fahrzeugdaten“ | Fahrzeug anlegen, ändern, ansehen |
| 3 Wartungsplanung | 6 | `MaintenanceStore`, Terminliste in drei Gruppen, Termin planen, Einstellungen-Tab „Leistungsarten“ | fällige Termine nach Datum und km sichtbar |
| 4 Werkstatthistorie | 4 | Tab Werkstatthistorie, `WorkshopVisitPanel` im Fahrzeugdetail, Termine erledigen, Einstellungen-Tab „Werkstätten“ | Besuch abschließen erzeugt Folgetermin |
| 5 Fahrzeugnutzung | 6 | `UsageStore`, `AssetTimeline` mit Klick auf Balken/freie Tage, Detailpanel, Buchungsformular, Meine Buchungen mit Abholen/Zurückgeben | Mitarbeiter bucht selbst, Doppelbuchung wird abgelehnt |
| 6 Übersicht/Filter | 6 | Filterleiste mit Query-Parametern, Dashboard aus vorhandenen Stores, Tagesansicht | Fahrzeugübersicht mit Suche/Filter erfüllt |
| 7 Integration | 4 | Docker-Build mit nginx, Fehlerfälle, Beispieldaten für beide Rollen, Einstellungen-Tabs „Mitarbeiter & Rollen“ und „Abteilungen & Pools“, Feinschliff | läuft per `docker compose up` |

Die Admin-Tabs stehen bewusst am Ende. Reicht die Zeit nicht, pflegt der Admin diese Daten übergangsweise in der eingebauten Django-Admin-Oberfläche (`/admin`).
