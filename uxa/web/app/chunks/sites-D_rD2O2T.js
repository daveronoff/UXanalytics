import{F as e,H as t,R as n}from"../shell.js";import"./outlined-button-LPBlF5NZ.js";import{n as r,t as i}from"./api-CQKtp3If.js";import"./filled-button-CYoe0gx5.js";import"./filled-tonal-button-CHhh_o48.js";import{a,n as o,o as s,s as c,t as l}from"./ui-CWNZ2aEw.js";import{a as u,n as d,r as f}from"./settings-ui-Dq5yIzxf.js";function p(e){let t=document.createElement(`a`);t.href=e,t.download=``,document.body.append(t),t.click(),t.remove()}function m(e,t){let n=URL.createObjectURL(new Blob([e],{type:`text/plain;charset=utf-8`})),r=document.createElement(`a`);r.href=n,r.download=t,document.body.append(r),r.click(),r.remove(),URL.revokeObjectURL(n)}async function h(e,t){try{await navigator.clipboard.writeText(e),window.uxaUI?.snackbar(t)}catch{window.uxaUI?.alert(`Could not copy`,`Your browser didn't allow copying. Download the prompt as a file instead.`)}}var g=e=>e==null?`–`:`${Math.round(e*100)}%`;function _(t,r,i,a,o){return n`<section class="m3-card m3-step ${i}" aria-label=${`Step ${t}: ${r}`}>
    <div class="m3-card-head"><span class="m3-step-num" aria-hidden="true">${i===`done`?s(`check`):t}</span><h2>${r}</h2></div>
    ${i===`open`?a:i===`done`&&o?n`<div class="m3-step-summary">${o}</div>`:e}
  </section>`}function v(t){let r=t.stats||{},i=Math.max(1,...(t.topics||[]).map(e=>e.pages));return n`<div class="m3-check-result" aria-live="polite">
    ${t.errors.length?n`<div class="m3-banner m3-card error">${s(`circle-alert`)}<div><p><strong>${t.errors.length} ${t.errors.length===1?`mistake`:`mistakes`} to fix before the file can be used</strong></p>
        <ul class="m3-msgs">${t.errors.map(e=>n`<li>${e}</li>`)}</ul>
        <md-text-button @click=${()=>h(`Please fix these problems in the setup file and answer with the complete corrected file only:\n- ${t.errors.join(`
- `)}`,`Copied. Paste it into the same AI chat.`)}>Copy as a request to the AI</md-text-button></div></div>`:n`<div class="m3-banner m3-card">${s(`circle-check`,`tone-positive`)}<p><strong>The file can be used.</strong> ${r.roles} roles, ${r.topics} topics, ${r.tasks} tasks,
        ${r.personas} persona hypotheses${r.pages?n`, and ${g(r.covered)} of the ${r.pages.toLocaleString(`en`)} pages in the page list get a topic`:``}.</p></div>`}
    ${t.warnings?.length?n`<div class="m3-banner m3-card">${s(`info`)}<div><p><strong>Worth a look</strong></p>
        <ul class="m3-msgs">${t.warnings.map(e=>n`<li>${e}</li>`)}</ul></div></div>`:e}
    ${t.topics?.length?n`<h3 class="m3-subhead">Pages per topic</h3>
      <div class="m3-table-wrap"><table class="m3-table m3-topic-table m3-card-table"><thead><tr><th>Topic</th><th>Stage</th><th class="num">Pages</th><th>Example</th></tr></thead>
        <tbody>${t.topics.map(e=>n`<tr class=${e.pages?``:`muted`}><td data-label="Topic">${e.topic}</td><td data-label="Stage">${e.stage}</td>
          <td class="num" data-label="Pages"><span class="m3-bar-cell"><span class="m3-mini-bar" style=${`width:${Math.round(e.pages/i*100)}%`}></span>${e.pages}</span></td>
          <td class="m3-path" data-label="Example">${e.examples[0]||`–`}</td></tr>`)}
        ${t.unmatched?.count?n`<tr class="m3-unmatched"><td data-label="Topic"><strong>No topic</strong></td><td data-label="Stage">–</td><td class="num" data-label="Pages">${t.unmatched.count}</td>
          <td class="m3-path" data-label="Example">${t.unmatched.examples.slice(0,3).join(`, `)}</td></tr>`:e}</tbody></table></div>`:e}
  </div>`}function y(t,r){let i=a(),c=t.versions||[];return c.length?n`<section class="m3-card">${o(`history`,`Versions`)}
    <ul class="m3-list divided">${c.map((a,o)=>n`<li class="m3-list-item">
      <span class="m3-lead">${o===0?s(`circle-check`,`tone-positive`):s(`history`)}</span>
      <div class="m3-list-text"><div class="m3-list-headline">Version ${a.n}${o===0?`, in use`:``} · ${a.note}</div>
        <div class="m3-list-supporting">${i.fmtDateTime(a.at)} by ${a.by} · ${a.stats.topics} topics, ${a.stats.tasks} tasks, ${a.stats.personas} personas${a.stats.covered==null?``:`, ${g(a.stats.covered)} of pages covered`}</div></div>
      <span class="m3-row-actions">
        <md-text-button @click=${()=>p(`/api/sites/${t.id}/setup.yaml?v=${a.n}`)}>Download</md-text-button>
        ${o===0?e:n`<md-text-button @click=${()=>r(a.n)}>Use again</md-text-button>`}</span>
    </li>`)}</ul></section>`:e}function b(t,r){if(!r)return e;let i=!r.visited_count&&!r.sitemap_count;return n`<section class="m3-card">${o(`search-x`,`Pages without a topic`)}
    ${i?n`<p class="m3-body">${r.sitemap_pages?`Every visited page and every page in the page list matches a rule.`:`Every page visited in the last 30 days matches a rule.`} Nothing to add.</p>`:n`<p class="m3-body">${r.visited_count?n`<strong>${r.visited_count} visited ${r.visited_count===1?`page`:`pages`}</strong> in the last 30 days`:``}${r.visited_count&&r.sitemap_count?` and `:``}${r.sitemap_count?n`<strong>${r.sitemap_count} of ${r.sitemap_pages.toLocaleString(`en`)} pages</strong> in the page list`:``} match no page rule,
        so the analysis can't tell what they are about. The follow-up prompt hands the current file and these pages to your AI assistant, which answers with an updated file to upload above.</p>
      <div class="m3-grid-2">
        ${r.visited.length?n`<div><h3 class="m3-subhead">Most visited</h3><ul class="m3-path-list">${r.visited.slice(0,8).map(e=>n`<li><span class="m3-path">${e.path}</span><span class="m3-hint">${e.visits} visits</span></li>`)}</ul></div>`:e}
        ${r.sitemap_unmatched.length?n`<div><h3 class="m3-subhead">From the page list</h3><ul class="m3-path-list">${r.sitemap_unmatched.slice(0,8).map(e=>n`<li><span class="m3-path">${e}</span></li>`)}</ul></div>`:e}
      </div>
      <div class="m3-actions start"><md-filled-tonal-button @click=${()=>h(r.prompt,`Follow-up prompt copied. Paste it into your AI assistant.`)}><span slot="icon">${s(`content-copy`)}</span>Copy the follow-up prompt</md-filled-tonal-button>
        <md-text-button @click=${()=>m(r.prompt,`${t.id}-followup-prompt.txt`)}>Download it</md-text-button></div>`}
  </section>`}function x(e,t=`overview`){document.cookie=`uxa_site=${encodeURIComponent(e)}; path=/; max-age=34560000; samesite=lax`,location.assign(`/${t===`overview`?``:t}`)}var S=class extends l{constructor(...e){super(...e),this.live=null,this.draft=null,this.error=``,this.site=null,this.form={name:``,domain:``,sitemap:``,sitemapEdited:!1},this.busy=``,this.answer=``,this.result=null,this.pasting=!1,this.followup=null,this.uploadOpen=!1,this.loadedFor=``}static{this.properties={...l.properties,live:{state:!0},draft:{state:!0},error:{state:!0},site:{state:!0},form:{state:!0},busy:{state:!0},answer:{state:!0},result:{state:!0},pasting:{state:!0},followup:{state:!0},uploadOpen:{state:!0}}}connectedCallback(){super.connectedCallback(),this.release=f(this),this.load()}disconnectedCallback(){super.disconnectedCallback(),this.release?.()}get hasChanges(){return this.item===`new`?!!(this.form?.name||this.form?.domain||this.form?.sitemapEdited):!!(this.draft&&this.live)&&JSON.stringify(this.draft)!==JSON.stringify(this.live.ids)}updated(){(this.item||``)!==this.loadedFor&&this.load()}async load(){this.loadedFor=this.item||``,this.error=``,this.result=null,this.answer=``,this.followup=null,this.uploadOpen=!1;try{this.item?this.item!==`new`&&(this.site=await i(`/api/sites/${encodeURIComponent(this.item)}`),this.site.status===`active`&&(this.followup=await i(`/api/sites/${encodeURIComponent(this.item)}/followup`).catch(()=>null))):(this.live=await i(`/api/sites/live`),this.draft={...this.live.ids})}catch(e){this.error=e instanceof Error?e.message:String(e)}}get sites(){return t()?.me()?.sites||[]}siteRow(t){let r=t.status===`active`?t.demo?`demo data`:`own data`:`setup not finished`;return n`<li class="m3-list-item">
      <span class="m3-lead">${s(`web`)}</span>
      <div class="m3-list-text"><div class="m3-list-headline">${t.name}${t.current?`, shown now`:``}</div>
        <div class="m3-list-supporting">${[t.domain,r,t.builtin?`ships with the app`:``].filter(Boolean).join(` · `)}</div></div>
      <span class="m3-row-actions">
        <md-text-button @click=${()=>this.go(`sites`,`all`,null,t.id)}>${t.status===`active`?`Setup file`:`Continue setup`}</md-text-button>
        ${t.current||t.status!==`active`?e:n`<md-text-button @click=${()=>x(t.id)}>Open</md-text-button>`}
      </span>
    </li>`}listPage(){return n`${c(`Sites`,`Every website this app analyses. Switch between them with the site name in the top bar.`,n`<md-filled-button @click=${()=>this.go(`sites`,`all`,null,`new`)}><span slot="icon">${s(`add`)}</span>Add site</md-filled-button>`)}
      <section class="m3-card">${o(`web`,`Sites`)}
        <ul class="m3-list divided">${this.sites.map(e=>this.siteRow(e))}</ul>
        <p class="m3-note">Each site keeps its own visits, goals, page mapping, tasks, personas and audit log. Accounts are shared:
          under Users you can limit an account to some sites, with a role per site.</p></section>
      ${this.liveCard()}`}liveCard(){let t=this.sites.find(e=>e.current);if(this.error)return this.errorCard();let r=this.live,i=this.draft;if(!r||!i)return n`<p class="m3-supporting">Loading…</p>`;let a=JSON.stringify(i)!==JSON.stringify(r.ids),c=(e,t,r,a)=>n`<label class="m3-field"><span>${t}</span>
      <input .value=${i[e]||``} placeholder=${r||``} spellcheck="false" autocomplete="off" @input=${t=>{this.draft={...this.draft,[e]:u(t)}}}>
      <span class="m3-field-hint">${r&&!i[e]?`From the server variables: ${r}`:a}</span></label>`,l=r.mouseflow,d=r.ga4;return n`<section class="m3-card">${o(`link`,`Live sources for ${t?.name||`this site`}`)}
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
          ${l.credentials?e:n`<div class="m3-list-supporting">The server has no MOUSEFLOW_EMAIL and MOUSEFLOW_API_KEY yet.</div>`}</div></li>
        <li class="m3-list-item"><span class="m3-lead ${d.configured?`tone-positive`:``}">${s(d.configured?`circle-check`:`info`)}</span>
          <div class="m3-list-text"><div class="m3-list-headline">GA4 BigQuery ${d.configured?`is set up for this site`:`is not set up for this site`}</div></div></li>
      </ul>
      ${a?n`<div class="m3-actions"><md-text-button @click=${()=>{this.draft={...r.ids}}}>Discard</md-text-button>
        <md-filled-button @click=${()=>this.saveLive()}>Save</md-filled-button></div>`:e}
    </section>`}async saveLive(){try{let e=await r(`PUT`,`/api/sites/live`,this.draft);this.live=e,this.draft={...e.ids},window.uxaUI?.snackbar(`Saved. The next sync uses these sources.`)}catch(e){d(`Could not save the live sources`,e)}}errorCard(){return n`<section class="m3-card m3-banner error">${s(`circle-alert`)}<p>${this.error}</p>
      <md-text-button @click=${()=>this.load()}>Try again</md-text-button></section>`}newPage(){let t=this.form,r=e=>{this.form={...this.form,...e}},i=e=>{let n=u(e).trim().replace(/^https?:\/\//,``).split(`/`)[0];r({domain:u(e),...t.sitemapEdited?{}:{sitemap:n?`https://${n.startsWith(`www.`)||n.split(`.`).length>2?n:`www.${n}`}/sitemap.xml`:``}})},a=n`<md-text-button @click=${()=>this.go(`sites`,`all`)}><span slot="icon">${s(`arrow-back`)}</span>All sites</md-text-button>`;return n`${c(`Add a site`,`The app reads the site's page list, then gives you a template and a prompt for any AI assistant to fill it in.`,a)}
      ${_(1,`Name and address`,`open`,n`<form class="m3-site-form" @submit=${e=>{e.preventDefault(),this.create()}}>
        <div class="m3-grid-3">
          <label class="m3-field"><span>Name, as the app shows it</span><input required maxlength="80" .value=${t.name} placeholder="Kids book shop"
            @input=${e=>r({name:u(e)})}></label>
          <label class="m3-field"><span>Domain</span><input required .value=${t.domain} placeholder="shop.example.com" spellcheck="false" autocomplete="off"
            @input=${i}><span class="m3-field-hint">Without https:// and without a path</span></label>
          <label class="m3-field"><span>Sitemap address</span><input type="url" .value=${t.sitemap} placeholder="https://www.example.com/sitemap.xml" spellcheck="false"
            @input=${e=>r({sitemap:u(e),sitemapEdited:!0})}><span class="m3-field-hint">Usually listed in the site's robots.txt. A sitemap index works too.</span></label>
        </div>
        <div class="m3-actions"><md-filled-button type="submit" ?disabled=${!!this.busy}>${this.busy||`Create site and read its pages`}</md-filled-button></div>
      </form>`)}
      ${_(2,`Copy the prompt into an AI assistant`,`later`,e)}
      ${_(3,`Upload the answer and check it`,`later`,e)}`}async create(){this.busy=`Reading the sitemap…`;try{let e=await r(`POST`,`/api/sites`,{name:this.form.name,domain:this.form.domain,sitemap:this.form.sitemap});await t()?.refresh(``),this.form={name:``,domain:``,sitemap:``,sitemapEdited:!1},this.go(`sites`,`all`,null,e.id),e.sitemap_error&&window.uxaUI?.alert(`The site was added, but its sitemap could not be read`,`${e.sitemap_error} You can paste the page list in the next step.`)}catch(e){d(`Could not add the site`,e)}finally{this.busy=``}}pagesBody(e){let t=e.pages;return n`
      ${t.count?n`<p class="m3-body"><strong>${t.count.toLocaleString(`en`)} pages</strong> from ${t.source===`pasted list`?`a pasted list`:n`<code>${t.source}</code>`}.
          The prompt lists them by section, so the AI writes rules for the pages that really exist.</p>
        <div class="m3-chips-inline tight">${t.sections.slice(0,10).map(([e,t])=>n`<span class="m3-chip-static">${e} <span class="m3-count-sm">${t}</span></span>`)}</div>`:n`<p class="m3-body">No page list yet. Without it the AI has to guess the site's addresses, and fewer pages get a topic.</p>`}
      ${this.pasting===`list`?n`<form class="m3-paste" @submit=${e=>{e.preventDefault(),this.readPages(e.target.querySelector(`textarea`).value,``)}}>
          <label class="m3-field"><span>Paste the sitemap XML, or one page address per line</span><textarea rows="6" spellcheck="false"></textarea></label>
          <div class="m3-actions"><md-text-button type="button" @click=${()=>{this.pasting=!1}}>Cancel</md-text-button>
            <md-filled-tonal-button type="submit">Use this list</md-filled-tonal-button></div></form>`:this.pasting===`sitemap`?n`<form class="m3-inline-form" @submit=${e=>{e.preventDefault(),this.readPages(``,e.target.querySelector(`input`).value)}}>
          <label class="m3-field grow"><span>Sitemap address</span><input type="url" required spellcheck="false"
            .value=${t.source?.startsWith(`http`)?t.source:`https://${e.domain}/sitemap.xml`}></label>
          <md-text-button type="button" @click=${()=>{this.pasting=!1}}>Cancel</md-text-button>
          <md-filled-tonal-button type="submit" ?disabled=${!!this.busy}>${this.busy?`Reading…`:`Read it`}</md-filled-tonal-button></form>`:n`<div class="m3-actions start">
          <md-text-button @click=${()=>{this.pasting=`sitemap`}}>Read ${t.count?`another`:`a`} sitemap</md-text-button>
          <md-text-button @click=${()=>{this.pasting=`list`}}>Paste a page list</md-text-button></div>`}`}async readPages(e,t){this.busy=`Reading the pages…`;try{this.site=await r(`POST`,`/api/sites/${this.site.id}/pages`,{pages:e,sitemap:t}),this.pasting=!1,window.uxaUI?.snackbar(`${this.site.pages.count} pages read`)}catch(e){d(`Could not read the page list`,e)}finally{this.busy=``}}promptBody(e){return n`<p class="m3-body">Copy the prompt and paste it into Claude, Gemini or ChatGPT (one that can browse the web gives better results).
        It holds the template and the site's page list. The AI answers with the filled-in file. Nothing is sent to an AI from here.</p>
      <div class="m3-actions start">
        <md-filled-button @click=${()=>this.copyPrompt(e)}><span slot="icon">${s(`content-copy`)}</span>Copy the prompt</md-filled-button>
        <md-outlined-button @click=${()=>this.copyPrompt(e,!0)}><span slot="icon">${s(`download`)}</span>Download the prompt</md-outlined-button>
        <md-text-button @click=${()=>p(`/api/sites/template`)}>Download the empty template</md-text-button>
      </div>
      <p class="m3-note">Tip: you can also fill in the template yourself, or change the AI's answer before you upload it.</p>`}async copyPrompt(e,t=!1){try{let{prompt:n}=await i(`/api/sites/${e.id}/prompt`);t?m(n,`${e.id}-setup-prompt.txt`):await h(n,`Prompt copied. Paste it into your AI assistant.`)}catch(e){d(`Could not make the prompt`,e)}}uploadBody(t){return n`<p class="m3-body">Paste the AI's whole answer (the code block is found by itself) or upload the file. The app checks it first and
        explains any mistake; you can then ask the AI to fix them, or fix them here.</p>
      <label class="m3-field"><span>The filled-in setup file</span>
        <textarea class="m3-yaml" rows="12" spellcheck="false" .value=${this.answer} @input=${e=>{this.answer=u(e),this.result=null}}
          placeholder="site:&#10;  name: …"></textarea></label>
      <div class="m3-actions start">
        <md-filled-tonal-button ?disabled=${!this.answer.trim()||!!this.busy} @click=${()=>this.check()}>${this.busy===`check`?`Checking…`:`Check the file`}</md-filled-tonal-button>
        <span class="m3-file"><md-text-button @click=${e=>e.currentTarget.parentElement.querySelector(`input[type=file]`).click()}><span slot="icon">${s(`upload`)}</span>Upload a file</md-text-button>
          <input type="file" class="sr-only" tabindex="-1" aria-hidden="true" accept=".yaml,.yml,.txt,.md,text/plain"
            @change=${async e=>{let t=e.target.files?.[0];t&&(this.answer=await t.text(),this.result=null,this.check())}}></span>
        ${this.result?.ok?n`<md-filled-button ?disabled=${!!this.busy} @click=${()=>this.activate()}>${this.busy===`use`?`Saving…`:t.status===`active`?`Use this version`:`Use it and start the site`}</md-filled-button>`:e}
      </div>
      ${this.result?v(this.result):e}`}async check(){this.busy=`check`;try{this.result=await r(`POST`,`/api/sites/${this.site.id}/check`,{content:this.answer})}catch(e){d(`Could not check the file`,e)}finally{this.busy=``}}async activate(){this.busy=`use`;try{let e=await r(`POST`,`/api/sites/${this.site.id}/setup`,{content:this.answer,note:this.site.status===`active`?`Uploaded`:`First version`}),n=this.site.status!==`active`;this.site=e.site,this.answer=``,this.result=null,this.uploadOpen=!1,await t()?.refresh(`Rebuilding the analysis with the new setup…`),this.followup=await i(`/api/sites/${this.site.id}/followup`).catch(()=>null),window.uxaUI?.snackbar(n?`${this.site.name} is ready. Switch to it in the top bar.`:`Version ${e.version.n} is in use`,n?{action:`Open`,onAction:()=>x(this.site.id)}:void 0)}catch(e){e.check&&(this.result=e.check),d(`The file was not used`,e)}finally{this.busy=``}}async restore(e){if(await window.uxaUI?.confirm({icon:`history`,title:`Use version ${e} again?`,text:`It becomes a new version, and the analysis is rebuilt with it. Nothing is lost: the current version stays in the list.`,confirm:`Use version `+e}))try{let n=await r(`POST`,`/api/sites/${this.site.id}/versions/${e}/restore`);this.site=n.site,await t()?.refresh(`Rebuilding the analysis…`),window.uxaUI?.snackbar(`Version ${e} is in use again, as version ${n.version.n}`)}catch(e){d(`Could not use that version`,e)}}async removeSite(e){if(await window.uxaUI?.confirm({icon:`delete`,title:`Remove ${e.name}?`,text:`The site disappears from the app for everyone. Its files and data are moved aside on the server, not deleted, so an admin can bring them back.`,confirm:`Remove`}))try{await r(`DELETE`,`/api/sites/${e.id}`),await t()?.refresh(``),window.uxaUI?.snackbar(`${e.name} removed`),this.go(`sites`,`all`)}catch(e){d(`Could not remove the site`,e)}}sitePage(){let t=this.site,r=n`<md-text-button @click=${()=>this.go(`sites`,`all`)}><span slot="icon">${s(`arrow-back`)}</span>All sites</md-text-button>`;if(this.error)return n`${c(`Site`,void 0,r)}${this.errorCard()}`;if(!t||t.id!==this.item)return n`${c(`Site`,void 0,r)}<p class="m3-supporting">Loading…</p>`;let i=t.status===`active`,a=t.persistent?e:n`<section class="m3-card m3-banner">${s(`circle-alert`)}<p><strong>This server has no permanent storage.</strong>
      Sites added here and their setup files are lost at the next deploy. Attach a volume to the service to keep them.</p></section>`;if(!i){let i=t.pages.count>0;return n`${c(`Set up ${t.name}`,`${t.domain} · the site starts once its setup file passes the check.`,r)}${a}
        ${_(1,`Name and address`,`done`,e,n`<p class="m3-body">${t.name} · ${t.domain}</p>`)}
        ${_(2,`Page list`,i?`done`:`open`,this.pagesBody(t),this.pagesBody(t))}
        ${_(3,`Copy the prompt into an AI assistant`,`open`,this.promptBody(t))}
        ${_(4,`Upload the answer and check it`,`open`,this.uploadBody(t))}
        <div class="m3-actions start"><md-text-button @click=${()=>this.removeSite(t)}>Remove this site</md-text-button></div>`}return n`${c(t.name,n`${t.domain}${t.builtin?` · ships with the app`:``}${t.overridden?`, setup changed here`:``}`,r)}${a}
      <section class="m3-card">${o(`file-text`,`Setup file`,n`<span class="m3-head-actions">
          <md-outlined-button @click=${()=>p(`/api/sites/${t.id}/setup.yaml`)}><span slot="icon">${s(`download`)}</span>Download</md-outlined-button>
          ${this.uploadOpen?e:n`<md-filled-tonal-button @click=${()=>{this.uploadOpen=!0}}><span slot="icon">${s(`upload`)}</span>Upload a new version</md-filled-tonal-button>`}</span>`)}
        <p class="m3-body">The topics, roles, tasks, goals and persona hypotheses of this site, in one file. Download it, change it (by hand or with an AI
          assistant) and upload it again. Changes made under Goals, Page mapping and Tasks stay on top of it.</p>
        ${this.uploadOpen?n`<div class="m3-upload-area">${this.uploadBody(t)}
          <div class="m3-actions start"><md-text-button @click=${()=>{this.uploadOpen=!1,this.answer=``,this.result=null}}>Cancel</md-text-button></div></div>`:e}
      </section>
      ${b(t,this.followup)}
      ${y(t,e=>this.restore(e))}
      <section class="m3-card">${o(`web`,`Page list and first prompt`)}
        ${this.pagesBody(t)}
        <div class="m3-actions start"><md-text-button @click=${()=>this.copyPrompt(t)}>Copy the setup prompt again</md-text-button>
          <md-text-button @click=${()=>p(`/api/sites/template`)}>Download the empty template</md-text-button></div>
      </section>
      ${t.builtin?e:n`<div class="m3-actions start"><md-text-button @click=${()=>this.removeSite(t)}>Remove this site</md-text-button></div>`}`}render(){return this.item===`new`?this.newPage():this.item?this.sitePage():this.listPage()}};customElements.define(`uxa-sites`,S);export{S as UxaSites,x as openSite};