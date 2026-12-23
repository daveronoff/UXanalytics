import{C as e,D as t,E as n,O as r,S as i,_ as a,lt as o,ot as s,pt as c,w as l,y as u}from"../shell.js";var d=class extends a{render(){let a=this.data;if(!a)return s;let d=i(),f=a.privacy,p=f.ingest,m=[[`circle-check`,`Consent gate`,`Visits without analytics consent are discarded before storage.`],[`lock`,`Keyed pseudonyms`,`HMAC-SHA256, rotated ${f.pseudonym_rotation}.`],[`globe`,`No IP addresses`,`None from Google Analytics. With company lookup, IPs are truncated and discarded after the lookup.`],[`link`,`Clean URLs`,`Reduced to an allow-list of query parameters; e-mails, phone numbers, IBANs and IDs scrubbed.`],[`users`,`k-anonymity, k = ${f.k_anonymity}`,`On every breakdown; no individual-level views.`],[`ban`,`No special-category data`,`Nothing under Art. 9 is inferred. Age and gender only as Google's aggregates or estimates from them.`],[`type`,`Local fonts`,`Fonts are served by this app, not loaded from Google.`],[`calendar`,`Retention: ${f.retention_days} days`,`Enforced on every sync.`],[`file-text`,`Data-subject rights`,`Export and erasure via /api/dsar/*; all actions audit-logged.`]],h=Object.entries(f.suppressed_by_dimension).map(([e,t])=>({label:e.replace(/_/g,` `),visitors:t})).sort((e,t)=>t.visitors-e.visitors).slice(0,10);return o`
      ${l(`Privacy and compliance`,`How visits are filtered, pseudonymised and aggregated before anything is shown.`,void 0,t(this,`privacy`,!1))}
      ${f.using_dev_secret&&c()?.can(`admin`)?o`<section class="m3-card m3-banner error">${e(`triangle-alert`)}<p><strong>Development secret in use.</strong>
        Set <code>UXA_PSEUDONYM_SECRET</code> before processing real data.</p></section>`:s}
      ${r([{icon:`download`,label:`Visits received`,value:d.num(p.received)},{icon:`ban`,label:`Dropped: no consent`,value:d.num(p.dropped_no_consent)},{icon:`lock`,label:`Stored, pseudonymised`,value:d.num(p.stored)},{icon:`eye`,label:`Breakdown cells hidden`,value:d.num(f.cells_suppressed)}])}
      <div class="m3-grid-2">
        <section class="m3-card">${u(`shield-check`,`Safeguards active`)}
          <ul class="m3-list divided">${m.map(([t,n,r])=>o`<li class="m3-list-item">
            <span class="m3-lead tone-positive">${e(t)}</span>
            <div class="m3-list-text"><div class="m3-list-headline">${n}</div><div class="m3-list-supporting">${r}</div></div><span></span></li>`)}</ul>
          <div class="m3-actions"><md-text-button href="/api/privacy/ropa" target="_blank"><span slot="icon">${e(`file-text`)}</span>Open the record of processing (JSON)</md-text-button></div>
        </section>
        <section class="m3-card">${u(`eye`,`Hidden cells by dimension`,o`<span class="m3-hint">Fewer than ${f.k_anonymity} visitors</span>`)}
          ${n(d.bars(h))}
          <p class="m3-note">Connected sources: ${f.sources.map(e=>d.connectorName(e)).join(`, `)}.</p></section>
      </div>`}};customElements.define(`uxa-privacy`,d);export{d as UxaPrivacy};