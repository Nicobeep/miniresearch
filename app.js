import {api} from './api.js'
import {authorLine, citation, exportPapers} from './exports.js'
const $=id=>document.getElementById(id),qa=s=>[...document.querySelectorAll(s)]
const paths={
grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
list:'M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5',
layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
chart:'M4 20v-7M11 20V4M18 20V9M2 20h20',
pulse:'M2 12h5l3-9 5 18 3-9h4',
book:'M2 5Q7 3 12 6q5-3 10-1v14q-5-2-10 1-5-3-10-1ZM12 6v14',
file:'M5 2h10l4 4v16H5ZM14 2v5h5M9 12h6M9 16h4',
split:'M5 3v5q0 4 7 4t7 4v5M5 21v-5q0-4 7-4t7-4V3M2 6l3-3 3 3M16 6l3-3 3 3',

pencil:'M11 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-6M17.5 3.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4Z',
undo:'M9 5 3 11l6 6M4 11h10a6 6 0 0 1 6 6v2',
copy:'M9 8h10q2 0 2 2v9q0 2-2 2H9q-2 0-2-2v-9q0-2 2-2ZM3 15V5q0-2 2-2h10',
plane:'M3 3l18 9-18 9 3-9-3-9ZM6 12h15',
shield:'M12 2 4 5v6q0 6 8 11 8-5 8-11V5Z M9 12l2 2 4-4',

search:'M20.5 20.5 16 16 M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0',
bookmark:'M6 3h12a1 1 0 0 1 1 1v17l-7-5-7 5V4a1 1 0 0 1 1-1Z',
history:'M3 4v6h6 M3 10a9 9 0 1 1 1.7 8 M12 7v5l3 2',
moon:'M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z',
sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4',
info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5M12 7.5v.2',
help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 2.8q-1 .6-1 2M12 17v.1',
x:'M6 6l12 12M6 18 18 6',
spark:'M10 3Q10.8 11 18 12 11 13 10 21 9 13 2 12 9 11 10 3ZM19 2v6M16 5h6M19 16v4M17 18h4',
check:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M8 12l3 3 5-6',
save:'M4 3h13l4 4v13a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM8 3v6h8V3M8 21v-8h8v8',
sliders:'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
down:'M6 9l6 6 6-6',
download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
detail:'M3 4h18M3 8h12M3 15h18M3 19h12',
compact:'M3 5h18M3 10h18M3 15h18M3 20h18',
cite:'M3 6h7v7c0 4-2 5-6 6v-2c2-1 3-2 3-4H3ZM14 6h7v7c0 4-2 5-6 6v-2c2-1 3-2 3-4h-4Z'
}
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
qa('[data-i]').forEach(el=>el.outerHTML=icon(el.dataset.i))
function wave(){
const c=$('art'),w=c.offsetWidth,h=c.offsetHeight
if(!w)return
const scale=Math.min(2,devicePixelRatio||1)
c.width=w*scale;c.height=h*scale
const ctx=c.getContext('2d');ctx.scale(scale,scale)
const ink='159,128,255'
const g=ctx.createLinearGradient(w*.31,0,w,0)
;[0,.035,.29,.6,.28].forEach((a,i)=>g.addColorStop([0,.21,.54,.82,1][i],'rgba('+ink+','+a+')'))
ctx.strokeStyle=g;ctx.fillStyle=g
const width=Math.min(1080,w*.74)
for(let i=0;i<72;i++){
 const v=i/71
 ctx.beginPath()
 for(let j=0;j<=360;j++){
 const t=j/360,x=w-width+width*t
 const y=h*(.47+.41*v+.19*Math.sin(9*t-4*v+.25)-(.44+.13*v)*Math.exp(-(((t-.76-.14*v)/.172)**2))+.06*Math.cos(t*15+v*4))
 if(i%7===0&&j%3===0)ctx.fillRect(x,y,1.45,1.45)
 if(!j)ctx.moveTo(x,y);else ctx.lineTo(x,y)
 }
 ctx.lineWidth=.77;ctx.stroke()
}
}
new ResizeObserver(wave).observe($('hero'))
const types=['Systematic review','Meta-analysis','Clinical trial','Review','Case report','Randomized trial']

const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')

