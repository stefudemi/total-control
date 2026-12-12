from datetime import date, time

from django.contrib.auth import get_user_model
from django.db import IntegrityError
from django.test import TestCase
from rest_framework.test import APITestCase

from .models import Court, CourtSchedule, CourtType, Rate
from .services import get_day_slots

User = get_user_model()


def make_court(days=range(7), **kwargs):
    """Crea una cancha con el mismo horario en los días indicados (todos por defecto)."""
    opening = kwargs.pop('opening_time', time(9, 0))
    closing = kwargs.pop('closing_time', time(23, 0))
    data = dict(name='Cancha 1')
    data.update(kwargs)
    court = Court.objects.create(**data)
    CourtSchedule.objects.bulk_create([
        CourtSchedule(court=court, weekday=day, opening_time=opening, closing_time=closing)
        for day in days
    ])
    return court


class CourtModelTests(TestCase):
    def test_nombre_unico(self):
        make_court()
        with self.assertRaises(IntegrityError):
            make_court()

    def test_apertura_debe_ser_anterior_al_cierre(self):
        with self.assertRaises(IntegrityError):
            make_court(opening_time=time(20, 0), closing_time=time(10, 0))

    def test_un_solo_horario_por_dia(self):
        court = make_court(days=[0])
        with self.assertRaises(IntegrityError):
            CourtSchedule.objects.create(
                court=court, weekday=0, opening_time=time(8, 0), closing_time=time(9, 0)
            )

    def test_tipos_iniciales_y_tipo_por_defecto(self):
        self.assertEqual(
            set(CourtType.objects.values_list('code', flat=True)), {'covered', 'uncovered'}
        )
        self.assertEqual(make_court().court_type_id, CourtType.COVERED)

    def test_tarifa_valida_franja_y_precio(self):
        with self.assertRaises(IntegrityError):
            Rate.objects.create(
                court_type_id='covered', start_time=time(18, 0), end_time=time(9, 0),
                price_per_hour=1000, valid_from=date(2026, 1, 1),
            )


class CourtServiceTests(TestCase):
    def test_genera_turnos_de_30_minutos(self):
        court = make_court(opening_time=time(9, 0), closing_time=time(11, 0))
        slots = get_day_slots(court, date(2030, 1, 1))
        self.assertEqual(len(slots), 4)
        self.assertEqual(slots[0], {'start': '09:00', 'end': '09:30', 'available': True})
        self.assertEqual(slots[-1]['end'], '11:00')

    def test_dia_sin_horario_no_tiene_turnos(self):
        court = make_court(days=[0, 1, 2, 3, 4])  # lunes a viernes
        self.assertEqual(get_day_slots(court, date(2030, 1, 5)), [])  # sábado
        self.assertTrue(get_day_slots(court, date(2030, 1, 7)))  # lunes

    def test_horario_distinto_segun_el_dia(self):
        court = make_court(days=[0])
        CourtSchedule.objects.create(
            court=court, weekday=5, opening_time=time(14, 0), closing_time=time(15, 0)
        )
        self.assertEqual(len(get_day_slots(court, date(2030, 1, 5))), 2)  # sábado
        self.assertEqual(len(get_day_slots(court, date(2030, 1, 7))), 28)  # lunes 9 a 23

    def test_cancha_inactiva_sin_turnos_disponibles(self):
        court = make_court(is_active=False)
        slots = get_day_slots(court, date(2030, 1, 1))
        self.assertFalse(any(s['available'] for s in slots))


