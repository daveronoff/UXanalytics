import{B as e,H as t,L as n}from"../shell.js";import{a as r,c as i,f as a,i as o,n as s,o as c,r as l,s as u,t as d,u as f}from"./ui-Bn8Otwgi.js";var p={get:(e,t)=>{try{return localStorage.getItem(e)||t}catch{return t}},set:(e,t)=>{try{localStorage.setItem(e,t)}catch{}}},m=p.get(`uxa-emo`,`aggregated`)===`individual`,h=e=>Math.abs(e)<.05?`0.0`:e>0?`+${e.toFixed(1)}`:e.toFixed(1),g={positive:`positive`,neutral:`neutral`,frustrated:`negative`},_=e=>{let t=/^(.*?)\s*\(([^)]+)\)\s*$/.exec(e||``);return t?[t[2],t[1]]:[e,``]},v=e=>{let t=e.split(`/`).filter(Boolean);return t.length>1?`…/${t[t.length-1]}`:e},y=e=>e.struggle_share==null?`${e.friction_rate.toFixed(2)} friction signals per page`:`${Math.round(100*e.struggle_share)}% struggled`;function b(e){let t=e.feeling_settings||{band:1.25,floor:.02};return`A visitor struggled when the friction they hit in this stage weighs at least as much as one rage click (a dead click counts 0.6, a quick exit 0.3). Across the site, ${Math.round(100*(e.struggle_baseline||0))}% of visitors struggle per stage. Frustrated: at least ${Math.round(100*(t.band-1))}% more struggle here than that. Positive: at least ${Math.round(100*(1-1/t.band))}% fewer, or under ${Math.round(100*t.floor)}% overall. Neutral: in between.`}function x(e,t){let n=window.uxa?.data(),i=r(),a=(e,t,n,r,i=!1)=>({id:e,name:t,color:r,ref:i,values:Object.fromEntries((n&&n.stages||[]).map(e=>[e.stage,e]))}),o=t!==`all`&&e._persona;if(o)return[a(`all`,`All visitors`,n.journey_map,`var(--md-sys-color-outline)`,!0),a(o.id,o.alias,e.journey_map,i.gc(o.group))];let s=t!==`all`&&e._group;if(s){if(m&&s.personas?.length>1){let e=s.personas.map(e=>n.personas.find(t=>t.id===e)).filter(Boolean);return[a(`all`,`All visitors`,n.journey_map,`var(--md-sys-color-outline)`,!0),...e.map((e,t)=>a(e.id,e.alias,e.journey_map,`var(--emo-${t%10+1})`))]}return[a(`all`,`All visitors`,n.journey_map,`var(--md-sys-color-outline)`,!0),a(`group:${s.id}`,s.label,e.journey_map,i.gc(s))]}return m?n.personas.map((e,t)=>a(e.id,e.alias,e.journey_map,i.gc(e.group)||`var(--emo-${t%10+1})`)):[a(`all`,`All visitors`,e.journey_map,`var(--series-1)`)]}function S(e){let t=[],n=[];return e.forEach(e=>{e?n.push(e):(n.length&&t.push(n),n=[])}),n.length&&t.push(n),t.filter(e=>e.length>1).map(e=>{let t=`M${e[0][0]},${e[0][1]}`;for(let n=0;n<e.length-1;n++){let r=e[n-1]||e[n],i=e[n],a=e[n+1],o=e[n+2]||a;t+=` C${i[0]+(a[0]-r[0])/6},${i[1]+(a[1]-r[1])/6} ${a[0]-(o[0]-i[0])/6},${a[1]-(o[1]-i[1])/6} ${a[0]},${a[1]}`}return t}).join(` `)}function C(i,a,o,s){let l=x(i,a),u=o.length,d=100*u,f=e=>14+(2-Math.max(-2,Math.min(2,e)))/4*96,_=e=>o.map((t,n)=>{let r=e.values[t.stage];return r&&r.emotion!=null?[100*n+50,f(r.emotion)]:null}),v=_(l[l.length-1]).filter(Boolean),b=v.length>1?`${S(v)} L${v[v.length-1][0]},62 L${v[0][0]},62 Z`:``,C=r();return e`<div class="jm-emo"><div class="jm-emo-area">
    <svg class="jm-emo-plot" viewBox="0 0 ${d} ${124}" preserveAspectRatio="none" aria-hidden="true">
      <defs><clipPath id="jm-up"><rect x="0" y="0" width=${d} height=${62}/></clipPath><clipPath id="jm-down"><rect x="0" y=${62} width=${d} height=${62}/></clipPath></defs>
      ${[14,38,86,110].map(e=>t`<line class="grid" x1="0" x2=${d} y1=${e} y2=${e}/>`)}
      <line class="zero" x1="0" x2=${d} y1=${62} y2=${62}/>
      ${l.length<=2&&b?t`<path class="area up" d=${b} clip-path="url(#jm-up)"/><path class="area down" d=${b} clip-path="url(#jm-down)"/>`:n}
      ${l.map(e=>t`<path class="line ${e.ref?`ref`:``} ${l.length>2?`thin`:``}" d=${S(_(e))} stroke=${e.color} vector-effect="non-scaling-stroke"/>`)}
    </svg>
    ${l.flatMap(t=>o.map((r,i)=>{let a=t.values[r.stage];if(!a||a.emotion==null)return n;let o=`${t.name}, ${r.stage}: mood ${h(a.emotion)} (${a.feeling}), ${y(a)}, ${C.num(a.visitors)} visitors`,s=l.length<=2&&!t.ref;return e`<span class="jm-dot ${s?`big tone-${g[a.feeling]||`neutral`}`:``} ${t.ref?`ref`:``}" tabindex="0" role="img" aria-label=${o} data-tip=${o}
        style="left:${100*(i+.5)/u}%;top:${100*f(a.emotion)/124}%;--c:${t.color}">${s?c(C.FEEL_ICON[a.feeling]||`meh`,`sm`):n}</span>`}))}
    <div class="jm-emo-scale" aria-hidden="true"><span>smooth</span><span>frustrating</span></div></div>
    <div class="jm-emo-legend">
      ${a===`all`||i._group&&i._group.personas?.length>1?e`<div class="m3-seg" role="group" aria-label="Emotion curve">
          <button aria-pressed=${String(!m)} @click=${()=>{m&&(m=!1,p.set(`uxa-emo`,`aggregated`),s())}}>${m?n:c(`check`,`sm`)}${i._group?`Group average`:`All visitors`}</button>
          <button aria-pressed=${String(m)} @click=${()=>{m||(m=!0,p.set(`uxa-emo`,`individual`),s())}}>${m?c(`check`,`sm`):n}Compare personas</button></div>`:n}
      ${l.length>1?l.map(t=>t.id!==`all`&&t.id!==a?e`<button class="jm-key" data-scope=${t.id} style="--c:${t.color}" data-tip=${`Focus on ${t.name}`}><i></i>${t.name}</button>`:e`<span class="jm-key ${t.ref?`ref`:``}" style="--c:${t.color}"><i></i>${t.name}</span>`):n}
    </div>
  </div>`}function w(t,i,a){let o=r(),s=t.journey_map,l=s.stages||[];if(!l.length)return e`<p class="m3-supporting">Not enough data for a journey map.</p>`;let u=l[0].claims,d=l.length,p=Math.max(...l.map(e=>e.share),.01),m=(t,r,i,a)=>e`<div class="jm-rowh" role="rowheader"><span class="jm-rowh-t">${c(t,`sm`)}${r}${i?f(o.ev(i,{compact:!0})):n}</span>${a?e`<span class="jm-rowh-s">${a}</span>`:n}</div>`,x=(t,n)=>e`<div class="jm-stage" style="--i:${n}">
    <span class="jm-step">${n+1}</span><span class="jm-stage-icon">${c(o.STAGE_ICON[t.stage]||`flag`)}</span>
    <h3 class="jm-stage-name">${o.cap(t.stage)}</h3></div>`,S=t=>e`<div class="jm-reach" data-tip=${`${o.num(t.visitors)} visitors reach this stage`}>
    <div class="jm-reach-bar"><span style="height:${100*t.share/p}%"></span></div>
    <div class="jm-reach-n"><strong>${o.pct(t.share)}</strong><span>${o.num(t.visitors)} visitors</span></div></div>`,w=t=>e`<div class="jm-feel">
    <span class="jm-feel-chip tone-${g[t.feeling]||`neutral`}" tabindex="0" data-tip=${b(s)}>${c(o.FEEL_ICON[t.feeling]||`meh`,`sm`)}${o.cap(t.feeling)}${t.emotion==null?n:e`<b>${h(t.emotion)}</b>`}</span>
    <span class="jm-sub">${y(t)}${s.struggle_baseline==null?n:e`<br>site average ${o.pct(s.struggle_baseline)}`}${t.median_seconds_per_page?e`<br>${t.median_seconds_per_page} s per page`:n}</span></div>`,T=t=>t.doing.length?e`<ul class="jm-bars">${t.doing.map(t=>e`<li>
      <span class="jm-bar-label">${t.topic}</span><span class="jm-bar-val">${o.pct(t.share)}</span>
      <span class="jm-bar"><span style="width:${100*t.share}%"></span></span></li>`)}</ul>`:e`<span class="jm-sub">–</span>`,E=t=>{if(!t.pain)return e`<span class="jm-sub">No problem clears the threshold</span>`;let[r,i]=_(t.pain.where);return e`<div class="jm-pain" data-tip=${t.pain.statement}>
      <span class="jm-pain-signal">${c(o.SIGNAL_ICON[t.pain.signal]||`triangle-alert`,`sm`)}${o.short(t.pain.signal_label)}</span>
      <span class="jm-pain-where">${o.cap(r)}</span>${i?e`<span class="jm-pain-path" title=${i}>${v(i)}</span>`:n}
      <span class="jm-pain-n">${o.num(t.pain.visitors)} visitors</span></div>`},D=t=>e`<ul class="jm-next">${t.next.map(t=>{let n=t.to===`converted`?`conv`:t.to===`left the site`?`left`:``,r=n===`conv`?`circle-check`:n===`left`?`log-out`:o.STAGE_ICON[t.to]||`arrow-right`;return e`<li class=${n}>${c(r,`sm`)}<span class="jm-next-to">${o.cap(t.to)}</span><span class="jm-next-v">${o.pct(t.share)}</span>
        <span class="jm-bar"><span style="width:${100*t.share}%"></span></span></li>`})}</ul>
    <div class="jm-later">${c(`target`,`sm`)}<span><strong>${o.pct(t.converted_later)}</strong> convert later</span></div>`,O=[[m(`users`,`Reach`,u.stage,`share of visitors`),S],[m(`activity`,`What they do`),T],[m(`smile`,`How it feels`,u.feeling),w],[m(`triangle-alert`,`Main problem`),E],[m(`arrow-right`,`Where they go next`),D]];return e`
    <div class="jm" style="--n:${d}" role="table" aria-label="Journey map">
      <div class="jm-row jm-head" role="row"><div class="jm-corner" role="columnheader"><span class="jm-sub">Stage</span></div>
        ${l.map((t,n)=>e`<div class="jm-cell" role="columnheader">${x(t,n)}</div>`)}</div>
      <div class="jm-row" role="row">${O[0][0]}${l.map(t=>e`<div class="jm-cell" role="cell">${O[0][1](t)}</div>`)}</div>
      <div class="jm-row jm-emo-row" role="row">${m(`heart`,`Emotion`,u.feeling,`+2 smooth, −2 frustrating`)}
        <div class="jm-emo-cell" role="cell">${C(t,i,l,a)}</div></div>
      ${O.slice(1).map(([t,n])=>e`<div class="jm-row" role="row">${t}${l.map(t=>e`<div class="jm-cell" role="cell">${n(t)}</div>`)}</div>`)}
    </div>
    <div class="jm-cards">${l.map((t,n)=>e`<article class="jm-card">
      ${x(t,n)}${S(t)}
      <h4 class="jm-card-h">How it feels</h4>${w(t)}
      <h4 class="jm-card-h">What they do</h4>${T(t)}
      <h4 class="jm-card-h">Main problem</h4>${E(t)}
      <h4 class="jm-card-h">Where they go next</h4>${D(t)}</article>`)}</div>`}var T=class extends d{render(){let t=this.data;if(!t)return n;let d=r(),f=t.journeys,p=(f.top_paths||[])[0];return e`
      ${u(`Journeys`,`${i(t,!1)}. Each column is a stage, from first contact to using the product and getting support.`,l(this,`journeys`),o(this,`journeys`))}
      ${a([{icon:`target`,label:`Key conversion rate`,value:d.pct(f.conversion_rate,1),open:()=>this.go(`conversions`),hint:`See which goals it counts and how it is defined`},{icon:`repeat`,label:`Median visits to convert`,value:f.median_sessions_to_convert||`–`},{icon:`clock`,label:`Median days to convert`,value:f.median_days_to_convert||`–`}])}
      <section class="m3-card m3-full-bleed">
        ${s(`route`,`Journey map`,e`<span class="m3-hint">Read a column top to bottom. “Next” can point to an earlier stage.</span>`)}
        ${w(t,this.scope,()=>this.requestUpdate())}
      </section>
      <section class="m3-card">${s(`workflow`,`Most common stage sequences`)}
        ${(f.top_paths||[]).length?e`<ul class="m3-list">${f.top_paths.map(t=>e`<li class="m3-list-item m3-path">
          <div class="m3-list-text"><div class="m3-chain">${t.path.replace(` ↺`,``).split(` → `).map((t,r)=>e`${r?c(`arrow-right`,`sm`):n}
            <span class="m3-assist">${c(d.STAGE_ICON[t]||`circle`,`sm`)}${d.cap(t)}</span>`)}
            ${t.path.endsWith(`↺`)?e`<span class="m3-assist plain" data-tip="These visitors went back and forth between the stages">${c(`repeat`,`sm`)} back and forth</span>`:n}</div></div>
          <div class="m3-progress wide" role="img" aria-label=${d.pct(t.share)}><span style="width:${Math.min(100,100*t.share/(p.share||1))}%"></span></div>
          <span class="m3-trailing">${d.pct(t.share)}</span></li>`)}</ul>`:e`<p class="m3-supporting">No sequence is shared by enough visitors.</p>`}
        <p class="m3-note">Stages each visitor reached across all their visits, in the order they first reached them. Only sequences shared by at least ${t.k_anonymity} visitors are shown.</p>
      </section>`}};customElements.define(`uxa-journeys`,T);export{T as UxaJourneys};