// Open Food Facts API client (keyless, OdBL — attribution required)
const OFF = 'https://world.openfoodfacts.org';

export interface Nutriments {
  'energy-kcal_100g'?: number;
  fat_100g?: number;
  'saturated-fat_100g'?: number;
  carbohydrates_100g?: number;
  sugars_100g?: number;
  fiber_100g?: number;
  proteins_100g?: number;
  salt_100g?: number;
  sodium_100g?: number;
  [key: string]: number | undefined;
}

export interface Product {
  code: string;
  product_name?: string;
  brands?: string;
  image_url?: string;
  image_front_url?: string;
  nutriscore_grade?: string;
  nova_group?: number;
  ecoscore_grade?: string;
  nutriments: Nutriments;
  ingredients_text?: string;
  allergens_tags?: string[];
  categories_tags?: string[];
  labels_tags?: string[];
  quantity?: string;
  serving_size?: string;
  countries_tags?: string[];
  completeness?: number;
}

const FIELDS =
  'code,product_name,brands,image_front_url,nutriscore_grade,nova_group,ecoscore_grade,nutriments,ingredients_text,allergens_tags,categories_tags,labels_tags,quantity,serving_size,completeness';

async function getJSON(url: string) {
  const res = await fetch(url, { headers: { 'User-Agent': 'NutriLookup/1.0 (nutrition lookup site)' } });
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}

export async function fetchProduct(barcode: string): Promise<Product | null> {
  const data = await getJSON(`${OFF}/api/v2/product/${encodeURIComponent(barcode)}.json?fields=${FIELDS}`);
  return data.status === 1 ? (data.product as Product) : null;
}

export interface SearchResult {
  products: Product[];
  count: number;
  page: number;
  page_count: number;
}

export async function searchProducts(query: string, page = 1): Promise<SearchResult> {
  const data = await getJSON(
    `${OFF}/api/v2/search?search_terms=${encodeURIComponent(query)}&fields=${FIELDS}&page_size=24&page=${page}&sort_by=popularity_key`
  );
  return { products: data.products ?? [], count: data.count ?? 0, page: data.page ?? 1, page_count: data.page_count ?? 1 };
}

export async function fetchByBrand(brand: string, page = 1): Promise<SearchResult> {
  const data = await getJSON(
    `${OFF}/api/v2/search?brands_tags=${encodeURIComponent(brand)}&fields=${FIELDS}&page_size=24&page=${page}&sort_by=popularity_key`
  );
  return { products: data.products ?? [], count: data.count ?? 0, page: data.page ?? 1, page_count: data.page_count ?? 1 };
}

export async function fetchByCategory(category: string, page = 1): Promise<SearchResult> {
  const data = await getJSON(
    `${OFF}/api/v2/search?categories_tags=${encodeURIComponent(category)}&fields=${FIELDS}&page_size=24&page=${page}&sort_by=popularity_key`
  );
  return { products: data.products ?? [], count: data.count ?? 0, page: data.page ?? 1, page_count: data.page_count ?? 1 };
}

export function prettyTag(tag: string): string {
  return tag.replace(/^[a-z]{2}:/, '').replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

export function slugify(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

export const POPULAR_CATEGORIES = [
  'breakfast-cereals', 'yogurts', 'chocolate-bars', 'soft-drinks', 'plant-milks',
  'breads', 'cheeses', 'chips-and-fries', 'protein-bars', 'ice-creams',
  'fruit-juices', 'pastas', 'canned-vegetables', 'nut-butters', 'granola-bars',
  'energy-drinks', 'cookies', 'frozen-pizzas', 'soups', 'oatmeals',
];

export const DIET_FILTERS = [
  { label: 'Vegan', tag: 'en:vegan' },
  { label: 'Vegetarian', tag: 'en:vegetarian' },
  { label: 'Gluten-free', tag: 'en:gluten-free' },
  { label: 'Organic', tag: 'en:organic' },
  { label: 'No palm oil', tag: 'en:palm-oil-free' },
  { label: 'Kosher', tag: 'en:kosher' },
  { label: 'Halal', tag: 'en:halal' },
];

export async function fetchByLabel(labelTag: string, page = 1): Promise<SearchResult> {
  const data = await getJSON(
    `${OFF}/api/v2/search?labels_tags=${encodeURIComponent(labelTag)}&fields=${FIELDS}&page_size=24&page=${page}&sort_by=popularity_key`
  );
  return { products: data.products ?? [], count: data.count ?? 0, page: data.page ?? 1, page_count: data.page_count ?? 1 };
}
