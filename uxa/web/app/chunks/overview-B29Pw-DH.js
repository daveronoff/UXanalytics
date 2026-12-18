import{L as e,P as t,t as n,z as r}from"../shell.js";import{a as i,c as a,d as o,l as s,n as c,o as l,r as u,s as d,t as f,u as p}from"./ui-0iSlzbbM.js";function m(e,n){let r=e.trends.periods,a=i();if(!r||!r.current)return t;let s=r.current,c=r.previous,l=(e,t,n)=>e==null||t==null?a.delta(null):a.delta(e-t,n,{points:!0});return o([{icon:`users`,label:`Visitors`,value:a.num(s.visitors),delta:a.delta(r.change.visitors,!0)},{icon:`target`,label:`Key conversion rate`,value:a.pct(s.conversion_rate,1),delta:l(s.conversion_rate,c.conversion_rate,!0),open:n&&(()=>n(`conversions`)),hint:`See which goals it counts and how it is defined`},{icon:`circle-check`,label:`Task success rate`,value:a.pct(s.task_success_rate),delta:l(s.task_success_rate,c.task_success_rate,!0)},{icon:`triangle-alert`,label:`Friction signals per visit`,value:(s.friction_per_session??0).toFixed(2),delta:a.delta(r.change.friction_per_session,!1)},{icon:`layers`,label:`Pages per visit`,value:(s.pages_per_session??0).toFixed(1),delta:a.delta(r.change.pages_per_session,null)}])}function h(n){let r=i();return n.groups.map(i=>{let a=n.items.filter(e=>e.group===i.id);return a.length?e`<section class="m3-card">${c(i.icon,i.label)}
      <ul class="m3-list">${a.map(n=>e`<li class="m3-list-item">
        <span class="m3-lead tone-${n.tone}">${l(r.TONE_ICON[n.tone])}</span>
        <div class="m3-list-text"><div class="m3-list-headline">${n.title}</div>
          <div class="m3-list-supporting">${n.text} ${n.basis===`measured`?t:p(r.ev({basis:n.basis,confidence:n.confidence,why:``},{compact:!0}))}</div></div>
      </li>`)}</ul></section>`:t})}function g(e){let t=(e.trend?.weekly||[]).filter(e=>e!=null);if(t.length>=2)return t.slice(-6);let n=(e.continuity?.history||[]).map(e=>e.visitors).filter(e=>e!=null);return n.length>=2?n.slice(-6):[e.visitors||0,e.visitors||0]}function _(e){let t=e.trend?.change;if(t!=null&&Number.isFinite(t))return t;let n=e.continuity?.history||[];return n.length>=2&&n[n.length-2].visitors>0?(n[n.length-1].visitors-n[n.length-2].visitors)/n[n.length-2].visitors:null}function v(e){if(e==null||!Number.isFinite(e))return`–`;let t=Math.round(e*100);return`${t>0?`+`:``}${t}%`}function y(e,t){return!Number.isFinite(e)||e<=0?0:Math.max(1,Math.min(5,Math.round(e/Math.max(2,t)*5)))}function b(e,t,n=68,i=22){let a=Math.min(...e)*.9,o=Math.max(...e)*1.06-a||1,s=e.map((t,r)=>[e.length===1?n/2:r/(e.length-1)*(n-8)+4,i-4-(t-a)/o*(i-8)]),c=s.map(([e,t])=>`${e.toFixed(1)},${t.toFixed(1)}`).join(` `),l=s[s.length-1];return r`<svg class="ov-spark" width=${n} height=${i} viewBox=${`0 0 ${n} ${i}`} aria-hidden="true">
    <polyline fill="none" stroke=${t} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" points=${c}></polyline>
    <circle cx=${l[0].toFixed(1)} cy=${l[1].toFixed(1)} r="2.8" fill=${t}></circle>
  </svg>`}function x(e,t){let n=2*Math.PI*10,i=n*(1-Math.max(0,Math.min(1,(e||0)/.25)));return r`<svg class="ov-ring" width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
    <circle cx="13" cy="13" r=${10} fill="none" stroke="var(--md-sys-color-outline-variant)" stroke-width="3"></circle>
    <circle cx="13" cy="13" r=${10} fill="none" stroke=${t} stroke-width="3"
      stroke-dasharray=${n.toFixed(1)} stroke-dashoffset=${i.toFixed(1)}
      transform="rotate(-90 13 13)" stroke-linecap="round"></circle>
  </svg>`}var S=class extends f{constructor(...e){super(...e),this.sortKey=`share`,this.sortDir=-1,this.groupFilter=`all`,this.showDormant=!1}static{this.properties={...f.properties,sortKey:{state:!0},sortDir:{state:!0},groupFilter:{state:!0},showDormant:{state:!0}}}setSort(e){this.sortKey===e?this.sortDir=this.sortDir===-1?1:-1:(this.sortKey=e,this.sortDir=-1)}scorecardCard(n,r){let a=i(),o=window.uxa,s=Math.round((n.metrics?.task_success_rate??.7)*100),c=Math.max(1.5,...r.map(e=>e.metrics?.friction_per_session||0)),l=(e,t)=>t===`share`?e.share||0:t===`change`?_(e)??-999:t===`taskSuccess`?e.metrics?.task_success_rate??-1:t===`friction`?e.metrics?.friction_per_session??0:e.metrics?.conversion_rate??0,u=r.filter(e=>this.groupFilter===`all`||e.group?.id===this.groupFilter).sort((e,t)=>(l(e,this.sortKey)-l(t,this.sortKey))*this.sortDir),d=e=>this.sortKey===e?this.sortDir===-1?`descending`:`ascending`:`none`,f=(t,n,r=!1)=>{let i=this.sortKey===t,a=i?this.sortDir===-1?` ↓`:` ↑`:``;return e`<button type="button" class="ov-sort-btn ${i?`on`:``} ${r?`right`:``}"
        @click=${()=>this.setSort(t)}>${n}${a}</button>`},m=n.dormant_personas||[],h=this.showDormant?m.filter(e=>this.groupFilter===`all`||e.group?.id===this.groupFilter):[];return e`<section class="m3-card ov-scorecard" aria-labelledby="ov-score-h">
      <div class="ov-card-top">
        <div>
          <h2 id="ov-score-h" class="ov-card-title">Persona Health Scorecard</h2>
          <p class="m3-supporting">Inline weekly sparklines, task-success bullet bars (tick = ${s}% avg), friction severity dots, and conversion rings</p>
        </div>
        ${n.groups?.length>1||m.length>0?e`<div class="ov-group-filters" role="group" aria-label="Filter scorecard by persona group">
          ${n.groups?.length>1?e`
            <button type="button" class="m3-sort-pill ${this.groupFilter===`all`?`active`:``}" aria-pressed=${this.groupFilter===`all`?`true`:`false`} @click=${()=>{this.groupFilter=`all`}}>All (${r.length})</button>
            ${n.groups.map(t=>e`<button type="button" class="m3-sort-pill ${this.groupFilter===t.id?`active`:``}"
              aria-pressed=${this.groupFilter===t.id?`true`:`false`} @click=${()=>{this.groupFilter=this.groupFilter===t.id?`all`:t.id}}>${t.label}</button>`)}`:t}
          ${m.length?e`<button type="button" class="m3-sort-pill ${this.showDormant?`active`:``}"
            aria-pressed=${this.showDormant?`true`:`false`}
            @click=${()=>{this.showDormant=!this.showDormant}}>Dormant (${m.length})</button>`:t}
        </div>`:t}
      </div>

      <div class="ov-table-wrap">
        <table class="ov-table">
          <thead>
            <tr>
              <th scope="col" aria-sort=${d(`share`)}>${f(`share`,`Persona & Share`)}</th>
              <th scope="col" aria-sort=${d(`change`)}>${f(`change`,`Weekly Trend`)}</th>
              <th scope="col" aria-sort=${d(`taskSuccess`)}>${f(`taskSuccess`,`Task Success`)}</th>
              <th scope="col" aria-sort=${d(`friction`)}>${f(`friction`,`Friction`)}</th>
              <th scope="col" class="right" aria-sort=${d(`conv`)}>${f(`conv`,`Converts`,!0)}</th>
              <th scope="col" class="right"><span class="ov-th-plain">Profile</span></th>
            </tr>
          </thead>
          <tbody>
            ${u.map(t=>{let n=a.gc(t.group),r=_(t),i=Math.round((t.metrics?.task_success_rate??0)*100),l=t.metrics?.friction_per_session??0,u=y(l,c);return e`<tr>
                <td>
                  <button type="button" class="ov-row-persona" style="--gc:${n}" @click=${()=>this.go(`personas`,t.id)}>
                    ${p(o.avatar(t,34))}
                    <span class="ov-row-text">
                      <span class="ov-row-name">${t.alias}</span>
                      <span class="ov-row-sub">${a.pct(t.share)} · ${a.num(t.visitors)} visits</span>
                    </span>
                  </button>
                </td>
                <td>
                  <div class="ov-cell-flex">
                    ${b(g(t),n)}
                    <span class="ov-num ${r!=null&&r>0?`tone-pos`:r!=null&&r<0?`tone-neg`:``}">${v(r)}</span>
                  </div>
                </td>
                <td>
                  <div class="ov-cell-flex">
                    <div class="ov-bullet" aria-hidden="true">
                      <span class="ov-bullet-fill" style="width:${i}%;background:${n}"></span>
                      <span class="ov-bullet-avg" style="left:${s}%" title=${`Site average ${s}%`}></span>
                    </div>
                    <span class="ov-num">${a.pct(t.metrics?.task_success_rate)}</span>
                  </div>
                </td>
                <td>
                  <div class="ov-cell-flex">
                    <span class="ov-dots" aria-hidden="true">
                      ${[1,2,3,4,5].map(t=>e`<i class=${t<=u?u>=4?`hot`:`warm`:``}></i>`)}
                    </span>
                    <span class="ov-num ${u>=4?`tone-neg`:``}">${l.toFixed(2)}</span>
                  </div>
                </td>
                <td class="right">
                  <div class="ov-cell-flex right">
                    <span class="ov-num strong">${a.pct(t.metrics?.conversion_rate,1)}</span>
                    ${x(t.metrics?.conversion_rate||0,n)}
                  </div>
                </td>
                <td class="right">
                  <button type="button" class="ov-focus-btn" @click=${()=>this.go(`personas`,t.id)} aria-label=${`Open ${t.alias}'s profile`}>Open</button>
                </td>
              </tr>`})}
            ${h.map(t=>{let n=(t.history||[]).map(e=>e.share).filter(e=>e!=null),r=t.metrics?.task_success_rate,i=t.metrics?.friction_per_session,s=t.metrics?.conversion_rate;return e`<tr class="ov-row-dormant">
                <td>
                  <button type="button" class="ov-row-persona" @click=${()=>this.go(`personas`,t.id)}>
                    ${p(o.avatar(t,34,{dormant:!0}))}
                    <span class="ov-row-text">
                      <span class="ov-row-name">${t.alias} <span class="m3-dormant-badge status-${t.status}">${t.status_label}</span></span>
                      <span class="ov-row-sub">${t.last_share==null?t.title:`${a.pct(t.last_share)} last`}</span>
                    </span>
                  </button>
                </td>
                <td>
                  <div class="ov-cell-flex">
                    ${n.length>=2?b(n,`var(--md-sys-color-on-surface-variant)`):e`<span class="ov-num">–</span>`}
                  </div>
                </td>
                <td><span class="ov-num">${r==null?`–`:a.pct(r)}</span></td>
                <td><span class="ov-num">${i==null?`–`:i.toFixed(2)}</span></td>
                <td class="right"><span class="ov-num">${s==null?`–`:a.pct(s,1)}</span></td>
                <td class="right">
                  <button type="button" class="ov-focus-btn" @click=${()=>this.go(`personas`,t.id)} aria-label=${`Inspect ${t.alias}`}>Inspect</button>
                </td>
              </tr>`})}
          </tbody>
        </table>
      </div>
    </section>`}journeyRibbonCard(n){let r=i(),a=window.uxa,o=n.filter(e=>e.journey_map?.stages?.length).slice(0,4);return o.length?e`<section class="m3-card ov-journey-ribbon" aria-labelledby="ov-jr-h">
      <div class="ov-card-top">
        <div>
          <h2 id="ov-jr-h" class="ov-card-title">Where Top Personas Feel Friction Across the Journey</h2>
          <p class="m3-supporting">Stage reach and observed emotional signal for your largest audiences</p>
        </div>
      </div>
      <div class="ov-jr-list">
        ${o.map(t=>e`<div class="ov-jr-row">
          <button type="button" class="ov-jr-who" style="--gc:${r.gc(t.group)}" @click=${()=>this.go(`journeys`,t.id)}>
            ${p(a.avatar(t,28))}<span>${t.alias}</span>
          </button>
          <div class="ov-jr-stages">
            ${t.journey_map.stages.slice(0,5).map(t=>e`<div class="ov-jr-stage">
              <div class="ov-jr-stage-top">
                <span>${r.cap(t.stage)}</span>
                <span class="ov-feel-dot ${t.feeling||`neutral`}" role="img" title=${r.cap(t.feeling||`neutral`)} aria-label=${r.cap(t.feeling||`neutral`)}></span>
              </div>
              <strong>${r.pct(t.share)}</strong>
            </div>`)}
          </div>
        </div>`)}
      </div>
    </section>`:t}render(){let r=n()?.data?.()||this.data;if(!r)return t;let o=r.personas||[],c=o.length>=2;return e`
      ${d(`Overview`,a(r),u(this,`overview`,`Print the report or save it as PDF`),s(this,`overview`))}
      ${r.has_demo===!1&&!r.metrics?.visitors&&!r.personas?.length?e`<section class="m3-card m3-banner">${l(`database`)}
        <p><strong>No visits for this site yet.</strong> ${n()?.can(`admin`)?`Upload an export from Google Analytics or Mouseflow, or set up a live source. Every page fills in once there is data.`:`An admin needs to connect a data source first. Every page fills in once there is data.`}</p>
        ${n()?.can(`admin`)?e`<md-text-button @click=${()=>this.go(`connectors`,`all`)}>Open connectors</md-text-button>`:t}</section>`:t}
      ${m(r,e=>this.go(e))}

      ${c?e`
        ${this.scorecardCard(r,o)}
        ${this.journeyRibbonCard(o)}
      `:t}

      <div class="m3-feed single">
        <div class="m3-feed-main">${h(r.insights)}</div>
      </div>

      <h2 class="m3-section-title">Who they are</h2>
      ${p(i().whoCards(r,null))}`}};customElements.define(`uxa-overview`,S);export{S as UxaOverview,h as insightCards,m as periodStats};