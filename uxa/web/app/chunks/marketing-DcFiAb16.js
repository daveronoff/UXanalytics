import{G as e,J as t,Q as n,a as r,c as i,f as a,i as o,n as s,o as c,r as l,s as u,t as d}from"../shell.js";import{t as f}from"./api-CQKtp3If.js";import"./settings-ui-BOqRB7OF.js";var p={campaign:`Campaign`,release:`Release`,other:`Other`,season:`Season`},m=10,h=class extends d{constructor(...e){super(...e),this.events=null,this.eventsError=``,this.more={}}static{this.properties={...d.properties,events:{state:!0},more:{state:!0}}}connectedCallback(){super.connectedCallback(),this.loadEvents()}async loadEvents(){this.eventsError=``;try{this.events=(await f(`/api/events`)).events}catch(e){this.events=[],this.eventsError=e instanceof Error?e.message:`The events could not be loaded.`,this.requestUpdate()}}row(n,i,a,o,s){let l=r();return t`<li class="m3-list-item m3-mkt-row">
      <span class="m3-lead">${c(i)}</span>
      <div class="m3-list-text"><div class="m3-list-headline wrap">${a}</div>
        ${o?t`<div class="m3-list-supporting">${o}</div>`:e}
        ${n.personas.length?t`<div class="m3-chips-inline">${n.personas.map(e=>{let n=this.data.personas.find(t=>t.id===e.id);return t`<button class="m3-assist m3-link interactive" data-scope=${e.id} style=${n?`--gc:${l.gc(n.group)}`:``}
            aria-label=${`${e.alias}: ${l.pct(e.share)} of these visitors. Focus on ${e.alias}`}>${c(`user`,`sm`)}${e.alias} ${l.pct(e.share)}</button>`})}</div>`:e}
      </div>
      <span class="m3-metric" data-label="Visitors"><strong>${l.num(n.visitors)}</strong><span class="m3-hint">${l.pct(n.share)}</span></span>
      <span class="m3-metric m3-share" data-label="Key conversion rate">
        <span class="m3-mini-bar"><span style="width:${Math.min(100,100*n.conversion_rate/Math.max(1e-4,s))}%"></span></span>${l.pct(n.conversion_rate,1)}
        ${n.conversion_rate_in_visit==null?e:t`<span class="m3-hint">${l.pct(n.conversion_rate_in_visit,1)} in that visit</span>`}</span>
      <span class="m3-metric" data-label="Single page">${l.pct(n.single_page_rate)}</span>
      <span class="m3-metric" data-label="Pages per visit">${n.pages_per_visit}</span>
    </li>`}table(n,r,i,a,o,l,u,d,f){let p=this.more[n]?a:a.slice(0,m),h=Math.max(0,...a.map(e=>e.conversion_rate));return t`<section class="m3-card">${s(i,r)}
      ${a.length?t`<div class="m3-cols-head m3-mkt-head" aria-hidden="true"><span>${r}</span><span>Visitors</span><span>Key conversion rate</span><span>Single page</span><span>Pages/visit</span></div>
        <ul class="m3-list divided">${p.map(e=>this.row(e,u(e),o(e),l(e),h))}</ul>
        ${a.length>m?t`<md-text-button @click=${()=>{this.more={...this.more,[n]:!this.more[n]}}}>
          <span slot="icon">${c(this.more[n]?`chevron-up`:`chevron-down`)}</span>${this.more[n]?`Show less`:`Show all ${a.length}`}</md-text-button>`:e}`:t`<p class="m3-supporting">${d}</p>`}
      ${f?t`<p class="m3-note">${f}</p>`:e}
    </section>`}eventsCard(){let e=r(),i=this.events,a=n()?.can(`editor`);return t`<section class="m3-card" id="events">${s(`event-note`,`Campaigns and releases`,t`<md-text-button class="m3-head-action" @click=${()=>this.go(`releases`)}>${a?`Log one or see its effect`:`See their effect`}</md-text-button>`)}
      <p class="m3-supporting">Logged events are marked on every trend chart. Releases and campaigns compares the days before and after each one.</p>
      ${i===null?t`<p class="m3-supporting">Loading…</p>`:i.length?t`<ul class="m3-list divided">${i.map(n=>t`<li class="m3-list-item">
          <span class="m3-lead">${c(e.KIND_ICON[n.kind]||`flag`)}</span>
          <div class="m3-list-text"><div class="m3-list-headline wrap">${n.label}</div>
            <div class="m3-list-supporting">${p[n.kind]||n.kind}, ${e.fmtDate(n.start)}${n.end?` to ${e.fmtDate(n.end)}`:` onward`}${n.editable?``:`, from the data source`}</div></div>
        </li>`)}</ul>`:this.eventsError?t`<p class="m3-banner error" role="alert">${c(`circle-alert`)} Could not load the logged events. ${this.eventsError}
            <md-text-button @click=${()=>this.loadEvents()}>Try again</md-text-button></p>`:t`<p class="m3-supporting">No events logged yet.</p>`}
    </section>`}render(){let n=this.data;if(!n)return e;let s=r(),d=n.marketing||{channels:[],campaigns:[],landing_pages:[],sources:[]},f=e=>s.cap(String(e).replace(/_/g,` `)).replace(/^Ai /,`AI `);return t`
      ${u(`Marketing`,`${i(n,!1)}. Which channels, campaigns and landing pages bring which people, and whether those visits reach a goal.`,l(this,`marketing`),o(this,`marketing`))}
      ${a([{icon:`users`,label:`Visitors`,value:s.num(d.visitors)},{icon:`repeat`,label:`Visits`,value:s.num(d.visits)},{icon:`target`,label:`Key conversion rate`,value:s.pct(d.conversion_rate,1),open:()=>this.go(`conversions`),hint:`See which goals it counts`},{icon:`megaphone`,label:`Visits with a campaign tag`,value:s.pct(d.campaign_coverage)}])}
      <section class="m3-card m3-banner">${c(`info`)}<p><strong>How it's counted.</strong> A visitor counts for every channel, referring site, campaign and
        landing page one of their visits arrived with, so the visitor shares add up to more than 100%.
        <strong>Key conversion rate</strong> means the same as above: the share of these visitors who reached a key conversion in this period, in any visit.
        Below it, the share who converted in a visit that arrived this way. <strong>Single page</strong> is the share of visits that saw one page only.
        Personas show who makes up at least ${n.k_anonymity} of the visitors.</p></section>
      ${this.table(`channels`,`Channels`,`share-2`,d.channels,e=>f(e.key),e=>e.top_goal?`Most reached goal: ${e.top_goal}`:``,e=>s.CHANNEL_ICON[e.key]||`link`,`No channel reaches enough visitors in this period.`)}
      ${this.table(`campaigns`,`Campaigns`,`megaphone`,d.campaigns,e=>t`<span title=${`utm_campaign=${e.key}`}>${e.name||e.key}</span>`,n=>t`${s.fmtDate(n.first_day)} to ${s.fmtDate(n.last_day)}, mostly ${f(n.channel)}${n.landing_page?t`, lands on “${n.landing_name||n.landing_page}”`:e}`,()=>`megaphone`,`No visits with a campaign tag (utm_campaign) reach enough visitors in this period.`,`From the utm_campaign tag of the link people arrived with. Tag every campaign link so it shows here.`)}
      ${this.table(`landing`,`Landing pages`,`web`,d.landing_pages,e=>t`<span title=${e.key}>${e.name||e.key}</span>`,e=>[e.key,e.topic?s.cap(e.topic):``,e.stage?`${s.cap(e.stage)} stage`:``,`mostly ${f(e.channel)}`].filter(Boolean).join(`, `),()=>`web`,`No landing page reaches enough visitors in this period.`,`The first page of each visit.`)}
      ${this.table(`sources`,`Referring sites`,`link`,d.sources,e=>e.key,e=>e.top_goal?`Most reached goal: ${e.top_goal}`:``,()=>`link`,`No referring site reaches enough visitors in this period.`)}
      ${this.eventsCard()}`}};customElements.define(`uxa-marketing`,h);export{h as UxaMarketing};