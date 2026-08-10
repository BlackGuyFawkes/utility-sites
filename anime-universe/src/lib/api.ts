import type { Anime, ApiItem, ApiList, Character } from '@/lib/types'

const API = 'https://kitsu.io/api/edge'
const HEADERS = { Accept: 'application/vnd.api+json', 'Content-Type': 'application/vnd.api+json' }
const PLACEHOLDER_IMAGE = 'data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22550%22%20height%3D%22780%22%3E%3Crect%20width%3D%22550%22%20height%3D%22780%22%20fill%3D%22%2327272a%22%2F%3E%3Ctext%20x%3D%22275%22%20y%3D%22390%22%20fill%3D%22white%22%20font-size%3D%2230%22%20text-anchor%3D%22middle%22%20font-family%3D%22sans-serif%22%3EAnimeUniverse%3C%2Ftext%3E%3C%2Fsvg%3E'

type Resource = { id: string; type: string; attributes?: Record<string, any>; relationships?: Record<string, { data?: any }> }
type Document = { data: Resource | Resource[]; included?: Resource[]; meta?: { count?: number }; links?: { next?: string } }

async function request<T>(path: string): Promise<T> {
  const response = await fetch(`${API}${path}`, { headers: HEADERS })
  if (!response.ok) throw new Error(`Kitsu data is temporarily unavailable (${response.status}).`)
  return response.json()
}
function a(resource: Resource) { return resource.attributes ?? {} }
function image(resource: Resource) { const x=a(resource); const v=x.posterImage ?? x.image ?? x.coverImage ?? {}; return v.original||v.large||v.medium||v.small||v.tiny||PLACEHOLDER_IMAGE }
function name(resource: Resource) { const x=a(resource); return x.canonicalTitle||x.canonicalName||x.name||x.titles?.en||x.titles?.en_jp||`Record ${resource.id}` }
function seasonFromDate(date?: string){ if(!date)return undefined; const m=Number(date.slice(5,7)); return m<=3?'winter':m<=6?'spring':m<=9?'summer':'fall' }
function score(value?: string|number){ const n=Number(value); return Number.isFinite(n)&&n>0?n/10:undefined }
function status(value?: string){ return ({current:'Currently Airing',finished:'Finished Airing',upcoming:'Not yet aired',tba:'To Be Announced',unreleased:'Not yet aired'} as Record<string,string>)[value||'']||value }
function categoryName(r: Resource){ const x=a(r); return x.title||x.name||x.slug }
function genres(resource:Resource,included:Resource[]=[]){ const refs=resource.relationships?.categories?.data; if(!Array.isArray(refs))return []; return refs.map((ref:{id:string;type:string})=>{const hit=included.find((i)=>i.id===ref.id&&i.type===ref.type);const n=hit&&categoryName(hit);return n?{mal_id:Number(ref.id),name:n}:null}).filter(Boolean) as {mal_id:number;name:string}[] }
function mapAnime(resource:Resource,included:Resource[]=[]):Anime{ const x=a(resource); const poster=image(resource); const start=x.startDate||undefined; return {mal_id:Number(resource.id),title:name(resource),title_english:x.titles?.en||undefined,title_japanese:x.titles?.ja_jp||undefined,images:{jpg:{image_url:poster,large_image_url:poster}},synopsis:x.synopsis||x.description||undefined,type:x.subtype||x.showType||'Anime',episodes:x.episodeCount??undefined,status:status(x.status),score:score(x.averageRating),scored_by:x.userCount??undefined,rank:x.ratingRank??undefined,popularity:x.popularityRank??undefined,year:start?Number(start.slice(0,4)):undefined,season:seasonFromDate(start),rating:x.ageRatingGuide||x.ageRating||undefined,duration:x.episodeLength?`${x.episodeLength} min per episode`:undefined,genres:genres(resource,included),studios:[]} }
function mapCharacter(resource:Resource):Character{ const x=a(resource); return {mal_id:Number(resource.id),name:name(resource),name_kanji:x.names?.ja_jp||undefined,nicknames:Array.isArray(x.otherNames)?x.otherNames:[],about:x.description||undefined,favorites:x.favoritesCount??undefined,images:{jpg:{image_url:image(resource)}}} }
function query(params:Record<string,string|number|undefined>){const q=new URLSearchParams();Object.entries(params).forEach(([k,v])=>{if(v!==undefined&&v!=='')q.set(k,String(v))});return q.toString()}
async function collection(kind:'anime'|'characters', params:Record<string,string|number|undefined>, limit:number){ const items:Resource[]=[]; const included:Resource[]=[]; let total=0; for(let offset=0;offset<limit;offset+=20){ const take=Math.min(20,limit-offset); const doc=await request<Document>(`/${kind}?${query({...params,'page[limit]':take,'page[offset]':offset,include:kind==='anime'?'categories':undefined})}`); items.push(...(doc.data as Resource[])); included.push(...(doc.included||[])); total=Number(doc.meta?.count||total); if((doc.data as Resource[]).length<take)break } return {items,included,total} }