function notify(t){clearTimeout(timer);$('toast').textContent=t;$('toast').hidden=false;timer=setTimeout(()=>$('toast').hidden=true,2600)}
function modal(title,html){$('dialogtitle').textContent=title;$('body').innerHTML=html;$('dialog').showModal()}
const closeModal=()=>$('dialog').close()
$('dismiss').onclick=closeModal
$('dialog').onclick=e=>{if(e.target!==$('dialog'))return;const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeModal()}

function fitQuery(){
 const el=$('query');$('clear').hidden=!el.value
 if(!el.offsetWidth)return
 el.style.height='auto'
 el.style.height=el.scrollHeight+'px'
}
$('query').oninput=fitQuery
$('query').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('search').requestSubmit()}}
let lastWidth=0
new ResizeObserver(()=>{const width=$('query').offsetWidth;if(width!==lastWidth){lastWidth=width;fitQuery()}}).observe($('query'))

const narrow=matchMedia("(max-width:1039px)")
function panelMode(){
 const modalChat=narrow.matches&&!$('chatPanel').hidden
 $('app').inert=modalChat;$('chatBack').hidden=!modalChat
 $('chatPanel').setAttribute('role',modalChat?'dialog':'complementary')
 $('chatPanel').setAttribute('aria-modal',String(modalChat))
}
function showChat(on,focus=true){
 $('chatPanel').hidden=!on;document.body.classList.toggle('chatting',on)
 $('assist').setAttribute('aria-expanded',String(on));panelMode()
 if(on){
   bottom()
   if(focus) $(narrow.matches || $('message').disabled ? 'hideChat' : 'message').focus({preventScroll:true})
 }
 else if(focus&&!$('hero').hidden)$('assist').focus({preventScroll:true})
}
narrow.addEventListener('change',panelMode)
$('assist').onclick=()=>showChat($('chatPanel').hidden)
$('hideChat').onclick=$('chatBack').onclick=()=>showChat(false)


function say(m,user=false){
 const div=document.createElement('div')
 div.className=user?'bubble':'reply'
 div.setAttribute('aria-label',user?'You':'Query assistant')
 if(!user)div.innerHTML=icon('spark')
 const p=document.createElement('p');p.textContent=m;div.appendChild(p);$('messages').appendChild(div)
}
function bottom(){requestAnimationFrame(()=>{$('dialogue').scrollTop=$('dialogue').scrollHeight})}

// Persist only explicitly saved searches and papers. Recent searches expire with the tab.
let timer, section = 'search', rows = [], activeRequest, lastSearch, total = 0, offset = 0
let articles = [], warning = '', failed = '', sort = 0, lastCheck = 0
const picks = new Set()
const blank = () => ({from:'', to:'', types:[], max:20})
let filters = blank(), listFilters = blank(), listSort = 0
const filterSet = () => section === 'list' ? listFilters : filters
const currentSort = () => section === 'list' ? listSort : sort
const number = n => Number(n).toLocaleString()
const labelCount = n => number(n) + (n === 1 ? ' paper' : ' papers')
const buttons = {sort:document.querySelector('.sort select')}

function read(key, fallback, session = false) {
  try {
    return JSON.parse((session ? sessionStorage : localStorage).getItem('mr.' + key)) ?? fallback
  } catch { return fallback }
}
function write(key, value, session = false) {
  try {
    (session ? sessionStorage : localStorage).setItem('mr.' + key, JSON.stringify(value))
  } catch {
    notify('Browser storage unavailable or full. This change is only in memory.')
  }
}
const saved = new Map(read('papers', []).filter(a => /^\d+$/.test(a.pmid)).map(a => [a.pmid, a]))
let bookmarks = read('saved', []), logs = read('recent', [], true)
function remember(item, save = false) {
  const list = save ? bookmarks : logs
  const key = s => JSON.stringify([s.term, s.from, s.to, s.types, s.max, s.sort])
  const unique = list.filter(entry => key(entry) !== key(item))
  if (save) {
    bookmarks = [item, ...unique]
    write('saved', bookmarks)
  } else {
    logs = [item, ...unique].slice(0, 30)
    write('recent', logs, true)
  }
}
function setTheme(dark) {
  document.documentElement.classList.toggle('dark', dark)
  $('theme').innerHTML = icon(dark ? 'sun' : 'moon')
}
setTheme(read('theme', matchMedia('(prefers-color-scheme:dark)').matches))
$('theme').onclick = () => {
  const dark = !document.documentElement.classList.contains('dark')
  setTheme(dark)
  write('theme', dark)
}
$('help').onclick = () => modal('Help and privacy',
  '<p>Queries and filters go to NCBI. Query Assistant sends messages and recent chat context to your configured AI provider. Suggested searches are checked with PubMed.</p>' +
  '<p>Do not enter patient data, identifiers or confidential study details. Review search terms and verify citations before use.</p>' +
  '<p>Saved papers and saved searches stay in this browser. Recent searches last for this tab. Chat messages stay in memory until you reset or reload.</p>' +
  '<p>Select and export act on loaded papers. Oldest loaded sorts the papers already retrieved.</p>' +
  '<small>MiniResearch uses NCBI E-utilities and is independent of NCBI and NLM.</small>')
