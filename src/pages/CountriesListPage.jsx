import { useLoaderData, Link } from 'react-router-dom';
import { useMemo, useRef, useState, useEffect } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { useApp } from '../context/AppContext';

const ROW_HEIGHT_ESTIMATE = 320;
const OVERSCAN = 2;

function formatPopulation(num) {
  if (num >= 1_000_000) return (num / 1_000_000).toFixed(1) + 'M';
  if (num >= 1_000) return (num / 1_000).toFixed(1) + 'K';
  return String(num);
}

function CountryCard({ country }) {
  const name = country.name?.common ?? 'Unknown';
  const capital = country.capital?.[0] ?? '—';
  const region = country.region ?? '—';
  const population = country.population ?? 0;
  const flag = country.flags?.png ?? country.flags?.svg ?? '';
  const cca3 = country.cca3 ?? country.cca2 ?? '';

  return (
    <Link
      to={`/country/${cca3}`}
      className="group block rounded-card overflow-hidden bg-surface-elevated border border-border shadow-card hover:shadow-card-hover hover:border-border-strong transition-all duration-200 animate-fade-in"
    >
      <div className="aspect-[4/3] bg-surface-muted overflow-hidden">
        <img
          src={flag}
          alt={country.flags?.alt ?? `Flag of ${name}`}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </div>
      <div className="p-5">
        <h2 className="font-display font-bold text-lg text-text group-hover:text-primary transition-colors truncate">
          {name}
        </h2>
        <dl className="mt-3 space-y-1 text-sm text-text-muted">
          <div className="flex justify-between gap-2">
            <dt>Population</dt>
            <dd className="font-medium text-text">{formatPopulation(population)}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt>Region</dt>
            <dd className="font-medium text-text">{region}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt>Capital</dt>
            <dd className="font-medium text-text truncate">{capital}</dd>
          </div>
        </dl>
      </div>
    </Link>
  );
}

function useColumnCount(containerRef) {
  const [columnCount, setColumnCount] = useState(4);

  useEffect(() => {
    const el = containerRef?.current;
    if (!el) return;

    const update = () => {
      const w = el.offsetWidth;
      if (w < 640) setColumnCount(1);
      else if (w < 1024) setColumnCount(2);
      else if (w < 1280) setColumnCount(3);
      else setColumnCount(4);
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [containerRef]);

  return columnCount;
}

export function CountriesListPage() {
  const { countries } = useLoaderData();
  const { filters, setSearch, setRegion, clearFilters } = useApp();
  const listContainerRef = useRef(null);
  const columnCount = useColumnCount(listContainerRef);

  const regions = useMemo(() => {
    const set = new Set();
    countries.forEach((c) => c.region && set.add(c.region));
    return [...set].sort();
  }, [countries]);

  const filtered = useMemo(() => {
    let list = countries;
    if (filters.search) {
      const q = filters.search.toLowerCase();
      list = list.filter(
        (c) =>
          c.name?.common?.toLowerCase().includes(q) ||
          c.name?.official?.toLowerCase().includes(q) ||
          c.region?.toLowerCase().includes(q) ||
          c.capital?.some((cap) => cap?.toLowerCase().includes(q))
      );
    }
    if (filters.region) {
      list = list.filter((c) => c.region === filters.region);
    }
    return list;
  }, [countries, filters.search, filters.region]);

  const rows = useMemo(() => {
    const result = [];
    for (let i = 0; i < filtered.length; i += columnCount) {
      result.push(filtered.slice(i, i + columnCount));
    }
    return result;
  }, [filtered, columnCount]);

  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => document.documentElement,
    estimateSize: () => ROW_HEIGHT_ESTIMATE,
    overscan: OVERSCAN,
  });

  const virtualItems = virtualizer.getVirtualItems();
  const totalSize = virtualizer.getTotalSize();

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-text mb-1">
          Explore countries
        </h1>
        <p className="text-text-muted">
          Browse {filtered.length} of {countries.length} countries
          {filtered.length > 0 && ' (virtualized by scroll)'}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <div className="relative flex-1">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </span>
          <input
            type="search"
            placeholder="Search by name, capital or region…"
            value={filters.search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-button border border-border bg-surface-elevated text-text placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
          />
        </div>
        <select
          value={filters.region}
          onChange={(e) => setRegion(e.target.value)}
          className="rounded-button border border-border bg-surface-elevated text-text px-4 py-3 min-w-[180px] focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
        >
          <option value="">All regions</option>
          {regions.map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>
        {(filters.search || filters.region) && (
          <button
            type="button"
            onClick={clearFilters}
            className="rounded-button px-4 py-3 border border-border bg-surface-muted text-text-muted hover:text-text hover:bg-surface transition-colors"
          >
            Clear
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 text-text-muted">
          <p className="text-lg">No countries match your filters.</p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 text-primary hover:underline"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div ref={listContainerRef}>
          <div
            style={{
              height: totalSize,
              width: '100%',
              position: 'relative',
            }}
          >
            {virtualItems.map((virtualRow) => {
              const rowCountries = rows[virtualRow.index];
              return (
                <div
                  key={virtualRow.key}
                  data-index={virtualRow.index}
                  ref={virtualizer.measureElement}
                  className="absolute left-0 w-full"
                  style={{
                    transform: `translateY(${virtualRow.start}px)`,
                  }}
                >
                  <div
                    className="grid gap-6 pb-6"
                    style={{
                      gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))`,
                    }}
                  >
                    {rowCountries.map((country) => (
                      <CountryCard key={country.cca3 ?? country.cca2} country={country} />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
