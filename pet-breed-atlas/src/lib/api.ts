import type { Breed } from '@/lib/types'

async function request<T>(url:string):Promise<T>{const response=await fetch(url);if(!response.ok)throw new Error('Breed data is temporarily unavailable.');return response.json()}
export async function dogBreeds():Promise<Breed[]>{const data=await request<Omit<Breed,'species'>[]>('https://api.thedogapi.com/v1/breeds');return data.map((breed)=>({...breed,species:'dog'}))}
export async function catBreeds():Promise<Breed[]>{const data=await request<Omit<Breed,'species'>[]>('https://api.thecatapi.com/v1/breeds');return data.map((breed)=>({...breed,species:'cat'}))}
export async function allBreeds(){const [dogs,cats]=await Promise.allSettled([dogBreeds(),catBreeds()]);return [...(dogs.status==='fulfilled'?dogs.value:[]),...(cats.status==='fulfilled'?cats.value:[])]}
export function breedImage(breed:Breed){return breed.image?.url||(breed.reference_image_id?`https://cdn2.the${breed.species}api.com/images/${breed.reference_image_id}.jpg`:undefined)}
export function slugify(value:string){return value.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'')}
export function traitsFor(breed:Breed){const traits:Record<string,number|undefined>={Adaptability:breed.adaptability,Affection:breed.affection_level,'Child friendly':breed.child_friendly,'Dog friendly':breed.dog_friendly,Energy:breed.energy_level,Grooming:breed.grooming,'Health risk':breed.health_issues,Intelligence:breed.intelligence,Shedding:breed.shedding_level,'Social needs':breed.social_needs,'Stranger friendly':breed.stranger_friendly,Vocalization:breed.vocalisation};return Object.fromEntries(Object.entries(traits).filter(([,v])=>typeof v==='number')) as Record<string,number>}
export function truncate(text='',length=160){return text.length>length?`${text.slice(0,length-1).trim()}…`:text}
