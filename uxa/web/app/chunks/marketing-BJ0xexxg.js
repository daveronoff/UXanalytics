import{$ as e,K as t,Y as n,a as r,c as i,i as a,l as o,o as s,p as c,r as l,s as u,t as d}from"../shell.js";import{t as f}from"./api-CQKtp3If.js";import"./settings-ui-CXlWRQXn.js";var p={campaign:`Campaign`,release:`Release`,other:`Other`,season:`Season`},m=10,h=class extends d{constructor(...e){super(...e),this.events=null,this.eventsError=``,this.more={}}static{this.properties={...d.properties,events:{state:!0},more:{state:!0}}}connectedCallback(){super.connectedCallback(),this.loadEvents()}async loadEvents(){this.eventsError=``;try{this.events=(await f(`/api/events`)).events}catch(e){this.events=[],this.eventsError=e instanceof Error?e.message:`The events could not be loaded.`,this.requestUpdate()}}row(e,r,i,a,o){let c=s();return n`<li class="m3-list-item m3-mkt-row">
      <span class="m3-lead">${u(r)}</span>
      <div class="m3-list-text"><div class="m3-list-headline wrap">${i}</div>
        ${a?n`<div class="m3-list-supporting">${a}</div>`:t}
        ${e.personas.length?n`<div class="m3-chips-inline">${e.personas.map(e=>{let t=this.data.personas.find(t=>t.id===e.id);return n`<button class="m3-assist m3-link interactive" data-scope=${e.id} style=${t?`--gc:${c.gc(t.group)}`:``}
            aria-label=${`${e.alias}: ${c.pct(e.share)} of these visitors. Focus on ${e.alias}`}>${u(`user`,`sm`)}${e.alias} ${c.pct(e.share)}</button>`})}</div>`:t}
      </div>
      <span class="m3-metric" data-label="Visitors"><strong>${c.num(e.visitors)}</strong><span class="m3-hint">${c.pct(e.share)}</span></span>
      <span class="m3-metric m3-share" data-label="Key conversion rate">
        <span class="m3-mini-bar"><span style="width:${Math.min(100,100*e.conversion_rate/Math.max(1e-4,o))}%"></span></span>${c.pct(e.conversion_rate,1)}
        ${e.conversion_rate_in_visit==null?t:n`<span class="m3-hint">${c.pct(e.conversion_rate_in_visit,1)} in that visit</span>`}</span>
      <span class="m3-metric" data-label="Single page">${c.pct(e.single_page_rate)}</span>
      <span class="m3-metric" data-label="Pages per visit">${e.pages_per_visit}</span>
    </li>`}table(e,r,i,a,o,s,c,d,f){let p=this.more[e]?a:a.slice(0,m),h=Math.max(0,...a.map(e=>e.conversion_rate));return n`<section class="m3-card">${l(i,r)}
      ${a.length?n`<div class="m3-cols-head m3-mkt-head" aria-hidden="true"><span>${r}</span><span>Visitors</span><span>Key conversion rate</span><span>Single page</span><span>Pages/visit</span></div>
        <ul class="m3-list divided">${p.map(e=>this.row(e,c(e),o(e),s(e),h))}</ul>
        ${a.length>m?n`<md-text-button @click=${()=>{this.more={...this.more,[e]:!this.more[e]}}}>
          <span slot="icon">${u(this.more[e]?`chevron-up`:`chevron-down`)}</span>${this.more[e]?`Show less`:`Show all ${a.length}`}</md-text-button>`:t}`:n`<p class="m3-supporting">${d}</p>`}
      ${f?n`<p class="m3-note">${f}</p>`:t}
    </section>`}eventsCard(){let t=s(),r=this.events,i=e()?.can(`editor`);return n`<section class="m3-card" id="events">${l(`event-note`,`Campaigns and releases`,n`<md-text-button class="m3-head-action" @click=${()=>this.go(`releases`)}>${i?`Log one or see its effect`:`See their effect`}</md-text-button>`)}
      <p class="m3-supporting">Logged events are marked on every trend chart. Releases and campaigns compares the days before and after each one.</p>
      ${r===null?n`<p class="m3-supporting">Loading…</p>`:r.length?n`<ul class="m3-list divided">${r.map(e=>n`<li class="m3-list-item">
          <span class="m3-lead">${u(t.KIND_ICON[e.kind]||`flag`)}</span>
          <div class="m3-list-text"><div class="m3-list-headline wrap">${e.label}</div>
            <div class="m3-list-supporting">${p[e.kind]||e.kind}, ${t.fmtDate(e.start)}${e.end?` to ${t.fmtDate(e.end)}`:` onward`}${e.editable?``:`, from the data source`}</div></div>
        </li>`)}</ul>`:this.eventsError?n`<p class="m3-banner error" role="alert">${u(`circle-alert`)} Could not load the logged events. ${this.eventsError}
            <md-text-button @click=${()=>this.loadEvents()}>Try again</md-text-button></p>`:n`<p class="m3-supporting">No events logged yet.</p>`}
    </section>`}render(){let e=this.data;if(!e)return t;let l=s(),d=e.marketing||{channels:[],campaigns:[],landing_pages:[],sources:[]},f=e=>l.cap(String(e).replace(/_/g,` `)).replace(/^Ai /,`AI `);return n`
      ${i(`Marketing`,`${o(e,!1)}. Which channels, campaigns and landing pages bring which people, and whether those visits reach a goal.`,a(this,`marketing`),r(this,`marketing`))}
      ${c([{icon:`users`,label:`Visitors`,value:l.num(d.visitors)},{icon:`repeat`,label:`Visits`,value:l.num(d.visits)},{icon:`target`,label:`Key conversion rate`,value:l.pct(d.conversion_rate,1),open:()=>this.go(`conversions`),hint:`See which goals it counts`},{icon:`megaphone`,label:`Visits with a campaign tag`,value:l.pct(d.campaign_coverage)}])}
      <section class="m3-card m3-banner">${u(`info`)}<p><strong>How it's counted.</strong> A visitor counts for every channel, referring site, campaign and
        landing page one of their visits arrived with, so the visitor shares add up to more than 100%.
        <strong>Key conversion rate</strong> means the same as above: the share of these visitors who reached a key conversion in this period, in any visit.
        Below it, the share who converted in a visit that arrived this way. <strong>Single page</strong> is the share of visits that saw one page only.
        Personas show who makes up at least ${e.k_anonymity} of the visitors.</p></section>
      ${this.table(`channels`,`Channels`,`share-2`,d.channels,e=>f(e.key),e=>e.top_goal?`Most reached goal: ${e.top_goal}`:``,e=>l.CHANNEL_ICON[e.key]||`link`,`No channel reaches enough visitors in this period.`)}
      ${this.table(`campaigns`,`Campaigns`,`megaphone`,d.campaigns,e=>n`<span title=${`utm_campaign=${e.key}`}>${e.name||e.key}</span>`,e=>n`${l.fmtDate(e.first_day)} to ${l.fmtDate(e.last_day)}, mostly ${f(e.channel)}${e.landing_page?n`, lands on “${e.landing_name||e.landing_page}”`:t}`,()=>`megaphone`,`No visits with a campaign tag (utm_campaign) reach enough visitors in this period.`,`From the utm_campaign tag of the link people arrived with. Tag every campaign link so it shows here.`)}
      ${this.table(`landing`,`Landing pages`,`web`,d.landing_pages,e=>n`<span title=${e.key}>${e.name||e.key}</span>`,e=>[e.key,e.topic?l.cap(e.topic):``,e.stage?`${l.cap(e.stage)} stage`:``,`mostly ${f(e.channel)}`].filter(Boolean).join(`, `),()=>`web`,`No landing page reaches enough visitors in this period.`,`The first page of each visit.`)}
      ${this.table(`sources`,`Referring sites`,`link`,d.sources,e=>e.key,e=>e.top_goal?`Most reached goal: ${e.top_goal}`:``,()=>`link`,`No referring site reaches enough visitors in this period.`)}
      ${this.eventsCard()}`}};customElements.define(`uxa-marketing`,h);export{h as UxaMarketing};