$('guide').onclick = () => modal('Search tips',
  '<p>Group synonyms with OR and combine concepts with AND. Use quotation marks around phrases.</p>' +
  '<pre class="note">("fibula free flap"[tiab] OR "fibular flap"[tiab]) AND mandible[tiab]</pre>' +
  '<p>Choose Filters to narrow by article type or year. Use Check query to see the count, MeSH matches and warnings before running a search.</p>' +
  '<a href="https://pubmed.ncbi.nlm.nih.gov/help/" target="_blank" rel="noopener noreferrer">PubMed search guide</a>')
const typePatterns = [/^systematic review$/i,/^meta-analysis$/i,/^clinical trial$/i,/^review$/i,/^case reports?$/i,/^randomized controlled trial$/i]
const hasType = (a,i) => a.types.some(t => typePatterns[i].test(t))
const matchesList = (a,f) => (!f.from || +a.year >= +f.from) && (!f.to || (+a.year > 0 && +a.year <= +f.to)) &&
  (!f.types.length || f.types.some(i => hasType(a,i)))
const filterSummary = f => [f.from || f.to ? (f.from || 'Any') + '–' + (f.to || 'present') : 'All years',
  f.types.map(i => types[i]).join(', ') || 'All article types'].join(' · ')
function params(term, f) {
  return {q:term, from:f.from, to:f.to, types:f.types.map(i=>types[i]).join(',')}
}
const snapshot = term => ({term, ...filters, sort})
function sync() {
  const selected = picks.size
  $('all').checked = selected > 0 && selected === rows.length
  $('all').indeterminate = selected > 0 && rows.length !== selected
  $('all').disabled = !rows.length
  $('seltext').textContent = selected ? number(selected) + ' selected' : 'Select all'
  $('add').hidden = !selected
  $('add').textContent = section === 'list' ? 'Remove' : 'Save to list'
  $('export').disabled = !rows.length
  $('export').querySelector('span').textContent = selected ? 'Export (' + selected + ')' : 'Export'
  $('count').textContent = saved.size
}
function paperCard(a) {
  const index = [0,1,5,2,4,3].find(i => hasType(a,i))
  const label = types[index] || a.types.find(t => !/^Research Support/i.test(t)) || 'Article'
  const typeIcon = ['layers','chart','pulse','book','file','split'][index] || 'file'
  const marked = saved.has(a.pmid)
  const url = 'https://pubmed.ncbi.nlm.nih.gov/' + a.pmid + '/'
  const doi = a.doi ? ' · <a target="_blank" rel="noopener noreferrer" href="https://doi.org/' +
      esc(a.doi.split('/').map(encodeURIComponent).join('/')) + '" title="' + esc(a.doi) + '">DOI</a>' : ''
  return '<article data-id="'+ a.pmid +'"><div class="meta"><span class="tag t'+ (index ?? 6) +'">'+icon(typeIcon)+esc(label)+'</span>'+
    '<button data-act="mark" title="Toggle reading list" aria-label="Bookmark '+esc(a.title)+'" aria-pressed="'+marked+'" class="icon '+(marked?'saved':'')+'">'+icon('bookmark')+'</button></div>'+
    '<button class="paper" data-act="read" aria-expanded="false">'+esc(a.title || 'Untitled article')+'</button>'+
    '<p class="by">'+esc(authorLine(a.authors))+'</p>'+
    '<p class="source">'+esc([a.journal,a.year].filter(Boolean).join(' · '))+
    ' · <a target="_blank" rel="noopener noreferrer" href="'+url+'">PMID '+a.pmid+'</a>'+doi+'</p>'+
    '<p hidden class="abstract"></p>'+
    '<div class="rowlinks"><button data-act="read" aria-expanded="false">Abstract '+icon('down')+'</button>'+
    '<button data-act="cite">'+icon('cite')+' Cite</button>'+
    '<label><input type="checkbox" aria-label="Select '+esc(a.title)+'" '+(picks.has(a.pmid)?'checked':'')+'><span>Select</span></label></div></article>'
}
function render(appendFrom = 0) {
  const list = section === 'list'
  const f = filterSet()
  const count = f.types.length + Number(!!(f.from || f.to))
  $('flabel').textContent = count ? 'Filters (' + count + ')' : 'Filters'
  $('showfilters').classList.toggle('active', !!count)
  buttons.sort.selectedIndex = currentSort()
  buttons.sort.options[0].text = list ? 'Recently saved' : 'Best match'
  rows = list ? [...saved.values()].reverse().filter(a=>matchesList(a,f)) : articles.slice()
  if (currentSort() === 2 || list && listSort === 1) {
    const sign = currentSort() === 2 ? 1 : -1
    rows.sort((a,b) => sign * (+a.year - +b.year))
  }
  const busy = !!activeRequest && !list
  $('heading').textContent = list ? 'Reading list (' + rows.length + ')' :
    !lastSearch ? busy ? 'Searching…' : 'Start a search' :
    rows.length < total ? number(rows.length) + ' of ' + labelCount(total) : labelCount(rows.length)
  const limited = offset >= 10000 && total > offset
  const info = busy ? 'Searching PubMed…' : failed || [warning, limited ? 'Narrow your search to see more results.' : ''].filter(Boolean).join(' ')
  $('status').hidden = list || !info
  $('status').classList.toggle('error', !!failed && !busy)
  $('status').textContent = info
  $('results').setAttribute('aria-busy', String(busy))
  $('more').hidden = list || offset >= Math.min(total,10000) || !lastSearch
  $('more').disabled = busy
  $('more').textContent = busy ? 'Loading…' : 'Show ' + Math.min(f.max, total-offset, 10000-offset) + ' more'
  if (appendFrom && sort !== 2) {
    $('results').insertAdjacentHTML('beforeend',rows.slice(appendFrom).map(paperCard).join(''))
  } else if (rows.length) {
    $('results').innerHTML = rows.map(paperCard).join('')
  } else if (list) {
    $('results').innerHTML = '<div class="empty">'+(saved.size?'No saved papers match these filters.':'Bookmark papers to keep them here.')+'</div>'
  } else if (!lastSearch && !busy) {
    $('results').innerHTML = '<div class="start"><p>Try a topic or build a search with Query Assistant.</p>'+
      ['Mandibular reconstruction','Dental implants','Virtual surgical planning'].map(t=>'<button class="outline" data-topic="'+t+'">'+icon('search')+t+'</button>').join('')+'</div>'
  } else {
    $('results').innerHTML = busy ? '' : '<div class="empty">No results. Try broader terms or fewer filters.</div>'
  }
  sync()
}
function storePapers(changes, remove) {
  for (const a of changes) remove ? saved.delete(a.pmid) : saved.set(a.pmid,a)
  notify(remove ? 'Removed from reading list' : 'Saved to reading list')
  write('papers',[...saved.values()])
  sync()
}
$('results').onchange = e => {
  const id = e.target.closest('article').dataset.id
  e.target.checked ? picks.add(id) : picks.delete(id)
  sync()
}
$('results').onclick = e => {
  const b = e.target.closest('button')
  if (!b) return
  if (b.dataset.topic) return search(b.dataset.topic)
  const el = b.closest('article'), a = rows.find(a=>a.pmid === el.dataset.id)
  if (b.dataset.act === 'read') {
    const p = el.querySelector('.abstract')
    if (p.hidden) p.textContent = a.abstract.map(s=>(s.label?s.label+' · ':'')+s.text).join('\n\n') || 'No abstract available. Open the PMID link for details.'
    p.hidden = !p.hidden
    el.querySelectorAll('[data-act=read]').forEach(n => {
      n.classList.toggle('open', !p.hidden)
      n.setAttribute('aria-expanded', String(!p.hidden))
    })
  } else if (b.dataset.act === 'mark') {
    storePapers([a], saved.has(a.pmid))
    b.classList.toggle('saved',saved.has(a.pmid))
    b.setAttribute('aria-pressed',String(saved.has(a.pmid)))
    if (section === 'list') {picks.delete(a.pmid); render()}
  } else cite([a])
}
$('all').onchange = e => {
  picks.clear()
  if (e.target.checked) rows.forEach(a=>picks.add(a.pmid))
  qa('article input[type=checkbox]').forEach(n=>n.checked=e.target.checked)
  sync()
}
$('add').onclick = () => {
  storePapers(rows.filter(a=>picks.has(a.pmid)), section === 'list')
  picks.clear()
  render()
}
for (const id of ['detailed','compact']) $(id).onclick = () => {
  for(const v of ['detailed','compact']) {
    $(v).classList.toggle('active',v===id)
    $(v).setAttribute('aria-pressed',String(v===id))
  }
  $('results').classList.toggle('compact',id==='compact')
}

