# Changelog

## [Sin publicar]
### Agregado
- Documentación de la Etapa 0: arquitectura, modelo de datos, roadmap y contexto del proyecto.
- Proyecto Django con PostgreSQL, DRF y CORS configurados por variables de entorno.
- Autenticación por token (login, logout, me), roles admin/empleado y gestión de usuarios (solo admin).
- Módulo Clientes: alta, edición, listado paginado con búsqueda y teléfono normalizado único.
- Módulo Reservas: creación con validación de RN2–RN5 y RN8, cancelación con auditoría, filtros e historial por cliente; restricción de exclusión en PostgreSQL (`btree_gist`).
- Agenda diaria (`/api/agenda/`) y disponibilidad que descuenta reservas confirmadas.
- RN7: no se puede desactivar una cancha con reservas futuras confirmadas.
- Comando `seed_demo` y documentación del contrato de la API (`docs/API.md`).
- Frontend React + Vite: login del personal, agenda diaria con alta y cancelación de reservas, listado de reservas con filtros, clientes (búsqueda, alta, edición e historial), canchas (disponibilidad, tarifas, alta y edición para admin) y usuarios (admin).
- Pruebas del frontend con Vitest (cliente HTTP, fechas) y prueba de integración contra el backend real.
- Documentación del frontend (`docs/FRONTEND.md`), manual de usuario básico e Informe de Avance N.º 2.
### Cambiado
- El prototipo inicial del frontend (sitio público de reservas con datos en `localStorage`) se reemplazó por la aplicación interna del personal, conforme al alcance de la propuesta.
- Modelo de datos normalizado (revisión del tutor): nuevas tablas `CourtType` (tipo de cancha), `BookingStatus` (estado de reserva), `CourtSchedule` (horario por día) y `Rate` (tarifas); roles como grupos "Administradores"/"Empleados" en lugar de `is_staff`. Migraciones con traspaso de datos.
- Nuevos endpoints `court-types/` y `rates/`; la cancha expone `schedules` y `court_type_name`.
- DER y diagrama de módulos rehechos en español (`docs/tfi/diagramas`).
- Crear, editar y activar/desactivar canchas pasó a ser exclusivo de administradores.
- Módulo Canchas: modelo, endpoints (crear, listar, editar, activar/desactivar, disponibilidad) y tests.
