import{A as e,C as t,D as n,E as r,S as i,T as a,b as o,ft as s,lt as c}from"../shell.js";var l=class extends o{constructor(...e){super(...e),this.sortBy=`visitors`}static{this.properties={...o.properties,sortBy:{state:!0}}}render(){let o=this.data;if(!o)return c;let l=a(),u=o.organizations,d=this.sortBy===`intent`?`avg_intent`:`visitors`,f=[...u.organizations].sort((e,t)=>t[d]-e[d]||t.visitors-e.visitors||t.avg_intent-e.avg_intent);return s`
      ${n(`Organisations`,`${l.pct(u.coverage)} of visitors on identifiable corporate networks`,t(this,`orgs`),e(this,`orgs`,!1))}
      ${o.available?.organizations?c:s`<section class="m3-card">${i(`building-2`,`Organisations aren't resolved on this site`)}
        <p class="m3-supporting">Organisation names come from looking up the network a visit comes from, and only for identifiable corporate networks.
          That lookup is not switched on here, so no organisation is listed. Home and mobile networks are never resolved, and nothing leaves your
          own collector: visits are not sent to a third party to find out who they are.</p></section>`}
      <section class="m3-card">${i(`building-2`,this.sortBy===`intent`?`Organisations, highest intent first`:`Organisations, most visitors first`)}
        ${u.organizations.length>1?s`<uxa-select-chip sort label="Sort" .value=${this.sortBy}
          .options=${[{value:`visitors`,label:`By visitors`},{value:`intent`,label:`By intent`}]}
          @change=${e=>{this.sortBy=e.detail}}></uxa-select-chip>`:c}
        ${u.organizations.length?s`
        <div class="m3-cols-head m3-org" aria-hidden="true"><span>Organisation</span><span>Visitors</span><span>Roles</span><span>Intent</span></div>
        <ul class="m3-list divided">${f.map(e=>s`<li class="m3-list-item m3-org">
          <span class="m3-lead">${r(`building-2`)}</span>
          <div class="m3-list-text">
            <div class="m3-list-headline">${e.name}${e.converted?s`<span class="m3-status connected">${r(`circle-check`,`sm`)}Converted</span>`:c}</div>
            <div class="m3-list-supporting">${e.industry} · ${e.size_band}</div>
            <div class="m3-chips-inline">
              <span class="m3-assist">${r(l.STAGE_ICON[e.furthest_stage]||`flag`,`sm`)}Furthest: ${l.cap(e.furthest_stage)}</span>
              ${e.top_topics.map(e=>s`<span class="m3-assist plain">${e}</span>`)}
            </div>
          </div>
          <span class="m3-metric" data-label="Visitors">${l.num(e.visitors)}</span>
          <span class="m3-metric" data-label="Roles">${e.committee_breadth}</span>
          <span class="m3-metric strong" data-label="Intent">${e.avg_intent}</span>
        </li>`)}</ul>`:s`<p class="m3-supporting">No organisation has enough visitors to be listed.</p>`}
        <p class="m3-note">Only organisations with at least ${o.k_anonymity} visitors are listed. Home and mobile networks are never resolved,
          and per-role counts inside an organisation are never shown.</p></section>`}};customElements.define(`uxa-orgs`,l);export{l as UxaOrgs};