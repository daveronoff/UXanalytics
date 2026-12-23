import{U as e,W as t,Z as n,c as r,o as i,q as a,s as o,t as s}from"../shell.js";import"./filled-button-CzNPgMZt.js";import"./filled-tonal-button-1QF-iiYc.js";import"./outlined-button-BwwJKQM8.js";import"./outlined-text-field-Cyc_OEVd.js";import{n as c,t as l}from"./api-CQKtp3If.js";var u=`<script>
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
<\/script>`;function d(e){let t=e.link_import||{},n=!!t.running,r=i();return a`<form class="m3-link-import" data-link-form=${e.id} @submit=${e=>e.preventDefault()}>
    <div class="m3-link-row">
      <md-outlined-text-field label="Google Drive share link" type="url" inputmode="url" autocomplete="off"
        placeholder="https://drive.google.com/file/d/…" ?disabled=${n} data-link-input=${e.id}></md-outlined-text-field>
      <md-outlined-button type="submit" data-import-link=${e.id} ?disabled=${n}><span slot="icon">${o(`link`)}</span>Import</md-outlined-button>
    </div>
    ${n?a`<p class="m3-note" role="status">${o(`refresh`,`sm`)} Importing${t.file?` ${t.file}`:``}: ${r.num(t.mb||0)}${t.total_mb?` of ${r.num(t.total_mb)}`:``} MB read. You can keep working.</p>`:t.step===`done`&&!t.ok?a`<p class="m3-note m3-inline-note" role="status">${o(`triangle-alert`,`sm`)} ${t.error}</p>`:a`<p class="m3-note">Share the file as “Anyone with the link” (Viewer). The server reads it directly, without saving it, keeps a sample of about 30,000 visits, and doesn't store the link. Unshare the file afterwards.</p>`}
  </form>`}function f(e){let t=i(),n=e&&e.days?Math.round(100*e.days_done/e.days):0,r=e?e.step===`analysing`?`Adding ${t.num(e.recordings)} recordings to the analysis…`:`Day ${e.days_done} of ${e.days} · ${t.num(e.recordings)} recordings so far`:`Starting…`;return a`<div class="m3-live-progress"><div class="m3-progress" role="progressbar" aria-label="Mouseflow pull" aria-valuenow=${n} aria-valuemin="0" aria-valuemax="100">
    <span style="width:${Math.max(n,2)}%"></span></div><p class="m3-supporting" aria-live="polite">${r}</p></div>`}function p(e,n){let r=i(),o=n?.ok?n.coverage:null,s=e.pending;if(!o&&!s)return t;let c=s?Math.round((Date.parse(s.until)-Date.parse(s.since))/864e5)+1:0,l=o&&!o.sample&&o.pulled>=o.reported;return a`<div><dt>Recordings</dt><dd>${o?l?a`${r.num(o.pulled)} <span class="m3-hint">all Mouseflow has</span>`:a`${r.num(o.pulled)} <span class="m3-hint">of ${r.num(o.reported)}${o.sample?`, ${r.num(o.sample)} a day`:``}</span>`:t}
    ${s?a`<p class="m3-hint">${r.num(c)} older ${c===1?`day`:`days`} still to load. The next pull carries on.</p>`:t}</dd></div>`}function m(e){let n=i(),r=e.last,s=!e.running&&r&&!r.ok,c=e.running?a`<span class="m3-status available">${o(`cloud-sync`,`sm`)}Pulling…</span>`:s?a`<span class="m3-status error">${o(`circle-alert`,`sm`)}Needs attention</span>`:r?t:a`<span class="m3-status">${o(`circle`,`sm`)}Not pulled yet</span>`,l=e.website?.name||e.website?.domain||`Website not checked yet`,u=e.calls_this_month||0,d=e.monthly_quota||1,m=Math.min(100,100*u/d);return a`<section class="m3-live" aria-label="Mouseflow live API">
    <div class="m3-live-head"><div><h4 class="m3-live-title">Pulled from Mouseflow</h4>
      <p class="m3-live-source">Live API, ${String(e.region).toUpperCase()} · every night and on demand</p></div>${c}</div>
    <dl class="m3-facts">
      <div><dt>Website</dt><dd>${l}</dd></div>
      <div><dt>Last pull</dt><dd>${r?n.fmtDateTime(r.at):`Never`}</dd></div>
      ${p(e,r)}
      <div><dt>API calls this month</dt><dd>${n.num(u)} <span class="m3-hint">of ${n.num(d)}</span>
        <div class="m3-meter" role="meter" aria-label="API calls used this month" aria-valuenow=${u} aria-valuemin="0" aria-valuemax=${d}
          aria-valuetext=${`${n.num(u)} of ${n.num(d)}`}><span style="width:${m}%"></span></div></dd></div>
    </dl>
    ${e.running?f(e.progress):t}
    ${s?a`<div class="m3-live-error">${o(`circle-alert`,`sm`)}<div><p>${r.error}</p>
      ${r.detail?a`<details class="m3-live-detail"><summary>Details</summary><pre>${r.detail}</pre></details>`:t}</div></div>`:t}
    <div class="m3-actions">
      <md-filled-tonal-button data-mf-sync ?disabled=${e.running}><span slot="icon">${o(`cloud-sync`,``,!1)}</span>Pull now</md-filled-tonal-button>
      <md-outlined-button data-mf-test>Test connection</md-outlined-button>
    </div></section>`}function h(e){let n=i(),r=e.configured?e.last:null,s=r?.ok&&r.recordings||0,c=r?.with_ga_client_id||0,l=r?.joined_to_ga4_visits||0,d=s?c===0?`missing`:l===0?`nomatch`:`ok`:`unknown`,f=d===`ok`?`${n.num(l)} of ${n.num(s)} recordings linked`:d===`unknown`?`shows after the next pull`:d===`nomatch`?`ids arrive, no GA visits to match yet`:`not set up yet`;return a`<details class="m3-expand m3-ga-link"><summary>${o(d===`ok`?`circle-check`:`link`,`sm`)}
      <span class="m3-expand-label">Match with Google Analytics visits <span class="m3-hint">Optional, ${f}</span></span>${o(`arrow-drop-down`,`m3-chevron`)}</summary>
    <p class="m3-supporting">The recordings above come from Mouseflow either way. Matched, a recording's rage clicks and errors count for the same visit,
      persona and task as its Google Analytics data, instead of as a separate visit.
      ${s?a`In the last pull, <strong>${n.num(c)} of ${n.num(s)}</strong> recordings carried the GA client id and <strong>${n.num(l)}</strong>
        were matched to their Google Analytics visit.`:t}
      ${d===`nomatch`?` The ids arrive, but no matching Google Analytics visit is in the app yet: connect the GA4 BigQuery export or upload a GA4 export.`:``}</p>
    ${d===`ok`?t:a`<h5 class="m3-overline">How to set it up</h5>
      <ol class="m3-bullets">
        <li>In Google Tag Manager, add a tag of type <strong>Custom HTML</strong> with the code below, fired on <strong>All Pages</strong>
          with the same consent condition as Mouseflow. Or paste it into the site template after the Mouseflow script.</li>
        <li>It reads Google Analytics' <code>_ga</code> cookie and sets it as the Mouseflow variable <code>ga_client_id</code>.</li>
        <li>New recordings carry it from then on. After the next pull, this row shows how many were matched.</li>
      </ol>
      <pre class="m3-code">${u}</pre>
      <div class="m3-actions"><md-outlined-button @click=${()=>navigator.clipboard.writeText(u).then(()=>window.uxaUI?.snackbar(`Code copied`))}>
        <span slot="icon">${o(`content-copy`)}</span>Copy the code</md-outlined-button></div>
      <p class="m3-note">The client id is a random number Google Analytics stores in the browser, not a name or e-mail address. The app turns it into the same
        keyed pseudonym as the visit and never stores it as it is.</p>`}
  </details>`}var g=`/api/admin/ai-key`,_=class extends e{constructor(...e){super(...e),this.on=!1,this.st=null,this.use=null,this.busy=``,this.note=null,this.editing=!1,this.asked=!1}static{this.properties={on:{type:Boolean},st:{state:!0},use:{state:!0},busy:{state:!0},note:{state:!0},editing:{state:!0}}}createRenderRoot(){return this}connectedCallback(){super.connectedCallback(),!this.asked&&n()?.can(`admin`)&&(this.asked=!0,this.load())}async load(){try{this.st=await l(g)}catch{this.st=null}try{this.use=await l(`/api/admin/ai-usage`)}catch{this.use=null}}async saveBudget(e){e.preventDefault();let t=this.querySelector(`md-outlined-text-field[data-ai-budget]`),n=Number((t?.value||``).replace(`,`,`.`));if(!Number.isFinite(n)||n<0)this.note={ok:!1,text:`Enter an amount in USD, such as 20.`};else{this.busy=`budget`,this.note=null;try{this.use=await c(`PUT`,`/api/admin/ai-budget`,{usd:n}),this.note={ok:!0,text:`Monthly budget set to $${n.toFixed(2)} per site.`}}catch(e){this.note={ok:!1,text:e instanceof Error?e.message:String(e)}}finally{this.busy=``}}}usage(){let e=this.use;if(!e)return t;let n=e=>`$${(e||0).toFixed(e>=1?2:3)}`;return a`<div class="uxa-ai-usage">
      <h5 class="m3-subhead">Use this month</h5>
      <dl class="m3-facts">
        <div><dt>All sites</dt><dd>${n(e.total_usd)}<div class="m3-hint">${e.calls} ${e.calls===1?`call`:`calls`} in ${e.month}</div></dd></div>
        ${e.sites.map(e=>a`<div><dt>${e.name}</dt><dd>${n(e.cost_usd)} of $${Number(e.budget_usd).toFixed(2)}
          <div class="m3-hint">${e.features.length?e.features.map(e=>`${e.label}: ${e.calls}× ${n(e.cost_usd)}`).join(` · `):`No calls yet`}</div></dd></div>`)}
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
    </div>`}get field(){return this.querySelector(`md-outlined-text-field[data-ai-key]`)}async saveKey(e){e.preventDefault();let t=(this.field?.value||``).trim();if(!t)this.note={ok:!1,text:`Paste the key first.`};else{this.busy=`save`,this.note=null;try{let e=await c(`PUT`,g,{key:t});this.field&&(this.field.value=``),this.st=e,this.editing=!1,this.note=e.test?.ok?{ok:!0,text:`Saved and checked with Anthropic. Claude is on.`}:{ok:!1,text:`Saved, but not checked: ${e.test?.error||`Anthropic could not be reached`}. Test it again later.`},await n()?.refresh(`Switching on drafting with Claude…`)}catch(e){this.note={ok:!1,text:e instanceof Error?e.message:String(e)}}finally{this.busy=``}}}async testKey(){this.busy=`test`,this.note=null;try{let e=await c(`POST`,`${g}/test`);this.note={ok:!0,text:e.note||`The key works${e.name?` (${e.name} is available)`:``}.`}}catch(e){this.note={ok:!1,text:e instanceof Error?e.message:String(e)}}finally{this.busy=``}}async removeKey(){if(await window.uxaUI?.confirm({title:`Remove the Claude API key?`,icon:`key`,text:this.st?.env_fallback?`The app then uses the key set on the server (ANTHROPIC_API_KEY).`:`Claude switches off: new drafts are written by rules and no new weekly briefings are written. What you already have stays.`,confirm:`Remove`})){this.busy=`remove`,this.note=null;try{this.st=await c(`DELETE`,g),window.uxaUI?.snackbar(`Claude API key removed`),await n()?.refresh(`Updating drafting…`)}catch(e){this.note={ok:!1,text:e instanceof Error?e.message:String(e)}}finally{this.busy=``}}}render(){let e=i(),r=this.st,s=!!n()?.can(`admin`),c=this.on?`Claude is on`:`Claude is off`,l=this.on?`Persona drafts for unexplained groups, and the weekly briefing on the Overview`:s?`Drafts are written by rules and there is no weekly briefing. Add a Claude API key to switch Claude on.`:`Drafts are written by rules and there is no weekly briefing. An admin can add a Claude API key.`,u=[];s&&r&&(u.push([`API key`,r.source===`admin`?a`<code>sk-ant-…${r.last4}</code><div class="m3-hint">Saved in the app, encrypted</div>`:r.unreadable?a`Can't be read<div class="m3-hint">The server's secret changed. Save the key again.</div>`:r.source===`env`?a`From the server<div class="m3-hint">ANTHROPIC_API_KEY</div>`:`None`]),r.saved&&r.set_at&&u.push([`Saved`,a`${e.fmtDateTime(r.set_at)}${r.set_by?a`<div class="m3-hint">by ${r.set_by}</div>`:t}`]),r.source===`admin`&&r.env_fallback&&u.push([`Fallback`,a`ANTHROPIC_API_KEY<div class="m3-hint">Used if you remove the key here</div>`]));let d=!!r&&(r.source===`admin`||r.source===`env`),f=s&&r&&(this.editing||r.source!==`admin`);return a`<section class="m3-live" aria-label="AI with Claude: status">
      <div class="m3-live-head"><div><h4 class="m3-live-title">${c}</h4><p class="m3-live-source">${l}</p></div></div>
      ${u.length?a`<dl class="m3-facts">${u.map(([e,t])=>a`<div><dt>${e}</dt><dd>${t}</dd></div>`)}</dl>`:t}
      ${f?a`<form class="m3-link-import" @submit=${this.saveKey}>
          <div class="m3-link-row">
            <md-outlined-text-field data-ai-key label=${r.source===`admin`?`New Claude API key`:`Claude API key`} type="password"
              autocomplete="off" spellcheck="false" placeholder="sk-ant-…" ?disabled=${!!this.busy}></md-outlined-text-field>
            <md-filled-tonal-button type="submit" ?disabled=${!!this.busy}><span slot="icon">${o(`key`,``,!1)}</span>${this.busy===`save`?`Checking…`:`Save key`}</md-filled-tonal-button>
            ${this.editing?a`<md-text-button type="button" @click=${()=>{this.editing=!1}}>Cancel</md-text-button>`:t}
          </div>
          <p class="m3-note">Create a key in the Claude Console under API keys. The key is checked with Anthropic, then stored encrypted on the server.
            Nobody can see it again here, only its last 4 characters.</p>
        </form>`:t}
      ${s&&d&&!this.editing?a`<div class="m3-actions">
          <md-outlined-button @click=${this.testKey} ?disabled=${!!this.busy}><span slot="icon">${o(`circle-check`,``,!1)}</span>${this.busy===`test`?`Testing…`:`Test key`}</md-outlined-button>
          ${r.source===`admin`?a`
            <md-text-button @click=${()=>{this.editing=!0,this.note=null}} ?disabled=${!!this.busy}>Replace key</md-text-button>
            <md-text-button @click=${this.removeKey} ?disabled=${!!this.busy}>Remove key</md-text-button>`:t}
        </div>`:t}
      ${s&&(d||this.on)&&!this.editing?this.usage():t}
      ${this.note?a`<p class="m3-note m3-inline-note" role="status">${o(this.note.ok?`circle-check`:`triangle-alert`,`sm`)}<span>${this.note.text}</span></p>`:t}
    </section>`}};customElements.define(`uxa-ai-key-panel`,_);var v={connected:`circle-check`,available:`circle`,planned:`clock`},y=[[`connected`,`Connected`,`Data from these sources is in the analysis`],[`available`,`Available`,`Implemented: try them with demo data, upload an export, or set up credentials`],[`planned`,`Planned`,`Described, not implemented yet`]],b={persona_cards:`What your sedcards add`,file_import:`What a file import adds`},x=e=>e.currentTarget.parentElement.querySelector(`input[type=file]`).click(),S=class extends s{render(){let e=this.data;if(!e)return t;let n=e.connectors,i=e.data_mode===`uploaded`,s=n.filter(e=>e.status===`connected`).length;return a`
      ${r(`Connectors`,`${s} of ${n.length} connected. Google Analytics is the base; each further source makes specific assumptions more certain.`)}
      ${e.has_demo===!1?a`<section class="m3-card m3-banner">${o(`database`)}<p>${e.metrics?.visitors?a`<strong>You're looking at this site's own data.</strong> Upload more files below, or set up a live source under Setup › Sites.`:a`<strong>This site has no data yet.</strong> Upload an export from Google Analytics or Mouseflow below, or set up a live source
            under Setup › Sites. The first day with data fills every page.`}</p></section>`:i?a`<section class="m3-card m3-banner tonal">${o(`database`)}<p><strong>You're looking at your uploaded data.</strong>
          The demo data is switched off. Upload more files below, or go back to the demo data, which removes everything you uploaded.</p>
          <md-text-button data-reset-demo>Back to demo data</md-text-button></section>`:a`<section class="m3-card m3-banner">${o(`info`)}<p>You're looking at demo data. Connectors that are implemented can be tried with demo data first:
          the whole analysis is rebuilt as if the source were connected. Connectors whose tool can export data also take a file, and your first file with visits replaces the demo data.</p></section>`}
      ${y.map(([e,r,o])=>{let s=n.filter(t=>t.status===e);return s.length?a`<section class="m3-conn-section" aria-labelledby=${`sec-${e}`}>
          <div class="m3-section-head"><h2 class="m3-section-title" id=${`sec-${e}`}>${r} <span class="m3-count">${s.length}</span></h2><p class="m3-supporting">${o}</p></div>
          <div class="m3-conn-grid">${s.map(e=>this.card(e,i))}</div></section>`:t})}`}card(e,n){let r=e.uploads||[],s=!(!e.demo_source||e.required||n||r.length||this.data?.has_demo===!1),c=!!e.live?.configured,l=e.status===`planned`,u=e.name.replace(/ \(.*\)$/,``),f=e.link_import||{},p=!!f.running||f.step===`done`&&!f.ok;return a`<article class="m3-card m3-conn ${e.status}" id=${`conn-${e.id}`}>
      <header class="m3-conn-head"><span class="m3-icon-box">${o(e.icon)}</span>
        <div class="m3-list-text"><h3 class="m3-conn-name">${e.name}</h3><div class="m3-list-supporting">${e.category}</div></div>
        <span class="m3-status ${e.status}">${o(v[e.status],`sm`)}${i().cap(e.status)}${e.mode?`, ${e.mode}`:``}</span></header>
      ${l?a`<p class="m3-supporting m3-conn-lead">${e.helps[0]}.</p>`:c?m(e.live):e.id===`ai_drafts`?a`<uxa-ai-key-panel ?on=${e.status===`connected`}></uxa-ai-key-panel>`:this.panel(e,r,s)}
      <div class="m3-expanders">
        ${e.live?h(e.live):t}
        ${this.row(`info`,b[e.id]||`What ${u} ${l?`would add`:`adds`}`,t,this.about(e))}
        ${this.row(`shield-check`,`Setup and privacy`,t,a`<ul class="m3-bullets">${e.setup.map(e=>a`<li>${e}</li>`)}</ul><p class="m3-note">${e.privacy}</p>`)}
        ${e.export?this.row(`download`,c?`Upload an export instead`:`How to export`,t,a`
          <ol class="m3-bullets">${e.export.how.map(e=>a`<li>${e}</li>`)}</ol>
          <p class="m3-note">Files: ${e.export.accept.replace(/\./g,``).replace(/,/g,`, `).toUpperCase()}. Everything goes through the same consent check and pseudonymisation as a live connection.</p>
          ${c?a`<div class="m3-actions">${this.upload(e,!1)}</div>`:t}`):t}
        ${e.export?.link?this.row(`link`,`Import from a Google Drive link`,a`<span class="m3-hint">${f.running?`Importing…`:`For files too large to upload`}</span>`,d(e),p):t}
      </div>
    </article>`}row(e,n,r,i,s=!1){return a`<details class="m3-expand" ?open=${s||t}><summary>${o(e,`sm`)}
        <span class="m3-expand-label">${n}${r}</span>${o(`arrow-drop-down`,`m3-chevron`)}</summary>
      <div class="m3-expand-body">${i}</div></details>`}about(e){return a`<div class="m3-conn-cols">
        <div><h4 class="m3-overline">Adds</h4><ul class="m3-bullets">${e.provides.map(e=>a`<li>${e}</li>`)}</ul></div>
        <div><h4 class="m3-overline">How it helps</h4><ul class="m3-bullets">${e.helps.map(e=>a`<li>${e}</li>`)}</ul></div>
      </div>
      <div><h4 class="m3-overline">Makes more certain</h4><div class="m3-chips-inline tight">${e.improves_labels.map(e=>a`<span class="m3-assist plain">${e}</span>`)}</div></div>`}upload(e,t){return a`<span class="m3-file">
        ${t?a`<md-filled-tonal-button @click=${x}><span slot="icon">${o(`upload`,``,!1)}</span>Upload export</md-filled-tonal-button>`:a`<md-outlined-button @click=${x}><span slot="icon">${o(`upload`,``,!1)}</span>${(e.uploads||[]).length?`Upload another file`:`Upload export`}</md-outlined-button>`}
        <input type="file" class="sr-only" tabindex="-1" aria-hidden="true" data-upload-connector=${e.id} accept=${e.export.accept}></span>`}panel(e,n,r){let s=i(),c=n[0],l=e.status===`connected`,u=e.mode===`demo data`,d=e.sync,f=this.data?.cards?.uploaded||0,p=e.name.replace(/ \(.*\)$/,``),m=e.id===`persona_cards`?f?`Your sedcards in the app`:`No sedcards yet`:c?`Uploaded from ${p}`:u?`Running on demo data`:l?`Pulled from ${p}`:`Not connected yet`,h=[e.export&&`upload an export`,r&&`try it with demo data`,e.live&&`set up the live API`].filter(Boolean),g=e.id===`persona_cards`?`JSON or YAML upload · matched to the behaviour groups`:c?`Uploaded file${n.length>1?` · ${n.length} uploads so far`:``}`:u?`Simulated, as if the source were connected`:h.length?`You can ${h.join(`, or `)}`:``,_=[];if(e.id===`persona_cards`&&f&&_.push([`Cards uploaded`,s.num(f)],[`Matched to the data`,s.num(this.data?.cards?.matched?.length||0)]),c&&_.push([`Last file`,a`${c.file}<div class="m3-hint">${s.fmtDateTime(c.at)}</div>`],[`Added`,s.uploadSummary(e.id,c.summary)||`Done`]),d){let e=d.last;_.push([`Daily sync`,d.enabled?`At ${d.schedule}`:`Off`],[`Last sync`,e?a`${s.fmtDateTime(e.at)}<div class="m3-hint">${e.ok?`${e.mode}, ${s.num(e.stored)} visits stored`:`Failed: ${e.error}`}</div>`:`Not run yet`]),d.enabled&&_.push([`Next sync`,s.fmtDateTime(d.next)])}e.live&&!e.live.configured&&_.push([`Live API`,a`Not set up<div class="m3-hint">Credentials go on the server, see Setup and privacy</div>`]);let v=r?l?a`<md-text-button data-demo=${e.demo_source} data-enable="false">Disconnect demo data</md-text-button>`:e.export?a`<md-outlined-button data-demo=${e.demo_source} data-enable="true"><span slot="icon">${o(`sparkles`,``,!1)}</span>Try with demo data</md-outlined-button>`:a`<md-filled-tonal-button data-demo=${e.demo_source} data-enable="true"><span slot="icon">${o(`sparkles`,``,!1)}</span>Try with demo data</md-filled-tonal-button>`:t,y=[e.upload?a`<md-filled-tonal-button data-tab-link="personas-setup"><span slot="icon">${o(`id-card`,``,!1)}</span>${f?`Review sedcards in the Persona studio`:`Upload sedcards in the Persona studio`}</md-filled-tonal-button>`:t,e.export?this.upload(e,!c):t,d?a`<md-outlined-button data-sync-now><span slot="icon">${o(`cloud-sync`,``,!1)}</span>Sync now</md-outlined-button>`:t,v].filter(e=>e!==t);return a`<section class="m3-live" aria-label=${`${p}: status`}>
      <div class="m3-live-head"><div><h4 class="m3-live-title">${m}</h4>${g?a`<p class="m3-live-source">${g}</p>`:t}</div></div>
      ${_.length?a`<dl class="m3-facts">${_.map(([e,t])=>a`<div><dt>${e}</dt><dd>${t}</dd></div>`)}</dl>`:t}
      ${e.no_export?a`<p class="m3-note m3-inline-note">${o(`ban`,`sm`)}<span>${e.no_export}</span></p>`:t}
      ${y.length?a`<div class="m3-actions">${y}</div>`:t}
    </section>`}};customElements.define(`uxa-connectors`,S);export{S as UxaConnectors};