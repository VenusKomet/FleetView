import { Vehicle, VehicleStatus } from '../api/models';

/** Filter der Fahrzeugliste. Steht als Query-Parameter in der URL (`q`, `typ`, `status`, `faellig`). */
export interface VehicleFilter {
  readonly q: string;
  readonly typeId: number | null;
  readonly status: VehicleStatus | null;
  /** nur Fahrzeuge mit Termin überfällig oder in den nächsten 30 Tagen */
  readonly dueOnly: boolean;
}

const VEHICLE_STATUSES: readonly VehicleStatus[] = ['available', 'in_use', 'in_shop', 'blocked', 'decommissioned'];

/** Query-Parameter → Filter; Unbekanntes wird ignoriert. */
export function parseVehicleFilter(params: {
  q?: string | null;
  typ?: string | null;
  status?: string | null;
  faellig?: string | null;
}): VehicleFilter {
  const typeId = Number(params.typ);
  return {
    q: (params.q ?? '').trim(),
    typeId: params.typ && Number.isInteger(typeId) && typeId > 0 ? typeId : null,
    status: VEHICLE_STATUSES.find((s) => s === params.status) ?? null,
    dueOnly: params.faellig === '1' || params.faellig === 'true',
  };
}

/** Für den Vergleich: Kleinbuchstaben, ohne Leerzeichen und Bindestriche („os st101“ findet „OS-ST 101“) */
function compact(text: string): string {
  return text.toLocaleLowerCase('de').replace(/[\s-]+/g, '');
}

/** Suche über Kennzeichen, FIN, Hersteller/Modell und Mitarbeiter („Aktuell bei“). */
export function matchesSearch(vehicle: Vehicle, q: string): boolean {
  const needle = compact(q);
  if (needle === '') return true;
  const holder = vehicle.current_holder?.kind === 'driver' ? (vehicle.current_holder.name ?? '') : '';
  return [vehicle.license_plate, vehicle.vin, `${vehicle.manufacturer.name} ${vehicle.model.name}`, holder].some(
    (field) => compact(field).includes(needle),
  );
}

/**
 * Wendet alle Filter außer dem Status an. Die Status-Chips zählen auf dieser Menge,
 * damit „In Nutzung · 2“ zur Suche passt.
 */
export function filterWithoutStatus(
  vehicles: readonly Vehicle[],
  filter: VehicleFilter,
  dueVehicleIds: ReadonlySet<number>,
): Vehicle[] {
  return vehicles.filter(
    (v) =>
      (filter.typeId === null || v.vehicle_type.id === filter.typeId) &&
      (!filter.dueOnly || dueVehicleIds.has(v.id)) &&
      matchesSearch(v, filter.q),
  );
}

export function applyVehicleFilter(
  vehicles: readonly Vehicle[],
  filter: VehicleFilter,
  dueVehicleIds: ReadonlySet<number>,
): Vehicle[] {
  return filterWithoutStatus(vehicles, filter, dueVehicleIds).filter(
    (v) => filter.status === null || v.status === filter.status,
  );
}

export function countByStatus(vehicles: readonly Vehicle[]): Partial<Record<VehicleStatus, number>> {
  const counts: Partial<Record<VehicleStatus, number>> = {};
  for (const v of vehicles) counts[v.status] = (counts[v.status] ?? 0) + 1;
  return counts;
}
