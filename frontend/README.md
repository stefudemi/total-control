# Total Control — Frontend

Interfaz web (React + Vite + Tailwind) para el personal del complejo. Consume la API REST de Django (`../backend`); el contrato está en [docs/API.md](../docs/API.md) y la descripción del frontend en [docs/FRONTEND.md](../docs/FRONTEND.md).

## Puesta en marcha
```bash
cd frontend
npm install
copy .env.example .env      # VITE_API_URL=http://localhost:8000/api
npm run dev                 # http://localhost:5173
```
El backend debe estar corriendo y permitir el origen `http://localhost:5173` (`CORS_ALLOWED_ORIGINS`).

## Scripts
| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Compilación de producción en `dist/` |
| `npm run lint` | ESLint |
| `npm test` | Pruebas unitarias (Vitest) |

### Prueba de integración contra el backend real
Con el backend en marcha y los datos de `seed_demo`:
```bash
E2E_EMPLEADO=empleado_demo E2E_EMPLEADO_PASS=<DEMO_PASSWORD> \
E2E_ADMIN=<usuario admin> E2E_ADMIN_PASS=<clave> npm test
```
Sin esas variables la prueba de integración se omite. Usar una base de datos de desarrollo: la prueba crea y cancela una reserva y crea una cancha.
