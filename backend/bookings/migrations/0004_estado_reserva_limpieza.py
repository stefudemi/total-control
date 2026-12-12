"""Paso 3/3: reemplaza el campo de texto `status` por la FK a EstadoReserva.

La restricción de exclusión se quita y se vuelve a crear porque depende de la
columna de estado.
"""
import bookings.models
import django.contrib.postgres.constraints
import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('bookings', '0003_estado_reserva_datos'),
    ]

    operations = [
        migrations.RemoveConstraint(
            model_name='booking',
            name='booking_no_overlap_confirmed',
        ),
        migrations.RemoveField(
            model_name='booking',
            name='status',
        ),
        migrations.RenameField(
            model_name='booking',
            old_name='status_ref',
            new_name='status',
        ),
        migrations.AlterField(
            model_name='booking',
            name='status',
            field=models.ForeignKey(default='confirmed', on_delete=django.db.models.deletion.PROTECT, related_name='bookings', to='bookings.bookingstatus', verbose_name='estado'),
        ),
        migrations.AddConstraint(
            model_name='booking',
            constraint=django.contrib.postgres.constraints.ExclusionConstraint(condition=models.Q(('status', 'confirmed')), expressions=[('court', '='), (bookings.models.TsTzRange('start_at', 'end_at', models.Value('[)')), '&&')], name='booking_no_overlap_confirmed'),
        ),
    ]
