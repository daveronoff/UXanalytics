import{C as e,S as t,_ as n,at as r,g as i,h as a,lt as o,ot as s,pt as c,w as l}from"../shell.js";import"./filled-button-jMLGjFOm.js";import"./filled-tonal-button-DtF-La0l.js";import"./outlined-button-D3yGoJ2V.js";import"./outlined-text-field-CYY-ucl9.js";var u=`<script>
(function () {
  var tries = 0;
  (function setGaClientId() {
    var m = document.cookie.match(/(?:^|; )_ga=([^;]+)/);
    if (m) {
      window._mfq = window._mfq || [];
      window._mfq.push(["setVariable", "ga_client_id", decodeURIComponent(m[1])]);
    } else if (tries++ < 20) {
      setTimeout(setGaClientId, 500);   // GA may set the cookie a moment later
    }
  })();
})();
<\/script>`;function d(n){let r=n.link_import||{},i=!!r.running,a=t();return o`<form class="m3-link-import" data-link-form=${n.id} @submit=${e=>e.preventDefault()}>
    <div class="m3-link-row">
      <md-outlined-text-field label="Google Drive share link" type="url" inputmode="url" autocomplete="off"
        placeholder="https://drive.google.com/file/d/…" ?disabled=${i} data-link-input=${n.id}></md-outlined-text-field>
      <md-outlined-button type="submit" data-import-link=${n.id} ?disabled=${i}><span slot="icon">${e(`link`)}</span>Import</md-outlined-button>
    </div>
    ${i?o`<p class="m3-note" role="status">${e(`refresh`,`sm`)} Importing${r.file?` ${r.file}`:``}: ${a.num(r.mb||0)}${r.total_mb?` of ${a.num(r.total_mb)}`:``} MB read. You can keep working.</p>`:r.step===`done`&&!r.ok?o`<p class="m3-note m3-inline-note" role="status">${e(`triangle-alert`,`sm`)} ${r.error}</p>`:o`<p class="m3-note">Share the file as “Anyone with the link” (Viewer). The server reads it directly, without saving it, keeps a sample of about 30,000 visits, and doesn't store the link. Unshare the file afterwards.</p>`}
  </form>`}function f(e){let n=t(),r=e&&e.days?Math.round(100*e.days_done/e.days):0,i=e?e.step===`analysing`?`Adding ${n.num(e.recordings)} recordings to the analysis…`:`Day ${e.days_done} of ${e.days} · ${n.num(e.recordings)} recordings so far`:`Starting…`;return o`<div class="m3-live-progress"><div class="m3-progress" role="progressbar" aria-label="Mouseflow pull" aria-valuenow=${r} aria-valuemin="0" aria-valuemax="100">
    <span style="width:${Math.max(r,2)}%"></span></div><p class="m3-supporting" aria-live="polite">${i}</p></div>`}function p(e,n){let r=t(),i=n?.ok?n.coverage:null,a=e.pending;if(!i&&!a)return s;let c=a?Math.round((Date.parse(a.until)-Date.parse(a.since))/864e5)+1:0,l=i&&!i.sample&&i.pulled>=i.reported;return o`<div><dt>Recordings</dt><dd>${i?l?o`${r.num(i.pulled)} <span class="m3-hint">all Mouseflow has</span>`:o`${r.num(i.pulled)} <span class="m3-hint">of ${r.num(i.reported)}${i.sample?`, ${r.num(i.sample)} a day`:``}</span>`:s}
    ${a?o`<p class="m3-hint">${r.num(c)} older ${c===1?`day`:`days`} still to load. The next pull carries on.</p>`:s}</dd></div>`}function m(n){let r=t(),i=n.last,a=!n.running&&i&&!i.ok,c=n.running?o`<span class="m3-status available">${e(`cloud-sync`,`sm`)}Pulling…</span>`:a?o`<span class="m3-status error">${e(`circle-alert`,`sm`)}Needs attention</span>`:i?s:o`<span class="m3-status">${e(`circle`,`sm`)}Not pulled yet</span>`,l=n.website?.name||n.website?.domain||`Website not checked yet`,u=n.calls_this_month||0,d=n.monthly_quota||1,m=Math.min(100,100*u/d);return o`<section class="m3-live" aria-label="Mouseflow live API">
    <div class="m3-live-head"><div><h4 class="m3-live-title">Pulled from Mouseflow</h4>
      <p class="m3-live-source">Live API, ${String(n.region).toUpperCase()} · every night and on demand</p></div>${c}</div>
    <dl class="m3-facts">
      <div><dt>Website</dt><dd>${l}</dd></div>
      <div><dt>Last pull</dt><dd>${i?r.fmtDateTime(i.at):`Never`}</dd></div>
      ${p(n,i)}
      <div><dt>API calls this month</dt><dd>${r.num(u)} <span class="m3-hint">of ${r.num(d)}</span>
        <div class="m3-meter" role="meter" aria-label="API calls used this month" aria-valuenow=${u} aria-valuemin="0" aria-valuemax=${d}
          aria-valuetext=${`${r.num(u)} of ${r.num(d)}`}><span style="width:${m}%"></span></div></dd></div>
    </dl>
    ${n.running?f(n.progress):s}
    ${a?o`<div class="m3-live-error">${e(`circle-alert`,`sm`)}<div><p>${i.error}</p>
      ${i.detail?o`<details class="m3-live-detail"><summary>Details</summary><pre>${i.detail}</pre></details>`:s}</div></div>`:s}
    <div class="m3-actions">
      <md-filled-tonal-button data-mf-sync ?disabled=${n.running}><span slot="icon">${e(`cloud-sync`,``,!1)}</span>Pull now</md-filled-tonal-button>
      <md-outlined-button data-mf-test>Test connection</md-outlined-button>
    </div></section>`}function h(n){let r=t(),i=n.configured?n.last:null,a=i?.ok&&i.recordings||0,c=i?.with_ga_client_id||0,l=i?.joined_to_ga4_visits||0,d=a?c===0?`missing`:l===0?`nomatch`:`ok`:`unknown`,f=d===`ok`?`${r.num(l)} of ${r.num(a)} recordings linked`:d===`unknown`?`shows after the next pull`:d===`nomatch`?`ids arrive, no GA visits to match yet`:`not set up yet`;return o`<details class="m3-expand m3-ga-link"><summary>${e(d===`ok`?`circle-check`:`link`,`sm`)}
      <span class="m3-expand-label">Match with Google Analytics visits <span class="m3-hint">Optional, ${f}</span></span>${e(`arrow-drop-down`,`m3-chevron`)}</summary>
    <p class="m3-supporting">The recordings above come from Mouseflow either way. Matched, a recording's rage clicks and errors count for the same visit,
      persona and task as its Google Analytics data, instead of as a separate visit.
      ${a?o`In the last pull, <strong>${r.num(c)} of ${r.num(a)}</strong> recordings carried the GA client id and <strong>${r.num(l)}</strong>
        were matched to their Google Analytics visit.`:s}
      ${d===`nomatch`?` The ids arrive, but no matching Google Analytics visit is in the app yet: connect the GA4 BigQuery export or upload a GA4 export.`:``}</p>
    ${d===`ok`?s:o`<h5 class="m3-overline">How to set it up</h5>
      <ol class="m3-bullets">
        <li>In Google Tag Manager, add a tag of type <strong>Custom HTML</strong> with the code below, fired on <strong>All Pages</strong>
          with the same consent condition as Mouseflow. Or paste it into the site template after the Mouseflow script.</li>
        <li>It reads Google Analytics' <code>_ga</code> cookie and sets it as the Mouseflow variable <code>ga_client_id</code>.</li>
        <li>New recordings carry it from then on. After the next pull, this row shows how many were matched.</li>
      </ol>
      <pre class="m3-code">${u}</pre>
      <div class="m3-actions"><md-outlined-button @click=${()=>navigator.clipboard.writeText(u).then(()=>window.uxaUI?.snackbar(`Code copied`))}>
        <span slot="icon">${e(`content-copy`)}</span>Copy the code</md-outlined-button></div>
      <p class="m3-note">The client id is a random number Google Analytics stores in the browser, not a name or e-mail address. The app turns it into the same
        keyed pseudonym as the visit and never stores it as it is.</p>`}
  </details>`}var g=`/api/admin/ai-key`,_=class extends r{constructor(...e){super(...e),this.on=!1,this.st=null,this.use=null,this.busy=``,this.note=null,this.editing=!1,this.asked=!1}static{this.properties={on:{type:Boolean},st:{state:!0},use:{state:!0},busy:{state:!0},note:{state:!0},editing:{state:!0}}}createRenderRoot(){return this}connectedCallback(){super.connectedCallback(),!this.asked&&c()?.can(`admin`)&&(this.asked=!0,this.load())}async load(){try{this.st=await a(g)}catch{this.st=null}try{this.use=await a(`/api/admin/ai-usage`)}catch{this.use=null}}async saveBudget(e){e.preventDefault();let t=this.querySelector(`md-outlined-text-field[data-ai-budget]`),n=Number((t?.value||``).replace(`,`,`.`));if(!Number.isFinite(n)||n<0)this.note={ok:!1,text:`Enter an amount in USD, such as 20.`};else{this.busy=`budget`,this.note=null;try{this.use=await i(`PUT`,`/api/admin/ai-budget`,{usd:n}),this.note={ok:!0,text:`Monthly budget set to $${n.toFixed(2)} per site.`}}catch(e){this.note={ok:!1,text:e instanceof Error?e.message:String(e)}}finally{this.busy=``}}}usage(){let e=this.use;if(!e)return s;let t=e=>`$${(e||0).toFixed(e>=1?2:3)}`;return o`<div class="uxa-ai-usage">
      <h5 class="m3-subhead">Use this month</h5>
      <dl class="m3-facts">
        <div><dt>All sites</dt><dd>${t(e.total_usd)}<div class="m3-hint">${e.calls} ${e.calls===1?`call`:`calls`} in ${e.month}</div></dd></div>
        ${e.sites.map(e=>o`<div><dt>${e.name}</dt><dd>${t(e.cost_usd)} of $${Number(e.budget_usd).toFixed(2)}
          <div class="m3-hint">${e.features.length?e.features.map(e=>`${e.label}: ${e.calls}× ${t(e.cost_usd)}`).join(` · `):`No calls yet`}</div></dd></div>`)}
      </dl>
      <form class="m3-link-import" @submit=${this.saveBudget}>
        <div class="m3-link-row">
          <md-outlined-text-field data-ai-budget label="Monthly budget per site (USD)" inputmode="decimal"
            value=${String(e.budgets?.default_usd??20)} ?disabled=${!!this.busy}></md-outlined-text-field>
          <md-outlined-button type="submit" ?disabled=${!!this.busy}>${this.busy===`budget`?`Saving…`:`Save budget`}</md-outlined-button>
        </div>
        <p class="m3-note">Costs are worked out from Anthropic's list prices and the tokens of each call; your Anthropic invoice is what counts.
          When a site reaches its budget, its AI features pause until the next month.</p>
      </form>
    </div>`}get field(){return this.querySelector(`md-outlined-text-field[data-ai-key]`)}async saveKey(e){e.preventDefault();let t=(this.field?.value||``).trim();if(!t)this.note={ok:!1,text:`Paste the key first.`};else{this.busy=`save`,this.note=null;try{let e=await i(`PUT`,g,{key:t});this.field&&(this.field.value=``),this.st=e,this.editing=!1,this.note=e.test?.ok?{ok:!0,text:`Saved and checked with Anthropic. Claude is on.`}:{ok:!1,text:`Saved, but not checked: ${e.test?.error||`Anthropic could not be reached`}. Test it again later.`},await c()?.refresh(`Switching on drafting with Claude…`)}catch(e){this.note={ok:!1,text:e instanceof Error?e.message:String(e)}}finally{this.busy=``}}}async testKey(){this.busy=`test`,this.note=null;try{let e=await i(`POST`,`${g}/test`);this.note={ok:!0,text:e.note||`The key works${e.name?` (${e.name} is available)`:``}.`}}catch(e){this.note={ok:!1,text:e instanceof Error?e.message:String(e)}}finally{this.busy=``}}async removeKey(){if(await window.uxaUI?.confirm({title:`Remove the Claude API key?`,icon:`key`,text:this.st?.env_fallback?`The app then uses the key set on the server (ANTHROPIC_API_KEY).`:`Claude switches off: new drafts are written by rules and no new weekly briefings are written. What you already have stays.`,confirm:`Remove`})){this.busy=`remove`,this.note=null;try{this.st=await i(`DELETE`,g),window.uxaUI?.snackbar(`Claude API key removed`),await c()?.refresh(`Updating drafting…`)}catch(e){this.note={ok:!1,text:e instanceof Error?e.message:String(e)}}finally{this.busy=``}}}render(){let n=t(),r=this.st,i=!!c()?.can(`admin`),a=this.on?`Claude is on`:`Claude is off`,l=this.on?`Persona drafts for unexplained groups, and the weekly briefing on the Overview`:i?`Drafts are written by rules and there is no weekly briefing. Add a Claude API key to switch Claude on.`:`Drafts are written by rules and there is no weekly briefing. An admin can add a Claude API key.`,u=[];i&&r&&(u.push([`API key`,r.source===`admin`?o`<code>sk-ant-…${r.last4}</code><div class="m3-hint">Saved in the app, encrypted</div>`:r.unreadable?o`Can't be read<div class="m3-hint">The server's secret changed. Save the key again.</div>`:r.source===`env`?o`From the server<div class="m3-hint">ANTHROPIC_API_KEY</div>`:`None`]),r.saved&&r.set_at&&u.push([`Saved`,o`${n.fmtDateTime(r.set_at)}${r.set_by?o`<div class="m3-hint">by ${r.set_by}</div>`:s}`]),r.source===`admin`&&r.env_fallback&&u.push([`Fallback`,o`ANTHROPIC_API_KEY<div class="m3-hint">Used if you remove the key here</div>`]));let d=!!r&&(r.source===`admin`||r.source===`env`),f=i&&r&&(this.editing||r.source!==`admin`);return o`<section class="m3-live" aria-label="AI with Claude: status">
      <div class="m3-live-head"><div><h4 class="m3-live-title">${a}</h4><p class="m3-live-source">${l}</p></div></div>
      ${u.length?o`<dl class="m3-facts">${u.map(([e,t])=>o`<div><dt>${e}</dt><dd>${t}</dd></div>`)}</dl>`:s}
      ${f?o`<form class="m3-link-import" @submit=${this.saveKey}>
          <div class="m3-link-row">
            <md-outlined-text-field data-ai-key label=${r.source===`admin`?`New Claude API key`:`Claude API key`} type="password"
              autocomplete="off" spellcheck="false" placeholder="sk-ant-…" ?disabled=${!!this.busy}></md-outlined-text-field>
            <md-filled-tonal-button type="submit" ?disabled=${!!this.busy}><span slot="icon">${e(`key`,``,!1)}</span>${this.busy===`save`?`Checking…`:`Save key`}</md-filled-tonal-button>
            ${this.editing?o`<md-text-button type="button" @click=${()=>{this.editing=!1}}>Cancel</md-text-button>`:s}
          </div>
          <p class="m3-note">Create a key in the Claude Console under API keys. The key is checked with Anthropic, then stored encrypted on the server.
            Nobody can see it again here, only its last 4 characters.</p>
        </form>`:s}
      ${i&&d&&!this.editing?o`<div class="m3-actions">
          <md-outlined-button @click=${this.testKey} ?disabled=${!!this.busy}><span slot="icon">${e(`circle-check`,``,!1)}</span>${this.busy===`test`?`Testing…`:`Test key`}</md-outlined-button>
          ${r.source===`admin`?o`
            <md-text-button @click=${()=>{this.editing=!0,this.note=null}} ?disabled=${!!this.busy}>Replace key</md-text-button>
            <md-text-button @click=${this.removeKey} ?disabled=${!!this.busy}>Remove key</md-text-button>`:s}
        </div>`:s}
      ${i&&(d||this.on)&&!this.editing?this.usage():s}
      ${this.note?o`<p class="m3-note m3-inline-note" role="status">${e(this.note.ok?`circle-check`:`triangle-alert`,`sm`)}<span>${this.note.text}</span></p>`:s}
    </section>`}};customElements.define(`uxa-ai-key-panel`,_);var v={connected:`circle-check`,available:`circle`,planned:`clock`},y=[[`connected`,`Connected`,`Data from these sources is in the analysis`],[`available`,`Available`,`Implemented: try them with demo data, upload an export, or set up credentials`],[`planned`,`Planned`,`Described, not implemented yet`]],b={persona_cards:`What your sedcards add`,file_import:`What a file import adds`},x=e=>e.currentTarget.parentElement.querySelector(`input[type=file]`).click(),S=class extends n{render(){let t=this.data;if(!t)return s;let n=t.connectors,r=t.data_mode===`uploaded`,i=n.filter(e=>e.status===`connected`).length;return o`
      ${l(`Connectors`,`${i} of ${n.length} connected. Google Analytics is the base; each further source makes specific assumptions more certain.`)}
      ${t.has_demo===!1?o`<section class="m3-card m3-banner">${e(`database`)}<p>${t.metrics?.visitors?o`<strong>You're looking at this site's own data.</strong> Upload more files below, or set up a live source under Setup › Sites.`:o`<strong>This site has no data yet.</strong> Upload an export from Google Analytics or Mouseflow below, or set up a live source
            under Setup › Sites. The first day with data fills every page.`}</p></section>`:r?o`<section class="m3-card m3-banner tonal">${e(`database`)}<p><strong>You're looking at your uploaded data.</strong>
          The demo data is switched off. Upload more files below, or go back to the demo data, which removes everything you uploaded.</p>
          <md-text-button data-reset-demo>Back to demo data</md-text-button></section>`:o`<section class="m3-card m3-banner">${e(`info`)}<p>You're looking at demo data. Connectors that are implemented can be tried with demo data first:
          the whole analysis is rebuilt as if the source were connected. Connectors whose tool can export data also take a file, and your first file with visits replaces the demo data.</p></section>`}
      ${y.map(([e,t,i])=>{let a=n.filter(t=>t.status===e);return a.length?o`<section class="m3-conn-section" aria-labelledby=${`sec-${e}`}>
          <div class="m3-section-head"><h2 class="m3-section-title" id=${`sec-${e}`}>${t} <span class="m3-count">${a.length}</span></h2><p class="m3-supporting">${i}</p></div>
          <div class="m3-conn-grid">${a.map(e=>this.card(e,r))}</div></section>`:s})}`}card(n,r){let i=n.uploads||[],a=!(!n.demo_source||n.required||r||i.length||this.data?.has_demo===!1),c=!!n.live?.configured,l=n.status===`planned`,u=n.name.replace(/ \(.*\)$/,``),f=n.link_import||{},p=!!f.running||f.step===`done`&&!f.ok;return o`<article class="m3-card m3-conn ${n.status}" id=${`conn-${n.id}`}>
      <header class="m3-conn-head"><span class="m3-icon-box">${e(n.icon)}</span>
        <div class="m3-list-text"><h3 class="m3-conn-name">${n.name}</h3><div class="m3-list-supporting">${n.category}</div></div>
        <span class="m3-status ${n.status}">${e(v[n.status],`sm`)}${t().cap(n.status)}${n.mode?`, ${n.mode}`:``}</span></header>
      ${l?o`<p class="m3-supporting m3-conn-lead">${n.helps[0]}.</p>`:c?m(n.live):n.id===`ai_drafts`?o`<uxa-ai-key-panel ?on=${n.status===`connected`}></uxa-ai-key-panel>`:this.panel(n,i,a)}
      <div class="m3-expanders">
        ${n.live?h(n.live):s}
        ${this.row(`info`,b[n.id]||`What ${u} ${l?`would add`:`adds`}`,s,this.about(n))}
        ${this.row(`shield-check`,`Setup and privacy`,s,o`<ul class="m3-bullets">${n.setup.map(e=>o`<li>${e}</li>`)}</ul><p class="m3-note">${n.privacy}</p>`)}
        ${n.export?this.row(`download`,c?`Upload an export instead`:`How to export`,s,o`
          <ol class="m3-bullets">${n.export.how.map(e=>o`<li>${e}</li>`)}</ol>
          <p class="m3-note">Files: ${n.export.accept.replace(/\./g,``).replace(/,/g,`, `).toUpperCase()}. Everything goes through the same consent check and pseudonymisation as a live connection.</p>
          ${c?o`<div class="m3-actions">${this.upload(n,!1)}</div>`:s}`):s}
        ${n.export?.link?this.row(`link`,`Import from a Google Drive link`,o`<span class="m3-hint">${f.running?`Importing…`:`For files too large to upload`}</span>`,d(n),p):s}
      </div>
    </article>`}row(t,n,r,i,a=!1){return o`<details class="m3-expand" ?open=${a||s}><summary>${e(t,`sm`)}
        <span class="m3-expand-label">${n}${r}</span>${e(`arrow-drop-down`,`m3-chevron`)}</summary>
      <div class="m3-expand-body">${i}</div></details>`}about(e){return o`<div class="m3-conn-cols">
        <div><h4 class="m3-overline">Adds</h4><ul class="m3-bullets">${e.provides.map(e=>o`<li>${e}</li>`)}</ul></div>
        <div><h4 class="m3-overline">How it helps</h4><ul class="m3-bullets">${e.helps.map(e=>o`<li>${e}</li>`)}</ul></div>
      </div>
      <div><h4 class="m3-overline">Makes more certain</h4><div class="m3-chips-inline tight">${e.improves_labels.map(e=>o`<span class="m3-assist plain">${e}</span>`)}</div></div>`}upload(t,n){return o`<span class="m3-file">
        ${n?o`<md-filled-tonal-button @click=${x}><span slot="icon">${e(`upload`,``,!1)}</span>Upload export</md-filled-tonal-button>`:o`<md-outlined-button @click=${x}><span slot="icon">${e(`upload`,``,!1)}</span>${(t.uploads||[]).length?`Upload another file`:`Upload export`}</md-outlined-button>`}
        <input type="file" class="sr-only" tabindex="-1" aria-hidden="true" data-upload-connector=${t.id} accept=${t.export.accept}></span>`}panel(n,r,i){let a=t(),c=r[0],l=n.status===`connected`,u=n.mode===`demo data`,d=n.sync,f=this.data?.cards?.uploaded||0,p=n.name.replace(/ \(.*\)$/,``),m=n.id===`persona_cards`?f?`Your sedcards in the app`:`No sedcards yet`:c?`Uploaded from ${p}`:u?`Running on demo data`:l?`Pulled from ${p}`:`Not connected yet`,h=[n.export&&`upload an export`,i&&`try it with demo data`,n.live&&`set up the live API`].filter(Boolean),g=n.id===`persona_cards`?`JSON or YAML upload · matched to the behaviour groups`:c?`Uploaded file${r.length>1?` · ${r.length} uploads so far`:``}`:u?`Simulated, as if the source were connected`:h.length?`You can ${h.join(`, or `)}`:``,_=[];if(n.id===`persona_cards`&&f&&_.push([`Cards uploaded`,a.num(f)],[`Matched to the data`,a.num(this.data?.cards?.matched?.length||0)]),c&&_.push([`Last file`,o`${c.file}<div class="m3-hint">${a.fmtDateTime(c.at)}</div>`],[`Added`,a.uploadSummary(n.id,c.summary)||`Done`]),d){let e=d.last;_.push([`Daily sync`,d.enabled?`At ${d.schedule}`:`Off`],[`Last sync`,e?o`${a.fmtDateTime(e.at)}<div class="m3-hint">${e.ok?`${e.mode}, ${a.num(e.stored)} visits stored`:`Failed: ${e.error}`}</div>`:`Not run yet`]),d.enabled&&_.push([`Next sync`,a.fmtDateTime(d.next)])}n.live&&!n.live.configured&&_.push([`Live API`,o`Not set up<div class="m3-hint">Credentials go on the server, see Setup and privacy</div>`]);let v=i?l?o`<md-text-button data-demo=${n.demo_source} data-enable="false">Disconnect demo data</md-text-button>`:n.export?o`<md-outlined-button data-demo=${n.demo_source} data-enable="true"><span slot="icon">${e(`sparkles`,``,!1)}</span>Try with demo data</md-outlined-button>`:o`<md-filled-tonal-button data-demo=${n.demo_source} data-enable="true"><span slot="icon">${e(`sparkles`,``,!1)}</span>Try with demo data</md-filled-tonal-button>`:s,y=[n.upload?o`<md-filled-tonal-button data-tab-link="personas-setup"><span slot="icon">${e(`id-card`,``,!1)}</span>${f?`Review sedcards in the Persona studio`:`Upload sedcards in the Persona studio`}</md-filled-tonal-button>`:s,n.export?this.upload(n,!c):s,d?o`<md-outlined-button data-sync-now><span slot="icon">${e(`cloud-sync`,``,!1)}</span>Sync now</md-outlined-button>`:s,v].filter(e=>e!==s);return o`<section class="m3-live" aria-label=${`${p}: status`}>
      <div class="m3-live-head"><div><h4 class="m3-live-title">${m}</h4>${g?o`<p class="m3-live-source">${g}</p>`:s}</div></div>
      ${_.length?o`<dl class="m3-facts">${_.map(([e,t])=>o`<div><dt>${e}</dt><dd>${t}</dd></div>`)}</dl>`:s}
      ${n.no_export?o`<p class="m3-note m3-inline-note">${e(`ban`,`sm`)}<span>${n.no_export}</span></p>`:s}
      ${y.length?o`<div class="m3-actions">${y}</div>`:s}
    </section>`}};customElements.define(`uxa-connectors`,S);export{S as UxaConnectors};