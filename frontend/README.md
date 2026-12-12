# Total Control — Frontend

Interfaz web (React + Vite + Tailwind) para el personal del complejo. Consume la API REST de Django (`../backend`); el contrato está en [docs/API.md](../docs/API.md) y la descripción del frontend en [docs/FRONTEND.md](../docs/FRONTEND.md).

## Puesta en marcha
```bash
cd frontend
npm install
copy .env.example .env      # VITE_API_URL=http://localhost:8000/api
npm run dev                 # http://localhost:5173
```
El backend debe estar corriendo y permitir `http://localhost:5173` (`CORS_ALLOWED_ORIGINS`).

## Scripts

| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Compilación de producción en `dist/` |
| `npm run lint` | ESLint |
| `npm test` | Pruebas unitarias (Vitest) |

### Prueba de integración contra el backend real
Con el backend en marcha y los datos de `seed_demo`:
```bash
E2E_EMPLEADO=empleado_demo E2E_EMPLEADO_PASS=<1234> \
E2E_ADMIN=<usuario admin> E2E_ADMIN_PASS=<admin> npm test
```

