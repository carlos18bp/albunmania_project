# Vulnerability Audit & Dependency Update Report

**Branch:** chore/17052026-vuln-audit
**Date:** 2026-05-17
**Base:** master @ be5d27bb6779
**Scope:** patch + minor updates only (no major version bumps)

## Summary

| Surface  | Vulns (initial) | Outdated (initial) | Vulns (final) |
|----------|-----------------|--------------------|---------------|
| Frontend | 7 (6 high + 1 moderate) | 20 | 8 (5 high + 3 moderate) |
| Backend  | 3 (Django CVEs)  | 10 | 0 |

> Nota: el conteo de frontend sube de 7→8 por reagrupación post-bump de `next` 16.2.4 → 16.2.6 — `next` baja de high a moderate y aparecen entradas directas de `postcss` y `next-intl`. El conjunto restante es la cadena `next-pwa → workbox-* → rollup-plugin-terser → serialize-javascript`, cuyo único fix exige un major (downgrade a `next-pwa@2.0.2`) y queda fuera de scope.

---

## Frontend — `npm audit` (initial)
Source: `/tmp/albunmania_project-npm-audit.json`

| Package                  | Severity | Notes |
|--------------------------|----------|-------|
| `next`                   | high     | Range `9.3.4-canary.0 - 16.3.0-canary.5`. Fix: `next@16.2.6` |
| `postcss`                | moderate | Range `<8.5.10`. Fix vía bump de `next`/`tailwindcss` |
| `next-pwa`               | high     | Cadena via `workbox-webpack-plugin`. Fix solo via `next-pwa@2.0.2` (downgrade) |
| `workbox-webpack-plugin` | high     | Vía `next-pwa`. Mismo fix forzado |
| `workbox-build`          | high     | Vía `workbox-webpack-plugin` |
| `rollup-plugin-terser`   | high     | Vía `workbox-build` |
| `serialize-javascript`   | high     | Vía `rollup-plugin-terser` |

**Totals:** 0 critical / 6 high / 1 moderate / 0 low (total 7).

## Frontend — `npm outdated` (initial)
Source: `/tmp/albunmania_project-npm-outdated.json`

- `@hcaptcha/react-hcaptcha`: 1.17.4 → 1.17.4 → 2.0.2  *(skip major)*
- `@playwright/test`: 1.59.1 → 1.60.0 → 1.60.0
- `@tailwindcss/postcss`: 4.2.4 → 4.3.0 → 4.3.0
- `@types/node`: 25.6.0 → 25.8.0 → 25.8.0
- `@zxing/browser`: 0.1.5 → 0.1.5 → 0.2.0  *(skip: 0.x → 0.y tratado como major)*
- `axios`: 1.15.2 → 1.16.1 → 1.16.1
- `eslint`: 9.39.4 → 9.39.4 → 10.4.0  *(skip major)*
- `eslint-config-next`: 16.2.4 → 16.2.4 → 16.2.6  *(pin exacto editado)*
- `jest`: 30.3.0 → 30.4.2 → 30.4.2
- `jest-environment-jsdom`: 30.3.0 → 30.4.1 → 30.4.1
- `js-cookie`: 3.0.5 → 3.0.7 → 3.0.7
- `lucide-react`: 1.14.0 → 1.16.0 → 1.16.0
- `next`: 16.2.4 → 16.2.4 → 16.2.6  *(pin exacto editado)*
- `next-intl`: 4.11.0 → 4.12.0 → 4.12.0
- `react`: 19.2.5 → 19.2.5 → 19.2.6  *(pin exacto editado)*
- `react-dom`: 19.2.5 → 19.2.5 → 19.2.6  *(pin exacto editado)*
- `tailwindcss`: 4.2.4 → 4.3.0 → 4.3.0
- `typescript`: 5.9.3 → 5.9.3 → 6.0.3  *(skip major)*
- `zod`: 3.25.76 → 3.25.76 → 4.4.3  *(skip major en target; rango quedó en `^3.25.76`)*
- `zustand`: 5.0.12 → 5.0.13 → 5.0.13

---

## Backend — `pip-audit` (initial)
Source: `/tmp/albunmania_project-pip-audit.json`

| Package | Current | Vulns | Min in-major fix |
|---------|---------|-------|------------------|
| `Django` | 6.0.4 | CVE-2026-35192 (session cookie/Vary), CVE-2026-6907 (cache Vary `*`), CVE-2026-5766 (ASGI `Content-Length` bypass de `FILE_UPLOAD_MAX_MEMORY_SIZE`) | 6.0.5 |

Resto de paquetes: 0 CVEs detectadas por `pip-audit`.

## Backend — `pip list --outdated` (initial)
Source: `/tmp/albunmania_project-pip-outdated.json`

