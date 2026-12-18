import{G as e,J as t,Q as n,X as r,a as i,c as a,d as o,f as s,n as c,o as l,r as u,s as d,t as f,u as p}from"../shell.js";import{n as m,t as h}from"./persona-share-dialog-BkqHQlXz.js";function g(t,n){let r=t.trends.periods,a=i();if(!r||!r.current)return e;let o=r.current,c=r.previous,l=(e,t,n)=>e==null||t==null?a.delta(null):a.delta(e-t,n,{points:!0});return s([{icon:`users`,label:`Visitors`,value:a.num(o.visitors),delta:a.delta(r.change.visitors,!0)},{icon:`target`,label:`Key conversion rate`,value:a.pct(o.conversion_rate,1),delta:l(o.conversion_rate,c.conversion_rate,!0),open:n&&(()=>n(`conversions`)),hint:`See which goals it counts and how it is defined`},{icon:`circle-check`,label:`Task success rate`,value:a.pct(o.task_success_rate),delta:l(o.task_success_rate,c.task_success_rate,!0)},{icon:`triangle-alert`,label:`Friction signals per visit`,value:(o.friction_per_session??0).toFixed(2),delta:a.delta(r.change.friction_per_session,!1)},{icon:`layers`,label:`Pages per visit`,value:(o.pages_per_session??0).toFixed(1),delta:a.delta(r.change.pages_per_session,null)}])}function _(n){let r=i();return n.groups.map(i=>{let a=n.items.filter(e=>e.group===i.id);return a.length?t`<section class="m3-card">${c(i.icon,i.label)}
      <ul class="m3-list">${a.map(n=>t`<li class="m3-list-item">
        <span class="m3-lead tone-${n.tone}">${l(r.TONE_ICON[n.tone])}</span>
        <div class="m3-list-text"><div class="m3-list-headline">${n.title}</div>
          <div class="m3-list-supporting">${n.text} ${n.basis===`measured`?e:p(r.ev({basis:n.basis,confidence:n.confidence,why:``},{compact:!0}))}</div></div>
      </li>`)}</ul></section>`:e})}function v(e){let t=(e.trend?.week_trend?.points||[]).filter(e=>e!=null);return t.length>=2?t:[]}function y(e){let t=e.trend?.week_trend?.change;return t!=null&&Number.isFinite(t)?t:null}function b(e){let t=e.trend?.week_trend;if(!t?.from||!t?.to)return`Not enough complete weeks to show a trend`;let n=e=>new Date(e+`T00:00:00Z`).toLocaleDateString(`en`,{month:`short`,day:`numeric`,timeZone:`UTC`});return`Active visitors in the week of ${n(t.to)} against the week of ${n(t.from)} (complete weeks only)`}function x(e){if(e==null||!Number.isFinite(e))return`–`;let t=Math.round(e*100);return`${t>0?`+`:``}${t}%`}function S(e,t){return!Number.isFinite(e)||e<=0?0:Math.max(1,Math.min(5,Math.round(e/Math.max(2,t)*5)))}function C(e,t,n=68,i=22){let a=Math.min(...e)*.9,o=Math.max(...e)*1.06-a||1,s=e.map((t,r)=>[e.length===1?n/2:r/(e.length-1)*(n-8)+4,i-4-(t-a)/o*(i-8)]),c=s.map(([e,t])=>`${e.toFixed(1)},${t.toFixed(1)}`).join(` `),l=s[s.length-1];return r`<svg class="ov-spark" width=${n} height=${i} viewBox=${`0 0 ${n} ${i}`} aria-hidden="true">
    <polyline fill="none" stroke=${t} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" points=${c}></polyline>
    <circle cx=${l[0].toFixed(1)} cy=${l[1].toFixed(1)} r="2.8" fill=${t}></circle>
  </svg>`}function w(e,t){let n=2*Math.PI*10,i=n*(1-Math.max(0,Math.min(1,(e||0)/.25)));return r`<svg class="ov-ring" width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
    <circle cx="13" cy="13" r=${10} fill="none" stroke="var(--md-sys-color-outline-variant)" stroke-width="3"></circle>
    <circle cx="13" cy="13" r=${10} fill="none" stroke=${t} stroke-width="3"
      stroke-dasharray=${n.toFixed(1)} stroke-dashoffset=${i.toFixed(1)}
      transform="rotate(-90 13 13)" stroke-linecap="round"></circle>
  </svg>`}var T=class extends f{constructor(...e){super(...e),this.sortKey=`share`,this.sortDir=-1,this.groupFilter=`all`,this.showDormant=!1}static{this.properties={...f.properties,sortKey:{state:!0},sortDir:{state:!0},groupFilter:{state:!0},showDormant:{state:!0}}}setSort(e){this.sortKey===e?this.sortDir=this.sortDir===-1?1:-1:(this.sortKey=e,this.sortDir=-1)}scorecardCard(n,r){let a=i(),o=window.uxa,s=Math.round((n.metrics?.task_success_rate??.7)*100),c=Math.max(1.5,...r.map(e=>e.metrics?.friction_per_session||0)),l=(e,t)=>t===`share`?e.share||0:t===`change`?y(e)??-999:t===`taskSuccess`?e.metrics?.task_success_rate??-1:t===`friction`?e.metrics?.friction_per_session??0:e.metrics?.conversion_rate??0,u=r.filter(e=>this.groupFilter===`all`||e.group?.id===this.groupFilter).sort((e,t)=>(l(e,this.sortKey)-l(t,this.sortKey))*this.sortDir),d=e=>this.sortKey===e?this.sortDir===-1?`descending`:`ascending`:`none`,f=(e,n,r=!1)=>{let i=this.sortKey===e,a=i?this.sortDir===-1?` ↓`:` ↑`:``;return t`<button type="button" class="ov-sort-btn ${i?`on`:``} ${r?`right`:``}"
        @click=${()=>this.setSort(e)}>${n}${a}</button>`},g=n.dormant_personas||[],_=this.showDormant?g.filter(e=>this.groupFilter===`all`||e.group?.id===this.groupFilter):[];return t`<section class="m3-card ov-scorecard" aria-labelledby="ov-score-h">
      <div class="ov-card-top">
        <div>
          <h2 id="ov-score-h" class="ov-card-title">Persona Health Scorecard</h2>
          <p class="m3-supporting">Weekly sparklines over the last 6 complete weeks, task-success bullet bars (tick = ${s}% avg), friction severity dots, and conversion rings</p>
        </div>
        ${n.groups?.length>1||g.length>0?t`<div class="ov-group-filters" role="group" aria-label="Filter scorecard by persona group">
          ${n.groups?.length>1?t`
            <button type="button" class="m3-sort-pill ${this.groupFilter===`all`?`active`:``}" aria-pressed=${this.groupFilter===`all`?`true`:`false`} @click=${()=>{this.groupFilter=`all`}}>All (${r.length})</button>
            ${n.groups.map(e=>t`<button type="button" class="m3-sort-pill ${this.groupFilter===e.id?`active`:``}"
              aria-pressed=${this.groupFilter===e.id?`true`:`false`} @click=${()=>{this.groupFilter=this.groupFilter===e.id?`all`:e.id}}>${e.label}</button>`)}`:e}
          ${g.length?t`<button type="button" class="m3-sort-pill ${this.showDormant?`active`:``}"
            aria-pressed=${this.showDormant?`true`:`false`}
            @click=${()=>{this.showDormant=!this.showDormant}}>Dormant (${g.length})</button>`:e}
        </div>`:e}
      </div>

      <div class="ov-table-wrap">
        <table class="ov-table m3-card-table">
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
            ${u.map(r=>{let i=a.gc(r.group),l=y(r),u=Math.round((r.metrics?.task_success_rate??0)*100),d=r.metrics?.friction_per_session??0,f=S(d,c);return t`<tr>
                <td data-label="Persona & Share">
                  <button type="button" class="ov-row-persona" style="--gc:${i}" @click=${()=>this.go(`personas`,r.id)}>
                    ${p(o.avatar(r,34))}
                    <span class="ov-row-text">
                      <span class="ov-row-name">${r.alias}</span>
                      <span class="ov-row-sub">${a.pct(r.share)} · ${a.num(r.visitors)} visits</span>
                    </span>
                  </button>
                </td>
                <td data-label="Weekly Trend">
                  <div class="ov-cell-flex" title=${b(r)}>
                    ${v(r).length?C(v(r),i):e}
                    <span class="ov-num ${l!=null&&l>0?`tone-pos`:l!=null&&l<0?`tone-neg`:``}">${x(l)}</span>
                  </div>
                </td>
                <td data-label="Task Success">
                  <div class="ov-cell-flex">
                    <div class="ov-bullet" aria-hidden="true">
                      <span class="ov-bullet-fill" style="width:${u}%;background:${i}"></span>
                      <span class="ov-bullet-avg" style="left:${s}%" title=${`Site average ${s}%`}></span>
                    </div>
                    <span class="ov-num">${a.pct(r.metrics?.task_success_rate)}</span>
                  </div>
                </td>
                <td data-label="Friction">
                  <div class="ov-cell-flex">
                    <span class="ov-dots" aria-hidden="true">
                      ${[1,2,3,4,5].map(e=>t`<i class=${e<=f?f>=4?`hot`:`warm`:``}></i>`)}
                    </span>
                    <span class="ov-num ${f>=4?`tone-neg`:``}">${d.toFixed(2)}</span>
                  </div>
                </td>
                <td class="right" data-label="Converts">
                  <div class="ov-cell-flex right">
                    <span class="ov-num strong">${a.pct(r.metrics?.conversion_rate,1)}</span>
                    ${w(r.metrics?.conversion_rate||0,i)}
                  </div>
                </td>
                <td class="right" data-label="Profile">
                  <button type="button" class="ov-focus-btn" @click=${()=>this.go(`personas`,r.id)} aria-label=${`Open ${r.alias}'s profile`}>Open</button>
                  <button type="button" class="ov-focus-btn" @click=${()=>h(r,m(n))} aria-label=${`Share ${r.alias}'s brief`}>Share</button>
                </td>
              </tr>`})}
            ${_.map(e=>{let n=(e.history||[]).map(e=>e.share).filter(e=>e!=null),r=e.metrics?.task_success_rate,i=e.metrics?.friction_per_session,s=e.metrics?.conversion_rate;return t`<tr class="ov-row-dormant">
                <td>
                  <button type="button" class="ov-row-persona" @click=${()=>this.go(`personas`,e.id)}>
                    ${p(o.avatar(e,34,{dormant:!0}))}
                    <span class="ov-row-text">
                      <span class="ov-row-name">${e.alias} <span class="m3-dormant-badge status-${e.status}">${e.status_label}</span></span>
                      <span class="ov-row-sub">${e.last_share==null?e.title:`${a.pct(e.last_share)} last`}</span>
                    </span>
                  </button>
                </td>
                <td>
                  <div class="ov-cell-flex">
                    ${n.length>=2?C(n,`var(--md-sys-color-on-surface-variant)`):t`<span class="ov-num">–</span>`}
                  </div>
                </td>
                <td><span class="ov-num">${r==null?`–`:a.pct(r)}</span></td>
                <td><span class="ov-num">${i==null?`–`:i.toFixed(2)}</span></td>
                <td class="right"><span class="ov-num">${s==null?`–`:a.pct(s,1)}</span></td>
                <td class="right">
                  <button type="button" class="ov-focus-btn" @click=${()=>this.go(`personas`,e.id)} aria-label=${`Inspect ${e.alias}`}>Inspect</button>
                </td>
              </tr>`})}
          </tbody>
        </table>
      </div>
    </section>`}journeyRibbonCard(n){let r=i(),a=window.uxa,o=n.filter(e=>e.journey_map?.stages?.length).slice(0,4);return o.length?t`<section class="m3-card ov-journey-ribbon" aria-labelledby="ov-jr-h">
      <div class="ov-card-top">
        <div>
          <h2 id="ov-jr-h" class="ov-card-title">Where Top Personas Feel Friction Across the Journey</h2>
          <p class="m3-supporting">Stage reach and observed emotional signal for your largest audiences</p>
        </div>
      </div>
      <div class="ov-jr-list">
        ${o.map(e=>t`<div class="ov-jr-row">
          <button type="button" class="ov-jr-who" style="--gc:${r.gc(e.group)}" @click=${()=>this.go(`journeys`,e.id)}>
            ${p(a.avatar(e,28))}<span>${e.alias}</span>
          </button>
          <div class="ov-jr-stages">
            ${e.journey_map.stages.slice(0,5).map(e=>t`<div class="ov-jr-stage">
              <div class="ov-jr-stage-top">
                <span>${r.cap(e.stage)}</span>
                <span class="ov-feel-dot ${e.feeling||`neutral`}" role="img" title=${r.cap(e.feeling||`neutral`)} aria-label=${r.cap(e.feeling||`neutral`)}></span>
              </div>
              <strong>${r.pct(e.share)}</strong>
            </div>`)}
          </div>
        </div>`)}
      </div>
    </section>`:e}render(){let r=n()?.data?.()||this.data;if(!r)return e;let s=r.personas||[],c=s.length>=2;return t`
      ${d(`Overview`,a(r),u(this,`overview`,`Print the report or save it as PDF`),o(this,`overview`))}
      ${r.has_demo===!1&&!r.metrics?.visitors&&!r.personas?.length?t`<section class="m3-card m3-banner">${l(`database`)}
        <p><strong>No visits for this site yet.</strong> ${n()?.can(`admin`)?`Upload an export from Google Analytics or Mouseflow, or set up a live source. Every page fills in once there is data.`:`An admin needs to connect a data source first. Every page fills in once there is data.`}</p>
        ${n()?.can(`admin`)?t`<md-text-button @click=${()=>this.go(`connectors`,`all`)}>Open connectors</md-text-button>`:e}</section>`:e}
      ${g(r,e=>this.go(e))}

      ${c?t`
        ${this.scorecardCard(r,s)}
        ${this.journeyRibbonCard(s)}
      `:e}

      <div class="m3-feed single">
        <div class="m3-feed-main">${_(r.insights)}</div>
      </div>

      <h2 class="m3-section-title">Who they are</h2>
      ${p(i().whoCards(r,null))}`}};customElements.define(`uxa-overview`,T);export{T as UxaOverview,_ as insightCards,g as periodStats};