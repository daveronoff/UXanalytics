import{V as e,W as t}from"../shell.js";import{a as n,d as r,n as i,o as a,s as o,t as s,u as c}from"./ui-Dnpnz99r.js";var l=class extends s{render(){let s=this.data;if(!s)return e;let l=n(),u=s.privacy,d=u.ingest,f=[[`circle-check`,`Consent gate`,`Visits without analytics consent are discarded before storage.`],[`lock`,`Keyed pseudonyms`,`HMAC-SHA256, rotated ${u.pseudonym_rotation}.`],[`globe`,`No IP addresses`,`None from Google Analytics. With company lookup, IPs are truncated and discarded after the lookup.`],[`link`,`Clean URLs`,`Reduced to an allow-list of query parameters; e-mails, phone numbers, IBANs and IDs scrubbed.`],[`users`,`k-anonymity, k = ${u.k_anonymity}`,`On every breakdown; no individual-level views.`],[`ban`,`No special-category data`,`Nothing under Art. 9 is inferred. Age and gender only as Google's aggregates or estimates from them.`],[`type`,`Local fonts`,`Fonts are served by this app, not loaded from Google.`],[`calendar`,`Retention: ${u.retention_days} days`,`Enforced on every sync.`],[`file-text`,`Data-subject rights`,`Export and erasure via /api/dsar/*; all actions audit-logged.`]],p=Object.entries(u.suppressed_by_dimension).map(([e,t])=>({label:e.replace(/_/g,` `),visitors:t})).sort((e,t)=>t.visitors-e.visitors).slice(0,10);return t`
      ${o(`Privacy and compliance`,`How visits are filtered, pseudonymised and aggregated before anything is shown.`)}
      ${u.using_dev_secret?t`<section class="m3-card m3-banner error">${a(`triangle-alert`)}<p><strong>Development secret in use.</strong>
        Set <code>UXA_PSEUDONYM_SECRET</code> before processing real data.</p></section>`:e}
      ${r([{icon:`download`,label:`Visits received`,value:l.num(d.received)},{icon:`ban`,label:`Dropped: no consent`,value:l.num(d.dropped_no_consent)},{icon:`lock`,label:`Stored, pseudonymised`,value:l.num(d.stored)},{icon:`eye`,label:`Breakdown cells hidden`,value:l.num(u.cells_suppressed)}])}
      <div class="m3-grid-2">
        <section class="m3-card">${i(`shield-check`,`Safeguards active`)}
          <ul class="m3-list divided">${f.map(([e,n,r])=>t`<li class="m3-list-item">
            <span class="m3-lead tone-positive">${a(e)}</span>
            <div class="m3-list-text"><div class="m3-list-headline">${n}</div><div class="m3-list-supporting">${r}</div></div><span></span></li>`)}</ul>
          <div class="m3-actions"><md-text-button href="/api/privacy/ropa" target="_blank"><span slot="icon">${a(`file-text`)}</span>Open the record of processing (JSON)</md-text-button></div>
        </section>
        <section class="m3-card">${i(`eye`,`Hidden cells by dimension`,t`<span class="m3-hint">Fewer than ${u.k_anonymity} visitors</span>`)}
          ${c(l.bars(p))}
          <p class="m3-note">Connected sources: ${u.sources.map(e=>l.connectorName(e)).join(`, `)}.</p></section>
      </div>`}};customElements.define(`uxa-privacy`,l);export{l as UxaPrivacy};