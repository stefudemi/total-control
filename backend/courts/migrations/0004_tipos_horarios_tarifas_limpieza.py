"""Paso 3/3: reemplaza los campos viejos de Cancha y crea Tarifa."""
import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('courts', '0003_tipos_horarios_datos'),
    ]

    operations = [
        migrations.RemoveConstraint(
            model_name='court',
            name='court_opening_before_closing',
        ),
        migrations.RemoveField(
            model_name='court',
            name='opening_time',
        ),
        migrations.RemoveField(
            model_name='court',
            name='closing_time',
        ),
        migrations.RemoveField(
            model_name='court',
            name='court_type',
        ),
        migrations.RenameField(
            model_name='court',
            old_name='court_type_ref',
            new_name='court_type',
        ),
        migrations.AlterField(
            model_name='court',
            name='court_type',
            field=models.ForeignKey(default='covered', on_delete=django.db.models.deletion.PROTECT, related_name='courts', to='courts.courttype', verbose_name='tipo'),
        ),
        migrations.CreateModel(
            name='Rate',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('start_time', models.TimeField(verbose_name='hora desde')),
                ('end_time', models.TimeField(verbose_name='hora hasta')),
                ('price_per_hour', models.DecimalField(decimal_places=2, max_digits=10, verbose_name='precio por hora')),
                ('valid_from', models.DateField(verbose_name='vigente desde')),
                ('is_active', models.BooleanField(default=True, verbose_name='activa')),
                ('court_type', models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, related_name='rates', to='courts.courttype', verbose_name='tipo de cancha')),
            ],
            options={
                'verbose_name': 'tarifa',
                'verbose_name_plural': 'tarifas',
                'ordering': ['court_type', 'start_time'],
                'constraints': [
                    models.CheckConstraint(condition=models.Q(('start_time__lt', models.F('end_time'))), name='rate_start_before_end'),
                    models.CheckConstraint(condition=models.Q(('price_per_hour__gt', 0)), name='rate_price_positive'),
                ],
            },
        ),
    ]
