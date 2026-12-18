import{F as e,H as t,R as n}from"../shell.js";import{a as r,n as i,o as a,s as o}from"./ui-BQrpFxLR.js";import{t as s}from"./api-CQKtp3If.js";import{a as c,f as l,i as u,l as d,n as f,s as p}from"./catalog-B-Bivm5W.js";import{a as m,i as h,n as g,t as _}from"./settings-ui-CuhAXF54.js";import"./checkbox-CcND1YUs.js";import"./filter-chip-Da3t1LjO.js";var v=[[`functional`,`Functional`],[`emotional`,`Emotional`],[`social`,`Social`]];function y(e,t,r,i=`Dimension`){return n`<fieldset class="m3-segmented"><legend class="sr-only">${i}</legend>
    ${v.map(([i,o])=>n`<label class="m3-segment ${t===i?`on`:``}">
      <input type="radio" name=${e} .value=${i} .checked=${t===i} @change=${()=>r(i)}>
      ${a(`check`,`sm`)}<span>${o}</span></label>`)}</fieldset>`}function b(t,r,i){let o=e=>{let n=Math.min(10,Math.max(1,(t??5)+e));n!==t&&r(n)},s=i.charAt(0).toLowerCase()+i.slice(1);return n`<div class="m3-stepper" role="group" aria-label=${i}>
    <md-icon-button aria-label=${`Lower ${s}`} aria-disabled=${t!=null&&t<=1?`true`:`false`} @click=${()=>o(-1)}>${a(`minus`)}</md-icon-button>
    <input type="number" min="1" max="10" step="1" inputmode="numeric" aria-label=${i} placeholder="–"
      .value=${t==null?``:String(t)} @input=${e=>{let t=m(e);r(t===``?null:Math.min(10,Math.max(1,Math.round(Number(t)))))}}>
    <md-icon-button aria-label=${`Raise ${s}`} aria-disabled=${t!=null&&t>=10?`true`:`false`} @click=${()=>o(1)}>${a(`add`)}</md-icon-button>
    <span class="sr-only" role="status">${t==null?`Not rated`:`Importance ${t}`}</span>
    ${t==null?n`<span class="m3-hint">Not rated, counts as 5</span>`:e}
  </div>`}var x={site:`From the site file`,edited:`Changed in the app`,custom:`Added in the app`};function S(t,i,o){let s=r(),c=o.loaded,l=c.jobs.find(e=>e.id===t.id),u=c.roles,d=c.tasks,f=d.map(e=>({value:e.id,label:e.label,keywords:e.id})),p=e=>d.find(t=>t.id===e)?.label||e,h=(e,n)=>o.edit({roles:n?[...new Set([...t.roles,e])]:t.roles.filter(t=>t!==e)}),g=l?.visitors==null?t.id&&l?`Fewer than ${c.k} visitors`:`New`:`${s.num(l.visitors)} visitors${l.opportunity==null?``:`, opportunity ${s.num(l.opportunity)}`}`,_=t.id||`new-${i}`;return n`<section class="m3-card m3-task-card">
    <details class="m3-expand" id=${`job-${_}`} ?open=${!t.id}>
      <summary>${a(`target`,`sm`)}<span>${t.label||`New job`}</span><span class="m3-hint">${g}</span>${a(`arrow-drop-down`,`m3-chevron`)}</summary>
      <div class="m3-task-form">
        <label class="m3-field"><span>Name</span><input .value=${t.label} placeholder="Keep experiments running" @input=${e=>o.edit({label:m(e)})}></label>
        <div class="m3-job-fields">
          <label class="m3-field"><span>When …</span><input .value=${t.situation} placeholder="our lab runs low on reagents" @input=${e=>o.edit({situation:m(e)})}></label>
          <label class="m3-field"><span>I want to …</span><input .value=${t.motivation} placeholder="reorder what we used before" @input=${e=>o.edit({motivation:m(e)})}></label>
          <label class="m3-field"><span>so I can …</span><input .value=${t.outcome} placeholder="keep experiments on schedule" @input=${e=>o.edit({outcome:m(e)})}></label>
        </div>
        <div class="m3-job-rate">
          <div class="m3-field"><span aria-hidden="true">Dimension</span>${y(`dim-${_}`,t.dimension,e=>o.edit({dimension:e}),`Dimension of ${t.label||`this job`}`)}</div>
          <div class="m3-field"><span>Importance, 1 to 10</span>${b(t.importance,e=>o.edit({importance:e}),`Importance of ${t.label||`this job`}`)}</div>
        </div>

        <fieldset class="m3-fieldset"><legend>Whose job it is</legend>
          <p class="m3-supporting">Personas of these roles show it as “Their own job”.</p>
          <md-chip-set aria-label="Roles">${u.map(e=>n`<md-filter-chip label=${e.label} ?selected=${t.roles.includes(e.id)}
            @click=${()=>h(e.id,!t.roles.includes(e.id))}></md-filter-chip>`)}</md-chip-set>
        </fieldset>

        <fieldset class="m3-fieldset"><legend>Tasks that measure it</legend>
          <uxa-autocomplete mode="multi" .values=${t.task_ids} .options=${f} label="Linked tasks" placeholder="Search tasks"
            .allowCustom=${!1} helper="A visitor gets the job done when any linked task succeeds."
            @change=${e=>o.edit({task_ids:e.detail})}></uxa-autocomplete>
          <div class="m3-actions m3-wrap">
            ${t.task_ids.map(e=>n`<md-text-button @click=${()=>o.openTask(e)}><span slot="icon">${a(`open-in-new`)}</span><span class="m3-ellipsis">Set up “${p(e)}”</span></md-text-button>`)}
            <md-text-button @click=${o.newTask}><span slot="icon">${a(`add`)}</span>Create a task for this job</md-text-button>
          </div>
        </fieldset>

        <div class="m3-actions">
          <span class="m3-hint">${x[t.source]||x.custom}</span>
          ${t.in_file?e:n`<md-text-button @click=${o.remove}>Remove this job</md-text-button>`}
        </div>
      </div>
    </details>
  </section>`}var C=e=>/^[\w.\-:]{1,80}$/.test(e)?null:`Use letters, digits, _ . - and : only.`,w=e=>e.detail,T=class extends _{constructor(...e){super(...e),this.embedded=!1,this.wasDirty=!1,this.url=`/api/settings/tasks`,this.scrolled=``,this.cat=null,this.jobs=[]}static{this.properties={..._.properties,cat:{state:!0},jobs:{state:!0},embedded:{type:Boolean}}}async reload(){await super.reload(),u().then(e=>{this.cat=e}),s(`/api/settings/jtbd`).then(e=>{this.jobs=e.jobs||[]}).catch(()=>{this.jobs=[]})}async refreshJobs(){this.jobs=(await s(`/api/settings/jtbd`)).jobs||[]}toDraft(e){return e.tasks.map(e=>({id:e.id,label:e.label,start:[...e.start],success_goals:[...e.success_goals],success_events:[...e.success_events],success_pages:[...e.success_pages],steps:e.steps.map(e=>({...e})),in_file:e.in_file,importance:e.importance??null,job:{...e.job||{}}}))}set(e){this.draft=e}updated(){if(this.wasDirty!==this.hasChanges&&(this.wasDirty=this.hasChanges,this.dispatchEvent(new CustomEvent(`tasks-changed`))),this.item&&this.loaded&&this.draft&&this.scrolled!==this.item){if(this.scrolled=this.item,this.item.startsWith(`new-`)){this.add(this.jobs.find(e=>e.id===this.item.slice(4)));return}let e=this.querySelector(`#task-${CSS.escape(this.item)}`);e&&(e.open=!0,e.scrollIntoView({block:`start`,behavior:d()}))}}render(){if(!this.loaded||!this.draft)return n`${this.embedded?e:o(`Tasks`)}${this.loading()}`;let t=this.loaded,r=this.draft;return n`
      ${this.embedded?n`<div class="m3-section-head"><h2 class="m3-section-title" id="tasks-section">Tasks and funnel steps</h2>
        <p class="m3-supporting">How each task is measured: where it starts, what counts as success, and the steps in between.</p></div>`:o(`Tasks`,`How each task is measured: where it starts, what counts as success, and the steps in between. Jobs to be done, the personas and the task pages all use these rules.`)}
      <section class="m3-card m3-banner">${a(`info`)}<p>A task starts on the first page of a visit that matches a start pattern. It succeeds when the
        <strong>same visit</strong> reaches one of its goals, events or success pages. Goals come from <a href="/admin/goals" data-tab-link="goals">Goals</a>,
        so a page goal such as an order confirmation also works with Mouseflow alone.</p></section>
      <div class="m3-stack">${r.map((e,n)=>this.task(e,n,t))}</div>
      <div class="m3-actions"><md-text-button @click=${()=>this.add()}><span slot="icon">${a(`add`)}</span>Add a task</md-text-button></div>
      ${t.customised?n`<section class="m3-card m3-banner">${a(`info`)}<p>Tasks were changed in the app. The site file (<code>taxonomy.yaml</code>) still holds the originals.</p>
        <md-text-button @click=${()=>this.reset()}>Reset to the site file</md-text-button></section>`:e}
      ${this.embedded?e:this.saveBar(()=>this.save())}`}focusTask(e){let t=this.querySelector(`#task-${CSS.escape(e)}`);t&&(t.open=!0,t.scrollIntoView({block:`start`,behavior:d()}),t.querySelector(`input`)?.focus({preventScroll:!0}))}addForJob(e){this.add(e)}task(t,i,o){let s=r(),u=this.draft,d=o.tasks.find(e=>e.id===t.id),h=e=>this.set(u.map((t,n)=>n===i?{...t,...e}:t)),g=[...new Set([...o.goals,...t.success_goals])],_=(e,n)=>h({success_goals:n?[...t.success_goals,e]:t.success_goals.filter(t=>t!==e)}),v=(e,n)=>h({steps:t.steps.map((t,r)=>r===e?{...t,...n}:t)}),y=(e,n)=>{if(e+n<0||e+n>=t.steps.length)return;let r=[...t.steps],[i]=r.splice(e,1);r.splice(e+n,0,i),h({steps:r})},b=p(this.cat,!0),x=f(this.cat,`spec`),S=d?.visitors==null?t.id?`Fewer than ${o.k} visitors`:`New`:`${s.num(d.visitors)} visitors, ${s.pct(d.success_rate)} succeed`;return n`<section class="m3-card m3-task-card">
      <details class="m3-expand" id=${`task-${t.id||`new-${i}`}`} ?open=${!t.id}>
        <summary>${a(`list-checks`,`sm`)}<span>${t.label||`New task`}</span><span class="m3-hint">${S}</span>${a(`arrow-drop-down`,`m3-chevron`)}</summary>
        <div class="m3-task-form">
          <label class="m3-field"><span>Name</span><input .value=${t.label} placeholder="e.g. Compare two instruments" @input=${e=>h({label:m(e)})}></label>
          <div class="m3-field m3-ac-field">
            <uxa-autocomplete mode="multi" .values=${t.start} .options=${b} .validate=${l} custom-label="Use pattern"
              label="Start pages" placeholder="Search pages or type a pattern such as ^/support/ordering/"
              helper="The task starts on the first page of a visit that matches one of these." @change=${e=>h({start:w(e)})}></uxa-autocomplete>
            ${c(this.cat,t.start)}</div>

          <fieldset class="m3-fieldset"><legend>Succeeds when the same visit reaches</legend>
            ${g.length?n`<ul class="m3-list dense m3-check-list">${g.map(r=>n`<li class="m3-list-item"><label class="m3-check-row">
              <md-checkbox touch-target="wrapper" ?checked=${t.success_goals.includes(r)} @change=${e=>_(r,e.target.checked)}></md-checkbox>
              <span>The goal “${r}”</span></label>${o.goals.includes(r)?e:n`<span class="m3-trailing">Not in Setup › Goals</span>`}</li>`)}</ul>`:n`<p class="m3-supporting">No goals yet. Add page goals in <a href="/admin/goals" data-tab-link="goals">Goals</a>.</p>`}
            <div class="m3-field m3-ac-field">
              <uxa-autocomplete mode="multi" .values=${t.success_pages} .options=${b} .validate=${l} custom-label="Use pattern"
                label="Or a page" placeholder="purchase-order-confirmation" @change=${e=>h({success_pages:w(e)})}></uxa-autocomplete>
              ${c(this.cat,t.success_pages)}</div>
            <div class="m3-field">
              <uxa-autocomplete mode="multi" .values=${t.success_events} .options=${x} .validate=${C} custom-label="Use event"
                label="Or an event" placeholder="conversion:po_upload, download, copy:sku"
                helper="conversion:po_upload is the analytics conversion po_upload; download is any download." @change=${e=>h({success_events:w(e)})}></uxa-autocomplete></div>
          </fieldset>

          <fieldset class="m3-fieldset"><legend>Steps in between (optional, in order)</legend>
            ${t.steps.length?n`<div class="m3-rule-table steps" role="table" aria-label="Steps">
              <div class="m3-rule-row head" role="row"><span role="columnheader">Step name</span><span role="columnheader">Address pattern</span><span></span></div>
              ${t.steps.map((e,r)=>n`<div class="m3-rule-row" role="row">
                <label class="m3-field bare" role="cell"><span class="sr-only">Step name</span><input .value=${e.label} placeholder="Upload form" @input=${e=>v(r,{label:m(e)})}></label>
                <div class="m3-field bare m3-ac-field" role="cell"><uxa-autocomplete .value=${e.pattern} .options=${b} .validate=${l} custom-label="Use pattern"
                  placeholder="^/support/ordering/purchase-order-upload" input-label="Address pattern" @change=${e=>v(r,{pattern:e.detail})}></uxa-autocomplete>
                  ${c(this.cat,e.pattern)}</div>
                <span role="cell" class="m3-row-actions">
                  <md-icon-button aria-label=${`Move step ${e.label||r+1} up`} aria-disabled=${r===0?`true`:`false`} @click=${()=>y(r,-1)}>${a(`chevron-up`)}</md-icon-button>
                  <md-icon-button aria-label=${`Move step ${e.label||r+1} down`} aria-disabled=${r===t.steps.length-1?`true`:`false`} @click=${()=>y(r,1)}>${a(`chevron-down`)}</md-icon-button>
                  <md-icon-button aria-label=${`Remove step ${e.label||r+1}`} @click=${()=>h({steps:t.steps.filter((e,t)=>t!==r)})}>${a(`close`)}</md-icon-button></span>
              </div>`)}</div>`:n`<p class="m3-supporting">No steps. The task page then shows only start and success, plus the routes people actually take.</p>`}
            <div class="m3-actions"><md-text-button @click=${()=>h({steps:[...t.steps,{label:``,pattern:``}]})}><span slot="icon">${a(`add`)}</span>Add a step</md-text-button></div>
          </fieldset>

          ${this.jobSummary(t)}

          <div class="m3-actions">
            ${t.id&&d?n`<md-text-button @click=${()=>this.go(`jobs`,`all`,null,t.id)}>Open the task page</md-text-button>`:e}
            ${t.in_file?e:n`<md-text-button @click=${()=>this.set(u.filter((e,t)=>t!==i))}>Remove this task</md-text-button>`}
          </div>
          <p class="m3-note">Patterns are matched against the page path without the country prefix (such as /DE-en or /US-en). Plain text matches anywhere; <code>^</code> matches the start.</p>
        </div>
      </details>
    </section>`}jobSummary(t){let i=r(),a=t.id?this.jobs.filter(e=>(e.task_ids||[]).includes(t.id)):[],o=e=>v.find(([t])=>t===e)?.[1]||`Functional`;return n`<fieldset class="m3-fieldset"><legend>The job behind it</legend>
      ${a.length?a.map(t=>n`<div class="m3-job-summary">
        <p class="m3-job-statement">${t.situation?n`When ${t.situation}, `:e}I want to ${t.motivation}${t.outcome?n`, so I can ${t.outcome}`:e}.</p>
        <p class="m3-hint">${t.label} · ${o(t.dimension)} · ${t.importance==null?`Importance not rated (counts as 5)`:`Importance ${i.num(t.importance)} of 10`}</p>
        <a class="m3-link" href=${`/admin/jtbd/${t.id}`} data-tab-link="jtbd-setup" data-item=${t.id}>Edit this job above</a></div>`):n`<p class="m3-supporting">${t.id?`No job is measured by this task yet.`:`Save the task first.`} Link it to a job in the
          job cards above, where importance, dimension and the job statement are set.</p>`}
    </fieldset>`}add(e){let t=e?{label:e.label,importance:e.importance??null,job:{situation:e.situation,motivation:e.motivation,outcome:e.outcome,dimension:e.dimension}}:{};this.set([...this.draft,{id:``,label:``,start:[],success_goals:[],success_events:[],success_pages:[],steps:[],in_file:!1,importance:null,job:{},...t}]),this.updateComplete.then(()=>{let e=this.querySelectorAll(`.m3-task-card`),t=e[e.length-1];t?.scrollIntoView({block:`center`,behavior:d()}),(t?.querySelector(`input`))?.focus({preventScroll:!0})})}async save(){let e=e=>e.map(e=>e.trim()).filter(Boolean),t=this.draft.map(t=>({id:t.id,label:t.label.trim(),start:e(t.start),success_goals:t.success_goals,success_events:e(t.success_events),success_pages:e(t.success_pages),steps:t.steps.filter(e=>e.pattern.trim()),importance:t.importance,job:t.job}));try{this.loaded=await h(this.url,{tasks:t},`Saving the tasks and rebuilding the analysis…`,`Tasks saved`),this.draft=this.toDraft(this.loaded)}catch(e){g(`Could not save the tasks`,e)}}async reset(){if(await window.uxaUI?.confirm({icon:`list-checks`,title:`Go back to the tasks from the site file?`,text:`Your changes to the tasks are removed, and tasks you added are deleted.`,confirm:`Reset`}))try{this.loaded=await h(this.url,{tasks:null},`Resetting the tasks and rebuilding the analysis…`,`Tasks reset`),this.draft=this.toDraft(this.loaded)}catch(e){g(`Could not reset the tasks`,e)}}};customElements.define(`uxa-task-setup`,T);var E=[`label`,`situation`,`motivation`,`outcome`,`dimension`,`importance`,`roles`,`task_ids`],D=(e,t)=>E.every(n=>JSON.stringify(e?.[n]??null)===JSON.stringify(t?.[n]??null)),O=class extends _{constructor(...e){super(...e),this.url=`/api/settings/jtbd`,this.scrolled=``}toDraft(e){return{jobs:e.jobs.map(e=>({id:e.id,label:e.label,situation:e.situation||``,motivation:e.motivation||``,outcome:e.outcome||``,dimension:e.dimension||`functional`,importance:e.importance??null,roles:[...e.roles],task_ids:[...e.task_ids],source:e.source,in_file:e.in_file})),situations:{...e.situations||{}}}}updated(){if(!(this.item&&this.loaded&&this.scrolled!==this.item&&this.onTasksRoute)&&this.item&&this.loaded&&this.scrolled!==this.item){this.scrolled=this.item;let e=this.querySelector(`#job-${CSS.escape(this.item)}`);e&&(e.open=!0,e.scrollIntoView({block:`start`,behavior:d()}))}}get onTasksRoute(){return t()?.state().tab===`tasks-setup`}get tasksEl(){return this.querySelector(`uxa-task-setup`)}get anyChanges(){return this.hasChanges||!!this.tasksEl?.hasChanges}editJob(e,t){this.set({jobs:this.draft.jobs.map((n,r)=>r===e?{...n,...t}:n)})}render(){if(!this.loaded||!this.draft)return n`${o(`Jobs & tasks`)}${this.loading()}`;let t=this.loaded,r=this.draft.jobs;return n`
      ${o(`Jobs & tasks`,`The jobs people come to the site to get done, and the tasks that measure them. A job's importance and its tasks set its place in the opportunity landscape.`)}
      ${this.quickRate(r)}
      <div class="m3-stack">${r.map((e,n)=>S(e,n,{loaded:t,edit:e=>this.editJob(n,e),remove:()=>this.set({jobs:r.filter((e,t)=>t!==n)}),openTask:e=>this.tasksEl?.focusTask(e),newTask:()=>this.tasksEl?.addForJob(this.loaded.jobs.find(t=>t.id===e.id)||e)}))}</div>
      <div class="m3-actions"><md-text-button @click=${()=>this.add()}><span slot="icon">${a(`add`)}</span>Add a job</md-text-button></div>
      ${this.situations(t)}
      <uxa-task-setup embedded .item=${this.onTasksRoute?this.item:``} @tasks-changed=${()=>this.requestUpdate()}></uxa-task-setup>
      ${t.customised?n`<section class="m3-card m3-banner">${a(`info`)}<p>Jobs were changed in the app. The site file (<code>taxonomy.yaml</code>) still holds the originals.</p>
        <md-text-button @click=${()=>this.reset()}>Reset to the site file</md-text-button></section>`:e}
      ${this.bar()}`}bar(){return this.anyChanges?n`<div class="m3-save-bar" role="region" aria-label="Unsaved changes">
      ${a(`info`,`sm`)}<span>Unsaved changes. Saving rebuilds the analysis, which takes about 30 seconds.</span>
      <md-text-button @click=${()=>this.discard()}>Discard</md-text-button>
      <md-filled-button @click=${()=>this.saveAll()}>Save</md-filled-button></div>`:e}discard(){super.discard(),this.tasksEl?.discard()}async saveAll(){let e=this.tasksEl;e?.hasChanges&&await e.save(),this.hasChanges&&(await this.save(),await e?.refreshJobs())}quickRate(t){let a=r(),o=e=>this.loaded.jobs.find(t=>t.id===e),s=t.filter(e=>e.importance==null).length;return n`<section class="m3-card">
      ${i(`gauge`,`Rate the jobs`,s?n`<span class="m3-hint">${s} not rated yet</span>`:e)}
      <p class="m3-body">How much each job matters to the people who do it, and what kind of job it is. Your team's rating is an assumption until
        research confirms it; a job without a rating counts as 5.</p>
      <div class="m3-rate-table" role="table" aria-label="Rate the jobs">
        <div class="m3-rate-row head" role="row"><span role="columnheader">Job</span><span role="columnheader">Importance</span>
          <span role="columnheader">Dimension</span><span role="columnheader">Opportunity</span></div>
        ${t.map((e,t)=>{let r=o(e.id),i=e.id||`new-${t}`;return n`<div class="m3-rate-row" role="row">
            <span role="cell"><a class="m3-link" href=${`#job-${i}`} @click=${e=>{e.preventDefault(),this.openCard(i)}}>${e.label||`New job`}</a></span>
            <span role="cell">${b(e.importance,e=>this.editJob(t,{importance:e}),`Importance of ${e.label||`this job`}`)}</span>
            <span role="cell">${y(`rate-${i}`,e.dimension,e=>this.editJob(t,{dimension:e}),`Dimension of ${e.label||`this job`}`)}</span>
            <span role="cell" class="m3-trailing">${r?.opportunity==null?`–`:e.importance===(r.importance??null)?a.num(r.opportunity):n`<span class="m3-stale" title="Updates when you save">${a.num(r.opportunity)}</span>`}</span>
          </div>`})}
      </div>
    </section>`}situations(e){let t=this.draft.situations,r=Object.keys(t);return n`<section class="m3-card"><details class="m3-expand">
      <summary>${a(`compass`,`sm`)}<span>Situations by channel (${r.length})</span>${a(`arrow-drop-down`,`m3-chevron`)}</summary>
      <p class="m3-supporting">The “When …” a persona gets when most of its visits come from one channel, such as organic search.</p>
      ${r.length?n`<div class="m3-stack tight">${r.map(e=>n`<label class="m3-field"><span><code>${e}</code></span>
        <input .value=${t[e]} @input=${n=>this.set({situations:{...t,[e]:m(n)}})}></label>`)}</div>`:n`<p class="m3-supporting">No channel situations in ${e.customised?`the app`:`the site file`}.</p>`}
    </details></section>`}openCard(e){let t=this.querySelector(`#job-${CSS.escape(e)}`);t&&(t.open=!0,t.scrollIntoView({block:`start`,behavior:d()}),t.querySelector(`input`)?.focus({preventScroll:!0}))}add(){let e={id:``,label:``,situation:``,motivation:``,outcome:``,dimension:`functional`,importance:null,roles:[],task_ids:[],source:`custom`,in_file:!1};this.set({jobs:[...this.draft.jobs,e]}),this.updateComplete.then(()=>this.openCard(`new-${this.draft.jobs.length-1}`))}async save(){let e=new Map(this.loaded.jobs.map(e=>[e.id,e])),t=this.draft.jobs.filter(t=>!t.in_file||t.source!==`site`||!D(t,e.get(t.id))).map(e=>({id:e.id,label:e.label.trim(),situation:e.situation,motivation:e.motivation,outcome:e.outcome,dimension:e.dimension,importance:e.importance,roles:e.roles,task_ids:e.task_ids})),n={jobs:t.length||this.loaded.customised?t:null};JSON.stringify(this.draft.situations)!==JSON.stringify(this.loaded.situations||{})&&(n.situations=this.draft.situations);try{this.loaded=await h(this.url,n,`Saving the jobs and rebuilding the analysis…`,`Jobs saved`),this.draft=this.toDraft(this.loaded)}catch(e){g(`Could not save the jobs`,e)}}async reset(){if(await window.uxaUI?.confirm({icon:`target`,title:`Go back to the jobs from the site file?`,text:`Your changes to the jobs are removed, and jobs you added are deleted.`,confirm:`Reset`}))try{this.loaded=await h(this.url,{jobs:null,situations:null},`Resetting the jobs and rebuilding the analysis…`,`Jobs reset`),this.draft=this.toDraft(this.loaded)}catch(e){g(`Could not reset the jobs`,e)}}};customElements.define(`uxa-jtbd-setup`,O);export{O as UxaJtbdSetup};