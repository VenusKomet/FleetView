/** Datentypen der AssetTimeline. Die Komponente kennt keine Fahrzeuge oder Rollen, nur Zeilen, Balken und Marker. */

/** Farbe eines Balkens: läuft, reserviert, abgeschlossen, Werkstatt, fremd belegt (ohne Details) */
export type TimelineBarKind = 'active' | 'reserved' | 'done' | 'workshop' | 'occupied';

export interface TimelineRow {
  readonly id: string;
  readonly label: string;
  readonly sublabel?: string;
  /** freie Tage sind anklickbar (zum Buchen) */
  readonly bookable: boolean;
}

export interface TimelineBar {
  readonly id: string;
  readonly rowId: string;
  readonly start: Date;
  /** exklusiv: endet die Buchung um 17:00, ist der Tag noch belegt */
  readonly end: Date;
  readonly kind: TimelineBarKind;
  readonly labelKey: string;
  readonly labelParams?: Record<string, unknown>;
}

export interface TimelineMarker {
  readonly id: string;
  readonly rowId: string;
  readonly date: Date;
  readonly labelKey: string;
  readonly labelParams?: Record<string, unknown>;
}

export interface FreeSlot {
  readonly rowId: string;
  readonly day: Date;
}
