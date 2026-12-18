import{B as e,L as t,t as n}from"../shell.js";import{a as r,c as i,i as a,n as o,o as s,r as c,s as l,t as u,u as d}from"./ui-Bn8Otwgi.js";import{periodStats as f}from"./overview-BD0-UkTQ.js";var p=class extends u{render(){let u=this.data;if(!u)return t;let p=r(),m=u.trends,h=m.weeks,g=m.annotations,_=e=>h.map(t=>t[e]),v=(e,t,n)=>d(p.lineChart({weeks:h,annotations:g,title:e,series:t,...n?{fmt:n}:{}})),y=m.pains.filter(e=>Math.min(e.exposed_visitors.current,e.exposed_visitors.previous)>=20).slice(0,8),b={basis:u.available.click_signals?`measured`:`derived`,confidence:`medium`,why:u.available.click_signals?`Click-level friction from session analytics plus GA4 behaviour.`:`Derived from GA4 behaviour only.`};return e`
      ${l(`Trends`,`${i(u)}. The weekly charts show all ${h.length} stored weeks; a dashed line is the week in progress.`,c(this,`trends`),a(this,`trends`))}
      ${f(u,e=>this.go(e))}
      ${g.length?e`<section class="m3-card">${o(`flag`,`Logged events`,e`<span class="m3-hint">Marked on every chart</span>`)}
        <div class="m3-chips-inline">${g.map(t=>e`<span class="m3-assist">${s(p.KIND_ICON[t.kind]||`flag`,`sm`)}
          <strong>${t.label}</strong>&nbsp;${p.fmtDate(t.start)}${t.end?` to ${p.fmtDate(t.end)}`:` onward`}</span>`)}</div></section>`:t}
      <div class="m3-charts">
        <section class="m3-card">${o(`users`,`Visitors per week`)}${v(`Visitors per week`,[{name:`Active visitors`,values:_(`visitors`),color:`var(--series-1)`},{name:`New visitors`,values:_(`new_visitors`),color:`var(--series-2)`}])}</section>
        <section class="m3-card">${o(`target`,`Key conversion rate`,e`<md-text-button class="m3-head-action" @click=${()=>this.go(`conversions`)}>How it's counted</md-text-button>`)}${v(`Conversion rate per week`,[{name:`Conversion rate`,values:_(`conversion_rate`),color:`var(--series-1)`}],e=>p.pct(e))}
          <p class="m3-note">Each point counts one week's visitors and visits, so it sits below the ${m.periods.days}-day rate of ${p.pct(u.metrics.conversion_rate,1)}:
            over a longer period people have more visits in which to convert.</p></section>
        <section class="m3-card">${o(`circle-check`,`Task success rate`,u.tasks[0]?d(p.ev(u.tasks[0].claims.success)):t)}${v(`Task success per week`,[{name:`Task success`,values:_(`task_success_rate`),color:`var(--series-1)`}],e=>p.pct(e))}</section>
        <section class="m3-card">${o(`triangle-alert`,`Friction signals per visit`,d(p.ev(b)))}${v(`Friction per visit per week`,[{name:`Friction per visit`,values:_(`friction_per_session`),color:`var(--series-1)`}],e=>e.toFixed(2))}</section>
      </div>
      <div class="m3-grid-2">
        ${u._persona?t:e`<section class="m3-card">${o(`users`,`How each persona develops`,e`<span class="m3-hint">Active visitors in this period against the ${m.periods.days} days before</span>`)}
          <ul class="m3-list sparks">${u.personas.filter(e=>!u._group||(u._group.personas||[]).includes(e.id)).map(t=>{let r=m.personas.find(e=>e.id===t.id)||{};return e`<li>
            <button class="m3-list-item interactive" data-scope=${t.id} style="--gc:${p.gc(t.group)}">
              <span class="m3-lead">${d(n().avatar(t,40))}</span>
              <div class="m3-list-text"><div class="m3-list-headline">${t.alias}</div><div class="m3-list-supporting">${t.title}</div></div>
              <span class="m3-spark">${d(p.sparkline(r.weekly||[],p.gc(t.group)))}</span>
              <span class="m3-trailing m3-num-stack"><strong>${p.num(r.current)}</strong>${d(p.delta(r.change,null))}</span></button></li>`})}</ul></section>`}
        <section class="m3-card">${o(`activity`,`Pains on the move`,e`<span class="m3-hint">Share of visitors on that page who hit it</span>`)}
          ${y.length?e`<ul class="m3-list divided sparks">${y.map(n=>{let r=[`rising`,`new`].includes(n.direction),i=[`falling`,`resolved`].includes(n.direction),a=r?`negative`:i?`positive`:`neutral`,o=n.linked_event&&Math.min(n.exposed_visitors.current,n.exposed_visitors.previous)>=40?n.linked_event:null;return e`<li class="m3-list-item">
              <span class="m3-lead tone-${a}">${s(r?`trending-up`:i?`trending-down`:`minus`)}</span>
              <div class="m3-list-text"><div class="m3-list-headline wrap">${n.statement}</div>
                <div class="m3-list-supporting">${s(p.SIGNAL_ICON[n.signal]||`triangle-alert`,`sm`)} ${p.short(n.signal_label||n.signal)}</div>
                ${o?e`<div class="m3-chips-inline"><span class="m3-assist plain">${s(p.KIND_ICON[o.kind]||`flag`,`sm`)}Changed around “${o.label}”, ${p.fmtDate(o.start)} ${d(p.ev(o.claim,{compact:!0}))}</span></div>`:t}</div>
              <span class="m3-spark">${d(p.sparkline(n.weekly,r?`var(--bad)`:i?`var(--good)`:`var(--ink-3)`))}</span>
              <span class="m3-trailing m3-num-stack"><strong>${p.pct(n.current_share)}</strong><span class="m3-hint">was ${p.pct(n.previous_share)}</span></span></li>`})}</ul>`:e`<p class="m3-supporting">No significant changes.</p>`}</section>
      </div>
      <div class="m3-grid-3">
        <section class="m3-card">${o(`search`,`Searches gaining ground`)}
          ${d(p.bars(p.dedupeTerms(m.searches).slice(0,8).map(e=>({...e,label:e.term})),{value:`current`,icon:()=>`search`,tip:e=>`${e.term}: ${e.current} visitors in this period (was ${e.previous})`}))}
          <p class="m3-note">Visitors who searched for it in this period, sorted by growth.</p></section>
        <section class="m3-card">${o(`share-2`,`Channel mix`)}
          <ul class="m3-list dense">${m.channels.map(t=>e`<li class="m3-list-item">
            <span class="m3-lead">${s(p.CHANNEL_ICON[t.channel]||`link`)}</span>
            <div class="m3-list-text"><div class="m3-list-headline">${p.cap(t.channel)}</div></div>
            <span class="m3-trailing m3-num-stack"><strong>${p.pct(t.current_share)}</strong>${d(p.delta(t.change,null))}</span></li>`)}</ul>
          <p class="m3-note">Share of visitors arriving through each channel at least once in this period, so the shares add up to more than 100%.</p></section>
        <section class="m3-card">${o(`list-checks`,`Task success change`,e`<span class="m3-hint">Against the ${m.periods.days} days before</span>`)}
          <ul class="m3-list dense no-lead">${m.tasks.map(t=>e`<li class="m3-list-item">
            <div class="m3-list-text"><div class="m3-list-headline wrap">${t.label}</div></div>
            <span class="m3-trailing m3-num-stack"><strong>${p.pct(t.current)}</strong>${d(p.delta(t.change_points,!0,{points:!0}))}</span></li>`)}</ul></section>
      </div>`}};customElements.define(`uxa-trends`,p);export{p as UxaTrends};