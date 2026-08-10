import { bucket8h, clean, esc, fetchJson, getState, isoDate, listHtml, makeItem, money, num, number, paragraphs, setState, sleep, summary, tableHtml } from './lib.js';

const JIKAN = 'https://api.jikan.moe/v4';
async function jikanPage(path, page) {
  const url = `${JIKAN}${path}${path.includes('?') ? '&' : '?'}page=${page}&limit=25`;
  const data = await fetchJson(url, { retries: 4, timeoutMs: 45000, retryDelayMs: 1600 });
  await sleep(700);
  return Array.isArray(data?.data) ? data.data : [];
}
async function safeJikanPage(path, page, label) {
  try {
    return await jikanPage(path, page);
  } catch (error) {
    console.warn(`Jikan ${label} page ${page} failed: ${error?.message || error}`);
    await sleep(1200);
    return [];
  }
}
function animeItem(item, kind = 'anime') {
  const title = item.title_english || item.title || item.name;
  const id = `${kind}:${item.mal_id}`;
  const image = item.images?.jpg?.large_image_url || item.images?.jpg?.image_url;
  const facts = kind === 'character'
    ? [['Favorites', number(item.favorites)], ['Japanese name', item.name_kanji || 'Not reported']]
    : [['Score', item.score ?? 'Not rated'], ['Status', item.status || 'Unknown'], ['Episodes/chapters', item.episodes ?? item.chapters ?? 'Unknown'], ['Rank', item.rank ? `#${item.rank}` : 'Not ranked']];
  return makeItem({ sourceId:id, title, summaryText:item.synopsis || item.about || `${title} profile from Jikan.`, imageUrl:image, category:kind === 'character' ? 'Character profile' : kind === 'manga' ? 'Manga profile' : 'Anime profile', sourceName:'Jikan API', sourceUrl:'https://jikan.moe/', itemUrl:item.url, publishedAt:item.aired?.from || item.published?.from, raw:item, contentHtml:`${paragraphs([summary(item.synopsis || item.about || '', 1800)])}${tableHtml(['Detail','Value'],facts)}${listHtml((item.genres || []).map((x)=>x.name))}` });
}
async function animeUniverse({db,siteKey}) {
  const page = Number(await getState(db,siteKey,'page',1));
  const anime = await safeJikanPage('/top/anime?sfw=true',page,'anime');
  const chars = await safeJikanPage('/top/characters?',page,'characters');
  const items = [...anime.map((x)=>animeItem(x,'anime')),...chars.map((x)=>animeItem(x,'character'))].filter(Boolean);
  if (!items.length) throw new Error(`Jikan returned no usable records for page ${page}.`);
  await setState(db,siteKey,'page',page>=40?1:page+1);
  return items;
}
async function animeIndex({db,siteKey}) {
  const page = Number(await getState(db,siteKey,'page',1));
  const anime = await safeJikanPage('/top/anime?sfw=true',page,'anime');
  const manga = await safeJikanPage('/top/manga?',page,'manga');
  const chars = await safeJikanPage('/top/characters?',page,'characters');
  const items = [...anime.map((x)=>animeItem(x,'anime')),...manga.map((x)=>animeItem(x,'manga')),...chars.map((x)=>animeItem(x,'character'))].filter(Boolean);
  if (!items.length) throw new Error(`Jikan returned no usable records for page ${page}.`);
  await setState(db,siteKey,'page',page>=40?1:page+1);
  return items;
}

const SUBJECTS=['fiction','science','history','business','technology','health','biography','fantasy','mystery','romance','psychology','economics'];
async function bookAtlas({db,env,siteKey}) { const state=await getState(db,siteKey,'cursor',{subject:0,offset:0}); const subject=SUBJECTS[state.subject%SUBJECTS.length]; const url=`https://openlibrary.org/subjects/${encodeURIComponent(subject)}.json?limit=50&offset=${Number(state.offset||0)}`; const data=await fetchJson(url,{headers:{'User-Agent':env.OPENLIBRARY_USER_AGENT||'BookAtlas D1 publisher'}}); const works=data.works||[]; const next=works.length<50?{subject:(state.subject+1)%SUBJECTS.length,offset:0}:{subject:state.subject,offset:Number(state.offset||0)+50}; await setState(db,siteKey,'cursor',next); return works.map((item)=>{const workId=String(item.key||'').replace('/works/','');const authors=(item.authors||[]).map((x)=>x.name);return makeItem({sourceId:`work:${workId}`,title:item.title,summaryText:`${item.title} by ${authors.join(', ')||'an unlisted author'}. First published ${item.first_publish_year||'in an unknown year'}.`,imageUrl:item.cover_id?`https://covers.openlibrary.org/b/id/${item.cover_id}-L.jpg`:null,category:`Books: ${subject}`,sourceName:'Open Library',sourceUrl:'https://openlibrary.org/developers/api',itemUrl:`https://openlibrary.org/works/${workId}`,publishedAt:item.first_publish_year?`${item.first_publish_year}-01-01`:null,raw:item,contentHtml:`<h2>Authors</h2>${listHtml(authors)}<h2>Subjects</h2>${listHtml((item.subject||[]).slice(0,30))}`});}).filter(Boolean); }

