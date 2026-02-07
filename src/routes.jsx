import { createBrowserRouter, RouterProvider, Outlet, Link, useRouteError } from 'react-router-dom';
import { Layout } from './components/Layout';
import { CountriesListPage } from './pages/CountriesListPage';
import { CountryDetailPage } from './pages/CountryDetailPage';
import { countriesLoader, countryLoader } from './loaders/countries';

function RouteError() {
  const error = useRouteError();
  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <h1 className="font-display font-bold text-xl text-text mb-2">Something went wrong</h1>
      <p className="text-text-muted mb-6">{error?.message ?? 'An error occurred.'}</p>
      <Link to="/" className="text-primary hover:underline">Back to countries</Link>
    </div>
  );
}

const router = createBrowserRouter([
  {
    path: '/',
    element: (
      <Layout>
        <Outlet />
      </Layout>
    ),
    errorElement: (
      <Layout>
        <RouteError />
      </Layout>
    ),
    children: [
      {
        index: true,
        element: <CountriesListPage />,
        loader: countriesLoader,
      },
      {
        path: 'country/:countryId',
        element: <CountryDetailPage />,
        loader: countryLoader,
      },
    ],
  },
]);

export function Routes() {
  return <RouterProvider router={router} />;
}
