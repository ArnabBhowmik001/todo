# Todo Turborepo

This repo is split into an Electron frontend and backend workspace managed by Turborepo.

## Apps

- `apps/frontend` - Electron + React app powered by `electron-vite`
- `apps/backend` - Express API on port `4000`

## Commands

Install dependencies first:

```bash
pnpm install
```

Run both apps:

```bash
pnpm dev
```

Run only the Electron app:

```bash
pnpm --filter @todo/frontend dev
```

Add more shadcn components:

```bash
pnpm dlx shadcn@latest add card -c apps/frontend
```

Build both apps:

```bash
pnpm build
```

The frontend reads `VITE_API_URL` when set, otherwise it calls `http://localhost:4000`.