async function cryptoPulse({db,env,now,siteKey}) {
  const bucket = bucket8h(new Date(now));
  const page = Number(await getState(db,siteKey,'page',1));
  let rows = [];
  let sourceName = 'CoinPaprika';
  let sourceUrl = 'https://coinpaprika.com/';

  if (env.COINGECKO_API_KEY) {
    try {
      const data = await fetchJson(`https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=${page}&sparkline=false&price_change_percentage=1h,24h,7d`, {
        headers: {'x-cg-demo-api-key': env.COINGECKO_API_KEY}, retries: 3, timeoutMs: 30000, retryDelayMs: 1800,
      });
      rows = (Array.isArray(data) ? data : []).map((coin)=>({
        id: coin.id,
        name: coin.name,
        symbol: coin.symbol,
        rank: coin.market_cap_rank,
        image: coin.image,
        price: coin.current_price,
        marketCap: coin.market_cap,
        volume24h: coin.total_volume,
        change24h: coin.price_change_percentage_24h,
        raw: coin,
        itemUrl: `https://www.coingecko.com/en/coins/${coin.id}`,
      }));
      sourceName = 'CoinGecko';
      sourceUrl = 'https://www.coingecko.com/';
    } catch (error) {
      console.warn(`CoinGecko failed; using CoinPaprika fallback: ${error?.message || error}`);
    }
  }

  if (!rows.length) {
    sourceName = 'CoinPaprika';
    sourceUrl = 'https://coinpaprika.com/';
    const data = await fetchJson('https://api.coinpaprika.com/v1/tickers?quotes=USD', { retries: 4, timeoutMs: 45000, retryDelayMs: 1500 });
    const all = Array.isArray(data) ? data : [];
    const offset = ((page - 1) * 100) % Math.max(all.length, 1);
    rows = all.slice(offset, offset + 100).map((coin)=>({
      id: coin.id,
      name: coin.name,
      symbol: coin.symbol,
      rank: coin.rank,
      image: null,
      price: coin.quotes?.USD?.price,
      marketCap: coin.quotes?.USD?.market_cap,
      volume24h: coin.quotes?.USD?.volume_24h,
      change24h: coin.quotes?.USD?.percent_change_24h,
      raw: coin,
      itemUrl: coin.id ? `https://coinpaprika.com/coin/${coin.id}/` : null,
    }));
  }

  if (!rows.length) throw new Error('Crypto market APIs returned no records.');
  await setState(db,siteKey,'page',page>=20?1:page+1);
  return rows.map((coin)=>makeItem({
    sourceId:`${coin.id}:${bucket}`,
    slugHint:`${coin.name}-market-snapshot-${bucket}`,
    title:`${coin.name} market snapshot — ${bucket.slice(0,16).replace('T',' ')} UTC`,
    summaryText:`${coin.name} was ${money(coin.price)} with a market capitalization of ${money(coin.marketCap)} when this snapshot was collected.`,
    imageUrl:coin.image,
    category:'Crypto market snapshot',
    sourceName,
    sourceUrl,
    itemUrl:coin.itemUrl,
    publishedAt:bucket,
    raw:coin.raw,
    contentHtml:tableHtml(['Metric','Value'],[
      ['Symbol',String(coin.symbol||'').toUpperCase()],
      ['Price',money(coin.price)],
      ['Market cap',money(coin.marketCap)],
      ['24-hour volume',money(coin.volume24h)],
      ['24-hour change',num(coin.change24h)===null?'Not reported':`${Number(coin.change24h).toFixed(2)}%`],
      ['Market rank',coin.rank||'Not reported'],
    ]),
  })).filter(Boolean);
}

const LETTERS='abcdefghijklmnopqrstuvwxyz'.split('');
async function foodAtlas({db,siteKey}) { const index=Number(await getState(db,siteKey,'letter',0)); const letter=LETTERS[index%LETTERS.length]; const data=await fetchJson(`https://www.themealdb.com/api/json/v1/1/search.php?f=${letter}`); await setState(db,siteKey,'letter',(index+1)%LETTERS.length); return (data.meals||[]).map((meal)=>{const ingredients=[];for(let i=1;i<=20;i++){const ingredient=clean(meal[`strIngredient${i}`],120);const measure=clean(meal[`strMeasure${i}`],80);if(ingredient)ingredients.push(measure?`${measure} ${ingredient}`:ingredient);}return makeItem({sourceId:`meal:${meal.idMeal}`,title:meal.strMeal,summaryText:`${meal.strArea||'International'} ${meal.strCategory||'recipe'} with ${ingredients.length} listed ingredients.`,imageUrl:meal.strMealThumb,category:'Recipe',sourceName:'TheMealDB',sourceUrl:'https://www.themealdb.com/',itemUrl:meal.strSource||meal.strYoutube,raw:meal,contentHtml:`<h2>Ingredients</h2>${listHtml(ingredients)}<h2>Instructions</h2>${paragraphs([summary(meal.strInstructions||'',3500)])}`});}).filter(Boolean); }

