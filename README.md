# castilla.rooms

Plataforma web full-stack de reserva de apartamentos con tres roles de usuario (**Administrador**, **Agencia** y **Cliente**) y gestión completa del ciclo de reservas. Desarrollada para la asignatura **Plataformas de Software Empresariales** — Universidad de Valladolid.

## Funcionalidades principales

- **Autenticación y roles:** Control de acceso basado en roles con **Passport JWT** y validación de datos con **Zod**.
- **Gestión de apartamentos y agencias:** Panel de administración para validar agencias y supervisar la plataforma; panel de agencia para publicar apartamentos y consultar ventas.
- **Reservas y pagos:** Exploración de apartamentos, proceso de checkout con integración de **pasarela de pago externa** y generación de **código QR** por reserva.
- **API documentada:** Especificación **OpenAPI / Swagger** disponible para los endpoints del backend.

## Stack tecnológico

- **Backend:** Node.js, Express 5, TypeScript, Prisma (ORM), PostgreSQL, Passport JWT, Zod, Swagger/OpenAPI
- **Frontend:** React 19, Vite, TypeScript, Material UI v6, React Router v7

## Estructura del repositorio

- `backend/` — API REST, controladores, servicios, DTOs, esquema y seed de Prisma
- `frontend/` — Aplicación SPA organizada por roles (`public`, `cliente`, `agencia`, `admin`)
- `anexos/` — Diccionario de datos (`Diccionario_Datos_castilla.rooms.xlsx`)
- `grupo10.sql` — Script SQL de la base de datos
- `MEMORIA _PSE_PF_G10.pdf` — Memoria y documentación detallada del proyecto

---

## Arranque rápido

### 1. Requisitos previos

- Node.js 20+
- PostgreSQL corriendo en `localhost:5432`
- Base de datos creada: `CREATE DATABASE castilla_rooms;`

### 2. Configurar variables de entorno

```bash
cd backend
cp .env.example .env
```

Edita `.env` con tus credenciales de PostgreSQL y los datos de la API externa.

### 3. Backend

```bash
cd backend
npm install
npx prisma generate --schema prisma/schema.prisma
npx prisma db push --schema prisma/schema.prisma   # o npx prisma migrate dev
npm run db:seed                                    # poblado inicial
npm run dev
```

### 4. Frontend

```bash
cd frontend
npm install
npm run dev    # http://localhost:5173
```

---

## Credenciales del seed

| Rol     | Email / Usuario                            | Contraseña   |
|---------|--------------------------------------------|--------------|
| Admin   | `admin`                                    | `admin123`   |
| Cliente | `cliente1@castillarooms.com` … `cliente20` | `cliente123` |
| Agencia | `agencia1@castillarooms.com` … `agencia10` | `agencia123` |

## Autor

**Rodrigo Piquero Esteban** — *Proyecto desarrollado en equipo*
- GitHub: [RodrigoPiquero30](https://github.com/RodrigoPiquero30)
- LinkedIn: [rodrigo-piquero-esteban](https://www.linkedin.com/in/rodrigo-piquero-esteban)
