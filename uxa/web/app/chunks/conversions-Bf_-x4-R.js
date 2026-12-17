import{L as e,P as t,t as n}from"../shell.js";import"./outlined-button-C1mAYZej.js";import{a as r,c as i,d as a,i as o,n as s,o as c,s as l,t as u,u as d}from"./ui-0iSlzbbM.js";var f=class extends u{render(){let u=this.data;if(!u)return t;let f=r(),p=u.trends.periods.current||{},m=u.trends.weeks,h=p.goals||[],g=h.filter(e=>e.visitors),_=h.filter(e=>e.kind===`page`).length,v=!!n()?.can(`editor`);return e`
      <md-text-button class="m3-back" @click=${()=>this.go(`overview`)}><span slot="icon">${c(`arrow-back`)}</span>Overview</md-text-button>
      ${l(`Key conversion rate`,i(u),void 0,o(this,`conversions`))}
      ${a([{icon:`target`,label:`Key conversion rate`,value:f.pct(p.conversion_rate,1)},{icon:`users`,label:`Visitors`,value:f.num(p.visitors)},{icon:`flag`,label:`Goals reached at least once`,value:`${g.length} of ${h.length}`}])}
      <section class="m3-card">
        ${s(`info`,`How it's defined`)}
        <p class="m3-body-large">The share of visitors who reached <strong>at least one goal</strong> in any of their visits during the period.</p>
        <ul class="m3-rules-explained">
          <li><strong>Goals</strong> are set in Setup › Goals. A goal is either a page, such as a thank-you or order confirmation page,
            or a conversion event from your analytics, such as <code>purchase</code> in Google Analytics.</li>
          <li><strong>Mouseflow</strong> sends no conversion events. With Mouseflow data alone, only page goals count${_?``:e`, and <strong>no page goal is set yet</strong>, so the rate stays at 0%`}.</li>
          <li>Each visitor counts once, however many goals they reach. A visitor who reaches several goals appears in each goal below, so the goals can add up to more than the rate.</li>
          <li>The weekly chart uses the same rule per week: visitors that week who reached a goal ÷ visitors that week.</li>
        </ul>
        ${v?e`<div class="m3-actions"><md-outlined-button @click=${()=>this.go(`goals`)}><span slot="icon">${c(`settings`)}</span>Change the goals</md-outlined-button></div>`:t}
      </section>
      ${p.visitors&&!g.length?e`<section class="m3-card m3-banner">${c(`circle-alert`)}<p>No visitor reached a goal in this period.${v?` Check that the page goals match your confirmation pages, for example by testing an address in Page mapping.`:``}</p>
        ${v?e`<md-text-button @click=${()=>this.go(`page-mapping`)}>Test an address</md-text-button>`:t}</section>`:t}
      <section class="m3-card">
        ${s(`flag`,`Goals that make up the rate`)}
        ${h.length?e`<div class="m3-cols-head" aria-hidden="true"><span>Goal</span><span>Visitors</span><span>Share of visitors</span></div>
        <ul class="m3-list divided">${h.map(n=>{let r=n.completes_tasks||[];return e`<li class="m3-list-item m3-goal-row">
            <span class="m3-lead">${c(n.kind===`page`?`file-check`:`target`)}</span>
            <div class="m3-list-text"><div class="m3-list-headline">${n.goal}</div>
              <div class="m3-list-supporting">${n.kind===`page`?e`Page goal: address matches <code>${n.pattern}</code>`:e`Conversion event <code>${n.goal}</code>`}</div>
              ${r.length?e`<div class="m3-chips-inline">${r.map(t=>e`<a class="m3-link m3-assist plain" href=${`/jobs/${t.id}`} data-tab-link="jobs" data-item=${t.id}>${c(`list-checks`,`sm`)}Completes “${t.label}”</a>`)}</div>`:t}
            </div>
            <span class="m3-metric" data-label="Visitors">${n.visitors==null?`<${u.k_anonymity}`:f.num(n.visitors)}</span>
            <span class="m3-metric m3-share" data-label="Share">${n.share==null?`–`:e`<span class="m3-mini-bar"><span style="width:${Math.min(100,n.share/Math.max(1e-4,...h.map(e=>e.share||0))*100)}%"></span></span>${f.pct(n.share,1)}`}</span>
          </li>`})}</ul>`:e`<p class="m3-supporting">No goals are set.${v?` Add page goals or events in Setup › Goals.`:``}</p>`}
        <p class="m3-note">Goals reached by fewer than ${u.k_anonymity} visitors show no exact number.</p>
      </section>
      <section class="m3-card">${s(`chart-line`,`Per week`)}${d(f.lineChart({weeks:m,annotations:u.trends.annotations,title:`Conversion rate per week`,series:[{name:`Conversion rate`,values:m.map(e=>e.conversion_rate),color:`var(--series-1)`}],fmt:e=>f.pct(e)}))}</section>`}};customElements.define(`uxa-conversions`,f);export{f as UxaConversions};