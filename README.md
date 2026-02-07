# Atlas — Explore the World

A React app that uses the [REST Countries](https://restcountries.com) API to browse countries. Built with **React Router v6.4** (loaders + `defer`), **Tailwind CSS** (custom theme, dark/light), **TanStack Virtual** for list virtualization, and **Context API + reducers** for state.

## Requirements

- **Node.js 16+** (Vite 4 is used for Node 16 compatibility; Node 18+ recommended for future tooling)

## Features

1. **Countries list** — Search and filter by region; cards show flag, name, population, region, and capital.
2. **Virtualized list** — Country list is virtualized with **@tanstack/react-virtual**: only visible rows (and a small overscan) are rendered as you scroll the page. Responsive column count (1–4) based on container width.
3. **Country detail** — Full details: capital, region, subregion, population, languages, currencies, TLD. **Neighbor countries** are loaded lazily via React Router’s `defer()` and rendered with `<Await>` and `<Suspense>`.
4. **React Router v6.4** — Data is loaded in route `loader`s; neighbor data is deferred for faster initial paint.
5. **Tailwind CSS** — Custom theme in `tailwind.config.js` and `src/index.css` (CSS variables for colors, radii, shadows, fonts).
6. **Dark / light theme** — Toggle in header; all colors are managed with CSS variables; preference is stored in `localStorage`.
7. **State** — Theme and list filters (search, region) are managed with React Context and reducers (`src/context/AppContext.jsx`).
8. **Error handling** — Route-level `errorElement` for loader failures with a link back to the list.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## Build

```bash
npm run build
npm run preview   # preview production build
```

## Project structure

| Path | Description |
|------|-------------|
| `src/api/countries.js` | REST Countries API helpers (`fetchAllCountries`, `fetchCountryByCode`, `fetchCountriesByCodes`) |
| `src/loaders/countries.js` | Route loaders: list loader + country loader with deferred neighbors |
| `src/context/AppContext.jsx` | Theme and filter state (Context API + reducers) |
| `src/routes.jsx` | React Router config, loaders, and error boundary |
| `src/pages/CountriesListPage.jsx` | Countries list with search, region filter, and TanStack Virtual grid |
| `src/pages/CountryDetailPage.jsx` | Country detail with deferred neighbor countries |
| `src/components/Layout.jsx` | Header (logo, theme toggle) and layout wrapper |
| `tailwind.config.js` | Tailwind theme extension (colors, fonts, radii, shadows, animations) |
| `src/index.css` | CSS variables for light/dark themes; Google Fonts (DM Sans) |

## Tech stack

- **React 18** + **Vite 4**
- **React Router** 6.x (data loaders, `defer`, `Await`)
- **@tanstack/react-virtual** (window-scroll virtualizer for the country grid)
- **Tailwind CSS** 3.x (custom theme, `darkMode: 'class'`)
