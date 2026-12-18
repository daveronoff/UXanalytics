import{B as e,H as t,L as n,r,t as i}from"../shell.js";import{a,c as o,f as s,i as c,n as l,o as u,r as d,s as f,t as p,u as m}from"./ui-Bn8Otwgi.js";import{t as h}from"./api-CQKtp3If.js";import"./outlined-button-CgzykAs7.js";import"./settings-ui-B-9GpyVr.js";var g={functional:`var(--md-sys-color-primary)`,emotional:`var(--md-sys-color-secondary)`,social:`var(--md-sys-color-outline)`},_={functional:`Getting something done`,emotional:`How it makes them feel`,social:`How it makes them look to others`},v=e=>e.satisfaction>e.importance?`overserved`:e.opportunity>10?`underserved`:`served`,y={underserved:`Underserved`,served:`Appropriately served`,overserved:`Overserved`},b=()=>window.matchMedia(`(max-width: 599px)`).matches;function x(e,t,n,r){let i=Math.max(1,...e.map(e=>e.visitors)),a=e.map((e,a)=>{let o=e.satisfaction/10*t,s=(1-e.importance/10)*n;return{t:e,n:a+1,r:r*(12+16*Math.sqrt(e.visitors/i)),x:o,y:s,px:o,py:s}});for(let e=0;e<60;e++){let e=!1;for(let t=0;t<a.length;t++)for(let n=t+1;n<a.length;n++){let r=a[t],i=a[n],o=i.x-r.x,s=i.y-r.y,c=Math.hypot(o,s)||.01,l=r.r+i.r+2;if(c<l){let t=(l-c)/2,n=o/c,a=s/c;r.x-=n*t,r.y-=a*t,i.x+=n*t,i.y+=a*t,e=!0}}if(a.forEach(e=>{e.x=Math.min(t,Math.max(0,e.x)),e.y=Math.min(n,Math.max(0,e.y))}),!e)break}return a}function S(n,r,i){let o=a();if(!n.length)return e`<p class="m3-supporting">No jobs found in this data.</p>`;let s=b(),c=s?260:640,l=s?300:340,d=x(n,c,l,s?.75:1),f=(e,t)=>`${100*e/t}%`,p=[...new Set(n.map(e=>e.job_dimension))],m=[0,2,4,6,8,10],h={underserved:0,served:0,overserved:0};return n.forEach(e=>{h[v(e)]+=1}),e`<div class="jt" @pointerleave=${()=>i(null)}>
    <div class="jt-y-title" aria-hidden="true">Importance</div>
    <div class="jt-y-ticks" aria-hidden="true">${m.map(t=>e`<span style="bottom:${f(t,10)}">${t}</span>`)}</div>
    <div class="jt-plot" role="group" aria-label=${`Opportunity landscape: ${n.length} jobs. ${h.underserved} underserved, ${h.served} appropriately served, ${h.overserved} overserved.`}>
      <svg class="jt-zones" viewBox="0 0 10 10" preserveAspectRatio="none" aria-hidden="true">
        ${t`<polygon class="z-over" points="0,10 10,10 10,0"/>
          <polygon class="z-under" points="0,0 10,0 0,5"/>
          ${m.map(e=>t`<line class="grid" x1=${e} x2=${e} y1="0" y2="10"/><line class="grid" x1="0" x2="10" y1=${e} y2=${e}/>`)}
          <line class="edge" x1="0" y1="10" x2="10" y2="0"/><line class="edge" x1="0" y1="5" x2="10" y2="0"/>`}
      </svg>
      <span class="jt-zone under" aria-hidden="true">${u(`target`,`sm`)}Underserved <b>${h.underserved}</b></span>
      <span class="jt-zone served" aria-hidden="true">Appropriately served <b>${h.served}</b></span>
      <span class="jt-zone over" aria-hidden="true">Overserved <b>${h.overserved}</b></span>
      ${d.filter(e=>Math.hypot(e.x-e.px,e.y-e.py)>3).map(t=>e`<span class="jt-pin" aria-hidden="true"
          style="left:${f(t.px,c)};top:${f(t.py,l)}"></span>`)}
      <svg class="jt-leaders" viewBox="0 0 ${c} ${l}" preserveAspectRatio="none" aria-hidden="true">
        ${d.filter(e=>Math.hypot(e.x-e.px,e.y-e.py)>3).map(e=>t`<line x1=${e.px} y1=${e.py} x2=${e.x} y2=${e.y}/>`)}
      </svg>
      ${[...d].sort((e,t)=>t.r-e.r).map(t=>{let n=t.t,a=`${t.n}. ${n.label}\n${o.cap(n.job_dimension)} job, ${y[v(n)].toLowerCase()}\nImportance ${n.importance}, satisfaction ${n.satisfaction}, opportunity ${n.opportunity}\n${o.num(n.visitors)} visitors`;return e`<a class="jt-bubble ${r===n.id?`hl`:``} ${r&&r!==n.id?`dim`:``}" href=${`/jobs/${n.id}`} data-tab-link="jobs" data-item=${n.id}
          aria-label=${`${a.replace(/\n/g,`. `)}. Open the job`} data-tip=${a}
          style="left:${f(t.x,c)};top:${f(t.y,l)};--r:${t.r}px;--c:${g[n.job_dimension]||`var(--series-1)`}"
          @pointerenter=${()=>i(n.id)} @focus=${()=>i(n.id)} @blur=${()=>i(null)}>${t.n}</a>`})}
    </div>
    <div class="jt-x-ticks" aria-hidden="true">${m.map(t=>e`<span style="left:${f(t,10)}">${t}</span>`)}</div>
    <div class="jt-x-title" aria-hidden="true">Satisfaction</div>
  </div>
  <div class="jt-legend">
    ${p.map(t=>e`<span class="jt-key" title=${_[t]||``}><i style="--c:${g[t]||`var(--series-1)`}"></i>${o.cap(t)}</span>`)}
    <span class="jt-key zone"><i class="under"></i>Underserved ${h.underserved}</span>
    <span class="jt-key zone"><i class="served"></i>Appropriately served ${h.served}</span>
    <span class="jt-key zone"><i class="over"></i>Overserved ${h.overserved}</span>
    <span class="jt-key size"><i class="s"></i><i class="l"></i>Bubble size: visitors</span>
    <span class="jt-key">${u(`hash`,`sm`)}Number: rank in the list below</span>
  </div>`}function C(e,t){let n=e?.jobs||[];return n.find(e=>e.id===t)||n.find(e=>(e.task_ids||[]).includes(t))}function w(e,t,n){return(e?.tasks)?.some(e=>e.id===t)||!n?t:n.task_ids?.length===1?n.task_ids[0]:null}var T={functional:`Functional`,emotional:`Emotional`,social:`Social`};function E(t,r,i){let o=a(),s=v(t),c=(t.tasks||[]).filter(e=>e.id!==r);return e`<section class="m3-card m3-job-context" style="--c:${g[t.job_dimension]||`var(--series-1)`}">
    ${l(`target`,`The job: ${t.label}`,n)}
    <p class="m3-job-statement">${t.job?.text} ${t.claims?.job?m(o.ev(t.claims.job,{compact:!0})):n}</p>
    <div class="m3-job-meta">
      <span class="m3-job-tag">${u(o.DIM_ICON?.[t.job_dimension]||`wrench`,`sm`)}${T[t.job_dimension]||o.cap(t.job_dimension)}</span>
      <span class="m3-job-tag zone-${s}">${u(s===`underserved`?`target`:s===`overserved`?`trending-down`:`circle-check`,`sm`)}${y[s]}</span>
      <span class="m3-job-fact">Importance ${t.importance}${t.importance_source===`team`?``:` (default)`}</span>
      <span class="m3-job-fact">Satisfaction ${t.satisfaction}</span>
      <span class="m3-job-fact">Opportunity ${Number(t.opportunity).toFixed(1)}</span>
    </div>
    ${c.length||!r&&(t.tasks||[]).length?e`<h3 class="m3-sub">${r?`Other tasks that measure this job`:`Tasks that measure this job`}</h3>
      <ul class="m3-job-tasks" aria-label="Tasks that measure this job">${(r?c:t.tasks).map(t=>e`<li>
        <a class="m3-link" href=${`/jobs/${t.id}`} data-tab-link="jobs" data-item=${t.id}>${t.label}</a>
        <span class="m3-hint">${o.num(t.visitors)} visitors, ${o.pct(t.success_rate)} succeed</span></li>`)}</ul>`:n}
  </section>`}var D=e=>e==null?`–`:e<90?`${Math.round(e)} s`:`${(e/60).toFixed(1)} min`,O=class extends p{constructor(...e){super(...e),this.detail=null,this.error=``,this.loadedFor=``}static{this.properties={...p.properties,detail:{state:!0},error:{state:!0}}}get job(){return C(this.data,this.item)}get taskId(){return w(this.data,this.item,this.job)}updated(){let e=`${this.item}|${this.scope}|${window.uxa?.periodQuery?.()||``}`;e!==this.loadedFor&&(this.loadedFor=e,this.taskId?this.load():this.detail=null)}async load(){let e=[this.scope&&this.scope!==`all`?`persona=${encodeURIComponent(this.scope)}`:``,window.uxa?.periodQuery?.()||``].filter(Boolean).join(`&`),t=e?`?${e}`:``;try{this.detail=await h(`/api/tasks/${encodeURIComponent(this.taskId??``)}${t}`),this.error=``}catch(e){this.detail=null,this.error=e instanceof Error?e.message:String(e)}}render(){let t=(this.data?.tasks)?.find(e=>e.id===this.item)||this.job,r=this.job,i=r?E(r,this.taskId,(e,t)=>this.go(e,`all`,null,t)):n,a=this.detail?.label||(this.taskId?t?.label:r?.label)||`Task`,o=n,s=this.taskId?{tab:`tasks-setup`,item:this.taskId,label:`Change how it's measured`}:r?{tab:`jtbd-setup`,label:`Edit the job`}:null,l=f(a,r?void 0:t?.job?.text,void 0,c(this,`jobs`),{crumbs:[{label:`Jobs to be done`,tab:`jobs`}],studio:s});if(!this.taskId)return e`${o}${l}${i}`;if(this.error)return e`${o}${l}<section class="m3-card m3-banner error">${u(`circle-alert`)}<p>Could not load this task: ${this.error}</p>
      <md-text-button @click=${()=>this.load()}>Try again</md-text-button></section>`;let d=this.detail;return d?e`${o}${l}${i}
      ${d.enough?this.stats(d):n}
      ${this.measured(d)}
      ${d.enough?e`${this.funnel(d)}${this.who(d)}${this.pages(d)}${this.routes(d)}${this.exits(d)}`:e`<section class="m3-card m3-banner">${u(`info`)}<p>Fewer than ${d.k} visitors ${this.scope===`all`?``:`in this persona `}started this task,
          so no numbers are shown. Small groups could point to individual people.</p></section>`}`:e`${o}${l}<p class="m3-supporting">Loading…</p>`}stats(e){let t=a();return s([{icon:`users`,label:`Visitors who started`,value:t.num(e.visitors)},{icon:`circle-check`,label:`Succeeded`,value:t.pct(e.success_rate)},{icon:`layers`,label:`Median pages`,value:String(e.median_steps)},{icon:`clock`,label:`Median time`,value:D(e.median_seconds)},{icon:`triangle-alert`,label:`Friction per attempt`,value:(e.friction_per_attempt??0).toFixed(2)}])}measured(t){let a=t.definition,o=!!i()?.can(`editor`),s=a.success_goals.filter(e=>!(this.data?.trends?.periods?.current?.goals||[]).some(t=>t.goal===e));return e`<section class="m3-card">
      ${l(`target`,`How it's measured`,a.source===`site`?n:e`<span class="m3-hint">Changed in Studio</span>`)}
      <ol class="m3-rules-explained">
        <li><strong>Start.</strong> ${a.text.start}</li>
        ${a.steps.length?e`<li><strong>Steps.</strong> The pages in between, in this order:
          ${a.steps.map((t,n)=>e`<span class="m3-step-words">${n+1}. ${t.label}: ${t.words}</span>`)}</li>`:n}
        <li><strong>Success.</strong> ${a.text.success}</li>
        <li><strong>Counting.</strong> ${a.text.count}</li>
      </ol>
      ${o?e`<details class="m3-exact-rules"><summary>Exact rules (page patterns)</summary>
        <div class="m3-code-list">${a.start.map(t=>e`<span>Start <code>${t}</code></span>`)}
          ${a.steps.map((t,n)=>e`<span>${n+1}. ${t.label} <code>${t.pattern}</code></span>`)}
          ${a.success_pages.map(t=>e`<span>Success <code>${t}</code></span>`)}</div></details>`:n}
      ${o&&s.length?e`<p class="m3-note">${u(`info`,`sm`)} No such goal in Studio › Goals: ${s.map(e=>`“${e}”`).join(`, `)}.
        <a href=${r(`goals`)} data-tab-link="goals">Add it there</a> or change the task.</p>`:n}
    </section>`}mf(t,r){return t.mouseflow?e`<md-text-button class="m3-mf" href=${t.mouseflow} target="_blank" rel="noopener"
      title=${r?`Opens your Mouseflow recordings. Filter them by the visited page ${r}.`:`Opens your Mouseflow recordings`}>
      <span slot="icon">${u(`scan-eye`)}</span>Recordings</md-text-button>`:n}funnel(t){let o=a(),s=t.funnel;return e`<section class="m3-card">
      ${l(`route`,`Steps from start to success`)}
      <ol class="m3-funnel">${s.map((r,i)=>{let a=i===s.length-1;return e`<li class="m3-funnel-step ${a?`success`:``}">
          <div class="m3-funnel-head"><span class="m3-funnel-num">${a?u(`circle-check`,`sm`):i+1}</span>
            <span class="m3-funnel-name">${r.step}</span>
            <span class="m3-trailing">${r.visitors==null?`fewer than ${t.k}`:`${o.num(r.visitors)} visitors`}, ${o.pct(r.share)}</span></div>
          <div class="m3-funnel-bar" role="img" aria-label=${`${r.step}: ${o.pct(r.share)} of the visitors who started`}><span style="width:${Math.max(1,r.share*100)}%"></span></div>
          ${r.struggled!=null||r.signals.length?e`<div class="m3-chips-inline">
            ${r.struggled==null?n:e`<span class="m3-assist plain">${u(`triangle-alert`,`sm`)}${o.pct(r.struggled)} had friction here</span>`}
            ${r.signals.map(t=>e`<span class="m3-assist plain" data-tip=${t.label}>${u(o.SIGNAL_ICON[t.signal]||`triangle-alert`,`sm`)}${o.short?o.short(t.label):t.label} (${t.count})</span>`)}
            ${a?n:this.mf(t,r.pattern)}
          </div>`:n}
          ${!a&&r.dropped?e`<div class="m3-funnel-drop">${u(`log-out`,`sm`)}<span><strong>${o.num(r.dropped)}</strong> stopped here
            (${o.pct(r.drop_share)} of those who got this far)</span></div>`:n}
          ${!a&&r.dropped==null?e`<div class="m3-funnel-drop muted">Fewer than ${t.k} stopped here.</div>`:n}
        </li>`})}</ol>
      <p class="m3-note">Each visitor counts once, at the furthest step reached in order. A visitor who succeeded counts as having passed every step.
        ${s.length<=2?e`No steps are defined yet, so the funnel only shows start and success. The pages and routes below show what people actually do${i()?.can(`editor`)?e`; add steps in <a href=${r(`tasks-setup`,t.id)} data-tab-link="tasks-setup" data-item=${t.id}>Studio › Tasks</a>`:``}.`:n}</p>
    </section>`}who(t){let r=a(),i=window.uxa,o=t.personas;return e`<section class="m3-card">
      ${l(`users`,`Who does it`)}
      ${o.length?e`<ul class="m3-list dense">${o.map(t=>{let a=r.persona(t.id);return e`<li><button class="m3-list-item interactive" data-scope=${t.id} style="--gc:${r.gc(t.group||{})}">
          <span class="m3-lead">${a?m(i.avatar(a,40)):u(`user`)}</span>
          <span class="m3-list-text"><span class="m3-list-headline">${t.alias}, ${t.title}</span>
            <span class="m3-list-supporting">${r.pct(t.share_of_task)} of the people doing this task · ${r.pct(t.share_of_persona)} of this persona try it
              ${t.fits_role?e` · <span class="m3-tag">${u(`badge-check`,`sm`)}Their own job</span>`:n}</span></span>
          <span class="m3-trailing">${m(r.statusFor(t.success_rate))}</span></button></li>`})}</ul>`:e`<p class="m3-supporting">No persona has at least ${t.k} visitors doing this task.</p>`}
      ${t.no_persona?e`<p class="m3-note">${r.num(t.no_persona)} visitors doing it belong to no persona.</p>`:n}
      <p class="m3-note">Counted across all visitors, also when a persona is in focus. The trailing number is each persona's success rate. Choose a persona to see the task through its eyes.</p>
    </section>`}pages(t){let r=a(),i=t.pages;return i.length?e`<section class="m3-card">
      ${l(`file-text`,`Pages people use for it`)}
      <div class="m3-cols-head" aria-hidden="true"><span>Page</span><span>Visitors</span><span>Success</span><span>Friction</span></div>
      <ul class="m3-list divided">${i.map(i=>e`<li class="m3-list-item m3-task-page">
        <div class="m3-list-text"><div class="m3-list-headline">${i.name||i.path}</div>
          <div class="m3-list-supporting">${[i.step?i.step===`Start`?`Start page`:`Step: ${i.step}`:null,i.topic].filter(Boolean).join(` · `)}${i.name&&i.name!==i.path?e` <code class="m3-path-code m3-hint">${i.path}</code>`:n}</div>
          ${i.signals.length?e`<div class="m3-chips-inline">${i.signals.map(t=>e`<span class="m3-assist plain" data-tip=${t.label}>${u(r.SIGNAL_ICON[t.signal]||`triangle-alert`,`sm`)}${r.short?r.short(t.label):t.label} (${t.count})</span>`)}${this.mf(t,i.path)}</div>`:n}</div>
        <span class="m3-metric" data-label="Visitors">${r.num(i.visitors)}</span>
        <span class="m3-metric" data-label="Success">${m(r.statusFor(i.success_rate))}</span>
        <span class="m3-metric" data-label="Friction">${i.struggled==null?`–`:r.pct(i.struggled)}</span>
      </li>`)}</ul>
      <p class="m3-note">Success: share of visitors on this page whose attempt succeeded. Friction: share who hit a friction signal on it. Pages with fewer than ${t.k} visitors are left out.</p>
    </section>`:n}routes(t){let r=a(),i=t.paths;return i.length?e`<section class="m3-card">
      ${l(`workflow`,`Most common routes`)}
      <ul class="m3-list divided">${i.map(t=>e`<li class="m3-list-item">
        <div class="m3-list-text"><div class="m3-route">${t.pages.map((t,r)=>e`${r?u(`arrow-right`,`sm`):n}<span>${t}</span>`)}</div>
          <div class="m3-list-supporting">${r.num(t.visitors)} visitors, ${r.pct(t.share)}</div></div>
        <span class="m3-trailing">${m(r.statusFor(t.success_rate))}</span></li>`)}</ul>
      <p class="m3-note">Pages grouped by topic from Page mapping, from the start page to success or the end of the visit.</p>
    </section>`:n}exits(t){let r=a(),i=t.exits;return i.length?e`<section class="m3-card">
      ${l(`log-out`,`Where unsuccessful visits ended`)}
      <ul class="m3-list dense">${i.map(i=>e`<li class="m3-list-item">
        <span class="m3-lead">${u(`log-out`,`sm`)}</span>
        <div class="m3-list-text"><div class="m3-list-headline">${i.name||i.path}</div>${i.name&&i.name!==i.path?e`<div class="m3-list-supporting"><code class="m3-path-code">${i.path}</code></div>`:n}</div>
        <span class="m3-trailing m3-row-actions">${r.num(i.visitors)} visitors${this.mf(t,i.path)}</span></li>`)}</ul>
    </section>`:n}};customElements.define(`uxa-task-detail`,O);var k=class extends p{constructor(...e){super(...e),this.hl=null}static{this.properties={...p.properties,hl:{state:!0}}}render(){let t=this.data;if(!t)return n;if(this.item)return e`<uxa-task-detail .data=${t} .scope=${this.scope} .item=${this.item}></uxa-task-detail>`;let r=a(),i=t.jobs??t.tasks,s=i[0]&&i[0].claims,p=Object.fromEntries(t.trends.tasks.map(e=>[e.id,e]));return e`
      ${f(`Jobs to be done`,`${o(t,!1)}. Choose a job to see its steps, how it is measured and who does it.`,d(this,`jobs`),c(this,`jobs`))}
      <section class="m3-card">${l(`chart-line`,`Opportunity landscape`,e`${s?m(r.ev(s.importance)):n}`)}
        ${S(i,this.hl,e=>{this.hl=e})}
        <p class="m3-note"><strong>Opportunity = importance + max(importance − satisfaction, 0).</strong>
          Importance: how much the job matters to the people who do it, rated 1 to 10 by your team (an assumption until a survey confirms it; unrated jobs sit in the middle of the scale).
          Satisfaction: observed task success in this period, 0 to 10. How many people try a job doesn't change its importance; it shows as the bubble size.
          Underserved: opportunity above 10. Overserved: satisfaction above importance.</p></section>
      <section class="m3-card">${l(`list-checks`,`Jobs, most opportunity first`,s?m(r.ev(s.success,{compact:!0})):n)}
        <div class="m3-cols-head" aria-hidden="true"><span>Job</span><span>Visitors</span><span>Success</span><span>Change</span><span>Opportunity</span></div>
        <ul class="m3-list divided">${i.map((t,i)=>e`<li class="m3-list-item m3-job ${this.hl===t.id?`hl`:``}"
          @pointerenter=${()=>{this.hl=t.id}} @pointerleave=${()=>{this.hl=null}}>
          <span class="m3-lead jt-num" style="--c:${g[t.job_dimension]||`var(--series-1)`}" aria-label=${`Rank ${i+1}`}>${i+1}</span>
          <div class="m3-list-text">
            <div class="m3-list-headline"><a class="m3-link" href=${`/jobs/${t.id}`} data-tab-link="jobs" data-item=${t.id}>${t.label}</a></div>
            <div class="m3-list-supporting">${t.job.text} ${m(r.ev(t.claims.job,{compact:!0}))}</div>
            ${(t.tasks?.length??0)>1?e`<ul class="m3-job-tasks" aria-label=${`Tasks that measure ${t.label}`}>${t.tasks.map(t=>e`<li>
              <a class="m3-link" href=${`/jobs/${t.id}`} data-tab-link="jobs" data-item=${t.id}>${t.label}</a>
              <span class="m3-hint">${r.num(t.visitors)} visitors, ${r.pct(t.success_rate)} succeed</span></li>`)}</ul>`:n}
            <div class="m3-job-meta">
              <span class="m3-job-tag">${u(r.DIM_ICON[t.job_dimension]||`wrench`,`sm`)}${r.cap(t.job_dimension)}</span>
              <span class="m3-job-tag zone-${v(t)}">${u(v(t)===`underserved`?`target`:v(t)===`overserved`?`trending-down`:`circle-check`,`sm`)}${y[v(t)]}</span>
              ${t.success_drivers.length?e`<span class="m3-job-fact" data-tip=${`Success more likely after: ${t.success_drivers.map(e=>e.topic).join(`, `)}`}>Success after <b>${t.success_drivers[0].topic}</b>${t.success_drivers.length>1?` +${t.success_drivers.length-1}`:``}</span>`:n}
              ${t.top_exit_pages.length?e`<span class="m3-job-fact" data-tip=${`Most leave from: ${t.top_exit_pages.slice(0,3).map(e=>`${e.name||e.url} (${e.url})`).join(`, `)}`}>Top exit: <b>${t.top_exit_pages[0].name||t.top_exit_pages[0].url}</b></span>`:n}
              ${t.failing_visitors?e`<span class="m3-job-fact" data-tip="Visitors who started the job and didn't succeed in this period.">${r.num(t.failing_visitors)} didn't succeed</span>`:n}
              <span class="m3-job-fact" data-tip=${t.importance_source===`team`?`Importance rated by your team`:`Not rated yet: counts as 5 of 10`}>Importance ${t.importance}${t.importance_source===`team`?``:` (default)`}</span>
            </div>
          </div>
          <span class="m3-metric" data-label="Visitors">${r.num(t.visitors)}</span>
          <span class="m3-metric" data-label="Success">${m(r.statusFor(t.success_rate))}</span>
          <span class="m3-metric" data-label="Change">${p[t.id]?m(r.delta(p[t.id].change_points,!0,{points:!0})):`–`}</span>
          <span class="m3-metric strong" data-label="Opportunity">${Number(t.opportunity).toFixed(1)}</span>
        </li>`)}</ul></section>`}};customElements.define(`uxa-jobs`,k);export{k as UxaJobs};