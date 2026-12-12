"""Crea el rol Administradores y le asigna los usuarios que eran `is_staff`."""
from django.db import migrations


def forwards(apps, schema_editor):
    Group = apps.get_model('auth', 'Group')
    User = apps.get_model('auth', 'User')
    admins, _ = Group.objects.get_or_create(name='Administradores')
    Group.objects.get_or_create(name='Empleados')
    for user in User.objects.filter(is_staff=True):
        user.groups.add(admins)


def backwards(apps, schema_editor):
    Group = apps.get_model('auth', 'Group')
    Group.objects.filter(name='Administradores').delete()


class Migration(migrations.Migration):
    dependencies = [('accounts', '0001_create_employees_group')]
    operations = [migrations.RunPython(forwards, backwards)]