async function petBreedAtlas({env}) { const [dogResult,catResult]=await Promise.allSettled([fetchJson('https://api.thedogapi.com/v1/breeds',{headers:env.DOG_API_KEY?{'x-api-key':env.DOG_API_KEY}:{}}),fetchJson('https://api.thecatapi.com/v1/breeds',{headers:env.CAT_API_KEY?{'x-api-key':env.CAT_API_KEY}:{}})]); const dogs=dogResult.status==='fulfilled'?(dogResult.value||[]):[]; const cats=catResult.status==='fulfilled'?(catResult.value||[]):[]; if(!dogs.length&&!cats.length)throw new Error('Both pet breed APIs failed or returned no records.'); return [...dogs.map((x)=>({...x,species:'dog'})),...cats.map((x)=>({...x,species:'cat'}))].map((breed)=>{const image=breed.image?.url||(breed.reference_image_id?`https://cdn2.the${breed.species}api.com/images/${breed.reference_image_id}.jpg`:null);return makeItem({sourceId:`${breed.species}:${breed.id}`,title:`${breed.name} ${breed.species} breed profile`,summaryText:`${breed.name} is a ${breed.species} breed associated with ${breed.origin||'an unreported origin'}.`,imageUrl:image,category:breed.species==='cat'?'Cat breed':'Dog breed',sourceName:breed.species==='cat'?'The Cat API':'The Dog API',sourceUrl:breed.species==='cat'?'https://thecatapi.com/':'https://thedogapi.com/',raw:breed,contentHtml:`${paragraphs([summary(breed.description||breed.bred_for||'',1800)])}${tableHtml(['Trait','Value'],[['Origin',breed.origin||'Not reported'],['Life span',breed.life_span||'Not reported'],['Temperament',breed.temperament||'Not reported'],['Weight',breed.weight?.metric?`${breed.weight.metric} kg`:'Not reported']])}`});}).filter(Boolean); }

function fdaUrl(path,env,params){const url=new URL(`https://api.fda.gov${path}`);if(env.OPENFDA_API_KEY)url.searchParams.set('api_key',env.OPENFDA_API_KEY);for(const[k,v]of Object.entries(params))url.searchParams.set(k,String(v));return url;}
async function symptomWiki({db,env,siteKey}) { const skip=Number(await getState(db,siteKey,'recall_skip',0));let data;try{data=await fetchJson(fdaUrl('/drug/enforcement.json',env,{limit:100,skip,sort:'recall_initiation_date:desc'}),{retries:1});}catch(error){if(skip>0){await setState(db,siteKey,'recall_skip',0);return [];}throw error;}const recalls=data.results||[];await setState(db,siteKey,'recall_skip',recalls.length<100?0:skip+100);return recalls.map((recall)=>makeItem({sourceId:`recall:${recall.recall_number||recall.event_id}`,title:recall.product_description||'FDA medication safety recall',summaryText:recall.reason_for_recall||'FDA medication safety and enforcement notice.',category:'Medication safety recall',sourceName:'openFDA safety data',sourceUrl:'https://open.fda.gov/apis/',publishedAt:recall.recall_initiation_date,raw:recall,contentHtml:`${tableHtml(['Safety detail','Value'],[['Firm',recall.recalling_firm||'Not reported'],['Classification',recall.classification||'Not reported'],['Status',recall.status||'Not reported'],['Reason for recall',recall.reason_for_recall||'Not reported'],['Distribution area',recall.distribution_pattern||'Not reported']])}<p><strong>Safety note:</strong> This page reports an official recall notice. For personal health questions, speak with a qualified healthcare professional.</p>`})).filter(Boolean); }

