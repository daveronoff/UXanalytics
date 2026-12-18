import{F as e,H as t,R as n}from"../shell.js";import{a as r,d as i,f as a,n as o,o as s,s as c,t as l,u}from"./ui-CWNZ2aEw.js";var d=class extends l{render(){let l=this.data;if(!l)return e;let d=r(),f=l.privacy,p=f.ingest,m=[[`circle-check`,`Consent gate`,`Visits without analytics consent are discarded before storage.`],[`lock`,`Keyed pseudonyms`,`HMAC-SHA256, rotated ${f.pseudonym_rotation}.`],[`globe`,`No IP addresses`,`None from Google Analytics. With company lookup, IPs are truncated and discarded after the lookup.`],[`link`,`Clean URLs`,`Reduced to an allow-list of query parameters; e-mails, phone numbers, IBANs and IDs scrubbed.`],[`users`,`k-anonymity, k = ${f.k_anonymity}`,`On every breakdown; no individual-level views.`],[`ban`,`No special-category data`,`Nothing under Art. 9 is inferred. Age and gender only as Google's aggregates or estimates from them.`],[`type`,`Local fonts`,`Fonts are served by this app, not loaded from Google.`],[`calendar`,`Retention: ${f.retention_days} days`,`Enforced on every sync.`],[`file-text`,`Data-subject rights`,`Export and erasure via /api/dsar/*; all actions audit-logged.`]],h=Object.entries(f.suppressed_by_dimension).map(([e,t])=>({label:e.replace(/_/g,` `),visitors:t})).sort((e,t)=>t.visitors-e.visitors).slice(0,10);return n`
      ${c(`Privacy and compliance`,`How visits are filtered, pseudonymised and aggregated before anything is shown.`,void 0,i(this,`privacy`,void 0,!1))}
      ${f.using_dev_secret&&t()?.can(`admin`)?n`<section class="m3-card m3-banner error">${s(`triangle-alert`)}<p><strong>Development secret in use.</strong>
        Set <code>UXA_PSEUDONYM_SECRET</code> before processing real data.</p></section>`:e}
      ${a([{icon:`download`,label:`Visits received`,value:d.num(p.received)},{icon:`ban`,label:`Dropped: no consent`,value:d.num(p.dropped_no_consent)},{icon:`lock`,label:`Stored, pseudonymised`,value:d.num(p.stored)},{icon:`eye`,label:`Breakdown cells hidden`,value:d.num(f.cells_suppressed)}])}
      <div class="m3-grid-2">
        <section class="m3-card">${o(`shield-check`,`Safeguards active`)}
          <ul class="m3-list divided">${m.map(([e,t,r])=>n`<li class="m3-list-item">
            <span class="m3-lead tone-positive">${s(e)}</span>
            <div class="m3-list-text"><div class="m3-list-headline">${t}</div><div class="m3-list-supporting">${r}</div></div><span></span></li>`)}</ul>
          <div class="m3-actions"><md-text-button href="/api/privacy/ropa" target="_blank"><span slot="icon">${s(`file-text`)}</span>Open the record of processing (JSON)</md-text-button></div>
        </section>
        <section class="m3-card">${o(`eye`,`Hidden cells by dimension`,n`<span class="m3-hint">Fewer than ${f.k_anonymity} visitors</span>`)}
          ${u(d.bars(h))}
          <p class="m3-note">Connected sources: ${f.sources.map(e=>d.connectorName(e)).join(`, `)}.</p></section>
      </div>`}};customElements.define(`uxa-privacy`,d);export{d as UxaPrivacy};