import{G as e,J as t,Q as n,a as r,n as i,o as a,s as o,t as s}from"../shell.js";import{n as c,t as l}from"./api-CQKtp3If.js";import"./outlined-button-DULV-1Ro.js";import"./filled-button-B2UJqGzt.js";import"./filled-tonal-button-D8br7PIU.js";import{a as u,n as d,r as f}from"./settings-ui-BOqRB7OF.js";function p(e){let t=document.createElement(`a`);t.href=e,t.download=``,document.body.append(t),t.click(),t.remove()}function m(e,t){let n=URL.createObjectURL(new Blob([e],{type:`text/plain;charset=utf-8`})),r=document.createElement(`a`);r.href=n,r.download=t,document.body.append(r),r.click(),r.remove(),URL.revokeObjectURL(n)}async function h(e,t){try{await navigator.clipboard.writeText(e),window.uxaUI?.snackbar(t)}catch{window.uxaUI?.alert(`Could not copy`,`Your browser didn't allow copying. Download the prompt as a file instead.`)}}var g=e=>e==null?`–`:`${Math.round(e*100)}%`;function _(n,r,i,o,s){return t`<section class="m3-card m3-step ${i}" aria-label=${`Step ${n}: ${r}`}>
    <div class="m3-card-head"><span class="m3-step-num" aria-hidden="true">${i===`done`?a(`check`):n}</span><h2>${r}</h2></div>
    ${i===`open`?o:i===`done`&&s?t`<div class="m3-step-summary">${s}</div>`:e}
  </section>`}function v(n){let r=n.stats||{},i=Math.max(1,...(n.topics||[]).map(e=>e.pages));return t`<div class="m3-check-result" aria-live="polite">
    ${n.errors.length?t`<div class="m3-banner m3-card error">${a(`circle-alert`)}<div><p><strong>${n.errors.length} ${n.errors.length===1?`mistake`:`mistakes`} to fix before the file can be used</strong></p>
        <ul class="m3-msgs">${n.errors.map(e=>t`<li>${e}</li>`)}</ul>
        <md-text-button @click=${()=>h(`Please fix these problems in the setup file and answer with the complete corrected file only:\n- ${n.errors.join(`
- `)}`,`Copied. Paste it into the same AI chat.`)}>Copy as a request to the AI</md-text-button></div></div>`:t`<div class="m3-banner m3-card">${a(`circle-check`,`tone-positive`)}<p><strong>The file can be used.</strong> ${r.roles} roles, ${r.topics} topics, ${r.tasks} tasks,
        ${r.personas} persona hypotheses${r.pages?t`, and ${g(r.covered)} of the ${r.pages.toLocaleString(`en`)} pages in the page list get a topic`:``}.</p></div>`}
    ${n.warnings?.length?t`<div class="m3-banner m3-card">${a(`info`)}<div><p><strong>Worth a look</strong></p>
        <ul class="m3-msgs">${n.warnings.map(e=>t`<li>${e}</li>`)}</ul></div></div>`:e}
    ${n.topics?.length?t`<h3 class="m3-subhead">Pages per topic</h3>
      <div class="m3-table-wrap"><table class="m3-table m3-topic-table m3-card-table"><thead><tr><th>Topic</th><th>Stage</th><th class="num">Pages</th><th>Example</th></tr></thead>
        <tbody>${n.topics.map(e=>t`<tr class=${e.pages?``:`muted`}><td data-label="Topic">${e.topic}</td><td data-label="Stage">${e.stage}</td>
          <td class="num" data-label="Pages"><span class="m3-bar-cell"><span class="m3-mini-bar" style=${`width:${Math.round(e.pages/i*100)}%`}></span>${e.pages}</span></td>
          <td class="m3-path" data-label="Example">${e.examples[0]||`–`}</td></tr>`)}
        ${n.unmatched?.count?t`<tr class="m3-unmatched"><td data-label="Topic"><strong>No topic</strong></td><td data-label="Stage">–</td><td class="num" data-label="Pages">${n.unmatched.count}</td>
          <td class="m3-path" data-label="Example">${n.unmatched.examples.slice(0,3).join(`, `)}</td></tr>`:e}</tbody></table></div>`:e}
  </div>`}function y(n,o){let s=r(),c=n.versions||[];return c.length?t`<section class="m3-card">${i(`history`,`Versions`)}
    <ul class="m3-list divided">${c.map((r,i)=>t`<li class="m3-list-item">
      <span class="m3-lead">${i===0?a(`circle-check`,`tone-positive`):a(`history`)}</span>
      <div class="m3-list-text"><div class="m3-list-headline">Version ${r.n}${i===0?`, in use`:``} · ${r.note}</div>
        <div class="m3-list-supporting">${s.fmtDateTime(r.at)} by ${r.by} · ${r.stats.topics} topics, ${r.stats.tasks} tasks, ${r.stats.personas} personas${r.stats.covered==null?``:`, ${g(r.stats.covered)} of pages covered`}</div></div>
      <span class="m3-row-actions">
        <md-text-button @click=${()=>p(`/api/sites/${n.id}/setup.yaml?v=${r.n}`)}>Download</md-text-button>
        ${i===0?e:t`<md-text-button @click=${()=>o(r.n)}>Use again</md-text-button>`}</span>
    </li>`)}</ul></section>`:e}function b(n,r){if(!r)return e;let o=!r.visited_count&&!r.sitemap_count;return t`<section class="m3-card">${i(`search-x`,`Pages without a topic`)}
    ${o?t`<p class="m3-body">${r.sitemap_pages?`Every visited page and every page in the page list matches a rule.`:`Every page visited in the last 30 days matches a rule.`} Nothing to add.</p>`:t`<p class="m3-body">${r.visited_count?t`<strong>${r.visited_count} visited ${r.visited_count===1?`page`:`pages`}</strong> in the last 30 days`:``}${r.visited_count&&r.sitemap_count?` and `:``}${r.sitemap_count?t`<strong>${r.sitemap_count} of ${r.sitemap_pages.toLocaleString(`en`)} pages</strong> in the page list`:``} match no page rule,
        so the analysis can't tell what they are about. The follow-up prompt hands the current file and these pages to your AI assistant, which answers with an updated file to upload above.</p>
      <div class="m3-grid-2">
        ${r.visited.length?t`<div><h3 class="m3-subhead">Most visited</h3><ul class="m3-path-list">${r.visited.slice(0,8).map(e=>t`<li><span class="m3-path">${e.path}</span><span class="m3-hint">${e.visits} visits</span></li>`)}</ul></div>`:e}
        ${r.sitemap_unmatched.length?t`<div><h3 class="m3-subhead">From the page list</h3><ul class="m3-path-list">${r.sitemap_unmatched.slice(0,8).map(e=>t`<li><span class="m3-path">${e}</span></li>`)}</ul></div>`:e}
      </div>
      <div class="m3-actions start"><md-filled-tonal-button @click=${()=>h(r.prompt,`Follow-up prompt copied. Paste it into your AI assistant.`)}><span slot="icon">${a(`content-copy`)}</span>Copy the follow-up prompt</md-filled-tonal-button>
        <md-text-button @click=${()=>m(r.prompt,`${n.id}-followup-prompt.txt`)}>Download it</md-text-button></div>`}
  </section>`}function x(e,t=`overview`){document.cookie=`uxa_site=${encodeURIComponent(e)}; path=/; max-age=34560000; samesite=lax`,location.assign(`/${t===`overview`?``:t}`)}var S=class extends s{constructor(...e){super(...e),this.live=null,this.draft=null,this.error=``,this.site=null,this.form={name:``,domain:``,sitemap:``,sitemapEdited:!1},this.busy=``,this.answer=``,this.result=null,this.pasting=!1,this.followup=null,this.uploadOpen=!1,this.loadedFor=``}static{this.properties={...s.properties,live:{state:!0},draft:{state:!0},error:{state:!0},site:{state:!0},form:{state:!0},busy:{state:!0},answer:{state:!0},result:{state:!0},pasting:{state:!0},followup:{state:!0},uploadOpen:{state:!0}}}connectedCallback(){super.connectedCallback(),this.release=f(this),this.load()}disconnectedCallback(){super.disconnectedCallback(),this.release?.()}get hasChanges(){return this.item===`new`?!!(this.form?.name||this.form?.domain||this.form?.sitemapEdited):!!(this.draft&&this.live)&&JSON.stringify(this.draft)!==JSON.stringify(this.live.ids)}updated(){(this.item||``)!==this.loadedFor&&this.load()}async load(){this.loadedFor=this.item||``,this.error=``,this.result=null,this.answer=``,this.followup=null,this.uploadOpen=!1;try{this.item?this.item!==`new`&&(this.site=await l(`/api/sites/${encodeURIComponent(this.item)}`),this.site.status===`active`&&(this.followup=await l(`/api/sites/${encodeURIComponent(this.item)}/followup`).catch(()=>null))):(this.live=await l(`/api/sites/live`),this.draft={...this.live.ids})}catch(e){this.error=e instanceof Error?e.message:String(e)}}get sites(){return n()?.me()?.sites||[]}siteRow(n){let r=n.status===`active`?n.demo?`demo data`:`own data`:`setup not finished`;return t`<li class="m3-list-item">
      <span class="m3-lead">${a(`web`)}</span>
      <div class="m3-list-text"><div class="m3-list-headline">${n.name}${n.current?`, shown now`:``}</div>
        <div class="m3-list-supporting">${[n.domain,r,n.builtin?`ships with the app`:``].filter(Boolean).join(` · `)}</div></div>
      <span class="m3-row-actions">
        <md-text-button @click=${()=>this.go(`sites`,`all`,null,n.id)}>${n.status===`active`?`Setup file`:`Continue setup`}</md-text-button>
        ${n.current||n.status!==`active`?e:t`<md-text-button @click=${()=>x(n.id)}>Open</md-text-button>`}
      </span>
    </li>`}listPage(){return t`${o(`Sites`,`Every website this app analyses. Switch between them with the site name in the top bar.`,t`<md-filled-button @click=${()=>this.go(`sites`,`all`,null,`new`)}><span slot="icon">${a(`add`)}</span>Add site</md-filled-button>`)}
      <section class="m3-card">${i(`web`,`Sites`)}
        <ul class="m3-list divided">${this.sites.map(e=>this.siteRow(e))}</ul>
        <p class="m3-note">Each site keeps its own visits, goals, page mapping, tasks, personas and audit log. Accounts are shared:
          under Users you can limit an account to some sites, with a role per site.</p></section>
      ${this.liveCard()}`}liveCard(){let n=this.sites.find(e=>e.current);if(this.error)return this.errorCard();let r=this.live,o=this.draft;if(!r||!o)return t`<p class="m3-supporting">Loading…</p>`;let s=JSON.stringify(o)!==JSON.stringify(r.ids),c=(e,n,r,i)=>t`<label class="m3-field"><span>${n}</span>
      <input .value=${o[e]||``} placeholder=${r||``} spellcheck="false" autocomplete="off" @input=${t=>{this.draft={...this.draft,[e]:u(t)}}}>
      <span class="m3-field-hint">${r&&!o[e]?`From the server variables: ${r}`:i}</span></label>`,l=r.mouseflow,d=r.ga4;return t`<section class="m3-card">${i(`link`,`Live sources for ${n?.name||`this site`}`)}
      <p class="m3-body">Which Mouseflow website and which GA4 BigQuery export belong to this site. The accounts behind them (the Mouseflow e-mail
        and API key, the Google credentials) stay in the server variables and are shared by all sites.</p>
      <div class="m3-grid-3 m3-live-ids">
        ${c(`mouseflow_website`,`Mouseflow website (id or domain)`,l.from_server?l.website:``,`As listed in Mouseflow, such as www.example.com`)}
        ${c(`ga4_project`,`GA4 BigQuery project`,d.project&&!r.ids.ga4_project?d.project:``,`Leave empty to use GA4_BQ_PROJECT`)}
        ${c(`ga4_dataset`,`GA4 BigQuery dataset`,d.from_server?d.dataset:``,`Such as analytics_123456789`)}
      </div>
      <ul class="m3-list dense">
        <li class="m3-list-item"><span class="m3-lead ${l.configured?`tone-positive`:``}">${a(l.configured?`circle-check`:`info`)}</span>
          <div class="m3-list-text"><div class="m3-list-headline">Mouseflow ${l.configured?`is set up for this site`:`is not set up for this site`}</div>
          ${l.credentials?e:t`<div class="m3-list-supporting">The server has no MOUSEFLOW_EMAIL and MOUSEFLOW_API_KEY yet.</div>`}</div></li>
        <li class="m3-list-item"><span class="m3-lead ${d.configured?`tone-positive`:``}">${a(d.configured?`circle-check`:`info`)}</span>
          <div class="m3-list-text"><div class="m3-list-headline">GA4 BigQuery ${d.configured?`is set up for this site`:`is not set up for this site`}</div></div></li>
      </ul>
      ${s?t`<div class="m3-actions"><md-text-button @click=${()=>{this.draft={...r.ids}}}>Discard</md-text-button>
        <md-filled-button @click=${()=>this.saveLive()}>Save</md-filled-button></div>`:e}
    </section>`}async saveLive(){try{let e=await c(`PUT`,`/api/sites/live`,this.draft);this.live=e,this.draft={...e.ids},window.uxaUI?.snackbar(`Saved. The next sync uses these sources.`)}catch(e){d(`Could not save the live sources`,e)}}errorCard(){return t`<section class="m3-card m3-banner error">${a(`circle-alert`)}<p>${this.error}</p>
      <md-text-button @click=${()=>this.load()}>Try again</md-text-button></section>`}newPage(){let n=this.form,r=e=>{this.form={...this.form,...e}},i=e=>{let t=u(e).trim().replace(/^https?:\/\//,``).split(`/`)[0];r({domain:u(e),...n.sitemapEdited?{}:{sitemap:t?`https://${t.startsWith(`www.`)||t.split(`.`).length>2?t:`www.${t}`}/sitemap.xml`:``}})},s=t`<md-text-button @click=${()=>this.go(`sites`,`all`)}><span slot="icon">${a(`arrow-back`)}</span>All sites</md-text-button>`;return t`${o(`Add a site`,`The app reads the site's page list, then gives you a template and a prompt for any AI assistant to fill it in.`,s)}
      ${_(1,`Name and address`,`open`,t`<form class="m3-site-form" @submit=${e=>{e.preventDefault(),this.create()}}>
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
      ${_(2,`Copy the prompt into an AI assistant`,`later`,e)}
      ${_(3,`Upload the answer and check it`,`later`,e)}`}async create(){this.busy=`Reading the sitemap…`;try{let e=await c(`POST`,`/api/sites`,{name:this.form.name,domain:this.form.domain,sitemap:this.form.sitemap});await n()?.refresh(``),this.form={name:``,domain:``,sitemap:``,sitemapEdited:!1},this.go(`sites`,`all`,null,e.id),e.sitemap_error&&window.uxaUI?.alert(`The site was added, but its sitemap could not be read`,`${e.sitemap_error} You can paste the page list in the next step.`)}catch(e){d(`Could not add the site`,e)}finally{this.busy=``}}pagesBody(e){let n=e.pages;return t`
      ${n.count?t`<p class="m3-body"><strong>${n.count.toLocaleString(`en`)} pages</strong> from ${n.source===`pasted list`?`a pasted list`:t`<code>${n.source}</code>`}.
          The prompt lists them by section, so the AI writes rules for the pages that really exist.</p>
        <div class="m3-chips-inline tight">${n.sections.slice(0,10).map(([e,n])=>t`<span class="m3-chip-static">${e} <span class="m3-count-sm">${n}</span></span>`)}</div>`:t`<p class="m3-body">No page list yet. Without it the AI has to guess the site's addresses, and fewer pages get a topic.</p>`}
      ${this.pasting===`list`?t`<form class="m3-paste" @submit=${e=>{e.preventDefault(),this.readPages(e.target.querySelector(`textarea`).value,``)}}>
          <label class="m3-field"><span>Paste the sitemap XML, or one page address per line</span><textarea rows="6" spellcheck="false"></textarea></label>
          <div class="m3-actions"><md-text-button type="button" @click=${()=>{this.pasting=!1}}>Cancel</md-text-button>
            <md-filled-tonal-button type="submit">Use this list</md-filled-tonal-button></div></form>`:this.pasting===`sitemap`?t`<form class="m3-inline-form" @submit=${e=>{e.preventDefault(),this.readPages(``,e.target.querySelector(`input`).value)}}>
          <label class="m3-field grow"><span>Sitemap address</span><input type="url" required spellcheck="false"
            .value=${n.source?.startsWith(`http`)?n.source:`https://${e.domain}/sitemap.xml`}></label>
          <md-text-button type="button" @click=${()=>{this.pasting=!1}}>Cancel</md-text-button>
          <md-filled-tonal-button type="submit" ?disabled=${!!this.busy}>${this.busy?`Reading…`:`Read it`}</md-filled-tonal-button></form>`:t`<div class="m3-actions start">
          <md-text-button @click=${()=>{this.pasting=`sitemap`}}>Read ${n.count?`another`:`a`} sitemap</md-text-button>
          <md-text-button @click=${()=>{this.pasting=`list`}}>Paste a page list</md-text-button></div>`}`}async readPages(e,t){this.busy=`Reading the pages…`;try{this.site=await c(`POST`,`/api/sites/${this.site.id}/pages`,{pages:e,sitemap:t}),this.pasting=!1,window.uxaUI?.snackbar(`${this.site.pages.count} pages read`)}catch(e){d(`Could not read the page list`,e)}finally{this.busy=``}}promptBody(e){return t`<p class="m3-body">Copy the prompt and paste it into Claude, Gemini or ChatGPT (one that can browse the web gives better results).
        It holds the template and the site's page list. The AI answers with the filled-in file. Nothing is sent to an AI from here.</p>
      <div class="m3-actions start">
        <md-filled-button @click=${()=>this.copyPrompt(e)}><span slot="icon">${a(`content-copy`)}</span>Copy the prompt</md-filled-button>
        <md-outlined-button @click=${()=>this.copyPrompt(e,!0)}><span slot="icon">${a(`download`)}</span>Download the prompt</md-outlined-button>
        <md-text-button @click=${()=>p(`/api/sites/template`)}>Download the empty template</md-text-button>
      </div>
      <p class="m3-note">Tip: you can also fill in the template yourself, or change the AI's answer before you upload it.</p>`}async copyPrompt(e,t=!1){try{let{prompt:n}=await l(`/api/sites/${e.id}/prompt`);t?m(n,`${e.id}-setup-prompt.txt`):await h(n,`Prompt copied. Paste it into your AI assistant.`)}catch(e){d(`Could not make the prompt`,e)}}uploadBody(n){return t`<p class="m3-body">Paste the AI's whole answer (the code block is found by itself) or upload the file. The app checks it first and
        explains any mistake; you can then ask the AI to fix them, or fix them here.</p>
      <label class="m3-field"><span>The filled-in setup file</span>
        <textarea class="m3-yaml" rows="12" spellcheck="false" .value=${this.answer} @input=${e=>{this.answer=u(e),this.result=null}}
          placeholder="site:&#10;  name: …"></textarea></label>
      <div class="m3-actions start">
        <md-filled-tonal-button ?disabled=${!this.answer.trim()||!!this.busy} @click=${()=>this.check()}>${this.busy===`check`?`Checking…`:`Check the file`}</md-filled-tonal-button>
        <span class="m3-file"><md-text-button @click=${e=>e.currentTarget.parentElement.querySelector(`input[type=file]`).click()}><span slot="icon">${a(`upload`)}</span>Upload a file</md-text-button>
          <input type="file" class="sr-only" tabindex="-1" aria-hidden="true" accept=".yaml,.yml,.txt,.md,text/plain"
            @change=${async e=>{let t=e.target.files?.[0];t&&(this.answer=await t.text(),this.result=null,this.check())}}></span>
        ${this.result?.ok?t`<md-filled-button ?disabled=${!!this.busy} @click=${()=>this.activate()}>${this.busy===`use`?`Saving…`:n.status===`active`?`Use this version`:`Use it and start the site`}</md-filled-button>`:e}
      </div>
      ${this.result?v(this.result):e}`}async check(){this.busy=`check`;try{this.result=await c(`POST`,`/api/sites/${this.site.id}/check`,{content:this.answer})}catch(e){d(`Could not check the file`,e)}finally{this.busy=``}}async activate(){this.busy=`use`;try{let e=await c(`POST`,`/api/sites/${this.site.id}/setup`,{content:this.answer,note:this.site.status===`active`?`Uploaded`:`First version`}),t=this.site.status!==`active`;this.site=e.site,this.answer=``,this.result=null,this.uploadOpen=!1,await n()?.refresh(`Rebuilding the analysis with the new setup…`),this.followup=await l(`/api/sites/${this.site.id}/followup`).catch(()=>null),window.uxaUI?.snackbar(t?`${this.site.name} is ready. Switch to it in the top bar.`:`Version ${e.version.n} is in use`,t?{action:`Open`,onAction:()=>x(this.site.id)}:void 0)}catch(e){e.check&&(this.result=e.check),d(`The file was not used`,e)}finally{this.busy=``}}async restore(e){if(await window.uxaUI?.confirm({icon:`history`,title:`Use version ${e} again?`,text:`It becomes a new version, and the analysis is rebuilt with it. Nothing is lost: the current version stays in the list.`,confirm:`Use version `+e}))try{let t=await c(`POST`,`/api/sites/${this.site.id}/versions/${e}/restore`);this.site=t.site,await n()?.refresh(`Rebuilding the analysis…`),window.uxaUI?.snackbar(`Version ${e} is in use again, as version ${t.version.n}`)}catch(e){d(`Could not use that version`,e)}}async removeSite(e){if(await window.uxaUI?.confirm({icon:`delete`,title:`Remove ${e.name}?`,text:`The site disappears from the app for everyone. Its files and data are moved aside on the server, not deleted, so an admin can bring them back.`,confirm:`Remove`}))try{await c(`DELETE`,`/api/sites/${e.id}`),await n()?.refresh(``),window.uxaUI?.snackbar(`${e.name} removed`),this.go(`sites`,`all`)}catch(e){d(`Could not remove the site`,e)}}sitePage(){let n=this.site,r=t`<md-text-button @click=${()=>this.go(`sites`,`all`)}><span slot="icon">${a(`arrow-back`)}</span>All sites</md-text-button>`;if(this.error)return t`${o(`Site`,void 0,r)}${this.errorCard()}`;if(!n||n.id!==this.item)return t`${o(`Site`,void 0,r)}<p class="m3-supporting">Loading…</p>`;let s=n.status===`active`,c=n.persistent?e:t`<section class="m3-card m3-banner">${a(`circle-alert`)}<p><strong>This server has no permanent storage.</strong>
      Sites added here and their setup files are lost at the next deploy. Attach a volume to the service to keep them.</p></section>`;if(!s){let i=n.pages.count>0;return t`${o(`Set up ${n.name}`,`${n.domain} · the site starts once its setup file passes the check.`,r)}${c}
        ${_(1,`Name and address`,`done`,e,t`<p class="m3-body">${n.name} · ${n.domain}</p>`)}
        ${_(2,`Page list`,i?`done`:`open`,this.pagesBody(n),this.pagesBody(n))}
        ${_(3,`Copy the prompt into an AI assistant`,`open`,this.promptBody(n))}
        ${_(4,`Upload the answer and check it`,`open`,this.uploadBody(n))}
        <div class="m3-actions start"><md-text-button @click=${()=>this.removeSite(n)}>Remove this site</md-text-button></div>`}return t`${o(n.name,t`${n.domain}${n.builtin?` · ships with the app`:``}${n.overridden?`, setup changed here`:``}`,r)}${c}
      <section class="m3-card">${i(`file-text`,`Setup file`,t`<span class="m3-head-actions">
          <md-outlined-button @click=${()=>p(`/api/sites/${n.id}/setup.yaml`)}><span slot="icon">${a(`download`)}</span>Download</md-outlined-button>
          ${this.uploadOpen?e:t`<md-filled-tonal-button @click=${()=>{this.uploadOpen=!0}}><span slot="icon">${a(`upload`)}</span>Upload a new version</md-filled-tonal-button>`}</span>`)}
        <p class="m3-body">The topics, roles, tasks, goals and persona hypotheses of this site, in one file. Download it, change it (by hand or with an AI
          assistant) and upload it again. Changes made under Goals, Page mapping and Tasks stay on top of it.</p>
        ${this.uploadOpen?t`<div class="m3-upload-area">${this.uploadBody(n)}
          <div class="m3-actions start"><md-text-button @click=${()=>{this.uploadOpen=!1,this.answer=``,this.result=null}}>Cancel</md-text-button></div></div>`:e}
      </section>
      ${b(n,this.followup)}
      ${y(n,e=>this.restore(e))}
      <section class="m3-card">${i(`web`,`Page list and first prompt`)}
        ${this.pagesBody(n)}
        <div class="m3-actions start"><md-text-button @click=${()=>this.copyPrompt(n)}>Copy the setup prompt again</md-text-button>
          <md-text-button @click=${()=>p(`/api/sites/template`)}>Download the empty template</md-text-button></div>
      </section>
      ${n.builtin?e:t`<div class="m3-actions start"><md-text-button @click=${()=>this.removeSite(n)}>Remove this site</md-text-button></div>`}`}render(){return this.item===`new`?this.newPage():this.item?this.sitePage():this.listPage()}};customElements.define(`uxa-sites`,S);export{S as UxaSites,x as openSite};