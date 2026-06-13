# KWW Omni Hub

A web-based collection of productivity tools for daily workflows. Fast, private, and always accessible.

## Features

- **GPX / FIT Editor** — Upload, visualize, edit, and export GPS track files with sensor data (heart rate, power, cadence, elevation, Stryd metrics). Supports large file handling via Web Workers.
- **Multi-language** — English, Traditional Chinese (繁體中文), and Japanese (日本語) with automatic language detection and persistence.
- **Dark / Light Theme** — System-aware with manual toggle, persisted across sessions.
- **Command Palette** — Quick access to all commands via `Cmd+K`.
- **Keyboard Shortcuts** — Configurable hotkeys for navigation and editor tools.

## Tech Stack

| Category | Technology |
|----------|-----------|
| Framework | React 19, TypeScript, Vite 7 |
| Styling | Tailwind CSS v4, shadcn/ui |
| State | Zustand (with undo/redo) |
| Routing | React Router v7 (lazy-loaded) |
| i18n | react-i18next |
| Maps | MapLibre GL, react-map-gl |
| Charts | Recharts |
| Testing | Vitest, Testing Library |
| Linting | ESLint 9, Prettier, commitlint |
| CI/CD | GitHub Actions, Husky, lint-staged |
| Deploy | Docker (Node 24 Alpine + serve) |

## Prerequisites

- Node.js >= 24 (see `.nvmrc`)
- Yarn (classic)

## Getting Started

```bash
# Install dependencies
yarn install

# Set up environment files
yarn env:setup

# Start dev server (port 3030)
yarn dev
```

## Scripts

| Command | Description |
|---------|-------------|
| `yarn dev` | Start development server |
| `yarn build` | Production build |
| `yarn build:dev` | Development build |
| `yarn preview` | Preview production build |
| `yarn typecheck` | TypeScript type checking |
| `yarn lint` | ESLint |
| `yarn format` | Prettier format |
| `yarn test` | Run tests |
| `yarn test:watch` | Run tests in watch mode |
| `yarn test:coverage` | Run tests with coverage |

## Project Structure

```
src/
├── app/              # App entry, router, providers
├── components/       # Shared components (layout, UI)
├── config/           # App config (env, hotkeys, navigation)
├── features/         # Feature modules
│   ├── home/         # Homepage (hero, tool cards, p5 sketch)
│   ├── gpx-editor/   # GPX/FIT editor (panels, tools, workers)
│   └── misc/         # Misc pages (404)
├── hooks/            # Shared hooks
├── i18n/             # Internationalization (locales per feature)
├── lib/              # Utilities
└── test/             # Test setup
```

## Docker

```bash
# Build the app
yarn build

# Build Docker image
docker build -t kww-omni-hub .

# Run with docker-compose
yarn deploy
```

The container serves static files on port 3030 via `serve`.

## Environment Variables

See [`.env.example`](.env.example) for available variables. Only `VITE_`-prefixed variables are exposed to the client. `VITE_APP_VERSION` is auto-derived from `package.json`.

## License

All rights reserved. Website designed and created by Kenneth Wong.