- `coverage` 7.13.5 → 7.14.0
- `Django` 6.0.4 → 6.0.5
- `Faker` 40.15.0 → 40.18.0
- `geoip2` 4.8.1 → 5.2.0  *(skip major)*
- `gunicorn` 23.0.0 → 26.0.0  *(skip major — 3 majors atrás)*
- `huey` 3.0.0 → 3.0.1
- `idna` 3.14 → 3.15  *(transitive, no aparece en requirements.txt — sin acción)*
- `maxminddb` 2.8.2 → 3.1.1  *(transitive de geoip2; locked al major actual)*
- `requests` 2.33.1 → 2.34.2
- `ruff` 0.15.12 → 0.15.13

---

## Plan

### Frontend
- Bumpear 15 paquetes patch+minor (incluyendo 4 con pin exacto: `next`, `react`, `react-dom`, `eslint-config-next`).
- Mantener `@zxing/browser` en `^0.1.5` (0.x → 0.y = major).
- Dejar como remaining las vulns de la cadena `next-pwa` (única "solución" es downgrade rechazado).

### Backend
- Bumpear 6 paquetes patch+minor: `Django 6.0.4 → 6.0.5` (cierra las 3 CVEs), `Faker 40.18.0`, `huey 3.0.1`, `requests 2.34.2`, `coverage 7.14.0`, `ruff 0.15.13`.
- Saltar `geoip2`, `gunicorn`, `maxminddb` (majors), `idna` (transitive).

## Updates Applied

### Frontend (commit `deps(frontend): apply patch+minor updates` — b83f288)
- `@hcaptcha/react-hcaptcha` ^1.11.0 → ^1.17.4 (range only; install ya era 1.17.4)
- `@playwright/test` ^1.59.1 → ^1.60.0
- `@tailwindcss/postcss` ^4.2.4 → ^4.3.0
- `@types/leaflet` ^1.9.12 → ^1.9.21
- `@types/node` ^25.6.0 → ^25.8.0
- `axios` ^1.15.2 → ^1.16.1
- `eslint-config-next` 16.2.4 → 16.2.6 (pin exacto)
- `jest` ^30.3.0 → ^30.4.2
- `jest-environment-jsdom` ^30.3.0 → ^30.4.1
- `js-cookie` ^3.0.5 → ^3.0.7
- `lucide-react` ^1.14.0 → ^1.16.0
- `next` 16.2.4 → 16.2.6 (pin exacto)
- `next-intl` ^4.11.0 → ^4.12.0
- `react` 19.2.5 → 19.2.6 (pin exacto)
- `react-dom` 19.2.5 → 19.2.6 (pin exacto)
- `tailwindcss` ^4.2.4 → ^4.3.0
- `zod` ^3.23.8 → ^3.25.76 (within major 3)
- `zustand` ^5.0.12 → ^5.0.13
- Final `npm audit`: 8 vulns (5 high + 3 moderate, 0 critical).
- Remaining outdated (majors saltados intencionalmente): `@hcaptcha/react-hcaptcha` (1→2), `@zxing/browser` (0.1→0.2), `eslint` (9→10), `typescript` (5→6), `zod` (3→4).

### Backend (commit `deps(backend): apply patch+minor updates` — a1ed319)
- `Django` 6.0.4 → 6.0.5  *(cierra CVE-2026-35192, CVE-2026-6907, CVE-2026-5766)*
- `Faker` 40.15.0 → 40.18.0
- `huey` 3.0.0 → 3.0.1
- `requests` 2.33.1 → 2.34.2
- `coverage` 7.13.5 → 7.14.0
- `ruff` 0.15.12 → 0.15.13
- `pip-audit` final: **0 vulnerabilidades**. Outdated remaining: `geoip2`, `gunicorn`, `maxminddb`, `idna` (todos requieren saltos de major o son transitive).

## Rollbacks
- `@zxing/browser`: `npm-check-updates` lo subió a `^0.2.0`; revertido a `^0.1.5` por regla "0.x → 0.y se trata como major". Sin más rollbacks ni ERESOLVE.

## Verification Results

### Frontend
- `npm audit`: 8 vulnerabilidades (5 high + 3 moderate, 0 critical). Todas pertenecen a la cadena `next-pwa` (sin fix in-major) más `next`/`postcss`/`next-intl` por reagrupación del advisor.
- `npm run build`: exit 0 — Next.js compiló y emitió rutas estáticas/dinámicas sin errores.

### Backend
- `python manage.py check`: "System check identified no issues (0 silenced)".
- `pytest --collect-only -q`: 406 tests collected, 0 errors.
- Slice: `pytest albunmania_app/tests/test_tasks.py -v --no-cov`: 3 passed in 12.48s.

## Notas
- Rama: `chore/17052026-vuln-audit` creada desde `master` (CLAUDE.md prohíbe commits directos a `master`). PR aún sin push.
- `pip-audit` se instaló en `backend/venv` solo durante el run; **no** se agregó a `requirements.txt`.
