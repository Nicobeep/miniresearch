// GitHub Pages adapter. build_web.py shares the prompt and publication types with Python.
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
const cache = new Map()
let nextRequest = Promise.resolve()

async function request(url, options = {}) {
  options.signal?.throwIfAborted()
  const controller = new AbortController()
  const abort = () => controller.abort()
  const timer = setTimeout(abort, 35000)
  options.signal?.addEventListener('abort', abort)
  try {
    const response = await fetch(url, {...options, signal:controller.signal, credentials:'omit', redirect:'error'})
    return {status:response.status, ok:response.ok, text:await response.text()}
  } catch (e) {
    if (options.signal?.aborted) throw e
    throw new Error('Could not reach ' + new URL(url).hostname + '. Check your connection and try again.')
  } finally {
    clearTimeout(timer)
    options.signal?.removeEventListener('abort', abort)
  }
}

async function ncbi(endpoint, params, signal) {
  const url = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/' + endpoint + '.fcgi?' +
    new URLSearchParams({...params, tool:'pubmed_reading_list_builder'})
  for (let attempt=0; attempt<3; attempt++) {
    // Share one queue between searches, draft checks and MeSH lookups.
    const slot = nextRequest
    nextRequest = slot.then(()=>sleep(380))
    await slot
    signal?.throwIfAborted()
    const r = await request(url,{signal})
    if (r.ok && r.text.trim()) return r.text
    if (![429,500,502,503,504].includes(r.status) || attempt===2) {
      throw new Error('PubMed request failed (' + r.status + '). Check the query and retry shortly.')
    }
    await sleep(1000 * (attempt+1))
  }
}

const invalid = 'PubMed returned incomplete data. Please try again.'
async function find(term, signal, options={}) {
  const raw = await ncbi('esearch',{db:'pubmed',retmode:'json',retmax:0,term,...options},signal)
  const result = JSON.parse(raw).esearchresult
  if (!result || (!result.ERROR && !/^\d+$/.test(result.count))) throw new Error(invalid)
  return result
}
const txt = (node, sel) => { const n = node.querySelector(sel); return n ? n.textContent.trim() : ""; };
function parseArticles(xml) {
return [...xml.querySelectorAll("PubmedArticle")].map((a) => {
const pmid = txt(a, "MedlineCitation > PMID");
const authors = [...a.querySelectorAll("AuthorList > Author")].map((au) => {
const last = txt(au, "LastName"), fore = txt(au, "ForeName") || txt(au, "Initials");
return last ? { last, fore } : { last: txt(au, "CollectiveName"), fore: "" };
}).filter(x => x.last);
const abstract = [...a.querySelectorAll("Abstract > AbstractText")].map((t) => ({
label: t.getAttribute("Label") || "", text: t.textContent.trim() }));
const doiNode = [...a.querySelectorAll("ArticleIdList > ArticleId")].find(i => i.getAttribute("IdType") === "doi");
let year = txt(a, "Journal > JournalIssue > PubDate > Year");
if (!year) { const m = txt(a, "Journal > JournalIssue > PubDate > MedlineDate").match(/\d{4}/); year = m ? m[0] : ""; }
return {
pmid,
title: txt(a, "ArticleTitle").replace(/\.$/, ""),
authors, abstract, year,
journal: txt(a, "Journal > Title"),
volume: txt(a, "Journal > JournalIssue > Volume"),
issue: txt(a, "Journal > JournalIssue > Issue"),
pages: txt(a, "Pagination > MedlinePgn"),
doi: doiNode ? doiNode.textContent.trim() : "",
types: [...a.querySelectorAll("PublicationTypeList > PublicationType")].map(t => t.textContent.trim())
};
});
}
const MESH_RE = [/"([^"]+?)"\s*\[(?:MeSH Terms|MeSH|mh)(?::noexp)?\]/gi,
/(?:^|[\s(])([A-Za-z][A-Za-z\-]*)\s*\[(?:MeSH Terms|MeSH|mh)(?::noexp)?\]/gi];
function meshNames(term) {
const out = new Set();
MESH_RE.forEach(re => { re.lastIndex = 0; let m; while ((m = re.exec(term)) && out.size < 12) out.add(m[1].trim()); });
return [...out];
}

