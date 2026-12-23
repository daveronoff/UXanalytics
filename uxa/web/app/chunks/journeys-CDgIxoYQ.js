import{C as e,D as t,E as n,O as r,S as i,T as a,b as o,ft as s,j as c,k as l,lt as u,mt as d,w as f}from"../shell.js";import"./filled-tonal-button-DoUMUOSE.js";import{n as p,r as m,t as h}from"./persona-share-dialog-CyzCIPyX.js";var g={get:(e,t)=>{try{return localStorage.getItem(e)||t}catch{return t}},set:(e,t)=>{try{localStorage.setItem(e,t)}catch{}}},_=g.get(`uxa-emo`,`aggregated`)===`individual`,v=e=>Math.abs(e)<.05?`0.0`:e>0?`+${e.toFixed(1)}`:e.toFixed(1),y={positive:`positive`,neutral:`neutral`,frustrated:`negative`},b=e=>{let t=/^(.*?)\s*\(([^)]+)\)\s*$/.exec(e||``);return t?[t[2],t[1]]:[e,``]},x=e=>{let t=e.split(`/`).filter(Boolean);return t.length>1?`…/${t[t.length-1]}`:e},S=e=>e.struggle_share==null?`${e.friction_rate.toFixed(2)} friction signals per page`:`${Math.round(100*e.struggle_share)}% struggled`;function C(e){let t=e.feeling_settings||{band:1.25,floor:.02};return`A visitor struggled when the friction they hit in this stage weighs at least as much as one rage click (a dead click counts 0.6, a quick exit 0.3). Across the site, ${Math.round(100*(e.struggle_baseline||0))}% of visitors struggle per stage. Frustrated: at least ${Math.round(100*(t.band-1))}% more struggle here than that. Positive: at least ${Math.round(100*(1-1/t.band))}% fewer, or under ${Math.round(100*t.floor)}% overall. Neutral: in between.`}function w(e,t){let n=window.uxa?.data(),r=a(),i=(e,t,n,r,i=!1)=>({id:e,name:t,color:r,ref:i,values:Object.fromEntries((n&&n.stages||[]).map(e=>[e.stage,e]))}),o=t!==`all`&&e._persona;if(o)return[i(`all`,`All visitors`,n.journey_map,`var(--md-sys-color-outline)`,!0),i(o.id,o.alias,e.journey_map,r.gc(o.group))];let s=t!==`all`&&e._group;if(s){if(_&&s.personas?.length>1){let e=s.personas.map(e=>n.personas.find(t=>t.id===e)).filter(Boolean);return[i(`all`,`All visitors`,n.journey_map,`var(--md-sys-color-outline)`,!0),...e.map((e,t)=>i(e.id,e.alias,e.journey_map,`var(--emo-${t%10+1})`))]}return[i(`all`,`All visitors`,n.journey_map,`var(--md-sys-color-outline)`,!0),i(`group:${s.id}`,s.label,e.journey_map,r.gc(s))]}return _?n.personas.map((e,t)=>i(e.id,e.alias,e.journey_map,r.gc(e.group)||`var(--emo-${t%10+1})`)):[i(`all`,`All visitors`,e.journey_map,`var(--series-1)`)]}function T(e){let t=[],n=[];return e.forEach(e=>{e?n.push(e):(n.length&&t.push(n),n=[])}),n.length&&t.push(n),t.filter(e=>e.length>1).map(e=>{let t=`M${e[0][0]},${e[0][1]}`;for(let n=0;n<e.length-1;n++){let r=e[n-1]||e[n],i=e[n],a=e[n+1],o=e[n+2]||a;t+=` C${i[0]+(a[0]-r[0])/6},${i[1]+(a[1]-r[1])/6} ${a[0]-(o[0]-i[0])/6},${a[1]-(o[1]-i[1])/6} ${a[0]},${a[1]}`}return t}).join(` `)}function E(e,t,r,i){let o=w(e,t),c=r.length,l=100*c,f=e=>14+(2-Math.max(-2,Math.min(2,e)))/4*96,p=e=>r.map((t,n)=>{let r=e.values[t.stage];return r&&r.emotion!=null?[100*n+50,f(r.emotion)]:null}),m=p(o[o.length-1]).filter(Boolean),h=m.length>1?`${T(m)} L${m[m.length-1][0]},62 L${m[0][0]},62 Z`:``,b=a();return s`<div class="jm-emo"><div class="jm-emo-area">
    <svg class="jm-emo-plot" viewBox="0 0 ${l} ${124}" preserveAspectRatio="none" aria-hidden="true">
      <defs><clipPath id="jm-up"><rect x="0" y="0" width=${l} height=${62}/></clipPath><clipPath id="jm-down"><rect x="0" y=${62} width=${l} height=${62}/></clipPath></defs>
      ${[14,38,86,110].map(e=>d`<line class="grid" x1="0" x2=${l} y1=${e} y2=${e}/>`)}
      <line class="zero" x1="0" x2=${l} y1=${62} y2=${62}/>
      ${o.length<=2&&h?d`<path class="area up" d=${h} clip-path="url(#jm-up)"/><path class="area down" d=${h} clip-path="url(#jm-down)"/>`:u}
      ${o.map((e,t)=>d`<path class="line pat-${t%3} ${e.ref?`ref`:``} ${o.length>2?`thin`:``}" d=${T(p(e))} stroke=${e.color} vector-effect="non-scaling-stroke"/>`)}
    </svg>
    ${o.flatMap(e=>r.map((t,r)=>{let i=e.values[t.stage];if(!i||i.emotion==null)return u;let a=`${e.name}, ${t.stage}: mood ${v(i.emotion)} (${i.feeling}), ${S(i)}, ${b.num(i.visitors)} visitors`,l=o.length<=2&&!e.ref;return s`<span class="jm-dot ${l?`big tone-${y[i.feeling]||`neutral`}`:``} ${e.ref?`ref`:``}" tabindex="0" role="img" aria-label=${a} data-tip=${a}
        style="left:${100*(r+.5)/c}%;top:${100*f(i.emotion)/124}%;--c:${e.color}">${l?n(b.FEEL_ICON[i.feeling]||`meh`,`sm`):u}</span>`}))}
    <div class="jm-emo-scale" aria-hidden="true"><span>smooth</span><span>frustrating</span></div></div>
    <div class="jm-emo-legend">
      ${t===`all`||e._group&&e._group.personas?.length>1?s`<div class="m3-seg" role="group" aria-label="Emotion curve">
          <button aria-pressed=${String(!_)} @click=${()=>{_&&(_=!1,g.set(`uxa-emo`,`aggregated`),i())}}>${_?u:n(`check`,`sm`)}${e._group?`Group average`:`All visitors`}</button>
          <button aria-pressed=${String(_)} @click=${()=>{_||(_=!0,g.set(`uxa-emo`,`individual`),i())}}>${_?n(`check`,`sm`):u}Compare personas</button></div>`:u}
      ${o.length>1?o.map((e,n)=>e.id!==`all`&&e.id!==t?s`<button class="jm-key pat-${n%3}" data-scope=${e.id} style="--c:${e.color}" data-tip=${`Focus on ${e.name}`}><i></i>${e.name}</button>`:s`<span class="jm-key pat-${n%3} ${e.ref?`ref`:``}" style="--c:${e.color}"><i></i>${e.name}</span>`):u}
    </div>
  </div>`}function D(e,t,r){let i=a(),o=e.journey_map,c=o.stages||[];if(!c.length)return s`<p class="m3-supporting">Not enough data for a journey map.</p>`;let d=c[0].claims,f=c.length,p=Math.max(...c.map(e=>e.share),.01),m=(e,t,r,a)=>s`<div class="jm-rowh" role="rowheader"><span class="jm-rowh-t">${n(e,`sm`)}${t}${r?l(i.ev(r,{compact:!0})):u}</span>${a?s`<span class="jm-rowh-s">${a}</span>`:u}</div>`,h=(e,t)=>s`<div class="jm-stage" style="--i:${t}">
    <span class="jm-step">${t+1}</span><span class="jm-stage-icon">${n(i.STAGE_ICON[e.stage]||`flag`)}</span>
    <h3 class="jm-stage-name">${i.cap(e.stage)}</h3></div>`,g=e=>s`<div class="jm-reach" data-tip=${`${i.num(e.visitors)} visitors reach this stage`}>
    <div class="jm-reach-bar"><span style="height:${100*e.share/p}%"></span></div>
    <div class="jm-reach-n"><strong>${i.pct(e.share)}</strong><span>${i.num(e.visitors)} visitors</span></div></div>`,_=e=>s`<div class="jm-feel">
    <span class="jm-feel-chip tone-${y[e.feeling]||`neutral`}" tabindex="0" data-tip=${C(o)}>${n(i.FEEL_ICON[e.feeling]||`meh`,`sm`)}${i.cap(e.feeling)}${e.emotion==null?u:s`<b>${v(e.emotion)}</b>`}</span>
    <span class="jm-sub">${S(e)}${o.struggle_baseline==null?u:s`<br>site average ${i.pct(o.struggle_baseline)}`}${e.median_seconds_per_page?s`<br>${e.median_seconds_per_page} s per page`:u}</span></div>`,w=e=>e.doing.length?s`<ul class="jm-bars">${e.doing.map(e=>s`<li>
      <span class="jm-bar-label">${e.topic}</span><span class="jm-bar-val">${i.pct(e.share)}</span>
      <span class="jm-bar"><span style="width:${100*e.share}%"></span></span></li>`)}</ul>`:s`<span class="jm-sub">–</span>`,T=e=>{if(!e.pain)return s`<span class="jm-sub">No problem clears the threshold</span>`;let[t,r]=b(e.pain.where);return s`<div class="jm-pain" data-tip=${e.pain.statement}>
      <span class="jm-pain-signal">${n(i.SIGNAL_ICON[e.pain.signal]||`triangle-alert`,`sm`)}${i.short(e.pain.signal_label)}</span>
      <span class="jm-pain-where">${i.cap(t)}</span>${r?s`<span class="jm-pain-path" title=${r}>${x(r)}</span>`:u}
      <span class="jm-pain-n">${i.num(e.pain.visitors)} visitors</span></div>`},D=e=>s`<ul class="jm-next">${e.next.map(e=>{let t=e.to===`converted`?`conv`:e.to===`left the site`?`left`:``,r=t===`conv`?`circle-check`:t===`left`?`log-out`:i.STAGE_ICON[e.to]||`arrow-right`;return s`<li class=${t}>${n(r,`sm`)}<span class="jm-next-to">${i.cap(e.to)}</span><span class="jm-next-v">${i.pct(e.share)}</span>
        <span class="jm-bar"><span style="width:${100*e.share}%"></span></span></li>`})}</ul>
    <div class="jm-later">${n(`target`,`sm`)}<span><strong>${i.pct(e.converted_later)}</strong> convert later</span></div>`,O=[[m(`users`,`Reach`,d.stage,`share of visitors`),g],[m(`activity`,`What they do`),w],[m(`smile`,`How it feels`,d.feeling),_],[m(`triangle-alert`,`Main problem`),T],[m(`arrow-right`,`Where they go next`),D]];return s`
    <div class="jm" style="--n:${f}" role="table" aria-label="Journey map">
      <div class="jm-row jm-head" role="row"><div class="jm-corner" role="columnheader"><span class="jm-sub">Stage</span></div>
        ${c.map((e,t)=>s`<div class="jm-cell" role="columnheader">${h(e,t)}</div>`)}</div>
      <div class="jm-row" role="row">${O[0][0]}${c.map(e=>s`<div class="jm-cell" role="cell">${O[0][1](e)}</div>`)}</div>
      <div class="jm-row jm-emo-row" role="row">${m(`heart`,`Emotion`,d.feeling,`+2 smooth, −2 frustrating`)}
        <div class="jm-emo-cell" role="cell">${E(e,t,c,r)}</div></div>
      ${O.slice(1).map(([e,t])=>s`<div class="jm-row" role="row">${e}${c.map(e=>s`<div class="jm-cell" role="cell">${t(e)}</div>`)}</div>`)}
    </div>
    <div class="jm-cards">${c.map((e,t)=>s`<article class="jm-card">
      ${h(e,t)}${g(e)}
      <h4 class="jm-card-h">How it feels</h4>${_(e)}
      <h4 class="jm-card-h">What they do</h4>${w(e)}
      <h4 class="jm-card-h">Main problem</h4>${T(e)}
      <h4 class="jm-card-h">Where they go next</h4>${D(e)}</article>`)}</div>`}var O=class extends o{render(){let o=this.data;if(!o)return u;let l=a(),d=o.journeys,g=(d.top_paths||[])[0];return s`
      ${t(`Journeys`,`${r(o,!1)}. Each column is a stage, from first contact to using the product and getting support.`,s`${m(o)?s`<md-filled-tonal-button data-journey-brief @click=${()=>h(m(o),p(o),`journey`)}><span slot="icon">${n(`route`,``,!1)}</span>Journey brief</md-filled-tonal-button>
        <md-filled-tonal-button @click=${()=>h(m(o),p(o))}><span slot="icon">${n(`share-2`,``,!1)}</span>Share brief</md-filled-tonal-button>`:u}${e(this,`journeys`)}`,f(this,`journeys`))}
      ${c([{icon:`target`,label:`Key conversion rate`,value:l.pct(d.conversion_rate,1),open:()=>this.go(`conversions`),hint:`See which goals it counts and how it is defined`},{icon:`repeat`,label:`Median visits to convert`,value:d.median_sessions_to_convert||`–`},{icon:`clock`,label:`Median days to convert`,value:d.median_days_to_convert||`–`}])}
      <section class="m3-card m3-full-bleed">
        ${i(`route`,`Journey map`,s`<span class="m3-hint">Read a column top to bottom. “Next” can point to an earlier stage.</span>`)}
        ${D(o,this.scope,()=>this.requestUpdate())}
      </section>
      <section class="m3-card">${i(`workflow`,`Most common stage sequences`)}
        ${(d.top_paths||[]).length?s`<ul class="m3-list">${d.top_paths.map(e=>s`<li class="m3-list-item m3-path">
          <div class="m3-list-text"><div class="m3-chain">${e.path.replace(` ↺`,``).split(` → `).map((e,t)=>s`${t?n(`arrow-right`,`sm`):u}
            <span class="m3-assist">${n(l.STAGE_ICON[e]||`circle`,`sm`)}${l.cap(e)}</span>`)}
            ${e.path.endsWith(`↺`)?s`<span class="m3-assist plain" data-tip="These visitors went back and forth between the stages">${n(`repeat`,`sm`)} back and forth</span>`:u}</div></div>
          <div class="m3-progress wide" role="img" aria-label=${l.pct(e.share)}><span style="width:${Math.min(100,100*e.share/(g.share||1))}%"></span></div>
          <span class="m3-trailing">${l.pct(e.share)}</span></li>`)}</ul>`:s`<p class="m3-supporting">No sequence is shared by enough visitors.</p>`}
        <p class="m3-note">Stages each visitor reached across all their visits, in the order they first reached them. Only sequences shared by at least ${o.k_anonymity} visitors are shown.</p>
      </section>`}};customElements.define(`uxa-journeys`,O);export{O as UxaJourneys};