import companies from '../data/companies.json';
import generated from '../data/generated-companies.json';
import products from '../data/products.json';
import issues from '../data/issues.json';
import states from '../data/states.json';
import { slugify } from './format';

export const allCompanies = [...generated, ...companies].filter((item,index,array)=>array.findIndex(other=>other.slug===item.slug)===index);
export const allProducts = products;
export const allIssues = issues;
export const allStates = states;
export const findCompany = (slug) => allCompanies.find((item)=>item.slug===slug);
export const findProduct = (slug) => products.find((item)=>item.slug===slug);
export const findIssue = (slug) => issues.find((item)=>item.slug===slug);
export const findState = (value) => states.find((item)=>item.code.toLowerCase()===String(value).toLowerCase() || item.slug===String(value).toLowerCase());
export const companyPath = (company) => `/company/${company.slug || slugify(company.name)}`;