const CITIES=[['Toronto',43.6532,-79.3832,'Canada'],['Vancouver',49.2827,-123.1207,'Canada'],['Montreal',45.5017,-73.5673,'Canada'],['Calgary',51.0447,-114.0719,'Canada'],['Ottawa',45.4215,-75.6972,'Canada'],['Edmonton',53.5461,-113.4938,'Canada'],['New York',40.7128,-74.006,'United States'],['Los Angeles',34.0522,-118.2437,'United States'],['Chicago',41.8781,-87.6298,'United States'],['Houston',29.7604,-95.3698,'United States'],['Miami',25.7617,-80.1918,'United States'],['Seattle',47.6062,-122.3321,'United States'],['London',51.5074,-.1278,'United Kingdom'],['Paris',48.8566,2.3522,'France'],['Berlin',52.52,13.405,'Germany'],['Madrid',40.4168,-3.7038,'Spain'],['Rome',41.9028,12.4964,'Italy'],['Lagos',6.5244,3.3792,'Nigeria'],['Tokyo',35.6762,139.6503,'Japan'],['Seoul',37.5665,126.978,'South Korea'],['Singapore',1.3521,103.8198,'Singapore'],['Mumbai',19.076,72.8777,'India'],['Sydney',-33.8688,151.2093,'Australia'],['Dubai',25.2048,55.2708,'United Arab Emirates']];
const WMO={0:'Clear sky',1:'Mainly clear',2:'Partly cloudy',3:'Overcast',45:'Fog',51:'Light drizzle',61:'Light rain',63:'Rain',65:'Heavy rain',71:'Light snow',73:'Snow',75:'Heavy snow',80:'Light showers',81:'Showers',82:'Heavy showers',95:'Thunderstorm'};
async function weatherAtlas({now}) { const url=new URL('https://api.open-meteo.com/v1/forecast');url.searchParams.set('latitude',CITIES.map((c)=>c[1]).join(','));url.searchParams.set('longitude',CITIES.map((c)=>c[2]).join(','));url.searchParams.set('current','temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,pressure_msl');url.searchParams.set('daily','weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max');url.searchParams.set('forecast_days','7');url.searchParams.set('timezone','auto');const payload=await fetchJson(url);const forecasts=Array.isArray(payload)?payload:[payload];const bucket=bucket8h(new Date(now));return CITIES.map((city,index)=>{const[name,lat,lon,country]=city;const f=forecasts[index]||{},current=f.current||{},daily=f.daily||{};const rows=(daily.time||[]).map((day,i)=>[day,WMO[daily.weather_code?.[i]]||'Unknown',`${daily.temperature_2m_max?.[i]??'—'}°C`,`${daily.temperature_2m_min?.[i]??'—'}°C`,`${daily.precipitation_probability_max?.[i]??0}%`]);return makeItem({sourceId:`${name}:${bucket}`,slugHint:`${name}-weather-${bucket}`,title:`${name} weather update — ${bucket.slice(0,16).replace('T',' ')} UTC`,summaryText:`${WMO[current.weather_code]||'Conditions unavailable'} and ${current.temperature_2m??'—'}°C in ${name}, ${country}.`,category:'Weather update',sourceName:'Open-Meteo',sourceUrl:'https://open-meteo.com/',publishedAt:bucket,raw:f,contentHtml:`${tableHtml(['Current metric','Value'],[['Temperature',`${current.temperature_2m??'—'}°C`],['Feels like',`${current.apparent_temperature??'—'}°C`],['Humidity',`${current.relative_humidity_2m??'—'}%`],['Wind',`${current.wind_speed_10m??'—'} km/h`],['Pressure',`${current.pressure_msl??'—'} hPa`]])}<h2>Seven-day forecast</h2>${tableHtml(['Date','Conditions','High','Low','Rain chance'],rows)}<p>Coordinates: ${lat}, ${lon}</p>`});}).filter(Boolean); }

async function bankScope({db,env,siteKey}) { const offset=Number(await getState(db,siteKey,'offset',0));const url=new URL('https://api.fdic.gov/banks/institutions');Object.entries({filters:'ACTIVE:1',fields:'NAME,CERT,STALP,STNAME,CITY,ZIP,ASSET,DEP,ROA,ROE,OFFICES,DATEUPDT',sort_by:'ASSET',sort_order:'DESC',limit:'100',offset:String(offset),format:'json'}).forEach(([k,v])=>url.searchParams.set(k,v));if(env.FDIC_API_KEY)url.searchParams.set('api_key',env.FDIC_API_KEY);const payload=await fetchJson(url);const rows=(payload.data||[]).map((x)=>x.data||x);await setState(db,siteKey,'offset',rows.length<100?0:offset+100);return rows.map((row)=>makeItem({sourceId:`bank:${row.CERT}`,title:`${row.NAME} bank profile`,summaryText:`FDIC institution record for ${row.NAME} in ${row.CITY||''}, ${row.STALP||''}.`,category:'Bank profile',sourceName:'FDIC BankFind Suite',sourceUrl:'https://banks.data.fdic.gov/bankfind-suite',publishedAt:row.DATEUPDT,raw:row,contentHtml:tableHtml(['Metric','Value'],[['FDIC certificate',row.CERT],['Location',`${row.CITY||''}, ${row.STALP||''}`],['Assets',num(row.ASSET)===null?'Not reported':money(Number(row.ASSET)*1000)],['Deposits',num(row.DEP)===null?'Not reported':money(Number(row.DEP)*1000)],['ROA',row.ROA??'Not reported'],['ROE',row.ROE??'Not reported'],['Offices',row.OFFICES??'Not reported']])})).filter(Boolean); }

