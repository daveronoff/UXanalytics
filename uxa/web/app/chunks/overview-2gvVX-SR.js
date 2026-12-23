import{C as e,D as t,E as n,O as r,S as i,T as a,_ as o,at as s,b as c,dt as l,g as u,h as d,lt as f,ot as p,pt as m,v as h,w as g,y as _}from"../shell.js";import"./outlined-button-D3yGoJ2V.js";import{n as v,t as y}from"./persona-share-dialog-CqbK0GcV.js";var b={overview:`Overview`,trends:`Trends`,releases:`Release impact`,pages:`Pages`,marketing:`Channels`,personas:`Personas`,journeys:`Journeys`,jobs:`Jobs`,backlog:`Backlog`,pains:`Pains`,needs:`Search gaps`},x={positive:`trending-up`,negative:`trending-down`,neutral:`minus`},S=class extends s{constructor(...e){super(...e),this.site=``,this.st=null,this.busy=!1,this.error=``,this.loaded=``}static{this.properties={site:{},st:{state:!0},busy:{state:!0},error:{state:!0}}}createRenderRoot(){return this}updated(){this.loaded!==this.site&&(this.loaded=this.site,this.load())}async load(){this.error=``;try{this.st=await d(`/api/briefing`)}catch{this.st=null}}async write(){this.busy=!0,this.error=``;try{let e=await u(`POST`,`/api/briefing`);this.st={...this.st||{},latest:e},window.uxaUI?.snackbar(`Briefing written`)}catch(e){this.error=e instanceof Error?e.message:String(e)}finally{this.busy=!1}}link(e){return f`<a class="m3-link" href=${`/${e}`} @click=${h(e)}>${b[e]||e}</a>`}render(){let t=this.st;if(!t)return p;let n=t.latest,r=i(),a=!!m()?.can(`editor`),o=!!m()?.can(`admin`),s=a&&t.ai_on?f`<md-text-button @click=${this.write} ?disabled=${this.busy}>
        <span slot="icon">${e(`sparkles`,``,!1)}</span>${this.busy?`Writing…`:n?`Write again`:`Write this week's briefing`}</md-text-button>`:p,c=_(`sparkles`,`Weekly briefing`,s),l=this.error?f`<p class="m3-note m3-inline-note" role="alert">${e(`triangle-alert`,`sm`)}<span>${this.error}</span></p>`:p;if(!n){let e=t.ai_on?a?`No briefing yet for this site. The daily sync writes one each week, or write it now (about 5 cents with ${t.model_name}).`:`No briefing yet for this site. The daily sync writes one each week.`:o?`Claude can sum up each week here in plain words: what changed, the likely reasons and what to do next. Add a Claude API key in Connectors to switch it on.`:`Claude can sum up each week here in plain words. An admin needs to add a Claude API key first.`;return f`<section class="m3-card uxa-briefing" aria-label="Weekly briefing">${c}
        <p class="m3-body">${e}</p>
        ${!t.ai_on&&o?f`<div class="m3-actions"><md-outlined-button @click=${()=>m()?.navigate(`connectors`,`all`)}>Open connectors</md-outlined-button></div>`:p}
        ${l}</section>`}return f`<section class="m3-card uxa-briefing" aria-label="Weekly briefing">${c}
      ${n.data_to?f`<p class="m3-note m3-inline-note">${e(`history`,`sm`)}<span>No visits in the last 7 days, so this briefing covers the newest week of stored data: ${n.period?.label}.</span></p>`:p}
      <p class="uxa-briefing-headline">${n.headline}</p>
      <p class="m3-body">${n.summary}</p>
      <div class="uxa-briefing-cols">
        <div>
          <h3 class="m3-subhead">What changed</h3>
          <ul class="m3-list">${(n.changes||[]).map(t=>f`<li class="m3-list-item">
            <span class="m3-lead tone-${t.tone}">${e(x[t.tone]||`minus`)}</span>
            <div class="m3-list-text"><div class="m3-list-headline">${t.title}</div>
              <div class="m3-list-supporting">${t.text} ${this.link(t.link)}</div></div></li>`)}</ul>
        </div>
        <div>
          <h3 class="m3-subhead">What to do next</h3>
          <ul class="m3-list">${(n.actions||[]).map(t=>f`<li class="m3-list-item">
            <span class="m3-lead">${e(`arrow-right`)}</span>
            <div class="m3-list-text"><div class="m3-list-headline">${t.title}</div>
              <div class="m3-list-supporting"><span class="uxa-briefing-owner">${t.owner}</span> ${t.why} ${this.link(t.link)}</div></div></li>`)}</ul>
          ${n.watch?f`<p class="m3-note">${e(`eye`,`sm`)} <span><strong>Next week:</strong> ${n.watch}</span></p>`:p}
        </div>
      </div>
      <p class="m3-hint uxa-briefing-foot">${e(`sparkles`,`sm`)}
        <span>Written by ${n.model_name} on ${r.fmtDateTime(n.generated_at)} from this site's aggregated numbers for ${n.period?.label}${n.previous_period?` against ${n.previous_period}`:``}.
        Reasons are likely causes, not facts: check them on the linked pages.${o&&n.cost_usd!=null?` Cost: $${Number(n.cost_usd).toFixed(3)}.`:``}</span></p>
      ${l}
    </section>`}};customElements.define(`uxa-briefing-card`,S);function C(e,t){let n=e.trends.periods,a=i();if(!n||!n.current)return p;let o=n.current,s=n.previous,c=(e,t,n)=>e==null||t==null?a.delta(null):a.delta(e-t,n,{points:!0});return r([{icon:`users`,label:`Visitors`,value:a.num(o.visitors),delta:a.delta(n.change.visitors,!0)},{icon:`target`,label:`Key conversion rate`,value:a.pct(o.conversion_rate,1),delta:c(o.conversion_rate,s.conversion_rate,!0),open:t&&(()=>t(`conversions`)),hint:`See which goals it counts and how it is defined`},{icon:`circle-check`,label:`Task success rate`,value:a.pct(o.task_success_rate),delta:c(o.task_success_rate,s.task_success_rate,!0)},{icon:`triangle-alert`,label:`Friction signals per visit`,value:(o.friction_per_session??0).toFixed(2),delta:a.delta(n.change.friction_per_session,!1)},{icon:`layers`,label:`Pages per visit`,value:(o.pages_per_session??0).toFixed(1),delta:a.delta(n.change.pages_per_session,null)}])}function w(t){let r=i();return t.groups.map(i=>{let a=t.items.filter(e=>e.group===i.id);return a.length?f`<section class="m3-card">${_(i.icon,i.label)}
      <ul class="m3-list">${a.map(t=>f`<li class="m3-list-item">
        <span class="m3-lead tone-${t.tone}">${e(r.TONE_ICON[t.tone])}</span>
        <div class="m3-list-text"><div class="m3-list-headline">${t.title}</div>
          <div class="m3-list-supporting">${t.text} ${t.basis===`measured`?p:n(r.ev({basis:t.basis,confidence:t.confidence,why:``},{compact:!0}))}</div></div>
      </li>`)}</ul></section>`:p})}function T(e){let t=(e.trend?.week_trend?.points||[]).filter(e=>e!=null);return t.length>=2?t:[]}function E(e){let t=e.trend?.week_trend?.change;return t!=null&&Number.isFinite(t)?t:null}function D(e){let t=e.trend?.week_trend;if(!t?.from||!t?.to)return`Not enough complete weeks to show a trend`;let n=e=>new Date(e+`T00:00:00Z`).toLocaleDateString(`en`,{month:`short`,day:`numeric`,timeZone:`UTC`});return`Active visitors in the week of ${n(t.to)} against the week of ${n(t.from)} (complete weeks only)`}function O(e){if(e==null||!Number.isFinite(e))return`–`;let t=Math.round(e*100);return`${t>0?`+`:``}${t}%`}function k(e,t){return!Number.isFinite(e)||e<=0?0:Math.max(1,Math.min(5,Math.round(e/Math.max(2,t)*5)))}function A(e,t,n=68,r=22){let i=Math.min(...e)*.9,a=Math.max(...e)*1.06-i||1,o=e.map((t,o)=>[e.length===1?n/2:o/(e.length-1)*(n-8)+4,r-4-(t-i)/a*(r-8)]),s=o.map(([e,t])=>`${e.toFixed(1)},${t.toFixed(1)}`).join(` `),c=o[o.length-1];return l`<svg class="ov-spark" width=${n} height=${r} viewBox=${`0 0 ${n} ${r}`} aria-hidden="true">
    <polyline fill="none" stroke=${t} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" points=${s}></polyline>
    <circle cx=${c[0].toFixed(1)} cy=${c[1].toFixed(1)} r="2.8" fill=${t}></circle>
  </svg>`}function j(e,t){let n=2*Math.PI*10,r=n*(1-Math.max(0,Math.min(1,(e||0)/.25)));return l`<svg class="ov-ring" width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
    <circle cx="13" cy="13" r=${10} fill="none" stroke="var(--md-sys-color-outline-variant)" stroke-width="3"></circle>
    <circle cx="13" cy="13" r=${10} fill="none" stroke=${t} stroke-width="3"
      stroke-dasharray=${n.toFixed(1)} stroke-dashoffset=${r.toFixed(1)}
      transform="rotate(-90 13 13)" stroke-linecap="round"></circle>
  </svg>`}var M=`~dormant`,N=class extends o{constructor(...e){super(...e),this.sortKey=`share`,this.sortDir=-1,this.groupFilter=`all`}static{this.properties={...o.properties,sortKey:{state:!0},sortDir:{state:!0},groupFilter:{state:!0}}}setSort(e){this.sortKey===e?this.sortDir=this.sortDir===-1?1:-1:(this.sortKey=e,this.sortDir=-1)}scorecardCard(e,t){let r=i(),a=window.uxa,o=Math.round((e.metrics?.task_success_rate??.7)*100),s=Math.max(1.5,...t.map(e=>e.metrics?.friction_per_session||0)),c=(e,t)=>t===`share`?e.share||0:t===`change`?E(e)??-999:t===`taskSuccess`?e.metrics?.task_success_rate??-1:t===`friction`?e.metrics?.friction_per_session??0:e.metrics?.conversion_rate??0,l=t.filter(e=>this.groupFilter===`all`||e.group?.id===this.groupFilter).sort((e,t)=>(c(e,this.sortKey)-c(t,this.sortKey))*this.sortDir),u=e=>this.sortKey===e?this.sortDir===-1?`descending`:`ascending`:`none`,d=(e,t,n=!1)=>{let r=this.sortKey===e,i=r?this.sortDir===-1?` ↓`:` ↑`:``;return f`<button type="button" class="ov-sort-btn ${r?`on`:``} ${n?`right`:``}"
        @click=${()=>this.setSort(e)}>${t}${i}</button>`},m=e.dormant_personas||[],h=this.groupFilter===M?m:[];return f`<section class="m3-card ov-scorecard" aria-labelledby="ov-score-h">
      <div class="ov-card-top">
        <div>
          <h2 id="ov-score-h" class="ov-card-title">Persona Health Scorecard</h2>
          <p class="m3-supporting">Weekly sparklines over the last 6 complete weeks, task-success bullet bars (tick = ${o}% avg), friction severity dots, and conversion rings</p>
        </div>
        ${e.groups?.length>1||m.length?f`<uxa-select-chip class="ov-group-filter" label="Group" icon="users" .value=${this.groupFilter}
          .options=${[...(e.groups||[]).map(e=>({value:e.id,label:e.label,count:e.personas.length})),...m.length?[{value:M,label:`Dormant`,count:m.length}]:[]]}
          @change=${e=>{this.groupFilter=e.detail}}></uxa-select-chip>`:p}
      </div>

      <div class="ov-table-wrap">
        <table class="ov-table m3-card-table">
          <thead>
            <tr>
              <th scope="col" aria-sort=${u(`share`)}>${d(`share`,`Persona & Share`)}</th>
              <th scope="col" aria-sort=${u(`change`)}>${d(`change`,`Weekly Trend`)}</th>
              <th scope="col" aria-sort=${u(`taskSuccess`)}>${d(`taskSuccess`,`Task Success`)}</th>
              <th scope="col" aria-sort=${u(`friction`)}>${d(`friction`,`Friction`)}</th>
              <th scope="col" class="right" aria-sort=${u(`conv`)}>${d(`conv`,`Converts`,!0)}</th>
              <th scope="col" class="right"><span class="ov-th-plain">Profile</span></th>
            </tr>
          </thead>
          <tbody>
            ${l.map(t=>{let i=r.gc(t.group),c=E(t),l=Math.round((t.metrics?.task_success_rate??0)*100),u=t.metrics?.friction_per_session??0,d=k(u,s);return f`<tr>
                <td data-label="Persona & Share">
                  <button type="button" class="ov-row-persona" style="--gc:${i}" @click=${()=>this.go(`personas`,t.id)}>
                    ${n(a.avatar(t,34))}
                    <span class="ov-row-text">
                      <span class="ov-row-name">${t.alias}</span>
                      <span class="ov-row-sub">${r.pct(t.share)} · ${r.num(t.visitors)} visits</span>
                    </span>
                  </button>
                </td>
                <td data-label="Weekly Trend">
                  <div class="ov-cell-flex" title=${D(t)}>
                    ${T(t).length?A(T(t),i):p}
                    <span class="ov-num ${c!=null&&c>0?`tone-pos`:c!=null&&c<0?`tone-neg`:``}">${O(c)}</span>
                  </div>
                </td>
                <td data-label="Task Success">
                  <div class="ov-cell-flex">
                    <div class="ov-bullet" aria-hidden="true">
                      <span class="ov-bullet-fill" style="width:${l}%;background:${i}"></span>
                      <span class="ov-bullet-avg" style="left:${o}%" title=${`Site average ${o}%`}></span>
                    </div>
                    <span class="ov-num">${r.pct(t.metrics?.task_success_rate)}</span>
                  </div>
                </td>
                <td data-label="Friction">
                  <div class="ov-cell-flex">
                    <span class="ov-dots" aria-hidden="true">
                      ${[1,2,3,4,5].map(e=>f`<i class=${e<=d?d>=4?`hot`:`warm`:``}></i>`)}
                    </span>
                    <span class="ov-num ${d>=4?`tone-neg`:``}">${u.toFixed(2)}</span>
                  </div>
                </td>
                <td class="right" data-label="Converts">
                  <div class="ov-cell-flex right">
                    <span class="ov-num strong">${r.pct(t.metrics?.conversion_rate,1)}</span>
                    ${j(t.metrics?.conversion_rate||0,i)}
                  </div>
                </td>
                <td class="right" data-label="Profile">
                  <button type="button" class="ov-focus-btn" @click=${()=>this.go(`personas`,t.id)} aria-label=${`Open ${t.alias}'s profile`}>Open</button>
                  <button type="button" class="ov-focus-btn" @click=${()=>y(t,v(e))} aria-label=${`Share ${t.alias}'s brief`}>Share</button>
                </td>
              </tr>`})}
            ${h.map(e=>{let t=(e.history||[]).map(e=>e.share).filter(e=>e!=null),i=e.metrics?.task_success_rate,o=e.metrics?.friction_per_session,s=e.metrics?.conversion_rate;return f`<tr class="ov-row-dormant">
                <td>
                  <button type="button" class="ov-row-persona" @click=${()=>this.go(`personas`,e.id)}>
                    ${n(a.avatar(e,34,{dormant:!0}))}
                    <span class="ov-row-text">
                      <span class="ov-row-name">${e.alias} <span class="m3-dormant-badge status-${e.status}">${e.status_label}</span></span>
                      <span class="ov-row-sub">${e.last_share==null?e.title:`${r.pct(e.last_share)} last`}</span>
                    </span>
                  </button>
                </td>
                <td>
                  <div class="ov-cell-flex">
                    ${t.length>=2?A(t,`var(--md-sys-color-on-surface-variant)`):f`<span class="ov-num">–</span>`}
                  </div>
                </td>
                <td><span class="ov-num">${i==null?`–`:r.pct(i)}</span></td>
                <td><span class="ov-num">${o==null?`–`:o.toFixed(2)}</span></td>
                <td class="right"><span class="ov-num">${s==null?`–`:r.pct(s,1)}</span></td>
                <td class="right">
                  <button type="button" class="ov-focus-btn" @click=${()=>this.go(`personas`,e.id)} aria-label=${`Inspect ${e.alias}`}>Inspect</button>
                </td>
              </tr>`})}
          </tbody>
        </table>
      </div>
    </section>`}journeyRibbonCard(e){let t=i(),r=window.uxa,a=e.filter(e=>e.journey_map?.stages?.length).slice(0,4);return a.length?f`<section class="m3-card ov-journey-ribbon" aria-labelledby="ov-jr-h">
      <div class="ov-card-top">
        <div>
          <h2 id="ov-jr-h" class="ov-card-title">Where Top Personas Feel Friction Across the Journey</h2>
          <p class="m3-supporting">Stage reach and observed emotional signal for your largest audiences</p>
        </div>
      </div>
      <div class="ov-jr-list">
        ${a.map(e=>f`<div class="ov-jr-row">
          <button type="button" class="ov-jr-who" style="--gc:${t.gc(e.group)}" @click=${()=>this.go(`journeys`,e.id)}>
            ${n(r.avatar(e,28))}<span>${e.alias}</span>
          </button>
          <div class="ov-jr-stages">
            ${e.journey_map.stages.slice(0,5).map(e=>f`<div class="ov-jr-stage">
              <div class="ov-jr-stage-top">
                <span>${t.cap(e.stage)}</span>
                <span class="ov-feel-dot ${e.feeling||`neutral`}" role="img" title=${t.cap(e.feeling||`neutral`)} aria-label=${t.cap(e.feeling||`neutral`)}></span>
              </div>
              <strong>${t.pct(e.share)}</strong>
            </div>`)}
          </div>
        </div>`)}
      </div>
    </section>`:p}render(){let r=m()?.data?.()||this.data;if(!r)return p;let o=r.personas||[],s=o.length>=2;return f`
      ${g(`Overview`,a(r),c(this,`overview`,`Print the report or save it as PDF`),t(this,`overview`))}
      ${r.has_demo===!1&&!r.metrics?.visitors&&!r.personas?.length?f`<section class="m3-card m3-banner">${e(`database`)}
        <p><strong>No visits for this site yet.</strong> ${m()?.can(`admin`)?`Upload an export from Google Analytics or Mouseflow, or set up a live source. Every page fills in once there is data.`:`An admin needs to connect a data source first. Every page fills in once there is data.`}</p>
        ${m()?.can(`admin`)?f`<md-text-button @click=${()=>this.go(`connectors`,`all`)}>Open connectors</md-text-button>`:p}</section>`:p}
      ${C(r,e=>this.go(e))}
      <uxa-briefing-card .site=${r.site?.name||``}></uxa-briefing-card>

      ${s?f`
        ${this.scorecardCard(r,o)}
        ${this.journeyRibbonCard(o)}
      `:p}

      <div class="m3-feed single">
        <div class="m3-feed-main">${w(r.insights)}</div>
      </div>

      <h2 class="m3-section-title">Who they are</h2>
      ${n(i().whoCards(r,null))}`}};customElements.define(`uxa-overview`,N);export{N as UxaOverview,w as insightCards,C as periodStats};