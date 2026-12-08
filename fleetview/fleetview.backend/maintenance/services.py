"""Fachlogik zum Abschließen eines Werkstattbesuchs."""

import calendar
from datetime import date

from django.db import transaction

from .models import Appointment, AppointmentStatus, WorkshopVisit


def add_months(day: date, months: int) -> date:
    """Datum + Monate; am Monatsende auf den letzten Tag gekürzt (31.01. + 1 Monat = 28./29.02.)."""
    month_index = day.month - 1 + months
    year, month = day.year + month_index // 12, month_index % 12 + 1
    return date(year, month, min(day.day, calendar.monthrange(year, month)[1]))


def follow_up_for(appointment: Appointment, visit_end: date, visit_mileage: int) -> Appointment | None:
    """Folgetermin aus dem Intervall der Leistungsart; ohne Intervall keiner."""
    service_type = appointment.service_type
    if service_type.interval_months is None and service_type.interval_km is None:
        return None
    return Appointment(
        vehicle=appointment.vehicle,
        service_type=service_type,
        due_date=add_months(visit_end, service_type.interval_months) if service_type.interval_months else None,
        due_mileage=visit_mileage + service_type.interval_km if service_type.interval_km else None,
        status=AppointmentStatus.OPEN,
    )


@transaction.atomic
def complete_visit(visit: WorkshopVisit, end_date: date, appointments: list[Appointment]) -> list[Appointment]:
    """Setzt das Enddatum, erledigt die Termine und legt ihre Folgetermine an. Gibt die Folgetermine zurück."""
    visit.end_date = end_date
    visit.save(update_fields=["end_date"])

    follow_ups = []
    for appointment in appointments:
        appointment.status = AppointmentStatus.DONE
        appointment.completed_by = visit
        appointment.save(update_fields=["status", "completed_by"])
        follow_up = follow_up_for(appointment, end_date, visit.mileage)
        if follow_up is not None:
            follow_up.save()
            follow_ups.append(follow_up)
    return follow_ups