// Keep pending filters separate so closing the drawer cancels edits.
const yearOptions = Array.from({length:201}, (_,i)=>'<option>'+(1900+i)+'</option>').join('')
for (const id of ['from','to']) $(id).innerHTML = '<option value="">Any</option>'+yearOptions
$('types').innerHTML = types.map((t,i)=>'<label class="filter"><input type="checkbox" value="'+i+'">'+t+'<small id="n'+i+'"></small></label>').join('')
function readDrawer() {
  return {from:$('from').value, to:$('to').value, max:+$('max').value,
    types:qa('#types input:checked').map(n=>+n.value)}
}
function updateChart() {
  const f = readDrawer()
  const data = section === 'list' ? [...saved.values()] : articles
  const years = data.map(a=>+a.year).filter(y=>y>=1900&&y<=2100)
  const now = new Date().getFullYear()
  const lo = Math.max(1900, Math.min(now-11, ...years, +(f.from||2100), +(f.to||2100)))
  const hi = Math.min(2100, Math.max(now, ...years, +f.to, +f.from))
  const min = +(f.from || lo), max = +(f.to || hi)
  for (const [id,v] of [['low',min],['high',max]]) {
    $(id).min=lo; $(id).max=hi; $(id).value=v
  }
  $('low').style.zIndex = min === hi ? 2 : 0
  $('track').style.left = 100*(min-lo)/(hi-lo)+'%'
  $('track').style.right = 100*(hi-max)/(hi-lo)+'%'
  const width = Math.ceil((hi-lo+1)/20)
  const bars = Array.from({length:Math.ceil((hi-lo+1)/width)},(_,i)=>({from:lo+i*width,to:Math.min(hi,lo+i*width+width-1),n:0}))
  for(const year of years) bars[Math.floor((year-lo)/width)].n++
  const peak = Math.max(1,...bars.map(b=>b.n))
  $('bars').innerHTML = bars.map(b => {
    const title = b.from+(b.to===b.from?'':'–'+b.to)+' · '+labelCount(b.n)
    return '<button title="'+title+'" aria-label="'+title+'" class="bar '+(b.to<min||b.from>max?'off':'')+'" data-from="'+b.from+'" data-to="'+b.to+'" style="height:'+b.n*100/peak+'%"></button>'
  }).join('')
  types.forEach((_,i)=>$('n'+i).textContent = data.length ? data.filter(a=>hasType(a,i)).length : '')
  $('distribution').textContent = data.length ? 'Counts cover '+labelCount(data.length)+' loaded.' : 'Leave both years open for all dates.'
  $('apply').disabled = min > max
  $('apply').textContent = min > max ? 'Check year range' : 'Apply filters'
}
function setDrawer(f) {
  $('from').value=f.from; $('to').value=f.to; $('max').value=f.max
  qa('#types input').forEach(n=>n.checked=f.types.includes(+n.value))
  updateChart()
}
function drawer(on) {
  if (on) {
    $('per').closest('.group').hidden=section==='list'
    setDrawer(filterSet())
  }
  $('showfilters').setAttribute('aria-expanded',String(on))
  for(const node of qa('header,#hero,#content,#chatPanel')) node.inert=on
  $('filters').classList.toggle('opened',on)
  $('shade').hidden=!on
  document.body.style.overflow=on?'hidden':''
  $(on?'closefilters':'showfilters').focus({preventScroll:true})
}
$('showfilters').onclick=()=>drawer(true)
$('shade').onclick=$('closefilters').onclick=()=>drawer(false)
$('reset').onclick=()=>setDrawer(blank())
$('from').onchange=$('to').onchange=updateChart
$('bars').onclick=e=>{
  if(!e.target.dataset.from)return
  $('from').value=e.target.dataset.from; $('to').value=e.target.dataset.to
  updateChart()
}
$('low').oninput=()=>{
  $('from').value=$('low').value
  if(+$('low').value>+$('high').value)$('to').value=$('low').value
  updateChart()
}
$('high').oninput=()=>{
  $('to').value=$('high').value
  if(+$('low').value>+$('high').value)$('from').value=$('high').value
  updateChart()
}
$('apply').onclick=()=>{
  const f=readDrawer()
  drawer(false)
  if(section==='list'){listFilters=f; picks.clear(); render(); return}
  filters=f
  if($('query').value.trim()) search($('query').value)
  else {clearSearch();checkDraft()}
}
document.addEventListener('keydown', e=>{
  if(e.key!=='Escape'||$('dialog').open)return
  if(!$('shade').hidden)drawer(false)
  else if(!$('chatPanel').hidden)showChat(false)
})
buttons.sort.onchange=()=>{
  if(section==='list'){listSort=buttons.sort.selectedIndex; render();return}
  const next=buttons.sort.selectedIndex
  if(next===2 && !activeRequest){sort=next;render();return}
  sort=next
  if($('query').value.trim())search($('query').value)
  else clearSearch()
}
function tab(t) {
  section=t
  picks.clear()
  qa('.tabset button').forEach(b=>b.setAttribute('aria-current',String(b.dataset.tab===t)))
  $('hero').hidden=t!=='search'
  $('workspace').hidden=t==='history'
  $('history').hidden=t!=='history'
  if(t==='history')showHistory()
  else {render(); fitQuery()}
  window.scrollTo(0,0)
}
qa('[data-tab]').forEach(b=>b.onclick=()=>tab(b.dataset.tab))
function clearSearch() {
  activeRequest?.abort()
  activeRequest=null; articles=[]; total=offset=0; lastSearch=null; warning=failed=''
  picks.clear(); render()
}
$('clear').onclick=()=>{$('query').value='';fitQuery();clearSearch();$('query').focus()}
$('search').onsubmit=e=>{e.preventDefault();search($('query').value)}
$('more').onclick=()=>search(lastSearch.term,true)
async function search(raw, more=false) {
  const term=raw.trim()
  if(!term||term.length>1000){notify('Enter a query of 1 to 1,000 characters.');return}
  if(more && (!lastSearch || activeRequest))return
  const s=more ? lastSearch : snapshot(term)
  if(!more) {
    clearSearch()
    $('query').value=term
    if(section!=='search')tab('search')
    fitQuery();checkDraft()
  }
  const request=new AbortController()
  activeRequest=request
  failed=''
  render(more ? articles.length : 0)
  const start=more?offset:0
  const appended=articles.length
  try {
    const result=await api('search',{...params(s.term,s),max:s.max,offset:start,sort:s.sort===1?'pub_date':'relevance'},request.signal)
    if(request.signal.aborted)return
    const seen=new Set(articles.map(a=>a.pmid))
    for(const a of result.articles) {
      if(/^\d+$/.test(a.pmid)&&!seen.has(a.pmid)){articles.push(a);seen.add(a.pmid)}
    }
    offset=result.next
    total=result.total
    lastSearch=s
    if(result.missing)warning='Some records could not be loaded. Verify your list against PubMed.'
    if(!more)remember(s)
  } catch(err) {
    if(!request.signal.aborted) failed=err.message
  } finally {
    if(request===activeRequest) {
      activeRequest=null
      if(section==='search')render(appended)
    }
  }
}
function showHistory() {
  const group=(entries,key)=>entries.length?entries.map((s,i)=>
    '<div class="historyitem"><button data-key="'+key+'" data-index="'+i+'">'+esc(s.term)+'<small>'+esc(filterSummary(s))+'</small></button>'+
    '<button class="icon" aria-label="Remove search" data-remove="'+key+'" data-index="'+i+'">'+icon('x')+'</button></div>').join(''):'<p class="empty">No searches here yet.</p>'
  $('history').innerHTML='<h2>Saved searches</h2>'+group(bookmarks,'saved')+
    '<h2 style="margin-top:32px">Recent searches</h2>'+group(logs,'recent')
}
$('history').onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  const key=b.dataset.key||b.dataset.remove
  const entries=key==='saved'?bookmarks:logs
  if(b.dataset.key) {
    const {term,sort:order,...f}=entries[b.dataset.index]
    filters=f;sort=order;search(term)
  } else {
    entries.splice(+b.dataset.index,1)
    write(key,entries,key==='recent')
    showHistory()
  }
}
$('save').onclick=()=>{
  const term=$('query').value.trim()
  if(!term)return notify('Enter a query first.')
  notify('Saved with filters in History')
  remember(snapshot(term),true)
}
function cite(items){
  modal('Citations','<textarea readonly rows="7" id="citations" aria-label="Citations"></textarea><button id="copy" class="primary">Copy citations</button>')
  $('citations').value=items.map((a,i)=>(i+1)+'. '+citation(a)).join('\n\n')
  $('copy').onclick=async()=>{
    try{await navigator.clipboard.writeText($('citations').value);closeModal();notify('Citations copied')}
    catch{$('citations').select();$('copy').textContent='Use Ctrl+C or ⌘C to copy'}
  }
}
$('export').onclick=()=>{
  const items=rows.filter(a=>!picks.size||picks.has(a.pmid))
  if(!items.length)return
  modal('Export '+labelCount(items.length),'<p>'+(picks.size?'Selected papers':'All loaded papers')+'</p><button class="choice" id="copylist">'+icon('cite')+'Copy citations</button>'+
    ['RIS · Zotero, EndNote, Mendeley','CSV · Spreadsheet','PDF · Reading list'].map(t=>'<button class="choice" data-format="'+t.slice(0,3).toLowerCase()+'">'+icon('download')+t+'</button>').join('')+
    '<p class="hint">For names or abstracts in non-Latin scripts, use RIS or CSV to preserve all characters.</p>')
  $('copylist').onclick=()=>cite(items)
  qa('[data-format]').forEach(b=>b.onclick=()=>{exportPapers(b.dataset.format,items);closeModal()})
}

