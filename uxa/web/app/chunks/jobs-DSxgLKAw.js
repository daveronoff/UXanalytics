import{C as e,D as t,E as n,O as r,S as i,T as a,b as o,ft as s,gt as c,j as l,k as u,lt as d,mt as f,v as p,vt as m,w as h}from"../shell.js";import"./outlined-button-B4JoFRqE.js";import"./settings-ui-_2CIABsj.js";var g={functional:`var(--md-sys-color-primary)`,emotional:`var(--md-sys-color-secondary)`,social:`var(--md-sys-color-outline)`},_={functional:`Getting something done`,emotional:`How it makes them feel`,social:`How it makes them look to others`},v=e=>e.satisfaction>e.importance?`overserved`:e.opportunity>10?`underserved`:`served`,y={underserved:`Underserved`,served:`Appropriately served`,overserved:`Overserved`},b=()=>window.matchMedia(`(max-width: 599px)`).matches;function x(e,t,n,r){let i=Math.max(1,...e.map(e=>e.visitors)),a=e.map((e,a)=>{let o=e.satisfaction/10*t,s=(1-e.importance/10)*n;return{t:e,n:a+1,r:r*(12+16*Math.sqrt(e.visitors/i)),x:o,y:s,px:o,py:s}});for(let e=0;e<60;e++){let e=!1;for(let t=0;t<a.length;t++)for(let n=t+1;n<a.length;n++){let r=a[t],i=a[n],o=i.x-r.x,s=i.y-r.y,c=Math.hypot(o,s)||.01,l=r.r+i.r+2;if(c<l){let t=(l-c)/2,n=o/c,a=s/c;r.x-=n*t,r.y-=a*t,i.x+=n*t,i.y+=a*t,e=!0}}if(a.forEach(e=>{e.x=Math.min(t,Math.max(0,e.x)),e.y=Math.min(n,Math.max(0,e.y))}),!e)break}return a}function S(e,t,r){let i=a();if(!e.length)return s`<p class="m3-supporting">No jobs found in this data.</p>`;let o=b(),c=o?260:640,l=o?300:340,u=x(e,c,l,o?.75:1),d=(e,t)=>`${100*e/t}%`,p=[...new Set(e.map(e=>e.job_dimension))],m=[0,2,4,6,8,10],h={underserved:0,served:0,overserved:0};return e.forEach(e=>{h[v(e)]+=1}),s`<div class="jt" @pointerleave=${()=>r(null)}>
    <div class="jt-y-title" aria-hidden="true">Importance</div>
    <div class="jt-y-ticks" aria-hidden="true">${m.map(e=>s`<span style="bottom:${d(e,10)}">${e}</span>`)}</div>
    <div class="jt-plot" role="group" aria-label=${`Opportunity landscape: ${e.length} jobs. ${h.underserved} underserved, ${h.served} appropriately served, ${h.overserved} overserved.`}>
      <svg class="jt-zones" viewBox="0 0 10 10" preserveAspectRatio="none" aria-hidden="true">
        ${f`<polygon class="z-over" points="0,10 10,10 10,0"/>
          <polygon class="z-under" points="0,0 10,0 0,5"/>
          ${m.map(e=>f`<line class="grid" x1=${e} x2=${e} y1="0" y2="10"/><line class="grid" x1="0" x2="10" y1=${e} y2=${e}/>`)}
          <line class="edge" x1="0" y1="10" x2="10" y2="0"/><line class="edge" x1="0" y1="5" x2="10" y2="0"/>`}
      </svg>
      <span class="jt-zone under" aria-hidden="true">${n(`target`,`sm`)}Underserved <b>${h.underserved}</b></span>
      <span class="jt-zone served" aria-hidden="true">Appropriately served <b>${h.served}</b></span>
      <span class="jt-zone over" aria-hidden="true">Overserved <b>${h.overserved}</b></span>
      ${u.filter(e=>Math.hypot(e.x-e.px,e.y-e.py)>3).map(e=>s`<span class="jt-pin" aria-hidden="true"
          style="left:${d(e.px,c)};top:${d(e.py,l)}"></span>`)}
      <svg class="jt-leaders" viewBox="0 0 ${c} ${l}" preserveAspectRatio="none" aria-hidden="true">
        ${u.filter(e=>Math.hypot(e.x-e.px,e.y-e.py)>3).map(e=>f`<line x1=${e.px} y1=${e.py} x2=${e.x} y2=${e.y}/>`)}
      </svg>
      ${[...u].sort((e,t)=>t.r-e.r).map(e=>{let n=e.t,a=`${e.n}. ${n.label}\n${i.cap(n.job_dimension)} job, ${y[v(n)].toLowerCase()}\nImportance ${n.importance}, satisfaction ${n.satisfaction}, opportunity ${n.opportunity}\n${i.num(n.visitors)} visitors`;return s`<a class="jt-bubble ${t===n.id?`hl`:``} ${t&&t!==n.id?`dim`:``}" href=${`/jobs/${n.id}`} data-tab-link="jobs" data-item=${n.id}
          aria-label=${`${a.replace(/\n/g,`. `)}. Open the job`} data-tip=${a}
          style="left:${d(e.x,c)};top:${d(e.y,l)};--r:${e.r}px;--c:${g[n.job_dimension]||`var(--series-1)`}"
          @pointerenter=${()=>r(n.id)} @focus=${()=>r(n.id)} @blur=${()=>r(null)}>${e.n}</a>`})}
    </div>
    <div class="jt-x-ticks" aria-hidden="true">${m.map(e=>s`<span style="left:${d(e,10)}">${e}</span>`)}</div>
    <div class="jt-x-title" aria-hidden="true">Satisfaction</div>
  </div>
  <div class="jt-legend">
    ${p.map(e=>s`<span class="jt-key" title=${_[e]||``}><i style="--c:${g[e]||`var(--series-1)`}"></i>${i.cap(e)}</span>`)}
    <span class="jt-key zone"><i class="under"></i>Underserved ${h.underserved}</span>
    <span class="jt-key zone"><i class="served"></i>Appropriately served ${h.served}</span>
    <span class="jt-key zone"><i class="over"></i>Overserved ${h.overserved}</span>
    <span class="jt-key size"><i class="s"></i><i class="l"></i>Bubble size: visitors</span>
    <span class="jt-key">${n(`hash`,`sm`)}Number: rank in the list below</span>
  </div>`}function C(e,t){let n=e?.jobs||[];return n.find(e=>e.id===t)||n.find(e=>(e.task_ids||[]).includes(t))}function w(e,t,n){return(e?.tasks)?.some(e=>e.id===t)||!n?t:n.task_ids?.length===1?n.task_ids[0]:null}var T={functional:`Functional`,emotional:`Emotional`,social:`Social`};function E(e,t,r=!1){let o=a(),c=v(e),l=(e.tasks||[]).filter(e=>e.id!==t);return s`<section class="m3-card m3-job-context" style="--c:${g[e.job_dimension]||`var(--series-1)`}">
    ${i(`target`,`The job: ${e.label}`,d)}
    <p class="m3-job-statement">${e.job?.text} ${e.claims?.job?u(o.ev(e.claims.job,{compact:!0})):d}</p>
    <div class="m3-job-meta">
      <span class="m3-job-tag">${n(o.DIM_ICON?.[e.job_dimension]||`wrench`,`sm`)}${T[e.job_dimension]||o.cap(e.job_dimension)}</span>
      ${r?d:s`<span class="m3-job-tag zone-${c}">${n(c===`underserved`?`target`:c===`overserved`?`trending-down`:`circle-check`,`sm`)}${y[c]}</span>`}
      <span class="m3-job-fact">Importance ${e.importance}${e.importance_source===`team`?``:` (default)`}</span>
      ${r?d:s`<span class="m3-job-fact">Satisfaction ${e.satisfaction}</span>
      <span class="m3-job-fact">Opportunity ${Number(e.opportunity).toFixed(1)}</span>`}
    </div>
    ${r&&!t?s`<p class="m3-note">Too few visitors in this audience do this job, so no numbers are shown.</p>`:d}
    ${l.length||!t&&(e.tasks||[]).length?s`<h3 class="m3-sub">${t?`Other ways this job is measured`:`Ways this job is measured`}</h3>
      <ul class="m3-job-tasks" aria-label="Ways this job is measured">${(t?l:e.tasks).map(e=>s`<li>
        <a class="m3-link" href=${`/jobs/${e.id}`} data-tab-link="jobs" data-item=${e.id}>${e.label}</a>
        ${r?d:s`<span class="m3-hint">${o.num(e.visitors)} visitors, ${o.pct(e.success_rate)} succeed</span>`}</li>`)}</ul>`:d}
  </section>`}var D=e=>e==null?`–`:e<90?`${Math.round(e)} s`:`${(e/60).toFixed(1)} min`,O=class extends o{constructor(...e){super(...e),this.detail=null,this.error=``,this.loadedFor=``}static{this.properties={...o.properties,detail:{state:!0},error:{state:!0}}}get ownJob(){return C(this.data,this.item)}get job(){return this.ownJob||C(c()?.data(),this.item)}get taskId(){return w(this.data,this.item,this.job)}updated(){let e=`${this.item}|${this.scope}|${window.uxa?.periodQuery?.()||``}`;e!==this.loadedFor&&(this.loadedFor=e,this.taskId?this.load():this.detail=null)}async load(){let e=[this.scope&&this.scope!==`all`?`persona=${encodeURIComponent(this.scope)}`:``,window.uxa?.periodQuery?.()||``].filter(Boolean).join(`&`),t=e?`?${e}`:``;try{this.detail=await p(`/api/tasks/${encodeURIComponent(this.taskId??``)}${t}`),this.error=``}catch(e){this.detail=null,this.error=e instanceof Error?e.message:String(e)}}render(){let e=(this.data?.tasks)?.find(e=>e.id===this.item)||this.job,r=this.job,i=r?E(r,this.taskId,!this.ownJob):d,a=this.detail?.label||(this.taskId?e?.label:r?.label)||`Job`,o=d,c=this.taskId||r?{tab:`jtbd-setup`,item:r?.id||this.taskId,label:`Edit the job`}:null,l=t(a,r?void 0:e?.job?.text,void 0,h(this,`jobs`),{crumbs:[{label:`Jobs to be done`,tab:`jobs`}],studio:c});if(!this.taskId)return s`${o}${l}${i}`;if(this.error)return s`${o}${l}<section class="m3-card m3-banner error">${n(`circle-alert`)}<p>Could not load this job: ${this.error}</p>
      <md-text-button @click=${()=>this.load()}>Try again</md-text-button></section>`;let u=this.detail;return u?s`${o}${l}${i}
      ${u.enough?this.stats(u):d}
      ${u.enough?this.twoNumbers(u):d}
      ${this.measured(u)}
      ${u.enough?s`${this.funnel(u)}${this.who(u)}${this.pages(u)}${this.routes(u)}${this.exits(u)}`:s`<section class="m3-card m3-banner">${n(`info`)}<p>Fewer than ${u.k} visitors ${this.scope===`all`?``:`in this persona `}started this job,
          so no numbers are shown. Small groups could point to individual people.</p></section>`}`:s`${o}${l}<p class="m3-supporting">Loading…</p>`}stats(e){let t=a();return l([{icon:`users`,label:`Visitors who started`,value:t.num(e.visitors)},{icon:`circle-check`,label:`Job success`,value:t.pct(e.success_rate)},{icon:`layers`,label:`Median pages`,value:String(e.median_steps)},{icon:`clock`,label:`Median time`,value:D(e.median_seconds)},{icon:`triangle-alert`,label:`Friction per attempt`,value:(e.friction_per_attempt??0).toFixed(2)}])}twoNumbers(e){let t=a(),n=e.definition.success_goals||[],r=e.other_goal_visitors;return s`<section class="m3-card">
      ${i(`info`,`Job success and the goal`)}
      <p class="m3-body">Job success counts only visitors who opened this job's start pages and then reached its goal${n.length?s` (${n.map((e,t)=>s`${t?`, `:``}“${e}”`)})`:d} in the same visit.
        A goal can also be reached without starting here, so the total for the goal on the whole site is usually higher.${r?s` ${t.num(r)} ${r===1?`visitor`:`visitors`} started this job and finished on a different goal.`:d}</p>
    </section>`}measured(e){let t=e.definition,r=!!c()?.can(`editor`),a=t.unknown_goals||[];return s`<section class="m3-card">
      ${i(`target`,`How it's measured`,t.source===`site`?d:s`<span class="m3-hint">Changed in Studio</span>`)}
      <ol class="m3-rules-explained">
        <li><strong>Start.</strong> ${t.text.start}</li>
        ${t.steps.length?s`<li><strong>Steps.</strong> The pages in between, in this order:
          ${t.steps.map((e,t)=>s`<span class="m3-step-words">${t+1}. ${e.label}: ${e.words}</span>`)}</li>`:d}
        <li><strong>Success.</strong> ${t.text.success}</li>
        <li><strong>Counting.</strong> ${t.text.count}</li>
      </ol>
      ${r?s`<details class="m3-exact-rules"><summary>Exact rules (page patterns)</summary>
        <div class="m3-code-list">${t.start.map(e=>s`<span>Start <code>${e}</code></span>`)}
          ${t.steps.map((e,t)=>s`<span>${t+1}. ${e.label} <code>${e.pattern}</code></span>`)}
          ${t.success_pages.map(e=>s`<span>Success <code>${e}</code></span>`)}</div></details>`:d}
      ${r&&a.length?s`<p class="m3-note">${n(`info`,`sm`)} No such goal in Studio › Goals: ${a.map(e=>`“${e}”`).join(`, `)}.
        <a href=${m(`goals`)} data-tab-link="goals">Add it there</a> or change the job.</p>`:d}
    </section>`}mf(e,t){return e.mouseflow?s`<md-text-button class="m3-mf" href=${e.mouseflow} target="_blank" rel="noopener"
      title=${t?`Opens your Mouseflow recordings. Filter them by the visited page ${t}.`:`Opens your Mouseflow recordings`}>
      <span slot="icon">${n(`scan-eye`)}</span>Recordings</md-text-button>`:d}funnel(e){let t=a(),r=e.funnel;return s`<section class="m3-card">
      ${i(`route`,`Steps from start to success`)}
      <ol class="m3-funnel">${r.map((i,a)=>{let o=a===r.length-1;return s`<li class="m3-funnel-step ${o?`success`:``}">
          <div class="m3-funnel-head"><span class="m3-funnel-num">${o?n(`circle-check`,`sm`):a+1}</span>
            <span class="m3-funnel-name">${i.step}</span>
            <span class="m3-trailing">${i.visitors==null?`fewer than ${e.k}`:`${t.num(i.visitors)} visitors`}, ${t.pct(i.share)}</span></div>
          <div class="m3-funnel-bar" role="img" aria-label=${`${i.step}: ${t.pct(i.share)} of the visitors who started`}><span style="width:${Math.max(1,i.share*100)}%"></span></div>
          ${i.struggled!=null||i.signals.length?s`<div class="m3-chips-inline">
            ${i.struggled==null?d:s`<span class="m3-assist plain">${n(`triangle-alert`,`sm`)}${t.pct(i.struggled)} had friction here</span>`}
            ${i.signals.map(e=>s`<span class="m3-assist plain" data-tip=${e.label}>${n(t.SIGNAL_ICON[e.signal]||`triangle-alert`,`sm`)}${t.short?t.short(e.label):e.label} (${e.count})</span>`)}
            ${o?d:this.mf(e,i.pattern)}
          </div>`:d}
          ${!o&&i.dropped?s`<div class="m3-funnel-drop">${n(`log-out`,`sm`)}<span><strong>${t.num(i.dropped)}</strong> stopped here
            (${t.pct(i.drop_share)} of those who got this far)</span></div>`:d}
          ${!o&&i.dropped==null?s`<div class="m3-funnel-drop muted">Fewer than ${e.k} stopped here.</div>`:d}
        </li>`})}</ol>
      <p class="m3-note">Each visitor counts once, at the furthest step reached in order. A visitor who succeeded counts as having passed every step.
        ${r.length<=2?s`No steps are defined yet, so the funnel only shows start and success. The pages and routes below show what people actually do${c()?.can(`editor`)?s`; add steps in <a href=${m(`jtbd-setup`,e.id)} data-tab-link="jtbd-setup" data-item=${e.id}>Studio › Jobs</a>`:``}.`:d}</p>
    </section>`}who(e){let t=a(),r=window.uxa,o=e.personas;return s`<section class="m3-card">
      ${i(`users`,`Who does it`)}
      ${o.length?s`<ul class="m3-list dense">${o.map(e=>{let i=t.persona(e.id);return s`<li><button class="m3-list-item interactive" data-scope=${e.id} style="--gc:${t.gc(e.group||{})}">
          <span class="m3-lead">${i?u(r.avatar(i,40)):n(`user`)}</span>
          <span class="m3-list-text"><span class="m3-list-headline">${e.alias}, ${e.title}</span>
            <span class="m3-list-supporting">${t.pct(e.share_of_task)} of the people doing this job · ${t.pct(e.share_of_persona)} of this persona try it
              ${e.fits_role?s` · <span class="m3-tag">${n(`badge-check`,`sm`)}Their own job</span>`:d}</span></span>
          <span class="m3-trailing">${u(t.statusFor(e.success_rate))}</span></button></li>`})}</ul>`:s`<p class="m3-supporting">No persona has at least ${e.k} visitors doing this job.</p>`}
      ${e.no_persona?s`<p class="m3-note">${t.num(e.no_persona)} visitors doing it belong to no persona.</p>`:d}
      <p class="m3-note">Counted across all visitors, also when a persona is in focus. The trailing number is each persona's success rate. Choose a persona to see the job through its eyes.</p>
    </section>`}pages(e){let t=a(),r=e.pages;return r.length?s`<section class="m3-card">
      ${i(`file-text`,`Pages people use for it`)}
      <div class="m3-cols-head" aria-hidden="true"><span>Page</span><span>Visitors</span><span>Success</span><span>Friction</span></div>
      <ul class="m3-list divided">${r.map(r=>s`<li class="m3-list-item m3-task-page">
        <div class="m3-list-text"><div class="m3-list-headline">${r.name||r.path}</div>
          <div class="m3-list-supporting">${[r.step?r.step===`Start`?`Start page`:`Step: ${r.step}`:null,r.topic].filter(Boolean).join(` · `)}${r.name&&r.name!==r.path?s` <code class="m3-path-code m3-hint">${r.path}</code>`:d}</div>
          ${r.signals.length?s`<div class="m3-chips-inline">${r.signals.map(e=>s`<span class="m3-assist plain" data-tip=${e.label}>${n(t.SIGNAL_ICON[e.signal]||`triangle-alert`,`sm`)}${t.short?t.short(e.label):e.label} (${e.count})</span>`)}${this.mf(e,r.path)}</div>`:d}</div>
        <span class="m3-metric" data-label="Visitors">${t.num(r.visitors)}</span>
        <span class="m3-metric" data-label="Success">${u(t.statusFor(r.success_rate))}</span>
        <span class="m3-metric" data-label="Friction">${r.struggled==null?`–`:t.pct(r.struggled)}</span>
      </li>`)}</ul>
      <p class="m3-note">Success: share of visitors on this page whose attempt succeeded. Friction: share who hit a friction signal on it. Pages with fewer than ${e.k} visitors are left out.</p>
    </section>`:d}routes(e){let t=a(),r=e.paths;return r.length?s`<section class="m3-card">
      ${i(`workflow`,`Most common routes`)}
      <ul class="m3-list divided">${r.map(e=>s`<li class="m3-list-item">
        <div class="m3-list-text"><div class="m3-route">${e.pages.map((e,t)=>s`${t?n(`arrow-right`,`sm`):d}<span>${e}</span>`)}</div>
          <div class="m3-list-supporting">${t.num(e.visitors)} visitors, ${t.pct(e.share)}</div></div>
        <span class="m3-trailing">${u(t.statusFor(e.success_rate))}</span></li>`)}</ul>
      <p class="m3-note">Pages grouped by topic from Page mapping, from the start page to success or the end of the visit.</p>
    </section>`:d}exits(e){let t=a(),r=e.exits;return r.length?s`<section class="m3-card">
      ${i(`log-out`,`Where unsuccessful visits ended`)}
      <ul class="m3-list dense">${r.map(r=>s`<li class="m3-list-item">
        <span class="m3-lead">${n(`log-out`,`sm`)}</span>
        <div class="m3-list-text"><div class="m3-list-headline">${r.name||r.path}</div>${r.name&&r.name!==r.path?s`<div class="m3-list-supporting"><code class="m3-path-code">${r.path}</code></div>`:d}</div>
        <span class="m3-trailing m3-row-actions">${t.num(r.visitors)} visitors${this.mf(e,r.path)}</span></li>`)}</ul>
    </section>`:d}};customElements.define(`uxa-task-detail`,O);var k=class extends o{constructor(...e){super(...e),this.hl=null}static{this.properties={...o.properties,hl:{state:!0}}}render(){let o=this.data;if(!o)return d;if(this.item)return s`<uxa-task-detail .data=${o} .scope=${this.scope} .item=${this.item}></uxa-task-detail>`;let c=a(),l=o.jobs??o.tasks,f=l[0]&&l[0].claims,p=Object.fromEntries(o.trends.tasks.map(e=>[e.id,e]));return s`
      ${t(`Jobs to be done`,`${r(o,!1)}. Choose a job to see its steps, how it is measured and who does it.`,e(this,`jobs`),h(this,`jobs`))}
      <section class="m3-card">${i(`chart-line`,`Opportunity landscape`,s`${f?u(c.ev(f.importance)):d}`)}
        ${S(l,this.hl,e=>{this.hl=e})}
        <p class="m3-note"><strong>Opportunity = importance + max(importance − satisfaction, 0).</strong>
          Importance: how much the job matters to the people who do it, rated 1 to 10 by your team (an assumption until a survey confirms it; unrated jobs sit in the middle of the scale).
          Satisfaction: observed job success in this period, 0 to 10. How many people try a job doesn't change its importance; it shows as the bubble size.
          Underserved: opportunity above 10. Overserved: satisfaction above importance.</p></section>
      <section class="m3-card">${i(`list-checks`,`Jobs, most opportunity first`,f?u(c.ev(f.success,{compact:!0})):d)}
        <div class="m3-cols-head" aria-hidden="true"><span>Job</span><span>Visitors</span><span>Success</span><span>Change</span><span>Opportunity</span></div>
        <ul class="m3-list divided">${l.map((e,t)=>s`<li class="m3-list-item m3-job ${this.hl===e.id?`hl`:``}"
          @pointerenter=${()=>{this.hl=e.id}} @pointerleave=${()=>{this.hl=null}}>
          <span class="m3-lead jt-num" style="--c:${g[e.job_dimension]||`var(--series-1)`}" aria-label=${`Rank ${t+1}`}>${t+1}</span>
          <div class="m3-list-text">
            <div class="m3-list-headline"><a class="m3-link" href=${`/jobs/${e.id}`} data-tab-link="jobs" data-item=${e.id}>${e.label}</a></div>
            <div class="m3-list-supporting">${e.job.text} ${u(c.ev(e.claims.job,{compact:!0}))}</div>
            ${(e.tasks?.length??0)>1?s`<ul class="m3-job-tasks" aria-label=${`Ways ${e.label} is measured`}>${e.tasks.map(e=>s`<li>
              <a class="m3-link" href=${`/jobs/${e.id}`} data-tab-link="jobs" data-item=${e.id}>${e.label}</a>
              <span class="m3-hint">${c.num(e.visitors)} visitors, ${c.pct(e.success_rate)} succeed</span></li>`)}</ul>`:d}
            <div class="m3-job-meta">
              <span class="m3-job-tag">${n(c.DIM_ICON[e.job_dimension]||`wrench`,`sm`)}${c.cap(e.job_dimension)}</span>
              <span class="m3-job-tag zone-${v(e)}">${n(v(e)===`underserved`?`target`:v(e)===`overserved`?`trending-down`:`circle-check`,`sm`)}${y[v(e)]}</span>
              ${e.success_drivers.length?s`<span class="m3-job-fact" data-tip=${`Success more likely after: ${e.success_drivers.map(e=>e.topic).join(`, `)}`}>Success after <b>${e.success_drivers[0].topic}</b>${e.success_drivers.length>1?` +${e.success_drivers.length-1}`:``}</span>`:d}
              ${e.top_exit_pages.length?s`<span class="m3-job-fact" data-tip=${`Most leave from: ${e.top_exit_pages.slice(0,3).map(e=>`${e.name||e.url} (${e.url})`).join(`, `)}`}>Top exit: <b>${e.top_exit_pages[0].name||e.top_exit_pages[0].url}</b></span>`:d}
              ${e.failing_visitors?s`<span class="m3-job-fact" data-tip="Visitors who started the job and didn't succeed in this period.">${c.num(e.failing_visitors)} didn't succeed</span>`:d}
              <span class="m3-job-fact" data-tip=${e.importance_source===`team`?`Importance rated by your team`:`Not rated yet: counts as 5 of 10`}>Importance ${e.importance}${e.importance_source===`team`?``:` (default)`}</span>
            </div>
          </div>
          <span class="m3-metric" data-label="Visitors">${c.num(e.visitors)}</span>
          <span class="m3-metric" data-label="Success">${u(c.statusFor(e.success_rate))}</span>
          <span class="m3-metric" data-label="Change">${p[e.id]?u(c.delta(p[e.id].change_points,!0,{points:!0})):`–`}</span>
          <span class="m3-metric strong" data-label="Opportunity">${Number(e.opportunity).toFixed(1)}</span>
        </li>`)}</ul></section>`}};customElements.define(`uxa-jobs`,k);export{k as UxaJobs};