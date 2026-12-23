import{U as e,W as t,Y as n,Z as r,c as i,d as a,f as o,i as s,l as c,n as l,o as u,q as d,r as f,s as p,t as m,u as h}from"../shell.js";import"./outlined-button-BwwJKQM8.js";import{n as g,t as _}from"./api-CQKtp3If.js";import{n as v,t as y}from"./persona-share-dialog-Y4XGC_P_.js";var b={overview:`Overview`,trends:`Trends`,releases:`Release impact`,pages:`Pages`,marketing:`Channels`,personas:`Personas`,journeys:`Journeys`,jobs:`Jobs`,backlog:`Backlog`,pains:`Pains`,needs:`Search gaps`},x={positive:`trending-up`,negative:`trending-down`,neutral:`minus`},S=class extends e{constructor(...e){super(...e),this.site=``,this.st=null,this.busy=!1,this.error=``,this.loaded=``}static{this.properties={site:{},st:{state:!0},busy:{state:!0},error:{state:!0}}}createRenderRoot(){return this}updated(){this.loaded!==this.site&&(this.loaded=this.site,this.load())}async load(){this.error=``;try{this.st=await _(`/api/briefing`)}catch{this.st=null}}async write(){this.busy=!0,this.error=``;try{let e=await g(`POST`,`/api/briefing`);this.st={...this.st||{},latest:e},window.uxaUI?.snackbar(`Briefing written`)}catch(e){this.error=e instanceof Error?e.message:String(e)}finally{this.busy=!1}}link(e){return d`<a class="m3-link" href=${`/${e}`} @click=${l(e)}>${b[e]||e}</a>`}render(){let e=this.st;if(!e)return t;let n=e.latest,i=u(),a=!!r()?.can(`editor`),o=!!r()?.can(`admin`),s=a&&e.ai_on?d`<md-text-button @click=${this.write} ?disabled=${this.busy}>
        <span slot="icon">${p(`sparkles`,``,!1)}</span>${this.busy?`Writing…`:n?`Write again`:`Write this week's briefing`}</md-text-button>`:t,c=f(`sparkles`,`Weekly briefing`,s),l=this.error?d`<p class="m3-note m3-inline-note" role="alert">${p(`triangle-alert`,`sm`)}<span>${this.error}</span></p>`:t;if(!n){let n=e.ai_on?a?`No briefing yet for this site. The daily sync writes one each week, or write it now (about 5 cents with ${e.model_name}).`:`No briefing yet for this site. The daily sync writes one each week.`:o?`Claude can sum up each week here in plain words: what changed, the likely reasons and what to do next. Add a Claude API key in Connectors to switch it on.`:`Claude can sum up each week here in plain words. An admin needs to add a Claude API key first.`;return d`<section class="m3-card uxa-briefing" aria-label="Weekly briefing">${c}
        <p class="m3-body">${n}</p>
        ${!e.ai_on&&o?d`<div class="m3-actions"><md-outlined-button @click=${()=>r()?.navigate(`connectors`,`all`)}>Open connectors</md-outlined-button></div>`:t}
        ${l}</section>`}return d`<section class="m3-card uxa-briefing" aria-label="Weekly briefing">${c}
      ${n.data_to?d`<p class="m3-note m3-inline-note">${p(`history`,`sm`)}<span>No visits in the last 7 days, so this briefing covers the newest week of stored data: ${n.period?.label}.</span></p>`:t}
      <p class="uxa-briefing-headline">${n.headline}</p>
      <p class="m3-body">${n.summary}</p>
      <div class="uxa-briefing-cols">
        <div>
          <h3 class="m3-subhead">What changed</h3>
          <ul class="m3-list">${(n.changes||[]).map(e=>d`<li class="m3-list-item">
            <span class="m3-lead tone-${e.tone}">${p(x[e.tone]||`minus`)}</span>
            <div class="m3-list-text"><div class="m3-list-headline">${e.title}</div>
              <div class="m3-list-supporting">${e.text} ${this.link(e.link)}</div></div></li>`)}</ul>
        </div>
        <div>
          <h3 class="m3-subhead">What to do next</h3>
          <ul class="m3-list">${(n.actions||[]).map(e=>d`<li class="m3-list-item">
            <span class="m3-lead">${p(`arrow-right`)}</span>
            <div class="m3-list-text"><div class="m3-list-headline">${e.title}</div>
              <div class="m3-list-supporting"><span class="uxa-briefing-owner">${e.owner}</span> ${e.why} ${this.link(e.link)}</div></div></li>`)}</ul>
          ${n.watch?d`<p class="m3-note">${p(`eye`,`sm`)} <span><strong>Next week:</strong> ${n.watch}</span></p>`:t}
        </div>
      </div>
      <p class="m3-hint uxa-briefing-foot">${p(`sparkles`,`sm`)}
        <span>Written by ${n.model_name} on ${i.fmtDateTime(n.generated_at)} from this site's aggregated numbers for ${n.period?.label}${n.previous_period?` against ${n.previous_period}`:``}.
        Reasons are likely causes, not facts: check them on the linked pages.${o&&n.cost_usd!=null?` Cost: $${Number(n.cost_usd).toFixed(3)}.`:``}</span></p>
      ${l}
    </section>`}};customElements.define(`uxa-briefing-card`,S);function C(e,n){let r=e.trends.periods,i=u();if(!r||!r.current)return t;let a=r.current,s=r.previous,c=(e,t,n)=>e==null||t==null?i.delta(null):i.delta(e-t,n,{points:!0});return o([{icon:`users`,label:`Visitors`,value:i.num(a.visitors),delta:i.delta(r.change.visitors,!0)},{icon:`target`,label:`Key conversion rate`,value:i.pct(a.conversion_rate,1),delta:c(a.conversion_rate,s.conversion_rate,!0),open:n&&(()=>n(`conversions`)),hint:`See which goals it counts and how it is defined`},{icon:`circle-check`,label:`Task success rate`,value:i.pct(a.task_success_rate),delta:c(a.task_success_rate,s.task_success_rate,!0)},{icon:`triangle-alert`,label:`Friction signals per visit`,value:(a.friction_per_session??0).toFixed(2),delta:i.delta(r.change.friction_per_session,!1)},{icon:`layers`,label:`Pages per visit`,value:(a.pages_per_session??0).toFixed(1),delta:i.delta(r.change.pages_per_session,null)}])}function w(e){let n=u();return e.groups.map(r=>{let i=e.items.filter(e=>e.group===r.id);return i.length?d`<section class="m3-card">${f(r.icon,r.label)}
      <ul class="m3-list">${i.map(e=>d`<li class="m3-list-item">
        <span class="m3-lead tone-${e.tone}">${p(n.TONE_ICON[e.tone])}</span>
        <div class="m3-list-text"><div class="m3-list-headline">${e.title}</div>
          <div class="m3-list-supporting">${e.text} ${e.basis===`measured`?t:h(n.ev({basis:e.basis,confidence:e.confidence,why:``},{compact:!0}))}</div></div>
      </li>`)}</ul></section>`:t})}function T(e){let t=(e.trend?.week_trend?.points||[]).filter(e=>e!=null);return t.length>=2?t:[]}function E(e){let t=e.trend?.week_trend?.change;return t!=null&&Number.isFinite(t)?t:null}function D(e){let t=e.trend?.week_trend;if(!t?.from||!t?.to)return`Not enough complete weeks to show a trend`;let n=e=>new Date(e+`T00:00:00Z`).toLocaleDateString(`en`,{month:`short`,day:`numeric`,timeZone:`UTC`});return`Active visitors in the week of ${n(t.to)} against the week of ${n(t.from)} (complete weeks only)`}function O(e){if(e==null||!Number.isFinite(e))return`–`;let t=Math.round(e*100);return`${t>0?`+`:``}${t}%`}function k(e,t){return!Number.isFinite(e)||e<=0?0:Math.max(1,Math.min(5,Math.round(e/Math.max(2,t)*5)))}function A(e,t,r=68,i=22){let a=Math.min(...e)*.9,o=Math.max(...e)*1.06-a||1,s=e.map((t,n)=>[e.length===1?r/2:n/(e.length-1)*(r-8)+4,i-4-(t-a)/o*(i-8)]),c=s.map(([e,t])=>`${e.toFixed(1)},${t.toFixed(1)}`).join(` `),l=s[s.length-1];return n`<svg class="ov-spark" width=${r} height=${i} viewBox=${`0 0 ${r} ${i}`} aria-hidden="true">
    <polyline fill="none" stroke=${t} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" points=${c}></polyline>
    <circle cx=${l[0].toFixed(1)} cy=${l[1].toFixed(1)} r="2.8" fill=${t}></circle>
  </svg>`}function j(e,t){let r=2*Math.PI*10,i=r*(1-Math.max(0,Math.min(1,(e||0)/.25)));return n`<svg class="ov-ring" width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
    <circle cx="13" cy="13" r=${10} fill="none" stroke="var(--md-sys-color-outline-variant)" stroke-width="3"></circle>
    <circle cx="13" cy="13" r=${10} fill="none" stroke=${t} stroke-width="3"
      stroke-dasharray=${r.toFixed(1)} stroke-dashoffset=${i.toFixed(1)}
      transform="rotate(-90 13 13)" stroke-linecap="round"></circle>
  </svg>`}var M=`~dormant`,N=class extends m{constructor(...e){super(...e),this.sortKey=`share`,this.sortDir=-1,this.groupFilter=`all`}static{this.properties={...m.properties,sortKey:{state:!0},sortDir:{state:!0},groupFilter:{state:!0}}}setSort(e){this.sortKey===e?this.sortDir=this.sortDir===-1?1:-1:(this.sortKey=e,this.sortDir=-1)}scorecardCard(e,n){let r=u(),i=window.uxa,a=Math.round((e.metrics?.task_success_rate??.7)*100),o=Math.max(1.5,...n.map(e=>e.metrics?.friction_per_session||0)),s=(e,t)=>t===`share`?e.share||0:t===`change`?E(e)??-999:t===`taskSuccess`?e.metrics?.task_success_rate??-1:t===`friction`?e.metrics?.friction_per_session??0:e.metrics?.conversion_rate??0,c=n.filter(e=>this.groupFilter===`all`||e.group?.id===this.groupFilter).sort((e,t)=>(s(e,this.sortKey)-s(t,this.sortKey))*this.sortDir),l=e=>this.sortKey===e?this.sortDir===-1?`descending`:`ascending`:`none`,f=(e,t,n=!1)=>{let r=this.sortKey===e,i=r?this.sortDir===-1?` ↓`:` ↑`:``;return d`<button type="button" class="ov-sort-btn ${r?`on`:``} ${n?`right`:``}"
        @click=${()=>this.setSort(e)}>${t}${i}</button>`},p=e.dormant_personas||[],m=this.groupFilter===M?p:[];return d`<section class="m3-card ov-scorecard" aria-labelledby="ov-score-h">
      <div class="ov-card-top">
        <div>
          <h2 id="ov-score-h" class="ov-card-title">Persona Health Scorecard</h2>
          <p class="m3-supporting">Weekly sparklines over the last 6 complete weeks, task-success bullet bars (tick = ${a}% avg), friction severity dots, and conversion rings</p>
        </div>
        ${e.groups?.length>1||p.length?d`<uxa-select-chip class="ov-group-filter" label="Group" icon="users" .value=${this.groupFilter}
          .options=${[...(e.groups||[]).map(e=>({value:e.id,label:e.label,count:e.personas.length})),...p.length?[{value:M,label:`Dormant`,count:p.length}]:[]]}
          @change=${e=>{this.groupFilter=e.detail}}></uxa-select-chip>`:t}
      </div>

      <div class="ov-table-wrap">
        <table class="ov-table m3-card-table">
          <thead>
            <tr>
              <th scope="col" aria-sort=${l(`share`)}>${f(`share`,`Persona & Share`)}</th>
              <th scope="col" aria-sort=${l(`change`)}>${f(`change`,`Weekly Trend`)}</th>
              <th scope="col" aria-sort=${l(`taskSuccess`)}>${f(`taskSuccess`,`Task Success`)}</th>
              <th scope="col" aria-sort=${l(`friction`)}>${f(`friction`,`Friction`)}</th>
              <th scope="col" class="right" aria-sort=${l(`conv`)}>${f(`conv`,`Converts`,!0)}</th>
              <th scope="col" class="right"><span class="ov-th-plain">Profile</span></th>
            </tr>
          </thead>
          <tbody>
            ${c.map(n=>{let s=r.gc(n.group),c=E(n),l=Math.round((n.metrics?.task_success_rate??0)*100),u=n.metrics?.friction_per_session??0,f=k(u,o);return d`<tr>
                <td data-label="Persona & Share">
                  <button type="button" class="ov-row-persona" style="--gc:${s}" @click=${()=>this.go(`personas`,n.id)}>
                    ${h(i.avatar(n,34))}
                    <span class="ov-row-text">
                      <span class="ov-row-name">${n.alias}</span>
                      <span class="ov-row-sub">${r.pct(n.share)} · ${r.num(n.visitors)} visits</span>
                    </span>
                  </button>
                </td>
                <td data-label="Weekly Trend">
                  <div class="ov-cell-flex" title=${D(n)}>
                    ${T(n).length?A(T(n),s):t}
                    <span class="ov-num ${c!=null&&c>0?`tone-pos`:c!=null&&c<0?`tone-neg`:``}">${O(c)}</span>
                  </div>
                </td>
                <td data-label="Task Success">
                  <div class="ov-cell-flex">
                    <div class="ov-bullet" aria-hidden="true">
                      <span class="ov-bullet-fill" style="width:${l}%;background:${s}"></span>
                      <span class="ov-bullet-avg" style="left:${a}%" title=${`Site average ${a}%`}></span>
                    </div>
                    <span class="ov-num">${r.pct(n.metrics?.task_success_rate)}</span>
                  </div>
                </td>
                <td data-label="Friction">
                  <div class="ov-cell-flex">
                    <span class="ov-dots" aria-hidden="true">
                      ${[1,2,3,4,5].map(e=>d`<i class=${e<=f?f>=4?`hot`:`warm`:``}></i>`)}
                    </span>
                    <span class="ov-num ${f>=4?`tone-neg`:``}">${u.toFixed(2)}</span>
                  </div>
                </td>
                <td class="right" data-label="Converts">
                  <div class="ov-cell-flex right">
                    <span class="ov-num strong">${r.pct(n.metrics?.conversion_rate,1)}</span>
                    ${j(n.metrics?.conversion_rate||0,s)}
                  </div>
                </td>
                <td class="right" data-label="Profile">
                  <button type="button" class="ov-focus-btn" @click=${()=>this.go(`personas`,n.id)} aria-label=${`Open ${n.alias}'s profile`}>Open</button>
                  <button type="button" class="ov-focus-btn" @click=${()=>y(n,v(e))} aria-label=${`Share ${n.alias}'s brief`}>Share</button>
                </td>
              </tr>`})}
            ${m.map(e=>{let t=(e.history||[]).map(e=>e.share).filter(e=>e!=null),n=e.metrics?.task_success_rate,a=e.metrics?.friction_per_session,o=e.metrics?.conversion_rate;return d`<tr class="ov-row-dormant">
                <td>
                  <button type="button" class="ov-row-persona" @click=${()=>this.go(`personas`,e.id)}>
                    ${h(i.avatar(e,34,{dormant:!0}))}
                    <span class="ov-row-text">
                      <span class="ov-row-name">${e.alias} <span class="m3-dormant-badge status-${e.status}">${e.status_label}</span></span>
                      <span class="ov-row-sub">${e.last_share==null?e.title:`${r.pct(e.last_share)} last`}</span>
                    </span>
                  </button>
                </td>
                <td>
                  <div class="ov-cell-flex">
                    ${t.length>=2?A(t,`var(--md-sys-color-on-surface-variant)`):d`<span class="ov-num">–</span>`}
                  </div>
                </td>
                <td><span class="ov-num">${n==null?`–`:r.pct(n)}</span></td>
                <td><span class="ov-num">${a==null?`–`:a.toFixed(2)}</span></td>
                <td class="right"><span class="ov-num">${o==null?`–`:r.pct(o,1)}</span></td>
                <td class="right">
                  <button type="button" class="ov-focus-btn" @click=${()=>this.go(`personas`,e.id)} aria-label=${`Inspect ${e.alias}`}>Inspect</button>
                </td>
              </tr>`})}
          </tbody>
        </table>
      </div>
    </section>`}journeyRibbonCard(e){let n=u(),r=window.uxa,i=e.filter(e=>e.journey_map?.stages?.length).slice(0,4);return i.length?d`<section class="m3-card ov-journey-ribbon" aria-labelledby="ov-jr-h">
      <div class="ov-card-top">
        <div>
          <h2 id="ov-jr-h" class="ov-card-title">Where Top Personas Feel Friction Across the Journey</h2>
          <p class="m3-supporting">Stage reach and observed emotional signal for your largest audiences</p>
        </div>
      </div>
      <div class="ov-jr-list">
        ${i.map(e=>d`<div class="ov-jr-row">
          <button type="button" class="ov-jr-who" style="--gc:${n.gc(e.group)}" @click=${()=>this.go(`journeys`,e.id)}>
            ${h(r.avatar(e,28))}<span>${e.alias}</span>
          </button>
          <div class="ov-jr-stages">
            ${e.journey_map.stages.slice(0,5).map(e=>d`<div class="ov-jr-stage">
              <div class="ov-jr-stage-top">
                <span>${n.cap(e.stage)}</span>
                <span class="ov-feel-dot ${e.feeling||`neutral`}" role="img" title=${n.cap(e.feeling||`neutral`)} aria-label=${n.cap(e.feeling||`neutral`)}></span>
              </div>
              <strong>${n.pct(e.share)}</strong>
            </div>`)}
          </div>
        </div>`)}
      </div>
    </section>`:t}render(){let e=r()?.data?.()||this.data;if(!e)return t;let n=e.personas||[],o=n.length>=2;return d`
      ${i(`Overview`,c(e),s(this,`overview`,`Print the report or save it as PDF`),a(this,`overview`))}
      ${e.has_demo===!1&&!e.metrics?.visitors&&!e.personas?.length?d`<section class="m3-card m3-banner">${p(`database`)}
        <p><strong>No visits for this site yet.</strong> ${r()?.can(`admin`)?`Upload an export from Google Analytics or Mouseflow, or set up a live source. Every page fills in once there is data.`:`An admin needs to connect a data source first. Every page fills in once there is data.`}</p>
        ${r()?.can(`admin`)?d`<md-text-button @click=${()=>this.go(`connectors`,`all`)}>Open connectors</md-text-button>`:t}</section>`:t}
      ${C(e,e=>this.go(e))}
      <uxa-briefing-card .site=${e.site?.name||``}></uxa-briefing-card>

      ${o?d`
        ${this.scorecardCard(e,n)}
        ${this.journeyRibbonCard(n)}
      `:t}

      <div class="m3-feed single">
        <div class="m3-feed-main">${w(e.insights)}</div>
      </div>

      <h2 class="m3-section-title">Who they are</h2>
      ${h(u().whoCards(e,null))}`}};customElements.define(`uxa-overview`,N);export{N as UxaOverview,w as insightCards,C as periodStats};