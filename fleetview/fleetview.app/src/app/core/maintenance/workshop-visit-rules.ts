import { ServiceType, WorkshopVisit } from '../api/models';
import { addMonths, parseIsoDate, toIsoDate } from './appointment-due';

/** Summe der Positionen; leere oder ungültige Beträge zählen als 0. */
export function totalCost(items: readonly { cost: number | null }[]): number {
  return items.reduce((sum, item) => sum + (Number.isFinite(item.cost) ? (item.cost as number) : 0), 0);
}

/**
 * Vorschau des Folgetermins – dieselbe Regel wie im Backend:
 * „Bis“-Datum + Monatsintervall bzw. km-Stand des Besuchs + km-Intervall. Ohne Intervall keiner.
 */
export function followUpPreview(
  serviceType: Pick<ServiceType, 'interval_months' | 'interval_km'>,
  endDate: string | null,
  mileage: number | null,
): { due_date: string | null; due_mileage: number | null } | null {
  const months = serviceType.interval_months ?? null;
  const km = serviceType.interval_km ?? null;
  if (months === null && km === null) return null;
  return {
    due_date: months !== null && endDate ? toIsoDate(addMonths(parseIsoDate(endDate), months)) : null,
    due_mileage: km !== null && mileage !== null ? mileage + km : null,
  };
}

export interface CostSummary {
  readonly thisYear: number;
  readonly total: number;
  readonly visitCount: number;
}

/** Werkstattkosten eines Fahrzeugs: laufendes Jahr (nach Beginn des Besuchs), gesamt, Anzahl. */
export function costSummary(visits: readonly WorkshopVisit[], year: number): CostSummary {
  let thisYear = 0;
  let total = 0;
  for (const visit of visits) {
    total += visit.total_cost;
    if (parseIsoDate(visit.start_date).getFullYear() === year) thisYear += visit.total_cost;
  }
  return { thisYear, total, visitCount: visits.length };
}
