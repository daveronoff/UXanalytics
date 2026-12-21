import{$ as e,K as t,Y as n,a as r,c as i,d as a,i as o,l as s,o as c,r as l,s as u,t as d}from"../shell.js";import{periodStats as f}from"./overview-RRL5olD0.js";var p=class extends d{render(){let d=this.data;if(!d)return t;let p=c(),m=d.trends,h=m.weeks,g=m.annotations,_=e=>h.map(t=>t[e]),v=(e,t,n)=>a(p.lineChart({weeks:h,annotations:g,title:e,series:t,...n?{fmt:n}:{}})),y=m.pains.filter(e=>Math.min(e.exposed_visitors.current,e.exposed_visitors.previous)>=20).slice(0,8),b={basis:d.available.click_signals?`measured`:`derived`,confidence:`medium`,why:d.available.click_signals?`Click-level friction from session analytics plus GA4 behaviour.`:`Derived from GA4 behaviour only.`};return n`
      ${i(`Trends`,`${s(d)}. The weekly charts show all ${h.length} stored weeks; a dashed line is the week in progress.`,o(this,`trends`),r(this,`trends`))}
      ${f(d,e=>this.go(e))}
      ${g.length?n`<section class="m3-card">${l(`flag`,`Logged events`,n`<span class="m3-hint">Marked on every chart</span>`)}
        <div class="m3-chips-inline">${g.map(e=>n`<span class="m3-assist">${u(p.KIND_ICON[e.kind]||`flag`,`sm`)}
          <strong>${e.label}</strong>&nbsp;${p.fmtDate(e.start)}${e.end?` to ${p.fmtDate(e.end)}`:` onward`}</span>`)}</div></section>`:t}
      <div class="m3-charts">
        <section class="m3-card">${l(`users`,`Visitors per week`)}${v(`Visitors per week`,[{name:`Active visitors`,values:_(`visitors`),color:`var(--series-1)`},{name:`New visitors`,values:_(`new_visitors`),color:`var(--series-2)`}])}</section>
        <section class="m3-card">${l(`target`,`Key conversion rate`,n`<md-text-button class="m3-head-action" @click=${()=>this.go(`conversions`)}>How it's counted</md-text-button>`)}${v(`Conversion rate per week`,[{name:`Conversion rate`,values:_(`conversion_rate`),color:`var(--series-1)`}],e=>p.pct(e))}
          <p class="m3-note">Each point counts one week's visitors and visits, so it sits below the ${m.periods.days}-day rate of ${p.pct(d.metrics.conversion_rate,1)}:
            over a longer period people have more visits in which to convert.</p></section>
        <section class="m3-card">${l(`circle-check`,`Task success rate`,d.tasks[0]?a(p.ev(d.tasks[0].claims.success)):t)}${v(`Task success per week`,[{name:`Task success`,values:_(`task_success_rate`),color:`var(--series-1)`}],e=>p.pct(e))}</section>
        <section class="m3-card">${l(`triangle-alert`,`Friction signals per visit`,a(p.ev(b)))}${v(`Friction per visit per week`,[{name:`Friction per visit`,values:_(`friction_per_session`),color:`var(--series-1)`}],e=>e.toFixed(2))}</section>
      </div>
      <div class="m3-grid-2">
        ${d._persona?t:n`<section class="m3-card">${l(`users`,`How each persona develops`,n`<span class="m3-hint">Active visitors in this period against the ${m.periods.days} days before</span>`)}
          <ul class="m3-list sparks">${d.personas.filter(e=>!d._group||(d._group.personas||[]).includes(e.id)).map(t=>{let r=m.personas.find(e=>e.id===t.id)||{};return n`<li>
            <button class="m3-list-item interactive" data-scope=${t.id} style="--gc:${p.gc(t.group)}">
              <span class="m3-lead">${a(e().avatar(t,40))}</span>
              <div class="m3-list-text"><div class="m3-list-headline">${t.alias}</div><div class="m3-list-supporting">${t.title}</div></div>
              <span class="m3-spark">${a(p.sparkline(r.weekly||[],p.gc(t.group)))}</span>
              <span class="m3-trailing m3-num-stack"><strong>${p.num(r.current)}</strong>${a(p.delta(r.change,null))}</span></button></li>`})}</ul></section>`}
        <section class="m3-card">${l(`activity`,`Pains on the move`,n`<span class="m3-hint">Share of visitors on that page who hit it</span>`)}
          ${y.length?n`<ul class="m3-list divided sparks">${y.map(e=>{let r=[`rising`,`new`].includes(e.direction),i=[`falling`,`resolved`].includes(e.direction),o=r?`negative`:i?`positive`:`neutral`,s=e.linked_event&&Math.min(e.exposed_visitors.current,e.exposed_visitors.previous)>=40?e.linked_event:null;return n`<li class="m3-list-item">
              <span class="m3-lead tone-${o}">${u(r?`trending-up`:i?`trending-down`:`minus`)}</span>
              <div class="m3-list-text"><div class="m3-list-headline wrap">${e.statement}</div>
                <div class="m3-list-supporting">${u(p.SIGNAL_ICON[e.signal]||`triangle-alert`,`sm`)} ${p.short(e.signal_label||e.signal)}</div>
                ${s?n`<div class="m3-chips-inline"><span class="m3-assist plain">${u(p.KIND_ICON[s.kind]||`flag`,`sm`)}Changed around “${s.label}”, ${p.fmtDate(s.start)} ${a(p.ev(s.claim,{compact:!0}))}</span></div>`:t}</div>
              <span class="m3-spark">${a(p.sparkline(e.weekly,r?`var(--bad)`:i?`var(--good)`:`var(--ink-3)`))}</span>
              <span class="m3-trailing m3-num-stack"><strong>${p.pct(e.current_share)}</strong><span class="m3-hint">was ${p.pct(e.previous_share)}</span></span></li>`})}</ul>`:n`<p class="m3-supporting">No significant changes.</p>`}</section>
      </div>
      <div class="m3-grid-3">
        <section class="m3-card">${l(`search`,`Searches gaining ground`)}
          ${a(p.bars(p.dedupeTerms(m.searches).slice(0,8).map(e=>({...e,label:e.term})),{value:`current`,icon:()=>`search`,tip:e=>`${e.term}: ${e.current} visitors in this period (was ${e.previous})`}))}
          <p class="m3-note">Visitors who searched for it in this period, sorted by growth.</p></section>
        <section class="m3-card">${l(`share-2`,`Channel mix`)}
          <ul class="m3-list dense">${m.channels.map(e=>n`<li class="m3-list-item">
            <span class="m3-lead">${u(p.CHANNEL_ICON[e.channel]||`link`)}</span>
            <div class="m3-list-text"><div class="m3-list-headline">${p.cap(e.channel)}</div></div>
            <span class="m3-trailing m3-num-stack"><strong>${p.pct(e.current_share)}</strong>${a(p.delta(e.change,null))}</span></li>`)}</ul>
          <p class="m3-note">Share of visitors arriving through each channel at least once in this period, so the shares add up to more than 100%.</p></section>
        <section class="m3-card">${l(`list-checks`,`Task success change`,n`<span class="m3-hint">Against the ${m.periods.days} days before</span>`)}
          <ul class="m3-list dense no-lead">${m.tasks.map(e=>n`<li class="m3-list-item">
            <div class="m3-list-text"><div class="m3-list-headline wrap">${e.label}</div></div>
            <span class="m3-trailing m3-num-stack"><strong>${p.pct(e.current)}</strong>${a(p.delta(e.change_points,!0,{points:!0}))}</span></li>`)}</ul></section>
      </div>`}};customElements.define(`uxa-trends`,p);export{p as UxaTrends};