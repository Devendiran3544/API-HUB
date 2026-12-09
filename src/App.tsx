import { useEffect, useMemo, useState } from 'react'
import { Activity, ArrowDownToLine, ArrowUpRight, Bookmark, BookmarkCheck, Check, ChevronDown, CircleHelp, Code2, Compass, ExternalLink, Filter, Github, Heart, KeyRound, Layers3, LoaderCircle, RefreshCw, Search, ShieldCheck, Shuffle, Sparkles, Wifi, X } from 'lucide-react'

type ApiEntry = { id: string; name: string; description: string; auth: string; https: boolean; cors: string; category: string; link: string }
const SOURCE = 'https://raw.githubusercontent.com/public-apis/public-apis/master/README.md'
const FALLBACK: ApiEntry[] = [
  {id:'catfact',name:'Cat Facts',description:'Daily cat facts',auth:'None',https:true,cors:'yes',category:'Animals',link:'https://catfact.ninja/'},
  {id:'dogapi',name:'Dog API',description:'Random pictures of dogs',auth:'None',https:true,cors:'yes',category:'Animals',link:'https://dog.ceo/dog-api/'},
  {id:'open-meteo',name:'Open-Meteo',description:'Weather forecast API',auth:'None',https:true,cors:'yes',category:'Weather',link:'https://open-meteo.com/'},
  {id:'rest-countries',name:'REST Countries',description:'Get information about countries',auth:'None',https:true,cors:'yes',category:'Geocoding',link:'https://restcountries.com/'},
  {id:'jsonplaceholder',name:'JSONPlaceholder',description:'Fake REST API for testing',auth:'None',https:true,cors:'yes',category:'Development',link:'https://jsonplaceholder.typicode.com/'},
]
function clean(v:string){return v.trim().replace(/^\*\*(.*)\*\*$/,'$1').replace(/\`/g,'').replace(/\\\\/g,'\\')}
function parseCatalogue(md:string):ApiEntry[]{
 const lines=md.split(/\r?\n/); let category='Other'; const rows:ApiEntry[]=[]
 for(let i=0;i<lines.length;i++){
  const line=lines[i].trim()
  const heading=line.match(/^#{2,4}\s+(.+?)\s*#*$/)
  if(heading){category=clean(heading[1]);continue}
  if(!line.startsWith('|') || !line.endsWith('|')) continue
  const cells=line.slice(1,-1).split('|').map(clean)
  if(cells.length<5 || /^-+$/.test(cells[0].replace(/:/g,'')) || cells[0].toLowerCase()==='api') continue
  const first=cells[0].match(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/)
  if(!first) continue
  const auth=clean(cells[2]||'None').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1') || 'None'
  const https=(cells[3]||'').toLowerCase()==='yes'
  const cors=(cells[4]||'unknown').toLowerCase().replace(/[^a-z]/g,'') || 'unknown'
  rows.push({id:first[1].toLowerCase().replace(/[^a-z0-9]+/g,'-')+'-'+rows.length,name:clean(first[1]),description:clean(cells[1]||''),auth,https,cors,category,link:first[2]})
 }
 return rows
}
function App(){
 const [apis,setApis]=useState<ApiEntry[]>(FALLBACK)
 const [loading,setLoading]=useState(true)
 const [error,setError]=useState('')
 const [query,setQuery]=useState('')
 const [category,setCategory]=useState('All categories')
 const [auth,setAuth]=useState('Any auth')
 const [https,setHttps]=useState('Any')
 const [cors,setCors]=useState('Any')
 const [saved,setSaved]=useState<string[]>(()=>{try{return JSON.parse(localStorage.getItem('api-hub-saved')||'[]')}catch{return []}})
 const [onlySaved,setOnlySaved]=useState(false)
 const [random,setRandom]=useState<ApiEntry|null>(null)
 const [showFilters,setShowFilters]=useState(false)
 const [page,setPage]=useState(1)
 const PAGE_SIZE=30
 async function load(){
  setLoading(true);setError('')
  try{const response=await fetch(SOURCE,{cache:'no-store'});if(!response.ok)throw new Error('Upstream catalogue returned '+response.status);const data=parseCatalogue(await response.text());if(!data.length)throw new Error('Could not parse the upstream catalogue');setApis(data)}
  catch(e){setError(e instanceof Error?e.message:'Could not load catalogue');}
  finally{setLoading(false)}
 }
 useEffect(()=>{void load()},[])
 useEffect(()=>{localStorage.setItem('api-hub-saved',JSON.stringify(saved))},[saved])
 const categories=useMemo(()=>['All categories',...Array.from(new Set(apis.map(a=>a.category))).sort((a,b)=>a.localeCompare(b))],[apis])
 const filtered=useMemo(()=>apis.filter(a=>{
  const q=query.toLowerCase().trim()
  return (!q||[a.name,a.description,a.category,a.auth].join(' ').toLowerCase().includes(q))
   &&(category==='All categories'||a.category===category)
   &&(auth==='Any auth'||(auth==='No auth'?a.auth==='None':a.auth!=='None'))
   &&(https==='Any'||(https==='HTTPS'&&a.https)||(https==='HTTP only'&&!a.https))
   &&(cors==='Any'||a.cors===cors.toLowerCase())
   &&(!onlySaved||saved.includes(a.id))
 }),[apis,query,category,auth,https,cors,onlySaved,saved])
 useEffect(()=>setPage(1),[query,category,auth,https,cors,onlySaved])
 const totalPages=Math.max(1,Math.ceil(filtered.length/PAGE_SIZE))
 const visible=filtered.slice((page-1)*PAGE_SIZE,page*PAGE_SIZE)
 const toggleSaved=(id:string)=>setSaved(s=>s.includes(id)?s.filter(x=>x!==id):[...s,id])
 function exportData(format:'json'|'csv'){
  const content=format==='json'?JSON.stringify(filtered,null,2):['Name,Description,Category,Auth,HTTPS,CORS,Documentation',...filtered.map(a=>[a.name,a.description,a.category,a.auth,a.https?'Yes':'No',a.cors,a.link].map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(','))].join('\n')
  const blob=new Blob([content],{type:format==='json'?'application/json':'text/csv'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='api-hub-export.'+format;a.click();URL.revokeObjectURL(url)
 }
 const reset=()=>{setQuery('');setCategory('All categories');setAuth('Any auth');setHttps('Any');setCors('Any');setOnlySaved(false)}
 const authOptions=['Any auth','No auth','API key / OAuth']
 return <div className="app-shell">
  <header className="topbar"><a className="brand" href="#"><span className="brand-mark"><Layers3 size={20}/></span><span>API<span className="brand-accent">HUB</span><small>THE OPEN API DIRECTORY</small></span></a><nav><a href="#explore">Explore</a><a href="#about">About</a><a className="github-link" href="https://github.com/public-apis/public-apis" target="_blank" rel="noreferrer"><Github size={16}/> Source <ExternalLink size={12}/></a></nav></header>
  <main>
   <section className="hero"><div className="hero-copy"><div className="eyebrow"><span className="pulse-dot"/> OPEN DATA. ENDLESS POSSIBILITIES.</div><h1>Find the right API.<br/><span>Build something great.</span></h1><p className="hero-sub">A searchable directory of public APIs for your next idea, integration, or experiment.</p>
    <div className="search-wrap"><Search size={20}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search APIs, categories, or keywords..." aria-label="Search APIs"/>{query&&<button className="clear-search" onClick={()=>setQuery('')} aria-label="Clear search"><X size={16}/></button>}<kbd>↵</kbd></div>
    <div className="hero-actions"><button className="primary-btn" onClick={()=>document.getElementById('explore')?.scrollIntoView({behavior:'smooth'})}>Explore directory <ArrowUpRight size={16}/></button><button className="text-btn" onClick={()=>setRandom(apis[Math.floor(Math.random()*apis.length)]||null)}><Shuffle size={15}/> Surprise me</button></div>
   </div><div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="core-card"><div className="core-icon"><Code2 size={34}/></div><span>API ECOSYSTEM</span><strong>One hub.<br/>Infinite builds.</strong><div className="core-tags"><i>REST</i><i>JSON</i><i>OPEN</i></div></div><div className="float-chip chip-a"><Wifi size={15}/> HTTPS ready</div><div className="float-chip chip-b"><KeyRound size={15}/> Auth filters</div><div className="float-chip chip-c"><Sparkles size={15}/> Discover</div></div>
   </section>
   <section className="stats-row"><div className="stat"><span className="stat-icon"><Layers3 size={17}/></span><div><strong>{apis.length.toLocaleString()}</strong><small>APIs indexed</small></div></div><div className="stat"><span className="stat-icon"><Compass size={17}/></span><div><strong>{Math.max(0,categories.length-1)}</strong><small>Categories</small></div></div><div className="stat"><span className="stat-icon"><Bookmark size={17}/></span><div><strong>{saved.length}</strong><small>Saved APIs</small></div></div><div className="sync-status"><span className={loading?'status-loading':'status-live'}/>{loading?'Syncing catalogue':error?'Using cached sample data':'Live catalogue'} <button onClick={()=>void load()} title="Refresh catalogue"><RefreshCw size={13}/></button></div></section>
   <section id="explore" className="directory">
    <div className="section-heading"><div><div className="eyebrow muted">THE DIRECTORY</div><h2>Explore APIs</h2><p>Find an integration that fits your stack.</p></div><div className="export-actions"><button className="outline-btn" onClick={()=>exportData('json')}><ArrowDownToLine size={15}/> JSON</button><button className="outline-btn" onClick={()=>exportData('csv')}><ArrowDownToLine size={15}/> CSV</button></div></div>
    <div className="toolbar"><div className="result-count"><strong>{filtered.length.toLocaleString()}</strong> results <span>·</span> {onlySaved?'Your saved APIs':'Across the catalogue'}</div><div className="toolbar-actions"><button className={'filter-toggle '+(showFilters?'selected':'')} onClick={()=>setShowFilters(!showFilters)}><Filter size={15}/> Filters <ChevronDown size={14}/></button><button className={'saved-toggle '+(onlySaved?'selected':'')} onClick={()=>setOnlySaved(!onlySaved)}><Heart size={15}/> Saved ({saved.length})</button></div></div>
    {showFilters&&<div className="filters-panel"><label>Category<select value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(c=><option key={c}>{c}</option>)}</select></label><label>Authentication<select value={auth} onChange={e=>setAuth(e.target.value)}>{authOptions.map(c=><option key={c}>{c}</option>)}</select></label><label>Protocol<select value={https} onChange={e=>setHttps(e.target.value)}>{['Any','HTTPS','HTTP only'].map(c=><option key={c}>{c}</option>)}</select></label><label>CORS<select value={cors} onChange={e=>setCors(e.target.value)}>{['Any','Yes','No','Unknown'].map(c=><option key={c}>{c}</option>)}</select></label><button className="reset-btn" onClick={reset}>Reset all</button></div>}
    {error&&<div className="notice"><CircleHelp size={16}/><span>Could not refresh the live source. Showing available entries; check your connection and retry.</span><button onClick={()=>void load()}>Retry</button></div>}
    {loading&&<div className="loading-line"><LoaderCircle className="spin" size={17}/> Loading public API catalogue…</div>}
    {visible.length? <div className="api-grid">{visible.map(api=><article className="api-card" key={api.id}><div className="card-top"><span className="category-tag">{api.category}</span><button className={'save-btn '+(saved.includes(api.id)?'is-saved':'')} onClick={()=>toggleSaved(api.id)} aria-label={saved.includes(api.id)?'Remove saved API':'Save API'}>{saved.includes(api.id)?<BookmarkCheck size={17}/>:<Bookmark size={17}/>}</button></div><h3>{api.name}</h3><p className="api-description">{api.description||'No description provided.'}</p><div className="api-meta"><span className={api.auth==='None'?'meta-good':'meta-neutral'}>{api.auth==='None'?<ShieldCheck size={13}/>:<KeyRound size={13}/>} {api.auth==='None'?'No auth':api.auth}</span><span className={api.https?'meta-good':'meta-warn'}><Wifi size={13}/> {api.https?'HTTPS':'HTTP'}</span><span className="meta-neutral">CORS: {api.cors}</span></div><a className="docs-link" href={api.link} target="_blank" rel="noreferrer">View documentation <ArrowUpRight size={15}/></a></article>)}</div>:<div className="empty-state"><Search size={27}/><h3>No APIs found</h3><p>Try another keyword or clear some filters.</p><button className="outline-btn" onClick={reset}>Clear filters</button></div>}
    {filtered.length>PAGE_SIZE&&<div className="pagination"><button disabled={page===1} onClick={()=>setPage(p=>p-1)}>Previous</button><span>Page {page} of {totalPages}</span><button disabled={page===totalPages} onClick={()=>setPage(p=>p+1)}>Next</button></div>}
   </section>
   <section id="about" className="bottom-banner"><div className="banner-icon"><Activity size={22}/></div><div><h3>Built for curious minds.</h3><p>Explore open data, prototype faster, and turn your next idea into reality.</p></div><a href="https://github.com/public-apis/public-apis" target="_blank" rel="noreferrer">Explore the source <ArrowUpRight size={15}/></a></section>
  </main><footer><span>© {new Date().getFullYear()} API HUB</span><span>Community-powered catalogue · Open source</span><a href="https://github.com/Devendiran3544/API-HUB" target="_blank" rel="noreferrer"><Github size={14}/> GitHub</a></footer>
  {random&&<div className="modal-backdrop" onClick={()=>setRandom(null)}><div className="random-modal" onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={()=>setRandom(null)}><X size={18}/></button><div className="eyebrow muted">YOUR RANDOM DISCOVERY</div><span className="category-tag">{random.category}</span><h2>{random.name}</h2><p>{random.description}</p><a className="primary-btn" href={random.link} target="_blank" rel="noreferrer">Explore API <ArrowUpRight size={16}/></a><button className="text-btn" onClick={()=>setRandom(apis[Math.floor(Math.random()*apis.length)]||null)}><Shuffle size={15}/> Try another</button></div></div>}
 </div>
}
export default App
