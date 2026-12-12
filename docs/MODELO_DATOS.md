# Modelo de datos — Total Control

Hay diez tablas. La central es la **reserva**: une una cancha con un cliente, tiene un estado y guarda qué usuario la creó y quién la canceló. Las tablas catálogo (tipo de cancha, estado de reserva y rol) guardan valores de referencia en lugar de dejarlos fijos en el código.

La imagen del DER está en `docs/tfi/diagramas/der.png`.

```mermaid
erDiagram
    ROL ||--o{ USUARIO_ROL : "asigna"
    USUARIO ||--o{ USUARIO_ROL : "tiene"
    USUARIO ||--o{ RESERVA : "crea"
    USUARIO |o--o{ RESERVA : "cancela"
    TIPO_CANCHA ||--o{ CANCHA : "clasifica"
    TIPO_CANCHA ||--o{ TARIFA : "tiene"
    CANCHA ||--o{ HORARIO_CANCHA : "abre en"
    CANCHA ||--o{ RESERVA : "recibe"
    CLIENTE ||--o{ RESERVA : "realiza"
    ESTADO_RESERVA ||--o{ RESERVA : "define"

    ROL {
        int id PK
        string nombre UK
    }
    USUARIO_ROL {
        int id PK
        int usuario_id FK
        int rol_id FK
    }
    USUARIO {
        int id PK
        string nombre_usuario UK
        string contrasena "hash"
        string nombre
        string apellido
        string email
        bool activo
    }
    TIPO_CANCHA {
        string codigo PK
        string nombre UK
        string descripcion
        bool activo
    }
    CANCHA {
        int id PK
        string tipo_cancha_id FK
        string nombre UK
        string descripcion
        bool activa
    }
    HORARIO_CANCHA {
        int id PK
        int cancha_id FK
        int dia_semana "0 = lunes ... 6 = domingo"
        time hora_apertura
        time hora_cierre
    }
    TARIFA {
        int id PK
        string tipo_cancha_id FK
        time hora_desde
        time hora_hasta
        decimal precio_por_hora
        date vigente_desde
        bool activa
    }
    CLIENTE {
        int id PK
        string nombre
        string apellido
        string telefono UK
        string email "opcional"
    }
    ESTADO_RESERVA {
        string codigo PK
        string nombre UK
        string descripcion
    }
    RESERVA {
        int id PK
        int cancha_id FK
        int cliente_id FK
        string estado_id FK
        int creada_por_id FK
        int cancelada_por_id FK "opcional"
        datetime inicio
        int duracion_minutos
        datetime fin
        string notas
        datetime cancelada_el "opcional"
    }
```

## Correspondencia con el código

El DER está en español; en el código los modelos y campos siguen en inglés (convención de Django).

| DER | Modelo (app) | Notas |
|---|---|---|
| ROL / USUARIO_ROL / USUARIO | `Group` / `User.groups` / `User` (auth) | Roles: grupos "Administradores" y "Empleados". |
| TIPO_CANCHA | `CourtType` (courts) | Clave `code`: `covered`, `uncovered`. |
| CANCHA | `Court` (courts) | `court_type` → TIPO_CANCHA. |
| HORARIO_CANCHA | `CourtSchedule` (courts) | Un horario por día; sin horario = cerrada ese día. |
| TARIFA | `Rate` (courts) | Precio por hora según tipo y franja. |
| CLIENTE | `Client` (clients) | |
| ESTADO_RESERVA | `BookingStatus` (bookings) | Clave `code`: `confirmed`, `cancelled`. |
| RESERVA | `Booking` (bookings) | `status` → ESTADO_RESERVA. |

## Detalles que vale la pena aclarar

- No se pueden borrar canchas, clientes, tipos ni estados que estén en uso (`PROTECT`). Los horarios se borran junto con su cancha.
- El teléfono del cliente es único. Lo guardamos solo con números, así el mismo cliente no queda cargado dos veces.
- Si se reserva para alguien nuevo, el cliente se crea en el mismo paso, buscándolo por teléfono.
- Guardamos `fin` calculado. Una restricción de PostgreSQL (`ExclusionConstraint`, con `btree_gist`) impide que dos reservas confirmadas se pisen en la misma cancha. Como la clave de ESTADO_RESERVA es el código, la restricción filtra por `status = 'confirmed'` sin unir tablas.
- Una cancha puede tener como máximo un horario por día (`UNIQUE (cancha, dia_semana)`), y la apertura siempre es anterior al cierre.
