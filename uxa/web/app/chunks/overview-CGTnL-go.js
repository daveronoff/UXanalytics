import{A as e,C as t,D as n,E as r,O as i,S as a,T as o,b as s,ct as c,ft as l,gt as u,j as d,k as f,lt as p,mt as m,v as h,x as g,y as _}from"../shell.js";import"./outlined-button-B4JoFRqE.js";import{n as v,t as y}from"./persona-share-dialog-CmNSKCHh.js";var b={overview:`Overview`,trends:`Trends`,releases:`Release impact`,pages:`Pages`,marketing:`Channels`,personas:`Personas`,journeys:`Journeys`,jobs:`Jobs`,backlog:`Backlog`,pains:`Pains`,needs:`Search gaps`},x={positive:`trending-up`,negative:`trending-down`,neutral:`minus`},S=class extends c{constructor(...e){super(...e),this.site=``,this.st=null,this.busy=!1,this.error=``,this.loaded=``}static{this.properties={site:{},st:{state:!0},busy:{state:!0},error:{state:!0}}}createRenderRoot(){return this}updated(){this.loaded!==this.site&&(this.loaded=this.site,this.load())}async load(){this.error=``;try{this.st=await h(`/api/briefing`)}catch{this.st=null}}async write(){this.busy=!0,this.error=``;try{let e=await _(`POST`,`/api/briefing`);this.st={...this.st||{},latest:e},window.uxaUI?.snackbar(`Briefing written`)}catch(e){this.error=e instanceof Error?e.message:String(e)}finally{this.busy=!1}}link(e){return l`<a class="m3-link" href=${`/${e}`} @click=${g(e)}>${b[e]||e}</a>`}render(){let e=this.st;if(!e)return p;let t=e.latest,n=o(),i=!!u()?.can(`editor`),s=!!u()?.can(`admin`),c=i&&e.ai_on?l`<md-text-button @click=${this.write} ?disabled=${this.busy}>
        <span slot="icon">${r(`sparkles`,``,!1)}</span>${this.busy?`Writing…`:t?`Write again`:`Write this week's briefing`}</md-text-button>`:p,d=a(`sparkles`,`Weekly briefing`,c),f=this.error?l`<p class="m3-note m3-inline-note" role="alert">${r(`triangle-alert`,`sm`)}<span>${this.error}</span></p>`:p;if(!t){let t=e.ai_on?i?`No briefing yet for this site. The daily sync writes one each week, or write it now (about 5 cents with ${e.model_name}).`:`No briefing yet for this site. The daily sync writes one each week.`:s?`Claude can sum up each week here in plain words: what changed, the likely reasons and what to do next. Add a Claude API key in Connectors to switch it on.`:`Claude can sum up each week here in plain words. An admin needs to add a Claude API key first.`;return l`<section class="m3-card uxa-briefing" aria-label="Weekly briefing">${d}
        <p class="m3-body">${t}</p>
        ${!e.ai_on&&s?l`<div class="m3-actions"><md-outlined-button @click=${()=>u()?.navigate(`connectors`,`all`)}>Open connectors</md-outlined-button></div>`:p}
        ${f}</section>`}return l`<section class="m3-card uxa-briefing" aria-label="Weekly briefing">${d}
      ${t.data_to?l`<p class="m3-note m3-inline-note">${r(`history`,`sm`)}<span>No visits in the last 7 days, so this briefing covers the newest week of stored data: ${t.period?.label}.</span></p>`:p}
      <p class="uxa-briefing-headline">${t.headline}</p>
      <p class="m3-body">${t.summary}</p>
      <div class="uxa-briefing-cols">
        <div>
          <h3 class="m3-subhead">What changed</h3>
          <ul class="m3-list">${(t.changes||[]).map(e=>l`<li class="m3-list-item">
            <span class="m3-lead tone-${e.tone}">${r(x[e.tone]||`minus`)}</span>
            <div class="m3-list-text"><div class="m3-list-headline">${e.title}</div>
              <div class="m3-list-supporting">${e.text} ${this.link(e.link)}</div></div></li>`)}</ul>
        </div>
        <div>
          <h3 class="m3-subhead">What to do next</h3>
          <ul class="m3-list">${(t.actions||[]).map(e=>l`<li class="m3-list-item">
            <span class="m3-lead">${r(`arrow-right`)}</span>
            <div class="m3-list-text"><div class="m3-list-headline">${e.title}</div>
              <div class="m3-list-supporting"><span class="uxa-briefing-owner">${e.owner}</span> ${e.why} ${this.link(e.link)}</div></div></li>`)}</ul>
          ${t.watch?l`<p class="m3-note">${r(`eye`,`sm`)} <span><strong>Next week:</strong> ${t.watch}</span></p>`:p}
        </div>
      </div>
      <p class="m3-hint uxa-briefing-foot">${r(`sparkles`,`sm`)}
        <span>Written by ${t.model_name} on ${n.fmtDateTime(t.generated_at)} from this site's aggregated numbers for ${t.period?.label}${t.previous_period?` against ${t.previous_period}`:``}.
        Reasons are likely causes, not facts: check them on the linked pages.${s&&t.cost_usd!=null?` Cost: $${Number(t.cost_usd).toFixed(3)}.`:``}</span></p>
      ${f}
    </section>`}};customElements.define(`uxa-briefing-card`,S);function C(e,t){let n=e.trends.periods,r=o();if(!n||!n.current)return p;let i=n.current,a=n.previous,s=(e,t,n)=>e==null||t==null?r.delta(null):r.delta(e-t,n,{points:!0});return d([{icon:`users`,label:`Visitors`,value:r.num(i.visitors),delta:r.delta(n.change.visitors,!0)},{icon:`target`,label:`Key conversion rate`,value:r.pct(i.conversion_rate,1),delta:s(i.conversion_rate,a.conversion_rate,!0),open:t&&(()=>t(`conversions`)),hint:`See which goals it counts and how it is defined`},{icon:`circle-check`,label:`Task success rate`,value:r.pct(i.task_success_rate),delta:s(i.task_success_rate,a.task_success_rate,!0)},{icon:`triangle-alert`,label:`Friction signals per visit`,value:(i.friction_per_session??0).toFixed(2),delta:r.delta(n.change.friction_per_session,!1)},{icon:`layers`,label:`Pages per visit`,value:(i.pages_per_session??0).toFixed(1),delta:r.delta(n.change.pages_per_session,null)}])}function w(e){let t=o();return e.groups.map(n=>{let i=e.items.filter(e=>e.group===n.id);return i.length?l`<section class="m3-card">${a(n.icon,n.label)}
      <ul class="m3-list">${i.map(e=>l`<li class="m3-list-item">
        <span class="m3-lead tone-${e.tone}">${r(t.TONE_ICON[e.tone])}</span>
        <div class="m3-list-text"><div class="m3-list-headline">${e.title}</div>
          <div class="m3-list-supporting">${e.text} ${e.basis===`measured`?p:f(t.ev({basis:e.basis,confidence:e.confidence,why:``},{compact:!0}))}</div></div>
      </li>`)}</ul></section>`:p})}function T(e){let t=(e.trend?.week_trend?.points||[]).filter(e=>e!=null);return t.length>=2?t:[]}function E(e){let t=e.trend?.week_trend?.change;return t!=null&&Number.isFinite(t)?t:null}function D(e){let t=e.trend?.week_trend;if(!t?.from||!t?.to)return`Not enough complete weeks to show a trend`;let n=e=>new Date(e+`T00:00:00Z`).toLocaleDateString(`en`,{month:`short`,day:`numeric`,timeZone:`UTC`});return`Active visitors in the week of ${n(t.to)} against the week of ${n(t.from)} (complete weeks only)`}function O(e){if(e==null||!Number.isFinite(e))return`–`;let t=Math.round(e*100);return`${t>0?`+`:``}${t}%`}function k(e,t){return!Number.isFinite(e)||e<=0?0:Math.max(1,Math.min(5,Math.round(e/Math.max(2,t)*5)))}function A(e,t,n=68,r=22){let i=Math.min(...e)*.9,a=Math.max(...e)*1.06-i||1,o=e.map((t,o)=>[e.length===1?n/2:o/(e.length-1)*(n-8)+4,r-4-(t-i)/a*(r-8)]),s=o.map(([e,t])=>`${e.toFixed(1)},${t.toFixed(1)}`).join(` `),c=o[o.length-1];return m`<svg class="ov-spark" width=${n} height=${r} viewBox=${`0 0 ${n} ${r}`} aria-hidden="true">
    <polyline fill="none" stroke=${t} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" points=${s}></polyline>
    <circle cx=${c[0].toFixed(1)} cy=${c[1].toFixed(1)} r="2.8" fill=${t}></circle>
  </svg>`}function j(e,t){let n=2*Math.PI*10,r=n*(1-Math.max(0,Math.min(1,(e||0)/.25)));return m`<svg class="ov-ring" width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
    <circle cx="13" cy="13" r=${10} fill="none" stroke="var(--md-sys-color-outline-variant)" stroke-width="3"></circle>
    <circle cx="13" cy="13" r=${10} fill="none" stroke=${t} stroke-width="3"
      stroke-dasharray=${n.toFixed(1)} stroke-dashoffset=${r.toFixed(1)}
      transform="rotate(-90 13 13)" stroke-linecap="round"></circle>
  </svg>`}var M=`~dormant`,N=class extends s{constructor(...e){super(...e),this.sortKey=`share`,this.sortDir=-1,this.groupFilter=`all`}static{this.properties={...s.properties,sortKey:{state:!0},sortDir:{state:!0},groupFilter:{state:!0}}}setSort(e){this.sortKey===e?this.sortDir=this.sortDir===-1?1:-1:(this.sortKey=e,this.sortDir=-1)}scorecardCard(e,t){let n=o(),r=window.uxa,i=Math.round((e.metrics?.task_success_rate??.7)*100),a=Math.max(1.5,...t.map(e=>e.metrics?.friction_per_session||0)),s=(e,t)=>t===`share`?e.share||0:t===`change`?E(e)??-999:t===`taskSuccess`?e.metrics?.task_success_rate??-1:t===`friction`?e.metrics?.friction_per_session??0:e.metrics?.conversion_rate??0,c=t.filter(e=>this.groupFilter===`all`||e.group?.id===this.groupFilter).sort((e,t)=>(s(e,this.sortKey)-s(t,this.sortKey))*this.sortDir),u=e=>this.sortKey===e?this.sortDir===-1?`descending`:`ascending`:`none`,d=(e,t,n=!1)=>{let r=this.sortKey===e,i=r?this.sortDir===-1?` ↓`:` ↑`:``;return l`<button type="button" class="ov-sort-btn ${r?`on`:``} ${n?`right`:``}"
        @click=${()=>this.setSort(e)}>${t}${i}</button>`},m=e.dormant_personas||[],h=this.groupFilter===M?m:[];return l`<section class="m3-card ov-scorecard" aria-labelledby="ov-score-h">
      <div class="ov-card-top">
        <div>
          <h2 id="ov-score-h" class="ov-card-title">Persona Health Scorecard</h2>
          <p class="m3-supporting">Weekly sparklines over the last 6 complete weeks, task-success bullet bars (tick = ${i}% avg), friction severity dots, and conversion rings</p>
        </div>
        ${e.groups?.length>1||m.length?l`<uxa-select-chip class="ov-group-filter" label="Group" icon="users" .value=${this.groupFilter}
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
            ${c.map(t=>{let o=n.gc(t.group),s=E(t),c=Math.round((t.metrics?.task_success_rate??0)*100),u=t.metrics?.friction_per_session??0,d=k(u,a);return l`<tr>
                <td data-label="Persona & Share">
                  <button type="button" class="ov-row-persona" style="--gc:${o}" @click=${()=>this.go(`personas`,t.id)}>
                    ${f(r.avatar(t,34))}
                    <span class="ov-row-text">
                      <span class="ov-row-name">${t.alias}</span>
                      <span class="ov-row-sub">${n.pct(t.share)} · ${n.num(t.visitors)} visits</span>
                    </span>
                  </button>
                </td>
                <td data-label="Weekly Trend">
                  <div class="ov-cell-flex" title=${D(t)}>
                    ${T(t).length?A(T(t),o):p}
                    <span class="ov-num ${s!=null&&s>0?`tone-pos`:s!=null&&s<0?`tone-neg`:``}">${O(s)}</span>
                  </div>
                </td>
                <td data-label="Task Success">
                  <div class="ov-cell-flex">
                    <div class="ov-bullet" aria-hidden="true">
                      <span class="ov-bullet-fill" style="width:${c}%;background:${o}"></span>
                      <span class="ov-bullet-avg" style="left:${i}%" title=${`Site average ${i}%`}></span>
                    </div>
                    <span class="ov-num">${n.pct(t.metrics?.task_success_rate)}</span>
                  </div>
                </td>
                <td data-label="Friction">
                  <div class="ov-cell-flex">
                    <span class="ov-dots" aria-hidden="true">
                      ${[1,2,3,4,5].map(e=>l`<i class=${e<=d?d>=4?`hot`:`warm`:``}></i>`)}
                    </span>
                    <span class="ov-num ${d>=4?`tone-neg`:``}">${u.toFixed(2)}</span>
                  </div>
                </td>
                <td class="right" data-label="Converts">
                  <div class="ov-cell-flex right">
                    <span class="ov-num strong">${n.pct(t.metrics?.conversion_rate,1)}</span>
                    ${j(t.metrics?.conversion_rate||0,o)}
                  </div>
                </td>
                <td class="right" data-label="Profile">
                  <button type="button" class="ov-focus-btn" @click=${()=>this.go(`personas`,t.id)} aria-label=${`Open ${t.alias}'s profile`}>Open</button>
                  <button type="button" class="ov-focus-btn" @click=${()=>y(t,v(e))} aria-label=${`Share ${t.alias}'s brief`}>Share</button>
                </td>
              </tr>`})}
            ${h.map(e=>{let t=(e.history||[]).map(e=>e.share).filter(e=>e!=null),i=e.metrics?.task_success_rate,a=e.metrics?.friction_per_session,o=e.metrics?.conversion_rate;return l`<tr class="ov-row-dormant">
                <td>
                  <button type="button" class="ov-row-persona" @click=${()=>this.go(`personas`,e.id)}>
                    ${f(r.avatar(e,34,{dormant:!0}))}
                    <span class="ov-row-text">
                      <span class="ov-row-name">${e.alias} <span class="m3-dormant-badge status-${e.status}">${e.status_label}</span></span>
                      <span class="ov-row-sub">${e.last_share==null?e.title:`${n.pct(e.last_share)} last`}</span>
                    </span>
                  </button>
                </td>
                <td>
                  <div class="ov-cell-flex">
                    ${t.length>=2?A(t,`var(--md-sys-color-on-surface-variant)`):l`<span class="ov-num">–</span>`}
                  </div>
                </td>
                <td><span class="ov-num">${i==null?`–`:n.pct(i)}</span></td>
                <td><span class="ov-num">${a==null?`–`:a.toFixed(2)}</span></td>
                <td class="right"><span class="ov-num">${o==null?`–`:n.pct(o,1)}</span></td>
                <td class="right">
                  <button type="button" class="ov-focus-btn" @click=${()=>this.go(`personas`,e.id)} aria-label=${`Inspect ${e.alias}`}>Inspect</button>
                </td>
              </tr>`})}
          </tbody>
        </table>
      </div>
    </section>`}journeyRibbonCard(e){let t=o(),n=window.uxa,r=e.filter(e=>e.journey_map?.stages?.length).slice(0,4);return r.length?l`<section class="m3-card ov-journey-ribbon" aria-labelledby="ov-jr-h">
      <div class="ov-card-top">
        <div>
          <h2 id="ov-jr-h" class="ov-card-title">Where Top Personas Feel Friction Across the Journey</h2>
          <p class="m3-supporting">Stage reach and observed emotional signal for your largest audiences</p>
        </div>
      </div>
      <div class="ov-jr-list">
        ${r.map(e=>l`<div class="ov-jr-row">
          <button type="button" class="ov-jr-who" style="--gc:${t.gc(e.group)}" @click=${()=>this.go(`journeys`,e.id)}>
            ${f(n.avatar(e,28))}<span>${e.alias}</span>
          </button>
          <div class="ov-jr-stages">
            ${e.journey_map.stages.slice(0,5).map(e=>l`<div class="ov-jr-stage">
              <div class="ov-jr-stage-top">
                <span>${t.cap(e.stage)}</span>
                <span class="ov-feel-dot ${e.feeling||`neutral`}" role="img" title=${t.cap(e.feeling||`neutral`)} aria-label=${t.cap(e.feeling||`neutral`)}></span>
              </div>
              <strong>${t.pct(e.share)}</strong>
            </div>`)}
          </div>
        </div>`)}
      </div>
    </section>`:p}render(){let a=u()?.data?.()||this.data;if(!a)return p;let s=a.personas||[],c=s.length>=2;return l`
      ${n(`Overview`,i(a),t(this,`overview`,`Print the report or save it as PDF`),e(this,`overview`))}
      ${a.has_demo===!1&&!a.metrics?.visitors&&!a.personas?.length?l`<section class="m3-card m3-banner">${r(`database`)}
        <p><strong>No visits for this site yet.</strong> ${u()?.can(`admin`)?`Upload an export from Google Analytics or Mouseflow, or set up a live source. Every page fills in once there is data.`:`An admin needs to connect a data source first. Every page fills in once there is data.`}</p>
        ${u()?.can(`admin`)?l`<md-text-button @click=${()=>this.go(`connectors`,`all`)}>Open connectors</md-text-button>`:p}</section>`:p}
      ${C(a,e=>this.go(e))}
      <uxa-briefing-card .site=${a.site?.name||``}></uxa-briefing-card>

      ${c?l`
        ${this.scorecardCard(a,s)}
        ${this.journeyRibbonCard(s)}
      `:p}

      <div class="m3-feed single">
        <div class="m3-feed-main">${w(a.insights)}</div>
      </div>

      <h2 class="m3-section-title">Who they are</h2>
      ${f(o().whoCards(a,null))}`}};customElements.define(`uxa-overview`,N);export{N as UxaOverview,w as insightCards,C as periodStats};