"""Roles del sistema.

Cada rol es un grupo de Django (tabla `auth_group`), y un usuario tiene un rol
por pertenecer a ese grupo (tabla `auth_user_groups`):

- Administradores: gestionan canchas, tipos, tarifas y usuarios.
- Empleados: operan reservas, clientes y agenda.

Un superusuario siempre se considera administrador.
"""
ADMINS_GROUP = 'Administradores'
EMPLOYEES_GROUP = 'Empleados'
ROLE_GROUPS = {'admin': ADMINS_GROUP, 'employee': EMPLOYEES_GROUP}


def _in_group(user, name) -> bool:
    return user.groups.filter(name=name).exists()


def _is_active_user(user) -> bool:
    return bool(user and user.is_authenticated and user.is_active)


def is_admin(user) -> bool:
    if not _is_active_user(user):
        return False
    return user.is_superuser or _in_group(user, ADMINS_GROUP)


def is_staff_member(user) -> bool:
    if not _is_active_user(user):
        return False
    return is_admin(user) or _in_group(user, EMPLOYEES_GROUP)


def get_role(user) -> str:
    if user.is_superuser or _in_group(user, ADMINS_GROUP):
        return 'admin'
    return 'employee'
