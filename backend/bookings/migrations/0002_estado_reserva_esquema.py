"""Paso 1/3: crea EstadoReserva y una FK temporal en Reserva."""
import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('bookings', '0001_initial'),
    ]

    operations = [
        migrations.CreateModel(
            name='BookingStatus',
            fields=[
                ('code', models.SlugField(max_length=20, primary_key=True, serialize=False, verbose_name='código')),
                ('name', models.CharField(max_length=50, unique=True, verbose_name='nombre')),
                ('description', models.TextField(blank=True, verbose_name='descripción')),
            ],
            options={
                'verbose_name': 'estado de reserva',
                'verbose_name_plural': 'estados de reserva',
                'ordering': ['code'],
            },
        ),
        migrations.AddField(
            model_name='booking',
            name='status_ref',
            field=models.ForeignKey(null=True, on_delete=django.db.models.deletion.PROTECT, related_name='+', to='bookings.bookingstatus'),
        ),
    ]
