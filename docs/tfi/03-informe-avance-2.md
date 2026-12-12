# Informe de Avance N.º 2 — Total Control

Trabajo Final Integrador · UTN Facultad Regional La Plata

> Borrador preparado a partir del estado del repositorio. Los campos marcados **[completar]** dependen de información del equipo (horas, reuniones, valoraciones, firmas) que no consta en el repositorio.

| Dato | Información |
|---|---|
| Período | 27/11/2026 al 12/12/2026 |
| Integrantes | Stefano Deminicis · Emir Negrete |
| Tutor | Sergio Antonini |
| Repositorio | https://github.com/stefudemi/total-control |
| Fecha de presentación | **[completar]** (prevista en la propuesta: 09/12/2026) |

## 1. Estado general del avance
- **Alcance**: sin cambios; se mantiene el MVP interno (canchas, clientes, reservas, autenticación y agenda). Siguen fuera de alcance las reservas públicas, los pagos y las notificaciones.
- **Cronograma**: el backend se completó antes del Informe N.º 1 y en este período se desarrolló e integró el frontend, que según la propuesta abarcaba hasta el 16/12/2026. Los 14 requerimientos funcionales (RF01–RF14) están implementados y accesibles desde la interfaz.
- **Avance global**: planificado **[completar]** % · real **[completar]** %.

### Resumen
Se incorporó el frontend en React + Vite y se lo integró con la API de Django. El prototipo inicial del frontend era un sitio público de reservas con datos de ejemplo guardados en el navegador; como la propuesta excluye las reservas públicas, se lo reemplazó por la aplicación interna del personal, conservando su identidad visual (paleta, tipografías y modo oscuro). Las reglas de negocio permanecen en el backend: la interfaz envía los datos y muestra los mensajes que devuelve la API.

También se incorporaron al backend los cambios de modelo de la revisión del tutor (tipos de cancha, horario por día de la semana, tarifas y estados de reserva como tablas, y roles como grupos), con migraciones que conservan los datos.

## 2. Actividades del período
| Actividad | Estado | Entregable |
|---|---|---|
| Normalizar el modelo de datos (revisión del tutor) y actualizar DER y diagrama de módulos | Finalizada | `docs/MODELO_DATOS.md`, `docs/tfi/diagramas/` |
| Cliente HTTP, autenticación por token y rutas protegidas por rol | Finalizada | `frontend/src/api`, `frontend/src/auth` |
| Login, layout y agenda diaria con alta y cancelación de reservas | Finalizada | `/login`, `/` |
| Reservas con filtros, clientes (búsqueda, alta, edición, historial) | Finalizada | `/reservas`, `/clientes` |
| Canchas (disponibilidad, tarifas, alta/edición/activación) y usuarios (admin) | Finalizada | `/canchas`, `/usuarios` |
| Pruebas del frontend y de integración con el backend | Finalizada | `frontend/src/__tests__` |
| Documentación técnica y manual de usuario | Finalizada | `docs/FRONTEND.md`, `docs/tfi/05-manual-usuario.md` |
| Informe final, video y ensayo del coloquio | Pendiente | — |

## 3. Cobertura de requerimientos
| Requerimientos | Pantalla |
|---|---|
| RF01 iniciar y cerrar sesión | Login · botón Salir |
| RF02 gestión de empleados | Usuarios (admin) |
| RF03–RF06 canchas | Canchas |
| RF07–RF08 clientes | Clientes |
| RF09–RF12 reservas, superposición, cancelación | Agenda · Reservas |
| RF13 agenda de disponibilidad | Agenda · disponibilidad en Canchas |
| RF14 trazabilidad | Detalle de la reserva (quién la creó y quién la canceló) |

Requerimientos no funcionales: RNF01 y RNF02 en el backend (contraseñas cifradas, restricción de exclusión en PostgreSQL); RNF05 interfaz en español; RNF06 frontend React consumiendo la API; RNF08 instalación documentada en `README.md` con `.env.example` en `backend/` y `frontend/`. RNF03 (agenda en menos de 2 s) y RNF04 (compatibilidad móvil) **[verificar en la demo]**.

## 4. Pruebas
| Capa | Pruebas | Resultado |
|---|---|---|
| Backend (`manage.py test`) | 101 | OK |
| Frontend unitarias (Vitest) | 13 | OK |
| Integración frontend ↔ backend real | 3 casos: credenciales inválidas; flujo de empleado (reserva, agenda, superposición rechazada, cancelación, historial, permisos 403); flujo de administrador | OK |

La prueba de integración se ejecutó contra una base de datos temporal con los datos de `seed_demo`. Las pantallas no se probaron con un navegador automatizado: la verificación visual y de uso móvil queda como tarea manual **[completar tras la prueba manual]**.

## 5. Contribución individual
| Integrante | Tareas | Horas | Dificultades y aprendizaje |
|---|---|---|---|
| Stefano Deminicis | **[completar]** | **[completar]** | **[completar]** |
| Emir Negrete | **[completar]** | **[completar]** | **[completar]** |

## 6. Aspectos positivos y dificultades
**Positivos**: la API ya tenía el contrato definido, por lo que la integración no requirió cambios de backend; las reglas de negocio centralizadas evitaron duplicar validaciones en la interfaz; la prueba de integración detecta cambios del contrato.

**Dificultades**: el prototipo inicial no coincidía con el alcance (público vs. interno) y debió rehacerse; los horarios deben manejarse siempre en horario argentino para no depender de la zona del navegador (resuelto en `utils/fechas.js`).

## 7. Riesgos
| Riesgo | Prob. | Impacto | Mitigación |
|---|---|---|---|
| Errores visuales o de uso móvil no detectados por falta de pruebas con navegador | Media | Medio | Recorrido manual de todos los flujos en escritorio y móvil antes del informe final |
| Tiempo insuficiente para informe final, video y ensayo | Media | Medio | Metas diarias; reservar los días previos al 17/12/2026 |
| Datos de demo con fechas pasadas | Baja | Bajo | Ejecutar `seed_demo` el día previo a la exposición (genera reservas de la semana en curso) |

## 8. Planificación del próximo período
| Objetivo | Responsables | Fecha |
|---|---|---|
| Recorrido manual completo y correcciones | Ambos | 16/12/2026 |
| Informe final y video | Ambos | 17/12/2026 |
| Ensayo y coloquio | Ambos | Febrero de 2027 |

## 9. Comunicación y reuniones
**[completar]** (reuniones del equipo y consultas con el tutor).

## 10. Declaración y firmas
Los integrantes declaran que la información de implementación incluida en este informe refleja el estado del proyecto al **[completar]**.

| Integrante | Firma |
|---|---|
| Stefano Deminicis | |
| Emir Negrete | |
