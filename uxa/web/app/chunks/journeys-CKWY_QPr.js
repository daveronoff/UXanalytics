import{G as e,J as t,X as n,a as r,c as i,f as a,i as o,n as s,o as c,r as l,s as u,t as d,u as f}from"../shell.js";import"./filled-tonal-button-D8br7PIU.js";import{n as p,r as m,t as h}from"./persona-share-dialog--_ANWzTD.js";var g={get:(e,t)=>{try{return localStorage.getItem(e)||t}catch{return t}},set:(e,t)=>{try{localStorage.setItem(e,t)}catch{}}},_=g.get(`uxa-emo`,`aggregated`)===`individual`,v=e=>Math.abs(e)<.05?`0.0`:e>0?`+${e.toFixed(1)}`:e.toFixed(1),y={positive:`positive`,neutral:`neutral`,frustrated:`negative`},b=e=>{let t=/^(.*?)\s*\(([^)]+)\)\s*$/.exec(e||``);return t?[t[2],t[1]]:[e,``]},x=e=>{let t=e.split(`/`).filter(Boolean);return t.length>1?`…/${t[t.length-1]}`:e},S=e=>e.struggle_share==null?`${e.friction_rate.toFixed(2)} friction signals per page`:`${Math.round(100*e.struggle_share)}% struggled`;function C(e){let t=e.feeling_settings||{band:1.25,floor:.02};return`A visitor struggled when the friction they hit in this stage weighs at least as much as one rage click (a dead click counts 0.6, a quick exit 0.3). Across the site, ${Math.round(100*(e.struggle_baseline||0))}% of visitors struggle per stage. Frustrated: at least ${Math.round(100*(t.band-1))}% more struggle here than that. Positive: at least ${Math.round(100*(1-1/t.band))}% fewer, or under ${Math.round(100*t.floor)}% overall. Neutral: in between.`}function w(e,t){let n=window.uxa?.data(),i=r(),a=(e,t,n,r,i=!1)=>({id:e,name:t,color:r,ref:i,values:Object.fromEntries((n&&n.stages||[]).map(e=>[e.stage,e]))}),o=t!==`all`&&e._persona;if(o)return[a(`all`,`All visitors`,n.journey_map,`var(--md-sys-color-outline)`,!0),a(o.id,o.alias,e.journey_map,i.gc(o.group))];let s=t!==`all`&&e._group;if(s){if(_&&s.personas?.length>1){let e=s.personas.map(e=>n.personas.find(t=>t.id===e)).filter(Boolean);return[a(`all`,`All visitors`,n.journey_map,`var(--md-sys-color-outline)`,!0),...e.map((e,t)=>a(e.id,e.alias,e.journey_map,`var(--emo-${t%10+1})`))]}return[a(`all`,`All visitors`,n.journey_map,`var(--md-sys-color-outline)`,!0),a(`group:${s.id}`,s.label,e.journey_map,i.gc(s))]}return _?n.personas.map((e,t)=>a(e.id,e.alias,e.journey_map,i.gc(e.group)||`var(--emo-${t%10+1})`)):[a(`all`,`All visitors`,e.journey_map,`var(--series-1)`)]}function T(e){let t=[],n=[];return e.forEach(e=>{e?n.push(e):(n.length&&t.push(n),n=[])}),n.length&&t.push(n),t.filter(e=>e.length>1).map(e=>{let t=`M${e[0][0]},${e[0][1]}`;for(let n=0;n<e.length-1;n++){let r=e[n-1]||e[n],i=e[n],a=e[n+1],o=e[n+2]||a;t+=` C${i[0]+(a[0]-r[0])/6},${i[1]+(a[1]-r[1])/6} ${a[0]-(o[0]-i[0])/6},${a[1]-(o[1]-i[1])/6} ${a[0]},${a[1]}`}return t}).join(` `)}function E(i,a,o,s){let l=w(i,a),u=o.length,d=100*u,f=e=>14+(2-Math.max(-2,Math.min(2,e)))/4*96,p=e=>o.map((t,n)=>{let r=e.values[t.stage];return r&&r.emotion!=null?[100*n+50,f(r.emotion)]:null}),m=p(l[l.length-1]).filter(Boolean),h=m.length>1?`${T(m)} L${m[m.length-1][0]},62 L${m[0][0]},62 Z`:``,b=r();return t`<div class="jm-emo"><div class="jm-emo-area">
    <svg class="jm-emo-plot" viewBox="0 0 ${d} ${124}" preserveAspectRatio="none" aria-hidden="true">
      <defs><clipPath id="jm-up"><rect x="0" y="0" width=${d} height=${62}/></clipPath><clipPath id="jm-down"><rect x="0" y=${62} width=${d} height=${62}/></clipPath></defs>
      ${[14,38,86,110].map(e=>n`<line class="grid" x1="0" x2=${d} y1=${e} y2=${e}/>`)}
      <line class="zero" x1="0" x2=${d} y1=${62} y2=${62}/>
      ${l.length<=2&&h?n`<path class="area up" d=${h} clip-path="url(#jm-up)"/><path class="area down" d=${h} clip-path="url(#jm-down)"/>`:e}
      ${l.map((e,t)=>n`<path class="line pat-${t%3} ${e.ref?`ref`:``} ${l.length>2?`thin`:``}" d=${T(p(e))} stroke=${e.color} vector-effect="non-scaling-stroke"/>`)}
    </svg>
    ${l.flatMap(n=>o.map((r,i)=>{let a=n.values[r.stage];if(!a||a.emotion==null)return e;let o=`${n.name}, ${r.stage}: mood ${v(a.emotion)} (${a.feeling}), ${S(a)}, ${b.num(a.visitors)} visitors`,s=l.length<=2&&!n.ref;return t`<span class="jm-dot ${s?`big tone-${y[a.feeling]||`neutral`}`:``} ${n.ref?`ref`:``}" tabindex="0" role="img" aria-label=${o} data-tip=${o}
        style="left:${100*(i+.5)/u}%;top:${100*f(a.emotion)/124}%;--c:${n.color}">${s?c(b.FEEL_ICON[a.feeling]||`meh`,`sm`):e}</span>`}))}
    <div class="jm-emo-scale" aria-hidden="true"><span>smooth</span><span>frustrating</span></div></div>
    <div class="jm-emo-legend">
      ${a===`all`||i._group&&i._group.personas?.length>1?t`<div class="m3-seg" role="group" aria-label="Emotion curve">
          <button aria-pressed=${String(!_)} @click=${()=>{_&&(_=!1,g.set(`uxa-emo`,`aggregated`),s())}}>${_?e:c(`check`,`sm`)}${i._group?`Group average`:`All visitors`}</button>
          <button aria-pressed=${String(_)} @click=${()=>{_||(_=!0,g.set(`uxa-emo`,`individual`),s())}}>${_?c(`check`,`sm`):e}Compare personas</button></div>`:e}
      ${l.length>1?l.map((e,n)=>e.id!==`all`&&e.id!==a?t`<button class="jm-key pat-${n%3}" data-scope=${e.id} style="--c:${e.color}" data-tip=${`Focus on ${e.name}`}><i></i>${e.name}</button>`:t`<span class="jm-key pat-${n%3} ${e.ref?`ref`:``}" style="--c:${e.color}"><i></i>${e.name}</span>`):e}
    </div>
  </div>`}function D(n,i,a){let o=r(),s=n.journey_map,l=s.stages||[];if(!l.length)return t`<p class="m3-supporting">Not enough data for a journey map.</p>`;let u=l[0].claims,d=l.length,p=Math.max(...l.map(e=>e.share),.01),m=(n,r,i,a)=>t`<div class="jm-rowh" role="rowheader"><span class="jm-rowh-t">${c(n,`sm`)}${r}${i?f(o.ev(i,{compact:!0})):e}</span>${a?t`<span class="jm-rowh-s">${a}</span>`:e}</div>`,h=(e,n)=>t`<div class="jm-stage" style="--i:${n}">
    <span class="jm-step">${n+1}</span><span class="jm-stage-icon">${c(o.STAGE_ICON[e.stage]||`flag`)}</span>
    <h3 class="jm-stage-name">${o.cap(e.stage)}</h3></div>`,g=e=>t`<div class="jm-reach" data-tip=${`${o.num(e.visitors)} visitors reach this stage`}>
    <div class="jm-reach-bar"><span style="height:${100*e.share/p}%"></span></div>
    <div class="jm-reach-n"><strong>${o.pct(e.share)}</strong><span>${o.num(e.visitors)} visitors</span></div></div>`,_=n=>t`<div class="jm-feel">
    <span class="jm-feel-chip tone-${y[n.feeling]||`neutral`}" tabindex="0" data-tip=${C(s)}>${c(o.FEEL_ICON[n.feeling]||`meh`,`sm`)}${o.cap(n.feeling)}${n.emotion==null?e:t`<b>${v(n.emotion)}</b>`}</span>
    <span class="jm-sub">${S(n)}${s.struggle_baseline==null?e:t`<br>site average ${o.pct(s.struggle_baseline)}`}${n.median_seconds_per_page?t`<br>${n.median_seconds_per_page} s per page`:e}</span></div>`,w=e=>e.doing.length?t`<ul class="jm-bars">${e.doing.map(e=>t`<li>
      <span class="jm-bar-label">${e.topic}</span><span class="jm-bar-val">${o.pct(e.share)}</span>
      <span class="jm-bar"><span style="width:${100*e.share}%"></span></span></li>`)}</ul>`:t`<span class="jm-sub">–</span>`,T=n=>{if(!n.pain)return t`<span class="jm-sub">No problem clears the threshold</span>`;let[r,i]=b(n.pain.where);return t`<div class="jm-pain" data-tip=${n.pain.statement}>
      <span class="jm-pain-signal">${c(o.SIGNAL_ICON[n.pain.signal]||`triangle-alert`,`sm`)}${o.short(n.pain.signal_label)}</span>
      <span class="jm-pain-where">${o.cap(r)}</span>${i?t`<span class="jm-pain-path" title=${i}>${x(i)}</span>`:e}
      <span class="jm-pain-n">${o.num(n.pain.visitors)} visitors</span></div>`},D=e=>t`<ul class="jm-next">${e.next.map(e=>{let n=e.to===`converted`?`conv`:e.to===`left the site`?`left`:``,r=n===`conv`?`circle-check`:n===`left`?`log-out`:o.STAGE_ICON[e.to]||`arrow-right`;return t`<li class=${n}>${c(r,`sm`)}<span class="jm-next-to">${o.cap(e.to)}</span><span class="jm-next-v">${o.pct(e.share)}</span>
        <span class="jm-bar"><span style="width:${100*e.share}%"></span></span></li>`})}</ul>
    <div class="jm-later">${c(`target`,`sm`)}<span><strong>${o.pct(e.converted_later)}</strong> convert later</span></div>`,O=[[m(`users`,`Reach`,u.stage,`share of visitors`),g],[m(`activity`,`What they do`),w],[m(`smile`,`How it feels`,u.feeling),_],[m(`triangle-alert`,`Main problem`),T],[m(`arrow-right`,`Where they go next`),D]];return t`
    <div class="jm" style="--n:${d}" role="table" aria-label="Journey map">
      <div class="jm-row jm-head" role="row"><div class="jm-corner" role="columnheader"><span class="jm-sub">Stage</span></div>
        ${l.map((e,n)=>t`<div class="jm-cell" role="columnheader">${h(e,n)}</div>`)}</div>
      <div class="jm-row" role="row">${O[0][0]}${l.map(e=>t`<div class="jm-cell" role="cell">${O[0][1](e)}</div>`)}</div>
      <div class="jm-row jm-emo-row" role="row">${m(`heart`,`Emotion`,u.feeling,`+2 smooth, −2 frustrating`)}
        <div class="jm-emo-cell" role="cell">${E(n,i,l,a)}</div></div>
      ${O.slice(1).map(([e,n])=>t`<div class="jm-row" role="row">${e}${l.map(e=>t`<div class="jm-cell" role="cell">${n(e)}</div>`)}</div>`)}
    </div>
    <div class="jm-cards">${l.map((e,n)=>t`<article class="jm-card">
      ${h(e,n)}${g(e)}
      <h4 class="jm-card-h">How it feels</h4>${_(e)}
      <h4 class="jm-card-h">What they do</h4>${w(e)}
      <h4 class="jm-card-h">Main problem</h4>${T(e)}
      <h4 class="jm-card-h">Where they go next</h4>${D(e)}</article>`)}</div>`}var O=class extends d{render(){let n=this.data;if(!n)return e;let d=r(),f=n.journeys,g=(f.top_paths||[])[0];return t`
      ${u(`Journeys`,`${i(n,!1)}. Each column is a stage, from first contact to using the product and getting support.`,t`${m(n)?t`<md-filled-tonal-button data-journey-brief @click=${()=>h(m(n),p(n),`journey`)}><span slot="icon">${c(`route`,``,!1)}</span>Journey brief</md-filled-tonal-button>
        <md-filled-tonal-button @click=${()=>h(m(n),p(n))}><span slot="icon">${c(`share-2`,``,!1)}</span>Share brief</md-filled-tonal-button>`:e}${l(this,`journeys`)}`,o(this,`journeys`))}
      ${a([{icon:`target`,label:`Key conversion rate`,value:d.pct(f.conversion_rate,1),open:()=>this.go(`conversions`),hint:`See which goals it counts and how it is defined`},{icon:`repeat`,label:`Median visits to convert`,value:f.median_sessions_to_convert||`–`},{icon:`clock`,label:`Median days to convert`,value:f.median_days_to_convert||`–`}])}
      <section class="m3-card m3-full-bleed">
        ${s(`route`,`Journey map`,t`<span class="m3-hint">Read a column top to bottom. “Next” can point to an earlier stage.</span>`)}
        ${D(n,this.scope,()=>this.requestUpdate())}
      </section>
      <section class="m3-card">${s(`workflow`,`Most common stage sequences`)}
        ${(f.top_paths||[]).length?t`<ul class="m3-list">${f.top_paths.map(n=>t`<li class="m3-list-item m3-path">
          <div class="m3-list-text"><div class="m3-chain">${n.path.replace(` ↺`,``).split(` → `).map((n,r)=>t`${r?c(`arrow-right`,`sm`):e}
            <span class="m3-assist">${c(d.STAGE_ICON[n]||`circle`,`sm`)}${d.cap(n)}</span>`)}
            ${n.path.endsWith(`↺`)?t`<span class="m3-assist plain" data-tip="These visitors went back and forth between the stages">${c(`repeat`,`sm`)} back and forth</span>`:e}</div></div>
          <div class="m3-progress wide" role="img" aria-label=${d.pct(n.share)}><span style="width:${Math.min(100,100*n.share/(g.share||1))}%"></span></div>
          <span class="m3-trailing">${d.pct(n.share)}</span></li>`)}</ul>`:t`<p class="m3-supporting">No sequence is shared by enough visitors.</p>`}
        <p class="m3-note">Stages each visitor reached across all their visits, in the order they first reached them. Only sequences shared by at least ${n.k_anonymity} visitors are shown.</p>
      </section>`}};customElements.define(`uxa-journeys`,O);export{O as UxaJourneys};