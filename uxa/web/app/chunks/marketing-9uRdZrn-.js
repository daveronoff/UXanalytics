import{C as e,O as t,S as n,T as r,_ as i,b as a,h as o,lt as s,ot as c,pt as l,w as u,x as d,y as f}from"../shell.js";import"./settings-ui-DhwqQWHI.js";var p={campaign:`Campaign`,release:`Release`,other:`Other`,season:`Season`},m=10,h=class extends i{constructor(...e){super(...e),this.events=null,this.eventsError=``,this.more={}}static{this.properties={...i.properties,events:{state:!0},more:{state:!0}}}connectedCallback(){super.connectedCallback(),this.loadEvents()}async loadEvents(){this.eventsError=``;try{this.events=(await o(`/api/events`)).events}catch(e){this.events=[],this.eventsError=e instanceof Error?e.message:`The events could not be loaded.`,this.requestUpdate()}}row(t,r,i,a,o){let l=n();return s`<li class="m3-list-item m3-mkt-row">
      <span class="m3-lead">${e(r)}</span>
      <div class="m3-list-text"><div class="m3-list-headline wrap">${i}</div>
        ${a?s`<div class="m3-list-supporting">${a}</div>`:c}
        ${t.personas.length?s`<div class="m3-chips-inline">${t.personas.map(t=>{let n=this.data.personas.find(e=>e.id===t.id);return s`<button class="m3-assist m3-link interactive" data-scope=${t.id} style=${n?`--gc:${l.gc(n.group)}`:``}
            aria-label=${`${t.alias}: ${l.pct(t.share)} of these visitors. Focus on ${t.alias}`}>${e(`user`,`sm`)}${t.alias} ${l.pct(t.share)}</button>`})}</div>`:c}
      </div>
      <span class="m3-metric" data-label="Visitors"><strong>${l.num(t.visitors)}</strong><span class="m3-hint">${l.pct(t.share)}</span></span>
      <span class="m3-metric m3-share" data-label="Key conversion rate">
        <span class="m3-mini-bar"><span style="width:${Math.min(100,100*t.conversion_rate/Math.max(1e-4,o))}%"></span></span>${l.pct(t.conversion_rate,1)}
        ${t.conversion_rate_in_visit==null?c:s`<span class="m3-hint">${l.pct(t.conversion_rate_in_visit,1)} in that visit</span>`}</span>
      <span class="m3-metric" data-label="Single page">${l.pct(t.single_page_rate)}</span>
      <span class="m3-metric" data-label="Pages per visit">${t.pages_per_visit}</span>
    </li>`}table(t,n,r,i,a,o,l,u,d){let p=this.more[t]?i:i.slice(0,m),h=Math.max(0,...i.map(e=>e.conversion_rate));return s`<section class="m3-card">${f(r,n)}
      ${i.length?s`<div class="m3-cols-head m3-mkt-head" aria-hidden="true"><span>${n}</span><span>Visitors</span><span>Key conversion rate</span><span>Single page</span><span>Pages/visit</span></div>
        <ul class="m3-list divided">${p.map(e=>this.row(e,l(e),a(e),o(e),h))}</ul>
        ${i.length>m?s`<md-text-button @click=${()=>{this.more={...this.more,[t]:!this.more[t]}}}>
          <span slot="icon">${e(this.more[t]?`chevron-up`:`chevron-down`)}</span>${this.more[t]?`Show less`:`Show all ${i.length}`}</md-text-button>`:c}`:s`<p class="m3-supporting">${u}</p>`}
      ${d?s`<p class="m3-note">${d}</p>`:c}
    </section>`}eventsCard(){let t=n(),r=this.events,i=l()?.can(`editor`);return s`<section class="m3-card" id="events">${f(`event-note`,`Campaigns and releases`,s`<md-text-button class="m3-head-action" @click=${()=>this.go(`releases`)}>${i?`Log one or see its effect`:`See their effect`}</md-text-button>`)}
      <p class="m3-supporting">Logged events are marked on every trend chart. Releases and campaigns compares the days before and after each one.</p>
      ${r===null?s`<p class="m3-supporting">Loading…</p>`:r.length?s`<ul class="m3-list divided">${r.map(n=>s`<li class="m3-list-item">
          <span class="m3-lead">${e(t.KIND_ICON[n.kind]||`flag`)}</span>
          <div class="m3-list-text"><div class="m3-list-headline wrap">${n.label}</div>
            <div class="m3-list-supporting">${p[n.kind]||n.kind}, ${t.fmtDate(n.start)}${n.end?` to ${t.fmtDate(n.end)}`:` onward`}${n.editable?``:`, from the data source`}</div></div>
        </li>`)}</ul>`:this.eventsError?s`<p class="m3-banner error" role="alert">${e(`circle-alert`)} Could not load the logged events. ${this.eventsError}
            <md-text-button @click=${()=>this.loadEvents()}>Try again</md-text-button></p>`:s`<p class="m3-supporting">No events logged yet.</p>`}
    </section>`}render(){let i=this.data;if(!i)return c;let o=n(),l=i.marketing||{channels:[],campaigns:[],landing_pages:[],sources:[]},f=e=>o.cap(String(e).replace(/_/g,` `)).replace(/^Ai /,`AI `);return s`
      ${u(`Marketing`,`${r(i,!1)}. Which channels, campaigns and landing pages bring which people, and whether those visits reach a goal.`,a(this,`marketing`),d(this,`marketing`))}
      ${t([{icon:`users`,label:`Visitors`,value:o.num(l.visitors)},{icon:`repeat`,label:`Visits`,value:o.num(l.visits)},{icon:`target`,label:`Key conversion rate`,value:o.pct(l.conversion_rate,1),open:()=>this.go(`conversions`),hint:`See which goals it counts`},{icon:`megaphone`,label:`Visits with a campaign tag`,value:o.pct(l.campaign_coverage)}])}
      <section class="m3-card m3-banner">${e(`info`)}<p><strong>How it's counted.</strong> A visitor counts for every channel, referring site, campaign and
        landing page one of their visits arrived with, so the visitor shares add up to more than 100%.
        <strong>Key conversion rate</strong> means the same as above: the share of these visitors who reached a key conversion in this period, in any visit.
        Below it, the share who converted in a visit that arrived this way. <strong>Single page</strong> is the share of visits that saw one page only.
        Personas show who makes up at least ${i.k_anonymity} of the visitors.</p></section>
      ${this.table(`channels`,`Channels`,`share-2`,l.channels,e=>f(e.key),e=>e.top_goal?`Most reached goal: ${e.top_goal}`:``,e=>o.CHANNEL_ICON[e.key]||`link`,`No channel reaches enough visitors in this period.`)}
      ${this.table(`campaigns`,`Campaigns`,`megaphone`,l.campaigns,e=>s`<span title=${`utm_campaign=${e.key}`}>${e.name||e.key}</span>`,e=>s`${o.fmtDate(e.first_day)} to ${o.fmtDate(e.last_day)}, mostly ${f(e.channel)}${e.landing_page?s`, lands on “${e.landing_name||e.landing_page}”`:c}`,()=>`megaphone`,`No visits with a campaign tag (utm_campaign) reach enough visitors in this period.`,`From the utm_campaign tag of the link people arrived with. Tag every campaign link so it shows here.`)}
      ${this.table(`landing`,`Landing pages`,`web`,l.landing_pages,e=>s`<span title=${e.key}>${e.name||e.key}</span>`,e=>[e.key,e.topic?o.cap(e.topic):``,e.stage?`${o.cap(e.stage)} stage`:``,`mostly ${f(e.channel)}`].filter(Boolean).join(`, `),()=>`web`,`No landing page reaches enough visitors in this period.`,`The first page of each visit.`)}
      ${this.table(`sources`,`Referring sites`,`link`,l.sources,e=>e.key,e=>e.top_goal?`Most reached goal: ${e.top_goal}`:``,()=>`link`,`No referring site reaches enough visitors in this period.`)}
      ${this.eventsCard()}`}};customElements.define(`uxa-marketing`,h);export{h as UxaMarketing};