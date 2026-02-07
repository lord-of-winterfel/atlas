import { defer } from 'react-router-dom';
import { fetchAllCountries, fetchCountryByCode, fetchCountriesByCodes } from '../api/countries';

export async function countriesLoader() {
  const countries = await fetchAllCountries();
  return { countries };
}

/** Load country immediately; defer neighbor countries (lazy). */
export async function countryLoader({ params }) {
  const country = await fetchCountryByCode(params.countryId);
  const borders = country.borders || [];
  const neighborsPromise = borders.length > 0
    ? fetchCountriesByCodes(borders)
    : Promise.resolve([]);
  return defer({
    country,
    neighborsPromise,
  });
}

