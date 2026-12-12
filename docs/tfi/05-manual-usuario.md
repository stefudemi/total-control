# Manual de usuario — Total Control

Para el personal del complejo (administrador y empleado). La aplicación se abre en el navegador (Chrome, Firefox o Edge).

## 1. Ingresar y salir
1. Escribir usuario y contraseña en la pantalla de ingreso y pulsar **Ingresar**. Si los datos son incorrectos, se muestra un mensaje.
2. Para salir, pulsar **Salir** en la barra superior.
3. El botón con forma de luna cambia entre modo claro y oscuro.

Los empleados ven Agenda, Reservas, Clientes y Canchas. Los administradores ven además **Usuarios** y pueden gestionar canchas.

## 2. Agenda (pantalla inicial)
Muestra, para un día, una grilla con los turnos de 30 minutos de cada cancha activa.
- Cambiar de día con **← Día**, **Día →**, **Hoy** o el selector de fecha.
- **Libre**: pulsar el turno para crear una reserva con esa cancha y hora ya cargadas.
- Bloque con nombre de cliente: es una reserva confirmada. Al pulsarlo se ve el detalle y se puede cancelarla.
- **Cerrada**: la cancha no abre en ese horario.

## 3. Crear una reserva
Desde **Nueva reserva** (en Agenda o en Reservas):
1. Elegir cancha, fecha, hora de inicio (en punto o y media) y duración (30 minutos a 3 horas).
2. Elegir el cliente: **Existente** (buscar por nombre o teléfono y seleccionarlo) o **Nuevo** (nombre, apellido y teléfono; el email es opcional).
3. Pulsar **Confirmar**.

El sistema rechaza la reserva, con un mensaje claro, si la cancha está inactiva, si el horario está fuera de la apertura de la cancha, si ya pasó o si se superpone con otra reserva confirmada.

## 4. Cancelar una reserva
Abrir la reserva (desde la agenda o desde **Ver** en Reservas) y pulsar **Cancelar reserva**. No se borra: queda como *Cancelada*, con quién y cuándo la canceló, y el horario vuelve a quedar libre.

## 5. Reservas
Listado filtrable por fecha, cancha y estado. Por defecto muestra las del día; **Todas las fechas** quita el filtro de fecha.

## 6. Clientes
- Buscar por nombre, apellido o teléfono.
- **Nuevo cliente** / **Editar**: el teléfono no puede repetirse.
- **Historial**: todas las reservas del cliente, de la más reciente a la más antigua.

## 7. Canchas
- **Disponibilidad**: muestra los turnos libres y ocupados de una cancha en el día elegido.
- Al pie se listan las tarifas vigentes.
- Solo administradores: **Nueva cancha**, **Editar** (nombre, tipo, descripción y horario, que se aplica a todos los días) y **Activar/Desactivar**. Una cancha con reservas futuras confirmadas no puede desactivarse.

## 8. Usuarios (solo administradores)
**Nuevo empleado** crea un usuario con rol empleado. Se pueden activar y desactivar usuarios (no a uno mismo). Un usuario desactivado no puede ingresar.
