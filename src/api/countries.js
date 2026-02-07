const BASE = 'https://restcountries.com/v3.1';

const fieldsList = 'name,capital,region,subregion,population,flags,cca2,cca3';
const fieldsDetail = 'name,capital,region,subregion,population,flags,cca2,cca3,languages,currencies,borders,tld';

export async function fetchAllCountries() {
  const res = await fetch(`${BASE}/all?fields=${fieldsList}`);
  if (!res.ok) throw new Error('Failed to fetch countries');
  return res.json();
}

export async function fetchCountryByCode(code) {
  const res = await fetch(`${BASE}/alpha/${code}?fields=${fieldsDetail}`);
  if (!res.ok) throw new Error('Country not found');
  const data = await res.json();
  return Array.isArray(data) ? data[0] : data;
}

export async function fetchCountriesByCodes(codes) {
  if (!codes?.length) return [];
  const list = codes.slice(0, 10).join(',');
  const res = await fetch(`${BASE}/alpha?codes=${list}&fields=${fieldsList}`);
  if (!res.ok) return [];
  return res.json();
}
