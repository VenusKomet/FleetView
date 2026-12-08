from django.contrib.auth.base_user import BaseUserManager
from django.contrib.auth.models import AbstractUser
from django.db import models


class Role(models.Model):
    """Rolle eines Mitarbeiters. Rechte laufen ausschließlich über Rollen, nie über ein Admin-Flag."""

    class Name(models.TextChoices):
        EMPLOYEE = "employee", "Mitarbeiter"
        FLEET_MANAGER = "fleet_manager", "Fuhrparkleitung"
        ADMIN = "admin", "Administration"

    name = models.CharField(max_length=32, unique=True, choices=Name.choices)

    class Meta:
        ordering = ["name"]
        verbose_name = "Rolle"
        verbose_name_plural = "Rollen"

    def __str__(self) -> str:
        return self.get_name_display()


class Department(models.Model):
    name = models.CharField(max_length=100, unique=True)

    class Meta:
        ordering = ["name"]
        verbose_name = "Abteilung"
        verbose_name_plural = "Abteilungen"

    def __str__(self) -> str:
        return self.name


class EmployeeManager(BaseUserManager):
    """Anmeldung über E-Mail statt Benutzername. Jeder neue Employee bekommt die Rolle `employee`."""

    use_in_migrations = True

    def _create_user(self, email, password, **extra_fields):
        if not email:
            raise ValueError("Eine E-Mail-Adresse ist erforderlich.")
        user = self.model(email=self.normalize_email(email), **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        default_role = Role.objects.filter(name=Role.Name.EMPLOYEE).first()
        if default_role:
            user.roles.add(default_role)
        return user

    def create_user(self, email, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", False)
        extra_fields.setdefault("is_superuser", False)
        return self._create_user(email, password, **extra_fields)

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        return self._create_user(email, password, **extra_fields)


class Employee(AbstractUser):
    """Mitarbeiter und gleichzeitig das Django-Benutzermodell (AUTH_USER_MODEL)."""

    username = None
    email = models.EmailField("E-Mail", unique=True)
    employee_number = models.CharField("Personalnummer", max_length=20, unique=True)
    department = models.ForeignKey(
        Department,
        on_delete=models.PROTECT,
        related_name="employees",
        null=True,
        blank=True,
        verbose_name="Abteilung",
    )
    roles = models.ManyToManyField(Role, related_name="employees", blank=True, verbose_name="Rollen")

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["employee_number", "first_name", "last_name"]

    objects = EmployeeManager()

    class Meta:
        ordering = ["last_name", "first_name"]
        verbose_name = "Mitarbeiter"
        verbose_name_plural = "Mitarbeiter"

    def __str__(self) -> str:
        return f"{self.first_name} {self.last_name}".strip() or self.email

    @property
    def role_names(self) -> list[str]:
        return sorted(role.name for role in self.roles.all())

    def has_role(self, *names: str) -> bool:
        return self.roles.filter(name__in=names).exists()
