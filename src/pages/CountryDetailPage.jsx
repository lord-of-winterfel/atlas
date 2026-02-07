import { useLoaderData, Link, Await, useNavigate } from 'react-router-dom';
import { Suspense } from 'react';

function formatPopulation(num) {
  return new Intl.NumberFormat().format(num ?? 0);
}

function NeighborsList({ neighbors }) {
  if (!neighbors?.length) {
    return (
      <p className="text-text-muted text-sm">No bordering countries.</p>
    );
  }
  return (
    <ul className="flex flex-wrap gap-2">
      {neighbors.map((c) => (
        <li key={c.cca3 ?? c.cca2}>
          <Link
            to={`/country/${c.cca3 ?? c.cca2}`}
            className="inline-flex items-center gap-2 rounded-button px-3 py-2 bg-surface-muted border border-border text-text hover:border-primary hover:bg-primary-muted transition-colors text-sm"
          >
            <img
              src={c.flags?.png ?? c.flags?.svg}
              alt=""
              className="w-5 h-4 object-cover rounded"
            />
            {c.name?.common}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function NeighborsSection({ neighborsPromise }) {
  return (
    <section className="mt-10 pt-8 border-t border-border">
      <h2 className="font-display font-bold text-lg text-text mb-4">
        Neighbor countries
      </h2>
      <Suspense
        fallback={
          <div className="flex items-center gap-2 text-text-muted">
            <span className="inline-block w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            Loading neighbors…
          </div>
        }
      >
        <Await resolve={neighborsPromise}>
          {(neighbors) => <NeighborsList neighbors={neighbors} />}
        </Await>
      </Suspense>
    </section>
  );
}

export function CountryDetailPage() {
  const { country, neighborsPromise } = useLoaderData();
  const navigate = useNavigate();

  if (!country) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-text-muted">Country not found.</p>
        <Link to="/" className="mt-4 inline-block text-primary hover:underline">Back to list</Link>
      </div>
    );
  }

  const name = country.name?.common ?? 'Unknown';
  const official = country.name?.official;
  const capital = country.capital?.[0] ?? '—';
  const region = country.region ?? '—';
  const subregion = country.subregion;
  const population = country.population ?? 0;
  const flag = country.flags?.png ?? country.flags?.svg ?? '';
  const languages = country.languages ? Object.values(country.languages) : [];
  const currencies = country.currencies ? Object.values(country.currencies).map((c) => c.name) : [];
  const tld = country.tld?.join(', ');

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8 animate-slide-up">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-text-muted hover:text-text mb-8 transition-colors"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back
      </button>

      <div className="flex flex-col lg:flex-row lg:gap-12">
        <div className="flex-shrink-0 lg:w-2/5">
          <div className="rounded-card overflow-hidden border border-border shadow-elevated aspect-[4/3] max-h-[320px] lg:max-h-none">
            <img
              src={flag}
              alt={country.flags?.alt ?? `Flag of ${name}`}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
        <div className="flex-1 mt-8 lg:mt-0">
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-text">
            {name}
          </h1>
          {official && official !== name && (
            <p className="text-text-muted mt-1">{official}</p>
          )}

          <dl className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-text-muted">Capital</dt>
              <dd className="font-medium text-text">{capital}</dd>
            </div>
            <div>
              <dt className="text-text-muted">Region</dt>
              <dd className="font-medium text-text">{region}</dd>
            </div>
            {subregion && (
              <div>
                <dt className="text-text-muted">Subregion</dt>
                <dd className="font-medium text-text">{subregion}</dd>
              </div>
            )}
            <div>
              <dt className="text-text-muted">Population</dt>
              <dd className="font-medium text-text">{formatPopulation(population)}</dd>
            </div>
            {tld && (
              <div>
                <dt className="text-text-muted">Top-level domain</dt>
                <dd className="font-medium text-text">{tld}</dd>
              </div>
            )}
            {languages.length > 0 && (
              <div className="sm:col-span-2">
                <dt className="text-text-muted">Languages</dt>
                <dd className="font-medium text-text">{languages.join(', ')}</dd>
              </div>
            )}
            {currencies.length > 0 && (
              <div className="sm:col-span-2">
                <dt className="text-text-muted">Currencies</dt>
                <dd className="font-medium text-text">{currencies.join(', ')}</dd>
              </div>
            )}
          </dl>

          <NeighborsSection neighborsPromise={neighborsPromise} />
        </div>
      </div>
    </div>
  );
}
