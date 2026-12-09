import{V as e,W as t,t as n}from"../shell.js";import"./settings-ui-B61NjIvO.js";import"./filled-tonal-button-BeDmaxpK.js";import"./outlined-button-C7Of4RF0.js";import{a as r,i,n as a,r as o,t as s}from"./sedcard-manager-D092vMx3.js";import{a as c,n as l,o as u,s as d,t as f,u as p}from"./ui-Dnpnz99r.js";var m={connected:`circle-check`,available:`circle`,planned:`clock`},h=[[`connected`,`Connected`,`Data from these sources is in the analysis`],[`available`,`Available`,`Implemented: try them with demo data, upload an export, or set up credentials`],[`planned`,`Planned`,`Described, not implemented yet`]],g={persona_cards:`What your sedcards add`,file_import:`What a file import adds`},_=`<script>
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
<\/script>`,v=e=>e.currentTarget.parentElement.querySelector(`input[type=file]`).click(),y=class extends f{render(){let n=this.data;if(!n)return e;let r=n.connectors,i=n.data_mode===`uploaded`,a=r.filter(e=>e.status===`connected`).length;return t`
      ${d(`Connectors`,`${a} of ${r.length} connected. Google Analytics is the base; each further source makes specific assumptions more certain.`)}
      ${n.has_demo===!1?t`<section class="m3-card m3-banner">${u(`database`)}<p>${n.metrics?.visitors?t`<strong>You're looking at this site's own data.</strong> Upload more files below, or set up a live source under Setup › Sites.`:t`<strong>This site has no data yet.</strong> Upload an export from Google Analytics or Mouseflow below, or set up a live source
            under Setup › Sites. The first day with data fills every page.`}</p></section>`:i?t`<section class="m3-card m3-banner tonal">${u(`database`)}<p><strong>You're looking at your uploaded data.</strong>
          The demo data is switched off. Upload more files below, or go back to the demo data, which removes everything you uploaded.</p>
          <md-text-button data-reset-demo>Back to demo data</md-text-button></section>`:t`<section class="m3-card m3-banner">${u(`info`)}<p>You're looking at demo data. Connectors that are implemented can be tried with demo data first:
          the whole analysis is rebuilt as if the source were connected. Connectors whose tool can export data also take a file, and your first file with visits replaces the demo data.</p></section>`}
      ${this.sedcards(n)}
      ${h.map(([n,a,o])=>{let s=r.filter(e=>e.status===n);return s.length?t`<section class="m3-conn-section" aria-labelledby=${`sec-${n}`}>
          <div class="m3-section-head"><h2 class="m3-section-title" id=${`sec-${n}`}>${a} <span class="m3-count">${s.length}</span></h2><p class="m3-supporting">${o}</p></div>
          <div class="m3-conn-grid">${s.map(e=>this.card(e,i))}</div></section>`:e})}`}sedcards(d){let f=c(),m=n(),h=d.cards,g=m.can(`editor`),_=h.unmatched||[],y=(h.suggested_new||[]).map(e=>f.persona(e)).filter(Boolean),b=(e,n=``)=>t`<button class="m3-assist" data-scope=${e.id} style="--gc:${f.gc(e.group)}">${p(m.avatar(e,20))}${e.alias}${n}</button>`;return t`<section class="m3-card" id="sedcards">
      ${l(`id-card`,`Check your own persona sedcards`,h.uploaded?t`<span class="m3-hint">${h.uploaded} uploaded</span>`:e)}
      <p class="m3-body">Upload your team's persona cards as JSON or YAML. Each card is matched to a behaviour group, every field is checked against the data,
        and you get concrete suggestions. Matched personas then carry your names and titles across the app.</p>
      <div class="m3-actions">
        <span class="m3-file"><md-filled-button @click=${v}><span slot="icon">${u(`upload`,``,!1)}</span>Upload sedcards</md-filled-button>
          <input type="file" id="cards-file" accept=".json,.yaml,.yml,application/json" class="sr-only" tabindex="-1" aria-hidden="true"></span>
        ${h.uploaded?t`<md-filled-tonal-button @click=${()=>s()}>
          <span slot="icon">${u(g?`pencil`:`eye`,``,!1)}</span>${g?`View & edit sedcards`:`View sedcards`}
        </md-filled-tonal-button>`:e}
        <md-outlined-button data-download-template>Download the template</md-outlined-button>
        ${h.uploaded?t`<md-text-button data-remove-cards>Remove uploaded cards</md-text-button>`:e}
      </div>
      ${h.uploaded?t`<div class="m3-grid-2 m3-sedcard-result">
        <div><h3 class="m3-subhead">Matched to the data</h3>${h.matched.length?t`<ul class="m3-list dense">${h.matched.map(n=>{let a=f.persona(n.persona);return a?t`<li class="m3-list-item">
            <span class="m3-lead tone-positive">${u(`circle-check`)}</span><div class="m3-list-text"><div class="m3-fit-line">${b(a)}<span class="m3-fit" title="Match score ${n.fit.toFixed(2)} on a 0 to 1 scale"><strong>${i(n.fit)}</strong> ${r(n.fit)}</span></div>
            ${n.topic==null?e:t`<div class="m3-list-supporting">${o(n)}</div>`}</div>
            <md-icon-button class="m3-trailing" aria-label=${`${g?`View or edit`:`View`} ${a.alias}'s sedcard`} title=${g?`View or edit sedcard`:`View sedcard`}
              @click=${()=>s({cardId:n.card_id})}>${u(g?`pencil`:`eye`)}</md-icon-button></li>`:e})}</ul>`:t`<p class="m3-supporting">None.</p>`}</div>
        <div><h3 class="m3-subhead">Not found in the data</h3>${_.length?t`<ul class="m3-list dense">${_.map(e=>t`<li class="m3-list-item">
            <span class="m3-lead tone-negative">${u(`circle-x`)}</span><div class="m3-list-text"><div class="m3-list-headline wrap"><strong>${e.name}</strong>${e.title?`, ${e.title}`:``}</div>
            <div class="m3-list-supporting">No behaviour group fits (best match ${i(e.best_fit)}, a card needs at least 30%). Check whether this persona uses the website at all.</div></div>
            <md-icon-button class="m3-trailing" aria-label=${`${g?`View or edit`:`View`} ${e.name}'s sedcard`} title=${g?`View or edit sedcard`:`View sedcard`}
              @click=${()=>s({cardId:e.card_id})}>${u(g?`pencil`:`eye`)}</md-icon-button></li>`)}</ul>`:t`<p class="m3-supporting">Every card matches a group.</p>`}</div>
        <div class="m3-expanders m3-fit-help">${a()}</div>
        ${y.length?t`<div><h3 class="m3-subhead">Groups your cards don't describe yet</h3>
          <div class="m3-chips-inline">${y.map(e=>b(e,`, ${e.title}, ${f.pct(e.share)}`))}</div>
          <p class="m3-note">Consider writing new sedcards for these groups.</p></div>`:e}
      </div>`:e}
    </section>`}card(n,r){let i=n.uploads||[],a=!(!n.demo_source||n.required||r||i.length||this.data?.has_demo===!1),o=!!n.live?.configured,s=n.status===`planned`,l=n.name.replace(/ \(.*\)$/,``),d=n.link_import||{},f=!!d.running||d.step===`done`&&!d.ok;return t`<article class="m3-card m3-conn ${n.status}" id=${`conn-${n.id}`}>
      <header class="m3-conn-head"><span class="m3-icon-box">${u(n.icon)}</span>
        <div class="m3-list-text"><h3 class="m3-conn-name">${n.name}</h3><div class="m3-list-supporting">${n.category}</div></div>
        <span class="m3-status ${n.status}">${u(m[n.status],`sm`)}${c().cap(n.status)}${n.mode?`, ${n.mode}`:``}</span></header>
      ${s?t`<p class="m3-supporting m3-conn-lead">${n.helps[0]}.</p>`:o?this.live(n.live):this.panel(n,i,a)}
      <div class="m3-expanders">
        ${n.live?this.gaLink(n.live):e}
        ${this.row(`info`,g[n.id]||`What ${l} ${s?`would add`:`adds`}`,e,this.about(n))}
        ${this.row(`shield-check`,`Setup and privacy`,e,t`<ul class="m3-bullets">${n.setup.map(e=>t`<li>${e}</li>`)}</ul><p class="m3-note">${n.privacy}</p>`)}
        ${n.export?this.row(`download`,o?`Upload an export instead`:`How to export`,e,t`
          <ol class="m3-bullets">${n.export.how.map(e=>t`<li>${e}</li>`)}</ol>
          <p class="m3-note">Files: ${n.export.accept.replace(/\./g,``).replace(/,/g,`, `).toUpperCase()}. Everything goes through the same consent check and pseudonymisation as a live connection.</p>
          ${o?t`<div class="m3-actions">${this.upload(n,!1)}</div>`:e}`):e}
        ${n.export?.link?this.row(`link`,`Import from a Google Drive link`,t`<span class="m3-hint">${d.running?`Importing…`:`For files too large to upload`}</span>`,this.linkImport(n),f):e}
      </div>
    </article>`}row(n,r,i,a,o=!1){return t`<details class="m3-expand" ?open=${o||e}><summary>${u(n,`sm`)}
        <span class="m3-expand-label">${r}${i}</span>${u(`arrow-drop-down`,`m3-chevron`)}</summary>
      <div class="m3-expand-body">${a}</div></details>`}about(e){return t`<div class="m3-conn-cols">
        <div><h4 class="m3-overline">Adds</h4><ul class="m3-bullets">${e.provides.map(e=>t`<li>${e}</li>`)}</ul></div>
        <div><h4 class="m3-overline">How it helps</h4><ul class="m3-bullets">${e.helps.map(e=>t`<li>${e}</li>`)}</ul></div>
      </div>
      <div><h4 class="m3-overline">Makes more certain</h4><div class="m3-chips-inline tight">${e.improves_labels.map(e=>t`<span class="m3-assist plain">${e}</span>`)}</div></div>`}upload(e,n){return t`<span class="m3-file">
        ${n?t`<md-filled-tonal-button @click=${v}><span slot="icon">${u(`upload`,``,!1)}</span>Upload export</md-filled-tonal-button>`:t`<md-outlined-button @click=${v}><span slot="icon">${u(`upload`,``,!1)}</span>${(e.uploads||[]).length?`Upload another file`:`Upload export`}</md-outlined-button>`}
        <input type="file" class="sr-only" tabindex="-1" aria-hidden="true" data-upload-connector=${e.id} accept=${e.export.accept}></span>`}panel(n,r,i){let a=c(),o=r[0],s=n.status===`connected`,l=n.mode===`demo data`,d=n.sync,f=this.data?.cards?.uploaded||0,p=n.name.replace(/ \(.*\)$/,``),m=n.id===`persona_cards`?f?`Your sedcards in the app`:`No sedcards yet`:n.id===`ai_drafts`?s?`Drafting with Claude is on`:`Drafting with Claude is off`:o?`Uploaded from ${p}`:l?`Running on demo data`:s?`Pulled from ${p}`:`Not connected yet`,h=[n.export&&`upload an export`,i&&`try it with demo data`,n.live&&`set up the live API`].filter(Boolean),g=n.id===`persona_cards`?`JSON or YAML upload · matched to the behaviour groups`:n.id===`ai_drafts`?s?`Groups nothing explains yet get a drafted persona hypothesis`:`Drafts are written by rules from the same data. Turn it on under Setup and privacy.`:o?`Uploaded file${r.length>1?` · ${r.length} uploads so far`:``}`:l?`Simulated, as if the source were connected`:h.length?`You can ${h.join(`, or `)}`:``,_=[];if(n.id===`persona_cards`&&f&&_.push([`Cards uploaded`,a.num(f)],[`Matched to the data`,a.num(this.data?.cards?.matched?.length||0)]),o&&_.push([`Last file`,t`${o.file}<div class="m3-hint">${a.fmtDateTime(o.at)}</div>`],[`Added`,a.uploadSummary(n.id,o.summary)||`Done`]),d){let e=d.last;_.push([`Daily sync`,d.enabled?`At ${d.schedule}`:`Off`],[`Last sync`,e?t`${a.fmtDateTime(e.at)}<div class="m3-hint">${e.ok?`${e.mode}, ${a.num(e.stored)} visits stored`:`Failed: ${e.error}`}</div>`:`Not run yet`]),d.enabled&&_.push([`Next sync`,a.fmtDateTime(d.next)])}n.live&&!n.live.configured&&_.push([`Live API`,t`Not set up<div class="m3-hint">Credentials go on the server, see Setup and privacy</div>`]);let v=i?s?t`<md-text-button data-demo=${n.demo_source} data-enable="false">Disconnect demo data</md-text-button>`:n.export?t`<md-outlined-button data-demo=${n.demo_source} data-enable="true"><span slot="icon">${u(`sparkles`,``,!1)}</span>Try with demo data</md-outlined-button>`:t`<md-filled-tonal-button data-demo=${n.demo_source} data-enable="true"><span slot="icon">${u(`sparkles`,``,!1)}</span>Try with demo data</md-filled-tonal-button>`:e,y=[n.upload?t`<md-filled-tonal-button data-tab-link="connectors" data-anchor="sedcards"><span slot="icon">${u(`id-card`,``,!1)}</span>${f?`Review sedcards`:`Upload sedcards`}</md-filled-tonal-button>`:e,n.export?this.upload(n,!o):e,d?t`<md-outlined-button data-sync-now><span slot="icon">${u(`cloud-sync`,``,!1)}</span>Sync now</md-outlined-button>`:e,v].filter(t=>t!==e);return t`<section class="m3-live" aria-label=${`${p}: status`}>
      <div class="m3-live-head"><div><h4 class="m3-live-title">${m}</h4>${g?t`<p class="m3-live-source">${g}</p>`:e}</div></div>
      ${_.length?t`<dl class="m3-facts">${_.map(([e,n])=>t`<div><dt>${e}</dt><dd>${n}</dd></div>`)}</dl>`:e}
      ${n.no_export?t`<p class="m3-note m3-inline-note">${u(`ban`,`sm`)}<span>${n.no_export}</span></p>`:e}
      ${y.length?t`<div class="m3-actions">${y}</div>`:e}
    </section>`}linkImport(e){let n=e.link_import||{},r=!!n.running,i=c();return t`<form class="m3-link-import" data-link-form=${e.id} @submit=${e=>e.preventDefault()}>
      <div class="m3-link-row">
        <md-outlined-text-field label="Google Drive share link" type="url" inputmode="url" autocomplete="off"
          placeholder="https://drive.google.com/file/d/…" ?disabled=${r} data-link-input=${e.id}></md-outlined-text-field>
        <md-outlined-button type="submit" data-import-link=${e.id} ?disabled=${r}><span slot="icon">${u(`link`)}</span>Import</md-outlined-button>
      </div>
      ${r?t`<p class="m3-note" role="status">${u(`refresh`,`sm`)} Importing${n.file?` ${n.file}`:``}: ${i.num(n.mb||0)}${n.total_mb?` of ${i.num(n.total_mb)}`:``} MB read. You can keep working.</p>`:n.step===`done`&&!n.ok?t`<p class="m3-note m3-inline-note" role="status">${u(`triangle-alert`,`sm`)} ${n.error}</p>`:t`<p class="m3-note">Share the file as “Anyone with the link” (Viewer). The server reads it directly, without saving it, keeps a sample of about 30,000 visits, and doesn't store the link. Unshare the file afterwards.</p>`}
    </form>`}live(n){let r=c(),i=n.last,a=!n.running&&i&&!i.ok,o=n.running?t`<span class="m3-status available">${u(`cloud-sync`,`sm`)}Pulling…</span>`:a?t`<span class="m3-status error">${u(`circle-alert`,`sm`)}Needs attention</span>`:i?e:t`<span class="m3-status">${u(`circle`,`sm`)}Not pulled yet</span>`,s=n.website?.name||n.website?.domain||`Website not checked yet`,l=n.calls_this_month||0,d=n.monthly_quota||1,f=Math.min(100,100*l/d);return t`<section class="m3-live" aria-label="Mouseflow live API">
      <div class="m3-live-head"><div><h4 class="m3-live-title">Pulled from Mouseflow</h4>
        <p class="m3-live-source">Live API, ${String(n.region).toUpperCase()} · every night and on demand</p></div>${o}</div>
      <dl class="m3-facts">
        <div><dt>Website</dt><dd>${s}</dd></div>
        <div><dt>Last pull</dt><dd>${i?r.fmtDateTime(i.at):`Never`}</dd></div>
        ${this.coverage(n,i)}
        <div><dt>API calls this month</dt><dd>${r.num(l)} <span class="m3-hint">of ${r.num(d)}</span>
          <div class="m3-meter" role="meter" aria-label="API calls used this month" aria-valuenow=${l} aria-valuemin="0" aria-valuemax=${d}
            aria-valuetext=${`${r.num(l)} of ${r.num(d)}`}><span style="width:${f}%"></span></div></dd></div>
      </dl>
      ${n.running?this.pulling(n.progress):e}
      ${a?t`<div class="m3-live-error">${u(`circle-alert`,`sm`)}<div><p>${i.error}</p>
        ${i.detail?t`<details class="m3-live-detail"><summary>Details</summary><pre>${i.detail}</pre></details>`:e}</div></div>`:e}
      <div class="m3-actions">
        <md-filled-tonal-button data-mf-sync ?disabled=${n.running}><span slot="icon">${u(`cloud-sync`,``,!1)}</span>Pull now</md-filled-tonal-button>
        <md-outlined-button data-mf-test>Test connection</md-outlined-button>
      </div></section>`}coverage(n,r){let i=c(),a=r?.ok?r.coverage:null,o=n.pending;if(!a&&!o)return e;let s=o?Math.round((Date.parse(o.until)-Date.parse(o.since))/864e5)+1:0,l=a&&!a.sample&&a.pulled>=a.reported;return t`<div><dt>Recordings</dt><dd>${a?l?t`${i.num(a.pulled)} <span class="m3-hint">all Mouseflow has</span>`:t`${i.num(a.pulled)} <span class="m3-hint">of ${i.num(a.reported)}${a.sample?`, ${i.num(a.sample)} a day`:``}</span>`:e}
      ${o?t`<p class="m3-hint">${i.num(s)} older ${s===1?`day`:`days`} still to load. The next pull carries on.</p>`:e}</dd></div>`}gaLink(n){let r=c(),i=n.configured?n.last:null,a=i?.ok&&i.recordings||0,o=i?.with_ga_client_id||0,s=i?.joined_to_ga4_visits||0,l=a?o===0?`missing`:s===0?`nomatch`:`ok`:`unknown`,d=l===`ok`?`${r.num(s)} of ${r.num(a)} recordings linked`:l===`unknown`?`shows after the next pull`:l===`nomatch`?`ids arrive, no GA visits to match yet`:`not set up yet`;return t`<details class="m3-expand m3-ga-link"><summary>${u(l===`ok`?`circle-check`:`link`,`sm`)}
        <span class="m3-expand-label">Match with Google Analytics visits <span class="m3-hint">Optional, ${d}</span></span>${u(`arrow-drop-down`,`m3-chevron`)}</summary>
      <p class="m3-supporting">The recordings above come from Mouseflow either way. Matched, a recording's rage clicks and errors count for the same visit,
        persona and task as its Google Analytics data, instead of as a separate visit.
        ${a?t`In the last pull, <strong>${r.num(o)} of ${r.num(a)}</strong> recordings carried the GA client id and <strong>${r.num(s)}</strong>
          were matched to their Google Analytics visit.`:e}
        ${l===`nomatch`?` The ids arrive, but no matching Google Analytics visit is in the app yet: connect the GA4 BigQuery export or upload a GA4 export.`:``}</p>
      ${l===`ok`?e:t`<h5 class="m3-overline">How to set it up</h5>
        <ol class="m3-bullets">
          <li>In Google Tag Manager, add a tag of type <strong>Custom HTML</strong> with the code below, fired on <strong>All Pages</strong>
            with the same consent condition as Mouseflow. Or paste it into the site template after the Mouseflow script.</li>
          <li>It reads Google Analytics' <code>_ga</code> cookie and sets it as the Mouseflow variable <code>ga_client_id</code>.</li>
          <li>New recordings carry it from then on. After the next pull, this row shows how many were matched.</li>
        </ol>
        <pre class="m3-code">${_}</pre>
        <div class="m3-actions"><md-outlined-button @click=${()=>navigator.clipboard.writeText(_).then(()=>window.uxaUI?.snackbar(`Code copied`))}>
          <span slot="icon">${u(`content-copy`)}</span>Copy the code</md-outlined-button></div>
        <p class="m3-note">The client id is a random number Google Analytics stores in the browser, not a name or e-mail address. The app turns it into the same
          keyed pseudonym as the visit and never stores it as it is.</p>`}
    </details>`}pulling(e){let n=c(),r=e&&e.days?Math.round(100*e.days_done/e.days):0,i=e?e.step===`analysing`?`Adding ${n.num(e.recordings)} recordings to the analysis…`:`Day ${e.days_done} of ${e.days} · ${n.num(e.recordings)} recordings so far`:`Starting…`;return t`<div class="m3-live-progress"><div class="m3-progress" role="progressbar" aria-label="Mouseflow pull" aria-valuenow=${r} aria-valuemin="0" aria-valuemax="100">
      <span style="width:${Math.max(r,2)}%"></span></div><p class="m3-supporting" aria-live="polite">${i}</p></div>`}};customElements.define(`uxa-connectors`,y);export{y as UxaConnectors};