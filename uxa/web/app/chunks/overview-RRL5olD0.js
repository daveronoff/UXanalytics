import{$ as e,G as t,K as n,Y as r,Z as i,c as a,d as o,f as s,i as c,l,n as u,o as d,p as f,r as p,s as m,t as h}from"../shell.js";import"./outlined-button-DGFzx0QY.js";import{n as g,t as _}from"./api-CQKtp3If.js";import{n as v,t as y}from"./persona-share-dialog-Dc9q7A70.js";var b={overview:`Overview`,trends:`Trends`,releases:`Release impact`,pages:`Pages`,marketing:`Channels`,personas:`Personas`,journeys:`Journeys`,jobs:`Jobs`,backlog:`Backlog`,pains:`Pains`,needs:`Search gaps`},x={positive:`trending-up`,negative:`trending-down`,neutral:`minus`},S=class extends t{constructor(...e){super(...e),this.site=``,this.st=null,this.busy=!1,this.error=``,this.loaded=``}static{this.properties={site:{},st:{state:!0},busy:{state:!0},error:{state:!0}}}createRenderRoot(){return this}updated(){this.loaded!==this.site&&(this.loaded=this.site,this.load())}async load(){this.error=``;try{this.st=await _(`/api/briefing`)}catch{this.st=null}}async write(){this.busy=!0,this.error=``;try{let e=await g(`POST`,`/api/briefing`);this.st={...this.st||{},latest:e},window.uxaUI?.snackbar(`Briefing written`)}catch(e){this.error=e instanceof Error?e.message:String(e)}finally{this.busy=!1}}link(e){return r`<a class="m3-link" href=${`/${e}`} @click=${u(e)}>${b[e]||e}</a>`}render(){let t=this.st;if(!t)return n;let i=t.latest,a=d(),o=!!e()?.can(`editor`),s=!!e()?.can(`admin`),c=o&&t.ai_on?r`<md-text-button @click=${this.write} ?disabled=${this.busy}>
        <span slot="icon">${m(`sparkles`,``,!1)}</span>${this.busy?`Writing…`:i?`Write again`:`Write this week's briefing`}</md-text-button>`:n,l=p(`sparkles`,`Weekly briefing`,c),u=this.error?r`<p class="m3-note m3-inline-note" role="alert">${m(`triangle-alert`,`sm`)}<span>${this.error}</span></p>`:n;if(!i){let i=t.ai_on?o?`No briefing yet for this site. The daily sync writes one each week, or write it now (about 5 cents with ${t.model_name}).`:`No briefing yet for this site. The daily sync writes one each week.`:s?`Claude can sum up each week here in plain words: what changed, the likely reasons and what to do next. Add a Claude API key in Connectors to switch it on.`:`Claude can sum up each week here in plain words. An admin needs to add a Claude API key first.`;return r`<section class="m3-card uxa-briefing" aria-label="Weekly briefing">${l}
        <p class="m3-body">${i}</p>
        ${!t.ai_on&&s?r`<div class="m3-actions"><md-outlined-button @click=${()=>e()?.navigate(`connectors`,`all`)}>Open connectors</md-outlined-button></div>`:n}
        ${u}</section>`}return r`<section class="m3-card uxa-briefing" aria-label="Weekly briefing">${l}
      ${i.data_to?r`<p class="m3-note m3-inline-note">${m(`history`,`sm`)}<span>No visits in the last 7 days, so this briefing covers the newest week of stored data: ${i.period?.label}.</span></p>`:n}
      <p class="uxa-briefing-headline">${i.headline}</p>
      <p class="m3-body">${i.summary}</p>
      <div class="uxa-briefing-cols">
        <div>
          <h3 class="m3-subhead">What changed</h3>
          <ul class="m3-list">${(i.changes||[]).map(e=>r`<li class="m3-list-item">
            <span class="m3-lead tone-${e.tone}">${m(x[e.tone]||`minus`)}</span>
            <div class="m3-list-text"><div class="m3-list-headline">${e.title}</div>
              <div class="m3-list-supporting">${e.text} ${this.link(e.link)}</div></div></li>`)}</ul>
        </div>
        <div>
          <h3 class="m3-subhead">What to do next</h3>
          <ul class="m3-list">${(i.actions||[]).map(e=>r`<li class="m3-list-item">
            <span class="m3-lead">${m(`arrow-right`)}</span>
            <div class="m3-list-text"><div class="m3-list-headline">${e.title}</div>
              <div class="m3-list-supporting"><span class="uxa-briefing-owner">${e.owner}</span> ${e.why} ${this.link(e.link)}</div></div></li>`)}</ul>
          ${i.watch?r`<p class="m3-note">${m(`eye`,`sm`)} <span><strong>Next week:</strong> ${i.watch}</span></p>`:n}
        </div>
      </div>
      <p class="m3-hint uxa-briefing-foot">${m(`sparkles`,`sm`)}
        <span>Written by ${i.model_name} on ${a.fmtDateTime(i.generated_at)} from this site's aggregated numbers for ${i.period?.label}${i.previous_period?` against ${i.previous_period}`:``}.
        Reasons are likely causes, not facts: check them on the linked pages.${s&&i.cost_usd!=null?` Cost: $${Number(i.cost_usd).toFixed(3)}.`:``}</span></p>
      ${u}
    </section>`}};customElements.define(`uxa-briefing-card`,S);function C(e,t){let r=e.trends.periods,i=d();if(!r||!r.current)return n;let a=r.current,o=r.previous,s=(e,t,n)=>e==null||t==null?i.delta(null):i.delta(e-t,n,{points:!0});return f([{icon:`users`,label:`Visitors`,value:i.num(a.visitors),delta:i.delta(r.change.visitors,!0)},{icon:`target`,label:`Key conversion rate`,value:i.pct(a.conversion_rate,1),delta:s(a.conversion_rate,o.conversion_rate,!0),open:t&&(()=>t(`conversions`)),hint:`See which goals it counts and how it is defined`},{icon:`circle-check`,label:`Task success rate`,value:i.pct(a.task_success_rate),delta:s(a.task_success_rate,o.task_success_rate,!0)},{icon:`triangle-alert`,label:`Friction signals per visit`,value:(a.friction_per_session??0).toFixed(2),delta:i.delta(r.change.friction_per_session,!1)},{icon:`layers`,label:`Pages per visit`,value:(a.pages_per_session??0).toFixed(1),delta:i.delta(r.change.pages_per_session,null)}])}function w(e){let t=d();return e.groups.map(i=>{let a=e.items.filter(e=>e.group===i.id);return a.length?r`<section class="m3-card">${p(i.icon,i.label)}
      <ul class="m3-list">${a.map(e=>r`<li class="m3-list-item">
        <span class="m3-lead tone-${e.tone}">${m(t.TONE_ICON[e.tone])}</span>
        <div class="m3-list-text"><div class="m3-list-headline">${e.title}</div>
          <div class="m3-list-supporting">${e.text} ${e.basis===`measured`?n:o(t.ev({basis:e.basis,confidence:e.confidence,why:``},{compact:!0}))}</div></div>
      </li>`)}</ul></section>`:n})}function T(e){let t=(e.trend?.week_trend?.points||[]).filter(e=>e!=null);return t.length>=2?t:[]}function E(e){let t=e.trend?.week_trend?.change;return t!=null&&Number.isFinite(t)?t:null}function D(e){let t=e.trend?.week_trend;if(!t?.from||!t?.to)return`Not enough complete weeks to show a trend`;let n=e=>new Date(e+`T00:00:00Z`).toLocaleDateString(`en`,{month:`short`,day:`numeric`,timeZone:`UTC`});return`Active visitors in the week of ${n(t.to)} against the week of ${n(t.from)} (complete weeks only)`}function O(e){if(e==null||!Number.isFinite(e))return`–`;let t=Math.round(e*100);return`${t>0?`+`:``}${t}%`}function k(e,t){return!Number.isFinite(e)||e<=0?0:Math.max(1,Math.min(5,Math.round(e/Math.max(2,t)*5)))}function A(e,t,n=68,r=22){let a=Math.min(...e)*.9,o=Math.max(...e)*1.06-a||1,s=e.map((t,i)=>[e.length===1?n/2:i/(e.length-1)*(n-8)+4,r-4-(t-a)/o*(r-8)]),c=s.map(([e,t])=>`${e.toFixed(1)},${t.toFixed(1)}`).join(` `),l=s[s.length-1];return i`<svg class="ov-spark" width=${n} height=${r} viewBox=${`0 0 ${n} ${r}`} aria-hidden="true">
    <polyline fill="none" stroke=${t} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" points=${c}></polyline>
    <circle cx=${l[0].toFixed(1)} cy=${l[1].toFixed(1)} r="2.8" fill=${t}></circle>
  </svg>`}function j(e,t){let n=2*Math.PI*10,r=n*(1-Math.max(0,Math.min(1,(e||0)/.25)));return i`<svg class="ov-ring" width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
    <circle cx="13" cy="13" r=${10} fill="none" stroke="var(--md-sys-color-outline-variant)" stroke-width="3"></circle>
    <circle cx="13" cy="13" r=${10} fill="none" stroke=${t} stroke-width="3"
      stroke-dasharray=${n.toFixed(1)} stroke-dashoffset=${r.toFixed(1)}
      transform="rotate(-90 13 13)" stroke-linecap="round"></circle>
  </svg>`}var M=class extends h{constructor(...e){super(...e),this.sortKey=`share`,this.sortDir=-1,this.groupFilter=`all`,this.showDormant=!1}static{this.properties={...h.properties,sortKey:{state:!0},sortDir:{state:!0},groupFilter:{state:!0},showDormant:{state:!0}}}setSort(e){this.sortKey===e?this.sortDir=this.sortDir===-1?1:-1:(this.sortKey=e,this.sortDir=-1)}scorecardCard(e,t){let i=d(),a=window.uxa,s=Math.round((e.metrics?.task_success_rate??.7)*100),c=Math.max(1.5,...t.map(e=>e.metrics?.friction_per_session||0)),l=(e,t)=>t===`share`?e.share||0:t===`change`?E(e)??-999:t===`taskSuccess`?e.metrics?.task_success_rate??-1:t===`friction`?e.metrics?.friction_per_session??0:e.metrics?.conversion_rate??0,u=t.filter(e=>this.groupFilter===`all`||e.group?.id===this.groupFilter).sort((e,t)=>(l(e,this.sortKey)-l(t,this.sortKey))*this.sortDir),f=e=>this.sortKey===e?this.sortDir===-1?`descending`:`ascending`:`none`,p=(e,t,n=!1)=>{let i=this.sortKey===e,a=i?this.sortDir===-1?` ↓`:` ↑`:``;return r`<button type="button" class="ov-sort-btn ${i?`on`:``} ${n?`right`:``}"
        @click=${()=>this.setSort(e)}>${t}${a}</button>`},m=e.dormant_personas||[],h=this.showDormant?m.filter(e=>this.groupFilter===`all`||e.group?.id===this.groupFilter):[];return r`<section class="m3-card ov-scorecard" aria-labelledby="ov-score-h">
      <div class="ov-card-top">
        <div>
          <h2 id="ov-score-h" class="ov-card-title">Persona Health Scorecard</h2>
          <p class="m3-supporting">Weekly sparklines over the last 6 complete weeks, task-success bullet bars (tick = ${s}% avg), friction severity dots, and conversion rings</p>
        </div>
        ${e.groups?.length>1||m.length>0?r`<div class="ov-group-filters" role="group" aria-label="Filter scorecard by persona group">
          ${e.groups?.length>1?r`
            <button type="button" class="m3-sort-pill ${this.groupFilter===`all`?`active`:``}" aria-pressed=${this.groupFilter===`all`?`true`:`false`} @click=${()=>{this.groupFilter=`all`}}>All (${t.length})</button>
            ${e.groups.map(e=>r`<button type="button" class="m3-sort-pill ${this.groupFilter===e.id?`active`:``}"
              aria-pressed=${this.groupFilter===e.id?`true`:`false`} @click=${()=>{this.groupFilter=this.groupFilter===e.id?`all`:e.id}}>${e.label}</button>`)}`:n}
          ${m.length?r`<button type="button" class="m3-sort-pill ${this.showDormant?`active`:``}"
            aria-pressed=${this.showDormant?`true`:`false`}
            @click=${()=>{this.showDormant=!this.showDormant}}>Dormant (${m.length})</button>`:n}
        </div>`:n}
      </div>

      <div class="ov-table-wrap">
        <table class="ov-table m3-card-table">
          <thead>
            <tr>
              <th scope="col" aria-sort=${f(`share`)}>${p(`share`,`Persona & Share`)}</th>
              <th scope="col" aria-sort=${f(`change`)}>${p(`change`,`Weekly Trend`)}</th>
              <th scope="col" aria-sort=${f(`taskSuccess`)}>${p(`taskSuccess`,`Task Success`)}</th>
              <th scope="col" aria-sort=${f(`friction`)}>${p(`friction`,`Friction`)}</th>
              <th scope="col" class="right" aria-sort=${f(`conv`)}>${p(`conv`,`Converts`,!0)}</th>
              <th scope="col" class="right"><span class="ov-th-plain">Profile</span></th>
            </tr>
          </thead>
          <tbody>
            ${u.map(t=>{let l=i.gc(t.group),u=E(t),d=Math.round((t.metrics?.task_success_rate??0)*100),f=t.metrics?.friction_per_session??0,p=k(f,c);return r`<tr>
                <td data-label="Persona & Share">
                  <button type="button" class="ov-row-persona" style="--gc:${l}" @click=${()=>this.go(`personas`,t.id)}>
                    ${o(a.avatar(t,34))}
                    <span class="ov-row-text">
                      <span class="ov-row-name">${t.alias}</span>
                      <span class="ov-row-sub">${i.pct(t.share)} · ${i.num(t.visitors)} visits</span>
                    </span>
                  </button>
                </td>
                <td data-label="Weekly Trend">
                  <div class="ov-cell-flex" title=${D(t)}>
                    ${T(t).length?A(T(t),l):n}
                    <span class="ov-num ${u!=null&&u>0?`tone-pos`:u!=null&&u<0?`tone-neg`:``}">${O(u)}</span>
                  </div>
                </td>
                <td data-label="Task Success">
                  <div class="ov-cell-flex">
                    <div class="ov-bullet" aria-hidden="true">
                      <span class="ov-bullet-fill" style="width:${d}%;background:${l}"></span>
                      <span class="ov-bullet-avg" style="left:${s}%" title=${`Site average ${s}%`}></span>
                    </div>
                    <span class="ov-num">${i.pct(t.metrics?.task_success_rate)}</span>
                  </div>
                </td>
                <td data-label="Friction">
                  <div class="ov-cell-flex">
                    <span class="ov-dots" aria-hidden="true">
                      ${[1,2,3,4,5].map(e=>r`<i class=${e<=p?p>=4?`hot`:`warm`:``}></i>`)}
                    </span>
                    <span class="ov-num ${p>=4?`tone-neg`:``}">${f.toFixed(2)}</span>
                  </div>
                </td>
                <td class="right" data-label="Converts">
                  <div class="ov-cell-flex right">
                    <span class="ov-num strong">${i.pct(t.metrics?.conversion_rate,1)}</span>
                    ${j(t.metrics?.conversion_rate||0,l)}
                  </div>
                </td>
                <td class="right" data-label="Profile">
                  <button type="button" class="ov-focus-btn" @click=${()=>this.go(`personas`,t.id)} aria-label=${`Open ${t.alias}'s profile`}>Open</button>
                  <button type="button" class="ov-focus-btn" @click=${()=>y(t,v(e))} aria-label=${`Share ${t.alias}'s brief`}>Share</button>
                </td>
              </tr>`})}
            ${h.map(e=>{let t=(e.history||[]).map(e=>e.share).filter(e=>e!=null),n=e.metrics?.task_success_rate,s=e.metrics?.friction_per_session,c=e.metrics?.conversion_rate;return r`<tr class="ov-row-dormant">
                <td>
                  <button type="button" class="ov-row-persona" @click=${()=>this.go(`personas`,e.id)}>
                    ${o(a.avatar(e,34,{dormant:!0}))}
                    <span class="ov-row-text">
                      <span class="ov-row-name">${e.alias} <span class="m3-dormant-badge status-${e.status}">${e.status_label}</span></span>
                      <span class="ov-row-sub">${e.last_share==null?e.title:`${i.pct(e.last_share)} last`}</span>
                    </span>
                  </button>
                </td>
                <td>
                  <div class="ov-cell-flex">
                    ${t.length>=2?A(t,`var(--md-sys-color-on-surface-variant)`):r`<span class="ov-num">–</span>`}
                  </div>
                </td>
                <td><span class="ov-num">${n==null?`–`:i.pct(n)}</span></td>
                <td><span class="ov-num">${s==null?`–`:s.toFixed(2)}</span></td>
                <td class="right"><span class="ov-num">${c==null?`–`:i.pct(c,1)}</span></td>
                <td class="right">
                  <button type="button" class="ov-focus-btn" @click=${()=>this.go(`personas`,e.id)} aria-label=${`Inspect ${e.alias}`}>Inspect</button>
                </td>
              </tr>`})}
          </tbody>
        </table>
      </div>
    </section>`}journeyRibbonCard(e){let t=d(),i=window.uxa,a=e.filter(e=>e.journey_map?.stages?.length).slice(0,4);return a.length?r`<section class="m3-card ov-journey-ribbon" aria-labelledby="ov-jr-h">
      <div class="ov-card-top">
        <div>
          <h2 id="ov-jr-h" class="ov-card-title">Where Top Personas Feel Friction Across the Journey</h2>
          <p class="m3-supporting">Stage reach and observed emotional signal for your largest audiences</p>
        </div>
      </div>
      <div class="ov-jr-list">
        ${a.map(e=>r`<div class="ov-jr-row">
          <button type="button" class="ov-jr-who" style="--gc:${t.gc(e.group)}" @click=${()=>this.go(`journeys`,e.id)}>
            ${o(i.avatar(e,28))}<span>${e.alias}</span>
          </button>
          <div class="ov-jr-stages">
            ${e.journey_map.stages.slice(0,5).map(e=>r`<div class="ov-jr-stage">
              <div class="ov-jr-stage-top">
                <span>${t.cap(e.stage)}</span>
                <span class="ov-feel-dot ${e.feeling||`neutral`}" role="img" title=${t.cap(e.feeling||`neutral`)} aria-label=${t.cap(e.feeling||`neutral`)}></span>
              </div>
              <strong>${t.pct(e.share)}</strong>
            </div>`)}
          </div>
        </div>`)}
      </div>
    </section>`:n}render(){let t=e()?.data?.()||this.data;if(!t)return n;let i=t.personas||[],u=i.length>=2;return r`
      ${a(`Overview`,l(t),c(this,`overview`,`Print the report or save it as PDF`),s(this,`overview`))}
      ${t.has_demo===!1&&!t.metrics?.visitors&&!t.personas?.length?r`<section class="m3-card m3-banner">${m(`database`)}
        <p><strong>No visits for this site yet.</strong> ${e()?.can(`admin`)?`Upload an export from Google Analytics or Mouseflow, or set up a live source. Every page fills in once there is data.`:`An admin needs to connect a data source first. Every page fills in once there is data.`}</p>
        ${e()?.can(`admin`)?r`<md-text-button @click=${()=>this.go(`connectors`,`all`)}>Open connectors</md-text-button>`:n}</section>`:n}
      ${C(t,e=>this.go(e))}
      <uxa-briefing-card .site=${t.site?.name||``}></uxa-briefing-card>

      ${u?r`
        ${this.scorecardCard(t,i)}
        ${this.journeyRibbonCard(i)}
      `:n}

      <div class="m3-feed single">
        <div class="m3-feed-main">${w(t.insights)}</div>
      </div>

      <h2 class="m3-section-title">Who they are</h2>
      ${o(d().whoCards(t,null))}`}};customElements.define(`uxa-overview`,M);export{M as UxaOverview,w as insightCards,C as periodStats};