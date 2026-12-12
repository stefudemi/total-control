from django.db import models
from django.db.models import F, Q


class CourtType(models.Model):
    """Tipo de cancha (techada, descubierta, ...). Catálogo editable por el admin."""

    COVERED = 'covered'
    UNCOVERED = 'uncovered'

    code = models.SlugField('código', max_length=20, primary_key=True)
    name = models.CharField('nombre', max_length=50, unique=True)
    description = models.TextField('descripción', blank=True)
    is_active = models.BooleanField('activo', default=True)

    class Meta:
        ordering = ['name']
        verbose_name = 'tipo de cancha'
        verbose_name_plural = 'tipos de cancha'

    def __str__(self):
        return self.name


class Court(models.Model):
    """Cancha de pádel del complejo."""

    name = models.CharField('nombre', max_length=100, unique=True)
    court_type = models.ForeignKey(
        CourtType, on_delete=models.PROTECT, related_name='courts',
        default=CourtType.COVERED, verbose_name='tipo',
    )
    description = models.TextField('descripción', blank=True)
    is_active = models.BooleanField('activa', default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['name']
        verbose_name = 'cancha'
        verbose_name_plural = 'canchas'

    def __str__(self):
        return self.name


class CourtSchedule(models.Model):
    """Horario de apertura y cierre de una cancha para un día de la semana.

    Si una cancha no tiene horario para un día, ese día está cerrada.
    """

    class Weekday(models.IntegerChoices):
        MONDAY = 0, 'Lunes'
        TUESDAY = 1, 'Martes'
        WEDNESDAY = 2, 'Miércoles'
        THURSDAY = 3, 'Jueves'
        FRIDAY = 4, 'Viernes'
        SATURDAY = 5, 'Sábado'
        SUNDAY = 6, 'Domingo'

    court = models.ForeignKey(
        Court, on_delete=models.CASCADE, related_name='schedules', verbose_name='cancha'
    )
    weekday = models.PositiveSmallIntegerField('día de la semana', choices=Weekday.choices)
    opening_time = models.TimeField('hora de apertura')
    closing_time = models.TimeField('hora de cierre')

    class Meta:
        ordering = ['court', 'weekday']
        verbose_name = 'horario de cancha'
        verbose_name_plural = 'horarios de cancha'
        constraints = [
            models.UniqueConstraint(fields=['court', 'weekday'], name='schedule_unique_court_day'),
            models.CheckConstraint(
                condition=Q(opening_time__lt=F('closing_time')),
                name='schedule_opening_before_closing',
            ),
            models.CheckConstraint(
                condition=Q(weekday__gte=0, weekday__lte=6), name='schedule_valid_weekday'
            ),
        ]

    def __str__(self):
        return (
            f'{self.court} - {self.get_weekday_display()} '
            f'{self.opening_time:%H:%M}-{self.closing_time:%H:%M}'
        )


class Rate(models.Model):
    """Tarifa por hora de un tipo de cancha en una franja horaria."""

    court_type = models.ForeignKey(
        CourtType, on_delete=models.PROTECT, related_name='rates', verbose_name='tipo de cancha'
    )
    start_time = models.TimeField('hora desde')
    end_time = models.TimeField('hora hasta')
    price_per_hour = models.DecimalField('precio por hora', max_digits=10, decimal_places=2)
    valid_from = models.DateField('vigente desde')
    is_active = models.BooleanField('activa', default=True)

    class Meta:
        ordering = ['court_type', 'start_time']
        verbose_name = 'tarifa'
        verbose_name_plural = 'tarifas'
        constraints = [
            models.CheckConstraint(
                condition=Q(start_time__lt=F('end_time')), name='rate_start_before_end'
            ),
            models.CheckConstraint(
                condition=Q(price_per_hour__gt=0), name='rate_price_positive'
            ),
        ]

    def __str__(self):
        return f'{self.court_type} {self.start_time:%H:%M}-{self.end_time:%H:%M}: ${self.price_per_hour}'