class CourtAPITests(APITestCase):
    url = '/api/courts/'

    def setUp(self):
        from accounts.tests import make_admin
        self.user = make_admin()
        self.client.force_authenticate(self.user)
        self.payload = {
            'name': 'Cancha Central', 'court_type': 'covered',
            'opening_time': '09:00', 'closing_time': '23:00',
        }

    def test_requiere_autenticacion(self):
        self.client.force_authenticate(None)
        self.assertEqual(self.client.get(self.url).status_code, 401)

    def test_crear_cancha(self):
        res = self.client.post(self.url, self.payload, format='json')
        self.assertEqual(res.status_code, 201)
        self.assertTrue(res.data['is_active'])
        self.assertEqual(Court.objects.count(), 1)

    def test_crear_aplica_el_horario_a_los_7_dias(self):
        res = self.client.post(self.url, self.payload, format='json')
        self.assertEqual(res.data['court_type'], 'covered')
        self.assertEqual(res.data['court_type_name'], 'Techada')
        self.assertEqual([s['weekday'] for s in res.data['schedules']], list(range(7)))
        self.assertNotIn('opening_time', res.data)

    def test_crear_con_horario_por_dia(self):
        payload = {
            'name': 'Cancha Fin de Semana', 'court_type': 'uncovered',
            'schedules': [
                {'weekday': 5, 'opening_time': '08:00', 'closing_time': '20:00'},
                {'weekday': 6, 'opening_time': '10:00', 'closing_time': '18:00'},
            ],
        }
        res = self.client.post(self.url, payload, format='json')
        self.assertEqual(res.status_code, 201, res.data)
        self.assertEqual([s['weekday_name'] for s in res.data['schedules']], ['Sábado', 'Domingo'])

    def test_crear_sin_horario_o_con_dias_repetidos(self):
        del self.payload['opening_time'], self.payload['closing_time']
        res = self.client.post(self.url, self.payload, format='json')
        self.assertEqual(res.status_code, 400)
        self.assertIn('schedules', res.data)
        self.payload['schedules'] = [
            {'weekday': 1, 'opening_time': '08:00', 'closing_time': '20:00'},
            {'weekday': 1, 'opening_time': '09:00', 'closing_time': '20:00'},
        ]
        self.assertEqual(self.client.post(self.url, self.payload, format='json').status_code, 400)

    def test_crear_con_tipo_inexistente(self):
        self.payload['court_type'] = 'cristal'
        res = self.client.post(self.url, self.payload, format='json')
        self.assertEqual(res.status_code, 400)
        self.assertIn('court_type', res.data)

    def test_editar_horario_reemplaza_el_anterior(self):
        court = make_court()
        res = self.client.patch(
            f'{self.url}{court.id}/',
            {'schedules': [{'weekday': 0, 'opening_time': '10:00', 'closing_time': '12:00'}]},
            format='json',
        )
        self.assertEqual(res.status_code, 200, res.data)
        self.assertEqual(len(res.data['schedules']), 1)
        self.assertEqual(court.schedules.count(), 1)

    def test_crear_con_horario_invalido(self):
        self.payload.update(opening_time='22:00', closing_time='10:00')
        res = self.client.post(self.url, self.payload, format='json')
        self.assertEqual(res.status_code, 400)
        self.assertIn('closing_time', res.data)

    def test_nombre_duplicado(self):
        make_court(name='Cancha Central')
        res = self.client.post(self.url, self.payload, format='json')
        self.assertEqual(res.status_code, 400)

    def test_listar_y_filtrar_por_activas(self):
        make_court(name='A')
        make_court(name='B', is_active=False)
        self.assertEqual(len(self.client.get(self.url).data), 2)
        res = self.client.get(self.url, {'active': 'true'})
        self.assertEqual([c['name'] for c in res.data], ['A'])

    def test_editar_cancha(self):
        court = make_court()
        res = self.client.patch(f'{self.url}{court.id}/', {'name': 'Nueva'}, format='json')
        self.assertEqual(res.status_code, 200)
        court.refresh_from_db()
        self.assertEqual(court.name, 'Nueva')

    def test_no_se_puede_activar_por_edicion_directa(self):
        court = make_court()
        self.client.patch(f'{self.url}{court.id}/', {'is_active': False}, format='json')
        court.refresh_from_db()
        self.assertTrue(court.is_active)

    def test_no_permite_borrar(self):
        court = make_court()
        self.assertEqual(self.client.delete(f'{self.url}{court.id}/').status_code, 405)

    def test_activar_y_desactivar(self):
        court = make_court()
        res = self.client.post(f'{self.url}{court.id}/deactivate/')
        self.assertFalse(res.data['is_active'])
        res = self.client.post(f'{self.url}{court.id}/activate/')
        self.assertTrue(res.data['is_active'])

    def test_disponibilidad(self):
        court = make_court(opening_time=time(9, 0), closing_time=time(10, 0))
        res = self.client.get(f'{self.url}{court.id}/availability/', {'date': '2030-05-01'})
        self.assertEqual(res.status_code, 200)
        self.assertEqual(len(res.data['slots']), 2)

    def test_disponibilidad_requiere_fecha_valida(self):
        court = make_court()
        res = self.client.get(f'{self.url}{court.id}/availability/', {'date': 'xx'})
        self.assertEqual(res.status_code, 400)
        res = self.client.get(f'{self.url}{court.id}/availability/')
        self.assertEqual(res.status_code, 400)


