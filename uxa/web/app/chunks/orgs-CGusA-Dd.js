import{V as e,W as t}from"../shell.js";import{a as n,n as r,o as i,s as a,t as o}from"./ui-Dnpnz99r.js";var s=class extends o{render(){let o=this.data;if(!o)return e;let s=n(),c=o.organizations;return t`
      ${a(`Organisations`,`${s.pct(c.coverage)} of visitors on identifiable corporate networks`)}
      <section class="m3-card">${r(`building-2`,`Organisations, most visitors first`)}
        ${c.organizations.length?t`
        <div class="m3-cols-head m3-org" aria-hidden="true"><span>Organisation</span><span>Visitors</span><span>Roles</span><span>Intent</span></div>
        <ul class="m3-list divided">${c.organizations.map(n=>t`<li class="m3-list-item m3-org">
          <span class="m3-lead">${i(`building-2`)}</span>
          <div class="m3-list-text">
            <div class="m3-list-headline">${n.name}${n.converted?t`<span class="m3-status connected">${i(`circle-check`,`sm`)}Converted</span>`:e}</div>
            <div class="m3-list-supporting">${n.industry} · ${n.size_band}</div>
            <div class="m3-chips-inline">
              <span class="m3-assist">${i(s.STAGE_ICON[n.furthest_stage]||`flag`,`sm`)}Furthest: ${s.cap(n.furthest_stage)}</span>
              ${n.top_topics.map(e=>t`<span class="m3-assist plain">${e}</span>`)}
            </div>
          </div>
          <span class="m3-metric" data-label="Visitors">${s.num(n.visitors)}</span>
          <span class="m3-metric" data-label="Roles">${n.committee_breadth}</span>
          <span class="m3-metric strong" data-label="Intent">${n.avg_intent}</span>
        </li>`)}</ul>`:t`<p class="m3-supporting">No organisation has enough visitors to be listed.</p>`}
        <p class="m3-note">Only organisations with at least ${o.k_anonymity} visitors are listed. Home and mobile networks are never resolved,
          and per-role counts inside an organisation are never shown.</p></section>`}};customElements.define(`uxa-orgs`,s);export{s as UxaOrgs};