async function collegeValue({db,env,siteKey}) { const page=Number(await getState(db,siteKey,'page',0));const key=env.COLLEGE_SCORECARD_API_KEY||'DEMO_KEY';const fields=['id','school.name','school.city','school.state','school.zip','school.school_url','school.ownership','latest.student.size','latest.admissions.admission_rate.overall','latest.cost.avg_net_price.overall','latest.cost.tuition.in_state','latest.cost.tuition.out_of_state','latest.completion.rate_suppressed.overall','latest.earnings.10_yrs_after_entry.median','latest.aid.median_debt.completers.overall'];const url=new URL('https://api.data.gov/ed/collegescorecard/v1/schools.json');url.searchParams.set('api_key',key);url.searchParams.set('_fields',fields.join(','));url.searchParams.set('_page',String(page));url.searchParams.set('_per_page','100');url.searchParams.set('_sort','latest.student.size:desc');url.searchParams.set('school.operating','1');const data=await fetchJson(url);const rows=data.results||[];await setState(db,siteKey,'page',rows.length<100?0:page+1);const get=(r,k)=>Object.prototype.hasOwnProperty.call(r,k)?r[k]:k.split('.').reduce((v,p)=>v&&v[p],r);return rows.map((r)=>{const name=get(r,'school.name');return makeItem({sourceId:`college:${get(r,'id')}`,title:`${name} cost and outcome profile`,summaryText:`Public college cost, completion, debt, and earnings data for ${name}.`,category:'College profile',sourceName:'College Scorecard',sourceUrl:'https://collegescorecard.ed.gov/data/',itemUrl:get(r,'school.school_url')?`https://${String(get(r,'school.school_url')).replace(/^https?:\/\//,'')}`:null,raw:r,contentHtml:tableHtml(['Metric','Value'],[['Location',`${get(r,'school.city')||''}, ${get(r,'school.state')||''}`],['Student size',number(get(r,'latest.student.size'))],['Average net price',money(get(r,'latest.cost.avg_net_price.overall'))],['In-state tuition',money(get(r,'latest.cost.tuition.in_state'))],['Graduation rate',num(get(r,'latest.completion.rate_suppressed.overall'))===null?'Not reported':`${(Number(get(r,'latest.completion.rate_suppressed.overall'))*100).toFixed(1)}%`],['Median earnings',money(get(r,'latest.earnings.10_yrs_after_entry.median'))],['Median debt',money(get(r,'latest.aid.median_debt.completers.overall'))]])});}).filter(Boolean); }

async function complaintSignal({db,siteKey}) {
  const frm = Number(await getState(db,siteKey,'frm',0));
  const url = new URL('https://www.consumerfinance.gov/data-research/consumer-complaints/search/api/v1/');
  url.searchParams.set('format','json');
  url.searchParams.set('size','50');
  url.searchParams.set('frm',String(frm));
  url.searchParams.set('sort','created_date_desc');
  url.searchParams.set('no_highlight','true');
  try {
    const data = await fetchJson(url, { retries: 2, timeoutMs: 30000, retryDelayMs: 1500 });
    const hits = data.hits?.hits || [];
    await setState(db,siteKey,'frm',hits.length<50?0:frm+50);
    return hits.map((hit)=>complaintItem(hit._source||hit)).filter(Boolean);
  } catch (error) {
    if (error?.status === 403 || /Access Denied|HTTP 403/i.test(String(error?.message||error))) {
      console.warn('CFPB blocked the Cloudflare Worker request. The scheduled GitHub fallback will ingest ComplaintSignal instead.');
      return [];
    }
    throw error;
  }
}
function complaintItem(c) {
  const title = `${c.product||'Financial product'} complaint involving ${c.company||'an unnamed company'}`;
  return makeItem({
    sourceId:`complaint:${c.complaint_id}`,
    title,
    summaryText:c.issue||c.complaint_what_happened||'Public CFPB complaint record.',
    category:'Consumer complaint',
    sourceName:'CFPB Consumer Complaint Database',
    sourceUrl:'https://www.consumerfinance.gov/data-research/consumer-complaints/',
    publishedAt:c.date_received,
    raw:c,
    contentHtml:`${tableHtml(['Detail','Value'],[
      ['Company',c.company||'Not reported'],['Product',c.product||'Not reported'],['Issue',c.issue||'Not reported'],['State',c.state||'Not reported'],['Submitted via',c.submitted_via||'Not reported'],['Company response',c.company_response||'Not reported'],['Timely response',c.timely||'Not reported']
    ])}${c.complaint_what_happened?`<h2>Consumer narrative</h2><p>${esc(summary(c.complaint_what_happened,5000))}</p>`:''}<p>Complaint records are consumer-submitted reports and are not findings of wrongdoing.</p>`,
  });
}

async function disasterHistory({db,siteKey}) { const skip=Number(await getState(db,siteKey,'skip',0));const url=new URL('https://www.fema.gov/api/open/v2/DisasterDeclarationsSummaries');url.searchParams.set('$select','disasterNumber,state,declarationTitle,declarationDate,incidentBeginDate,incidentEndDate,incidentType,declarationType,designatedArea');url.searchParams.set('$orderby','disasterNumber desc');url.searchParams.set('$top','500');url.searchParams.set('$skip',String(skip));url.searchParams.set('$format','json');const data=await fetchJson(url);const rows=data.DisasterDeclarationsSummaries||[];await setState(db,siteKey,'skip',rows.length<500?0:skip+500);return rows.map((r)=>makeItem({sourceId:`declaration:${r.disasterNumber}:${r.designatedArea||''}`,slugHint:`${r.declarationTitle}-${r.state}-${r.disasterNumber}-${r.designatedArea||''}`,title:`${r.declarationTitle||'FEMA disaster declaration'} — ${r.designatedArea||r.state}`,summaryText:`FEMA ${r.incidentType||'disaster'} declaration record for ${r.designatedArea||r.state}.`,category:'FEMA declaration',sourceName:'OpenFEMA',sourceUrl:'https://www.fema.gov/about/openfema/data-sets',publishedAt:r.declarationDate,raw:r,contentHtml:tableHtml(['Detail','Value'],[['Disaster number',r.disasterNumber],['State',r.state||'Not reported'],['Designated area',r.designatedArea||'Not reported'],['Incident type',r.incidentType||'Not reported'],['Declaration type',r.declarationType||'Not reported'],['Incident began',r.incidentBeginDate||'Not reported'],['Incident ended',r.incidentEndDate||'Not reported']])})).filter(Boolean); }

