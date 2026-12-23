import{$ as e,W as t,Y as n,Z as r,a as i,c as a,f as o,i as s,l as c,o as l,q as u,r as d,s as f,t as p,u as m}from"../shell.js";import{t as h}from"./api-CQKtp3If.js";import"./outlined-button-BwwJKQM8.js";import"./settings-ui-B02GAM5x.js";var g={functional:`var(--md-sys-color-primary)`,emotional:`var(--md-sys-color-secondary)`,social:`var(--md-sys-color-outline)`},_={functional:`Getting something done`,emotional:`How it makes them feel`,social:`How it makes them look to others`},v=e=>e.satisfaction>e.importance?`overserved`:e.opportunity>10?`underserved`:`served`,y={underserved:`Underserved`,served:`Appropriately served`,overserved:`Overserved`},b=()=>window.matchMedia(`(max-width: 599px)`).matches;function x(e,t,n,r){let i=Math.max(1,...e.map(e=>e.visitors)),a=e.map((e,a)=>{let o=e.satisfaction/10*t,s=(1-e.importance/10)*n;return{t:e,n:a+1,r:r*(12+16*Math.sqrt(e.visitors/i)),x:o,y:s,px:o,py:s}});for(let e=0;e<60;e++){let e=!1;for(let t=0;t<a.length;t++)for(let n=t+1;n<a.length;n++){let r=a[t],i=a[n],o=i.x-r.x,s=i.y-r.y,c=Math.hypot(o,s)||.01,l=r.r+i.r+2;if(c<l){let t=(l-c)/2,n=o/c,a=s/c;r.x-=n*t,r.y-=a*t,i.x+=n*t,i.y+=a*t,e=!0}}if(a.forEach(e=>{e.x=Math.min(t,Math.max(0,e.x)),e.y=Math.min(n,Math.max(0,e.y))}),!e)break}return a}function S(e,t,r){let i=l();if(!e.length)return u`<p class="m3-supporting">No jobs found in this data.</p>`;let a=b(),o=a?260:640,s=a?300:340,c=x(e,o,s,a?.75:1),d=(e,t)=>`${100*e/t}%`,p=[...new Set(e.map(e=>e.job_dimension))],m=[0,2,4,6,8,10],h={underserved:0,served:0,overserved:0};return e.forEach(e=>{h[v(e)]+=1}),u`<div class="jt" @pointerleave=${()=>r(null)}>
    <div class="jt-y-title" aria-hidden="true">Importance</div>
    <div class="jt-y-ticks" aria-hidden="true">${m.map(e=>u`<span style="bottom:${d(e,10)}">${e}</span>`)}</div>
    <div class="jt-plot" role="group" aria-label=${`Opportunity landscape: ${e.length} jobs. ${h.underserved} underserved, ${h.served} appropriately served, ${h.overserved} overserved.`}>
      <svg class="jt-zones" viewBox="0 0 10 10" preserveAspectRatio="none" aria-hidden="true">
        ${n`<polygon class="z-over" points="0,10 10,10 10,0"/>
          <polygon class="z-under" points="0,0 10,0 0,5"/>
          ${m.map(e=>n`<line class="grid" x1=${e} x2=${e} y1="0" y2="10"/><line class="grid" x1="0" x2="10" y1=${e} y2=${e}/>`)}
          <line class="edge" x1="0" y1="10" x2="10" y2="0"/><line class="edge" x1="0" y1="5" x2="10" y2="0"/>`}
      </svg>
      <span class="jt-zone under" aria-hidden="true">${f(`target`,`sm`)}Underserved <b>${h.underserved}</b></span>
      <span class="jt-zone served" aria-hidden="true">Appropriately served <b>${h.served}</b></span>
      <span class="jt-zone over" aria-hidden="true">Overserved <b>${h.overserved}</b></span>
      ${c.filter(e=>Math.hypot(e.x-e.px,e.y-e.py)>3).map(e=>u`<span class="jt-pin" aria-hidden="true"
          style="left:${d(e.px,o)};top:${d(e.py,s)}"></span>`)}
      <svg class="jt-leaders" viewBox="0 0 ${o} ${s}" preserveAspectRatio="none" aria-hidden="true">
        ${c.filter(e=>Math.hypot(e.x-e.px,e.y-e.py)>3).map(e=>n`<line x1=${e.px} y1=${e.py} x2=${e.x} y2=${e.y}/>`)}
      </svg>
      ${[...c].sort((e,t)=>t.r-e.r).map(e=>{let n=e.t,a=`${e.n}. ${n.label}\n${i.cap(n.job_dimension)} job, ${y[v(n)].toLowerCase()}\nImportance ${n.importance}, satisfaction ${n.satisfaction}, opportunity ${n.opportunity}\n${i.num(n.visitors)} visitors`;return u`<a class="jt-bubble ${t===n.id?`hl`:``} ${t&&t!==n.id?`dim`:``}" href=${`/jobs/${n.id}`} data-tab-link="jobs" data-item=${n.id}
          aria-label=${`${a.replace(/\n/g,`. `)}. Open the job`} data-tip=${a}
          style="left:${d(e.x,o)};top:${d(e.y,s)};--r:${e.r}px;--c:${g[n.job_dimension]||`var(--series-1)`}"
          @pointerenter=${()=>r(n.id)} @focus=${()=>r(n.id)} @blur=${()=>r(null)}>${e.n}</a>`})}
    </div>
    <div class="jt-x-ticks" aria-hidden="true">${m.map(e=>u`<span style="left:${d(e,10)}">${e}</span>`)}</div>
    <div class="jt-x-title" aria-hidden="true">Satisfaction</div>
  </div>
  <div class="jt-legend">
    ${p.map(e=>u`<span class="jt-key" title=${_[e]||``}><i style="--c:${g[e]||`var(--series-1)`}"></i>${i.cap(e)}</span>`)}
    <span class="jt-key zone"><i class="under"></i>Underserved ${h.underserved}</span>
    <span class="jt-key zone"><i class="served"></i>Appropriately served ${h.served}</span>
    <span class="jt-key zone"><i class="over"></i>Overserved ${h.overserved}</span>
    <span class="jt-key size"><i class="s"></i><i class="l"></i>Bubble size: visitors</span>
    <span class="jt-key">${f(`hash`,`sm`)}Number: rank in the list below</span>
  </div>`}function C(e,t){let n=e?.jobs||[];return n.find(e=>e.id===t)||n.find(e=>(e.task_ids||[]).includes(t))}function w(e,t,n){return(e?.tasks)?.some(e=>e.id===t)||!n?t:n.task_ids?.length===1?n.task_ids[0]:null}var T={functional:`Functional`,emotional:`Emotional`,social:`Social`};function E(e,n,r=!1){let i=l(),a=v(e),o=(e.tasks||[]).filter(e=>e.id!==n);return u`<section class="m3-card m3-job-context" style="--c:${g[e.job_dimension]||`var(--series-1)`}">
    ${d(`target`,`The job: ${e.label}`,t)}
    <p class="m3-job-statement">${e.job?.text} ${e.claims?.job?m(i.ev(e.claims.job,{compact:!0})):t}</p>
    <div class="m3-job-meta">
      <span class="m3-job-tag">${f(i.DIM_ICON?.[e.job_dimension]||`wrench`,`sm`)}${T[e.job_dimension]||i.cap(e.job_dimension)}</span>
      ${r?t:u`<span class="m3-job-tag zone-${a}">${f(a===`underserved`?`target`:a===`overserved`?`trending-down`:`circle-check`,`sm`)}${y[a]}</span>`}
      <span class="m3-job-fact">Importance ${e.importance}${e.importance_source===`team`?``:` (default)`}</span>
      ${r?t:u`<span class="m3-job-fact">Satisfaction ${e.satisfaction}</span>
      <span class="m3-job-fact">Opportunity ${Number(e.opportunity).toFixed(1)}</span>`}
    </div>
    ${r&&!n?u`<p class="m3-note">Too few visitors in this audience do this job, so no numbers are shown.</p>`:t}
    ${o.length||!n&&(e.tasks||[]).length?u`<h3 class="m3-sub">${n?`Other tasks that measure this job`:`Tasks that measure this job`}</h3>
      <ul class="m3-job-tasks" aria-label="Tasks that measure this job">${(n?o:e.tasks).map(e=>u`<li>
        <a class="m3-link" href=${`/jobs/${e.id}`} data-tab-link="jobs" data-item=${e.id}>${e.label}</a>
        ${r?t:u`<span class="m3-hint">${i.num(e.visitors)} visitors, ${i.pct(e.success_rate)} succeed</span>`}</li>`)}</ul>`:t}
  </section>`}var D=e=>e==null?`–`:e<90?`${Math.round(e)} s`:`${(e/60).toFixed(1)} min`,O=class extends p{constructor(...e){super(...e),this.detail=null,this.error=``,this.loadedFor=``}static{this.properties={...p.properties,detail:{state:!0},error:{state:!0}}}get ownJob(){return C(this.data,this.item)}get job(){return this.ownJob||C(r()?.data(),this.item)}get taskId(){return w(this.data,this.item,this.job)}updated(){let e=`${this.item}|${this.scope}|${window.uxa?.periodQuery?.()||``}`;e!==this.loadedFor&&(this.loadedFor=e,this.taskId?this.load():this.detail=null)}async load(){let e=[this.scope&&this.scope!==`all`?`persona=${encodeURIComponent(this.scope)}`:``,window.uxa?.periodQuery?.()||``].filter(Boolean).join(`&`),t=e?`?${e}`:``;try{this.detail=await h(`/api/tasks/${encodeURIComponent(this.taskId??``)}${t}`),this.error=``}catch(e){this.detail=null,this.error=e instanceof Error?e.message:String(e)}}render(){let e=(this.data?.tasks)?.find(e=>e.id===this.item)||this.job,n=this.job,r=n?E(n,this.taskId,!this.ownJob):t,o=this.detail?.label||(this.taskId?e?.label:n?.label)||`Task`,s=t,c=this.taskId?{tab:`tasks-setup`,item:this.taskId,label:`Change how it's measured`}:n?{tab:`jtbd-setup`,label:`Edit the job`}:null,l=a(o,n?void 0:e?.job?.text,void 0,i(this,`jobs`),{crumbs:[{label:`Jobs to be done`,tab:`jobs`}],studio:c});if(!this.taskId)return u`${s}${l}${r}`;if(this.error)return u`${s}${l}<section class="m3-card m3-banner error">${f(`circle-alert`)}<p>Could not load this task: ${this.error}</p>
      <md-text-button @click=${()=>this.load()}>Try again</md-text-button></section>`;let d=this.detail;return d?u`${s}${l}${r}
      ${d.enough?this.stats(d):t}
      ${this.measured(d)}
      ${d.enough?u`${this.funnel(d)}${this.who(d)}${this.pages(d)}${this.routes(d)}${this.exits(d)}`:u`<section class="m3-card m3-banner">${f(`info`)}<p>Fewer than ${d.k} visitors ${this.scope===`all`?``:`in this persona `}started this task,
          so no numbers are shown. Small groups could point to individual people.</p></section>`}`:u`${s}${l}<p class="m3-supporting">Loading…</p>`}stats(e){let t=l();return o([{icon:`users`,label:`Visitors who started`,value:t.num(e.visitors)},{icon:`circle-check`,label:`Succeeded`,value:t.pct(e.success_rate)},{icon:`layers`,label:`Median pages`,value:String(e.median_steps)},{icon:`clock`,label:`Median time`,value:D(e.median_seconds)},{icon:`triangle-alert`,label:`Friction per attempt`,value:(e.friction_per_attempt??0).toFixed(2)}])}measured(n){let i=n.definition,a=!!r()?.can(`editor`),o=i.success_goals.filter(e=>!(this.data?.trends?.periods?.current?.goals||[]).some(t=>t.goal===e));return u`<section class="m3-card">
      ${d(`target`,`How it's measured`,i.source===`site`?t:u`<span class="m3-hint">Changed in Studio</span>`)}
      <ol class="m3-rules-explained">
        <li><strong>Start.</strong> ${i.text.start}</li>
        ${i.steps.length?u`<li><strong>Steps.</strong> The pages in between, in this order:
          ${i.steps.map((e,t)=>u`<span class="m3-step-words">${t+1}. ${e.label}: ${e.words}</span>`)}</li>`:t}
        <li><strong>Success.</strong> ${i.text.success}</li>
        <li><strong>Counting.</strong> ${i.text.count}</li>
      </ol>
      ${a?u`<details class="m3-exact-rules"><summary>Exact rules (page patterns)</summary>
        <div class="m3-code-list">${i.start.map(e=>u`<span>Start <code>${e}</code></span>`)}
          ${i.steps.map((e,t)=>u`<span>${t+1}. ${e.label} <code>${e.pattern}</code></span>`)}
          ${i.success_pages.map(e=>u`<span>Success <code>${e}</code></span>`)}</div></details>`:t}
      ${a&&o.length?u`<p class="m3-note">${f(`info`,`sm`)} No such goal in Studio › Goals: ${o.map(e=>`“${e}”`).join(`, `)}.
        <a href=${e(`goals`)} data-tab-link="goals">Add it there</a> or change the task.</p>`:t}
    </section>`}mf(e,n){return e.mouseflow?u`<md-text-button class="m3-mf" href=${e.mouseflow} target="_blank" rel="noopener"
      title=${n?`Opens your Mouseflow recordings. Filter them by the visited page ${n}.`:`Opens your Mouseflow recordings`}>
      <span slot="icon">${f(`scan-eye`)}</span>Recordings</md-text-button>`:t}funnel(n){let i=l(),a=n.funnel;return u`<section class="m3-card">
      ${d(`route`,`Steps from start to success`)}
      <ol class="m3-funnel">${a.map((e,r)=>{let o=r===a.length-1;return u`<li class="m3-funnel-step ${o?`success`:``}">
          <div class="m3-funnel-head"><span class="m3-funnel-num">${o?f(`circle-check`,`sm`):r+1}</span>
            <span class="m3-funnel-name">${e.step}</span>
            <span class="m3-trailing">${e.visitors==null?`fewer than ${n.k}`:`${i.num(e.visitors)} visitors`}, ${i.pct(e.share)}</span></div>
          <div class="m3-funnel-bar" role="img" aria-label=${`${e.step}: ${i.pct(e.share)} of the visitors who started`}><span style="width:${Math.max(1,e.share*100)}%"></span></div>
          ${e.struggled!=null||e.signals.length?u`<div class="m3-chips-inline">
            ${e.struggled==null?t:u`<span class="m3-assist plain">${f(`triangle-alert`,`sm`)}${i.pct(e.struggled)} had friction here</span>`}
            ${e.signals.map(e=>u`<span class="m3-assist plain" data-tip=${e.label}>${f(i.SIGNAL_ICON[e.signal]||`triangle-alert`,`sm`)}${i.short?i.short(e.label):e.label} (${e.count})</span>`)}
            ${o?t:this.mf(n,e.pattern)}
          </div>`:t}
          ${!o&&e.dropped?u`<div class="m3-funnel-drop">${f(`log-out`,`sm`)}<span><strong>${i.num(e.dropped)}</strong> stopped here
            (${i.pct(e.drop_share)} of those who got this far)</span></div>`:t}
          ${!o&&e.dropped==null?u`<div class="m3-funnel-drop muted">Fewer than ${n.k} stopped here.</div>`:t}
        </li>`})}</ol>
      <p class="m3-note">Each visitor counts once, at the furthest step reached in order. A visitor who succeeded counts as having passed every step.
        ${a.length<=2?u`No steps are defined yet, so the funnel only shows start and success. The pages and routes below show what people actually do${r()?.can(`editor`)?u`; add steps in <a href=${e(`tasks-setup`,n.id)} data-tab-link="tasks-setup" data-item=${n.id}>Studio › Tasks</a>`:``}.`:t}</p>
    </section>`}who(e){let n=l(),r=window.uxa,i=e.personas;return u`<section class="m3-card">
      ${d(`users`,`Who does it`)}
      ${i.length?u`<ul class="m3-list dense">${i.map(e=>{let i=n.persona(e.id);return u`<li><button class="m3-list-item interactive" data-scope=${e.id} style="--gc:${n.gc(e.group||{})}">
          <span class="m3-lead">${i?m(r.avatar(i,40)):f(`user`)}</span>
          <span class="m3-list-text"><span class="m3-list-headline">${e.alias}, ${e.title}</span>
            <span class="m3-list-supporting">${n.pct(e.share_of_task)} of the people doing this task · ${n.pct(e.share_of_persona)} of this persona try it
              ${e.fits_role?u` · <span class="m3-tag">${f(`badge-check`,`sm`)}Their own job</span>`:t}</span></span>
          <span class="m3-trailing">${m(n.statusFor(e.success_rate))}</span></button></li>`})}</ul>`:u`<p class="m3-supporting">No persona has at least ${e.k} visitors doing this task.</p>`}
      ${e.no_persona?u`<p class="m3-note">${n.num(e.no_persona)} visitors doing it belong to no persona.</p>`:t}
      <p class="m3-note">Counted across all visitors, also when a persona is in focus. The trailing number is each persona's success rate. Choose a persona to see the task through its eyes.</p>
    </section>`}pages(e){let n=l(),r=e.pages;return r.length?u`<section class="m3-card">
      ${d(`file-text`,`Pages people use for it`)}
      <div class="m3-cols-head" aria-hidden="true"><span>Page</span><span>Visitors</span><span>Success</span><span>Friction</span></div>
      <ul class="m3-list divided">${r.map(r=>u`<li class="m3-list-item m3-task-page">
        <div class="m3-list-text"><div class="m3-list-headline">${r.name||r.path}</div>
          <div class="m3-list-supporting">${[r.step?r.step===`Start`?`Start page`:`Step: ${r.step}`:null,r.topic].filter(Boolean).join(` · `)}${r.name&&r.name!==r.path?u` <code class="m3-path-code m3-hint">${r.path}</code>`:t}</div>
          ${r.signals.length?u`<div class="m3-chips-inline">${r.signals.map(e=>u`<span class="m3-assist plain" data-tip=${e.label}>${f(n.SIGNAL_ICON[e.signal]||`triangle-alert`,`sm`)}${n.short?n.short(e.label):e.label} (${e.count})</span>`)}${this.mf(e,r.path)}</div>`:t}</div>
        <span class="m3-metric" data-label="Visitors">${n.num(r.visitors)}</span>
        <span class="m3-metric" data-label="Success">${m(n.statusFor(r.success_rate))}</span>
        <span class="m3-metric" data-label="Friction">${r.struggled==null?`–`:n.pct(r.struggled)}</span>
      </li>`)}</ul>
      <p class="m3-note">Success: share of visitors on this page whose attempt succeeded. Friction: share who hit a friction signal on it. Pages with fewer than ${e.k} visitors are left out.</p>
    </section>`:t}routes(e){let n=l(),r=e.paths;return r.length?u`<section class="m3-card">
      ${d(`workflow`,`Most common routes`)}
      <ul class="m3-list divided">${r.map(e=>u`<li class="m3-list-item">
        <div class="m3-list-text"><div class="m3-route">${e.pages.map((e,n)=>u`${n?f(`arrow-right`,`sm`):t}<span>${e}</span>`)}</div>
          <div class="m3-list-supporting">${n.num(e.visitors)} visitors, ${n.pct(e.share)}</div></div>
        <span class="m3-trailing">${m(n.statusFor(e.success_rate))}</span></li>`)}</ul>
      <p class="m3-note">Pages grouped by topic from Page mapping, from the start page to success or the end of the visit.</p>
    </section>`:t}exits(e){let n=l(),r=e.exits;return r.length?u`<section class="m3-card">
      ${d(`log-out`,`Where unsuccessful visits ended`)}
      <ul class="m3-list dense">${r.map(r=>u`<li class="m3-list-item">
        <span class="m3-lead">${f(`log-out`,`sm`)}</span>
        <div class="m3-list-text"><div class="m3-list-headline">${r.name||r.path}</div>${r.name&&r.name!==r.path?u`<div class="m3-list-supporting"><code class="m3-path-code">${r.path}</code></div>`:t}</div>
        <span class="m3-trailing m3-row-actions">${n.num(r.visitors)} visitors${this.mf(e,r.path)}</span></li>`)}</ul>
    </section>`:t}};customElements.define(`uxa-task-detail`,O);var k=class extends p{constructor(...e){super(...e),this.hl=null}static{this.properties={...p.properties,hl:{state:!0}}}render(){let e=this.data;if(!e)return t;if(this.item)return u`<uxa-task-detail .data=${e} .scope=${this.scope} .item=${this.item}></uxa-task-detail>`;let n=l(),r=e.jobs??e.tasks,o=r[0]&&r[0].claims,p=Object.fromEntries(e.trends.tasks.map(e=>[e.id,e]));return u`
      ${a(`Jobs to be done`,`${c(e,!1)}. Choose a job to see its steps, how it is measured and who does it.`,s(this,`jobs`),i(this,`jobs`))}
      <section class="m3-card">${d(`chart-line`,`Opportunity landscape`,u`${o?m(n.ev(o.importance)):t}`)}
        ${S(r,this.hl,e=>{this.hl=e})}
        <p class="m3-note"><strong>Opportunity = importance + max(importance − satisfaction, 0).</strong>
          Importance: how much the job matters to the people who do it, rated 1 to 10 by your team (an assumption until a survey confirms it; unrated jobs sit in the middle of the scale).
          Satisfaction: observed task success in this period, 0 to 10. How many people try a job doesn't change its importance; it shows as the bubble size.
          Underserved: opportunity above 10. Overserved: satisfaction above importance.</p></section>
      <section class="m3-card">${d(`list-checks`,`Jobs, most opportunity first`,o?m(n.ev(o.success,{compact:!0})):t)}
        <div class="m3-cols-head" aria-hidden="true"><span>Job</span><span>Visitors</span><span>Success</span><span>Change</span><span>Opportunity</span></div>
        <ul class="m3-list divided">${r.map((e,r)=>u`<li class="m3-list-item m3-job ${this.hl===e.id?`hl`:``}"
          @pointerenter=${()=>{this.hl=e.id}} @pointerleave=${()=>{this.hl=null}}>
          <span class="m3-lead jt-num" style="--c:${g[e.job_dimension]||`var(--series-1)`}" aria-label=${`Rank ${r+1}`}>${r+1}</span>
          <div class="m3-list-text">
            <div class="m3-list-headline"><a class="m3-link" href=${`/jobs/${e.id}`} data-tab-link="jobs" data-item=${e.id}>${e.label}</a></div>
            <div class="m3-list-supporting">${e.job.text} ${m(n.ev(e.claims.job,{compact:!0}))}</div>
            ${(e.tasks?.length??0)>1?u`<ul class="m3-job-tasks" aria-label=${`Tasks that measure ${e.label}`}>${e.tasks.map(e=>u`<li>
              <a class="m3-link" href=${`/jobs/${e.id}`} data-tab-link="jobs" data-item=${e.id}>${e.label}</a>
              <span class="m3-hint">${n.num(e.visitors)} visitors, ${n.pct(e.success_rate)} succeed</span></li>`)}</ul>`:t}
            <div class="m3-job-meta">
              <span class="m3-job-tag">${f(n.DIM_ICON[e.job_dimension]||`wrench`,`sm`)}${n.cap(e.job_dimension)}</span>
              <span class="m3-job-tag zone-${v(e)}">${f(v(e)===`underserved`?`target`:v(e)===`overserved`?`trending-down`:`circle-check`,`sm`)}${y[v(e)]}</span>
              ${e.success_drivers.length?u`<span class="m3-job-fact" data-tip=${`Success more likely after: ${e.success_drivers.map(e=>e.topic).join(`, `)}`}>Success after <b>${e.success_drivers[0].topic}</b>${e.success_drivers.length>1?` +${e.success_drivers.length-1}`:``}</span>`:t}
              ${e.top_exit_pages.length?u`<span class="m3-job-fact" data-tip=${`Most leave from: ${e.top_exit_pages.slice(0,3).map(e=>`${e.name||e.url} (${e.url})`).join(`, `)}`}>Top exit: <b>${e.top_exit_pages[0].name||e.top_exit_pages[0].url}</b></span>`:t}
              ${e.failing_visitors?u`<span class="m3-job-fact" data-tip="Visitors who started the job and didn't succeed in this period.">${n.num(e.failing_visitors)} didn't succeed</span>`:t}
              <span class="m3-job-fact" data-tip=${e.importance_source===`team`?`Importance rated by your team`:`Not rated yet: counts as 5 of 10`}>Importance ${e.importance}${e.importance_source===`team`?``:` (default)`}</span>
            </div>
          </div>
          <span class="m3-metric" data-label="Visitors">${n.num(e.visitors)}</span>
          <span class="m3-metric" data-label="Success">${m(n.statusFor(e.success_rate))}</span>
          <span class="m3-metric" data-label="Change">${p[e.id]?m(n.delta(p[e.id].change_points,!0,{points:!0})):`–`}</span>
          <span class="m3-metric strong" data-label="Opportunity">${Number(e.opportunity).toFixed(1)}</span>
        </li>`)}</ul></section>`}};customElements.define(`uxa-jobs`,k);export{k as UxaJobs};