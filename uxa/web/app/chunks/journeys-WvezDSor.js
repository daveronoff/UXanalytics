import{W as e,Y as t,a as n,c as r,f as i,i as a,l as o,o as s,q as c,r as l,s as u,t as d,u as f}from"../shell.js";import"./filled-tonal-button-1QF-iiYc.js";import{n as p,r as m,t as h}from"./persona-share-dialog-Y4XGC_P_.js";var g={get:(e,t)=>{try{return localStorage.getItem(e)||t}catch{return t}},set:(e,t)=>{try{localStorage.setItem(e,t)}catch{}}},_=g.get(`uxa-emo`,`aggregated`)===`individual`,v=e=>Math.abs(e)<.05?`0.0`:e>0?`+${e.toFixed(1)}`:e.toFixed(1),y={positive:`positive`,neutral:`neutral`,frustrated:`negative`},b=e=>{let t=/^(.*?)\s*\(([^)]+)\)\s*$/.exec(e||``);return t?[t[2],t[1]]:[e,``]},x=e=>{let t=e.split(`/`).filter(Boolean);return t.length>1?`…/${t[t.length-1]}`:e},S=e=>e.struggle_share==null?`${e.friction_rate.toFixed(2)} friction signals per page`:`${Math.round(100*e.struggle_share)}% struggled`;function C(e){let t=e.feeling_settings||{band:1.25,floor:.02};return`A visitor struggled when the friction they hit in this stage weighs at least as much as one rage click (a dead click counts 0.6, a quick exit 0.3). Across the site, ${Math.round(100*(e.struggle_baseline||0))}% of visitors struggle per stage. Frustrated: at least ${Math.round(100*(t.band-1))}% more struggle here than that. Positive: at least ${Math.round(100*(1-1/t.band))}% fewer, or under ${Math.round(100*t.floor)}% overall. Neutral: in between.`}function w(e,t){let n=window.uxa?.data(),r=s(),i=(e,t,n,r,i=!1)=>({id:e,name:t,color:r,ref:i,values:Object.fromEntries((n&&n.stages||[]).map(e=>[e.stage,e]))}),a=t!==`all`&&e._persona;if(a)return[i(`all`,`All visitors`,n.journey_map,`var(--md-sys-color-outline)`,!0),i(a.id,a.alias,e.journey_map,r.gc(a.group))];let o=t!==`all`&&e._group;if(o){if(_&&o.personas?.length>1){let e=o.personas.map(e=>n.personas.find(t=>t.id===e)).filter(Boolean);return[i(`all`,`All visitors`,n.journey_map,`var(--md-sys-color-outline)`,!0),...e.map((e,t)=>i(e.id,e.alias,e.journey_map,`var(--emo-${t%10+1})`))]}return[i(`all`,`All visitors`,n.journey_map,`var(--md-sys-color-outline)`,!0),i(`group:${o.id}`,o.label,e.journey_map,r.gc(o))]}return _?n.personas.map((e,t)=>i(e.id,e.alias,e.journey_map,r.gc(e.group)||`var(--emo-${t%10+1})`)):[i(`all`,`All visitors`,e.journey_map,`var(--series-1)`)]}function T(e){let t=[],n=[];return e.forEach(e=>{e?n.push(e):(n.length&&t.push(n),n=[])}),n.length&&t.push(n),t.filter(e=>e.length>1).map(e=>{let t=`M${e[0][0]},${e[0][1]}`;for(let n=0;n<e.length-1;n++){let r=e[n-1]||e[n],i=e[n],a=e[n+1],o=e[n+2]||a;t+=` C${i[0]+(a[0]-r[0])/6},${i[1]+(a[1]-r[1])/6} ${a[0]-(o[0]-i[0])/6},${a[1]-(o[1]-i[1])/6} ${a[0]},${a[1]}`}return t}).join(` `)}function E(n,r,i,a){let o=w(n,r),l=i.length,d=100*l,f=e=>14+(2-Math.max(-2,Math.min(2,e)))/4*96,p=e=>i.map((t,n)=>{let r=e.values[t.stage];return r&&r.emotion!=null?[100*n+50,f(r.emotion)]:null}),m=p(o[o.length-1]).filter(Boolean),h=m.length>1?`${T(m)} L${m[m.length-1][0]},62 L${m[0][0]},62 Z`:``,b=s();return c`<div class="jm-emo"><div class="jm-emo-area">
    <svg class="jm-emo-plot" viewBox="0 0 ${d} ${124}" preserveAspectRatio="none" aria-hidden="true">
      <defs><clipPath id="jm-up"><rect x="0" y="0" width=${d} height=${62}/></clipPath><clipPath id="jm-down"><rect x="0" y=${62} width=${d} height=${62}/></clipPath></defs>
      ${[14,38,86,110].map(e=>t`<line class="grid" x1="0" x2=${d} y1=${e} y2=${e}/>`)}
      <line class="zero" x1="0" x2=${d} y1=${62} y2=${62}/>
      ${o.length<=2&&h?t`<path class="area up" d=${h} clip-path="url(#jm-up)"/><path class="area down" d=${h} clip-path="url(#jm-down)"/>`:e}
      ${o.map((e,n)=>t`<path class="line pat-${n%3} ${e.ref?`ref`:``} ${o.length>2?`thin`:``}" d=${T(p(e))} stroke=${e.color} vector-effect="non-scaling-stroke"/>`)}
    </svg>
    ${o.flatMap(t=>i.map((n,r)=>{let i=t.values[n.stage];if(!i||i.emotion==null)return e;let a=`${t.name}, ${n.stage}: mood ${v(i.emotion)} (${i.feeling}), ${S(i)}, ${b.num(i.visitors)} visitors`,s=o.length<=2&&!t.ref;return c`<span class="jm-dot ${s?`big tone-${y[i.feeling]||`neutral`}`:``} ${t.ref?`ref`:``}" tabindex="0" role="img" aria-label=${a} data-tip=${a}
        style="left:${100*(r+.5)/l}%;top:${100*f(i.emotion)/124}%;--c:${t.color}">${s?u(b.FEEL_ICON[i.feeling]||`meh`,`sm`):e}</span>`}))}
    <div class="jm-emo-scale" aria-hidden="true"><span>smooth</span><span>frustrating</span></div></div>
    <div class="jm-emo-legend">
      ${r===`all`||n._group&&n._group.personas?.length>1?c`<div class="m3-seg" role="group" aria-label="Emotion curve">
          <button aria-pressed=${String(!_)} @click=${()=>{_&&(_=!1,g.set(`uxa-emo`,`aggregated`),a())}}>${_?e:u(`check`,`sm`)}${n._group?`Group average`:`All visitors`}</button>
          <button aria-pressed=${String(_)} @click=${()=>{_||(_=!0,g.set(`uxa-emo`,`individual`),a())}}>${_?u(`check`,`sm`):e}Compare personas</button></div>`:e}
      ${o.length>1?o.map((e,t)=>e.id!==`all`&&e.id!==r?c`<button class="jm-key pat-${t%3}" data-scope=${e.id} style="--c:${e.color}" data-tip=${`Focus on ${e.name}`}><i></i>${e.name}</button>`:c`<span class="jm-key pat-${t%3} ${e.ref?`ref`:``}" style="--c:${e.color}"><i></i>${e.name}</span>`):e}
    </div>
  </div>`}function D(t,n,r){let i=s(),a=t.journey_map,o=a.stages||[];if(!o.length)return c`<p class="m3-supporting">Not enough data for a journey map.</p>`;let l=o[0].claims,d=o.length,p=Math.max(...o.map(e=>e.share),.01),m=(t,n,r,a)=>c`<div class="jm-rowh" role="rowheader"><span class="jm-rowh-t">${u(t,`sm`)}${n}${r?f(i.ev(r,{compact:!0})):e}</span>${a?c`<span class="jm-rowh-s">${a}</span>`:e}</div>`,h=(e,t)=>c`<div class="jm-stage" style="--i:${t}">
    <span class="jm-step">${t+1}</span><span class="jm-stage-icon">${u(i.STAGE_ICON[e.stage]||`flag`)}</span>
    <h3 class="jm-stage-name">${i.cap(e.stage)}</h3></div>`,g=e=>c`<div class="jm-reach" data-tip=${`${i.num(e.visitors)} visitors reach this stage`}>
    <div class="jm-reach-bar"><span style="height:${100*e.share/p}%"></span></div>
    <div class="jm-reach-n"><strong>${i.pct(e.share)}</strong><span>${i.num(e.visitors)} visitors</span></div></div>`,_=t=>c`<div class="jm-feel">
    <span class="jm-feel-chip tone-${y[t.feeling]||`neutral`}" tabindex="0" data-tip=${C(a)}>${u(i.FEEL_ICON[t.feeling]||`meh`,`sm`)}${i.cap(t.feeling)}${t.emotion==null?e:c`<b>${v(t.emotion)}</b>`}</span>
    <span class="jm-sub">${S(t)}${a.struggle_baseline==null?e:c`<br>site average ${i.pct(a.struggle_baseline)}`}${t.median_seconds_per_page?c`<br>${t.median_seconds_per_page} s per page`:e}</span></div>`,w=e=>e.doing.length?c`<ul class="jm-bars">${e.doing.map(e=>c`<li>
      <span class="jm-bar-label">${e.topic}</span><span class="jm-bar-val">${i.pct(e.share)}</span>
      <span class="jm-bar"><span style="width:${100*e.share}%"></span></span></li>`)}</ul>`:c`<span class="jm-sub">–</span>`,T=t=>{if(!t.pain)return c`<span class="jm-sub">No problem clears the threshold</span>`;let[n,r]=b(t.pain.where);return c`<div class="jm-pain" data-tip=${t.pain.statement}>
      <span class="jm-pain-signal">${u(i.SIGNAL_ICON[t.pain.signal]||`triangle-alert`,`sm`)}${i.short(t.pain.signal_label)}</span>
      <span class="jm-pain-where">${i.cap(n)}</span>${r?c`<span class="jm-pain-path" title=${r}>${x(r)}</span>`:e}
      <span class="jm-pain-n">${i.num(t.pain.visitors)} visitors</span></div>`},D=e=>c`<ul class="jm-next">${e.next.map(e=>{let t=e.to===`converted`?`conv`:e.to===`left the site`?`left`:``,n=t===`conv`?`circle-check`:t===`left`?`log-out`:i.STAGE_ICON[e.to]||`arrow-right`;return c`<li class=${t}>${u(n,`sm`)}<span class="jm-next-to">${i.cap(e.to)}</span><span class="jm-next-v">${i.pct(e.share)}</span>
        <span class="jm-bar"><span style="width:${100*e.share}%"></span></span></li>`})}</ul>
    <div class="jm-later">${u(`target`,`sm`)}<span><strong>${i.pct(e.converted_later)}</strong> convert later</span></div>`,O=[[m(`users`,`Reach`,l.stage,`share of visitors`),g],[m(`activity`,`What they do`),w],[m(`smile`,`How it feels`,l.feeling),_],[m(`triangle-alert`,`Main problem`),T],[m(`arrow-right`,`Where they go next`),D]];return c`
    <div class="jm" style="--n:${d}" role="table" aria-label="Journey map">
      <div class="jm-row jm-head" role="row"><div class="jm-corner" role="columnheader"><span class="jm-sub">Stage</span></div>
        ${o.map((e,t)=>c`<div class="jm-cell" role="columnheader">${h(e,t)}</div>`)}</div>
      <div class="jm-row" role="row">${O[0][0]}${o.map(e=>c`<div class="jm-cell" role="cell">${O[0][1](e)}</div>`)}</div>
      <div class="jm-row jm-emo-row" role="row">${m(`heart`,`Emotion`,l.feeling,`+2 smooth, −2 frustrating`)}
        <div class="jm-emo-cell" role="cell">${E(t,n,o,r)}</div></div>
      ${O.slice(1).map(([e,t])=>c`<div class="jm-row" role="row">${e}${o.map(e=>c`<div class="jm-cell" role="cell">${t(e)}</div>`)}</div>`)}
    </div>
    <div class="jm-cards">${o.map((e,t)=>c`<article class="jm-card">
      ${h(e,t)}${g(e)}
      <h4 class="jm-card-h">How it feels</h4>${_(e)}
      <h4 class="jm-card-h">What they do</h4>${w(e)}
      <h4 class="jm-card-h">Main problem</h4>${T(e)}
      <h4 class="jm-card-h">Where they go next</h4>${D(e)}</article>`)}</div>`}var O=class extends d{render(){let t=this.data;if(!t)return e;let d=s(),f=t.journeys,g=(f.top_paths||[])[0];return c`
      ${r(`Journeys`,`${o(t,!1)}. Each column is a stage, from first contact to using the product and getting support.`,c`${m(t)?c`<md-filled-tonal-button data-journey-brief @click=${()=>h(m(t),p(t),`journey`)}><span slot="icon">${u(`route`,``,!1)}</span>Journey brief</md-filled-tonal-button>
        <md-filled-tonal-button @click=${()=>h(m(t),p(t))}><span slot="icon">${u(`share-2`,``,!1)}</span>Share brief</md-filled-tonal-button>`:e}${a(this,`journeys`)}`,n(this,`journeys`))}
      ${i([{icon:`target`,label:`Key conversion rate`,value:d.pct(f.conversion_rate,1),open:()=>this.go(`conversions`),hint:`See which goals it counts and how it is defined`},{icon:`repeat`,label:`Median visits to convert`,value:f.median_sessions_to_convert||`–`},{icon:`clock`,label:`Median days to convert`,value:f.median_days_to_convert||`–`}])}
      <section class="m3-card m3-full-bleed">
        ${l(`route`,`Journey map`,c`<span class="m3-hint">Read a column top to bottom. “Next” can point to an earlier stage.</span>`)}
        ${D(t,this.scope,()=>this.requestUpdate())}
      </section>
      <section class="m3-card">${l(`workflow`,`Most common stage sequences`)}
        ${(f.top_paths||[]).length?c`<ul class="m3-list">${f.top_paths.map(t=>c`<li class="m3-list-item m3-path">
          <div class="m3-list-text"><div class="m3-chain">${t.path.replace(` ↺`,``).split(` → `).map((t,n)=>c`${n?u(`arrow-right`,`sm`):e}
            <span class="m3-assist">${u(d.STAGE_ICON[t]||`circle`,`sm`)}${d.cap(t)}</span>`)}
            ${t.path.endsWith(`↺`)?c`<span class="m3-assist plain" data-tip="These visitors went back and forth between the stages">${u(`repeat`,`sm`)} back and forth</span>`:e}</div></div>
          <div class="m3-progress wide" role="img" aria-label=${d.pct(t.share)}><span style="width:${Math.min(100,100*t.share/(g.share||1))}%"></span></div>
          <span class="m3-trailing">${d.pct(t.share)}</span></li>`)}</ul>`:c`<p class="m3-supporting">No sequence is shared by enough visitors.</p>`}
        <p class="m3-note">Stages each visitor reached across all their visits, in the order they first reached them. Only sequences shared by at least ${t.k_anonymity} visitors are shown.</p>
      </section>`}};customElements.define(`uxa-journeys`,O);export{O as UxaJourneys};