export async function topAnime(limit = 12) {
  const {items,included}=await collection('anime',{sort:'-averageRating'},limit)
  return {data:items.map((r)=>mapAnime(r,included))} as ApiList<Anime>
}
export async function searchAnime(search: string, limit = 24) {
  const {items,included}=await collection('anime',{'filter[text]':search,sort:'-userCount'},limit)
  return {data:items.map((r)=>mapAnime(r,included))} as ApiList<Anime>
}
export async function animeByGenre(genre: string, limit = 24) {
  const {items,included}=await collection('anime',{'filter[categories]':slugify(genre),sort:'-averageRating'},limit)
  return {data:items.map((r)=>mapAnime(r,included))} as ApiList<Anime>
}
export async function seasonalAnime(year = new Date().getFullYear(), season = currentSeason()) {
  const {items,included}=await collection('anime',{sort:'-startDate'},100)
  const mapped=items.map((r)=>mapAnime(r,included)); const exact=mapped.filter((item)=>item.year===year&&item.season===season)
  return {data:(exact.length?exact:mapped).slice(0,24)} as ApiList<Anime>
}
export async function animeDetail(id: string | number) {
  const doc=await request<Document>(`/anime/${encodeURIComponent(String(id))}?include=categories`)
  return {data:mapAnime(doc.data as Resource,doc.included||[])} as ApiItem<Anime>
}
export async function topCharacters(limit = 12) {
  let result: {items:Resource[];included:Resource[];total:number}
  try{ result=await collection('characters',{sort:'-updatedAt'},limit) }catch{ result=await collection('characters',{},limit) }
  return {data:result.items.map(mapCharacter)} as ApiList<Character>
}
async function characterAppearances(id:string|number){
  try{ const doc=await request<Document>(`/media-characters?${query({'filter[characterId]':String(id),include:'media','page[limit]':20})}`); const anime=(doc.included||[]).filter((r)=>r.type==='anime'); return anime.map((r)=>({role:'Character',anime:{mal_id:Number(r.id),title:name(r),images:{jpg:{image_url:image(r)}}}})) }catch{return []}
}
export async function characterDetail(id: string | number) {
  const doc=await request<Document>(`/characters/${encodeURIComponent(String(id))}`); const character=mapCharacter(doc.data as Resource); character.anime=await characterAppearances(id); return {data:character} as ApiItem<Character>
}
export async function animeCharacters(id: string | number) {
  try{ const doc=await request<Document>(`/anime/${encodeURIComponent(String(id))}?include=characters.character`); const included=doc.included||[]; const chars=included.filter((r)=>r.type==='characters'); const joins=included.filter((r)=>r.type==='mediaCharacters'); return {data:chars.map((character)=>{const join=joins.find((j)=>j.relationships?.character?.data?.id===character.id);return {character:mapCharacter(character),role:a(join||{id:'',type:''}).role||'Character',voice_actors:[]}})} }catch{return {data:[]}}
}
export function slugify(value: string) { return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') }
export function currentSeason() { const month = new Date().getMonth() + 1; if (month <= 3) return 'winter'; if (month <= 6) return 'spring'; if (month <= 9) return 'summer'; return 'fall' }
export function truncate(text = '', length = 160) { return text.length > length ? `${text.slice(0, length - 1).trim()}…` : text }
