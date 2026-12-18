import{F as e,R as t}from"../shell.js";import{a as n,d as r,n as i,o as a,r as o,s,t as c}from"./ui-CWNZ2aEw.js";var l=class extends c{constructor(...e){super(...e),this.sortBy=`visitors`}static{this.properties={...c.properties,sortBy:{state:!0}}}render(){let c=this.data;if(!c)return e;let l=n(),u=c.organizations,d=this.sortBy===`intent`?`avg_intent`:`visitors`,f=[...u.organizations].sort((e,t)=>t[d]-e[d]||t.visitors-e.visitors||t.avg_intent-e.avg_intent);return t`
      ${s(`Organisations`,`${l.pct(u.coverage)} of visitors on identifiable corporate networks`,o(this,`orgs`),r(this,`orgs`,void 0,!1))}
      ${c.available?.organizations?e:t`<section class="m3-card">${i(`building-2`,`Organisations aren't resolved on this site`)}
        <p class="m3-supporting">Organisation names come from looking up the network a visit comes from, and only for identifiable corporate networks.
          That lookup is not switched on here, so no organisation is listed. Home and mobile networks are never resolved, and nothing leaves your
          own collector: visits are not sent to a third party to find out who they are.</p></section>`}
      <section class="m3-card">${i(`building-2`,this.sortBy===`intent`?`Organisations, highest intent first`:`Organisations, most visitors first`)}
        ${u.organizations.length>1?t`<span class="m3-sort-group" role="group" aria-label="Sort organisations">
          ${[[`visitors`,`By visitors`],[`intent`,`By intent`]].map(([e,n])=>t`
            <button type="button" class="m3-sort-pill" aria-pressed=${this.sortBy===e?`true`:`false`} @click=${()=>{this.sortBy=e}}>${n}</button>`)}
        </span>`:e}
        ${u.organizations.length?t`
        <div class="m3-cols-head m3-org" aria-hidden="true"><span>Organisation</span><span>Visitors</span><span>Roles</span><span>Intent</span></div>
        <ul class="m3-list divided">${f.map(n=>t`<li class="m3-list-item m3-org">
          <span class="m3-lead">${a(`building-2`)}</span>
          <div class="m3-list-text">
            <div class="m3-list-headline">${n.name}${n.converted?t`<span class="m3-status connected">${a(`circle-check`,`sm`)}Converted</span>`:e}</div>
            <div class="m3-list-supporting">${n.industry} · ${n.size_band}</div>
            <div class="m3-chips-inline">
              <span class="m3-assist">${a(l.STAGE_ICON[n.furthest_stage]||`flag`,`sm`)}Furthest: ${l.cap(n.furthest_stage)}</span>
              ${n.top_topics.map(e=>t`<span class="m3-assist plain">${e}</span>`)}
            </div>
          </div>
          <span class="m3-metric" data-label="Visitors">${l.num(n.visitors)}</span>
          <span class="m3-metric" data-label="Roles">${n.committee_breadth}</span>
          <span class="m3-metric strong" data-label="Intent">${n.avg_intent}</span>
        </li>`)}</ul>`:t`<p class="m3-supporting">No organisation has enough visitors to be listed.</p>`}
        <p class="m3-note">Only organisations with at least ${c.k_anonymity} visitors are listed. Home and mobile networks are never resolved,
          and per-role counts inside an organisation are never shown.</p></section>`}};customElements.define(`uxa-orgs`,l);export{l as UxaOrgs};