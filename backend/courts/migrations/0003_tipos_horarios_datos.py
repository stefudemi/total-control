"""Paso 2/3: carga los tipos de cancha y pasa los datos de las canchas existentes.

Va en una migración aparte porque PostgreSQL no permite modificar una tabla
en la misma transacción en la que se actualizaron filas con claves foráneas.
"""
from django.db import migrations

COURT_TYPES = [
    ('covered', 'Techada', 'Cancha bajo techo, se puede usar con lluvia.'),
    ('uncovered', 'Descubierta', 'Cancha al aire libre.'),
]


def forwards(apps, schema_editor):
    CourtType = apps.get_model('courts', 'CourtType')
    Court = apps.get_model('courts', 'Court')
    CourtSchedule = apps.get_model('courts', 'CourtSchedule')

    for code, name, description in COURT_TYPES:
        CourtType.objects.get_or_create(
            code=code, defaults={'name': name, 'description': description}
        )

    for court in Court.objects.all():
        court.court_type_ref_id = court.court_type or 'covered'
        court.save(update_fields=['court_type_ref'])
        # El horario único de la cancha pasa a valer para los 7 días.
        CourtSchedule.objects.bulk_create([
            CourtSchedule(
                court=court, weekday=day,
                opening_time=court.opening_time, closing_time=court.closing_time,
            )
            for day in range(7)
        ])


def backwards(apps, schema_editor):
    Court = apps.get_model('courts', 'Court')
    CourtSchedule = apps.get_model('courts', 'CourtSchedule')
    for court in Court.objects.all():
        court.court_type = court.court_type_ref_id or 'covered'
        first = CourtSchedule.objects.filter(court=court).order_by('weekday').first()
        if first:
            court.opening_time, court.closing_time = first.opening_time, first.closing_time
        court.save(update_fields=['court_type', 'opening_time', 'closing_time'])
    CourtSchedule.objects.all().delete()


class Migration(migrations.Migration):

    dependencies = [
        ('courts', '0002_tipos_horarios_tarifas_esquema'),
    ]

    operations = [
        migrations.RunPython(forwards, backwards),
    ]
