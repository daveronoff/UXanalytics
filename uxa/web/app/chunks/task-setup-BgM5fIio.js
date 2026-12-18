import{B as e,L as t}from"../shell.js";import"./checkbox-DsnETuRR.js";import{t as n}from"./api-CQKtp3If.js";import{a as r,f as i,i as a,l as o,n as s,s as c}from"./catalog-DlaE423m.js";import{a as l,o as u,s as d}from"./ui-Bn8Otwgi.js";import{i as f,n as p,r as m,t as h}from"./settings-ui-CGjsUwtr.js";import{t as g}from"./jtbd-setup-card-DgiQPLGW.js";var _=e=>/^[\w.\-:]{1,80}$/.test(e)?null:`Use letters, digits, _ . - and : only.`,v=e=>e.detail,y=class extends h{constructor(...e){super(...e),this.url=`/api/settings/tasks`,this.scrolled=``,this.cat=null,this.jobs=[]}static{this.properties={...h.properties,cat:{state:!0},jobs:{state:!0}}}async reload(){await super.reload(),a().then(e=>{this.cat=e}),n(`/api/settings/jtbd`).then(e=>{this.jobs=e.jobs||[]}).catch(()=>{this.jobs=[]})}toDraft(e){return e.tasks.map(e=>({id:e.id,label:e.label,start:[...e.start],success_goals:[...e.success_goals],success_events:[...e.success_events],success_pages:[...e.success_pages],steps:e.steps.map(e=>({...e})),in_file:e.in_file,importance:e.importance??null,job:{...e.job||{}}}))}set(e){this.draft=e}updated(){if(this.item&&this.loaded&&this.draft&&this.scrolled!==this.item){if(this.scrolled=this.item,this.item.startsWith(`new-`)){this.add(this.jobs.find(e=>e.id===this.item.slice(4)));return}let e=this.querySelector(`#task-${CSS.escape(this.item)}`);e&&(e.open=!0,e.scrollIntoView({block:`start`,behavior:o()}))}}render(){if(!this.loaded||!this.draft)return e`${d(`Tasks`)}${this.loading()}`;let n=this.loaded,r=this.draft;return e`
      ${d(`Tasks`,`How each task is measured: where it starts, what counts as success, and the steps in between. Jobs to be done, the personas and the task pages all use these rules.`)}
      <section class="m3-card m3-banner">${u(`info`)}<p>A task starts on the first page of a visit that matches a start pattern. It succeeds when the
        <strong>same visit</strong> reaches one of its goals, events or success pages. Goals come from <a href="/admin/goals" data-tab-link="goals">Goals</a>,
        so a page goal such as an order confirmation also works with Mouseflow alone.</p></section>
      <div class="m3-stack">${r.map((e,t)=>this.task(e,t,n))}</div>
      <div class="m3-actions"><md-text-button @click=${()=>this.add()}><span slot="icon">${u(`add`)}</span>Add a task</md-text-button></div>
      ${n.customised?e`<section class="m3-card m3-banner">${u(`info`)}<p>Tasks were changed in the app. The site file (<code>taxonomy.yaml</code>) still holds the originals.</p>
        <md-text-button @click=${()=>this.reset()}>Reset to the site file</md-text-button></section>`:t}
      ${this.saveBar(()=>this.save())}`}task(n,a,o){let d=l(),p=this.draft,m=o.tasks.find(e=>e.id===n.id),h=e=>this.set(p.map((t,n)=>n===a?{...t,...e}:t)),g=[...new Set([...o.goals,...n.success_goals])],y=(e,t)=>h({success_goals:t?[...n.success_goals,e]:n.success_goals.filter(t=>t!==e)}),b=(e,t)=>h({steps:n.steps.map((n,r)=>r===e?{...n,...t}:n)}),x=(e,t)=>{if(e+t<0||e+t>=n.steps.length)return;let r=[...n.steps],[i]=r.splice(e,1);r.splice(e+t,0,i),h({steps:r})},S=c(this.cat,!0),C=s(this.cat,`spec`),w=m?.visitors==null?n.id?`Fewer than ${o.k} visitors`:`New`:`${d.num(m.visitors)} visitors, ${d.pct(m.success_rate)} succeed`;return e`<section class="m3-card m3-task-card">
      <details class="m3-expand" id=${`task-${n.id||`new-${a}`}`} ?open=${!n.id}>
        <summary>${u(`list-checks`,`sm`)}<span>${n.label||`New task`}</span><span class="m3-hint">${w}</span>${u(`arrow-drop-down`,`m3-chevron`)}</summary>
        <div class="m3-task-form">
          <label class="m3-field"><span>Name</span><input .value=${n.label} placeholder="e.g. Compare two instruments" @input=${e=>h({label:f(e)})}></label>
          <div class="m3-field m3-ac-field">
            <uxa-autocomplete mode="multi" .values=${n.start} .options=${S} .validate=${i} custom-label="Use pattern"
              label="Start pages" placeholder="Search pages or type a pattern such as ^/support/ordering/"
              helper="The task starts on the first page of a visit that matches one of these." @change=${e=>h({start:v(e)})}></uxa-autocomplete>
            ${r(this.cat,n.start)}</div>

          <fieldset class="m3-fieldset"><legend>Succeeds when the same visit reaches</legend>
            ${g.length?e`<ul class="m3-list dense m3-check-list">${g.map(r=>e`<li class="m3-list-item"><label class="m3-check-row">
              <md-checkbox touch-target="wrapper" ?checked=${n.success_goals.includes(r)} @change=${e=>y(r,e.target.checked)}></md-checkbox>
              <span>The goal “${r}”</span></label>${o.goals.includes(r)?t:e`<span class="m3-trailing">Not in Setup › Goals</span>`}</li>`)}</ul>`:e`<p class="m3-supporting">No goals yet. Add page goals in <a href="/admin/goals" data-tab-link="goals">Goals</a>.</p>`}
            <div class="m3-field m3-ac-field">
              <uxa-autocomplete mode="multi" .values=${n.success_pages} .options=${S} .validate=${i} custom-label="Use pattern"
                label="Or a page" placeholder="purchase-order-confirmation" @change=${e=>h({success_pages:v(e)})}></uxa-autocomplete>
              ${r(this.cat,n.success_pages)}</div>
            <div class="m3-field">
              <uxa-autocomplete mode="multi" .values=${n.success_events} .options=${C} .validate=${_} custom-label="Use event"
                label="Or an event" placeholder="conversion:po_upload, download, copy:sku"
                helper="conversion:po_upload is the analytics conversion po_upload; download is any download." @change=${e=>h({success_events:v(e)})}></uxa-autocomplete></div>
          </fieldset>

          <fieldset class="m3-fieldset"><legend>Steps in between (optional, in order)</legend>
            ${n.steps.length?e`<div class="m3-rule-table steps" role="table" aria-label="Steps">
              <div class="m3-rule-row head" role="row"><span role="columnheader">Step name</span><span role="columnheader">Address pattern</span><span></span></div>
              ${n.steps.map((t,a)=>e`<div class="m3-rule-row" role="row">
                <label class="m3-field bare" role="cell"><span class="sr-only">Step name</span><input .value=${t.label} placeholder="Upload form" @input=${e=>b(a,{label:f(e)})}></label>
                <div class="m3-field bare m3-ac-field" role="cell"><uxa-autocomplete .value=${t.pattern} .options=${S} .validate=${i} custom-label="Use pattern"
                  placeholder="^/support/ordering/purchase-order-upload" input-label="Address pattern" @change=${e=>b(a,{pattern:e.detail})}></uxa-autocomplete>
                  ${r(this.cat,t.pattern)}</div>
                <span role="cell" class="m3-row-actions">
                  <md-icon-button aria-label=${`Move step ${t.label||a+1} up`} aria-disabled=${a===0?`true`:`false`} @click=${()=>x(a,-1)}>${u(`chevron-up`)}</md-icon-button>
                  <md-icon-button aria-label=${`Move step ${t.label||a+1} down`} aria-disabled=${a===n.steps.length-1?`true`:`false`} @click=${()=>x(a,1)}>${u(`chevron-down`)}</md-icon-button>
                  <md-icon-button aria-label=${`Remove step ${t.label||a+1}`} @click=${()=>h({steps:n.steps.filter((e,t)=>t!==a)})}>${u(`close`)}</md-icon-button></span>
              </div>`)}</div>`:e`<p class="m3-supporting">No steps. The task page then shows only start and success, plus the routes people actually take.</p>`}
            <div class="m3-actions"><md-text-button @click=${()=>h({steps:[...n.steps,{label:``,pattern:``}]})}><span slot="icon">${u(`add`)}</span>Add a step</md-text-button></div>
          </fieldset>

          ${this.jobSummary(n)}

          <div class="m3-actions">
            ${n.id&&m?e`<md-text-button @click=${()=>this.go(`jobs`,`all`,null,n.id)}>Open the task page</md-text-button>`:t}
            ${n.in_file?t:e`<md-text-button @click=${()=>this.set(p.filter((e,t)=>t!==a))}>Remove this task</md-text-button>`}
          </div>
          <p class="m3-note">Patterns are matched against the page path without the country prefix (such as /DE-en or /US-en). Plain text matches anywhere; <code>^</code> matches the start.</p>
        </div>
      </details>
    </section>`}jobSummary(n){let r=l(),i=n.id?this.jobs.filter(e=>(e.task_ids||[]).includes(n.id)):[],a=e=>g.find(([t])=>t===e)?.[1]||`Functional`;return e`<fieldset class="m3-fieldset"><legend>The job behind it</legend>
      ${i.length?i.map(n=>e`<div class="m3-job-summary">
        <p class="m3-job-statement">${n.situation?e`When ${n.situation}, `:t}I want to ${n.motivation}${n.outcome?e`, so I can ${n.outcome}`:t}.</p>
        <p class="m3-hint">${n.label} · ${a(n.dimension)} · ${n.importance==null?`Importance not rated (counts as 5)`:`Importance ${r.num(n.importance)} of 10`}</p>
        <a class="m3-link" href=${`/jtbd-setup/${n.id}`} data-tab-link="jtbd-setup" data-item=${n.id}>Edit in Setup › Jobs</a></div>`):e`<p class="m3-supporting">${n.id?`No job is measured by this task yet.`:`Save the task first.`} Link it to a job in
          <a class="m3-link" href="/admin/jtbd" data-tab-link="jtbd-setup">Jobs</a>, where importance, dimension and the job statement are set.</p>`}
    </fieldset>`}add(e){let t=e?{label:e.label,importance:e.importance??null,job:{situation:e.situation,motivation:e.motivation,outcome:e.outcome,dimension:e.dimension}}:{};this.set([...this.draft,{id:``,label:``,start:[],success_goals:[],success_events:[],success_pages:[],steps:[],in_file:!1,importance:null,job:{},...t}]),this.updateComplete.then(()=>{let e=this.querySelectorAll(`.m3-task-card`),t=e[e.length-1];t?.scrollIntoView({block:`center`,behavior:o()}),(t?.querySelector(`input`))?.focus({preventScroll:!0})})}async save(){let e=e=>e.map(e=>e.trim()).filter(Boolean),t=this.draft.map(t=>({id:t.id,label:t.label.trim(),start:e(t.start),success_goals:t.success_goals,success_events:e(t.success_events),success_pages:e(t.success_pages),steps:t.steps.filter(e=>e.pattern.trim()),importance:t.importance,job:t.job}));try{this.loaded=await m(this.url,{tasks:t},`Saving the tasks and rebuilding the analysis…`,`Tasks saved`),this.draft=this.toDraft(this.loaded)}catch(e){p(`Could not save the tasks`,e)}}async reset(){if(await window.uxaUI?.confirm({icon:`list-checks`,title:`Go back to the tasks from the site file?`,text:`Your changes to the tasks are removed, and tasks you added are deleted.`,confirm:`Reset`}))try{this.loaded=await m(this.url,{tasks:null},`Resetting the tasks and rebuilding the analysis…`,`Tasks reset`),this.draft=this.toDraft(this.loaded)}catch(e){p(`Could not reset the tasks`,e)}}};customElements.define(`uxa-task-setup`,y);export{y as UxaTaskSetup};