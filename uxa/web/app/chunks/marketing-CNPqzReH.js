import{B as e,L as t,t as n}from"../shell.js";import{a as r,c as i,f as a,i as o,n as s,o as c,r as l,s as u,t as d}from"./ui-Bn8Otwgi.js";import{t as f}from"./api-CQKtp3If.js";import"./settings-ui-B-9GpyVr.js";var p={campaign:`Campaign`,release:`Release`,other:`Other`,season:`Season`},m=10,h=class extends d{constructor(...e){super(...e),this.events=null,this.more={}}static{this.properties={...d.properties,events:{state:!0},more:{state:!0}}}connectedCallback(){super.connectedCallback(),this.loadEvents()}async loadEvents(){try{this.events=(await f(`/api/events`)).events}catch{this.events=[]}}row(n,i,a,o,s){let l=r();return e`<li class="m3-list-item m3-mkt-row">
      <span class="m3-lead">${c(i)}</span>
      <div class="m3-list-text"><div class="m3-list-headline wrap">${a}</div>
        ${o?e`<div class="m3-list-supporting">${o}</div>`:t}
        ${n.personas.length?e`<div class="m3-chips-inline">${n.personas.map(t=>{let n=this.data.personas.find(e=>e.id===t.id);return e`<button class="m3-assist m3-link interactive" data-scope=${t.id} style=${n?`--gc:${l.gc(n.group)}`:``}
            aria-label=${`${t.alias}: ${l.pct(t.share)} of these visitors. Focus on ${t.alias}`}>${c(`user`,`sm`)}${t.alias} ${l.pct(t.share)}</button>`})}</div>`:t}
      </div>
      <span class="m3-metric" data-label="Visitors"><strong>${l.num(n.visitors)}</strong><span class="m3-hint">${l.pct(n.share)}</span></span>
      <span class="m3-metric m3-share" data-label="Key conversion rate">
        <span class="m3-mini-bar"><span style="width:${Math.min(100,100*n.conversion_rate/Math.max(1e-4,s))}%"></span></span>${l.pct(n.conversion_rate,1)}
        ${n.conversion_rate_in_visit==null?t:e`<span class="m3-hint">${l.pct(n.conversion_rate_in_visit,1)} in that visit</span>`}</span>
      <span class="m3-metric" data-label="Single page">${l.pct(n.single_page_rate)}</span>
      <span class="m3-metric" data-label="Pages per visit">${n.pages_per_visit}</span>
    </li>`}table(n,r,i,a,o,l,u,d,f){let p=this.more[n]?a:a.slice(0,m),h=Math.max(0,...a.map(e=>e.conversion_rate));return e`<section class="m3-card">${s(i,r)}
      ${a.length?e`<div class="m3-cols-head m3-mkt-head" aria-hidden="true"><span>${r}</span><span>Visitors</span><span>Key conversion rate</span><span>Single page</span><span>Pages/visit</span></div>
        <ul class="m3-list divided">${p.map(e=>this.row(e,u(e),o(e),l(e),h))}</ul>
        ${a.length>m?e`<md-text-button @click=${()=>{this.more={...this.more,[n]:!this.more[n]}}}>
          <span slot="icon">${c(this.more[n]?`chevron-up`:`chevron-down`)}</span>${this.more[n]?`Show less`:`Show all ${a.length}`}</md-text-button>`:t}`:e`<p class="m3-supporting">${d}</p>`}
      ${f?e`<p class="m3-note">${f}</p>`:t}
    </section>`}eventsCard(){let t=r(),i=this.events,a=n()?.can(`editor`);return e`<section class="m3-card" id="events">${s(`event-note`,`Campaigns and releases`,e`<md-text-button class="m3-head-action" @click=${()=>this.go(`releases`)}>${a?`Log one or see its effect`:`See their effect`}</md-text-button>`)}
      <p class="m3-supporting">Logged events are marked on every trend chart. Releases and campaigns compares the days before and after each one.</p>
      ${i===null?e`<p class="m3-supporting">Loading…</p>`:i.length?e`<ul class="m3-list divided">${i.map(n=>e`<li class="m3-list-item">
          <span class="m3-lead">${c(t.KIND_ICON[n.kind]||`flag`)}</span>
          <div class="m3-list-text"><div class="m3-list-headline wrap">${n.label}</div>
            <div class="m3-list-supporting">${p[n.kind]||n.kind}, ${t.fmtDate(n.start)}${n.end?` to ${t.fmtDate(n.end)}`:` onward`}${n.editable?``:`, from the data source`}</div></div>
        </li>`)}</ul>`:e`<p class="m3-supporting">No events logged yet.</p>`}
    </section>`}render(){let n=this.data;if(!n)return t;let s=r(),d=n.marketing||{channels:[],campaigns:[],landing_pages:[],sources:[]},f=e=>s.cap(String(e).replace(/_/g,` `)).replace(/^Ai /,`AI `);return e`
      ${u(`Marketing`,`${i(n,!1)}. Which channels, campaigns and landing pages bring which people, and whether those visits reach a goal.`,l(this,`marketing`),o(this,`marketing`))}
      ${a([{icon:`users`,label:`Visitors`,value:s.num(d.visitors)},{icon:`repeat`,label:`Visits`,value:s.num(d.visits)},{icon:`target`,label:`Key conversion rate`,value:s.pct(d.conversion_rate,1),open:()=>this.go(`conversions`),hint:`See which goals it counts`},{icon:`megaphone`,label:`Visits with a campaign tag`,value:s.pct(d.campaign_coverage)}])}
      <section class="m3-card m3-banner">${c(`info`)}<p><strong>How it's counted.</strong> A visitor counts for every channel, referring site, campaign and
        landing page one of their visits arrived with, so the visitor shares add up to more than 100%.
        <strong>Key conversion rate</strong> means the same as above: the share of these visitors who reached a key conversion in this period, in any visit.
        Below it, the share who converted in a visit that arrived this way. <strong>Single page</strong> is the share of visits that saw one page only.
        Personas show who makes up at least ${n.k_anonymity} of the visitors.</p></section>
      ${this.table(`channels`,`Channels`,`share-2`,d.channels,e=>f(e.key),e=>e.top_goal?`Most reached goal: ${e.top_goal}`:``,e=>s.CHANNEL_ICON[e.key]||`link`,`No channel reaches enough visitors in this period.`)}
      ${this.table(`campaigns`,`Campaigns`,`megaphone`,d.campaigns,t=>e`<span title=${`utm_campaign=${t.key}`}>${t.name||t.key}</span>`,n=>e`${s.fmtDate(n.first_day)} to ${s.fmtDate(n.last_day)}, mostly ${f(n.channel)}${n.landing_page?e`, lands on “${n.landing_name||n.landing_page}”`:t}`,()=>`megaphone`,`No visits with a campaign tag (utm_campaign) reach enough visitors in this period.`,`From the utm_campaign tag of the link people arrived with. Tag every campaign link so it shows here.`)}
      ${this.table(`landing`,`Landing pages`,`web`,d.landing_pages,t=>e`<span title=${t.key}>${t.name||t.key}</span>`,e=>[e.key,e.topic?s.cap(e.topic):``,e.stage?`${s.cap(e.stage)} stage`:``,`mostly ${f(e.channel)}`].filter(Boolean).join(`, `),()=>`web`,`No landing page reaches enough visitors in this period.`,`The first page of each visit.`)}
      ${this.table(`sources`,`Referring sites`,`link`,d.sources,e=>e.key,e=>e.top_goal?`Most reached goal: ${e.top_goal}`:``,()=>`link`,`No referring site reaches enough visitors in this period.`)}
      ${this.eventsCard()}`}};customElements.define(`uxa-marketing`,h);export{h as UxaMarketing};