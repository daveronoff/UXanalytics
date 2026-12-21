import{G as e,J as t,Q as n,W as r,a as i,o as a,s as o,t as s}from"../shell.js";import"./filled-button-B2UJqGzt.js";import"./filled-tonal-button-D8br7PIU.js";import"./outlined-button-DULV-1Ro.js";import"./outlined-text-field-B1r2yiFz.js";import{n as c,t as l}from"./api-CQKtp3If.js";var u=`<script>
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
<\/script>`;function d(e){let n=e.link_import||{},r=!!n.running,o=i();return t`<form class="m3-link-import" data-link-form=${e.id} @submit=${e=>e.preventDefault()}>
    <div class="m3-link-row">
      <md-outlined-text-field label="Google Drive share link" type="url" inputmode="url" autocomplete="off"
        placeholder="https://drive.google.com/file/d/…" ?disabled=${r} data-link-input=${e.id}></md-outlined-text-field>
      <md-outlined-button type="submit" data-import-link=${e.id} ?disabled=${r}><span slot="icon">${a(`link`)}</span>Import</md-outlined-button>
    </div>
    ${r?t`<p class="m3-note" role="status">${a(`refresh`,`sm`)} Importing${n.file?` ${n.file}`:``}: ${o.num(n.mb||0)}${n.total_mb?` of ${o.num(n.total_mb)}`:``} MB read. You can keep working.</p>`:n.step===`done`&&!n.ok?t`<p class="m3-note m3-inline-note" role="status">${a(`triangle-alert`,`sm`)} ${n.error}</p>`:t`<p class="m3-note">Share the file as “Anyone with the link” (Viewer). The server reads it directly, without saving it, keeps a sample of about 30,000 visits, and doesn't store the link. Unshare the file afterwards.</p>`}
  </form>`}function f(e){let n=i(),r=e&&e.days?Math.round(100*e.days_done/e.days):0,a=e?e.step===`analysing`?`Adding ${n.num(e.recordings)} recordings to the analysis…`:`Day ${e.days_done} of ${e.days} · ${n.num(e.recordings)} recordings so far`:`Starting…`;return t`<div class="m3-live-progress"><div class="m3-progress" role="progressbar" aria-label="Mouseflow pull" aria-valuenow=${r} aria-valuemin="0" aria-valuemax="100">
    <span style="width:${Math.max(r,2)}%"></span></div><p class="m3-supporting" aria-live="polite">${a}</p></div>`}function p(n,r){let a=i(),o=r?.ok?r.coverage:null,s=n.pending;if(!o&&!s)return e;let c=s?Math.round((Date.parse(s.until)-Date.parse(s.since))/864e5)+1:0,l=o&&!o.sample&&o.pulled>=o.reported;return t`<div><dt>Recordings</dt><dd>${o?l?t`${a.num(o.pulled)} <span class="m3-hint">all Mouseflow has</span>`:t`${a.num(o.pulled)} <span class="m3-hint">of ${a.num(o.reported)}${o.sample?`, ${a.num(o.sample)} a day`:``}</span>`:e}
    ${s?t`<p class="m3-hint">${a.num(c)} older ${c===1?`day`:`days`} still to load. The next pull carries on.</p>`:e}</dd></div>`}function m(n){let r=i(),o=n.last,s=!n.running&&o&&!o.ok,c=n.running?t`<span class="m3-status available">${a(`cloud-sync`,`sm`)}Pulling…</span>`:s?t`<span class="m3-status error">${a(`circle-alert`,`sm`)}Needs attention</span>`:o?e:t`<span class="m3-status">${a(`circle`,`sm`)}Not pulled yet</span>`,l=n.website?.name||n.website?.domain||`Website not checked yet`,u=n.calls_this_month||0,d=n.monthly_quota||1,m=Math.min(100,100*u/d);return t`<section class="m3-live" aria-label="Mouseflow live API">
    <div class="m3-live-head"><div><h4 class="m3-live-title">Pulled from Mouseflow</h4>
      <p class="m3-live-source">Live API, ${String(n.region).toUpperCase()} · every night and on demand</p></div>${c}</div>
    <dl class="m3-facts">
      <div><dt>Website</dt><dd>${l}</dd></div>
      <div><dt>Last pull</dt><dd>${o?r.fmtDateTime(o.at):`Never`}</dd></div>
      ${p(n,o)}
      <div><dt>API calls this month</dt><dd>${r.num(u)} <span class="m3-hint">of ${r.num(d)}</span>
        <div class="m3-meter" role="meter" aria-label="API calls used this month" aria-valuenow=${u} aria-valuemin="0" aria-valuemax=${d}
          aria-valuetext=${`${r.num(u)} of ${r.num(d)}`}><span style="width:${m}%"></span></div></dd></div>
    </dl>
    ${n.running?f(n.progress):e}
    ${s?t`<div class="m3-live-error">${a(`circle-alert`,`sm`)}<div><p>${o.error}</p>
      ${o.detail?t`<details class="m3-live-detail"><summary>Details</summary><pre>${o.detail}</pre></details>`:e}</div></div>`:e}
    <div class="m3-actions">
      <md-filled-tonal-button data-mf-sync ?disabled=${n.running}><span slot="icon">${a(`cloud-sync`,``,!1)}</span>Pull now</md-filled-tonal-button>
      <md-outlined-button data-mf-test>Test connection</md-outlined-button>
    </div></section>`}function h(n){let r=i(),o=n.configured?n.last:null,s=o?.ok&&o.recordings||0,c=o?.with_ga_client_id||0,l=o?.joined_to_ga4_visits||0,d=s?c===0?`missing`:l===0?`nomatch`:`ok`:`unknown`,f=d===`ok`?`${r.num(l)} of ${r.num(s)} recordings linked`:d===`unknown`?`shows after the next pull`:d===`nomatch`?`ids arrive, no GA visits to match yet`:`not set up yet`;return t`<details class="m3-expand m3-ga-link"><summary>${a(d===`ok`?`circle-check`:`link`,`sm`)}
      <span class="m3-expand-label">Match with Google Analytics visits <span class="m3-hint">Optional, ${f}</span></span>${a(`arrow-drop-down`,`m3-chevron`)}</summary>
    <p class="m3-supporting">The recordings above come from Mouseflow either way. Matched, a recording's rage clicks and errors count for the same visit,
      persona and task as its Google Analytics data, instead of as a separate visit.
      ${s?t`In the last pull, <strong>${r.num(c)} of ${r.num(s)}</strong> recordings carried the GA client id and <strong>${r.num(l)}</strong>
        were matched to their Google Analytics visit.`:e}
      ${d===`nomatch`?` The ids arrive, but no matching Google Analytics visit is in the app yet: connect the GA4 BigQuery export or upload a GA4 export.`:``}</p>
    ${d===`ok`?e:t`<h5 class="m3-overline">How to set it up</h5>
      <ol class="m3-bullets">
        <li>In Google Tag Manager, add a tag of type <strong>Custom HTML</strong> with the code below, fired on <strong>All Pages</strong>
          with the same consent condition as Mouseflow. Or paste it into the site template after the Mouseflow script.</li>
        <li>It reads Google Analytics' <code>_ga</code> cookie and sets it as the Mouseflow variable <code>ga_client_id</code>.</li>
        <li>New recordings carry it from then on. After the next pull, this row shows how many were matched.</li>
      </ol>
      <pre class="m3-code">${u}</pre>
      <div class="m3-actions"><md-outlined-button @click=${()=>navigator.clipboard.writeText(u).then(()=>window.uxaUI?.snackbar(`Code copied`))}>
        <span slot="icon">${a(`content-copy`)}</span>Copy the code</md-outlined-button></div>
      <p class="m3-note">The client id is a random number Google Analytics stores in the browser, not a name or e-mail address. The app turns it into the same
        keyed pseudonym as the visit and never stores it as it is.</p>`}
  </details>`}var g=`/api/admin/ai-key`,_=class extends r{constructor(...e){super(...e),this.on=!1,this.st=null,this.busy=``,this.note=null,this.editing=!1,this.asked=!1}static{this.properties={on:{type:Boolean},st:{state:!0},busy:{state:!0},note:{state:!0},editing:{state:!0}}}createRenderRoot(){return this}connectedCallback(){super.connectedCallback(),!this.asked&&n()?.can(`admin`)&&(this.asked=!0,this.load())}async load(){try{this.st=await l(g)}catch{this.st=null}}get field(){return this.querySelector(`md-outlined-text-field[data-ai-key]`)}async saveKey(e){e.preventDefault();let t=(this.field?.value||``).trim();if(!t)this.note={ok:!1,text:`Paste the key first.`};else{this.busy=`save`,this.note=null;try{let e=await c(`PUT`,g,{key:t});this.field&&(this.field.value=``),this.st=e,this.editing=!1,this.note=e.test?.ok?{ok:!0,text:`Saved and checked with Anthropic. Drafting with Claude is on.`}:{ok:!1,text:`Saved, but not checked: ${e.test?.error||`Anthropic could not be reached`}. Test it again later.`},await n()?.refresh(`Switching on drafting with Claude…`)}catch(e){this.note={ok:!1,text:e instanceof Error?e.message:String(e)}}finally{this.busy=``}}}async testKey(){this.busy=`test`,this.note=null;try{let e=await c(`POST`,`${g}/test`);this.note={ok:!0,text:e.note||`The key works${e.name?` (${e.name} is available)`:``}.`}}catch(e){this.note={ok:!1,text:e instanceof Error?e.message:String(e)}}finally{this.busy=``}}async removeKey(){if(await window.uxaUI?.confirm({title:`Remove the Claude API key?`,icon:`key`,text:this.st?.env_fallback?`The app then uses the key set on the server (ANTHROPIC_API_KEY).`:`Drafting with Claude switches off, and new drafts are written by rules. Drafts you already have stay.`,confirm:`Remove`})){this.busy=`remove`,this.note=null;try{this.st=await c(`DELETE`,g),window.uxaUI?.snackbar(`Claude API key removed`),await n()?.refresh(`Updating drafting…`)}catch(e){this.note={ok:!1,text:e instanceof Error?e.message:String(e)}}finally{this.busy=``}}}render(){let r=i(),o=this.st,s=!!n()?.can(`admin`),c=this.on?`Drafting with Claude is on`:`Drafting with Claude is off`,l=s?this.on?`Groups nothing explains yet get a drafted persona hypothesis`:`Drafts are written by rules from the same data. Add a Claude API key to switch Claude on.`:this.on?`Groups nothing explains yet get a drafted persona hypothesis`:`Drafts are written by rules from the same data. An admin can add a Claude API key.`,u=[];s&&o&&(u.push([`API key`,o.source===`admin`?t`<code>sk-ant-…${o.last4}</code><div class="m3-hint">Saved in the app, encrypted</div>`:o.unreadable?t`Can't be read<div class="m3-hint">The server's secret changed. Save the key again.</div>`:o.source===`env`?t`From the server<div class="m3-hint">ANTHROPIC_API_KEY</div>`:`None`]),o.saved&&o.set_at&&u.push([`Saved`,t`${r.fmtDateTime(o.set_at)}${o.set_by?t`<div class="m3-hint">by ${o.set_by}</div>`:e}`]),o.source===`admin`&&o.env_fallback&&u.push([`Fallback`,t`ANTHROPIC_API_KEY<div class="m3-hint">Used if you remove the key here</div>`]));let d=!!o&&(o.source===`admin`||o.source===`env`),f=s&&o&&(this.editing||o.source!==`admin`);return t`<section class="m3-live" aria-label="AI drafting with Claude: status">
      <div class="m3-live-head"><div><h4 class="m3-live-title">${c}</h4><p class="m3-live-source">${l}</p></div></div>
      ${u.length?t`<dl class="m3-facts">${u.map(([e,n])=>t`<div><dt>${e}</dt><dd>${n}</dd></div>`)}</dl>`:e}
      ${f?t`<form class="m3-link-import" @submit=${this.saveKey}>
          <div class="m3-link-row">
            <md-outlined-text-field data-ai-key label=${o.source===`admin`?`New Claude API key`:`Claude API key`} type="password"
              autocomplete="off" spellcheck="false" placeholder="sk-ant-…" ?disabled=${!!this.busy}></md-outlined-text-field>
            <md-filled-tonal-button type="submit" ?disabled=${!!this.busy}><span slot="icon">${a(`key`,``,!1)}</span>${this.busy===`save`?`Checking…`:`Save key`}</md-filled-tonal-button>
            ${this.editing?t`<md-text-button type="button" @click=${()=>{this.editing=!1}}>Cancel</md-text-button>`:e}
          </div>
          <p class="m3-note">Create a key in the Claude Console under API keys. The key is checked with Anthropic, then stored encrypted on the server.
            Nobody can see it again here, only its last 4 characters.</p>
        </form>`:e}
      ${s&&d&&!this.editing?t`<div class="m3-actions">
          <md-outlined-button @click=${this.testKey} ?disabled=${!!this.busy}><span slot="icon">${a(`circle-check`,``,!1)}</span>${this.busy===`test`?`Testing…`:`Test key`}</md-outlined-button>
          ${o.source===`admin`?t`
            <md-text-button @click=${()=>{this.editing=!0,this.note=null}} ?disabled=${!!this.busy}>Replace key</md-text-button>
            <md-text-button @click=${this.removeKey} ?disabled=${!!this.busy}>Remove key</md-text-button>`:e}
        </div>`:e}
      ${this.note?t`<p class="m3-note m3-inline-note" role="status">${a(this.note.ok?`circle-check`:`triangle-alert`,`sm`)}<span>${this.note.text}</span></p>`:e}
    </section>`}};customElements.define(`uxa-ai-key-panel`,_);var v={connected:`circle-check`,available:`circle`,planned:`clock`},y=[[`connected`,`Connected`,`Data from these sources is in the analysis`],[`available`,`Available`,`Implemented: try them with demo data, upload an export, or set up credentials`],[`planned`,`Planned`,`Described, not implemented yet`]],b={persona_cards:`What your sedcards add`,file_import:`What a file import adds`},x=e=>e.currentTarget.parentElement.querySelector(`input[type=file]`).click(),S=class extends s{render(){let n=this.data;if(!n)return e;let r=n.connectors,i=n.data_mode===`uploaded`,s=r.filter(e=>e.status===`connected`).length;return t`
      ${o(`Connectors`,`${s} of ${r.length} connected. Google Analytics is the base; each further source makes specific assumptions more certain.`)}
      ${n.has_demo===!1?t`<section class="m3-card m3-banner">${a(`database`)}<p>${n.metrics?.visitors?t`<strong>You're looking at this site's own data.</strong> Upload more files below, or set up a live source under Setup › Sites.`:t`<strong>This site has no data yet.</strong> Upload an export from Google Analytics or Mouseflow below, or set up a live source
            under Setup › Sites. The first day with data fills every page.`}</p></section>`:i?t`<section class="m3-card m3-banner tonal">${a(`database`)}<p><strong>You're looking at your uploaded data.</strong>
          The demo data is switched off. Upload more files below, or go back to the demo data, which removes everything you uploaded.</p>
          <md-text-button data-reset-demo>Back to demo data</md-text-button></section>`:t`<section class="m3-card m3-banner">${a(`info`)}<p>You're looking at demo data. Connectors that are implemented can be tried with demo data first:
          the whole analysis is rebuilt as if the source were connected. Connectors whose tool can export data also take a file, and your first file with visits replaces the demo data.</p></section>`}
      ${y.map(([n,a,o])=>{let s=r.filter(e=>e.status===n);return s.length?t`<section class="m3-conn-section" aria-labelledby=${`sec-${n}`}>
          <div class="m3-section-head"><h2 class="m3-section-title" id=${`sec-${n}`}>${a} <span class="m3-count">${s.length}</span></h2><p class="m3-supporting">${o}</p></div>
          <div class="m3-conn-grid">${s.map(e=>this.card(e,i))}</div></section>`:e})}`}card(n,r){let o=n.uploads||[],s=!(!n.demo_source||n.required||r||o.length||this.data?.has_demo===!1),c=!!n.live?.configured,l=n.status===`planned`,u=n.name.replace(/ \(.*\)$/,``),f=n.link_import||{},p=!!f.running||f.step===`done`&&!f.ok;return t`<article class="m3-card m3-conn ${n.status}" id=${`conn-${n.id}`}>
      <header class="m3-conn-head"><span class="m3-icon-box">${a(n.icon)}</span>
        <div class="m3-list-text"><h3 class="m3-conn-name">${n.name}</h3><div class="m3-list-supporting">${n.category}</div></div>
        <span class="m3-status ${n.status}">${a(v[n.status],`sm`)}${i().cap(n.status)}${n.mode?`, ${n.mode}`:``}</span></header>
      ${l?t`<p class="m3-supporting m3-conn-lead">${n.helps[0]}.</p>`:c?m(n.live):n.id===`ai_drafts`?t`<uxa-ai-key-panel ?on=${n.status===`connected`}></uxa-ai-key-panel>`:this.panel(n,o,s)}
      <div class="m3-expanders">
        ${n.live?h(n.live):e}
        ${this.row(`info`,b[n.id]||`What ${u} ${l?`would add`:`adds`}`,e,this.about(n))}
        ${this.row(`shield-check`,`Setup and privacy`,e,t`<ul class="m3-bullets">${n.setup.map(e=>t`<li>${e}</li>`)}</ul><p class="m3-note">${n.privacy}</p>`)}
        ${n.export?this.row(`download`,c?`Upload an export instead`:`How to export`,e,t`
          <ol class="m3-bullets">${n.export.how.map(e=>t`<li>${e}</li>`)}</ol>
          <p class="m3-note">Files: ${n.export.accept.replace(/\./g,``).replace(/,/g,`, `).toUpperCase()}. Everything goes through the same consent check and pseudonymisation as a live connection.</p>
          ${c?t`<div class="m3-actions">${this.upload(n,!1)}</div>`:e}`):e}
        ${n.export?.link?this.row(`link`,`Import from a Google Drive link`,t`<span class="m3-hint">${f.running?`Importing…`:`For files too large to upload`}</span>`,d(n),p):e}
      </div>
    </article>`}row(n,r,i,o,s=!1){return t`<details class="m3-expand" ?open=${s||e}><summary>${a(n,`sm`)}
        <span class="m3-expand-label">${r}${i}</span>${a(`arrow-drop-down`,`m3-chevron`)}</summary>
      <div class="m3-expand-body">${o}</div></details>`}about(e){return t`<div class="m3-conn-cols">
        <div><h4 class="m3-overline">Adds</h4><ul class="m3-bullets">${e.provides.map(e=>t`<li>${e}</li>`)}</ul></div>
        <div><h4 class="m3-overline">How it helps</h4><ul class="m3-bullets">${e.helps.map(e=>t`<li>${e}</li>`)}</ul></div>
      </div>
      <div><h4 class="m3-overline">Makes more certain</h4><div class="m3-chips-inline tight">${e.improves_labels.map(e=>t`<span class="m3-assist plain">${e}</span>`)}</div></div>`}upload(e,n){return t`<span class="m3-file">
        ${n?t`<md-filled-tonal-button @click=${x}><span slot="icon">${a(`upload`,``,!1)}</span>Upload export</md-filled-tonal-button>`:t`<md-outlined-button @click=${x}><span slot="icon">${a(`upload`,``,!1)}</span>${(e.uploads||[]).length?`Upload another file`:`Upload export`}</md-outlined-button>`}
        <input type="file" class="sr-only" tabindex="-1" aria-hidden="true" data-upload-connector=${e.id} accept=${e.export.accept}></span>`}panel(n,r,o){let s=i(),c=r[0],l=n.status===`connected`,u=n.mode===`demo data`,d=n.sync,f=this.data?.cards?.uploaded||0,p=n.name.replace(/ \(.*\)$/,``),m=n.id===`persona_cards`?f?`Your sedcards in the app`:`No sedcards yet`:c?`Uploaded from ${p}`:u?`Running on demo data`:l?`Pulled from ${p}`:`Not connected yet`,h=[n.export&&`upload an export`,o&&`try it with demo data`,n.live&&`set up the live API`].filter(Boolean),g=n.id===`persona_cards`?`JSON or YAML upload · matched to the behaviour groups`:c?`Uploaded file${r.length>1?` · ${r.length} uploads so far`:``}`:u?`Simulated, as if the source were connected`:h.length?`You can ${h.join(`, or `)}`:``,_=[];if(n.id===`persona_cards`&&f&&_.push([`Cards uploaded`,s.num(f)],[`Matched to the data`,s.num(this.data?.cards?.matched?.length||0)]),c&&_.push([`Last file`,t`${c.file}<div class="m3-hint">${s.fmtDateTime(c.at)}</div>`],[`Added`,s.uploadSummary(n.id,c.summary)||`Done`]),d){let e=d.last;_.push([`Daily sync`,d.enabled?`At ${d.schedule}`:`Off`],[`Last sync`,e?t`${s.fmtDateTime(e.at)}<div class="m3-hint">${e.ok?`${e.mode}, ${s.num(e.stored)} visits stored`:`Failed: ${e.error}`}</div>`:`Not run yet`]),d.enabled&&_.push([`Next sync`,s.fmtDateTime(d.next)])}n.live&&!n.live.configured&&_.push([`Live API`,t`Not set up<div class="m3-hint">Credentials go on the server, see Setup and privacy</div>`]);let v=o?l?t`<md-text-button data-demo=${n.demo_source} data-enable="false">Disconnect demo data</md-text-button>`:n.export?t`<md-outlined-button data-demo=${n.demo_source} data-enable="true"><span slot="icon">${a(`sparkles`,``,!1)}</span>Try with demo data</md-outlined-button>`:t`<md-filled-tonal-button data-demo=${n.demo_source} data-enable="true"><span slot="icon">${a(`sparkles`,``,!1)}</span>Try with demo data</md-filled-tonal-button>`:e,y=[n.upload?t`<md-filled-tonal-button data-tab-link="personas-setup"><span slot="icon">${a(`id-card`,``,!1)}</span>${f?`Review sedcards in the Persona studio`:`Upload sedcards in the Persona studio`}</md-filled-tonal-button>`:e,n.export?this.upload(n,!c):e,d?t`<md-outlined-button data-sync-now><span slot="icon">${a(`cloud-sync`,``,!1)}</span>Sync now</md-outlined-button>`:e,v].filter(t=>t!==e);return t`<section class="m3-live" aria-label=${`${p}: status`}>
      <div class="m3-live-head"><div><h4 class="m3-live-title">${m}</h4>${g?t`<p class="m3-live-source">${g}</p>`:e}</div></div>
      ${_.length?t`<dl class="m3-facts">${_.map(([e,n])=>t`<div><dt>${e}</dt><dd>${n}</dd></div>`)}</dl>`:e}
      ${n.no_export?t`<p class="m3-note m3-inline-note">${a(`ban`,`sm`)}<span>${n.no_export}</span></p>`:e}
      ${y.length?t`<div class="m3-actions">${y}</div>`:e}
    </section>`}};customElements.define(`uxa-connectors`,S);export{S as UxaConnectors};