const STATES=['AL','AK','AZ','AR','CA','CO','CT','DE','FL','GA','HI','ID','IL','IN','IA','KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY','NC','ND','OH','OK','OR','PA','RI','SC','SD','TN','TX','UT','VT','VA','WA','WV','WI','WY','DC'];
const FRS_PROGRAMS=['RCRAINFO','NPDES','ICIS','SEMS','TRIS'];
async function ecoCompliance({db,env,siteKey}) {
  const index = Number(await getState(db,siteKey,'state_index',0));
  const programIndex = Number(await getState(db,siteKey,'program_index',0));
  const state = STATES[index%STATES.length];
  const program = FRS_PROGRAMS[programIndex%FRS_PROGRAMS.length];
  let rows = [];
  let sourceName = 'EPA ECHO';

  try {
    const base=(env.ECHO_API_BASE||'https://echodata.epa.gov/echo/echo_rest_services').replace(/\.$/,'');
    const url=new URL(`${base}.get_facilities`);
    Object.entries({output:'JSON',queryset:'70000',responseset:'500',tablelist:'Y',qcolumns:'1,2,3,4,5,6,7,30,31,33,38,40,44,46',p_st:state}).forEach(([k,v])=>url.searchParams.set(k,v));
    const body=await fetchJson(url,{retries:4,timeoutMs:45000,retryDelayMs:1800});
    const results=body.Results||body;
    rows=results.Facilities||[];
    if(!Array.isArray(rows)) rows=rows?[rows]:[];
  } catch (error) {
    console.warn(`EPA ECHO failed for ${state}; using EPA FRS fallback: ${error?.message || error}`);
  }

  if (!rows.length) {
    const frsUrl = new URL('https://ofmpub.epa.gov/frs_public2/frs_rest_services.get_facilities');
    frsUrl.searchParams.set('state_abbr',state);
    frsUrl.searchParams.set('pgm_sys_acrnm',program);
    frsUrl.searchParams.set('program_output','yes');
    frsUrl.searchParams.set('output','JSON');
    const frs = await fetchJson(frsUrl,{retries:4,timeoutMs:45000,retryDelayMs:1800});
    const container = frs?.Facilities || frs?.Results?.Facilities || frs?.Facility || frs;
    const candidates = container?.Facility || container?.Facilities || container;
    rows = Array.isArray(candidates) ? candidates : candidates ? [candidates] : [];
    sourceName = 'EPA Facility Registry Service';
  }

  if (!rows.length) throw new Error(`EPA services returned no facilities for ${state}.`);
  await setState(db,siteKey,'program_index',(programIndex+1)%FRS_PROGRAMS.length);
  if ((programIndex+1)%FRS_PROGRAMS.length===0) await setState(db,siteKey,'state_index',(index+1)%STATES.length);

  return rows.slice(0,500).map((r)=>{
    const registryId=r.RegistryID||r.RegistryId||r.registry_id;
    const facName=r.FacName||r.FacilityName||r.facility_name||'EPA-regulated facility';
    const city=r.FacCity||r.CityName||r.city_name||'';
    const facState=r.FacState||r.StateAbbr||r.state_abbr||state;
    const programs = r.ProgramFacilities?.ProgramFacility || r.ProgramFacilities || [];
    const programList = (Array.isArray(programs)?programs:[programs]).filter(Boolean).map((p)=>`${p.ProgramSystemAcronym||p.pgm_sys_acrnm||''}${p.ProgramSystemId||p.pgm_sys_id?` — ${p.ProgramSystemId||p.pgm_sys_id}`:''}`).filter(Boolean);
    const echoSpecific = sourceName === 'EPA ECHO';
    return makeItem({
      sourceId:`facility:${registryId||`${state}:${program}:${facName}:${city}`}`,
      title:`${facName} environmental facility profile`,
      summaryText:`EPA facility record for ${facName} in ${city||'an unreported city'}, ${facState}.`,
      category:echoSpecific?'Environmental compliance facility':'Environmental facility',
      sourceName,
      sourceUrl:echoSpecific?'https://echo.epa.gov/':'https://www.epa.gov/frs/frs-api',
      itemUrl:registryId?`https://echo.epa.gov/detailed-facility-report?fid=${encodeURIComponent(registryId)}`:null,
      publishedAt:r.FacDateLastInspection||r.FacDateLastFormalAction,
      raw:r,
      contentHtml:`${tableHtml(['Detail','Value'],[
        ['Registry ID',registryId||'Not reported'],
        ['Location',`${city}, ${facState}`],
        ['Current compliance status',r.FacCurrComplianceStatus||'Not reported'],
        ['Inspections',r.FacInspectionCount||'Not reported'],
        ['Formal actions',r.FacFormalActionCount||'Not reported'],
        ['Total penalties',r.FacTotalPenalties||'Not reported']
      ])}${programList.length?`<h2>EPA program records</h2>${listHtml(programList)}`:''}`,
    });
  }).filter(Boolean);
}

