import{L as e,P as t,t as n,z as r}from"../shell.js";import{a as i,c as a,d as o,i as s,n as c,o as l,r as u,s as d,t as f,u as p}from"./ui-hraN52Wm.js";import"./outlined-button-C1mAYZej.js";import{a as m}from"./settings-ui-qaVrLp0f.js";var h={functional:`var(--md-sys-color-primary)`,emotional:`var(--md-sys-color-secondary)`,social:`var(--md-sys-color-outline)`},g={functional:`Getting something done`,emotional:`How it makes them feel`,social:`How it makes them look to others`},_=e=>e.satisfaction>e.importance?`overserved`:e.opportunity>10?`underserved`:`served`,v={underserved:`Underserved`,served:`Appropriately served`,overserved:`Overserved`},y=()=>window.matchMedia(`(max-width: 599px)`).matches;function b(e,t,n,r){let i=Math.max(1,...e.map(e=>e.visitors)),a=e.map((e,a)=>{let o=e.satisfaction/10*t,s=(1-e.importance/10)*n;return{t:e,n:a+1,r:r*(12+16*Math.sqrt(e.visitors/i)),x:o,y:s,px:o,py:s}});for(let e=0;e<60;e++){let e=!1;for(let t=0;t<a.length;t++)for(let n=t+1;n<a.length;n++){let r=a[t],i=a[n],o=i.x-r.x,s=i.y-r.y,c=Math.hypot(o,s)||.01,l=r.r+i.r+2;if(c<l){let t=(l-c)/2,n=o/c,a=s/c;r.x-=n*t,r.y-=a*t,i.x+=n*t,i.y+=a*t,e=!0}}if(a.forEach(e=>{e.x=Math.min(t,Math.max(0,e.x)),e.y=Math.min(n,Math.max(0,e.y))}),!e)break}return a}function x(t,n,a){let o=i();if(!t.length)return e`<p class="m3-supporting">No jobs found in this data.</p>`;let s=y(),c=s?260:640,u=s?300:340,d=b(t,c,u,s?.75:1),f=(e,t)=>`${100*e/t}%`,p=[...new Set(t.map(e=>e.job_dimension))],m=[0,2,4,6,8,10],x={underserved:0,served:0,overserved:0};return t.forEach(e=>{x[_(e)]+=1}),e`<div class="jt" @pointerleave=${()=>a(null)}>
    <div class="jt-y-title" aria-hidden="true">Importance</div>
    <div class="jt-y-ticks" aria-hidden="true">${m.map(t=>e`<span style="bottom:${f(t,10)}">${t}</span>`)}</div>
    <div class="jt-plot" role="group" aria-label=${`Opportunity landscape: ${t.length} jobs. ${x.underserved} underserved, ${x.served} appropriately served, ${x.overserved} overserved.`}>
      <svg class="jt-zones" viewBox="0 0 10 10" preserveAspectRatio="none" aria-hidden="true">
        ${r`<polygon class="z-over" points="0,10 10,10 10,0"/>
          <polygon class="z-under" points="0,0 10,0 0,5"/>
          ${m.map(e=>r`<line class="grid" x1=${e} x2=${e} y1="0" y2="10"/><line class="grid" x1="0" x2="10" y1=${e} y2=${e}/>`)}
          <line class="edge" x1="0" y1="10" x2="10" y2="0"/><line class="edge" x1="0" y1="5" x2="10" y2="0"/>`}
      </svg>
      <span class="jt-zone under" aria-hidden="true">${l(`target`,`sm`)}Underserved <b>${x.underserved}</b></span>
      <span class="jt-zone served" aria-hidden="true">Appropriately served <b>${x.served}</b></span>
      <span class="jt-zone over" aria-hidden="true">Overserved <b>${x.overserved}</b></span>
      ${d.filter(e=>Math.hypot(e.x-e.px,e.y-e.py)>3).map(t=>e`<span class="jt-pin" aria-hidden="true"
          style="left:${f(t.px,c)};top:${f(t.py,u)}"></span>`)}
      <svg class="jt-leaders" viewBox="0 0 ${c} ${u}" preserveAspectRatio="none" aria-hidden="true">
        ${d.filter(e=>Math.hypot(e.x-e.px,e.y-e.py)>3).map(e=>r`<line x1=${e.px} y1=${e.py} x2=${e.x} y2=${e.y}/>`)}
      </svg>
      ${[...d].sort((e,t)=>t.r-e.r).map(t=>{let r=t.t,i=`${t.n}. ${r.label}\n${o.cap(r.job_dimension)} job, ${v[_(r)].toLowerCase()}\nImportance ${r.importance}, satisfaction ${r.satisfaction}, opportunity ${r.opportunity}\n${o.num(r.visitors)} visitors`;return e`<span class="jt-bubble ${n===r.id?`hl`:``} ${n&&n!==r.id?`dim`:``}" tabindex="0" role="img"
          aria-label=${i.replace(/\n/g,`. `)} data-tip=${i}
          style="left:${f(t.x,c)};top:${f(t.y,u)};--r:${t.r}px;--c:${h[r.job_dimension]||`var(--series-1)`}"
          @pointerenter=${()=>a(r.id)} @focus=${()=>a(r.id)} @blur=${()=>a(null)}>${t.n}</span>`})}
    </div>
    <div class="jt-x-ticks" aria-hidden="true">${m.map(t=>e`<span style="left:${f(t,10)}">${t}</span>`)}</div>
    <div class="jt-x-title" aria-hidden="true">Satisfaction</div>
  </div>
  <div class="jt-legend">
    ${p.map(t=>e`<span class="jt-key" title=${g[t]||``}><i style="--c:${h[t]||`var(--series-1)`}"></i>${o.cap(t)}</span>`)}
    <span class="jt-key zone"><i class="under"></i>Underserved ${x.underserved}</span>
    <span class="jt-key zone"><i class="served"></i>Appropriately served ${x.served}</span>
    <span class="jt-key zone"><i class="over"></i>Overserved ${x.overserved}</span>
    <span class="jt-key size"><i class="s"></i><i class="l"></i>Bubble size: visitors</span>
    <span class="jt-key">${l(`hash`,`sm`)}Number: rank in the list below</span>
  </div>`}var S=e=>e==null?`–`:e<90?`${Math.round(e)} s`:`${(e/60).toFixed(1)} min`,C=class extends f{constructor(...e){super(...e),this.detail=null,this.error=``,this.loadedFor=``}static{this.properties={...f.properties,detail:{state:!0},error:{state:!0}}}updated(){let e=`${this.item}|${this.scope}|${window.uxa?.periodQuery?.()||``}`;e!==this.loadedFor&&(this.loadedFor=e,this.load())}async load(){let e=[this.scope&&this.scope!==`all`?`persona=${encodeURIComponent(this.scope)}`:``,window.uxa?.periodQuery?.()||``].filter(Boolean).join(`&`),t=e?`?${e}`:``;try{this.detail=await m(`/api/tasks/${encodeURIComponent(this.item)}${t}`),this.error=``}catch(e){this.detail=null,this.error=e instanceof Error?e.message:String(e)}}render(){let n=(this.data?.tasks)?.find(e=>e.id===this.item),r=this.detail?.label||n?.label||`Task`,i=e`<md-text-button class="m3-back" @click=${()=>this.go(`jobs`)}><span slot="icon">${l(`arrow-back`)}</span>Jobs to be done</md-text-button>`,a=d(r,n?.job?.text,void 0,s(this,`jobs`));if(this.error)return e`${i}${a}<section class="m3-card m3-banner error">${l(`circle-alert`)}<p>Could not load this task: ${this.error}</p>
      <md-text-button @click=${()=>this.load()}>Try again</md-text-button></section>`;let o=this.detail;return o?e`${i}${a}
      ${o.enough?this.stats(o):t}
      ${this.measured(o)}
      ${o.enough?e`${this.funnel(o)}${this.who(o)}${this.pages(o)}${this.routes(o)}${this.exits(o)}`:e`<section class="m3-card m3-banner">${l(`info`)}<p>Fewer than ${o.k} visitors ${this.scope===`all`?``:`in this persona `}started this task,
          so no numbers are shown. Small groups could point to individual people.</p></section>`}`:e`${i}${a}<p class="m3-supporting">Loading…</p>`}stats(e){let t=i();return o([{icon:`users`,label:`Visitors who started`,value:t.num(e.visitors)},{icon:`circle-check`,label:`Succeeded`,value:t.pct(e.success_rate)},{icon:`layers`,label:`Median pages`,value:String(e.median_steps)},{icon:`clock`,label:`Median time`,value:S(e.median_seconds)},{icon:`triangle-alert`,label:`Friction per attempt`,value:(e.friction_per_attempt??0).toFixed(2)}])}measured(r){let i=r.definition,a=i.success_goals.filter(e=>!(this.data?.trends?.periods?.current?.goals||[]).some(t=>t.goal===e));return e`<section class="m3-card">
      ${c(`target`,`How it's measured`,i.source===`site`?t:e`<span class="m3-hint">Changed in Setup</span>`)}
      <ol class="m3-rules-explained">
        <li><strong>Start.</strong> ${i.text.start}</li>
        ${i.steps.length?e`<li><strong>Steps.</strong> The pages in between, in this order:
          ${i.steps.map((t,n)=>e`<span class="m3-step-words">${n+1}. ${t.label}: ${t.words}</span>`)}</li>`:t}
        <li><strong>Success.</strong> ${i.text.success}</li>
        <li><strong>Counting.</strong> ${i.text.count}</li>
      </ol>
      ${n()?.can(`editor`)?e`<details class="m3-exact-rules"><summary>Exact rules (page patterns)</summary>
        <div class="m3-code-list">${i.start.map(t=>e`<span>Start <code>${t}</code></span>`)}
          ${i.steps.map((t,n)=>e`<span>${n+1}. ${t.label} <code>${t.pattern}</code></span>`)}
          ${i.success_pages.map(t=>e`<span>Success <code>${t}</code></span>`)}</div></details>`:t}
      ${a.length?e`<p class="m3-note">${l(`info`,`sm`)} No such goal in Setup > Goals: ${a.map(e=>`“${e}”`).join(`, `)}. Add it there or change the task.</p>`:t}
      <div class="m3-actions">
        <md-outlined-button @click=${()=>this.go(`tasks-setup`,void 0,null,r.id)}><span slot="icon">${l(`settings`)}</span>Change how this task is measured</md-outlined-button>
        <md-text-button @click=${()=>this.go(`goals`)}>Goals</md-text-button>
      </div>
    </section>`}mf(n,r){return n.mouseflow?e`<md-text-button class="m3-mf" href=${n.mouseflow} target="_blank" rel="noopener"
      title=${r?`Opens your Mouseflow recordings. Filter them by the visited page ${r}.`:`Opens your Mouseflow recordings`}>
      <span slot="icon">${l(`scan-eye`)}</span>Recordings</md-text-button>`:t}funnel(n){let r=i(),a=n.funnel;return e`<section class="m3-card">
      ${c(`route`,`Steps from start to success`)}
      <ol class="m3-funnel">${a.map((i,o)=>{let s=o===a.length-1;return e`<li class="m3-funnel-step ${s?`success`:``}">
          <div class="m3-funnel-head"><span class="m3-funnel-num">${s?l(`circle-check`,`sm`):o+1}</span>
            <span class="m3-funnel-name">${i.step}</span>
            <span class="m3-trailing">${i.visitors==null?`fewer than ${n.k}`:`${r.num(i.visitors)} visitors`}, ${r.pct(i.share)}</span></div>
          <div class="m3-funnel-bar" role="img" aria-label=${`${i.step}: ${r.pct(i.share)} of the visitors who started`}><span style="width:${Math.max(1,i.share*100)}%"></span></div>
          ${i.struggled!=null||i.signals.length?e`<div class="m3-chips-inline">
            ${i.struggled==null?t:e`<span class="m3-assist plain">${l(`triangle-alert`,`sm`)}${r.pct(i.struggled)} had friction here</span>`}
            ${i.signals.map(t=>e`<span class="m3-assist plain" data-tip=${t.label}>${l(r.SIGNAL_ICON[t.signal]||`triangle-alert`,`sm`)}${r.short?r.short(t.label):t.label} (${t.count})</span>`)}
            ${s?t:this.mf(n,i.pattern)}
          </div>`:t}
          ${!s&&i.dropped?e`<div class="m3-funnel-drop">${l(`log-out`,`sm`)}<span><strong>${r.num(i.dropped)}</strong> stopped here
            (${r.pct(i.drop_share)} of those who got this far)</span></div>`:t}
          ${!s&&i.dropped==null?e`<div class="m3-funnel-drop muted">Fewer than ${n.k} stopped here.</div>`:t}
        </li>`})}</ol>
      <p class="m3-note">Each visitor counts once, at the furthest step reached in order. A visitor who succeeded counts as having passed every step.
        ${a.length<=2?e`No steps are defined yet, so the funnel only shows start and success. The pages and routes below show what people actually do;
        add steps in <a href="/tasks-setup" data-tab-link="tasks-setup" data-item=${n.id}>Setup › Tasks</a>.`:t}</p>
    </section>`}who(n){let r=i(),a=window.uxa,o=n.personas;return e`<section class="m3-card">
      ${c(`users`,`Who does it`)}
      ${o.length?e`<ul class="m3-list dense">${o.map(n=>{let i=r.persona(n.id);return e`<li><button class="m3-list-item interactive" data-scope=${n.id} style="--gc:${r.gc(n.group||{})}">
          <span class="m3-lead">${i?p(a.avatar(i,40)):l(`user`)}</span>
          <span class="m3-list-text"><span class="m3-list-headline">${n.alias}, ${n.title}</span>
            <span class="m3-list-supporting">${r.pct(n.share_of_task)} of the people doing this task · ${r.pct(n.share_of_persona)} of this persona try it
              ${n.fits_role?e` · <span class="m3-tag">${l(`badge-check`,`sm`)}Their own job</span>`:t}</span></span>
          <span class="m3-trailing">${p(r.statusFor(n.success_rate))}</span></button></li>`})}</ul>`:e`<p class="m3-supporting">No persona has at least ${n.k} visitors doing this task.</p>`}
      ${n.no_persona?e`<p class="m3-note">${r.num(n.no_persona)} visitors doing it belong to no persona.</p>`:t}
      <p class="m3-note">Counted across all visitors, also when a persona is in focus. The trailing number is each persona's success rate. Choose a persona to see the task through its eyes.</p>
    </section>`}pages(n){let r=i(),a=n.pages;return a.length?e`<section class="m3-card">
      ${c(`file-text`,`Pages people use for it`)}
      <div class="m3-cols-head" aria-hidden="true"><span>Page</span><span>Visitors</span><span>Success</span><span>Friction</span></div>
      <ul class="m3-list divided">${a.map(i=>e`<li class="m3-list-item m3-task-page">
        <div class="m3-list-text"><div class="m3-list-headline"><code class="m3-path-code">${i.path}</code></div>
          <div class="m3-list-supporting">${[i.step?i.step===`Start`?`Start page`:`Step: ${i.step}`:null,i.topic].filter(Boolean).join(` · `)}</div>
          ${i.signals.length?e`<div class="m3-chips-inline">${i.signals.map(t=>e`<span class="m3-assist plain" data-tip=${t.label}>${l(r.SIGNAL_ICON[t.signal]||`triangle-alert`,`sm`)}${r.short?r.short(t.label):t.label} (${t.count})</span>`)}${this.mf(n,i.path)}</div>`:t}</div>
        <span class="m3-metric" data-label="Visitors">${r.num(i.visitors)}</span>
        <span class="m3-metric" data-label="Success">${p(r.statusFor(i.success_rate))}</span>
        <span class="m3-metric" data-label="Friction">${i.struggled==null?`–`:r.pct(i.struggled)}</span>
      </li>`)}</ul>
      <p class="m3-note">Success: share of visitors on this page whose attempt succeeded. Friction: share who hit a friction signal on it. Pages with fewer than ${n.k} visitors are left out.</p>
    </section>`:t}routes(n){let r=i(),a=n.paths;return a.length?e`<section class="m3-card">
      ${c(`workflow`,`Most common routes`)}
      <ul class="m3-list divided">${a.map(n=>e`<li class="m3-list-item">
        <div class="m3-list-text"><div class="m3-route">${n.pages.map((n,r)=>e`${r?l(`arrow-right`,`sm`):t}<span>${n}</span>`)}</div>
          <div class="m3-list-supporting">${r.num(n.visitors)} visitors, ${r.pct(n.share)}</div></div>
        <span class="m3-trailing">${p(r.statusFor(n.success_rate))}</span></li>`)}</ul>
      <p class="m3-note">Pages grouped by topic from Page mapping, from the start page to success or the end of the visit.</p>
    </section>`:t}exits(n){let r=i(),a=n.exits;return a.length?e`<section class="m3-card">
      ${c(`log-out`,`Where unsuccessful visits ended`)}
      <ul class="m3-list dense">${a.map(t=>e`<li class="m3-list-item">
        <span class="m3-lead">${l(`log-out`,`sm`)}</span>
        <div class="m3-list-text"><code class="m3-path-code">${t.path}</code></div>
        <span class="m3-trailing m3-row-actions">${r.num(t.visitors)} visitors${this.mf(n,t.path)}</span></li>`)}</ul>
    </section>`:t}};customElements.define(`uxa-task-detail`,C);var w=class extends f{constructor(...e){super(...e),this.hl=null}static{this.properties={...f.properties,hl:{state:!0}}}render(){let n=this.data;if(!n)return t;if(this.item)return e`<uxa-task-detail .data=${n} .scope=${this.scope} .item=${this.item}></uxa-task-detail>`;let r=i(),o=n.tasks[0]&&n.tasks[0].claims,f=Object.fromEntries(n.trends.tasks.map(e=>[e.id,e])),m=n.tasks.filter(e=>e.importance_source!==`team`);return e`
      ${d(`Jobs to be done`,`${a(n,!1)}. Choose a job to see its steps, how it is measured and who does it.`,u(this,`jobs`),s(this,`jobs`))}
      ${m.length?e`<section class="m3-card m3-banner">${l(`info`)}<p>${m.length===n.tasks.length?`No job has`:`${m.length} of ${n.tasks.length} jobs have`} an importance
        rating yet, so they sit in the middle of the scale. Rate them in Setup › Tasks.</p>
        <md-text-button @click=${()=>this.go(`tasks-setup`,`all`)}>Rate the jobs</md-text-button></section>`:t}
      <section class="m3-card">${c(`chart-line`,`Opportunity landscape`,e`${o?p(r.ev(o.importance)):t}`)}
        ${x(n.tasks,this.hl,e=>{this.hl=e})}
        <p class="m3-note"><strong>Opportunity = importance + max(importance − satisfaction, 0).</strong>
          Importance: how much the job matters to the people who do it, rated 1 to 10 by your team in Setup › Tasks (an assumption until a survey confirms it).
          Satisfaction: observed task success in this period, 0 to 10. How many people try a job doesn't change its importance; it shows as the bubble size.
          Underserved: opportunity above 10. Overserved: satisfaction above importance.</p></section>
      <section class="m3-card">${c(`list-checks`,`Jobs, most opportunity first`,o?p(r.ev(o.success,{compact:!0})):t)}
        <div class="m3-cols-head" aria-hidden="true"><span>Job</span><span>Visitors</span><span>Success</span><span>Change</span><span>Opportunity</span></div>
        <ul class="m3-list divided">${n.tasks.map((n,i)=>e`<li class="m3-list-item m3-job ${this.hl===n.id?`hl`:``}"
          @pointerenter=${()=>{this.hl=n.id}} @pointerleave=${()=>{this.hl=null}}>
          <span class="m3-lead jt-num" style="--c:${h[n.job_dimension]||`var(--series-1)`}" aria-label=${`Rank ${i+1}`}>${i+1}</span>
          <div class="m3-list-text">
            <div class="m3-list-headline"><a class="m3-link" href=${`/jobs/${n.id}`} data-tab-link="jobs" data-item=${n.id}>${n.label}</a></div>
            <div class="m3-list-supporting">${n.job.text} ${p(r.ev(n.claims.job,{compact:!0}))}</div>
            <div class="m3-job-meta">
              <span class="m3-job-tag">${l(r.DIM_ICON[n.job_dimension]||`wrench`,`sm`)}${r.cap(n.job_dimension)}</span>
              <span class="m3-job-tag zone-${_(n)}">${l(_(n)===`underserved`?`target`:_(n)===`overserved`?`trending-down`:`circle-check`,`sm`)}${v[_(n)]}</span>
              ${n.success_drivers.length?e`<span class="m3-job-fact" data-tip=${`Success more likely after: ${n.success_drivers.map(e=>e.topic).join(`, `)}`}>Success after <b>${n.success_drivers[0].topic}</b>${n.success_drivers.length>1?` +${n.success_drivers.length-1}`:``}</span>`:t}
              ${n.top_exit_pages.length?e`<span class="m3-job-fact" data-tip=${`Most leave from: ${n.top_exit_pages.slice(0,3).map(e=>`${e.name||e.url} (${e.url})`).join(`, `)}`}>Top exit: <b>${n.top_exit_pages[0].name||n.top_exit_pages[0].url}</b></span>`:t}
              ${n.failing_visitors?e`<span class="m3-job-fact" data-tip="Visitors who started the job and didn't succeed in this period.">${r.num(n.failing_visitors)} didn't succeed</span>`:t}
              <span class="m3-job-fact" data-tip=${n.importance_source===`team`?`Importance rated by your team in Setup › Tasks`:`Not rated yet: counts as 5 of 10`}>Importance ${n.importance}${n.importance_source===`team`?``:` (default)`}</span>
            </div>
          </div>
          <span class="m3-metric" data-label="Visitors">${r.num(n.visitors)}</span>
          <span class="m3-metric" data-label="Success">${p(r.statusFor(n.success_rate))}</span>
          <span class="m3-metric" data-label="Change">${f[n.id]?p(r.delta(f[n.id].change_points,!0,{points:!0})):`–`}</span>
          <span class="m3-metric strong" data-label="Opportunity">${Number(n.opportunity).toFixed(1)}</span>
        </li>`)}</ul></section>`}};customElements.define(`uxa-jobs`,w);export{w as UxaJobs};