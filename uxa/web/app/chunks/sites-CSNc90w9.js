import{B as e,L as t,t as n}from"../shell.js";import"./outlined-button-CgzykAs7.js";import{n as r,t as i}from"./api-CQKtp3If.js";import"./filled-button-DvzDL3uR.js";import"./filled-tonal-button-Cfmh9Gkh.js";import{a,n as o,o as s,s as c,t as l}from"./ui-Bn8Otwgi.js";import{a as u,n as d,r as f}from"./settings-ui-B-9GpyVr.js";function p(e){let t=document.createElement(`a`);t.href=e,t.download=``,document.body.append(t),t.click(),t.remove()}function m(e,t){let n=URL.createObjectURL(new Blob([e],{type:`text/plain;charset=utf-8`})),r=document.createElement(`a`);r.href=n,r.download=t,document.body.append(r),r.click(),r.remove(),URL.revokeObjectURL(n)}async function h(e,t){try{await navigator.clipboard.writeText(e),window.uxaUI?.snackbar(t)}catch{window.uxaUI?.alert(`Could not copy`,`Your browser didn't allow copying. Download the prompt as a file instead.`)}}var g=e=>e==null?`–`:`${Math.round(e*100)}%`;function _(n,r,i,a,o){return e`<section class="m3-card m3-step ${i}" aria-label=${`Step ${n}: ${r}`}>
    <div class="m3-card-head"><span class="m3-step-num" aria-hidden="true">${i===`done`?s(`check`):n}</span><h2>${r}</h2></div>
    ${i===`open`?a:i===`done`&&o?e`<div class="m3-step-summary">${o}</div>`:t}
  </section>`}function v(n){let r=n.stats||{},i=Math.max(1,...(n.topics||[]).map(e=>e.pages));return e`<div class="m3-check-result" aria-live="polite">
    ${n.errors.length?e`<div class="m3-banner m3-card error">${s(`circle-alert`)}<div><p><strong>${n.errors.length} ${n.errors.length===1?`mistake`:`mistakes`} to fix before the file can be used</strong></p>
        <ul class="m3-msgs">${n.errors.map(t=>e`<li>${t}</li>`)}</ul>
        <md-text-button @click=${()=>h(`Please fix these problems in the setup file and answer with the complete corrected file only:\n- ${n.errors.join(`
- `)}`,`Copied. Paste it into the same AI chat.`)}>Copy as a request to the AI</md-text-button></div></div>`:e`<div class="m3-banner m3-card">${s(`circle-check`,`tone-positive`)}<p><strong>The file can be used.</strong> ${r.roles} roles, ${r.topics} topics, ${r.tasks} tasks,
        ${r.personas} persona hypotheses${r.pages?e`, and ${g(r.covered)} of the ${r.pages.toLocaleString(`en`)} pages in the page list get a topic`:``}.</p></div>`}
    ${n.warnings?.length?e`<div class="m3-banner m3-card">${s(`info`)}<div><p><strong>Worth a look</strong></p>
        <ul class="m3-msgs">${n.warnings.map(t=>e`<li>${t}</li>`)}</ul></div></div>`:t}
    ${n.topics?.length?e`<h3 class="m3-subhead">Pages per topic</h3>
      <div class="m3-table-wrap"><table class="m3-table m3-topic-table"><thead><tr><th>Topic</th><th>Stage</th><th class="num">Pages</th><th>Example</th></tr></thead>
        <tbody>${n.topics.map(t=>e`<tr class=${t.pages?``:`muted`}><td>${t.topic}</td><td>${t.stage}</td>
          <td class="num"><span class="m3-bar-cell"><span class="m3-mini-bar" style=${`width:${Math.round(t.pages/i*100)}%`}></span>${t.pages}</span></td>
          <td class="m3-path">${t.examples[0]||`–`}</td></tr>`)}
        ${n.unmatched?.count?e`<tr class="m3-unmatched"><td><strong>No topic</strong></td><td>–</td><td class="num">${n.unmatched.count}</td>
          <td class="m3-path">${n.unmatched.examples.slice(0,3).join(`, `)}</td></tr>`:t}</tbody></table></div>`:t}
  </div>`}function y(n,r){let i=a(),c=n.versions||[];return c.length?e`<section class="m3-card">${o(`history`,`Versions`)}
    <ul class="m3-list divided">${c.map((a,o)=>e`<li class="m3-list-item">
      <span class="m3-lead">${o===0?s(`circle-check`,`tone-positive`):s(`history`)}</span>
      <div class="m3-list-text"><div class="m3-list-headline">Version ${a.n}${o===0?`, in use`:``} · ${a.note}</div>
        <div class="m3-list-supporting">${i.fmtDateTime(a.at)} by ${a.by} · ${a.stats.topics} topics, ${a.stats.tasks} tasks, ${a.stats.personas} personas${a.stats.covered==null?``:`, ${g(a.stats.covered)} of pages covered`}</div></div>
      <span class="m3-row-actions">
        <md-text-button @click=${()=>p(`/api/sites/${n.id}/setup.yaml?v=${a.n}`)}>Download</md-text-button>
        ${o===0?t:e`<md-text-button @click=${()=>r(a.n)}>Use again</md-text-button>`}</span>
    </li>`)}</ul></section>`:t}function b(n,r){if(!r)return t;let i=!r.visited_count&&!r.sitemap_count;return e`<section class="m3-card">${o(`search-x`,`Pages without a topic`)}
    ${i?e`<p class="m3-body">${r.sitemap_pages?`Every visited page and every page in the page list matches a rule.`:`Every page visited in the last 30 days matches a rule.`} Nothing to add.</p>`:e`<p class="m3-body">${r.visited_count?e`<strong>${r.visited_count} visited ${r.visited_count===1?`page`:`pages`}</strong> in the last 30 days`:``}${r.visited_count&&r.sitemap_count?` and `:``}${r.sitemap_count?e`<strong>${r.sitemap_count} of ${r.sitemap_pages.toLocaleString(`en`)} pages</strong> in the page list`:``} match no page rule,
        so the analysis can't tell what they are about. The follow-up prompt hands the current file and these pages to your AI assistant, which answers with an updated file to upload above.</p>
      <div class="m3-grid-2">
        ${r.visited.length?e`<div><h3 class="m3-subhead">Most visited</h3><ul class="m3-path-list">${r.visited.slice(0,8).map(t=>e`<li><span class="m3-path">${t.path}</span><span class="m3-hint">${t.visits} visits</span></li>`)}</ul></div>`:t}
        ${r.sitemap_unmatched.length?e`<div><h3 class="m3-subhead">From the page list</h3><ul class="m3-path-list">${r.sitemap_unmatched.slice(0,8).map(t=>e`<li><span class="m3-path">${t}</span></li>`)}</ul></div>`:t}
      </div>
      <div class="m3-actions start"><md-filled-tonal-button @click=${()=>h(r.prompt,`Follow-up prompt copied. Paste it into your AI assistant.`)}><span slot="icon">${s(`content-copy`)}</span>Copy the follow-up prompt</md-filled-tonal-button>
        <md-text-button @click=${()=>m(r.prompt,`${n.id}-followup-prompt.txt`)}>Download it</md-text-button></div>`}
  </section>`}function x(e,t=`overview`){document.cookie=`uxa_site=${encodeURIComponent(e)}; path=/; max-age=34560000; samesite=lax`,location.assign(`/${t===`overview`?``:t}`)}var S=class extends l{constructor(...e){super(...e),this.live=null,this.draft=null,this.error=``,this.site=null,this.form={name:``,domain:``,sitemap:``,sitemapEdited:!1},this.busy=``,this.answer=``,this.result=null,this.pasting=!1,this.followup=null,this.uploadOpen=!1,this.loadedFor=``}static{this.properties={...l.properties,live:{state:!0},draft:{state:!0},error:{state:!0},site:{state:!0},form:{state:!0},busy:{state:!0},answer:{state:!0},result:{state:!0},pasting:{state:!0},followup:{state:!0},uploadOpen:{state:!0}}}connectedCallback(){super.connectedCallback(),this.release=f(this),this.load()}disconnectedCallback(){super.disconnectedCallback(),this.release?.()}get hasChanges(){return this.item===`new`?!!(this.form?.name||this.form?.domain||this.form?.sitemapEdited):!!(this.draft&&this.live)&&JSON.stringify(this.draft)!==JSON.stringify(this.live.ids)}updated(){(this.item||``)!==this.loadedFor&&this.load()}async load(){this.loadedFor=this.item||``,this.error=``,this.result=null,this.answer=``,this.followup=null,this.uploadOpen=!1;try{this.item?this.item!==`new`&&(this.site=await i(`/api/sites/${encodeURIComponent(this.item)}`),this.site.status===`active`&&(this.followup=await i(`/api/sites/${encodeURIComponent(this.item)}/followup`).catch(()=>null))):(this.live=await i(`/api/sites/live`),this.draft={...this.live.ids})}catch(e){this.error=e instanceof Error?e.message:String(e)}}get sites(){return n()?.me()?.sites||[]}siteRow(n){let r=n.status===`active`?n.demo?`demo data`:`own data`:`setup not finished`;return e`<li class="m3-list-item">
      <span class="m3-lead">${s(`web`)}</span>
      <div class="m3-list-text"><div class="m3-list-headline">${n.name}${n.current?`, shown now`:``}</div>
        <div class="m3-list-supporting">${[n.domain,r,n.builtin?`ships with the app`:``].filter(Boolean).join(` · `)}</div></div>
      <span class="m3-row-actions">
        <md-text-button @click=${()=>this.go(`sites`,`all`,null,n.id)}>${n.status===`active`?`Setup file`:`Continue setup`}</md-text-button>
        ${n.current||n.status!==`active`?t:e`<md-text-button @click=${()=>x(n.id)}>Open</md-text-button>`}
      </span>
    </li>`}listPage(){return e`${c(`Sites`,`Every website this app analyses. Switch between them with the site name in the top bar.`,e`<md-filled-button @click=${()=>this.go(`sites`,`all`,null,`new`)}><span slot="icon">${s(`add`)}</span>Add site</md-filled-button>`)}
      <section class="m3-card">${o(`web`,`Sites`)}
        <ul class="m3-list divided">${this.sites.map(e=>this.siteRow(e))}</ul>
        <p class="m3-note">Each site keeps its own visits, goals, page mapping, tasks, personas and audit log. Accounts are shared:
          under Users you can limit an account to some sites, with a role per site.</p></section>
      ${this.liveCard()}`}liveCard(){let n=this.sites.find(e=>e.current);if(this.error)return this.errorCard();let r=this.live,i=this.draft;if(!r||!i)return e`<p class="m3-supporting">Loading…</p>`;let a=JSON.stringify(i)!==JSON.stringify(r.ids),c=(t,n,r,a)=>e`<label class="m3-field"><span>${n}</span>
      <input .value=${i[t]||``} placeholder=${r||``} spellcheck="false" autocomplete="off" @input=${e=>{this.draft={...this.draft,[t]:u(e)}}}>
      <span class="m3-field-hint">${r&&!i[t]?`From the server variables: ${r}`:a}</span></label>`,l=r.mouseflow,d=r.ga4;return e`<section class="m3-card">${o(`link`,`Live sources for ${n?.name||`this site`}`)}
      <p class="m3-body">Which Mouseflow website and which GA4 BigQuery export belong to this site. The accounts behind them (the Mouseflow e-mail
        and API key, the Google credentials) stay in the server variables and are shared by all sites.</p>
      <div class="m3-grid-3 m3-live-ids">
        ${c(`mouseflow_website`,`Mouseflow website (id or domain)`,l.from_server?l.website:``,`As listed in Mouseflow, such as www.example.com`)}
        ${c(`ga4_project`,`GA4 BigQuery project`,d.project&&!r.ids.ga4_project?d.project:``,`Leave empty to use GA4_BQ_PROJECT`)}
        ${c(`ga4_dataset`,`GA4 BigQuery dataset`,d.from_server?d.dataset:``,`Such as analytics_123456789`)}
      </div>
      <ul class="m3-list dense">
        <li class="m3-list-item"><span class="m3-lead ${l.configured?`tone-positive`:``}">${s(l.configured?`circle-check`:`info`)}</span>
          <div class="m3-list-text"><div class="m3-list-headline">Mouseflow ${l.configured?`is set up for this site`:`is not set up for this site`}</div>
          ${l.credentials?t:e`<div class="m3-list-supporting">The server has no MOUSEFLOW_EMAIL and MOUSEFLOW_API_KEY yet.</div>`}</div></li>
        <li class="m3-list-item"><span class="m3-lead ${d.configured?`tone-positive`:``}">${s(d.configured?`circle-check`:`info`)}</span>
          <div class="m3-list-text"><div class="m3-list-headline">GA4 BigQuery ${d.configured?`is set up for this site`:`is not set up for this site`}</div></div></li>
      </ul>
      ${a?e`<div class="m3-actions"><md-text-button @click=${()=>{this.draft={...r.ids}}}>Discard</md-text-button>
        <md-filled-button @click=${()=>this.saveLive()}>Save</md-filled-button></div>`:t}
    </section>`}async saveLive(){try{let e=await r(`PUT`,`/api/sites/live`,this.draft);this.live=e,this.draft={...e.ids},window.uxaUI?.snackbar(`Saved. The next sync uses these sources.`)}catch(e){d(`Could not save the live sources`,e)}}errorCard(){return e`<section class="m3-card m3-banner error">${s(`circle-alert`)}<p>${this.error}</p>
      <md-text-button @click=${()=>this.load()}>Try again</md-text-button></section>`}newPage(){let n=this.form,r=e=>{this.form={...this.form,...e}},i=e=>{let t=u(e).trim().replace(/^https?:\/\//,``).split(`/`)[0];r({domain:u(e),...n.sitemapEdited?{}:{sitemap:t?`https://${t.startsWith(`www.`)||t.split(`.`).length>2?t:`www.${t}`}/sitemap.xml`:``}})},a=e`<md-text-button @click=${()=>this.go(`sites`,`all`)}><span slot="icon">${s(`arrow-back`)}</span>All sites</md-text-button>`;return e`${c(`Add a site`,`The app reads the site's page list, then gives you a template and a prompt for any AI assistant to fill it in.`,a)}
      ${_(1,`Name and address`,`open`,e`<form class="m3-site-form" @submit=${e=>{e.preventDefault(),this.create()}}>
        <div class="m3-grid-3">
          <label class="m3-field"><span>Name, as the app shows it</span><input required maxlength="80" .value=${n.name} placeholder="Kids book shop"
            @input=${e=>r({name:u(e)})}></label>
          <label class="m3-field"><span>Domain</span><input required .value=${n.domain} placeholder="shop.example.com" spellcheck="false" autocomplete="off"
            @input=${i}><span class="m3-field-hint">Without https:// and without a path</span></label>
          <label class="m3-field"><span>Sitemap address</span><input type="url" .value=${n.sitemap} placeholder="https://www.example.com/sitemap.xml" spellcheck="false"
            @input=${e=>r({sitemap:u(e),sitemapEdited:!0})}><span class="m3-field-hint">Usually listed in the site's robots.txt. A sitemap index works too.</span></label>
        </div>
        <div class="m3-actions"><md-filled-button type="submit" ?disabled=${!!this.busy}>${this.busy||`Create site and read its pages`}</md-filled-button></div>
      </form>`)}
      ${_(2,`Copy the prompt into an AI assistant`,`later`,t)}
      ${_(3,`Upload the answer and check it`,`later`,t)}`}async create(){this.busy=`Reading the sitemap…`;try{let e=await r(`POST`,`/api/sites`,{name:this.form.name,domain:this.form.domain,sitemap:this.form.sitemap});await n()?.refresh(``),this.form={name:``,domain:``,sitemap:``,sitemapEdited:!1},this.go(`sites`,`all`,null,e.id),e.sitemap_error&&window.uxaUI?.alert(`The site was added, but its sitemap could not be read`,`${e.sitemap_error} You can paste the page list in the next step.`)}catch(e){d(`Could not add the site`,e)}finally{this.busy=``}}pagesBody(t){let n=t.pages;return e`
      ${n.count?e`<p class="m3-body"><strong>${n.count.toLocaleString(`en`)} pages</strong> from ${n.source===`pasted list`?`a pasted list`:e`<code>${n.source}</code>`}.
          The prompt lists them by section, so the AI writes rules for the pages that really exist.</p>
        <div class="m3-chips-inline tight">${n.sections.slice(0,10).map(([t,n])=>e`<span class="m3-chip-static">${t} <span class="m3-count-sm">${n}</span></span>`)}</div>`:e`<p class="m3-body">No page list yet. Without it the AI has to guess the site's addresses, and fewer pages get a topic.</p>`}
      ${this.pasting===`list`?e`<form class="m3-paste" @submit=${e=>{e.preventDefault(),this.readPages(e.target.querySelector(`textarea`).value,``)}}>
          <label class="m3-field"><span>Paste the sitemap XML, or one page address per line</span><textarea rows="6" spellcheck="false"></textarea></label>
          <div class="m3-actions"><md-text-button type="button" @click=${()=>{this.pasting=!1}}>Cancel</md-text-button>
            <md-filled-tonal-button type="submit">Use this list</md-filled-tonal-button></div></form>`:this.pasting===`sitemap`?e`<form class="m3-inline-form" @submit=${e=>{e.preventDefault(),this.readPages(``,e.target.querySelector(`input`).value)}}>
          <label class="m3-field grow"><span>Sitemap address</span><input type="url" required spellcheck="false"
            .value=${n.source?.startsWith(`http`)?n.source:`https://${t.domain}/sitemap.xml`}></label>
          <md-text-button type="button" @click=${()=>{this.pasting=!1}}>Cancel</md-text-button>
          <md-filled-tonal-button type="submit" ?disabled=${!!this.busy}>${this.busy?`Reading…`:`Read it`}</md-filled-tonal-button></form>`:e`<div class="m3-actions start">
          <md-text-button @click=${()=>{this.pasting=`sitemap`}}>Read ${n.count?`another`:`a`} sitemap</md-text-button>
          <md-text-button @click=${()=>{this.pasting=`list`}}>Paste a page list</md-text-button></div>`}`}async readPages(e,t){this.busy=`Reading the pages…`;try{this.site=await r(`POST`,`/api/sites/${this.site.id}/pages`,{pages:e,sitemap:t}),this.pasting=!1,window.uxaUI?.snackbar(`${this.site.pages.count} pages read`)}catch(e){d(`Could not read the page list`,e)}finally{this.busy=``}}promptBody(t){return e`<p class="m3-body">Copy the prompt and paste it into Claude, Gemini or ChatGPT (one that can browse the web gives better results).
        It holds the template and the site's page list. The AI answers with the filled-in file. Nothing is sent to an AI from here.</p>
      <div class="m3-actions start">
        <md-filled-button @click=${()=>this.copyPrompt(t)}><span slot="icon">${s(`content-copy`)}</span>Copy the prompt</md-filled-button>
        <md-outlined-button @click=${()=>this.copyPrompt(t,!0)}><span slot="icon">${s(`download`)}</span>Download the prompt</md-outlined-button>
        <md-text-button @click=${()=>p(`/api/sites/template`)}>Download the empty template</md-text-button>
      </div>
      <p class="m3-note">Tip: you can also fill in the template yourself, or change the AI's answer before you upload it.</p>`}async copyPrompt(e,t=!1){try{let{prompt:n}=await i(`/api/sites/${e.id}/prompt`);t?m(n,`${e.id}-setup-prompt.txt`):await h(n,`Prompt copied. Paste it into your AI assistant.`)}catch(e){d(`Could not make the prompt`,e)}}uploadBody(n){return e`<p class="m3-body">Paste the AI's whole answer (the code block is found by itself) or upload the file. The app checks it first and
        explains any mistake; you can then ask the AI to fix them, or fix them here.</p>
      <label class="m3-field"><span>The filled-in setup file</span>
        <textarea class="m3-yaml" rows="12" spellcheck="false" .value=${this.answer} @input=${e=>{this.answer=u(e),this.result=null}}
          placeholder="site:&#10;  name: …"></textarea></label>
      <div class="m3-actions start">
        <md-filled-tonal-button ?disabled=${!this.answer.trim()||!!this.busy} @click=${()=>this.check()}>${this.busy===`check`?`Checking…`:`Check the file`}</md-filled-tonal-button>
        <span class="m3-file"><md-text-button @click=${e=>e.currentTarget.parentElement.querySelector(`input[type=file]`).click()}><span slot="icon">${s(`upload`)}</span>Upload a file</md-text-button>
          <input type="file" class="sr-only" tabindex="-1" aria-hidden="true" accept=".yaml,.yml,.txt,.md,text/plain"
            @change=${async e=>{let t=e.target.files?.[0];t&&(this.answer=await t.text(),this.result=null,this.check())}}></span>
        ${this.result?.ok?e`<md-filled-button ?disabled=${!!this.busy} @click=${()=>this.activate()}>${this.busy===`use`?`Saving…`:n.status===`active`?`Use this version`:`Use it and start the site`}</md-filled-button>`:t}
      </div>
      ${this.result?v(this.result):t}`}async check(){this.busy=`check`;try{this.result=await r(`POST`,`/api/sites/${this.site.id}/check`,{content:this.answer})}catch(e){d(`Could not check the file`,e)}finally{this.busy=``}}async activate(){this.busy=`use`;try{let e=await r(`POST`,`/api/sites/${this.site.id}/setup`,{content:this.answer,note:this.site.status===`active`?`Uploaded`:`First version`}),t=this.site.status!==`active`;this.site=e.site,this.answer=``,this.result=null,this.uploadOpen=!1,await n()?.refresh(`Rebuilding the analysis with the new setup…`),this.followup=await i(`/api/sites/${this.site.id}/followup`).catch(()=>null),window.uxaUI?.snackbar(t?`${this.site.name} is ready. Switch to it in the top bar.`:`Version ${e.version.n} is in use`,t?{action:`Open`,onAction:()=>x(this.site.id)}:void 0)}catch(e){e.check&&(this.result=e.check),d(`The file was not used`,e)}finally{this.busy=``}}async restore(e){if(await window.uxaUI?.confirm({icon:`history`,title:`Use version ${e} again?`,text:`It becomes a new version, and the analysis is rebuilt with it. Nothing is lost: the current version stays in the list.`,confirm:`Use version `+e}))try{let t=await r(`POST`,`/api/sites/${this.site.id}/versions/${e}/restore`);this.site=t.site,await n()?.refresh(`Rebuilding the analysis…`),window.uxaUI?.snackbar(`Version ${e} is in use again, as version ${t.version.n}`)}catch(e){d(`Could not use that version`,e)}}async removeSite(e){if(await window.uxaUI?.confirm({icon:`delete`,title:`Remove ${e.name}?`,text:`The site disappears from the app for everyone. Its files and data are moved aside on the server, not deleted, so an admin can bring them back.`,confirm:`Remove`}))try{await r(`DELETE`,`/api/sites/${e.id}`),await n()?.refresh(``),window.uxaUI?.snackbar(`${e.name} removed`),this.go(`sites`,`all`)}catch(e){d(`Could not remove the site`,e)}}sitePage(){let n=this.site,r=e`<md-text-button @click=${()=>this.go(`sites`,`all`)}><span slot="icon">${s(`arrow-back`)}</span>All sites</md-text-button>`;if(this.error)return e`${c(`Site`,void 0,r)}${this.errorCard()}`;if(!n||n.id!==this.item)return e`${c(`Site`,void 0,r)}<p class="m3-supporting">Loading…</p>`;let i=n.status===`active`,a=n.persistent?t:e`<section class="m3-card m3-banner">${s(`circle-alert`)}<p><strong>This server has no permanent storage.</strong>
      Sites added here and their setup files are lost at the next deploy. Attach a volume to the service to keep them.</p></section>`;if(!i){let i=n.pages.count>0;return e`${c(`Set up ${n.name}`,`${n.domain} · the site starts once its setup file passes the check.`,r)}${a}
        ${_(1,`Name and address`,`done`,t,e`<p class="m3-body">${n.name} · ${n.domain}</p>`)}
        ${_(2,`Page list`,i?`done`:`open`,this.pagesBody(n),this.pagesBody(n))}
        ${_(3,`Copy the prompt into an AI assistant`,`open`,this.promptBody(n))}
        ${_(4,`Upload the answer and check it`,`open`,this.uploadBody(n))}
        <div class="m3-actions start"><md-text-button @click=${()=>this.removeSite(n)}>Remove this site</md-text-button></div>`}return e`${c(n.name,e`${n.domain}${n.builtin?` · ships with the app`:``}${n.overridden?`, setup changed here`:``}`,r)}${a}
      <section class="m3-card">${o(`file-text`,`Setup file`,e`<span class="m3-head-actions">
          <md-outlined-button @click=${()=>p(`/api/sites/${n.id}/setup.yaml`)}><span slot="icon">${s(`download`)}</span>Download</md-outlined-button>
          ${this.uploadOpen?t:e`<md-filled-tonal-button @click=${()=>{this.uploadOpen=!0}}><span slot="icon">${s(`upload`)}</span>Upload a new version</md-filled-tonal-button>`}</span>`)}
        <p class="m3-body">The topics, roles, tasks, goals and persona hypotheses of this site, in one file. Download it, change it (by hand or with an AI
          assistant) and upload it again. Changes made under Goals, Page mapping and Tasks stay on top of it.</p>
        ${this.uploadOpen?e`<div class="m3-upload-area">${this.uploadBody(n)}
          <div class="m3-actions start"><md-text-button @click=${()=>{this.uploadOpen=!1,this.answer=``,this.result=null}}>Cancel</md-text-button></div></div>`:t}
      </section>
      ${b(n,this.followup)}
      ${y(n,e=>this.restore(e))}
      <section class="m3-card">${o(`web`,`Page list and first prompt`)}
        ${this.pagesBody(n)}
        <div class="m3-actions start"><md-text-button @click=${()=>this.copyPrompt(n)}>Copy the setup prompt again</md-text-button>
          <md-text-button @click=${()=>p(`/api/sites/template`)}>Download the empty template</md-text-button></div>
      </section>
      ${n.builtin?t:e`<div class="m3-actions start"><md-text-button @click=${()=>this.removeSite(n)}>Remove this site</md-text-button></div>`}`}render(){return this.item===`new`?this.newPage():this.item?this.sitePage():this.listPage()}};customElements.define(`uxa-sites`,S);export{S as UxaSites,x as openSite};