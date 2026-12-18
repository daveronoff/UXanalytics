import{$ as e,G as t,J as n,Q as r,X as i,a,c as o,f as s,i as c,n as l,o as u,r as d,s as f,t as p,u as m}from"../shell.js";import{t as h}from"./api-CQKtp3If.js";import"./outlined-button-DULV-1Ro.js";import"./settings-ui-BOqRB7OF.js";var g={functional:`var(--md-sys-color-primary)`,emotional:`var(--md-sys-color-secondary)`,social:`var(--md-sys-color-outline)`},_={functional:`Getting something done`,emotional:`How it makes them feel`,social:`How it makes them look to others`},v=e=>e.satisfaction>e.importance?`overserved`:e.opportunity>10?`underserved`:`served`,y={underserved:`Underserved`,served:`Appropriately served`,overserved:`Overserved`},b=()=>window.matchMedia(`(max-width: 599px)`).matches;function x(e,t,n,r){let i=Math.max(1,...e.map(e=>e.visitors)),a=e.map((e,a)=>{let o=e.satisfaction/10*t,s=(1-e.importance/10)*n;return{t:e,n:a+1,r:r*(12+16*Math.sqrt(e.visitors/i)),x:o,y:s,px:o,py:s}});for(let e=0;e<60;e++){let e=!1;for(let t=0;t<a.length;t++)for(let n=t+1;n<a.length;n++){let r=a[t],i=a[n],o=i.x-r.x,s=i.y-r.y,c=Math.hypot(o,s)||.01,l=r.r+i.r+2;if(c<l){let t=(l-c)/2,n=o/c,a=s/c;r.x-=n*t,r.y-=a*t,i.x+=n*t,i.y+=a*t,e=!0}}if(a.forEach(e=>{e.x=Math.min(t,Math.max(0,e.x)),e.y=Math.min(n,Math.max(0,e.y))}),!e)break}return a}function S(e,t,r){let o=a();if(!e.length)return n`<p class="m3-supporting">No jobs found in this data.</p>`;let s=b(),c=s?260:640,l=s?300:340,d=x(e,c,l,s?.75:1),f=(e,t)=>`${100*e/t}%`,p=[...new Set(e.map(e=>e.job_dimension))],m=[0,2,4,6,8,10],h={underserved:0,served:0,overserved:0};return e.forEach(e=>{h[v(e)]+=1}),n`<div class="jt" @pointerleave=${()=>r(null)}>
    <div class="jt-y-title" aria-hidden="true">Importance</div>
    <div class="jt-y-ticks" aria-hidden="true">${m.map(e=>n`<span style="bottom:${f(e,10)}">${e}</span>`)}</div>
    <div class="jt-plot" role="group" aria-label=${`Opportunity landscape: ${e.length} jobs. ${h.underserved} underserved, ${h.served} appropriately served, ${h.overserved} overserved.`}>
      <svg class="jt-zones" viewBox="0 0 10 10" preserveAspectRatio="none" aria-hidden="true">
        ${i`<polygon class="z-over" points="0,10 10,10 10,0"/>
          <polygon class="z-under" points="0,0 10,0 0,5"/>
          ${m.map(e=>i`<line class="grid" x1=${e} x2=${e} y1="0" y2="10"/><line class="grid" x1="0" x2="10" y1=${e} y2=${e}/>`)}
          <line class="edge" x1="0" y1="10" x2="10" y2="0"/><line class="edge" x1="0" y1="5" x2="10" y2="0"/>`}
      </svg>
      <span class="jt-zone under" aria-hidden="true">${u(`target`,`sm`)}Underserved <b>${h.underserved}</b></span>
      <span class="jt-zone served" aria-hidden="true">Appropriately served <b>${h.served}</b></span>
      <span class="jt-zone over" aria-hidden="true">Overserved <b>${h.overserved}</b></span>
      ${d.filter(e=>Math.hypot(e.x-e.px,e.y-e.py)>3).map(e=>n`<span class="jt-pin" aria-hidden="true"
          style="left:${f(e.px,c)};top:${f(e.py,l)}"></span>`)}
      <svg class="jt-leaders" viewBox="0 0 ${c} ${l}" preserveAspectRatio="none" aria-hidden="true">
        ${d.filter(e=>Math.hypot(e.x-e.px,e.y-e.py)>3).map(e=>i`<line x1=${e.px} y1=${e.py} x2=${e.x} y2=${e.y}/>`)}
      </svg>
      ${[...d].sort((e,t)=>t.r-e.r).map(e=>{let i=e.t,a=`${e.n}. ${i.label}\n${o.cap(i.job_dimension)} job, ${y[v(i)].toLowerCase()}\nImportance ${i.importance}, satisfaction ${i.satisfaction}, opportunity ${i.opportunity}\n${o.num(i.visitors)} visitors`;return n`<a class="jt-bubble ${t===i.id?`hl`:``} ${t&&t!==i.id?`dim`:``}" href=${`/jobs/${i.id}`} data-tab-link="jobs" data-item=${i.id}
          aria-label=${`${a.replace(/\n/g,`. `)}. Open the job`} data-tip=${a}
          style="left:${f(e.x,c)};top:${f(e.y,l)};--r:${e.r}px;--c:${g[i.job_dimension]||`var(--series-1)`}"
          @pointerenter=${()=>r(i.id)} @focus=${()=>r(i.id)} @blur=${()=>r(null)}>${e.n}</a>`})}
    </div>
    <div class="jt-x-ticks" aria-hidden="true">${m.map(e=>n`<span style="left:${f(e,10)}">${e}</span>`)}</div>
    <div class="jt-x-title" aria-hidden="true">Satisfaction</div>
  </div>
  <div class="jt-legend">
    ${p.map(e=>n`<span class="jt-key" title=${_[e]||``}><i style="--c:${g[e]||`var(--series-1)`}"></i>${o.cap(e)}</span>`)}
    <span class="jt-key zone"><i class="under"></i>Underserved ${h.underserved}</span>
    <span class="jt-key zone"><i class="served"></i>Appropriately served ${h.served}</span>
    <span class="jt-key zone"><i class="over"></i>Overserved ${h.overserved}</span>
    <span class="jt-key size"><i class="s"></i><i class="l"></i>Bubble size: visitors</span>
    <span class="jt-key">${u(`hash`,`sm`)}Number: rank in the list below</span>
  </div>`}function C(e,t){let n=e?.jobs||[];return n.find(e=>e.id===t)||n.find(e=>(e.task_ids||[]).includes(t))}function w(e,t,n){return(e?.tasks)?.some(e=>e.id===t)||!n?t:n.task_ids?.length===1?n.task_ids[0]:null}var T={functional:`Functional`,emotional:`Emotional`,social:`Social`};function E(e,r,i){let o=a(),s=v(e),c=(e.tasks||[]).filter(e=>e.id!==r);return n`<section class="m3-card m3-job-context" style="--c:${g[e.job_dimension]||`var(--series-1)`}">
    ${l(`target`,`The job: ${e.label}`,t)}
    <p class="m3-job-statement">${e.job?.text} ${e.claims?.job?m(o.ev(e.claims.job,{compact:!0})):t}</p>
    <div class="m3-job-meta">
      <span class="m3-job-tag">${u(o.DIM_ICON?.[e.job_dimension]||`wrench`,`sm`)}${T[e.job_dimension]||o.cap(e.job_dimension)}</span>
      <span class="m3-job-tag zone-${s}">${u(s===`underserved`?`target`:s===`overserved`?`trending-down`:`circle-check`,`sm`)}${y[s]}</span>
      <span class="m3-job-fact">Importance ${e.importance}${e.importance_source===`team`?``:` (default)`}</span>
      <span class="m3-job-fact">Satisfaction ${e.satisfaction}</span>
      <span class="m3-job-fact">Opportunity ${Number(e.opportunity).toFixed(1)}</span>
    </div>
    ${c.length||!r&&(e.tasks||[]).length?n`<h3 class="m3-sub">${r?`Other tasks that measure this job`:`Tasks that measure this job`}</h3>
      <ul class="m3-job-tasks" aria-label="Tasks that measure this job">${(r?c:e.tasks).map(e=>n`<li>
        <a class="m3-link" href=${`/jobs/${e.id}`} data-tab-link="jobs" data-item=${e.id}>${e.label}</a>
        <span class="m3-hint">${o.num(e.visitors)} visitors, ${o.pct(e.success_rate)} succeed</span></li>`)}</ul>`:t}
  </section>`}var D=e=>e==null?`–`:e<90?`${Math.round(e)} s`:`${(e/60).toFixed(1)} min`,O=class extends p{constructor(...e){super(...e),this.detail=null,this.error=``,this.loadedFor=``}static{this.properties={...p.properties,detail:{state:!0},error:{state:!0}}}get job(){return C(this.data,this.item)}get taskId(){return w(this.data,this.item,this.job)}updated(){let e=`${this.item}|${this.scope}|${window.uxa?.periodQuery?.()||``}`;e!==this.loadedFor&&(this.loadedFor=e,this.taskId?this.load():this.detail=null)}async load(){let e=[this.scope&&this.scope!==`all`?`persona=${encodeURIComponent(this.scope)}`:``,window.uxa?.periodQuery?.()||``].filter(Boolean).join(`&`),t=e?`?${e}`:``;try{this.detail=await h(`/api/tasks/${encodeURIComponent(this.taskId??``)}${t}`),this.error=``}catch(e){this.detail=null,this.error=e instanceof Error?e.message:String(e)}}render(){let e=(this.data?.tasks)?.find(e=>e.id===this.item)||this.job,r=this.job,i=r?E(r,this.taskId,(e,t)=>this.go(e,`all`,null,t)):t,a=this.detail?.label||(this.taskId?e?.label:r?.label)||`Task`,o=t,s=this.taskId?{tab:`tasks-setup`,item:this.taskId,label:`Change how it's measured`}:r?{tab:`jtbd-setup`,label:`Edit the job`}:null,l=f(a,r?void 0:e?.job?.text,void 0,c(this,`jobs`),{crumbs:[{label:`Jobs to be done`,tab:`jobs`}],studio:s});if(!this.taskId)return n`${o}${l}${i}`;if(this.error)return n`${o}${l}<section class="m3-card m3-banner error">${u(`circle-alert`)}<p>Could not load this task: ${this.error}</p>
      <md-text-button @click=${()=>this.load()}>Try again</md-text-button></section>`;let d=this.detail;return d?n`${o}${l}${i}
      ${d.enough?this.stats(d):t}
      ${this.measured(d)}
      ${d.enough?n`${this.funnel(d)}${this.who(d)}${this.pages(d)}${this.routes(d)}${this.exits(d)}`:n`<section class="m3-card m3-banner">${u(`info`)}<p>Fewer than ${d.k} visitors ${this.scope===`all`?``:`in this persona `}started this task,
          so no numbers are shown. Small groups could point to individual people.</p></section>`}`:n`${o}${l}<p class="m3-supporting">Loading…</p>`}stats(e){let t=a();return s([{icon:`users`,label:`Visitors who started`,value:t.num(e.visitors)},{icon:`circle-check`,label:`Succeeded`,value:t.pct(e.success_rate)},{icon:`layers`,label:`Median pages`,value:String(e.median_steps)},{icon:`clock`,label:`Median time`,value:D(e.median_seconds)},{icon:`triangle-alert`,label:`Friction per attempt`,value:(e.friction_per_attempt??0).toFixed(2)}])}measured(i){let a=i.definition,o=!!r()?.can(`editor`),s=a.success_goals.filter(e=>!(this.data?.trends?.periods?.current?.goals||[]).some(t=>t.goal===e));return n`<section class="m3-card">
      ${l(`target`,`How it's measured`,a.source===`site`?t:n`<span class="m3-hint">Changed in Studio</span>`)}
      <ol class="m3-rules-explained">
        <li><strong>Start.</strong> ${a.text.start}</li>
        ${a.steps.length?n`<li><strong>Steps.</strong> The pages in between, in this order:
          ${a.steps.map((e,t)=>n`<span class="m3-step-words">${t+1}. ${e.label}: ${e.words}</span>`)}</li>`:t}
        <li><strong>Success.</strong> ${a.text.success}</li>
        <li><strong>Counting.</strong> ${a.text.count}</li>
      </ol>
      ${o?n`<details class="m3-exact-rules"><summary>Exact rules (page patterns)</summary>
        <div class="m3-code-list">${a.start.map(e=>n`<span>Start <code>${e}</code></span>`)}
          ${a.steps.map((e,t)=>n`<span>${t+1}. ${e.label} <code>${e.pattern}</code></span>`)}
          ${a.success_pages.map(e=>n`<span>Success <code>${e}</code></span>`)}</div></details>`:t}
      ${o&&s.length?n`<p class="m3-note">${u(`info`,`sm`)} No such goal in Studio › Goals: ${s.map(e=>`“${e}”`).join(`, `)}.
        <a href=${e(`goals`)} data-tab-link="goals">Add it there</a> or change the task.</p>`:t}
    </section>`}mf(e,r){return e.mouseflow?n`<md-text-button class="m3-mf" href=${e.mouseflow} target="_blank" rel="noopener"
      title=${r?`Opens your Mouseflow recordings. Filter them by the visited page ${r}.`:`Opens your Mouseflow recordings`}>
      <span slot="icon">${u(`scan-eye`)}</span>Recordings</md-text-button>`:t}funnel(i){let o=a(),s=i.funnel;return n`<section class="m3-card">
      ${l(`route`,`Steps from start to success`)}
      <ol class="m3-funnel">${s.map((e,r)=>{let a=r===s.length-1;return n`<li class="m3-funnel-step ${a?`success`:``}">
          <div class="m3-funnel-head"><span class="m3-funnel-num">${a?u(`circle-check`,`sm`):r+1}</span>
            <span class="m3-funnel-name">${e.step}</span>
            <span class="m3-trailing">${e.visitors==null?`fewer than ${i.k}`:`${o.num(e.visitors)} visitors`}, ${o.pct(e.share)}</span></div>
          <div class="m3-funnel-bar" role="img" aria-label=${`${e.step}: ${o.pct(e.share)} of the visitors who started`}><span style="width:${Math.max(1,e.share*100)}%"></span></div>
          ${e.struggled!=null||e.signals.length?n`<div class="m3-chips-inline">
            ${e.struggled==null?t:n`<span class="m3-assist plain">${u(`triangle-alert`,`sm`)}${o.pct(e.struggled)} had friction here</span>`}
            ${e.signals.map(e=>n`<span class="m3-assist plain" data-tip=${e.label}>${u(o.SIGNAL_ICON[e.signal]||`triangle-alert`,`sm`)}${o.short?o.short(e.label):e.label} (${e.count})</span>`)}
            ${a?t:this.mf(i,e.pattern)}
          </div>`:t}
          ${!a&&e.dropped?n`<div class="m3-funnel-drop">${u(`log-out`,`sm`)}<span><strong>${o.num(e.dropped)}</strong> stopped here
            (${o.pct(e.drop_share)} of those who got this far)</span></div>`:t}
          ${!a&&e.dropped==null?n`<div class="m3-funnel-drop muted">Fewer than ${i.k} stopped here.</div>`:t}
        </li>`})}</ol>
      <p class="m3-note">Each visitor counts once, at the furthest step reached in order. A visitor who succeeded counts as having passed every step.
        ${s.length<=2?n`No steps are defined yet, so the funnel only shows start and success. The pages and routes below show what people actually do${r()?.can(`editor`)?n`; add steps in <a href=${e(`tasks-setup`,i.id)} data-tab-link="tasks-setup" data-item=${i.id}>Studio › Tasks</a>`:``}.`:t}</p>
    </section>`}who(e){let r=a(),i=window.uxa,o=e.personas;return n`<section class="m3-card">
      ${l(`users`,`Who does it`)}
      ${o.length?n`<ul class="m3-list dense">${o.map(e=>{let a=r.persona(e.id);return n`<li><button class="m3-list-item interactive" data-scope=${e.id} style="--gc:${r.gc(e.group||{})}">
          <span class="m3-lead">${a?m(i.avatar(a,40)):u(`user`)}</span>
          <span class="m3-list-text"><span class="m3-list-headline">${e.alias}, ${e.title}</span>
            <span class="m3-list-supporting">${r.pct(e.share_of_task)} of the people doing this task · ${r.pct(e.share_of_persona)} of this persona try it
              ${e.fits_role?n` · <span class="m3-tag">${u(`badge-check`,`sm`)}Their own job</span>`:t}</span></span>
          <span class="m3-trailing">${m(r.statusFor(e.success_rate))}</span></button></li>`})}</ul>`:n`<p class="m3-supporting">No persona has at least ${e.k} visitors doing this task.</p>`}
      ${e.no_persona?n`<p class="m3-note">${r.num(e.no_persona)} visitors doing it belong to no persona.</p>`:t}
      <p class="m3-note">Counted across all visitors, also when a persona is in focus. The trailing number is each persona's success rate. Choose a persona to see the task through its eyes.</p>
    </section>`}pages(e){let r=a(),i=e.pages;return i.length?n`<section class="m3-card">
      ${l(`file-text`,`Pages people use for it`)}
      <div class="m3-cols-head" aria-hidden="true"><span>Page</span><span>Visitors</span><span>Success</span><span>Friction</span></div>
      <ul class="m3-list divided">${i.map(i=>n`<li class="m3-list-item m3-task-page">
        <div class="m3-list-text"><div class="m3-list-headline">${i.name||i.path}</div>
          <div class="m3-list-supporting">${[i.step?i.step===`Start`?`Start page`:`Step: ${i.step}`:null,i.topic].filter(Boolean).join(` · `)}${i.name&&i.name!==i.path?n` <code class="m3-path-code m3-hint">${i.path}</code>`:t}</div>
          ${i.signals.length?n`<div class="m3-chips-inline">${i.signals.map(e=>n`<span class="m3-assist plain" data-tip=${e.label}>${u(r.SIGNAL_ICON[e.signal]||`triangle-alert`,`sm`)}${r.short?r.short(e.label):e.label} (${e.count})</span>`)}${this.mf(e,i.path)}</div>`:t}</div>
        <span class="m3-metric" data-label="Visitors">${r.num(i.visitors)}</span>
        <span class="m3-metric" data-label="Success">${m(r.statusFor(i.success_rate))}</span>
        <span class="m3-metric" data-label="Friction">${i.struggled==null?`–`:r.pct(i.struggled)}</span>
      </li>`)}</ul>
      <p class="m3-note">Success: share of visitors on this page whose attempt succeeded. Friction: share who hit a friction signal on it. Pages with fewer than ${e.k} visitors are left out.</p>
    </section>`:t}routes(e){let r=a(),i=e.paths;return i.length?n`<section class="m3-card">
      ${l(`workflow`,`Most common routes`)}
      <ul class="m3-list divided">${i.map(e=>n`<li class="m3-list-item">
        <div class="m3-list-text"><div class="m3-route">${e.pages.map((e,r)=>n`${r?u(`arrow-right`,`sm`):t}<span>${e}</span>`)}</div>
          <div class="m3-list-supporting">${r.num(e.visitors)} visitors, ${r.pct(e.share)}</div></div>
        <span class="m3-trailing">${m(r.statusFor(e.success_rate))}</span></li>`)}</ul>
      <p class="m3-note">Pages grouped by topic from Page mapping, from the start page to success or the end of the visit.</p>
    </section>`:t}exits(e){let r=a(),i=e.exits;return i.length?n`<section class="m3-card">
      ${l(`log-out`,`Where unsuccessful visits ended`)}
      <ul class="m3-list dense">${i.map(i=>n`<li class="m3-list-item">
        <span class="m3-lead">${u(`log-out`,`sm`)}</span>
        <div class="m3-list-text"><div class="m3-list-headline">${i.name||i.path}</div>${i.name&&i.name!==i.path?n`<div class="m3-list-supporting"><code class="m3-path-code">${i.path}</code></div>`:t}</div>
        <span class="m3-trailing m3-row-actions">${r.num(i.visitors)} visitors${this.mf(e,i.path)}</span></li>`)}</ul>
    </section>`:t}};customElements.define(`uxa-task-detail`,O);var k=class extends p{constructor(...e){super(...e),this.hl=null}static{this.properties={...p.properties,hl:{state:!0}}}render(){let e=this.data;if(!e)return t;if(this.item)return n`<uxa-task-detail .data=${e} .scope=${this.scope} .item=${this.item}></uxa-task-detail>`;let r=a(),i=e.jobs??e.tasks,s=i[0]&&i[0].claims,p=Object.fromEntries(e.trends.tasks.map(e=>[e.id,e]));return n`
      ${f(`Jobs to be done`,`${o(e,!1)}. Choose a job to see its steps, how it is measured and who does it.`,d(this,`jobs`),c(this,`jobs`))}
      <section class="m3-card">${l(`chart-line`,`Opportunity landscape`,n`${s?m(r.ev(s.importance)):t}`)}
        ${S(i,this.hl,e=>{this.hl=e})}
        <p class="m3-note"><strong>Opportunity = importance + max(importance − satisfaction, 0).</strong>
          Importance: how much the job matters to the people who do it, rated 1 to 10 by your team (an assumption until a survey confirms it; unrated jobs sit in the middle of the scale).
          Satisfaction: observed task success in this period, 0 to 10. How many people try a job doesn't change its importance; it shows as the bubble size.
          Underserved: opportunity above 10. Overserved: satisfaction above importance.</p></section>
      <section class="m3-card">${l(`list-checks`,`Jobs, most opportunity first`,s?m(r.ev(s.success,{compact:!0})):t)}
        <div class="m3-cols-head" aria-hidden="true"><span>Job</span><span>Visitors</span><span>Success</span><span>Change</span><span>Opportunity</span></div>
        <ul class="m3-list divided">${i.map((e,i)=>n`<li class="m3-list-item m3-job ${this.hl===e.id?`hl`:``}"
          @pointerenter=${()=>{this.hl=e.id}} @pointerleave=${()=>{this.hl=null}}>
          <span class="m3-lead jt-num" style="--c:${g[e.job_dimension]||`var(--series-1)`}" aria-label=${`Rank ${i+1}`}>${i+1}</span>
          <div class="m3-list-text">
            <div class="m3-list-headline"><a class="m3-link" href=${`/jobs/${e.id}`} data-tab-link="jobs" data-item=${e.id}>${e.label}</a></div>
            <div class="m3-list-supporting">${e.job.text} ${m(r.ev(e.claims.job,{compact:!0}))}</div>
            ${(e.tasks?.length??0)>1?n`<ul class="m3-job-tasks" aria-label=${`Tasks that measure ${e.label}`}>${e.tasks.map(e=>n`<li>
              <a class="m3-link" href=${`/jobs/${e.id}`} data-tab-link="jobs" data-item=${e.id}>${e.label}</a>
              <span class="m3-hint">${r.num(e.visitors)} visitors, ${r.pct(e.success_rate)} succeed</span></li>`)}</ul>`:t}
            <div class="m3-job-meta">
              <span class="m3-job-tag">${u(r.DIM_ICON[e.job_dimension]||`wrench`,`sm`)}${r.cap(e.job_dimension)}</span>
              <span class="m3-job-tag zone-${v(e)}">${u(v(e)===`underserved`?`target`:v(e)===`overserved`?`trending-down`:`circle-check`,`sm`)}${y[v(e)]}</span>
              ${e.success_drivers.length?n`<span class="m3-job-fact" data-tip=${`Success more likely after: ${e.success_drivers.map(e=>e.topic).join(`, `)}`}>Success after <b>${e.success_drivers[0].topic}</b>${e.success_drivers.length>1?` +${e.success_drivers.length-1}`:``}</span>`:t}
              ${e.top_exit_pages.length?n`<span class="m3-job-fact" data-tip=${`Most leave from: ${e.top_exit_pages.slice(0,3).map(e=>`${e.name||e.url} (${e.url})`).join(`, `)}`}>Top exit: <b>${e.top_exit_pages[0].name||e.top_exit_pages[0].url}</b></span>`:t}
              ${e.failing_visitors?n`<span class="m3-job-fact" data-tip="Visitors who started the job and didn't succeed in this period.">${r.num(e.failing_visitors)} didn't succeed</span>`:t}
              <span class="m3-job-fact" data-tip=${e.importance_source===`team`?`Importance rated by your team`:`Not rated yet: counts as 5 of 10`}>Importance ${e.importance}${e.importance_source===`team`?``:` (default)`}</span>
            </div>
          </div>
          <span class="m3-metric" data-label="Visitors">${r.num(e.visitors)}</span>
          <span class="m3-metric" data-label="Success">${m(r.statusFor(e.success_rate))}</span>
          <span class="m3-metric" data-label="Change">${p[e.id]?m(r.delta(p[e.id].change_points,!0,{points:!0})):`–`}</span>
          <span class="m3-metric strong" data-label="Opportunity">${Number(e.opportunity).toFixed(1)}</span>
        </li>`)}</ul></section>`}};customElements.define(`uxa-jobs`,k);export{k as UxaJobs};