import{W as e,c as t,d as n,i as r,o as i,q as a,r as o,s,t as c}from"../shell.js";var l=class extends c{constructor(...e){super(...e),this.sortBy=`visitors`}static{this.properties={...c.properties,sortBy:{state:!0}}}render(){let c=this.data;if(!c)return e;let l=i(),u=c.organizations,d=this.sortBy===`intent`?`avg_intent`:`visitors`,f=[...u.organizations].sort((e,t)=>t[d]-e[d]||t.visitors-e.visitors||t.avg_intent-e.avg_intent);return a`
      ${t(`Organisations`,`${l.pct(u.coverage)} of visitors on identifiable corporate networks`,r(this,`orgs`),n(this,`orgs`,!1))}
      ${c.available?.organizations?e:a`<section class="m3-card">${o(`building-2`,`Organisations aren't resolved on this site`)}
        <p class="m3-supporting">Organisation names come from looking up the network a visit comes from, and only for identifiable corporate networks.
          That lookup is not switched on here, so no organisation is listed. Home and mobile networks are never resolved, and nothing leaves your
          own collector: visits are not sent to a third party to find out who they are.</p></section>`}
      <section class="m3-card">${o(`building-2`,this.sortBy===`intent`?`Organisations, highest intent first`:`Organisations, most visitors first`)}
        ${u.organizations.length>1?a`<uxa-select-chip sort label="Sort" .value=${this.sortBy}
          .options=${[{value:`visitors`,label:`By visitors`},{value:`intent`,label:`By intent`}]}
          @change=${e=>{this.sortBy=e.detail}}></uxa-select-chip>`:e}
        ${u.organizations.length?a`
        <div class="m3-cols-head m3-org" aria-hidden="true"><span>Organisation</span><span>Visitors</span><span>Roles</span><span>Intent</span></div>
        <ul class="m3-list divided">${f.map(t=>a`<li class="m3-list-item m3-org">
          <span class="m3-lead">${s(`building-2`)}</span>
          <div class="m3-list-text">
            <div class="m3-list-headline">${t.name}${t.converted?a`<span class="m3-status connected">${s(`circle-check`,`sm`)}Converted</span>`:e}</div>
            <div class="m3-list-supporting">${t.industry} · ${t.size_band}</div>
            <div class="m3-chips-inline">
              <span class="m3-assist">${s(l.STAGE_ICON[t.furthest_stage]||`flag`,`sm`)}Furthest: ${l.cap(t.furthest_stage)}</span>
              ${t.top_topics.map(e=>a`<span class="m3-assist plain">${e}</span>`)}
            </div>
          </div>
          <span class="m3-metric" data-label="Visitors">${l.num(t.visitors)}</span>
          <span class="m3-metric" data-label="Roles">${t.committee_breadth}</span>
          <span class="m3-metric strong" data-label="Intent">${t.avg_intent}</span>
        </li>`)}</ul>`:a`<p class="m3-supporting">No organisation has enough visitors to be listed.</p>`}
        <p class="m3-note">Only organisations with at least ${c.k_anonymity} visitors are listed. Home and mobile networks are never resolved,
          and per-role counts inside an organisation are never shown.</p></section>`}};customElements.define(`uxa-orgs`,l);export{l as UxaOrgs};