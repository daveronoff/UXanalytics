import{C as e,E as t,S as n,T as r,_ as i,b as a,lt as o,ot as s,pt as c,w as l,x as u,y as d}from"../shell.js";import{periodStats as f}from"./overview-2gvVX-SR.js";var p=class extends i{render(){let i=this.data;if(!i)return s;let p=n(),m=i.trends,h=m.weeks,g=m.annotations,_=e=>h.map(t=>t[e]),v=(e,n,r)=>t(p.lineChart({weeks:h,annotations:g,title:e,series:n,...r?{fmt:r}:{}})),y=m.pains.filter(e=>Math.min(e.exposed_visitors.current,e.exposed_visitors.previous)>=20).slice(0,8),b={basis:i.available.click_signals?`measured`:`derived`,confidence:`medium`,why:i.available.click_signals?`Click-level friction from session analytics plus GA4 behaviour.`:`Derived from GA4 behaviour only.`};return o`
      ${l(`Trends`,`${r(i)}. The weekly charts show all ${h.length} stored weeks; a dashed line is the week in progress.`,a(this,`trends`),u(this,`trends`))}
      ${f(i,e=>this.go(e))}
      ${g.length?o`<section class="m3-card">${d(`flag`,`Logged events`,o`<span class="m3-hint">Marked on every chart</span>`)}
        <div class="m3-chips-inline">${g.map(t=>o`<span class="m3-assist">${e(p.KIND_ICON[t.kind]||`flag`,`sm`)}
          <strong>${t.label}</strong>&nbsp;${p.fmtDate(t.start)}${t.end?` to ${p.fmtDate(t.end)}`:` onward`}</span>`)}</div></section>`:s}
      <div class="m3-charts">
        <section class="m3-card">${d(`users`,`Visitors per week`)}${v(`Visitors per week`,[{name:`Active visitors`,values:_(`visitors`),color:`var(--series-1)`},{name:`New visitors`,values:_(`new_visitors`),color:`var(--series-2)`}])}</section>
        <section class="m3-card">${d(`target`,`Key conversion rate`,o`<md-text-button class="m3-head-action" @click=${()=>this.go(`conversions`)}>How it's counted</md-text-button>`)}${v(`Conversion rate per week`,[{name:`Conversion rate`,values:_(`conversion_rate`),color:`var(--series-1)`}],e=>p.pct(e))}
          <p class="m3-note">Each point counts one week's visitors and visits, so it sits below the ${m.periods.days}-day rate of ${p.pct(i.metrics.conversion_rate,1)}:
            over a longer period people have more visits in which to convert.</p></section>
        <section class="m3-card">${d(`circle-check`,`Task success rate`,i.tasks[0]?t(p.ev(i.tasks[0].claims.success)):s)}${v(`Task success per week`,[{name:`Task success`,values:_(`task_success_rate`),color:`var(--series-1)`}],e=>p.pct(e))}</section>
        <section class="m3-card">${d(`triangle-alert`,`Friction signals per visit`,t(p.ev(b)))}${v(`Friction per visit per week`,[{name:`Friction per visit`,values:_(`friction_per_session`),color:`var(--series-1)`}],e=>e.toFixed(2))}</section>
      </div>
      <div class="m3-grid-2">
        ${i._persona?s:o`<section class="m3-card">${d(`users`,`How each persona develops`,o`<span class="m3-hint">Active visitors in this period against the ${m.periods.days} days before</span>`)}
          <ul class="m3-list sparks">${i.personas.filter(e=>!i._group||(i._group.personas||[]).includes(e.id)).map(e=>{let n=m.personas.find(t=>t.id===e.id)||{};return o`<li>
            <button class="m3-list-item interactive" data-scope=${e.id} style="--gc:${p.gc(e.group)}">
              <span class="m3-lead">${t(c().avatar(e,40))}</span>
              <div class="m3-list-text"><div class="m3-list-headline">${e.alias}</div><div class="m3-list-supporting">${e.title}</div></div>
              <span class="m3-spark">${t(p.sparkline(n.weekly||[],p.gc(e.group)))}</span>
              <span class="m3-trailing m3-num-stack"><strong>${p.num(n.current)}</strong>${t(p.delta(n.change,null))}</span></button></li>`})}</ul></section>`}
        <section class="m3-card">${d(`activity`,`Pains on the move`,o`<span class="m3-hint">Share of visitors on that page who hit it</span>`)}
          ${y.length?o`<ul class="m3-list divided sparks">${y.map(n=>{let r=[`rising`,`new`].includes(n.direction),i=[`falling`,`resolved`].includes(n.direction),a=r?`negative`:i?`positive`:`neutral`,c=n.linked_event&&Math.min(n.exposed_visitors.current,n.exposed_visitors.previous)>=40?n.linked_event:null;return o`<li class="m3-list-item">
              <span class="m3-lead tone-${a}">${e(r?`trending-up`:i?`trending-down`:`minus`)}</span>
              <div class="m3-list-text"><div class="m3-list-headline wrap">${n.statement}</div>
                <div class="m3-list-supporting">${e(p.SIGNAL_ICON[n.signal]||`triangle-alert`,`sm`)} ${p.short(n.signal_label||n.signal)}</div>
                ${c?o`<div class="m3-chips-inline"><span class="m3-assist plain">${e(p.KIND_ICON[c.kind]||`flag`,`sm`)}Changed around “${c.label}”, ${p.fmtDate(c.start)} ${t(p.ev(c.claim,{compact:!0}))}</span></div>`:s}</div>
              <span class="m3-spark">${t(p.sparkline(n.weekly,r?`var(--bad)`:i?`var(--good)`:`var(--ink-3)`))}</span>
              <span class="m3-trailing m3-num-stack"><strong>${p.pct(n.current_share)}</strong><span class="m3-hint">was ${p.pct(n.previous_share)}</span></span></li>`})}</ul>`:o`<p class="m3-supporting">No significant changes.</p>`}</section>
      </div>
      <div class="m3-grid-3">
        <section class="m3-card">${d(`search`,`Searches gaining ground`)}
          ${t(p.bars(p.dedupeTerms(m.searches).slice(0,8).map(e=>({...e,label:e.term})),{value:`current`,icon:()=>`search`,tip:e=>`${e.term}: ${e.current} visitors in this period (was ${e.previous})`}))}
          <p class="m3-note">Visitors who searched for it in this period, sorted by growth.</p></section>
        <section class="m3-card">${d(`share-2`,`Channel mix`)}
          <ul class="m3-list dense">${m.channels.map(n=>o`<li class="m3-list-item">
            <span class="m3-lead">${e(p.CHANNEL_ICON[n.channel]||`link`)}</span>
            <div class="m3-list-text"><div class="m3-list-headline">${p.cap(n.channel)}</div></div>
            <span class="m3-trailing m3-num-stack"><strong>${p.pct(n.current_share)}</strong>${t(p.delta(n.change,null))}</span></li>`)}</ul>
          <p class="m3-note">Share of visitors arriving through each channel at least once in this period, so the shares add up to more than 100%.</p></section>
        <section class="m3-card">${d(`list-checks`,`Task success change`,o`<span class="m3-hint">Against the ${m.periods.days} days before</span>`)}
          <ul class="m3-list dense no-lead">${m.tasks.map(e=>o`<li class="m3-list-item">
            <div class="m3-list-text"><div class="m3-list-headline wrap">${e.label}</div></div>
            <span class="m3-trailing m3-num-stack"><strong>${p.pct(e.current)}</strong>${t(p.delta(e.change_points,!0,{points:!0}))}</span></li>`)}</ul></section>
      </div>`}};customElements.define(`uxa-trends`,p);export{p as UxaTrends};