import{C as e,D as t,E as n,O as r,S as i,T as a,b as o,ft as s,gt as c,k as l,lt as u,w as d}from"../shell.js";import{periodStats as f}from"./overview-CGTnL-go.js";var p=class extends o{render(){let o=this.data;if(!o)return u;let p=a(),m=o.trends,h=m.weeks,g=m.annotations,_=e=>h.map(t=>t[e]),v=(e,t,n)=>l(p.lineChart({weeks:h,annotations:g,title:e,series:t,...n?{fmt:n}:{}})),y=m.pains.filter(e=>Math.min(e.exposed_visitors.current,e.exposed_visitors.previous)>=20).slice(0,8),b={basis:o.available.click_signals?`measured`:`derived`,confidence:`medium`,why:o.available.click_signals?`Click-level friction from session analytics plus GA4 behaviour.`:`Derived from GA4 behaviour only.`};return s`
      ${t(`Trends`,`${r(o)}. The weekly charts show all ${h.length} stored weeks; a dashed line is the week in progress.`,e(this,`trends`),d(this,`trends`))}
      ${f(o,e=>this.go(e))}
      ${g.length?s`<section class="m3-card">${i(`flag`,`Logged events`,s`<span class="m3-hint">Marked on every chart</span>`)}
        <div class="m3-chips-inline">${g.map(e=>s`<span class="m3-assist">${n(p.KIND_ICON[e.kind]||`flag`,`sm`)}
          <strong>${e.label}</strong>&nbsp;${p.fmtDate(e.start)}${e.end?` to ${p.fmtDate(e.end)}`:` onward`}</span>`)}</div></section>`:u}
      <div class="m3-charts">
        <section class="m3-card">${i(`users`,`Visitors per week`)}${v(`Visitors per week`,[{name:`Active visitors`,values:_(`visitors`),color:`var(--series-1)`},{name:`New visitors`,values:_(`new_visitors`),color:`var(--series-2)`}])}</section>
        <section class="m3-card">${i(`target`,`Key conversion rate`,s`<md-text-button class="m3-head-action" @click=${()=>this.go(`conversions`)}>How it's counted</md-text-button>`)}${v(`Conversion rate per week`,[{name:`Conversion rate`,values:_(`conversion_rate`),color:`var(--series-1)`}],e=>p.pct(e))}
          <p class="m3-note">Each point counts one week's visitors and visits, so it sits below the ${m.periods.days}-day rate of ${p.pct(o.metrics.conversion_rate,1)}:
            over a longer period people have more visits in which to convert.</p></section>
        <section class="m3-card">${i(`circle-check`,`Task success rate`,o.tasks[0]?l(p.ev(o.tasks[0].claims.success)):u)}${v(`Task success per week`,[{name:`Task success`,values:_(`task_success_rate`),color:`var(--series-1)`}],e=>p.pct(e))}</section>
        <section class="m3-card">${i(`triangle-alert`,`Friction signals per visit`,l(p.ev(b)))}${v(`Friction per visit per week`,[{name:`Friction per visit`,values:_(`friction_per_session`),color:`var(--series-1)`}],e=>e.toFixed(2))}</section>
      </div>
      <div class="m3-grid-2">
        ${o._persona?u:s`<section class="m3-card">${i(`users`,`How each persona develops`,s`<span class="m3-hint">Active visitors in this period against the ${m.periods.days} days before</span>`)}
          <ul class="m3-list sparks">${o.personas.filter(e=>!o._group||(o._group.personas||[]).includes(e.id)).map(e=>{let t=m.personas.find(t=>t.id===e.id)||{};return s`<li>
            <button class="m3-list-item interactive" data-scope=${e.id} style="--gc:${p.gc(e.group)}">
              <span class="m3-lead">${l(c().avatar(e,40))}</span>
              <div class="m3-list-text"><div class="m3-list-headline">${e.alias}</div><div class="m3-list-supporting">${e.title}</div></div>
              <span class="m3-spark">${l(p.sparkline(t.weekly||[],p.gc(e.group)))}</span>
              <span class="m3-trailing m3-num-stack"><strong>${p.num(t.current)}</strong>${l(p.delta(t.change,null))}</span></button></li>`})}</ul></section>`}
        <section class="m3-card">${i(`activity`,`Pains on the move`,s`<span class="m3-hint">Share of visitors on that page who hit it</span>`)}
          ${y.length?s`<ul class="m3-list divided sparks">${y.map(e=>{let t=[`rising`,`new`].includes(e.direction),r=[`falling`,`resolved`].includes(e.direction),i=t?`negative`:r?`positive`:`neutral`,a=e.linked_event&&Math.min(e.exposed_visitors.current,e.exposed_visitors.previous)>=40?e.linked_event:null;return s`<li class="m3-list-item">
              <span class="m3-lead tone-${i}">${n(t?`trending-up`:r?`trending-down`:`minus`)}</span>
              <div class="m3-list-text"><div class="m3-list-headline wrap">${e.statement}</div>
                <div class="m3-list-supporting">${n(p.SIGNAL_ICON[e.signal]||`triangle-alert`,`sm`)} ${p.short(e.signal_label||e.signal)}</div>
                ${a?s`<div class="m3-chips-inline"><span class="m3-assist plain">${n(p.KIND_ICON[a.kind]||`flag`,`sm`)}Changed around “${a.label}”, ${p.fmtDate(a.start)} ${l(p.ev(a.claim,{compact:!0}))}</span></div>`:u}</div>
              <span class="m3-spark">${l(p.sparkline(e.weekly,t?`var(--bad)`:r?`var(--good)`:`var(--ink-3)`))}</span>
              <span class="m3-trailing m3-num-stack"><strong>${p.pct(e.current_share)}</strong><span class="m3-hint">was ${p.pct(e.previous_share)}</span></span></li>`})}</ul>`:s`<p class="m3-supporting">No significant changes.</p>`}</section>
      </div>
      <div class="m3-grid-3">
        <section class="m3-card">${i(`search`,`Searches gaining ground`)}
          ${l(p.bars(p.dedupeTerms(m.searches).slice(0,8).map(e=>({...e,label:e.term})),{value:`current`,icon:()=>`search`,tip:e=>`${e.term}: ${e.current} visitors in this period (was ${e.previous})`}))}
          <p class="m3-note">Visitors who searched for it in this period, sorted by growth.</p></section>
        <section class="m3-card">${i(`share-2`,`Channel mix`)}
          <ul class="m3-list dense">${m.channels.map(e=>s`<li class="m3-list-item">
            <span class="m3-lead">${n(p.CHANNEL_ICON[e.channel]||`link`)}</span>
            <div class="m3-list-text"><div class="m3-list-headline">${p.cap(e.channel)}</div></div>
            <span class="m3-trailing m3-num-stack"><strong>${p.pct(e.current_share)}</strong>${l(p.delta(e.change,null))}</span></li>`)}</ul>
          <p class="m3-note">Share of visitors arriving through each channel at least once in this period, so the shares add up to more than 100%.</p></section>
        <section class="m3-card">${i(`list-checks`,`Task success change`,s`<span class="m3-hint">Against the ${m.periods.days} days before</span>`)}
          <ul class="m3-list dense no-lead">${m.tasks.map(e=>s`<li class="m3-list-item">
            <div class="m3-list-text"><div class="m3-list-headline wrap">${e.label}</div></div>
            <span class="m3-trailing m3-num-stack"><strong>${p.pct(e.current)}</strong>${l(p.delta(e.change_points,!0,{points:!0}))}</span></li>`)}</ul></section>
      </div>`}};customElements.define(`uxa-trends`,p);export{p as UxaTrends};