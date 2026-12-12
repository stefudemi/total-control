from django.contrib import admin

from .models import Court, CourtSchedule, CourtType, Rate


class CourtScheduleInline(admin.TabularInline):
    model = CourtSchedule
    extra = 0
    max_num = 7


@admin.register(Court)
class CourtAdmin(admin.ModelAdmin):
    list_display = ('name', 'court_type', 'is_active')
    list_filter = ('court_type', 'is_active')
    search_fields = ('name',)
    inlines = [CourtScheduleInline]


@admin.register(CourtType)
class CourtTypeAdmin(admin.ModelAdmin):
    list_display = ('code', 'name', 'is_active')


@admin.register(Rate)
class RateAdmin(admin.ModelAdmin):
    list_display = ('court_type', 'start_time', 'end_time', 'price_per_hour', 'valid_from', 'is_active')
    list_filter = ('court_type', 'is_active')