async function filingMetrics({db,env,siteKey}) { if(!env.SEC_USER_AGENT)throw new Error('SEC_USER_AGENT secret is required.');const offset=Number(await getState(db,siteKey,'offset',0));const data=await fetchJson('https://www.sec.gov/files/company_tickers_exchange.json',{headers:{'User-Agent':env.SEC_USER_AGENT,'Accept-Encoding':'gzip, deflate'}});const fields=Object.fromEntries((data.fields||[]).map((f,i)=>[f,i]));const rows=(data.data||[]).slice(offset,offset+250);await setState(db,siteKey,'offset',rows.length<250?0:offset+250);return rows.map((r)=>{const cik=String(r[fields.cik]||'').padStart(10,'0'),ticker=r[fields.ticker]||'',name=r[fields.name]||'',exchange=r[fields.exchange]||'';return makeItem({sourceId:`company:${cik}:${ticker}`,title:`${name} SEC filer profile`,summaryText:`SEC company identifier and exchange information for ${name} (${ticker}).`,category:'SEC company profile',sourceName:'SEC EDGAR',sourceUrl:'https://www.sec.gov/edgar/search-and-access',itemUrl:`https://www.sec.gov/edgar/browse/?CIK=${cik}`,raw:{cik,ticker,name,exchange},contentHtml:tableHtml(['Detail','Value'],[['Company',name],['Ticker',ticker||'Not reported'],['Exchange',exchange||'Not reported'],['CIK',cik]])});}).filter(Boolean); }

const CENSUS_STATES=[['01','AL','Alabama'],['02','AK','Alaska'],['04','AZ','Arizona'],['05','AR','Arkansas'],['06','CA','California'],['08','CO','Colorado'],['09','CT','Connecticut'],['10','DE','Delaware'],['11','DC','District of Columbia'],['12','FL','Florida'],['13','GA','Georgia'],['15','HI','Hawaii'],['16','ID','Idaho'],['17','IL','Illinois'],['18','IN','Indiana'],['19','IA','Iowa'],['20','KS','Kansas'],['21','KY','Kentucky'],['22','LA','Louisiana'],['23','ME','Maine'],['24','MD','Maryland'],['25','MA','Massachusetts'],['26','MI','Michigan'],['27','MN','Minnesota'],['28','MS','Mississippi'],['29','MO','Missouri'],['30','MT','Montana'],['31','NE','Nebraska'],['32','NV','Nevada'],['33','NH','New Hampshire'],['34','NJ','New Jersey'],['35','NM','New Mexico'],['36','NY','New York'],['37','NC','North Carolina'],['38','ND','North Dakota'],['39','OH','Ohio'],['40','OK','Oklahoma'],['41','OR','Oregon'],['42','PA','Pennsylvania'],['44','RI','Rhode Island'],['45','SC','South Carolina'],['46','SD','South Dakota'],['47','TN','Tennessee'],['48','TX','Texas'],['49','UT','Utah'],['50','VT','Vermont'],['51','VA','Virginia'],['53','WA','Washington'],['54','WV','West Virginia'],['55','WI','Wisconsin'],['56','WY','Wyoming']];
async function marketEntry({db,env,siteKey}) {
  if (!env.CENSUS_API_KEY) throw new Error('CENSUS_API_KEY secret is required because the U.S. Census Data API now requires a key for all queries.');
  const stateIndex = Number(await getState(db,siteKey,'state_index',0));
  const geoIndex = Number(await getState(db,siteKey,'geo_index',0));
  const [fips,abbr,stateName] = CENSUS_STATES[stateIndex%CENSUS_STATES.length];
  const requestedYear = Number(env.ACS_YEAR||'2024');
  const type = geoIndex % 2 === 0 ? 'county' : 'place';
  let table = null;
  let usedYear = requestedYear;
  let lastError = null;

  for (const year of [requestedYear, requestedYear-1]) {
    const url=new URL(`https://api.census.gov/data/${year}/acs/acs5/profile`);
    url.searchParams.set('get','NAME,DP05_0001E,DP03_0062E,DP02_0068PE,DP04_0089E');
    url.searchParams.set('for',`${type}:*`);
    url.searchParams.set('in',`state:${fips}`);
    if(env.CENSUS_API_KEY) url.searchParams.set('key',env.CENSUS_API_KEY);
    try {
      const data = await fetchJson(url,{retries:4,timeoutMs:45000,retryDelayMs:1600});
      if (Array.isArray(data) && data.length > 1) {
        table = data;
        usedYear = year;
        break;
      }
      lastError = new Error(`Census returned no ${type} rows for ${stateName}.`);
    } catch (error) {
      lastError = error;
      console.warn(`Census ${year} ${type} request failed for ${stateName}: ${error?.message || error}`);
      await sleep(1200);
    }
  }

  if (!table) throw lastError || new Error('Census API returned no data.');
  const headers=table[0]||[];
  const items=[];
  for(const row of table.slice(1)){
    const r=Object.fromEntries(headers.map((h,i)=>[h,row[i]]));
    const code=r[type];
    const name=String(r.NAME||'').split(',')[0].replace(/ city$/i,'').replace(/ town$/i,'').replace(/ village$/i,'');
    items.push(makeItem({
      sourceId:`${usedYear}:${type}:${fips}:${code}`,
      title:`${name}, ${abbr} market profile (${usedYear})`,
      summaryText:`Census demographic profile for ${name}, ${stateName}.`,
      category:`${type==='county'?'County':'City'} market profile`,
      sourceName:'U.S. Census Bureau ACS',
      sourceUrl:'https://www.census.gov/programs-surveys/acs/data/data-via-api.html',
      publishedAt:`${usedYear}-12-31`,
      raw:r,
      contentHtml:tableHtml(['Metric','Value'],[
        ['Geography',r.NAME],['Population',number(r.DP05_0001E)],['Median household income',money(r.DP03_0062E)],['Bachelor degree or higher',num(r.DP02_0068PE)===null?'Not reported':`${r.DP02_0068PE}%`],['Median home value',money(r.DP04_0089E)]
      ])
    }));
  }

  const nextGeo=(geoIndex+1)%2;
  await setState(db,siteKey,'geo_index',nextGeo);
  if(nextGeo===0) await setState(db,siteKey,'state_index',(stateIndex+1)%CENSUS_STATES.length);
  return items.filter(Boolean);
}

