import states from '../data/states.json';
import cities from '../data/cities.json';
import generatedBanks from '../data/generated-banks.json';
import { slugify } from './format';

export { states, cities, generatedBanks };
export const stateByCode = (code) => states.find((state) => state.code === String(code || '').toUpperCase());
export const cityByRoute = (state, slug) => cities.find((city) => city.stateCode === String(state || '').toUpperCase() && city.slug === slug);
export const bankPath = (bank) => `/bank/${encodeURIComponent(bank.cert)}/${slugify(bank.name)}`;
export const statePath = (state) => `/state/${state.code.toLowerCase()}`;
export const cityPath = (city) => `/city/${city.stateCode.toLowerCase()}/${city.slug}`;
export const generatedBankByCert = (cert) => generatedBanks.find((bank) => String(bank.cert) === String(cert));