class CourtPermissionTests(APITestCase):
    url = '/api/courts/'

    def setUp(self):
        from accounts.tests import make_employee
        self.client.force_authenticate(make_employee())

    def test_empleado_puede_leer_y_ver_disponibilidad(self):
        court = make_court()
        self.assertEqual(self.client.get(self.url).status_code, 200)
        self.assertEqual(self.client.get(f'{self.url}{court.id}/').status_code, 200)
        res = self.client.get(f'{self.url}{court.id}/availability/', {'date': '2030-05-01'})
        self.assertEqual(res.status_code, 200)

    def test_empleado_no_puede_crear_editar_ni_desactivar(self):
        court = make_court()
        payload = {'name': 'X', 'court_type': 'covered', 'opening_time': '09:00', 'closing_time': '23:00'}
        self.assertEqual(self.client.post(self.url, payload, format='json').status_code, 403)
        self.assertEqual(self.client.patch(f'{self.url}{court.id}/', {'name': 'Y'}).status_code, 403)
        self.assertEqual(self.client.post(f'{self.url}{court.id}/deactivate/').status_code, 403)
        self.assertEqual(self.client.post(f'{self.url}{court.id}/activate/').status_code, 403)


class CourtTypeAndRateAPITests(APITestCase):
    def setUp(self):
        from accounts.tests import make_admin
        self.client.force_authenticate(make_admin())

    def test_listar_y_crear_tipos(self):
        res = self.client.get('/api/court-types/')
        self.assertEqual(res.status_code, 200)
        self.assertEqual({t['code'] for t in res.data}, {'covered', 'uncovered'})
        res = self.client.post(
            '/api/court-types/', {'code': 'cristal', 'name': 'Cristal'}, format='json'
        )
        self.assertEqual(res.status_code, 201)
        self.assertEqual(self.client.delete('/api/court-types/cristal/').status_code, 405)

    def test_crear_y_filtrar_tarifas(self):
        payload = {
            'court_type': 'covered', 'start_time': '18:00', 'end_time': '23:00',
            'price_per_hour': '24000.00', 'valid_from': '2026-12-01',
        }
        res = self.client.post('/api/rates/', payload, format='json')
        self.assertEqual(res.status_code, 201, res.data)
        self.assertEqual(res.data['court_type_name'], 'Techada')
        self.assertEqual(len(self.client.get('/api/rates/', {'court_type': 'covered'}).data), 1)
        self.assertEqual(len(self.client.get('/api/rates/', {'court_type': 'uncovered'}).data), 0)

    def test_tarifa_invalida(self):
        payload = {
            'court_type': 'covered', 'start_time': '23:00', 'end_time': '18:00',
            'price_per_hour': '0', 'valid_from': '2026-12-01',
        }
        res = self.client.post('/api/rates/', payload, format='json')
        self.assertEqual(res.status_code, 400)
        self.assertIn('price_per_hour', res.data)

    def test_empleado_solo_lee_tipos_y_tarifas(self):
        from accounts.tests import make_employee
        self.client.force_authenticate(make_employee())
        self.assertEqual(self.client.get('/api/rates/').status_code, 200)
        self.assertEqual(self.client.get('/api/court-types/').status_code, 200)
        res = self.client.post('/api/court-types/', {'code': 'x', 'name': 'X'}, format='json')
        self.assertEqual(res.status_code, 403)