const EXCLUDED=['firearm','handgun','rifle','shotgun','ammunition','crossbow','switchblade','machete','sword','knife','cannabis','marijuana','vape','cigarette','liquor','beer','wine','adult novelty','sex toy'];
const names=(list)=>Array.isArray(list)?list.map((x)=>clean(x?.Name||x,200)).filter(Boolean):[];
async function recallRadar({db,now,siteKey}) { const cursor=await getState(db,siteKey,'month',null);let date=cursor?new Date(`${cursor}-01T00:00:00Z`):new Date(now);if(!cursor)date.setUTCMonth(date.getUTCMonth()-1);const year=date.getUTCFullYear(),month=date.getUTCMonth();const start=`${year}-${String(month+1).padStart(2,'0')}-01`;const end=new Date(Date.UTC(year,month+1,0)).toISOString().slice(0,10);const url=new URL('https://www.saferproducts.gov/RestWebServices/Recall');url.searchParams.set('format','json');url.searchParams.set('RecallDateStart',start);url.searchParams.set('RecallDateEnd',end);const rows=await fetchJson(url);const next=new Date(Date.UTC(year,month-1,1));const oldest=new Date(Date.UTC(1973,0,1));await setState(db,siteKey,'month',(next<oldest?new Date(now):next).toISOString().slice(0,7));return (Array.isArray(rows)?rows:[]).filter((r)=>!EXCLUDED.some((term)=>[r.Title,r.Description,...(r.Products||[]).map((p)=>`${p.Name||''} ${p.Description||''}`)].join(' ').toLowerCase().includes(term))).map((r)=>{const products=(r.Products||[]).map((p)=>clean([p.Name,p.Description,p.Model].filter(Boolean).join(' — '),800));const hazards=names(r.Hazards),remedies=names(r.Remedies),image=(r.Images||[]).find((x)=>/^https:\/\//i.test(x?.URL||''))?.URL;return makeItem({sourceId:`recall:${r.RecallID||r.RecallNumber}`,title:r.Title||'Consumer product recall',summaryText:r.Description||hazards.join(', ')||'Consumer product recall notice.',imageUrl:image,category:'Consumer product recall',sourceName:'CPSC Recall API',sourceUrl:'https://www.cpsc.gov/Recalls',itemUrl:r.URL,publishedAt:r.RecallDate,raw:r,contentHtml:`<h2>Products</h2>${listHtml(products)}<h2>Hazards</h2>${listHtml(hazards)}<h2>Remedies</h2>${listHtml(remedies)}${tableHtml(['Detail','Value'],[['Recall number',r.RecallNumber||'Not reported'],['Manufacturers',names(r.Manufacturers).join(', ')||'Not reported'],['Retailers',names(r.Retailers).join(', ')||'Not reported'],['Consumer contact',r.ConsumerContact||'Not reported']])}`});}).filter(Boolean); }

export const adapters={
 'anime-universe':animeUniverse, animeindex:animeIndex, 'book-atlas':bookAtlas, cryptopulse:cryptoPulse, 'food-atlas':foodAtlas, 'pet-breed-atlas':petBreedAtlas, symptomwiki:symptomWiki, weatheratlas:weatherAtlas,
 bankscope:bankScope, 'collegevalue-atlas':collegeValue, complaintsignal:complaintSignal, 'disasterhistory-atlas':disasterHistory, 'ecocompliance-atlas':ecoCompliance, filingmetrics:filingMetrics, 'marketentry-atlas':marketEntry, recallradar:recallRadar,
};
