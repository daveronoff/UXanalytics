import{C as e,E as t,O as n,S as r,T as i,_ as a,b as o,dt as s,lt as c,ot as l,w as u,x as d,y as f}from"../shell.js";import"./filled-tonal-button-DtF-La0l.js";import{n as p,r as m,t as h}from"./persona-share-dialog-CqbK0GcV.js";var g={get:(e,t)=>{try{return localStorage.getItem(e)||t}catch{return t}},set:(e,t)=>{try{localStorage.setItem(e,t)}catch{}}},_=g.get(`uxa-emo`,`aggregated`)===`individual`,v=e=>Math.abs(e)<.05?`0.0`:e>0?`+${e.toFixed(1)}`:e.toFixed(1),y={positive:`positive`,neutral:`neutral`,frustrated:`negative`},b=e=>{let t=/^(.*?)\s*\(([^)]+)\)\s*$/.exec(e||``);return t?[t[2],t[1]]:[e,``]},x=e=>{let t=e.split(`/`).filter(Boolean);return t.length>1?`…/${t[t.length-1]}`:e},S=e=>e.struggle_share==null?`${e.friction_rate.toFixed(2)} friction signals per page`:`${Math.round(100*e.struggle_share)}% struggled`;function C(e){let t=e.feeling_settings||{band:1.25,floor:.02};return`A visitor struggled when the friction they hit in this stage weighs at least as much as one rage click (a dead click counts 0.6, a quick exit 0.3). Across the site, ${Math.round(100*(e.struggle_baseline||0))}% of visitors struggle per stage. Frustrated: at least ${Math.round(100*(t.band-1))}% more struggle here than that. Positive: at least ${Math.round(100*(1-1/t.band))}% fewer, or under ${Math.round(100*t.floor)}% overall. Neutral: in between.`}function w(e,t){let n=window.uxa?.data(),i=r(),a=(e,t,n,r,i=!1)=>({id:e,name:t,color:r,ref:i,values:Object.fromEntries((n&&n.stages||[]).map(e=>[e.stage,e]))}),o=t!==`all`&&e._persona;if(o)return[a(`all`,`All visitors`,n.journey_map,`var(--md-sys-color-outline)`,!0),a(o.id,o.alias,e.journey_map,i.gc(o.group))];let s=t!==`all`&&e._group;if(s){if(_&&s.personas?.length>1){let e=s.personas.map(e=>n.personas.find(t=>t.id===e)).filter(Boolean);return[a(`all`,`All visitors`,n.journey_map,`var(--md-sys-color-outline)`,!0),...e.map((e,t)=>a(e.id,e.alias,e.journey_map,`var(--emo-${t%10+1})`))]}return[a(`all`,`All visitors`,n.journey_map,`var(--md-sys-color-outline)`,!0),a(`group:${s.id}`,s.label,e.journey_map,i.gc(s))]}return _?n.personas.map((e,t)=>a(e.id,e.alias,e.journey_map,i.gc(e.group)||`var(--emo-${t%10+1})`)):[a(`all`,`All visitors`,e.journey_map,`var(--series-1)`)]}function T(e){let t=[],n=[];return e.forEach(e=>{e?n.push(e):(n.length&&t.push(n),n=[])}),n.length&&t.push(n),t.filter(e=>e.length>1).map(e=>{let t=`M${e[0][0]},${e[0][1]}`;for(let n=0;n<e.length-1;n++){let r=e[n-1]||e[n],i=e[n],a=e[n+1],o=e[n+2]||a;t+=` C${i[0]+(a[0]-r[0])/6},${i[1]+(a[1]-r[1])/6} ${a[0]-(o[0]-i[0])/6},${a[1]-(o[1]-i[1])/6} ${a[0]},${a[1]}`}return t}).join(` `)}function E(t,n,i,a){let o=w(t,n),u=i.length,d=100*u,f=e=>14+(2-Math.max(-2,Math.min(2,e)))/4*96,p=e=>i.map((t,n)=>{let r=e.values[t.stage];return r&&r.emotion!=null?[100*n+50,f(r.emotion)]:null}),m=p(o[o.length-1]).filter(Boolean),h=m.length>1?`${T(m)} L${m[m.length-1][0]},62 L${m[0][0]},62 Z`:``,b=r();return c`<div class="jm-emo"><div class="jm-emo-area">
    <svg class="jm-emo-plot" viewBox="0 0 ${d} ${124}" preserveAspectRatio="none" aria-hidden="true">
      <defs><clipPath id="jm-up"><rect x="0" y="0" width=${d} height=${62}/></clipPath><clipPath id="jm-down"><rect x="0" y=${62} width=${d} height=${62}/></clipPath></defs>
      ${[14,38,86,110].map(e=>s`<line class="grid" x1="0" x2=${d} y1=${e} y2=${e}/>`)}
      <line class="zero" x1="0" x2=${d} y1=${62} y2=${62}/>
      ${o.length<=2&&h?s`<path class="area up" d=${h} clip-path="url(#jm-up)"/><path class="area down" d=${h} clip-path="url(#jm-down)"/>`:l}
      ${o.map((e,t)=>s`<path class="line pat-${t%3} ${e.ref?`ref`:``} ${o.length>2?`thin`:``}" d=${T(p(e))} stroke=${e.color} vector-effect="non-scaling-stroke"/>`)}
    </svg>
    ${o.flatMap(t=>i.map((n,r)=>{let i=t.values[n.stage];if(!i||i.emotion==null)return l;let a=`${t.name}, ${n.stage}: mood ${v(i.emotion)} (${i.feeling}), ${S(i)}, ${b.num(i.visitors)} visitors`,s=o.length<=2&&!t.ref;return c`<span class="jm-dot ${s?`big tone-${y[i.feeling]||`neutral`}`:``} ${t.ref?`ref`:``}" tabindex="0" role="img" aria-label=${a} data-tip=${a}
        style="left:${100*(r+.5)/u}%;top:${100*f(i.emotion)/124}%;--c:${t.color}">${s?e(b.FEEL_ICON[i.feeling]||`meh`,`sm`):l}</span>`}))}
    <div class="jm-emo-scale" aria-hidden="true"><span>smooth</span><span>frustrating</span></div></div>
    <div class="jm-emo-legend">
      ${n===`all`||t._group&&t._group.personas?.length>1?c`<div class="m3-seg" role="group" aria-label="Emotion curve">
          <button aria-pressed=${String(!_)} @click=${()=>{_&&(_=!1,g.set(`uxa-emo`,`aggregated`),a())}}>${_?l:e(`check`,`sm`)}${t._group?`Group average`:`All visitors`}</button>
          <button aria-pressed=${String(_)} @click=${()=>{_||(_=!0,g.set(`uxa-emo`,`individual`),a())}}>${_?e(`check`,`sm`):l}Compare personas</button></div>`:l}
      ${o.length>1?o.map((e,t)=>e.id!==`all`&&e.id!==n?c`<button class="jm-key pat-${t%3}" data-scope=${e.id} style="--c:${e.color}" data-tip=${`Focus on ${e.name}`}><i></i>${e.name}</button>`:c`<span class="jm-key pat-${t%3} ${e.ref?`ref`:``}" style="--c:${e.color}"><i></i>${e.name}</span>`):l}
    </div>
  </div>`}function D(n,i,a){let o=r(),s=n.journey_map,u=s.stages||[];if(!u.length)return c`<p class="m3-supporting">Not enough data for a journey map.</p>`;let d=u[0].claims,f=u.length,p=Math.max(...u.map(e=>e.share),.01),m=(n,r,i,a)=>c`<div class="jm-rowh" role="rowheader"><span class="jm-rowh-t">${e(n,`sm`)}${r}${i?t(o.ev(i,{compact:!0})):l}</span>${a?c`<span class="jm-rowh-s">${a}</span>`:l}</div>`,h=(t,n)=>c`<div class="jm-stage" style="--i:${n}">
    <span class="jm-step">${n+1}</span><span class="jm-stage-icon">${e(o.STAGE_ICON[t.stage]||`flag`)}</span>
    <h3 class="jm-stage-name">${o.cap(t.stage)}</h3></div>`,g=e=>c`<div class="jm-reach" data-tip=${`${o.num(e.visitors)} visitors reach this stage`}>
    <div class="jm-reach-bar"><span style="height:${100*e.share/p}%"></span></div>
    <div class="jm-reach-n"><strong>${o.pct(e.share)}</strong><span>${o.num(e.visitors)} visitors</span></div></div>`,_=t=>c`<div class="jm-feel">
    <span class="jm-feel-chip tone-${y[t.feeling]||`neutral`}" tabindex="0" data-tip=${C(s)}>${e(o.FEEL_ICON[t.feeling]||`meh`,`sm`)}${o.cap(t.feeling)}${t.emotion==null?l:c`<b>${v(t.emotion)}</b>`}</span>
    <span class="jm-sub">${S(t)}${s.struggle_baseline==null?l:c`<br>site average ${o.pct(s.struggle_baseline)}`}${t.median_seconds_per_page?c`<br>${t.median_seconds_per_page} s per page`:l}</span></div>`,w=e=>e.doing.length?c`<ul class="jm-bars">${e.doing.map(e=>c`<li>
      <span class="jm-bar-label">${e.topic}</span><span class="jm-bar-val">${o.pct(e.share)}</span>
      <span class="jm-bar"><span style="width:${100*e.share}%"></span></span></li>`)}</ul>`:c`<span class="jm-sub">–</span>`,T=t=>{if(!t.pain)return c`<span class="jm-sub">No problem clears the threshold</span>`;let[n,r]=b(t.pain.where);return c`<div class="jm-pain" data-tip=${t.pain.statement}>
      <span class="jm-pain-signal">${e(o.SIGNAL_ICON[t.pain.signal]||`triangle-alert`,`sm`)}${o.short(t.pain.signal_label)}</span>
      <span class="jm-pain-where">${o.cap(n)}</span>${r?c`<span class="jm-pain-path" title=${r}>${x(r)}</span>`:l}
      <span class="jm-pain-n">${o.num(t.pain.visitors)} visitors</span></div>`},D=t=>c`<ul class="jm-next">${t.next.map(t=>{let n=t.to===`converted`?`conv`:t.to===`left the site`?`left`:``,r=n===`conv`?`circle-check`:n===`left`?`log-out`:o.STAGE_ICON[t.to]||`arrow-right`;return c`<li class=${n}>${e(r,`sm`)}<span class="jm-next-to">${o.cap(t.to)}</span><span class="jm-next-v">${o.pct(t.share)}</span>
        <span class="jm-bar"><span style="width:${100*t.share}%"></span></span></li>`})}</ul>
    <div class="jm-later">${e(`target`,`sm`)}<span><strong>${o.pct(t.converted_later)}</strong> convert later</span></div>`,O=[[m(`users`,`Reach`,d.stage,`share of visitors`),g],[m(`activity`,`What they do`),w],[m(`smile`,`How it feels`,d.feeling),_],[m(`triangle-alert`,`Main problem`),T],[m(`arrow-right`,`Where they go next`),D]];return c`
    <div class="jm" style="--n:${f}" role="table" aria-label="Journey map">
      <div class="jm-row jm-head" role="row"><div class="jm-corner" role="columnheader"><span class="jm-sub">Stage</span></div>
        ${u.map((e,t)=>c`<div class="jm-cell" role="columnheader">${h(e,t)}</div>`)}</div>
      <div class="jm-row" role="row">${O[0][0]}${u.map(e=>c`<div class="jm-cell" role="cell">${O[0][1](e)}</div>`)}</div>
      <div class="jm-row jm-emo-row" role="row">${m(`heart`,`Emotion`,d.feeling,`+2 smooth, −2 frustrating`)}
        <div class="jm-emo-cell" role="cell">${E(n,i,u,a)}</div></div>
      ${O.slice(1).map(([e,t])=>c`<div class="jm-row" role="row">${e}${u.map(e=>c`<div class="jm-cell" role="cell">${t(e)}</div>`)}</div>`)}
    </div>
    <div class="jm-cards">${u.map((e,t)=>c`<article class="jm-card">
      ${h(e,t)}${g(e)}
      <h4 class="jm-card-h">How it feels</h4>${_(e)}
      <h4 class="jm-card-h">What they do</h4>${w(e)}
      <h4 class="jm-card-h">Main problem</h4>${T(e)}
      <h4 class="jm-card-h">Where they go next</h4>${D(e)}</article>`)}</div>`}var O=class extends a{render(){let t=this.data;if(!t)return l;let a=r(),s=t.journeys,g=(s.top_paths||[])[0];return c`
      ${u(`Journeys`,`${i(t,!1)}. Each column is a stage, from first contact to using the product and getting support.`,c`${m(t)?c`<md-filled-tonal-button data-journey-brief @click=${()=>h(m(t),p(t),`journey`)}><span slot="icon">${e(`route`,``,!1)}</span>Journey brief</md-filled-tonal-button>
        <md-filled-tonal-button @click=${()=>h(m(t),p(t))}><span slot="icon">${e(`share-2`,``,!1)}</span>Share brief</md-filled-tonal-button>`:l}${o(this,`journeys`)}`,d(this,`journeys`))}
      ${n([{icon:`target`,label:`Key conversion rate`,value:a.pct(s.conversion_rate,1),open:()=>this.go(`conversions`),hint:`See which goals it counts and how it is defined`},{icon:`repeat`,label:`Median visits to convert`,value:s.median_sessions_to_convert||`–`},{icon:`clock`,label:`Median days to convert`,value:s.median_days_to_convert||`–`}])}
      <section class="m3-card m3-full-bleed">
        ${f(`route`,`Journey map`,c`<span class="m3-hint">Read a column top to bottom. “Next” can point to an earlier stage.</span>`)}
        ${D(t,this.scope,()=>this.requestUpdate())}
      </section>
      <section class="m3-card">${f(`workflow`,`Most common stage sequences`)}
        ${(s.top_paths||[]).length?c`<ul class="m3-list">${s.top_paths.map(t=>c`<li class="m3-list-item m3-path">
          <div class="m3-list-text"><div class="m3-chain">${t.path.replace(` ↺`,``).split(` → `).map((t,n)=>c`${n?e(`arrow-right`,`sm`):l}
            <span class="m3-assist">${e(a.STAGE_ICON[t]||`circle`,`sm`)}${a.cap(t)}</span>`)}
            ${t.path.endsWith(`↺`)?c`<span class="m3-assist plain" data-tip="These visitors went back and forth between the stages">${e(`repeat`,`sm`)} back and forth</span>`:l}</div></div>
          <div class="m3-progress wide" role="img" aria-label=${a.pct(t.share)}><span style="width:${Math.min(100,100*t.share/(g.share||1))}%"></span></div>
          <span class="m3-trailing">${a.pct(t.share)}</span></li>`)}</ul>`:c`<p class="m3-supporting">No sequence is shared by enough visitors.</p>`}
        <p class="m3-note">Stages each visitor reached across all their visits, in the order they first reached them. Only sequences shared by at least ${t.k_anonymity} visitors are shown.</p>
      </section>`}};customElements.define(`uxa-journeys`,O);export{O as UxaJourneys};