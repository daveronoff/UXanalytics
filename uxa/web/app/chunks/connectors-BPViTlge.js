import{B as e,L as t}from"../shell.js";import"./filled-button-DvzDL3uR.js";import"./filled-tonal-button-Cfmh9Gkh.js";import"./outlined-button-CgzykAs7.js";import{a as n,o as r,s as i,t as a}from"./ui-Bn8Otwgi.js";import"./outlined-text-field-aCO6dqwv.js";var o=`<script>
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
<\/script>`;function s(t){let i=t.link_import||{},a=!!i.running,o=n();return e`<form class="m3-link-import" data-link-form=${t.id} @submit=${e=>e.preventDefault()}>
    <div class="m3-link-row">
      <md-outlined-text-field label="Google Drive share link" type="url" inputmode="url" autocomplete="off"
        placeholder="https://drive.google.com/file/d/…" ?disabled=${a} data-link-input=${t.id}></md-outlined-text-field>
      <md-outlined-button type="submit" data-import-link=${t.id} ?disabled=${a}><span slot="icon">${r(`link`)}</span>Import</md-outlined-button>
    </div>
    ${a?e`<p class="m3-note" role="status">${r(`refresh`,`sm`)} Importing${i.file?` ${i.file}`:``}: ${o.num(i.mb||0)}${i.total_mb?` of ${o.num(i.total_mb)}`:``} MB read. You can keep working.</p>`:i.step===`done`&&!i.ok?e`<p class="m3-note m3-inline-note" role="status">${r(`triangle-alert`,`sm`)} ${i.error}</p>`:e`<p class="m3-note">Share the file as “Anyone with the link” (Viewer). The server reads it directly, without saving it, keeps a sample of about 30,000 visits, and doesn't store the link. Unshare the file afterwards.</p>`}
  </form>`}function c(t){let r=n(),i=t&&t.days?Math.round(100*t.days_done/t.days):0,a=t?t.step===`analysing`?`Adding ${r.num(t.recordings)} recordings to the analysis…`:`Day ${t.days_done} of ${t.days} · ${r.num(t.recordings)} recordings so far`:`Starting…`;return e`<div class="m3-live-progress"><div class="m3-progress" role="progressbar" aria-label="Mouseflow pull" aria-valuenow=${i} aria-valuemin="0" aria-valuemax="100">
    <span style="width:${Math.max(i,2)}%"></span></div><p class="m3-supporting" aria-live="polite">${a}</p></div>`}function l(r,i){let a=n(),o=i?.ok?i.coverage:null,s=r.pending;if(!o&&!s)return t;let c=s?Math.round((Date.parse(s.until)-Date.parse(s.since))/864e5)+1:0,l=o&&!o.sample&&o.pulled>=o.reported;return e`<div><dt>Recordings</dt><dd>${o?l?e`${a.num(o.pulled)} <span class="m3-hint">all Mouseflow has</span>`:e`${a.num(o.pulled)} <span class="m3-hint">of ${a.num(o.reported)}${o.sample?`, ${a.num(o.sample)} a day`:``}</span>`:t}
    ${s?e`<p class="m3-hint">${a.num(c)} older ${c===1?`day`:`days`} still to load. The next pull carries on.</p>`:t}</dd></div>`}function u(i){let a=n(),o=i.last,s=!i.running&&o&&!o.ok,u=i.running?e`<span class="m3-status available">${r(`cloud-sync`,`sm`)}Pulling…</span>`:s?e`<span class="m3-status error">${r(`circle-alert`,`sm`)}Needs attention</span>`:o?t:e`<span class="m3-status">${r(`circle`,`sm`)}Not pulled yet</span>`,d=i.website?.name||i.website?.domain||`Website not checked yet`,f=i.calls_this_month||0,p=i.monthly_quota||1,m=Math.min(100,100*f/p);return e`<section class="m3-live" aria-label="Mouseflow live API">
    <div class="m3-live-head"><div><h4 class="m3-live-title">Pulled from Mouseflow</h4>
      <p class="m3-live-source">Live API, ${String(i.region).toUpperCase()} · every night and on demand</p></div>${u}</div>
    <dl class="m3-facts">
      <div><dt>Website</dt><dd>${d}</dd></div>
      <div><dt>Last pull</dt><dd>${o?a.fmtDateTime(o.at):`Never`}</dd></div>
      ${l(i,o)}
      <div><dt>API calls this month</dt><dd>${a.num(f)} <span class="m3-hint">of ${a.num(p)}</span>
        <div class="m3-meter" role="meter" aria-label="API calls used this month" aria-valuenow=${f} aria-valuemin="0" aria-valuemax=${p}
          aria-valuetext=${`${a.num(f)} of ${a.num(p)}`}><span style="width:${m}%"></span></div></dd></div>
    </dl>
    ${i.running?c(i.progress):t}
    ${s?e`<div class="m3-live-error">${r(`circle-alert`,`sm`)}<div><p>${o.error}</p>
      ${o.detail?e`<details class="m3-live-detail"><summary>Details</summary><pre>${o.detail}</pre></details>`:t}</div></div>`:t}
    <div class="m3-actions">
      <md-filled-tonal-button data-mf-sync ?disabled=${i.running}><span slot="icon">${r(`cloud-sync`,``,!1)}</span>Pull now</md-filled-tonal-button>
      <md-outlined-button data-mf-test>Test connection</md-outlined-button>
    </div></section>`}function d(i){let a=n(),s=i.configured?i.last:null,c=s?.ok&&s.recordings||0,l=s?.with_ga_client_id||0,u=s?.joined_to_ga4_visits||0,d=c?l===0?`missing`:u===0?`nomatch`:`ok`:`unknown`,f=d===`ok`?`${a.num(u)} of ${a.num(c)} recordings linked`:d===`unknown`?`shows after the next pull`:d===`nomatch`?`ids arrive, no GA visits to match yet`:`not set up yet`;return e`<details class="m3-expand m3-ga-link"><summary>${r(d===`ok`?`circle-check`:`link`,`sm`)}
      <span class="m3-expand-label">Match with Google Analytics visits <span class="m3-hint">Optional, ${f}</span></span>${r(`arrow-drop-down`,`m3-chevron`)}</summary>
    <p class="m3-supporting">The recordings above come from Mouseflow either way. Matched, a recording's rage clicks and errors count for the same visit,
      persona and task as its Google Analytics data, instead of as a separate visit.
      ${c?e`In the last pull, <strong>${a.num(l)} of ${a.num(c)}</strong> recordings carried the GA client id and <strong>${a.num(u)}</strong>
        were matched to their Google Analytics visit.`:t}
      ${d===`nomatch`?` The ids arrive, but no matching Google Analytics visit is in the app yet: connect the GA4 BigQuery export or upload a GA4 export.`:``}</p>
    ${d===`ok`?t:e`<h5 class="m3-overline">How to set it up</h5>
      <ol class="m3-bullets">
        <li>In Google Tag Manager, add a tag of type <strong>Custom HTML</strong> with the code below, fired on <strong>All Pages</strong>
          with the same consent condition as Mouseflow. Or paste it into the site template after the Mouseflow script.</li>
        <li>It reads Google Analytics' <code>_ga</code> cookie and sets it as the Mouseflow variable <code>ga_client_id</code>.</li>
        <li>New recordings carry it from then on. After the next pull, this row shows how many were matched.</li>
      </ol>
      <pre class="m3-code">${o}</pre>
      <div class="m3-actions"><md-outlined-button @click=${()=>navigator.clipboard.writeText(o).then(()=>window.uxaUI?.snackbar(`Code copied`))}>
        <span slot="icon">${r(`content-copy`)}</span>Copy the code</md-outlined-button></div>
      <p class="m3-note">The client id is a random number Google Analytics stores in the browser, not a name or e-mail address. The app turns it into the same
        keyed pseudonym as the visit and never stores it as it is.</p>`}
  </details>`}var f={connected:`circle-check`,available:`circle`,planned:`clock`},p=[[`connected`,`Connected`,`Data from these sources is in the analysis`],[`available`,`Available`,`Implemented: try them with demo data, upload an export, or set up credentials`],[`planned`,`Planned`,`Described, not implemented yet`]],m={persona_cards:`What your sedcards add`,file_import:`What a file import adds`},h=e=>e.currentTarget.parentElement.querySelector(`input[type=file]`).click(),g=class extends a{render(){let n=this.data;if(!n)return t;let a=n.connectors,o=n.data_mode===`uploaded`,s=a.filter(e=>e.status===`connected`).length;return e`
      ${i(`Connectors`,`${s} of ${a.length} connected. Google Analytics is the base; each further source makes specific assumptions more certain.`)}
      ${n.has_demo===!1?e`<section class="m3-card m3-banner">${r(`database`)}<p>${n.metrics?.visitors?e`<strong>You're looking at this site's own data.</strong> Upload more files below, or set up a live source under Setup › Sites.`:e`<strong>This site has no data yet.</strong> Upload an export from Google Analytics or Mouseflow below, or set up a live source
            under Setup › Sites. The first day with data fills every page.`}</p></section>`:o?e`<section class="m3-card m3-banner tonal">${r(`database`)}<p><strong>You're looking at your uploaded data.</strong>
          The demo data is switched off. Upload more files below, or go back to the demo data, which removes everything you uploaded.</p>
          <md-text-button data-reset-demo>Back to demo data</md-text-button></section>`:e`<section class="m3-card m3-banner">${r(`info`)}<p>You're looking at demo data. Connectors that are implemented can be tried with demo data first:
          the whole analysis is rebuilt as if the source were connected. Connectors whose tool can export data also take a file, and your first file with visits replaces the demo data.</p></section>`}
      ${p.map(([n,r,i])=>{let s=a.filter(e=>e.status===n);return s.length?e`<section class="m3-conn-section" aria-labelledby=${`sec-${n}`}>
          <div class="m3-section-head"><h2 class="m3-section-title" id=${`sec-${n}`}>${r} <span class="m3-count">${s.length}</span></h2><p class="m3-supporting">${i}</p></div>
          <div class="m3-conn-grid">${s.map(e=>this.card(e,o))}</div></section>`:t})}`}card(i,a){let o=i.uploads||[],c=!(!i.demo_source||i.required||a||o.length||this.data?.has_demo===!1),l=!!i.live?.configured,p=i.status===`planned`,h=i.name.replace(/ \(.*\)$/,``),g=i.link_import||{},_=!!g.running||g.step===`done`&&!g.ok;return e`<article class="m3-card m3-conn ${i.status}" id=${`conn-${i.id}`}>
      <header class="m3-conn-head"><span class="m3-icon-box">${r(i.icon)}</span>
        <div class="m3-list-text"><h3 class="m3-conn-name">${i.name}</h3><div class="m3-list-supporting">${i.category}</div></div>
        <span class="m3-status ${i.status}">${r(f[i.status],`sm`)}${n().cap(i.status)}${i.mode?`, ${i.mode}`:``}</span></header>
      ${p?e`<p class="m3-supporting m3-conn-lead">${i.helps[0]}.</p>`:l?u(i.live):this.panel(i,o,c)}
      <div class="m3-expanders">
        ${i.live?d(i.live):t}
        ${this.row(`info`,m[i.id]||`What ${h} ${p?`would add`:`adds`}`,t,this.about(i))}
        ${this.row(`shield-check`,`Setup and privacy`,t,e`<ul class="m3-bullets">${i.setup.map(t=>e`<li>${t}</li>`)}</ul><p class="m3-note">${i.privacy}</p>`)}
        ${i.export?this.row(`download`,l?`Upload an export instead`:`How to export`,t,e`
          <ol class="m3-bullets">${i.export.how.map(t=>e`<li>${t}</li>`)}</ol>
          <p class="m3-note">Files: ${i.export.accept.replace(/\./g,``).replace(/,/g,`, `).toUpperCase()}. Everything goes through the same consent check and pseudonymisation as a live connection.</p>
          ${l?e`<div class="m3-actions">${this.upload(i,!1)}</div>`:t}`):t}
        ${i.export?.link?this.row(`link`,`Import from a Google Drive link`,e`<span class="m3-hint">${g.running?`Importing…`:`For files too large to upload`}</span>`,s(i),_):t}
      </div>
    </article>`}row(n,i,a,o,s=!1){return e`<details class="m3-expand" ?open=${s||t}><summary>${r(n,`sm`)}
        <span class="m3-expand-label">${i}${a}</span>${r(`arrow-drop-down`,`m3-chevron`)}</summary>
      <div class="m3-expand-body">${o}</div></details>`}about(t){return e`<div class="m3-conn-cols">
        <div><h4 class="m3-overline">Adds</h4><ul class="m3-bullets">${t.provides.map(t=>e`<li>${t}</li>`)}</ul></div>
        <div><h4 class="m3-overline">How it helps</h4><ul class="m3-bullets">${t.helps.map(t=>e`<li>${t}</li>`)}</ul></div>
      </div>
      <div><h4 class="m3-overline">Makes more certain</h4><div class="m3-chips-inline tight">${t.improves_labels.map(t=>e`<span class="m3-assist plain">${t}</span>`)}</div></div>`}upload(t,n){return e`<span class="m3-file">
        ${n?e`<md-filled-tonal-button @click=${h}><span slot="icon">${r(`upload`,``,!1)}</span>Upload export</md-filled-tonal-button>`:e`<md-outlined-button @click=${h}><span slot="icon">${r(`upload`,``,!1)}</span>${(t.uploads||[]).length?`Upload another file`:`Upload export`}</md-outlined-button>`}
        <input type="file" class="sr-only" tabindex="-1" aria-hidden="true" data-upload-connector=${t.id} accept=${t.export.accept}></span>`}panel(i,a,o){let s=n(),c=a[0],l=i.status===`connected`,u=i.mode===`demo data`,d=i.sync,f=this.data?.cards?.uploaded||0,p=i.name.replace(/ \(.*\)$/,``),m=i.id===`persona_cards`?f?`Your sedcards in the app`:`No sedcards yet`:i.id===`ai_drafts`?l?`Drafting with Claude is on`:`Drafting with Claude is off`:c?`Uploaded from ${p}`:u?`Running on demo data`:l?`Pulled from ${p}`:`Not connected yet`,h=[i.export&&`upload an export`,o&&`try it with demo data`,i.live&&`set up the live API`].filter(Boolean),g=i.id===`persona_cards`?`JSON or YAML upload · matched to the behaviour groups`:i.id===`ai_drafts`?l?`Groups nothing explains yet get a drafted persona hypothesis`:`Drafts are written by rules from the same data. Turn it on under Setup and privacy.`:c?`Uploaded file${a.length>1?` · ${a.length} uploads so far`:``}`:u?`Simulated, as if the source were connected`:h.length?`You can ${h.join(`, or `)}`:``,_=[];if(i.id===`persona_cards`&&f&&_.push([`Cards uploaded`,s.num(f)],[`Matched to the data`,s.num(this.data?.cards?.matched?.length||0)]),c&&_.push([`Last file`,e`${c.file}<div class="m3-hint">${s.fmtDateTime(c.at)}</div>`],[`Added`,s.uploadSummary(i.id,c.summary)||`Done`]),d){let t=d.last;_.push([`Daily sync`,d.enabled?`At ${d.schedule}`:`Off`],[`Last sync`,t?e`${s.fmtDateTime(t.at)}<div class="m3-hint">${t.ok?`${t.mode}, ${s.num(t.stored)} visits stored`:`Failed: ${t.error}`}</div>`:`Not run yet`]),d.enabled&&_.push([`Next sync`,s.fmtDateTime(d.next)])}i.live&&!i.live.configured&&_.push([`Live API`,e`Not set up<div class="m3-hint">Credentials go on the server, see Setup and privacy</div>`]);let v=o?l?e`<md-text-button data-demo=${i.demo_source} data-enable="false">Disconnect demo data</md-text-button>`:i.export?e`<md-outlined-button data-demo=${i.demo_source} data-enable="true"><span slot="icon">${r(`sparkles`,``,!1)}</span>Try with demo data</md-outlined-button>`:e`<md-filled-tonal-button data-demo=${i.demo_source} data-enable="true"><span slot="icon">${r(`sparkles`,``,!1)}</span>Try with demo data</md-filled-tonal-button>`:t,y=[i.upload?e`<md-filled-tonal-button data-tab-link="personas-setup"><span slot="icon">${r(`id-card`,``,!1)}</span>${f?`Review sedcards in the Persona studio`:`Upload sedcards in the Persona studio`}</md-filled-tonal-button>`:t,i.export?this.upload(i,!c):t,d?e`<md-outlined-button data-sync-now><span slot="icon">${r(`cloud-sync`,``,!1)}</span>Sync now</md-outlined-button>`:t,v].filter(e=>e!==t);return e`<section class="m3-live" aria-label=${`${p}: status`}>
      <div class="m3-live-head"><div><h4 class="m3-live-title">${m}</h4>${g?e`<p class="m3-live-source">${g}</p>`:t}</div></div>
      ${_.length?e`<dl class="m3-facts">${_.map(([t,n])=>e`<div><dt>${t}</dt><dd>${n}</dd></div>`)}</dl>`:t}
      ${i.no_export?e`<p class="m3-note m3-inline-note">${r(`ban`,`sm`)}<span>${i.no_export}</span></p>`:t}
      ${y.length?e`<div class="m3-actions">${y}</div>`:t}
    </section>`}};customElements.define(`uxa-connectors`,g);export{g as UxaConnectors};