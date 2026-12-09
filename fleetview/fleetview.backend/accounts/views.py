"""Anmeldung per JWT.

- Der Access-Token (15 Min.) steht im Antwort-Body und bleibt im Frontend nur im Arbeitsspeicher.
- Der Refresh-Token (8 Std.) steht nur im HttpOnly-Cookie, JavaScript kommt nicht an ihn heran.
- Jeder Refresh liefert einen neuen Refresh-Token (Rotation), der alte landet auf der Blacklist.
"""

from django.conf import settings
from django.db.models import Count, ProtectedError
from drf_spectacular.utils import OpenApiResponse, extend_schema
from rest_framework import generics, mixins, status, viewsets
from rest_framework.exceptions import NotAuthenticated
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import InvalidToken, TokenError
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer, TokenRefreshSerializer
from rest_framework_simplejwt.tokens import RefreshToken

from .models import Department, Employee
from .permissions import IsAdmin, IsAdminOrReadOnly, IsFleetManager
from .serializers import (
    AccessTokenSerializer,
    DepartmentSerializer,
    EmployeeAccountSerializer,
    EmployeeRefSerializer,
    LoginSerializer,
    MeSerializer,
    PasswordChangeSerializer,
)

COOKIE = settings.REFRESH_COOKIE


def set_refresh_cookie(response: Response, refresh: str) -> None:
    response.set_cookie(
        COOKIE["key"],
        refresh,
        max_age=int(settings.SIMPLE_JWT["REFRESH_TOKEN_LIFETIME"].total_seconds()),
        path=COOKIE["path"],
        secure=COOKIE["secure"],
        httponly=COOKIE["httponly"],
        samesite=COOKIE["samesite"],
    )


def delete_refresh_cookie(response: Response) -> None:
    response.delete_cookie(COOKIE["key"], path=COOKIE["path"], samesite=COOKIE["samesite"])


class PublicAuthView(APIView):
    """Basis für Endpunkte ohne Access-Token.

    Ohne Authentifizierungsklassen würde DRF Fehler als 403 melden; das Frontend erwartet aber 401,
    deshalb geben wir den WWW-Authenticate-Header selbst an.
    """

    permission_classes = [AllowAny]
    authentication_classes = []

    def get_authenticate_header(self, request):
        return 'Bearer realm="api"'


class LoginView(PublicAuthView):
    """POST /api/auth/token/ – E-Mail und Passwort gegen Access-Token (Body) und Refresh-Token (Cookie)."""

    @extend_schema(
        operation_id="auth_login",
        request=LoginSerializer,
        responses={200: AccessTokenSerializer, 401: OpenApiResponse(description="Anmeldedaten falsch")},
    )
    def post(self, request):
        serializer = TokenObtainPairSerializer(data=request.data)
        try:
            serializer.is_valid(raise_exception=True)
        except TokenError as exc:
            raise InvalidToken(exc.args[0]) from exc

        response = Response({"access": serializer.validated_data["access"]})
        set_refresh_cookie(response, serializer.validated_data["refresh"])
        return response


class RefreshView(PublicAuthView):
    """POST /api/auth/token/refresh/ – liest den Refresh-Token aus dem Cookie und liefert einen neuen Access-Token."""

    @extend_schema(
        operation_id="auth_refresh",
        request=None,
        responses={200: AccessTokenSerializer, 401: OpenApiResponse(description="Kein oder ungültiger Refresh-Token")},
    )
    def post(self, request):
        refresh = request.COOKIES.get(COOKIE["key"])
        if not refresh:
            raise NotAuthenticated("Kein Refresh-Token vorhanden.")

        serializer = TokenRefreshSerializer(data={"refresh": refresh})
        try:
            serializer.is_valid(raise_exception=True)
        except TokenError:
            response = Response({"detail": "Sitzung abgelaufen."}, status=status.HTTP_401_UNAUTHORIZED)
            delete_refresh_cookie(response)
            return response

        response = Response({"access": serializer.validated_data["access"]})
        # Bei ROTATE_REFRESH_TOKENS gibt simplejwt einen neuen Refresh-Token zurück
        if "refresh" in serializer.validated_data:
            set_refresh_cookie(response, serializer.validated_data["refresh"])
        return response


class LogoutView(PublicAuthView):
    """POST /api/auth/logout/ – setzt den Refresh-Token auf die Blacklist und löscht das Cookie.

    Funktioniert auch mit abgelaufenem Access-Token, damit Abmelden immer klappt.
    """

    @extend_schema(operation_id="auth_logout", request=None, responses={204: None})
    def post(self, request):
        refresh = request.COOKIES.get(COOKIE["key"])
        if refresh:
            try:
                RefreshToken(refresh).blacklist()
            except TokenError:
                pass  # bereits ungültig – Ziel ist erreicht
        response = Response(status=status.HTTP_204_NO_CONTENT)
        delete_refresh_cookie(response)
        return response


class MeView(APIView):
    """GET /api/auth/me/ – der angemeldete Mitarbeiter samt Rollen und Abteilung."""

    permission_classes = [IsAuthenticated]

    @extend_schema(operation_id="auth_me", responses=MeSerializer)
    def get(self, request):
        return Response(MeSerializer(request.user).data)


class EmployeeListView(generics.ListAPIView):
    """GET /api/employees/ – aktive Mitarbeiter mit Namen, z. B. als Fahrer beim Buchen. Nur Fuhrparkleitung."""

    permission_classes = [IsFleetManager]
    serializer_class = EmployeeRefSerializer
    pagination_class = None
    queryset = Employee.objects.filter(is_active=True).order_by("last_name", "first_name")


class PasswordChangeView(APIView):
    """POST /api/auth/password/ – eigenes Passwort ändern (altes Passwort zur Bestätigung)."""

    permission_classes = [IsAuthenticated]

    @extend_schema(operation_id="auth_password_change", request=PasswordChangeSerializer, responses={204: None})
    def post(self, request):
        serializer = PasswordChangeSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        request.user.set_password(serializer.validated_data["new_password"])
        request.user.save(update_fields=["password"])
        return Response(status=status.HTTP_204_NO_CONTENT)


class EmployeeAccountViewSet(
    mixins.ListModelMixin, mixins.RetrieveModelMixin, mixins.CreateModelMixin, mixins.UpdateModelMixin,
    viewsets.GenericViewSet,
):
    """Mitarbeiterkonten (nur admin). Gelöscht wird nicht – Konten werden deaktiviert, Buchungen bleiben."""

    permission_classes = [IsAdmin]
    serializer_class = EmployeeAccountSerializer
    pagination_class = None
    queryset = Employee.objects.select_related("department").prefetch_related("roles").order_by("last_name", "first_name")


class DepartmentViewSet(viewsets.ModelViewSet):
    """Abteilungen: lesen alle, pflegen nur admin. Löschen nur ohne Mitarbeiter."""

    permission_classes = [IsAdminOrReadOnly]
    serializer_class = DepartmentSerializer
    pagination_class = None

    def get_queryset(self):
        return Department.objects.annotate(employee_count=Count("employees")).order_by("name")

    def destroy(self, request, *args, **kwargs):
        try:
            return super().destroy(request, *args, **kwargs)
        except ProtectedError:
            return Response(
                {"detail": "Der Abteilung sind noch Mitarbeiter zugeordnet."}, status=status.HTTP_409_CONFLICT
            )