async function checkQuery(term, signal) {
  const r = await find(term, signal)
  const notes = [];
  if (r.ERROR) notes.push("PubMed could not parse this query: " + r.ERROR);
  const el = r.errorlist || {}, wl = r.warninglist || {};
  (el.phrasesnotfound || []).forEach(p => notes.push(`Phrase not found in PubMed: ${p}`));
  (el.fieldsnotfound || []).forEach(p => notes.push(`Unknown field tag: ${p}`));
  (wl.quotedphrasesnotfound || []).forEach(p => notes.push(`Quoted phrase not found: ${p}`));
  (wl.phrasesignored || []).forEach(p => notes.push(`Ignored by PubMed: ${p}`));
  (wl.outputmessages || []).forEach(p => notes.push(p));
  const mesh = [];
  for (const name of meshNames(term)) {
    const m = await find('"'+name+'"[MeSH Terms]', signal, {db:'mesh'})
    if (m.ERROR) throw new Error(invalid)
    mesh.push({name, found:Number(m.count)>0})
  }
  return {count:Number(r.count || 0), translation:r.querytranslation || '', notes, mesh, hadError:!!r.ERROR}
}

async function fetchPapers(term, {sort,max,offset}, signal) {
  const r = await find(term,signal,{sort,retmax:Math.min(max,10000-offset),retstart:offset})
  if (r.ERROR || (r.errorlist?.phrasesnotfound?.length && !r.idlist?.length)) {
    throw new Error('PubMed could not understand that query. Check the syntax and try again.')
  }
  const ids = r.idlist
  if (!Array.isArray(ids) || (!ids.length && +r.count>offset)) throw new Error(invalid)
  const articles = []
  if (ids.length) {
    const raw = await ncbi('efetch',{db:'pubmed',id:ids.join(','),retmode:'xml'},signal)
    const xml = new DOMParser().parseFromString(raw,'application/xml')
    if (xml.querySelector('parsererror')) throw new Error(invalid)
    const byId = new Map(parseArticles(xml).map(a=>[a.pmid,a]))
    for (const id of ids) if (byId.has(id)) articles.push(byId.get(id))
    if (!articles.length) throw new Error(invalid)
  }
  return {articles,total:+r.count,next:offset+ids.length,missing:ids.length-articles.length}
}

// Preserve per-provider settings from the previous Pages edition.
const defaults = {gemini:'gemini-3.5-flash-lite',claude:'claude-haiku-5-5'}
function setting(key, persistentOnly=false) {
  try { return localStorage.getItem(key) || (!persistentOnly && sessionStorage.getItem(key)) || '' }
  catch { return '' }
}
function selectedProvider() { return setting('pm_provider')==='claude'?'claude':'gemini' }
function openSettings() {
  modal('AI settings',
    '<form id="settings"><label>Provider<select id="provider"><option value="gemini">Google Gemini</option><option value="claude">Anthropic Claude</option></select></label>'+
    '<label>Model<input id="model" autocomplete="off" spellcheck="false" maxlength="120"></label>'+
    '<label>API key<input type="password" autocomplete="off" id="apiKey" placeholder="Your own API key"></label>'+
    '<label><input type="checkbox" id="remember"> Keep this key after closing the tab</label>'+
    '<p class="hint">Your key is stored in this browser and sent directly to the selected provider with your messages. Other pages on this origin can access browser storage. Usage may incur charges.</p>'+
    '<p class="hint">Saving starts a new chat. Leave the key blank to remove it for this provider.</p>'+
    '<button class="primary">Save settings</button></form>')
  const select = $('provider')
  select.value = selectedProvider()
  select.onchange = () => {
    const p = select.value
    $('model').value = setting('pm_model_'+p) || defaults[p]
    $('apiKey').value = setting('pm_key_'+p)
    $('remember').checked = !!setting('pm_key_'+p,true)
  }
  select.onchange()
  $('dialog').addEventListener('close',()=>{ if ($('apiKey')) $('apiKey').value='' },{once:true})
  $('settings').onsubmit = event => {
    event.preventDefault()
    const p = select.value, key = $('apiKey').value.trim(), name = 'pm_key_'+p
    try {
      localStorage.setItem('pm_provider',p)
      localStorage.setItem('pm_model_'+p,$('model').value.trim() || defaults[p])
      localStorage.removeItem(name)
      sessionStorage.removeItem(name)
      const storage = $('remember').checked ? localStorage : sessionStorage
      if (key) storage.setItem(name,key)
    } catch {
      $('settings').querySelector('.hint').textContent='Browser storage is unavailable. Enable storage and try again.'
      return
    }
    closeModal()
    configure()
  }
}

