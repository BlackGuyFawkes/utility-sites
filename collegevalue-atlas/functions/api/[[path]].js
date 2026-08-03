const API_BASE = 'https://api.data.gov/ed/collegescorecard/v1/schools.json';
const FIELDS = [
  'id','school.name','school.city','school.state','school.zip','school.school_url','school.ownership','school.accreditor','latest.student.size',
  'latest.admissions.admission_rate.overall','latest.cost.avg_net_price.overall','latest.cost.tuition.in_state','latest.cost.tuition.out_of_state',
  'latest.completion.rate_suppressed.overall','latest.earnings.10_yrs_after_entry.median',
  'latest.earnings.6_yrs_after_entry.median','latest.aid.median_debt.completers.overall'
];
const get = (record, key) => {
  if (Object.prototype.hasOwnProperty.call(record, key)) return record[key];
  return key.split('.').reduce((value, part) => value && value[part], record);
};
const first = (...values) => values.find((value) => value !== null && value !== undefined && value !== 'PrivacySuppressed');
const ownership = { 1:'Public',2:'Private nonprofit',3:'Private for-profit' };
const clamp = (value,min,max) => Math.min(max,Math.max(min,value));
const normalize = (record) => {
  const netPrice = Number(first(get(record,'latest.cost.avg_net_price.overall'),0)) || null;
  const graduationRate = Number(first(get(record,'latest.completion.rate_suppressed.overall'),0)) || null;
  const medianEarnings = Number(first(get(record,'latest.earnings.10_yrs_after_entry.median'),get(record,'latest.earnings.6_yrs_after_entry.median'),0)) || null;
  const medianDebt = Number(first(get(record,'latest.aid.median_debt.completers.overall'),0)) || null;
  const affordability = netPrice ? 100-clamp((netPrice-8000)/420,0,100) : 50;
  const completion = graduationRate ? clamp(graduationRate*100,0,100) : 50;
  const earnings = medianEarnings ? clamp((medianEarnings-30000)/700,0,100) : 50;
  const debt = medianDebt ? 100-clamp((medianDebt-8000)/240,0,100) : 50;
  return {
    id:get(record,'id'),name:get(record,'school.name'),city:get(record,'school.city'),state:get(record,'school.state'),zip:get(record,'school.zip'),
    ownership:ownership[get(record,'school.ownership')] || 'Not reported',schoolUrl:get(record,'school.school_url'),accreditor:get(record,'school.accreditor'),
    studentSize:first(get(record,'latest.student.size'),null),admissionRate:first(get(record,'latest.admissions.admission_rate.overall'),null),
    netPrice,tuitionInState:first(get(record,'latest.cost.tuition.in_state'),null),tuitionOutState:first(get(record,'latest.cost.tuition.out_of_state'),null),
    graduationRate,medianEarnings,medianDebt,valueScore:Math.round(affordability*.35+completion*.30+earnings*.25+debt*.10),
    dataYear:'Latest available',source:'live',majors:[],summary:null
  };
};
const response = (body,status=200,extra={}) => new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':status===200?'public, max-age=0, s-maxage=21600, stale-while-revalidate=86400':'no-store',...extra}});
async function fetchScorecard(url, request){
  const cache = caches.default;
  const cacheKey = new Request(new URL(request.url).origin + '/__scorecard_cache?' + new URL(url).searchParams.toString(), { method:'GET' });
  const cached = await cache.match(cacheKey);
  if (cached) return cached;
  const controller = new AbortController(); const timeout = setTimeout(()=>controller.abort(),9000);
  try{
    const upstream = await fetch(url,{headers:{Accept:'application/json','User-Agent':'CollegeValueAtlas/1.0'},signal:controller.signal});
    if(!upstream.ok){const text=await upstream.text();return response({error:upstream.status===429?'College Scorecard rate limit reached. Please retry later.':'College Scorecard request failed.',detail:text.slice(0,200)},upstream.status);}
    const data=await upstream.json(); const out=response(data); await cache.put(cacheKey,out.clone()); return out;
  }catch(error){return response({error:error.name==='AbortError'?'College Scorecard request timed out.':'College Scorecard is temporarily unavailable.'},504);}finally{clearTimeout(timeout)}
}
export async function onRequestGet(context){
  const path = Array.isArray(context.params.path) ? context.params.path : String(context.params.path || '').split('/').filter(Boolean);
  if(path[0]==='health') return response({ok:true,apiConfigured:Boolean(context.env.COLLEGE_SCORECARD_API_KEY)});
  const key=context.env.COLLEGE_SCORECARD_API_KEY;
  if(!key) return response({error:'COLLEGE_SCORECARD_API_KEY is not configured.',configured:false},503);
  if(path[0]==='colleges'){
    const incoming=new URL(context.request.url); const q=(incoming.searchParams.get('q')||'').trim(); const state=(incoming.searchParams.get('state')||'').trim().toUpperCase();
    const page=Math.max(0,Number(incoming.searchParams.get('page')||0)); const perPage=clamp(Number(incoming.searchParams.get('per_page')||12),1,25);
    const url=new URL(API_BASE); url.searchParams.set('api_key',key);url.searchParams.set('_fields',FIELDS.join(','));url.searchParams.set('_page',String(page));url.searchParams.set('_per_page',String(perPage));url.searchParams.set('_sort','latest.student.size:desc');url.searchParams.set('school.operating','1');
    if(q)url.searchParams.set('school.name',q); if(state)url.searchParams.set('school.state',state);
    const upstream=await fetchScorecard(url,context.request); if(!upstream.ok)return upstream; const data=await upstream.json(); return response({results:(data.results||[]).map(normalize),metadata:data.metadata,source:'live'});
  }
  if(path[0]==='college'&&path[1]){
    const url=new URL(API_BASE);url.searchParams.set('api_key',key);url.searchParams.set('id',path[1]);url.searchParams.set('_fields',FIELDS.join(','));url.searchParams.set('_per_page','1');
    const upstream=await fetchScorecard(url,context.request);if(!upstream.ok)return upstream;const data=await upstream.json();if(!data.results?.length)return response({error:'College not found.'},404);return response({result:normalize(data.results[0]),source:'live'});
  }
  return response({error:'API route not found.'},404);
}
export async function onRequest(context){if(context.request.method!=='GET')return response({error:'Method not allowed.'},405,{Allow:'GET'});return onRequestGet(context)}
