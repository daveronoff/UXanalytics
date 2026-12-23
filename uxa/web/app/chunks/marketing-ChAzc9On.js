import{C as e,D as t,E as n,O as r,S as i,T as a,b as o,ft as s,gt as c,j as l,lt as u,v as d,w as f}from"../shell.js";import"./settings-ui-_2CIABsj.js";var p={campaign:`Campaign`,release:`Release`,other:`Other`,season:`Season`},m=10,h=class extends o{constructor(...e){super(...e),this.events=null,this.eventsError=``,this.more={}}static{this.properties={...o.properties,events:{state:!0},more:{state:!0}}}connectedCallback(){super.connectedCallback(),this.loadEvents()}async loadEvents(){this.eventsError=``;try{this.events=(await d(`/api/events`)).events}catch(e){this.events=[],this.eventsError=e instanceof Error?e.message:`The events could not be loaded.`,this.requestUpdate()}}row(e,t,r,i,o){let c=a();return s`<li class="m3-list-item m3-mkt-row">
      <span class="m3-lead">${n(t)}</span>
      <div class="m3-list-text"><div class="m3-list-headline wrap">${r}</div>
        ${i?s`<div class="m3-list-supporting">${i}</div>`:u}
        ${e.personas.length?s`<div class="m3-chips-inline">${e.personas.map(e=>{let t=this.data.personas.find(t=>t.id===e.id);return s`<button class="m3-assist m3-link interactive" data-scope=${e.id} style=${t?`--gc:${c.gc(t.group)}`:``}
            aria-label=${`${e.alias}: ${c.pct(e.share)} of these visitors. Focus on ${e.alias}`}>${n(`user`,`sm`)}${e.alias} ${c.pct(e.share)}</button>`})}</div>`:u}
      </div>
      <span class="m3-metric" data-label="Visitors"><strong>${c.num(e.visitors)}</strong><span class="m3-hint">${c.pct(e.share)}</span></span>
      <span class="m3-metric m3-share" data-label="Key conversion rate">
        <span class="m3-mini-bar"><span style="width:${Math.min(100,100*e.conversion_rate/Math.max(1e-4,o))}%"></span></span>${c.pct(e.conversion_rate,1)}
        ${e.conversion_rate_in_visit==null?u:s`<span class="m3-hint">${c.pct(e.conversion_rate_in_visit,1)} in that visit</span>`}</span>
      <span class="m3-metric" data-label="Single page">${c.pct(e.single_page_rate)}</span>
      <span class="m3-metric" data-label="Pages per visit">${e.pages_per_visit}</span>
    </li>`}table(e,t,r,a,o,c,l,d,f){let p=this.more[e]?a:a.slice(0,m),h=Math.max(0,...a.map(e=>e.conversion_rate));return s`<section class="m3-card">${i(r,t)}
      ${a.length?s`<div class="m3-cols-head m3-mkt-head" aria-hidden="true"><span>${t}</span><span>Visitors</span><span>Key conversion rate</span><span>Single page</span><span>Pages/visit</span></div>
        <ul class="m3-list divided">${p.map(e=>this.row(e,l(e),o(e),c(e),h))}</ul>
        ${a.length>m?s`<md-text-button @click=${()=>{this.more={...this.more,[e]:!this.more[e]}}}>
          <span slot="icon">${n(this.more[e]?`chevron-up`:`chevron-down`)}</span>${this.more[e]?`Show less`:`Show all ${a.length}`}</md-text-button>`:u}`:s`<p class="m3-supporting">${d}</p>`}
      ${f?s`<p class="m3-note">${f}</p>`:u}
    </section>`}eventsCard(){let e=a(),t=this.events,r=c()?.can(`editor`);return s`<section class="m3-card" id="events">${i(`event-note`,`Campaigns and releases`,s`<md-text-button class="m3-head-action" @click=${()=>this.go(`releases`)}>${r?`Log one or see its effect`:`See their effect`}</md-text-button>`)}
      <p class="m3-supporting">Logged events are marked on every trend chart. Releases and campaigns compares the days before and after each one.</p>
      ${t===null?s`<p class="m3-supporting">Loading…</p>`:t.length?s`<ul class="m3-list divided">${t.map(t=>s`<li class="m3-list-item">
          <span class="m3-lead">${n(e.KIND_ICON[t.kind]||`flag`)}</span>
          <div class="m3-list-text"><div class="m3-list-headline wrap">${t.label}</div>
            <div class="m3-list-supporting">${p[t.kind]||t.kind}, ${e.fmtDate(t.start)}${t.end?` to ${e.fmtDate(t.end)}`:` onward`}${t.editable?``:`, from the data source`}</div></div>
        </li>`)}</ul>`:this.eventsError?s`<p class="m3-banner error" role="alert">${n(`circle-alert`)} Could not load the logged events. ${this.eventsError}
            <md-text-button @click=${()=>this.loadEvents()}>Try again</md-text-button></p>`:s`<p class="m3-supporting">No events logged yet.</p>`}
    </section>`}render(){let i=this.data;if(!i)return u;let o=a(),c=i.marketing||{channels:[],campaigns:[],landing_pages:[],sources:[]},d=e=>o.cap(String(e).replace(/_/g,` `)).replace(/^Ai /,`AI `);return s`
      ${t(`Marketing`,`${r(i,!1)}. Which channels, campaigns and landing pages bring which people, and whether those visits reach a goal.`,e(this,`marketing`),f(this,`marketing`))}
      ${l([{icon:`users`,label:`Visitors`,value:o.num(c.visitors)},{icon:`repeat`,label:`Visits`,value:o.num(c.visits)},{icon:`target`,label:`Key conversion rate`,value:o.pct(c.conversion_rate,1),open:()=>this.go(`conversions`),hint:`See which goals it counts`},{icon:`megaphone`,label:`Visits with a campaign tag`,value:o.pct(c.campaign_coverage)}])}
      <section class="m3-card m3-banner">${n(`info`)}<p><strong>How it's counted.</strong> A visitor counts for every channel, referring site, campaign and
        landing page one of their visits arrived with, so the visitor shares add up to more than 100%.
        <strong>Key conversion rate</strong> means the same as above: the share of these visitors who reached a key conversion in this period, in any visit.
        Below it, the share who converted in a visit that arrived this way. <strong>Single page</strong> is the share of visits that saw one page only.
        Personas show who makes up at least ${i.k_anonymity} of the visitors.</p></section>
      ${this.table(`channels`,`Channels`,`share-2`,c.channels,e=>d(e.key),e=>e.top_goal?`Most reached goal: ${e.top_goal}`:``,e=>o.CHANNEL_ICON[e.key]||`link`,`No channel reaches enough visitors in this period.`)}
      ${this.table(`campaigns`,`Campaigns`,`megaphone`,c.campaigns,e=>s`<span title=${`utm_campaign=${e.key}`}>${e.name||e.key}</span>`,e=>s`${o.fmtDate(e.first_day)} to ${o.fmtDate(e.last_day)}, mostly ${d(e.channel)}${e.landing_page?s`, lands on “${e.landing_name||e.landing_page}”`:u}`,()=>`megaphone`,`No visits with a campaign tag (utm_campaign) reach enough visitors in this period.`,`From the utm_campaign tag of the link people arrived with. Tag every campaign link so it shows here.`)}
      ${this.table(`landing`,`Landing pages`,`web`,c.landing_pages,e=>s`<span title=${e.key}>${e.name||e.key}</span>`,e=>[e.key,e.topic?o.cap(e.topic):``,e.stage?`${o.cap(e.stage)} stage`:``,`mostly ${d(e.channel)}`].filter(Boolean).join(`, `),()=>`web`,`No landing page reaches enough visitors in this period.`,`The first page of each visit.`)}
      ${this.table(`sources`,`Referring sites`,`link`,c.sources,e=>e.key,e=>e.top_goal?`Most reached goal: ${e.top_goal}`:``,()=>`link`,`No referring site reaches enough visitors in this period.`)}
      ${this.eventsCard()}`}};customElements.define(`uxa-marketing`,h);export{h as UxaMarketing};