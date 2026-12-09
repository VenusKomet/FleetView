"""Rechte über Rollen. Das Frontend blendet nur aus – entschieden wird hier."""

from rest_framework.permissions import SAFE_METHODS, BasePermission

from .models import Role


class IsFleetManagerOrReadOnly(BasePermission):
    """Lesen: jeder Angemeldete. Anlegen, Ändern, Löschen: nur die Fuhrparkleitung."""

    message = "Dafür fehlt dir die Berechtigung."

    def has_permission(self, request, view) -> bool:
        user = request.user
        if not (user and user.is_authenticated):
            return False
        if request.method in SAFE_METHODS:
            return True
        return user.has_role(Role.Name.FLEET_MANAGER)


class IsFleetManager(BasePermission):
    """Nur die Fuhrparkleitung (lesen und schreiben)."""

    message = "Dafür fehlt dir die Berechtigung."

    def has_permission(self, request, view) -> bool:
        user = request.user
        return bool(user and user.is_authenticated and user.has_role(Role.Name.FLEET_MANAGER))


class IsAdmin(BasePermission):
    """Nur die Rolle admin: Mitarbeiter, Rollen, Abteilungen und Pools pflegen."""

    message = "Dafür fehlt dir die Berechtigung."

    def has_permission(self, request, view) -> bool:
        user = request.user
        return bool(user and user.is_authenticated and user.has_role(Role.Name.ADMIN))


class IsAdminOrReadOnly(IsAdmin):
    """Lesen: jeder Angemeldete. Schreiben: nur admin."""

    def has_permission(self, request, view) -> bool:
        user = request.user
        if not (user and user.is_authenticated):
            return False
        return request.method in SAFE_METHODS or super().has_permission(request, view)