function webConfig() {
  if (!$('settingsButton')) {
    const button = document.createElement('button')
    button.className='link'
    button.id='settingsButton'
    button.textContent='AI settings'
    button.onclick=openSettings
    $('chatFoot').prepend(button)
  }
  const provider=selectedProvider()
  return {provider, aiEnabled:!!setting('pm_key_'+provider),
    setup:'Open AI settings to connect Gemini or Claude with your own API key. Search and Check query work without a key.'}
}

async function suggest({topic,history}) {
  const provider = config.provider
  if (provider!==selectedProvider()) throw new Error('Provider changed in another tab. Reopen AI settings to reconnect.')
  const key = setting('pm_key_'+provider)
  if (!key) throw new Error('Add your key in AI settings.')
  const model = setting('pm_model_'+provider) || defaults[provider]
  const msgs = [...history.slice(-10),{role:'user',content:topic}]
  let url, headers, body;
  if (provider === "gemini") {
  url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  headers = { "content-type": "application/json", "x-goog-api-key": key };
  body = { systemInstruction: { parts: [{ text: SYSTEM }] },
  contents: msgs.map(m => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
  generationConfig: { maxOutputTokens: 2048, temperature: 0.3 } };
  } else {
  url = "https://api.anthropic.com/v1/messages";
  headers = { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01",
  "anthropic-dangerous-direct-browser-access": "true" };
  body = { model, max_tokens: 1200, system: SYSTEM, messages: msgs };
  }
  const r = await request(url,{method:'POST',headers,body:JSON.stringify(body)})
  if (r.status===429) throw new Error('Provider limit reached. Check your quota or try again later.')
  if ([400,401,403,404].includes(r.status)) throw new Error('Check the key and model name in AI settings ('+r.status+').')
  if (!r.ok) throw new Error('The provider returned an error ('+r.status+'). Please retry.')
  const data=JSON.parse(r.text)
  const reply = provider==='gemini' ?
    data.candidates?.[0]?.content?.parts?.filter(p=>!p.thought).map(p=>p.text).join('') :
    data.content?.find(c=>c.type==='text')?.text
  if (!reply) throw new Error('The model returned no text. Try rephrasing.')
  return {reply}
}

async function api(action, params={}, signal) {
  if (action==='config') return webConfig()
  if (action==='suggest') return suggest(params)
  let term=params.q
  const tags=params.types.split(',').map(t=>ARTICLE_TYPES[t]).filter(Boolean)
  if (tags.length) term='('+term+') AND ('+tags.join(' OR ')+')'
  if (params.from || params.to) term='('+term+') AND ("'+(params.from||1900)+'"[dp] : "'+(params.to||3000)+'"[dp])'
  const key=JSON.stringify([action,term,params.sort,params.max,params.offset])
  const entry=cache.get(key)
  if (entry && entry.until>Date.now()) return entry.value
  const value=action==='check'?await checkQuery(term,signal):await fetchPapers(term,params,signal)
  if (!value.hadError && !value.missing) {
    if (cache.size>=20) cache.delete(cache.keys().next().value)
    cache.set(key,{value,until:Date.now()+300000})
  }
  return value
}
