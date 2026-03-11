# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Auth**: JWT (jsonwebtoken) + bcryptjs

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   └── gym-management/     # React + Vite Gym Management frontend
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts
│   └── src/seed.ts         # Database seeder
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## Gym Management System

### Features
- **Admin Dashboard**: Stats cards (total members, trainers, present/absent today, active/expired)
- **Member Management**: Full CRUD with search and filters
- **Trainer Management**: Full CRUD with assigned member count
- **Attendance Management**: Mark attendance, view history with filters
- **Workout Schedules**: Assign exercise programs to members
- **Reports**: Attendance and membership reports
- **Trainer Panel**: Trainer-specific view of assigned members/schedules
- **JWT Auth**: Secure login for Admin and Trainer roles

### Default Credentials
- Admin: `admin` / `admin123`
- Trainer: `jmartinez` / `trainer123`, `slee` / `trainer123`

### Database Schema
Tables: `users`, `trainers`, `members`, `attendance`, `workout_schedules`

### Seeding
```
pnpm --filter @workspace/scripts run seed
```

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references. This means:

- **Always typecheck from the root** — run `pnpm run typecheck`
- **`emitDeclarationOnly`** — we only emit `.d.ts` files during typecheck
- **Project references** — when package A depends on package B, A's `tsconfig.json` must list B in its `references` array

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages that define it
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references

## API Codegen

Run codegen: `pnpm --filter @workspace/api-spec run codegen`
