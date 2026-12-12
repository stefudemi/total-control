"""Paso 1/3: crea TipoCancha, HorarioCancha y una FK temporal en Cancha."""
import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('courts', '0001_initial'),
    ]

    operations = [
        migrations.CreateModel(
            name='CourtType',
            fields=[
                ('code', models.SlugField(max_length=20, primary_key=True, serialize=False, verbose_name='código')),
                ('name', models.CharField(max_length=50, unique=True, verbose_name='nombre')),
                ('description', models.TextField(blank=True, verbose_name='descripción')),
                ('is_active', models.BooleanField(default=True, verbose_name='activo')),
            ],
            options={
                'verbose_name': 'tipo de cancha',
                'verbose_name_plural': 'tipos de cancha',
                'ordering': ['name'],
            },
        ),
        migrations.CreateModel(
            name='CourtSchedule',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('weekday', models.PositiveSmallIntegerField(choices=[(0, 'Lunes'), (1, 'Martes'), (2, 'Miércoles'), (3, 'Jueves'), (4, 'Viernes'), (5, 'Sábado'), (6, 'Domingo')], verbose_name='día de la semana')),
                ('opening_time', models.TimeField(verbose_name='hora de apertura')),
                ('closing_time', models.TimeField(verbose_name='hora de cierre')),
                ('court', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='schedules', to='courts.court', verbose_name='cancha')),
            ],
            options={
                'verbose_name': 'horario de cancha',
                'verbose_name_plural': 'horarios de cancha',
                'ordering': ['court', 'weekday'],
                'constraints': [
                    models.UniqueConstraint(fields=('court', 'weekday'), name='schedule_unique_court_day'),
                    models.CheckConstraint(condition=models.Q(('opening_time__lt', models.F('closing_time'))), name='schedule_opening_before_closing'),
                    models.CheckConstraint(condition=models.Q(('weekday__gte', 0), ('weekday__lte', 6)), name='schedule_valid_weekday'),
                ],
            },
        ),
        migrations.AddField(
            model_name='court',
            name='court_type_ref',
            field=models.ForeignKey(null=True, on_delete=django.db.models.deletion.PROTECT, related_name='+', to='courts.courttype'),
        ),
    ]
