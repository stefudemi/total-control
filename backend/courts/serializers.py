from decimal import Decimal

from django.db import transaction
from rest_framework import serializers

from .models import Court, CourtSchedule, CourtType, Rate

CLOSING_ERROR = 'La hora de cierre debe ser posterior a la de apertura.'


class CourtTypeSerializer(serializers.ModelSerializer):
    class Meta:
        model = CourtType
        fields = ['code', 'name', 'description', 'is_active']

    def update(self, instance, validated_data):
        validated_data.pop('code', None)  # el código es la clave: no se cambia
        return super().update(instance, validated_data)


class CourtScheduleSerializer(serializers.ModelSerializer):
    weekday_name = serializers.CharField(source='get_weekday_display', read_only=True)

    class Meta:
        model = CourtSchedule
        fields = ['weekday', 'weekday_name', 'opening_time', 'closing_time']

    def validate(self, attrs):
        if attrs['opening_time'] >= attrs['closing_time']:
            raise serializers.ValidationError({'closing_time': CLOSING_ERROR})
        return attrs


class CourtSerializer(serializers.ModelSerializer):
    """Cancha con su tipo y su horario semanal.

    El horario se puede cargar día por día (`schedules`) o, como atajo, con
    `opening_time` y `closing_time`, que se aplican a los 7 días.
    """

    court_type = serializers.PrimaryKeyRelatedField(
        queryset=CourtType.objects.filter(is_active=True), required=False
    )
    court_type_name = serializers.CharField(source='court_type.name', read_only=True)
    schedules = CourtScheduleSerializer(many=True, required=False)
    opening_time = serializers.TimeField(write_only=True, required=False)
    closing_time = serializers.TimeField(write_only=True, required=False)

    class Meta:
        model = Court
        fields = [
            'id', 'name', 'court_type', 'court_type_name', 'description',
            'schedules', 'opening_time', 'closing_time', 'is_active',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'is_active', 'created_at', 'updated_at']

    def validate(self, attrs):
        opening = attrs.get('opening_time')
        closing = attrs.get('closing_time')
        schedules = attrs.get('schedules')
        if (opening is None) != (closing is None):
            raise serializers.ValidationError(
                {'closing_time': 'Indicá la hora de apertura y la de cierre.'}
            )
        if opening is not None and opening >= closing:
            raise serializers.ValidationError({'closing_time': CLOSING_ERROR})
        if opening is not None and schedules is not None:
            raise serializers.ValidationError(
                {'schedules': 'Indicá el horario por día o el horario general, no los dos.'}
            )
        if schedules is not None:
            days = [s['weekday'] for s in schedules]
            if len(days) != len(set(days)):
                raise serializers.ValidationError(
                    {'schedules': 'Hay días de la semana repetidos.'}
                )
        if self.instance is None and opening is None and not schedules:
            raise serializers.ValidationError(
                {'schedules': 'Indicá el horario de la cancha.'}
            )
        return attrs

    @staticmethod
    def _pop_schedules(validated_data):
        """Saca el horario de los datos y lo devuelve como lista (o None)."""
        schedules = validated_data.pop('schedules', None)
        opening = validated_data.pop('opening_time', None)
        closing = validated_data.pop('closing_time', None)
        if opening is not None:
            schedules = [
                {'weekday': day, 'opening_time': opening, 'closing_time': closing}
                for day in range(7)
            ]
        return schedules

    @staticmethod
    def _save_schedules(court, schedules):
        court.schedules.all().delete()
        CourtSchedule.objects.bulk_create(
            [CourtSchedule(court=court, **data) for data in schedules]
        )

    def create(self, validated_data):
        schedules = self._pop_schedules(validated_data)
        with transaction.atomic():
            court = Court.objects.create(**validated_data)
            self._save_schedules(court, schedules)
        return court

    def update(self, instance, validated_data):
        schedules = self._pop_schedules(validated_data)
        with transaction.atomic():
            for attr, value in validated_data.items():
                setattr(instance, attr, value)
            instance.save()
            if schedules is not None:
                self._save_schedules(instance, schedules)
        return instance


class RateSerializer(serializers.ModelSerializer):
    court_type_name = serializers.CharField(source='court_type.name', read_only=True)
    price_per_hour = serializers.DecimalField(max_digits=10, decimal_places=2, min_value=Decimal('0.01'))

    class Meta:
        model = Rate
        fields = [
            'id', 'court_type', 'court_type_name', 'start_time', 'end_time',
            'price_per_hour', 'valid_from', 'is_active',
        ]
        read_only_fields = ['id']

    def validate(self, attrs):
        start = attrs.get('start_time', getattr(self.instance, 'start_time', None))
        end = attrs.get('end_time', getattr(self.instance, 'end_time', None))
        if start and end and start >= end:
            raise serializers.ValidationError(
                {'end_time': 'La hora hasta debe ser posterior a la hora desde.'}
            )
        return attrs


class AvailabilityQuerySerializer(serializers.Serializer):
    date = serializers.DateField()
