import{C as e,E as t,O as n,S as r,T as i,_ as a,b as o,dt as s,h as c,ht as l,lt as u,ot as d,pt as f,w as p,x as m,y as h}from"../shell.js";import"./outlined-button-D3yGoJ2V.js";import"./settings-ui-DhwqQWHI.js";var g={functional:`var(--md-sys-color-primary)`,emotional:`var(--md-sys-color-secondary)`,social:`var(--md-sys-color-outline)`},_={functional:`Getting something done`,emotional:`How it makes them feel`,social:`How it makes them look to others`},v=e=>e.satisfaction>e.importance?`overserved`:e.opportunity>10?`underserved`:`served`,y={underserved:`Underserved`,served:`Appropriately served`,overserved:`Overserved`},b=()=>window.matchMedia(`(max-width: 599px)`).matches;function x(e,t,n,r){let i=Math.max(1,...e.map(e=>e.visitors)),a=e.map((e,a)=>{let o=e.satisfaction/10*t,s=(1-e.importance/10)*n;return{t:e,n:a+1,r:r*(12+16*Math.sqrt(e.visitors/i)),x:o,y:s,px:o,py:s}});for(let e=0;e<60;e++){let e=!1;for(let t=0;t<a.length;t++)for(let n=t+1;n<a.length;n++){let r=a[t],i=a[n],o=i.x-r.x,s=i.y-r.y,c=Math.hypot(o,s)||.01,l=r.r+i.r+2;if(c<l){let t=(l-c)/2,n=o/c,a=s/c;r.x-=n*t,r.y-=a*t,i.x+=n*t,i.y+=a*t,e=!0}}if(a.forEach(e=>{e.x=Math.min(t,Math.max(0,e.x)),e.y=Math.min(n,Math.max(0,e.y))}),!e)break}return a}function S(t,n,i){let a=r();if(!t.length)return u`<p class="m3-supporting">No jobs found in this data.</p>`;let o=b(),c=o?260:640,l=o?300:340,d=x(t,c,l,o?.75:1),f=(e,t)=>`${100*e/t}%`,p=[...new Set(t.map(e=>e.job_dimension))],m=[0,2,4,6,8,10],h={underserved:0,served:0,overserved:0};return t.forEach(e=>{h[v(e)]+=1}),u`<div class="jt" @pointerleave=${()=>i(null)}>
    <div class="jt-y-title" aria-hidden="true">Importance</div>
    <div class="jt-y-ticks" aria-hidden="true">${m.map(e=>u`<span style="bottom:${f(e,10)}">${e}</span>`)}</div>
    <div class="jt-plot" role="group" aria-label=${`Opportunity landscape: ${t.length} jobs. ${h.underserved} underserved, ${h.served} appropriately served, ${h.overserved} overserved.`}>
      <svg class="jt-zones" viewBox="0 0 10 10" preserveAspectRatio="none" aria-hidden="true">
        ${s`<polygon class="z-over" points="0,10 10,10 10,0"/>
          <polygon class="z-under" points="0,0 10,0 0,5"/>
          ${m.map(e=>s`<line class="grid" x1=${e} x2=${e} y1="0" y2="10"/><line class="grid" x1="0" x2="10" y1=${e} y2=${e}/>`)}
          <line class="edge" x1="0" y1="10" x2="10" y2="0"/><line class="edge" x1="0" y1="5" x2="10" y2="0"/>`}
      </svg>
      <span class="jt-zone under" aria-hidden="true">${e(`target`,`sm`)}Underserved <b>${h.underserved}</b></span>
      <span class="jt-zone served" aria-hidden="true">Appropriately served <b>${h.served}</b></span>
      <span class="jt-zone over" aria-hidden="true">Overserved <b>${h.overserved}</b></span>
      ${d.filter(e=>Math.hypot(e.x-e.px,e.y-e.py)>3).map(e=>u`<span class="jt-pin" aria-hidden="true"
          style="left:${f(e.px,c)};top:${f(e.py,l)}"></span>`)}
      <svg class="jt-leaders" viewBox="0 0 ${c} ${l}" preserveAspectRatio="none" aria-hidden="true">
        ${d.filter(e=>Math.hypot(e.x-e.px,e.y-e.py)>3).map(e=>s`<line x1=${e.px} y1=${e.py} x2=${e.x} y2=${e.y}/>`)}
      </svg>
      ${[...d].sort((e,t)=>t.r-e.r).map(e=>{let t=e.t,r=`${e.n}. ${t.label}\n${a.cap(t.job_dimension)} job, ${y[v(t)].toLowerCase()}\nImportance ${t.importance}, satisfaction ${t.satisfaction}, opportunity ${t.opportunity}\n${a.num(t.visitors)} visitors`;return u`<a class="jt-bubble ${n===t.id?`hl`:``} ${n&&n!==t.id?`dim`:``}" href=${`/jobs/${t.id}`} data-tab-link="jobs" data-item=${t.id}
          aria-label=${`${r.replace(/\n/g,`. `)}. Open the job`} data-tip=${r}
          style="left:${f(e.x,c)};top:${f(e.y,l)};--r:${e.r}px;--c:${g[t.job_dimension]||`var(--series-1)`}"
          @pointerenter=${()=>i(t.id)} @focus=${()=>i(t.id)} @blur=${()=>i(null)}>${e.n}</a>`})}
    </div>
    <div class="jt-x-ticks" aria-hidden="true">${m.map(e=>u`<span style="left:${f(e,10)}">${e}</span>`)}</div>
    <div class="jt-x-title" aria-hidden="true">Satisfaction</div>
  </div>
  <div class="jt-legend">
    ${p.map(e=>u`<span class="jt-key" title=${_[e]||``}><i style="--c:${g[e]||`var(--series-1)`}"></i>${a.cap(e)}</span>`)}
    <span class="jt-key zone"><i class="under"></i>Underserved ${h.underserved}</span>
    <span class="jt-key zone"><i class="served"></i>Appropriately served ${h.served}</span>
    <span class="jt-key zone"><i class="over"></i>Overserved ${h.overserved}</span>
    <span class="jt-key size"><i class="s"></i><i class="l"></i>Bubble size: visitors</span>
    <span class="jt-key">${e(`hash`,`sm`)}Number: rank in the list below</span>
  </div>`}function C(e,t){let n=e?.jobs||[];return n.find(e=>e.id===t)||n.find(e=>(e.task_ids||[]).includes(t))}function w(e,t,n){return(e?.tasks)?.some(e=>e.id===t)||!n?t:n.task_ids?.length===1?n.task_ids[0]:null}var T={functional:`Functional`,emotional:`Emotional`,social:`Social`};function E(n,i,a=!1){let o=r(),s=v(n),c=(n.tasks||[]).filter(e=>e.id!==i);return u`<section class="m3-card m3-job-context" style="--c:${g[n.job_dimension]||`var(--series-1)`}">
    ${h(`target`,`The job: ${n.label}`,d)}
    <p class="m3-job-statement">${n.job?.text} ${n.claims?.job?t(o.ev(n.claims.job,{compact:!0})):d}</p>
    <div class="m3-job-meta">
      <span class="m3-job-tag">${e(o.DIM_ICON?.[n.job_dimension]||`wrench`,`sm`)}${T[n.job_dimension]||o.cap(n.job_dimension)}</span>
      ${a?d:u`<span class="m3-job-tag zone-${s}">${e(s===`underserved`?`target`:s===`overserved`?`trending-down`:`circle-check`,`sm`)}${y[s]}</span>`}
      <span class="m3-job-fact">Importance ${n.importance}${n.importance_source===`team`?``:` (default)`}</span>
      ${a?d:u`<span class="m3-job-fact">Satisfaction ${n.satisfaction}</span>
      <span class="m3-job-fact">Opportunity ${Number(n.opportunity).toFixed(1)}</span>`}
    </div>
    ${a&&!i?u`<p class="m3-note">Too few visitors in this audience do this job, so no numbers are shown.</p>`:d}
    ${c.length||!i&&(n.tasks||[]).length?u`<h3 class="m3-sub">${i?`Other tasks that measure this job`:`Tasks that measure this job`}</h3>
      <ul class="m3-job-tasks" aria-label="Tasks that measure this job">${(i?c:n.tasks).map(e=>u`<li>
        <a class="m3-link" href=${`/jobs/${e.id}`} data-tab-link="jobs" data-item=${e.id}>${e.label}</a>
        ${a?d:u`<span class="m3-hint">${o.num(e.visitors)} visitors, ${o.pct(e.success_rate)} succeed</span>`}</li>`)}</ul>`:d}
  </section>`}var D=e=>e==null?`–`:e<90?`${Math.round(e)} s`:`${(e/60).toFixed(1)} min`,O=class extends a{constructor(...e){super(...e),this.detail=null,this.error=``,this.loadedFor=``}static{this.properties={...a.properties,detail:{state:!0},error:{state:!0}}}get ownJob(){return C(this.data,this.item)}get job(){return this.ownJob||C(f()?.data(),this.item)}get taskId(){return w(this.data,this.item,this.job)}updated(){let e=`${this.item}|${this.scope}|${window.uxa?.periodQuery?.()||``}`;e!==this.loadedFor&&(this.loadedFor=e,this.taskId?this.load():this.detail=null)}async load(){let e=[this.scope&&this.scope!==`all`?`persona=${encodeURIComponent(this.scope)}`:``,window.uxa?.periodQuery?.()||``].filter(Boolean).join(`&`),t=e?`?${e}`:``;try{this.detail=await c(`/api/tasks/${encodeURIComponent(this.taskId??``)}${t}`),this.error=``}catch(e){this.detail=null,this.error=e instanceof Error?e.message:String(e)}}render(){let t=(this.data?.tasks)?.find(e=>e.id===this.item)||this.job,n=this.job,r=n?E(n,this.taskId,!this.ownJob):d,i=this.detail?.label||(this.taskId?t?.label:n?.label)||`Task`,a=d,o=this.taskId?{tab:`tasks-setup`,item:this.taskId,label:`Change how it's measured`}:n?{tab:`jtbd-setup`,label:`Edit the job`}:null,s=p(i,n?void 0:t?.job?.text,void 0,m(this,`jobs`),{crumbs:[{label:`Jobs to be done`,tab:`jobs`}],studio:o});if(!this.taskId)return u`${a}${s}${r}`;if(this.error)return u`${a}${s}<section class="m3-card m3-banner error">${e(`circle-alert`)}<p>Could not load this task: ${this.error}</p>
      <md-text-button @click=${()=>this.load()}>Try again</md-text-button></section>`;let c=this.detail;return c?u`${a}${s}${r}
      ${c.enough?this.stats(c):d}
      ${this.measured(c)}
      ${c.enough?u`${this.funnel(c)}${this.who(c)}${this.pages(c)}${this.routes(c)}${this.exits(c)}`:u`<section class="m3-card m3-banner">${e(`info`)}<p>Fewer than ${c.k} visitors ${this.scope===`all`?``:`in this persona `}started this task,
          so no numbers are shown. Small groups could point to individual people.</p></section>`}`:u`${a}${s}<p class="m3-supporting">Loading…</p>`}stats(e){let t=r();return n([{icon:`users`,label:`Visitors who started`,value:t.num(e.visitors)},{icon:`circle-check`,label:`Succeeded`,value:t.pct(e.success_rate)},{icon:`layers`,label:`Median pages`,value:String(e.median_steps)},{icon:`clock`,label:`Median time`,value:D(e.median_seconds)},{icon:`triangle-alert`,label:`Friction per attempt`,value:(e.friction_per_attempt??0).toFixed(2)}])}measured(t){let n=t.definition,r=!!f()?.can(`editor`),i=n.unknown_goals||[];return u`<section class="m3-card">
      ${h(`target`,`How it's measured`,n.source===`site`?d:u`<span class="m3-hint">Changed in Studio</span>`)}
      <ol class="m3-rules-explained">
        <li><strong>Start.</strong> ${n.text.start}</li>
        ${n.steps.length?u`<li><strong>Steps.</strong> The pages in between, in this order:
          ${n.steps.map((e,t)=>u`<span class="m3-step-words">${t+1}. ${e.label}: ${e.words}</span>`)}</li>`:d}
        <li><strong>Success.</strong> ${n.text.success}</li>
        <li><strong>Counting.</strong> ${n.text.count}</li>
      </ol>
      ${r?u`<details class="m3-exact-rules"><summary>Exact rules (page patterns)</summary>
        <div class="m3-code-list">${n.start.map(e=>u`<span>Start <code>${e}</code></span>`)}
          ${n.steps.map((e,t)=>u`<span>${t+1}. ${e.label} <code>${e.pattern}</code></span>`)}
          ${n.success_pages.map(e=>u`<span>Success <code>${e}</code></span>`)}</div></details>`:d}
      ${r&&i.length?u`<p class="m3-note">${e(`info`,`sm`)} No such goal in Studio › Goals: ${i.map(e=>`“${e}”`).join(`, `)}.
        <a href=${l(`goals`)} data-tab-link="goals">Add it there</a> or change the task.</p>`:d}
    </section>`}mf(t,n){return t.mouseflow?u`<md-text-button class="m3-mf" href=${t.mouseflow} target="_blank" rel="noopener"
      title=${n?`Opens your Mouseflow recordings. Filter them by the visited page ${n}.`:`Opens your Mouseflow recordings`}>
      <span slot="icon">${e(`scan-eye`)}</span>Recordings</md-text-button>`:d}funnel(t){let n=r(),i=t.funnel;return u`<section class="m3-card">
      ${h(`route`,`Steps from start to success`)}
      <ol class="m3-funnel">${i.map((r,a)=>{let o=a===i.length-1;return u`<li class="m3-funnel-step ${o?`success`:``}">
          <div class="m3-funnel-head"><span class="m3-funnel-num">${o?e(`circle-check`,`sm`):a+1}</span>
            <span class="m3-funnel-name">${r.step}</span>
            <span class="m3-trailing">${r.visitors==null?`fewer than ${t.k}`:`${n.num(r.visitors)} visitors`}, ${n.pct(r.share)}</span></div>
          <div class="m3-funnel-bar" role="img" aria-label=${`${r.step}: ${n.pct(r.share)} of the visitors who started`}><span style="width:${Math.max(1,r.share*100)}%"></span></div>
          ${r.struggled!=null||r.signals.length?u`<div class="m3-chips-inline">
            ${r.struggled==null?d:u`<span class="m3-assist plain">${e(`triangle-alert`,`sm`)}${n.pct(r.struggled)} had friction here</span>`}
            ${r.signals.map(t=>u`<span class="m3-assist plain" data-tip=${t.label}>${e(n.SIGNAL_ICON[t.signal]||`triangle-alert`,`sm`)}${n.short?n.short(t.label):t.label} (${t.count})</span>`)}
            ${o?d:this.mf(t,r.pattern)}
          </div>`:d}
          ${!o&&r.dropped?u`<div class="m3-funnel-drop">${e(`log-out`,`sm`)}<span><strong>${n.num(r.dropped)}</strong> stopped here
            (${n.pct(r.drop_share)} of those who got this far)</span></div>`:d}
          ${!o&&r.dropped==null?u`<div class="m3-funnel-drop muted">Fewer than ${t.k} stopped here.</div>`:d}
        </li>`})}</ol>
      <p class="m3-note">Each visitor counts once, at the furthest step reached in order. A visitor who succeeded counts as having passed every step.
        ${i.length<=2?u`No steps are defined yet, so the funnel only shows start and success. The pages and routes below show what people actually do${f()?.can(`editor`)?u`; add steps in <a href=${l(`tasks-setup`,t.id)} data-tab-link="tasks-setup" data-item=${t.id}>Studio › Tasks</a>`:``}.`:d}</p>
    </section>`}who(n){let i=r(),a=window.uxa,o=n.personas;return u`<section class="m3-card">
      ${h(`users`,`Who does it`)}
      ${o.length?u`<ul class="m3-list dense">${o.map(n=>{let r=i.persona(n.id);return u`<li><button class="m3-list-item interactive" data-scope=${n.id} style="--gc:${i.gc(n.group||{})}">
          <span class="m3-lead">${r?t(a.avatar(r,40)):e(`user`)}</span>
          <span class="m3-list-text"><span class="m3-list-headline">${n.alias}, ${n.title}</span>
            <span class="m3-list-supporting">${i.pct(n.share_of_task)} of the people doing this task · ${i.pct(n.share_of_persona)} of this persona try it
              ${n.fits_role?u` · <span class="m3-tag">${e(`badge-check`,`sm`)}Their own job</span>`:d}</span></span>
          <span class="m3-trailing">${t(i.statusFor(n.success_rate))}</span></button></li>`})}</ul>`:u`<p class="m3-supporting">No persona has at least ${n.k} visitors doing this task.</p>`}
      ${n.no_persona?u`<p class="m3-note">${i.num(n.no_persona)} visitors doing it belong to no persona.</p>`:d}
      <p class="m3-note">Counted across all visitors, also when a persona is in focus. The trailing number is each persona's success rate. Choose a persona to see the task through its eyes.</p>
    </section>`}pages(n){let i=r(),a=n.pages;return a.length?u`<section class="m3-card">
      ${h(`file-text`,`Pages people use for it`)}
      <div class="m3-cols-head" aria-hidden="true"><span>Page</span><span>Visitors</span><span>Success</span><span>Friction</span></div>
      <ul class="m3-list divided">${a.map(r=>u`<li class="m3-list-item m3-task-page">
        <div class="m3-list-text"><div class="m3-list-headline">${r.name||r.path}</div>
          <div class="m3-list-supporting">${[r.step?r.step===`Start`?`Start page`:`Step: ${r.step}`:null,r.topic].filter(Boolean).join(` · `)}${r.name&&r.name!==r.path?u` <code class="m3-path-code m3-hint">${r.path}</code>`:d}</div>
          ${r.signals.length?u`<div class="m3-chips-inline">${r.signals.map(t=>u`<span class="m3-assist plain" data-tip=${t.label}>${e(i.SIGNAL_ICON[t.signal]||`triangle-alert`,`sm`)}${i.short?i.short(t.label):t.label} (${t.count})</span>`)}${this.mf(n,r.path)}</div>`:d}</div>
        <span class="m3-metric" data-label="Visitors">${i.num(r.visitors)}</span>
        <span class="m3-metric" data-label="Success">${t(i.statusFor(r.success_rate))}</span>
        <span class="m3-metric" data-label="Friction">${r.struggled==null?`–`:i.pct(r.struggled)}</span>
      </li>`)}</ul>
      <p class="m3-note">Success: share of visitors on this page whose attempt succeeded. Friction: share who hit a friction signal on it. Pages with fewer than ${n.k} visitors are left out.</p>
    </section>`:d}routes(n){let i=r(),a=n.paths;return a.length?u`<section class="m3-card">
      ${h(`workflow`,`Most common routes`)}
      <ul class="m3-list divided">${a.map(n=>u`<li class="m3-list-item">
        <div class="m3-list-text"><div class="m3-route">${n.pages.map((t,n)=>u`${n?e(`arrow-right`,`sm`):d}<span>${t}</span>`)}</div>
          <div class="m3-list-supporting">${i.num(n.visitors)} visitors, ${i.pct(n.share)}</div></div>
        <span class="m3-trailing">${t(i.statusFor(n.success_rate))}</span></li>`)}</ul>
      <p class="m3-note">Pages grouped by topic from Page mapping, from the start page to success or the end of the visit.</p>
    </section>`:d}exits(t){let n=r(),i=t.exits;return i.length?u`<section class="m3-card">
      ${h(`log-out`,`Where unsuccessful visits ended`)}
      <ul class="m3-list dense">${i.map(r=>u`<li class="m3-list-item">
        <span class="m3-lead">${e(`log-out`,`sm`)}</span>
        <div class="m3-list-text"><div class="m3-list-headline">${r.name||r.path}</div>${r.name&&r.name!==r.path?u`<div class="m3-list-supporting"><code class="m3-path-code">${r.path}</code></div>`:d}</div>
        <span class="m3-trailing m3-row-actions">${n.num(r.visitors)} visitors${this.mf(t,r.path)}</span></li>`)}</ul>
    </section>`:d}};customElements.define(`uxa-task-detail`,O);var k=class extends a{constructor(...e){super(...e),this.hl=null}static{this.properties={...a.properties,hl:{state:!0}}}render(){let n=this.data;if(!n)return d;if(this.item)return u`<uxa-task-detail .data=${n} .scope=${this.scope} .item=${this.item}></uxa-task-detail>`;let a=r(),s=n.jobs??n.tasks,c=s[0]&&s[0].claims,l=Object.fromEntries(n.trends.tasks.map(e=>[e.id,e]));return u`
      ${p(`Jobs to be done`,`${i(n,!1)}. Choose a job to see its steps, how it is measured and who does it.`,o(this,`jobs`),m(this,`jobs`))}
      <section class="m3-card">${h(`chart-line`,`Opportunity landscape`,u`${c?t(a.ev(c.importance)):d}`)}
        ${S(s,this.hl,e=>{this.hl=e})}
        <p class="m3-note"><strong>Opportunity = importance + max(importance − satisfaction, 0).</strong>
          Importance: how much the job matters to the people who do it, rated 1 to 10 by your team (an assumption until a survey confirms it; unrated jobs sit in the middle of the scale).
          Satisfaction: observed task success in this period, 0 to 10. How many people try a job doesn't change its importance; it shows as the bubble size.
          Underserved: opportunity above 10. Overserved: satisfaction above importance.</p></section>
      <section class="m3-card">${h(`list-checks`,`Jobs, most opportunity first`,c?t(a.ev(c.success,{compact:!0})):d)}
        <div class="m3-cols-head" aria-hidden="true"><span>Job</span><span>Visitors</span><span>Success</span><span>Change</span><span>Opportunity</span></div>
        <ul class="m3-list divided">${s.map((n,r)=>u`<li class="m3-list-item m3-job ${this.hl===n.id?`hl`:``}"
          @pointerenter=${()=>{this.hl=n.id}} @pointerleave=${()=>{this.hl=null}}>
          <span class="m3-lead jt-num" style="--c:${g[n.job_dimension]||`var(--series-1)`}" aria-label=${`Rank ${r+1}`}>${r+1}</span>
          <div class="m3-list-text">
            <div class="m3-list-headline"><a class="m3-link" href=${`/jobs/${n.id}`} data-tab-link="jobs" data-item=${n.id}>${n.label}</a></div>
            <div class="m3-list-supporting">${n.job.text} ${t(a.ev(n.claims.job,{compact:!0}))}</div>
            ${(n.tasks?.length??0)>1?u`<ul class="m3-job-tasks" aria-label=${`Tasks that measure ${n.label}`}>${n.tasks.map(e=>u`<li>
              <a class="m3-link" href=${`/jobs/${e.id}`} data-tab-link="jobs" data-item=${e.id}>${e.label}</a>
              <span class="m3-hint">${a.num(e.visitors)} visitors, ${a.pct(e.success_rate)} succeed</span></li>`)}</ul>`:d}
            <div class="m3-job-meta">
              <span class="m3-job-tag">${e(a.DIM_ICON[n.job_dimension]||`wrench`,`sm`)}${a.cap(n.job_dimension)}</span>
              <span class="m3-job-tag zone-${v(n)}">${e(v(n)===`underserved`?`target`:v(n)===`overserved`?`trending-down`:`circle-check`,`sm`)}${y[v(n)]}</span>
              ${n.success_drivers.length?u`<span class="m3-job-fact" data-tip=${`Success more likely after: ${n.success_drivers.map(e=>e.topic).join(`, `)}`}>Success after <b>${n.success_drivers[0].topic}</b>${n.success_drivers.length>1?` +${n.success_drivers.length-1}`:``}</span>`:d}
              ${n.top_exit_pages.length?u`<span class="m3-job-fact" data-tip=${`Most leave from: ${n.top_exit_pages.slice(0,3).map(e=>`${e.name||e.url} (${e.url})`).join(`, `)}`}>Top exit: <b>${n.top_exit_pages[0].name||n.top_exit_pages[0].url}</b></span>`:d}
              ${n.failing_visitors?u`<span class="m3-job-fact" data-tip="Visitors who started the job and didn't succeed in this period.">${a.num(n.failing_visitors)} didn't succeed</span>`:d}
              <span class="m3-job-fact" data-tip=${n.importance_source===`team`?`Importance rated by your team`:`Not rated yet: counts as 5 of 10`}>Importance ${n.importance}${n.importance_source===`team`?``:` (default)`}</span>
            </div>
          </div>
          <span class="m3-metric" data-label="Visitors">${a.num(n.visitors)}</span>
          <span class="m3-metric" data-label="Success">${t(a.statusFor(n.success_rate))}</span>
          <span class="m3-metric" data-label="Change">${l[n.id]?t(a.delta(l[n.id].change_points,!0,{points:!0})):`–`}</span>
          <span class="m3-metric strong" data-label="Opportunity">${Number(n.opportunity).toFixed(1)}</span>
        </li>`)}</ul></section>`}};customElements.define(`uxa-jobs`,k);export{k as UxaJobs};