// Query validation is shared by the search form and the assistant.
function validationHTML(d) {
  const list = d.mesh.map(m=>'<li class="'+(m.found?'':'bad')+'">'+
    (m.found?'MeSH match · ':'Check MeSH heading · ')+esc(m.name)+'</li>')
  for(const note of d.notes)list.push('<li class="bad">'+esc(note)+'</li>')
  return (list.length?'<ul>'+list.join('')+'</ul>':'')+
    (d.translation?'<details><summary>PubMed interpretation</summary><pre>'+esc(d.translation)+'</pre></details>':'')
}
$('check').onclick=async()=>{
  const q=$('query').value.trim()
  if(!q)return notify('Enter a query first.')
  const f=filters
  modal('Check query','<p>'+esc(filterSummary(f))+'</p><div id="report">Checking PubMed…</div>')
  const report=$('report')
  const check=new AbortController()
  $('dialog').addEventListener('close',()=>check.abort(),{once:true})
  try{
    const d=await api('check',params(q,f),check.signal)
    report.innerHTML='<p>'+(d.hadError?'Check the query syntax.':labelCount(d.count)+' matched.')+'</p>'+
      '<div class="note">'+esc(q)+'</div>'+validationHTML(d)
  }catch(err){report.textContent=err.message}
}
let config, history=[], drafts=[], generation=0, sending=false, draftToken='', validation
const draft=()=>drafts.at(-1)
function enableSend(){
  $('send').disabled=sending||!config?.aiEnabled||!$('message').value.trim()
  $('message').disabled=!config?.aiEnabled
  $('undoChat').disabled=sending||drafts.length<2
}
function resizeMessage(){
  const el=$('message')
  el.style.height='auto'
  el.style.height=Math.min(el.scrollHeight,125)+'px'
  enableSend()
}
function suggestions(){
  const box=$('suggest')
  box.replaceChildren()
  if(!config?.aiEnabled||sending)return
  const choices=draft()?['Broaden it','Systematic reviews','Explain query']:['Build a search','Refine current query']
  for(const text of choices){
    const b=document.createElement('button')
    b.textContent=text
    b.onclick=()=>{
      if(draft())return sendMessage(text==='Systematic reviews'?'Limit this search to systematic reviews.':text)
      const q=$('query').value.trim()
      if(text==='Refine current query'&&!q)return notify('Enter your search first.')
      $('message').value=text==='Build a search'?'Find studies about ':'Refine this PubMed query for me.\n'+q
      resizeMessage()
      $('message').focus()
    }
    box.appendChild(b)
  }
}
async function checkDraft(){
  const term=draft()?.query
  if(!term)return
  const args=params(term,filters)
  const token=JSON.stringify(args)
  if(token===draftToken)return
  draftToken=token
  validation?.abort()
  validation=new AbortController()
  const id=++lastCheck
  $('matchCount').textContent='Checking PubMed…'
  $('draftInfo').hidden=false
  $('draftInfo').textContent=filterSummary(filters)
  $('useQuery').disabled=term.length>1000
  if(term.length>1000){
    $('matchCount').textContent='Ask for a shorter query (1,000 character limit).'
    bottom();return
  }
  try{
    const d=await api('check',args,validation.signal)
    if(id!==lastCheck)return
    $('matchCount').textContent=d.hadError?'Check syntax':labelCount(d.count)
    $('draftInfo').innerHTML=esc(filterSummary(filters))+validationHTML(d)
  }catch(err){
    if(id!==lastCheck)return
    draftToken=''
    $('matchCount').textContent='Count unavailable'
    $('draftInfo').textContent=err.message
  }
  bottom()
}
function paint(){
  const d=draft()
  $('draft').hidden=!d
  $('message').placeholder=sending?'Waiting for a reply…':history.length?'Ask a follow-up…':'Describe your research topic…'
  if(d){
    $('draftText').innerHTML=esc(d.query).replace(/\b(AND|OR|NOT)\b/g,'<b>$1</b>')
    checkDraft()
  }
  suggestions();resizeMessage();bottom()
}
function resetChat(){
  generation++;lastCheck++;validation?.abort()
  drafts=[];history=[];draftToken='';sending=false
  $('messages').replaceChildren()
  $('message').value=''
  say(config?.aiEnabled?'What are you researching? I can build a PubMed search and refine it with you.':
    config?.setup||'To enable chat, set GEMINI_API_KEY in the server’s .env file and restart MiniResearch. See the README for Claude setup. Search and Check query work without a key.')
  paint()
}
async function configure(){
  const id=++generation
  $('newChat').disabled=true
  try{config=await api('config')}
  catch(err){config={aiEnabled:false,setup:err.message}}
  if(id!==generation)return
  $('newChat').disabled=false
  const provider=config.provider==='claude'?'Anthropic Claude':'Google Gemini'
  $('providerLabel').textContent=config.aiEnabled?provider:'Assistant setup'
  $('privacy').textContent=config.aiEnabled?'Messages go to '+provider+'. No patient data.':'Do not enter patient information.'
  resetChat()
}
async function sendMessage(raw) {
  const topic=raw.trim()
  if(!topic||sending||!config?.aiEnabled)return
  const id=++generation
  sending=true
  $('message').value=''
  say(topic,true)
  say('Thinking…')
  const pending=$('messages').lastElementChild
  paint()
  try{
    const data=await api('suggest',{topic,history:history.slice(-10)})
    if(id!==generation)return
    const reply=data.reply.trim()
    if(!reply)throw new Error('The assistant returned an empty response.')
    history.push({role:'user',content:topic},{role:'assistant',content:reply})
    const match=reply.match(/^\s*\x60{3}(?:pubmed|text)?[ \t]*\r?\n([\s\S]*?)\x60{3}/im)
    const query=match?.[1].trim()
    const prose=query?reply.replace(match[0],'').trim():reply
    say(prose||'Here is the updated query.')
    if(query && query!==draft()?.query)drafts.push({query,turn:history.length})
  }catch(err){
    if(id!==generation)return
    say(err.message)
    if(!$('message').value)$('message').value=topic
  }finally{
    pending.remove()
    if(id===generation){sending=false;paint()}
  }
}
$('message').oninput=resizeMessage
$('send').onclick=()=>{
  sendMessage($('message').value)
  $('message').focus({preventScroll:true})
}
$('message').onkeydown=e=>{
  if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('send').click()}
}
$('newChat').onclick=()=>{resetChat();$('message').focus()}
$('undoChat').onclick=()=>{
  if(drafts.length<2||sending)return
  drafts.pop()
  history.length=draft().turn
  say('Restored the previous search. Follow-ups will use this version.')
  paint()
}
$('copyDraft').onclick=async()=>{
  try{await navigator.clipboard.writeText(draft().query);notify('Query copied. Filters are separate.')}
  catch{
    const r=document.createRange();r.selectNodeContents($('draftText'))
    const s=window.getSelection();s.removeAllRanges();s.addRange(r)
    notify('Use your device’s Copy command.')
  }
}
$('useQuery').onclick=()=>{
  if(narrow.matches)showChat(false,false)
  search(draft().query)
}
$('message').disabled=true
showChat(false,false)
render()
configure()
