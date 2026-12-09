import{K as e,V as t,W as n,t as r}from"../shell.js";import{a as i,c as a,d as o,l as s,n as c,o as l,r as u,s as d,t as f,u as p}from"./ui-Dnpnz99r.js";function m(e,n){let r=e.trends.periods,a=i();if(!r||!r.current)return t;let s=r.current,c=r.previous,l=(e,t,n)=>e==null||t==null?a.delta(null):a.delta(e-t,n,{points:!0});return o([{icon:`users`,label:`Visitors`,value:a.num(s.visitors),delta:a.delta(r.change.visitors,!0)},{icon:`target`,label:`Key conversion rate`,value:a.pct(s.conversion_rate,1),delta:l(s.conversion_rate,c.conversion_rate,!0),open:n&&(()=>n(`conversions`)),hint:`See which goals it counts and how it is defined`},{icon:`circle-check`,label:`Task success rate`,value:a.pct(s.task_success_rate),delta:l(s.task_success_rate,c.task_success_rate,!0)},{icon:`triangle-alert`,label:`Friction signals per visit`,value:(s.friction_per_session??0).toFixed(2),delta:a.delta(r.change.friction_per_session,!1)},{icon:`layers`,label:`Pages per visit`,value:(s.pages_per_session??0).toFixed(1),delta:a.delta(r.change.pages_per_session,null)}])}function h(e){let r=i();return e.groups.map(i=>{let a=e.items.filter(e=>e.group===i.id);return a.length?n`<section class="m3-card">${c(i.icon,i.label)}
      <ul class="m3-list">${a.map(e=>n`<li class="m3-list-item">
        <span class="m3-lead tone-${e.tone}">${l(r.TONE_ICON[e.tone])}</span>
        <div class="m3-list-text"><div class="m3-list-headline">${e.title}</div>
          <div class="m3-list-supporting">${e.text} ${e.basis===`measured`?t:p(r.ev({basis:e.basis,confidence:e.confidence,why:``},{compact:!0}))}</div></div>
      </li>`)}</ul></section>`:t})}function g(e){let t=(e.trend?.weekly||[]).filter(e=>e!=null);if(t.length>=2)return t.slice(-6);let n=(e.continuity?.history||[]).map(e=>e.visitors).filter(e=>e!=null);return n.length>=2?n.slice(-6):[e.visitors||0,e.visitors||0]}function _(e){let t=e.trend?.change;if(t!=null&&Number.isFinite(t))return t;let n=e.continuity?.history||[];return n.length>=2&&n[n.length-2].visitors>0?(n[n.length-1].visitors-n[n.length-2].visitors)/n[n.length-2].visitors:null}function v(e){if(e==null||!Number.isFinite(e))return`–`;let t=Math.round(e*100);return`${t>0?`+`:``}${t}%`}function y(e,t){return!Number.isFinite(e)||e<=0?0:Math.max(1,Math.min(5,Math.round(e/Math.max(2,t)*5)))}function b(t,n,r=68,i=22){let a=Math.min(...t)*.9,o=Math.max(...t)*1.06-a||1,s=t.map((e,n)=>[t.length===1?r/2:n/(t.length-1)*(r-8)+4,i-4-(e-a)/o*(i-8)]),c=s.map(([e,t])=>`${e.toFixed(1)},${t.toFixed(1)}`).join(` `),l=s[s.length-1];return e`<svg class="ov-spark" width=${r} height=${i} viewBox=${`0 0 ${r} ${i}`} aria-hidden="true">
    <polyline fill="none" stroke=${n} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" points=${c}></polyline>
    <circle cx=${l[0].toFixed(1)} cy=${l[1].toFixed(1)} r="2.8" fill=${n}></circle>
  </svg>`}function x(t,n){let r=2*Math.PI*10,i=r*(1-Math.max(0,Math.min(1,(t||0)/.25)));return e`<svg class="ov-ring" width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
    <circle cx="13" cy="13" r=${10} fill="none" stroke="var(--md-sys-color-outline-variant)" stroke-width="3"></circle>
    <circle cx="13" cy="13" r=${10} fill="none" stroke=${n} stroke-width="3"
      stroke-dasharray=${r.toFixed(1)} stroke-dashoffset=${i.toFixed(1)}
      transform="rotate(-90 13 13)" stroke-linecap="round"></circle>
  </svg>`}var S=class extends f{constructor(...e){super(...e),this.sortKey=`share`,this.sortDir=-1,this.groupFilter=`all`}static{this.properties={...f.properties,sortKey:{state:!0},sortDir:{state:!0},groupFilter:{state:!0}}}setSort(e){this.sortKey===e?this.sortDir=this.sortDir===-1?1:-1:(this.sortKey=e,this.sortDir=-1)}scorecardCard(e,r){let a=i(),o=window.uxa,s=Math.round((e.metrics?.task_success_rate??.7)*100),c=Math.max(1.5,...r.map(e=>e.metrics?.friction_per_session||0)),l=(e,t)=>t===`share`?e.share||0:t===`change`?_(e)??-999:t===`taskSuccess`?e.metrics?.task_success_rate??-1:t===`friction`?e.metrics?.friction_per_session??0:e.metrics?.conversion_rate??0,u=r.filter(e=>this.groupFilter===`all`||e.group?.id===this.groupFilter).sort((e,t)=>(l(e,this.sortKey)-l(t,this.sortKey))*this.sortDir),d=(e,t,r=!1)=>{let i=this.sortKey===e,a=i?this.sortDir===-1?` ↓`:` ↑`:``;return n`<button type="button" class="ov-sort-btn ${i?`on`:``} ${r?`right`:``}"
        aria-sort=${i?this.sortDir===-1?`descending`:`ascending`:`none`}
        @click=${()=>this.setSort(e)}>${t}${a}</button>`};return n`<section class="m3-card ov-scorecard" aria-labelledby="ov-score-h">
      <div class="ov-card-top">
        <div>
          <h2 id="ov-score-h" class="ov-card-title">Persona Health Scorecard</h2>
          <p class="m3-supporting">Inline weekly sparklines, task-success bullet bars (tick = ${s}% avg), friction severity dots, and conversion rings</p>
        </div>
        ${e.groups?.length>1?n`<div class="ov-group-filters" role="group" aria-label="Filter scorecard by persona group">
          <button type="button" class="m3-sort-pill ${this.groupFilter===`all`?`active`:``}" @click=${()=>{this.groupFilter=`all`}}>All (${r.length})</button>
          ${e.groups.map(e=>n`<button type="button" class="m3-sort-pill ${this.groupFilter===e.id?`active`:``}"
            @click=${()=>{this.groupFilter=this.groupFilter===e.id?`all`:e.id}}>${e.label}</button>`)}
        </div>`:t}
      </div>

      <div class="ov-table-wrap">
        <table class="ov-table">
          <thead>
            <tr>
              <th scope="col">${d(`share`,`Persona & Share`)}</th>
              <th scope="col">${d(`change`,`Weekly Trend`)}</th>
              <th scope="col">${d(`taskSuccess`,`Task Success`)}</th>
              <th scope="col">${d(`friction`,`Friction`)}</th>
              <th scope="col" class="right">${d(`conv`,`Converts`,!0)}</th>
              <th scope="col" class="right"><span class="ov-th-plain">Profile</span></th>
            </tr>
          </thead>
          <tbody>
            ${u.map(e=>{let t=a.gc(e.group),r=_(e),i=Math.round((e.metrics?.task_success_rate??0)*100),l=e.metrics?.friction_per_session??0,u=y(l,c);return n`<tr>
                <td>
                  <button type="button" class="ov-row-persona" style="--gc:${t}" @click=${()=>this.go(`personas`,e.id)}>
                    ${p(o.avatar(e,34))}
                    <span class="ov-row-text">
                      <span class="ov-row-name">${e.alias}</span>
                      <span class="ov-row-sub">${a.pct(e.share)} · ${a.num(e.visitors)} visits</span>
                    </span>
                  </button>
                </td>
                <td>
                  <div class="ov-cell-flex">
                    ${b(g(e),t)}
                    <span class="ov-num ${r!=null&&r>0?`tone-pos`:r!=null&&r<0?`tone-neg`:``}">${v(r)}</span>
                  </div>
                </td>
                <td>
                  <div class="ov-cell-flex">
                    <div class="ov-bullet" aria-hidden="true">
                      <span class="ov-bullet-fill" style="width:${i}%;background:${t}"></span>
                      <span class="ov-bullet-avg" style="left:${s}%" title=${`Site average ${s}%`}></span>
                    </div>
                    <span class="ov-num">${a.pct(e.metrics?.task_success_rate)}</span>
                  </div>
                </td>
                <td>
                  <div class="ov-cell-flex">
                    <span class="ov-dots" aria-hidden="true">
                      ${[1,2,3,4,5].map(e=>n`<i class=${e<=u?u>=4?`hot`:`warm`:``}></i>`)}
                    </span>
                    <span class="ov-num ${u>=4?`tone-neg`:``}">${l.toFixed(2)}</span>
                  </div>
                </td>
                <td class="right">
                  <div class="ov-cell-flex right">
                    <span class="ov-num strong">${a.pct(e.metrics?.conversion_rate,1)}</span>
                    ${x(e.metrics?.conversion_rate||0,t)}
                  </div>
                </td>
                <td class="right">
                  <button type="button" class="ov-focus-btn" @click=${()=>this.go(`personas`,e.id)} aria-label=${`Open ${e.alias}'s profile`}>Open</button>
                </td>
              </tr>`})}
          </tbody>
        </table>
      </div>
    </section>`}journeyRibbonCard(e){let r=i(),a=window.uxa,o=e.filter(e=>e.journey_map?.stages?.length).slice(0,4);return o.length?n`<section class="m3-card ov-journey-ribbon" aria-labelledby="ov-jr-h">
      <div class="ov-card-top">
        <div>
          <h2 id="ov-jr-h" class="ov-card-title">Where Top Personas Feel Friction Across the Journey</h2>
          <p class="m3-supporting">Stage reach and observed emotional signal for your largest audiences</p>
        </div>
      </div>
      <div class="ov-jr-list">
        ${o.map(e=>n`<div class="ov-jr-row">
          <button type="button" class="ov-jr-who" style="--gc:${r.gc(e.group)}" @click=${()=>this.go(`journeys`,e.id)}>
            ${p(a.avatar(e,28))}<span>${e.alias}</span>
          </button>
          <div class="ov-jr-stages">
            ${e.journey_map.stages.slice(0,5).map(e=>n`<div class="ov-jr-stage">
              <div class="ov-jr-stage-top">
                <span>${r.cap(e.stage)}</span>
                <span class="ov-feel-dot ${e.feeling||`neutral`}" title=${r.cap(e.feeling||`neutral`)} aria-label=${r.cap(e.feeling||`neutral`)}></span>
              </div>
              <strong>${r.pct(e.share)}</strong>
            </div>`)}
          </div>
        </div>`)}
      </div>
    </section>`:t}render(){let e=r()?.data?.()||this.data;if(!e)return t;let o=e.personas||[],c=o.length>=2;return n`
      ${d(`Overview`,a(e),u(this,`overview`,`Print the report or save it as PDF`),s(this,`overview`))}
      ${e.has_demo===!1&&!e.metrics?.visitors&&!e.personas?.length?n`<section class="m3-card m3-banner">${l(`database`)}
        <p><strong>No visits for this site yet.</strong> ${r()?.can(`admin`)?`Upload an export from Google Analytics or Mouseflow, or set up a live source. Every page fills in once there is data.`:`An admin needs to connect a data source first. Every page fills in once there is data.`}</p>
        ${r()?.can(`admin`)?n`<md-text-button @click=${()=>this.go(`connectors`,`all`)}>Open connectors</md-text-button>`:t}</section>`:t}
      ${m(e,e=>this.go(e))}

      ${c?n`
        ${this.scorecardCard(e,o)}
        ${this.journeyRibbonCard(o)}
      `:t}

      <div class="m3-feed single">
        <div class="m3-feed-main">${h(e.insights)}</div>
      </div>

      <h2 class="m3-section-title">Who they are</h2>
      ${p(i().whoCards(e,null))}`}};customElements.define(`uxa-overview`,S);export{S as UxaOverview,h as insightCards,m as periodStats};