import{L as e,P as t,t as n}from"../shell.js";import"./settings-ui-qaVrLp0f.js";import"./filled-tonal-button-DU9JuGHX.js";import"./outlined-button-C1mAYZej.js";import{a as r,i,n as a,r as o,t as s}from"./sedcard-manager-DUqrB5xv.js";import{a as c,n as l,o as u,s as d,t as f,u as p}from"./ui-hraN52Wm.js";import"./outlined-text-field-CD9tkwa6.js";var m=`<script>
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
<\/script>`;function h(t){let n=t.link_import||{},r=!!n.running,i=c();return e`<form class="m3-link-import" data-link-form=${t.id} @submit=${e=>e.preventDefault()}>
    <div class="m3-link-row">
      <md-outlined-text-field label="Google Drive share link" type="url" inputmode="url" autocomplete="off"
        placeholder="https://drive.google.com/file/d/…" ?disabled=${r} data-link-input=${t.id}></md-outlined-text-field>
      <md-outlined-button type="submit" data-import-link=${t.id} ?disabled=${r}><span slot="icon">${u(`link`)}</span>Import</md-outlined-button>
    </div>
    ${r?e`<p class="m3-note" role="status">${u(`refresh`,`sm`)} Importing${n.file?` ${n.file}`:``}: ${i.num(n.mb||0)}${n.total_mb?` of ${i.num(n.total_mb)}`:``} MB read. You can keep working.</p>`:n.step===`done`&&!n.ok?e`<p class="m3-note m3-inline-note" role="status">${u(`triangle-alert`,`sm`)} ${n.error}</p>`:e`<p class="m3-note">Share the file as “Anyone with the link” (Viewer). The server reads it directly, without saving it, keeps a sample of about 30,000 visits, and doesn't store the link. Unshare the file afterwards.</p>`}
  </form>`}function g(t){let n=c(),r=t&&t.days?Math.round(100*t.days_done/t.days):0,i=t?t.step===`analysing`?`Adding ${n.num(t.recordings)} recordings to the analysis…`:`Day ${t.days_done} of ${t.days} · ${n.num(t.recordings)} recordings so far`:`Starting…`;return e`<div class="m3-live-progress"><div class="m3-progress" role="progressbar" aria-label="Mouseflow pull" aria-valuenow=${r} aria-valuemin="0" aria-valuemax="100">
    <span style="width:${Math.max(r,2)}%"></span></div><p class="m3-supporting" aria-live="polite">${i}</p></div>`}function _(n,r){let i=c(),a=r?.ok?r.coverage:null,o=n.pending;if(!a&&!o)return t;let s=o?Math.round((Date.parse(o.until)-Date.parse(o.since))/864e5)+1:0,l=a&&!a.sample&&a.pulled>=a.reported;return e`<div><dt>Recordings</dt><dd>${a?l?e`${i.num(a.pulled)} <span class="m3-hint">all Mouseflow has</span>`:e`${i.num(a.pulled)} <span class="m3-hint">of ${i.num(a.reported)}${a.sample?`, ${i.num(a.sample)} a day`:``}</span>`:t}
    ${o?e`<p class="m3-hint">${i.num(s)} older ${s===1?`day`:`days`} still to load. The next pull carries on.</p>`:t}</dd></div>`}function v(n){let r=c(),i=n.last,a=!n.running&&i&&!i.ok,o=n.running?e`<span class="m3-status available">${u(`cloud-sync`,`sm`)}Pulling…</span>`:a?e`<span class="m3-status error">${u(`circle-alert`,`sm`)}Needs attention</span>`:i?t:e`<span class="m3-status">${u(`circle`,`sm`)}Not pulled yet</span>`,s=n.website?.name||n.website?.domain||`Website not checked yet`,l=n.calls_this_month||0,d=n.monthly_quota||1,f=Math.min(100,100*l/d);return e`<section class="m3-live" aria-label="Mouseflow live API">
    <div class="m3-live-head"><div><h4 class="m3-live-title">Pulled from Mouseflow</h4>
      <p class="m3-live-source">Live API, ${String(n.region).toUpperCase()} · every night and on demand</p></div>${o}</div>
    <dl class="m3-facts">
      <div><dt>Website</dt><dd>${s}</dd></div>
      <div><dt>Last pull</dt><dd>${i?r.fmtDateTime(i.at):`Never`}</dd></div>
      ${_(n,i)}
      <div><dt>API calls this month</dt><dd>${r.num(l)} <span class="m3-hint">of ${r.num(d)}</span>
        <div class="m3-meter" role="meter" aria-label="API calls used this month" aria-valuenow=${l} aria-valuemin="0" aria-valuemax=${d}
          aria-valuetext=${`${r.num(l)} of ${r.num(d)}`}><span style="width:${f}%"></span></div></dd></div>
    </dl>
    ${n.running?g(n.progress):t}
    ${a?e`<div class="m3-live-error">${u(`circle-alert`,`sm`)}<div><p>${i.error}</p>
      ${i.detail?e`<details class="m3-live-detail"><summary>Details</summary><pre>${i.detail}</pre></details>`:t}</div></div>`:t}
    <div class="m3-actions">
      <md-filled-tonal-button data-mf-sync ?disabled=${n.running}><span slot="icon">${u(`cloud-sync`,``,!1)}</span>Pull now</md-filled-tonal-button>
      <md-outlined-button data-mf-test>Test connection</md-outlined-button>
    </div></section>`}function y(n){let r=c(),i=n.configured?n.last:null,a=i?.ok&&i.recordings||0,o=i?.with_ga_client_id||0,s=i?.joined_to_ga4_visits||0,l=a?o===0?`missing`:s===0?`nomatch`:`ok`:`unknown`,d=l===`ok`?`${r.num(s)} of ${r.num(a)} recordings linked`:l===`unknown`?`shows after the next pull`:l===`nomatch`?`ids arrive, no GA visits to match yet`:`not set up yet`;return e`<details class="m3-expand m3-ga-link"><summary>${u(l===`ok`?`circle-check`:`link`,`sm`)}
      <span class="m3-expand-label">Match with Google Analytics visits <span class="m3-hint">Optional, ${d}</span></span>${u(`arrow-drop-down`,`m3-chevron`)}</summary>
    <p class="m3-supporting">The recordings above come from Mouseflow either way. Matched, a recording's rage clicks and errors count for the same visit,
      persona and task as its Google Analytics data, instead of as a separate visit.
      ${a?e`In the last pull, <strong>${r.num(o)} of ${r.num(a)}</strong> recordings carried the GA client id and <strong>${r.num(s)}</strong>
        were matched to their Google Analytics visit.`:t}
      ${l===`nomatch`?` The ids arrive, but no matching Google Analytics visit is in the app yet: connect the GA4 BigQuery export or upload a GA4 export.`:``}</p>
    ${l===`ok`?t:e`<h5 class="m3-overline">How to set it up</h5>
      <ol class="m3-bullets">
        <li>In Google Tag Manager, add a tag of type <strong>Custom HTML</strong> with the code below, fired on <strong>All Pages</strong>
          with the same consent condition as Mouseflow. Or paste it into the site template after the Mouseflow script.</li>
        <li>It reads Google Analytics' <code>_ga</code> cookie and sets it as the Mouseflow variable <code>ga_client_id</code>.</li>
        <li>New recordings carry it from then on. After the next pull, this row shows how many were matched.</li>
      </ol>
      <pre class="m3-code">${m}</pre>
      <div class="m3-actions"><md-outlined-button @click=${()=>navigator.clipboard.writeText(m).then(()=>window.uxaUI?.snackbar(`Code copied`))}>
        <span slot="icon">${u(`content-copy`)}</span>Copy the code</md-outlined-button></div>
      <p class="m3-note">The client id is a random number Google Analytics stores in the browser, not a name or e-mail address. The app turns it into the same
        keyed pseudonym as the visit and never stores it as it is.</p>`}
  </details>`}var b={connected:`circle-check`,available:`circle`,planned:`clock`},x=[[`connected`,`Connected`,`Data from these sources is in the analysis`],[`available`,`Available`,`Implemented: try them with demo data, upload an export, or set up credentials`],[`planned`,`Planned`,`Described, not implemented yet`]],S={persona_cards:`What your sedcards add`,file_import:`What a file import adds`},C=e=>e.currentTarget.parentElement.querySelector(`input[type=file]`).click(),w=class extends f{render(){let n=this.data;if(!n)return t;let r=n.connectors,i=n.data_mode===`uploaded`,a=r.filter(e=>e.status===`connected`).length;return e`
      ${d(`Connectors`,`${a} of ${r.length} connected. Google Analytics is the base; each further source makes specific assumptions more certain.`)}
      ${n.has_demo===!1?e`<section class="m3-card m3-banner">${u(`database`)}<p>${n.metrics?.visitors?e`<strong>You're looking at this site's own data.</strong> Upload more files below, or set up a live source under Setup › Sites.`:e`<strong>This site has no data yet.</strong> Upload an export from Google Analytics or Mouseflow below, or set up a live source
            under Setup › Sites. The first day with data fills every page.`}</p></section>`:i?e`<section class="m3-card m3-banner tonal">${u(`database`)}<p><strong>You're looking at your uploaded data.</strong>
          The demo data is switched off. Upload more files below, or go back to the demo data, which removes everything you uploaded.</p>
          <md-text-button data-reset-demo>Back to demo data</md-text-button></section>`:e`<section class="m3-card m3-banner">${u(`info`)}<p>You're looking at demo data. Connectors that are implemented can be tried with demo data first:
          the whole analysis is rebuilt as if the source were connected. Connectors whose tool can export data also take a file, and your first file with visits replaces the demo data.</p></section>`}
      ${this.sedcards(n)}
      ${x.map(([n,a,o])=>{let s=r.filter(e=>e.status===n);return s.length?e`<section class="m3-conn-section" aria-labelledby=${`sec-${n}`}>
          <div class="m3-section-head"><h2 class="m3-section-title" id=${`sec-${n}`}>${a} <span class="m3-count">${s.length}</span></h2><p class="m3-supporting">${o}</p></div>
          <div class="m3-conn-grid">${s.map(e=>this.card(e,i))}</div></section>`:t})}`}sedcards(d){let f=c(),m=n(),h=d.cards,g=m.can(`editor`),_=h.unmatched||[],v=(h.suggested_new||[]).map(e=>f.persona(e)).filter(Boolean),y=(t,n=``)=>e`<button class="m3-assist" data-scope=${t.id} style="--gc:${f.gc(t.group)}">${p(m.avatar(t,20))}${t.alias}${n}</button>`;return e`<section class="m3-card" id="sedcards">
      ${l(`id-card`,`Check your own persona sedcards`,h.uploaded?e`<span class="m3-hint">${h.uploaded} uploaded</span>`:t)}
      <p class="m3-body">Upload your team's persona cards as JSON or YAML. Each card is matched to a behaviour group, every field is checked against the data,
        and you get concrete suggestions. Matched personas then carry your names and titles across the app.</p>
      <div class="m3-actions">
        <span class="m3-file"><md-filled-button @click=${C}><span slot="icon">${u(`upload`,``,!1)}</span>Upload sedcards</md-filled-button>
          <input type="file" id="cards-file" accept=".json,.yaml,.yml,application/json" class="sr-only" tabindex="-1" aria-hidden="true"></span>
        ${h.uploaded?e`<md-filled-tonal-button @click=${()=>s()}>
          <span slot="icon">${u(g?`pencil`:`eye`,``,!1)}</span>${g?`View & edit sedcards`:`View sedcards`}
        </md-filled-tonal-button>`:t}
        <md-outlined-button data-download-template>Download the template</md-outlined-button>
        ${h.uploaded?e`<md-text-button data-remove-cards>Remove uploaded cards</md-text-button>`:t}
      </div>
      ${h.uploaded?e`<div class="m3-grid-2 m3-sedcard-result">
        <div><h3 class="m3-subhead">Matched to the data</h3>${h.matched.length?e`<ul class="m3-list dense">${h.matched.map(n=>{let a=f.persona(n.persona);return a?e`<li class="m3-list-item">
            <span class="m3-lead tone-positive">${u(`circle-check`)}</span><div class="m3-list-text"><div class="m3-fit-line">${y(a)}<span class="m3-fit" title="Match score ${n.fit.toFixed(2)} on a 0 to 1 scale"><strong>${i(n.fit)}</strong> ${r(n.fit)}</span></div>
            ${n.topic==null?t:e`<div class="m3-list-supporting">${o(n)}</div>`}</div>
            <md-icon-button class="m3-trailing" aria-label=${`${g?`View or edit`:`View`} ${a.alias}'s sedcard`} title=${g?`View or edit sedcard`:`View sedcard`}
              @click=${()=>s({cardId:n.card_id})}>${u(g?`pencil`:`eye`)}</md-icon-button></li>`:t})}</ul>`:e`<p class="m3-supporting">None.</p>`}</div>
        <div><h3 class="m3-subhead">Not found in the data</h3>${_.length?e`<ul class="m3-list dense">${_.map(t=>e`<li class="m3-list-item">
            <span class="m3-lead tone-negative">${u(`circle-x`)}</span><div class="m3-list-text"><div class="m3-list-headline wrap"><strong>${t.name}</strong>${t.title?`, ${t.title}`:``}</div>
            <div class="m3-list-supporting">No behaviour group fits (best match ${i(t.best_fit)}, a card needs at least 30%). Check whether this persona uses the website at all.</div></div>
            <md-icon-button class="m3-trailing" aria-label=${`${g?`View or edit`:`View`} ${t.name}'s sedcard`} title=${g?`View or edit sedcard`:`View sedcard`}
              @click=${()=>s({cardId:t.card_id})}>${u(g?`pencil`:`eye`)}</md-icon-button></li>`)}</ul>`:e`<p class="m3-supporting">Every card matches a group.</p>`}</div>
        <div class="m3-expanders m3-fit-help">${a()}</div>
        ${v.length?e`<div><h3 class="m3-subhead">Groups your cards don't describe yet</h3>
          <div class="m3-chips-inline">${v.map(e=>y(e,`, ${e.title}, ${f.pct(e.share)}`))}</div>
          <p class="m3-note">Consider writing new sedcards for these groups.</p></div>`:t}
      </div>`:t}
    </section>`}card(n,r){let i=n.uploads||[],a=!(!n.demo_source||n.required||r||i.length||this.data?.has_demo===!1),o=!!n.live?.configured,s=n.status===`planned`,l=n.name.replace(/ \(.*\)$/,``),d=n.link_import||{},f=!!d.running||d.step===`done`&&!d.ok;return e`<article class="m3-card m3-conn ${n.status}" id=${`conn-${n.id}`}>
      <header class="m3-conn-head"><span class="m3-icon-box">${u(n.icon)}</span>
        <div class="m3-list-text"><h3 class="m3-conn-name">${n.name}</h3><div class="m3-list-supporting">${n.category}</div></div>
        <span class="m3-status ${n.status}">${u(b[n.status],`sm`)}${c().cap(n.status)}${n.mode?`, ${n.mode}`:``}</span></header>
      ${s?e`<p class="m3-supporting m3-conn-lead">${n.helps[0]}.</p>`:o?v(n.live):this.panel(n,i,a)}
      <div class="m3-expanders">
        ${n.live?y(n.live):t}
        ${this.row(`info`,S[n.id]||`What ${l} ${s?`would add`:`adds`}`,t,this.about(n))}
        ${this.row(`shield-check`,`Setup and privacy`,t,e`<ul class="m3-bullets">${n.setup.map(t=>e`<li>${t}</li>`)}</ul><p class="m3-note">${n.privacy}</p>`)}
        ${n.export?this.row(`download`,o?`Upload an export instead`:`How to export`,t,e`
          <ol class="m3-bullets">${n.export.how.map(t=>e`<li>${t}</li>`)}</ol>
          <p class="m3-note">Files: ${n.export.accept.replace(/\./g,``).replace(/,/g,`, `).toUpperCase()}. Everything goes through the same consent check and pseudonymisation as a live connection.</p>
          ${o?e`<div class="m3-actions">${this.upload(n,!1)}</div>`:t}`):t}
        ${n.export?.link?this.row(`link`,`Import from a Google Drive link`,e`<span class="m3-hint">${d.running?`Importing…`:`For files too large to upload`}</span>`,h(n),f):t}
      </div>
    </article>`}row(n,r,i,a,o=!1){return e`<details class="m3-expand" ?open=${o||t}><summary>${u(n,`sm`)}
        <span class="m3-expand-label">${r}${i}</span>${u(`arrow-drop-down`,`m3-chevron`)}</summary>
      <div class="m3-expand-body">${a}</div></details>`}about(t){return e`<div class="m3-conn-cols">
        <div><h4 class="m3-overline">Adds</h4><ul class="m3-bullets">${t.provides.map(t=>e`<li>${t}</li>`)}</ul></div>
        <div><h4 class="m3-overline">How it helps</h4><ul class="m3-bullets">${t.helps.map(t=>e`<li>${t}</li>`)}</ul></div>
      </div>
      <div><h4 class="m3-overline">Makes more certain</h4><div class="m3-chips-inline tight">${t.improves_labels.map(t=>e`<span class="m3-assist plain">${t}</span>`)}</div></div>`}upload(t,n){return e`<span class="m3-file">
        ${n?e`<md-filled-tonal-button @click=${C}><span slot="icon">${u(`upload`,``,!1)}</span>Upload export</md-filled-tonal-button>`:e`<md-outlined-button @click=${C}><span slot="icon">${u(`upload`,``,!1)}</span>${(t.uploads||[]).length?`Upload another file`:`Upload export`}</md-outlined-button>`}
        <input type="file" class="sr-only" tabindex="-1" aria-hidden="true" data-upload-connector=${t.id} accept=${t.export.accept}></span>`}panel(n,r,i){let a=c(),o=r[0],s=n.status===`connected`,l=n.mode===`demo data`,d=n.sync,f=this.data?.cards?.uploaded||0,p=n.name.replace(/ \(.*\)$/,``),m=n.id===`persona_cards`?f?`Your sedcards in the app`:`No sedcards yet`:n.id===`ai_drafts`?s?`Drafting with Claude is on`:`Drafting with Claude is off`:o?`Uploaded from ${p}`:l?`Running on demo data`:s?`Pulled from ${p}`:`Not connected yet`,h=[n.export&&`upload an export`,i&&`try it with demo data`,n.live&&`set up the live API`].filter(Boolean),g=n.id===`persona_cards`?`JSON or YAML upload · matched to the behaviour groups`:n.id===`ai_drafts`?s?`Groups nothing explains yet get a drafted persona hypothesis`:`Drafts are written by rules from the same data. Turn it on under Setup and privacy.`:o?`Uploaded file${r.length>1?` · ${r.length} uploads so far`:``}`:l?`Simulated, as if the source were connected`:h.length?`You can ${h.join(`, or `)}`:``,_=[];if(n.id===`persona_cards`&&f&&_.push([`Cards uploaded`,a.num(f)],[`Matched to the data`,a.num(this.data?.cards?.matched?.length||0)]),o&&_.push([`Last file`,e`${o.file}<div class="m3-hint">${a.fmtDateTime(o.at)}</div>`],[`Added`,a.uploadSummary(n.id,o.summary)||`Done`]),d){let t=d.last;_.push([`Daily sync`,d.enabled?`At ${d.schedule}`:`Off`],[`Last sync`,t?e`${a.fmtDateTime(t.at)}<div class="m3-hint">${t.ok?`${t.mode}, ${a.num(t.stored)} visits stored`:`Failed: ${t.error}`}</div>`:`Not run yet`]),d.enabled&&_.push([`Next sync`,a.fmtDateTime(d.next)])}n.live&&!n.live.configured&&_.push([`Live API`,e`Not set up<div class="m3-hint">Credentials go on the server, see Setup and privacy</div>`]);let v=i?s?e`<md-text-button data-demo=${n.demo_source} data-enable="false">Disconnect demo data</md-text-button>`:n.export?e`<md-outlined-button data-demo=${n.demo_source} data-enable="true"><span slot="icon">${u(`sparkles`,``,!1)}</span>Try with demo data</md-outlined-button>`:e`<md-filled-tonal-button data-demo=${n.demo_source} data-enable="true"><span slot="icon">${u(`sparkles`,``,!1)}</span>Try with demo data</md-filled-tonal-button>`:t,y=[n.upload?e`<md-filled-tonal-button data-tab-link="connectors" data-anchor="sedcards"><span slot="icon">${u(`id-card`,``,!1)}</span>${f?`Review sedcards`:`Upload sedcards`}</md-filled-tonal-button>`:t,n.export?this.upload(n,!o):t,d?e`<md-outlined-button data-sync-now><span slot="icon">${u(`cloud-sync`,``,!1)}</span>Sync now</md-outlined-button>`:t,v].filter(e=>e!==t);return e`<section class="m3-live" aria-label=${`${p}: status`}>
      <div class="m3-live-head"><div><h4 class="m3-live-title">${m}</h4>${g?e`<p class="m3-live-source">${g}</p>`:t}</div></div>
      ${_.length?e`<dl class="m3-facts">${_.map(([t,n])=>e`<div><dt>${t}</dt><dd>${n}</dd></div>`)}</dl>`:t}
      ${n.no_export?e`<p class="m3-note m3-inline-note">${u(`ban`,`sm`)}<span>${n.no_export}</span></p>`:t}
      ${y.length?e`<div class="m3-actions">${y}</div>`:t}
    </section>`}};customElements.define(`uxa-connectors`,w);export{w as UxaConnectors};