"""Paso 2/3: carga los estados y los asigna a las reservas existentes.

Va en una migración aparte porque PostgreSQL no permite modificar una tabla
en la misma transacción en la que se actualizaron filas con claves foráneas.
"""
from django.db import migrations
from django.db.models import F

STATUSES = [
    ('confirmed', 'Confirmada', 'Reserva vigente: ocupa la cancha en ese horario.'),
    ('cancelled', 'Cancelada', 'Reserva anulada: se conserva como historial y libera el horario.'),
]


def forwards(apps, schema_editor):
    BookingStatus = apps.get_model('bookings', 'BookingStatus')
    Booking = apps.get_model('bookings', 'Booking')
    for code, name, description in STATUSES:
        BookingStatus.objects.get_or_create(
            code=code, defaults={'name': name, 'description': description}
        )
    Booking.objects.update(status_ref=F('status'))


def backwards(apps, schema_editor):
    Booking = apps.get_model('bookings', 'Booking')
    Booking.objects.update(status=F('status_ref'))


class Migration(migrations.Migration):

    dependencies = [
        ('bookings', '0002_estado_reserva_esquema'),
    ]

    operations = [
        migrations.RunPython(forwards, backwards),
    ]
