import{V as e,W as t}from"../shell.js";import"./outlined-button-C7Of4RF0.js";import{a as n,c as r,d as i,i as a,n as o,o as s,s as c,t as l,u}from"./ui-Dnpnz99r.js";import{r as d}from"./settings-ui-B12Dzgu8.js";var f=class extends l{constructor(...e){super(...e),this.tasks=[]}static{this.properties={...l.properties,tasks:{state:!0}}}connectedCallback(){super.connectedCallback(),d(`/api/settings/tasks`).then(e=>{this.tasks=e.tasks}).catch(()=>{this.tasks=[]})}render(){let l=this.data;if(!l)return e;let d=n(),f=l.trends.periods.current||{},p=l.trends.weeks,m=f.goals||[],h=m.filter(e=>e.visitors),g=m.filter(e=>e.kind===`page`).length;return t`
      <md-text-button class="m3-back" @click=${()=>this.go(`overview`)}><span slot="icon">${s(`arrow-back`)}</span>Overview</md-text-button>
      ${c(`Key conversion rate`,r(l),void 0,a(this,`conversions`))}
      ${i([{icon:`target`,label:`Key conversion rate`,value:d.pct(f.conversion_rate,1)},{icon:`users`,label:`Visitors`,value:d.num(f.visitors)},{icon:`flag`,label:`Goals reached at least once`,value:`${h.length} of ${m.length}`}])}
      <section class="m3-card">
        ${o(`info`,`How it's defined`)}
        <p class="m3-body-large">The share of visitors who reached <strong>at least one goal</strong> in any of their visits during the period.</p>
        <ul class="m3-rules-explained">
          <li><strong>Goals</strong> are set in Setup › Goals. A goal is either a page, such as a thank-you or order confirmation page,
            or a conversion event from your analytics, such as <code>purchase</code> in Google Analytics.</li>
          <li><strong>Mouseflow</strong> sends no conversion events. With Mouseflow data alone, only page goals count${g?``:t`, and <strong>no page goal is set yet</strong>, so the rate stays at 0%`}.</li>
          <li>Each visitor counts once, however many goals they reach. A visitor who reaches several goals appears in each goal below, so the goals can add up to more than the rate.</li>
          <li>The weekly chart uses the same rule per week: visitors that week who reached a goal ÷ visitors that week.</li>
        </ul>
        <div class="m3-actions"><md-outlined-button @click=${()=>this.go(`goals`)}><span slot="icon">${s(`settings`)}</span>Change the goals</md-outlined-button></div>
      </section>
      ${f.visitors&&!h.length?t`<section class="m3-card m3-banner">${s(`circle-alert`)}<p>No visitor reached a goal in this period.
        Check that the page goals match your confirmation pages, for example by testing an address in Page mapping.</p>
        <md-text-button @click=${()=>this.go(`page-mapping`)}>Test an address</md-text-button></section>`:e}
      <section class="m3-card">
        ${o(`flag`,`Goals that make up the rate`)}
        ${m.length?t`<div class="m3-cols-head" aria-hidden="true"><span>Goal</span><span>Visitors</span><span>Share of visitors</span></div>
        <ul class="m3-list divided">${m.map(n=>{let r=this.tasks.filter(e=>(e.success_goals||[]).includes(n.goal)||(e.success_events||[]).includes(`conversion:${n.goal}`));return t`<li class="m3-list-item m3-goal-row">
            <span class="m3-lead">${s(n.kind===`page`?`file-check`:`target`)}</span>
            <div class="m3-list-text"><div class="m3-list-headline">${n.goal}</div>
              <div class="m3-list-supporting">${n.kind===`page`?t`Page goal: address matches <code>${n.pattern}</code>`:t`Conversion event <code>${n.goal}</code>`}</div>
              ${r.length?t`<div class="m3-chips-inline">${r.map(e=>t`<a class="m3-link m3-assist plain" href=${`/jobs/${e.id}`} data-tab-link="jobs" data-item=${e.id}>${s(`list-checks`,`sm`)}Completes “${e.label}”</a>`)}</div>`:e}
            </div>
            <span class="m3-metric" data-label="Visitors">${n.visitors==null?`<${l.k_anonymity}`:d.num(n.visitors)}</span>
            <span class="m3-metric m3-share" data-label="Share">${n.share==null?`–`:t`<span class="m3-mini-bar"><span style="width:${Math.min(100,n.share/Math.max(1e-4,...m.map(e=>e.share||0))*100)}%"></span></span>${d.pct(n.share,1)}`}</span>
          </li>`})}</ul>`:t`<p class="m3-supporting">No goals are set. Add page goals or events in Setup › Goals.</p>`}
        <p class="m3-note">Goals reached by fewer than ${l.k_anonymity} visitors show no exact number.</p>
      </section>
      <section class="m3-card">${o(`chart-line`,`Per week`)}${u(d.lineChart({weeks:p,annotations:l.trends.annotations,title:`Conversion rate per week`,series:[{name:`Conversion rate`,values:p.map(e=>e.conversion_rate),color:`var(--series-1)`}],fmt:e=>d.pct(e)}))}</section>`}};customElements.define(`uxa-conversions`,f);export{f as UxaConversions};