# Frontend

Aplicación de una sola página (React 19 + Vite + Tailwind 4 + React Router) para el personal del complejo. No hay reservas públicas (fuera del alcance del MVP).

## Pantallas
| Ruta | Pantalla | Rol | Requerimientos |
|---|---|---|---|
| `/login` | Ingreso con usuario y contraseña | — | RF01 |
| `/` | Agenda diaria: grilla de turnos de 30 min por cancha; clic en un turno libre crea una reserva y en uno ocupado muestra el detalle y permite cancelarla | Admin, empleado | RF13, RF09, RF12 |
| `/reservas` | Listado con filtros por fecha, cancha y estado; alta y cancelación | Admin, empleado | RF09–RF12, RF14 |
| `/clientes` | Listado paginado con búsqueda, alta, edición e historial de reservas | Admin, empleado | RF07, RF08 |
| `/canchas` | Listado, disponibilidad por día y tarifas vigentes; alta, edición y activación/desactivación | Lectura: todos. Edición: admin | RF03–RF06 |
| `/usuarios` | Alta de empleados y activación/desactivación | Solo admin | RF02 |

## Estructura de `src/`
- `api/`: cliente HTTP (`client.js`: URL base, token, errores) y una función por endpoint (`auth`, `courts`, `clients`, `bookings`).
- `auth/`: `AuthContext` (sesión por token guardado en `localStorage`) y `RutaProtegida` (exige sesión y, opcionalmente, rol admin).
- `pages/`: una pantalla por ruta. `components/`: reserva (alta y detalle), barra de navegación y pie.
- `ui/`: estilos compartidos, modal, componentes básicos y el hook `useCarga`.
- `utils/fechas.js`: fechas siempre en horario de Argentina (UTC-3), independiente de la zona del navegador.

## Decisiones
- **Las reglas de negocio viven en el backend.** El frontend no valida superposiciones ni horarios: envía la reserva y muestra el mensaje que devuelve la API (RN2–RN8). La agenda se vuelve a pedir después de cada cambio.
- **Sesión**: token DRF en `localStorage`. Si la API responde 401 con un token guardado, se cierra la sesión local.
- **Permisos**: la interfaz oculta lo que el rol no puede hacer, pero la autoridad es la API (devuelve 403).
- **Horario de la cancha**: el formulario aplica el mismo horario a los 7 días (atajo `opening_time`/`closing_time` de la API). La API admite horario distinto por día; la pantalla lo muestra pero no lo edita por día.
- **Tarifas y tipos de cancha**: solo lectura en la interfaz (se administran vía API o panel de Django).
- **Diseño**: se conservó la identidad visual del prototipo inicial (paleta, tipografías, modo oscuro).
