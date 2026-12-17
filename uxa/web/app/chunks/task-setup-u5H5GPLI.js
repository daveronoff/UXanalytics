import{L as e,P as t}from"../shell.js";import"./checkbox-CdJ7Mcxd.js";import{a as n,f as r,i,l as a,n as o,s}from"./catalog-DqFgZX2E.js";import{a as c,o as l,s as u}from"./ui-0iSlzbbM.js";import{a as d,i as f,n as p,r as m,t as h}from"./settings-ui-D5ZeVxBu.js";import{t as g}from"./jtbd-setup-card-BiY0fARi.js";var _=e=>/^[\w.\-:]{1,80}$/.test(e)?null:`Use letters, digits, _ . - and : only.`,v=e=>e.detail,y=class extends h{constructor(...e){super(...e),this.url=`/api/settings/tasks`,this.scrolled=``,this.cat=null,this.jobs=[]}static{this.properties={...h.properties,cat:{state:!0},jobs:{state:!0}}}async reload(){await super.reload(),i().then(e=>{this.cat=e}),d(`/api/settings/jtbd`).then(e=>{this.jobs=e.jobs||[]}).catch(()=>{this.jobs=[]})}toDraft(e){return e.tasks.map(e=>({id:e.id,label:e.label,start:[...e.start],success_goals:[...e.success_goals],success_events:[...e.success_events],success_pages:[...e.success_pages],steps:e.steps.map(e=>({...e})),in_file:e.in_file,importance:e.importance??null,job:{...e.job||{}}}))}set(e){this.draft=e}updated(){if(this.item&&this.loaded&&this.draft&&this.scrolled!==this.item){if(this.scrolled=this.item,this.item.startsWith(`new-`)){this.add(this.jobs.find(e=>e.id===this.item.slice(4)));return}let e=this.querySelector(`#task-${CSS.escape(this.item)}`);e&&(e.open=!0,e.scrollIntoView({block:`start`,behavior:a()}))}}render(){if(!this.loaded||!this.draft)return e`${u(`Tasks`)}${this.loading()}`;let n=this.loaded,r=this.draft;return e`
      ${u(`Tasks`,`How each task is measured: where it starts, what counts as success, and the steps in between. Jobs to be done, the personas and the task pages all use these rules.`)}
      <section class="m3-card m3-banner">${l(`info`)}<p>A task starts on the first page of a visit that matches a start pattern. It succeeds when the
        <strong>same visit</strong> reaches one of its goals, events or success pages. Goals come from <a href="/goals" data-tab-link="goals">Setup › Goals</a>,
        so a page goal such as an order confirmation also works with Mouseflow alone.</p></section>
      <div class="m3-stack">${r.map((e,t)=>this.task(e,t,n))}</div>
      <div class="m3-actions"><md-text-button @click=${()=>this.add()}><span slot="icon">${l(`add`)}</span>Add a task</md-text-button></div>
      ${n.customised?e`<section class="m3-card m3-banner">${l(`info`)}<p>Tasks were changed in the app. The site file (<code>taxonomy.yaml</code>) still holds the originals.</p>
        <md-text-button @click=${()=>this.reset()}>Reset to the site file</md-text-button></section>`:t}
      ${this.saveBar(()=>this.save())}`}task(i,a,u){let d=c(),p=this.draft,m=u.tasks.find(e=>e.id===i.id),h=e=>this.set(p.map((t,n)=>n===a?{...t,...e}:t)),g=[...new Set([...u.goals,...i.success_goals])],y=(e,t)=>h({success_goals:t?[...i.success_goals,e]:i.success_goals.filter(t=>t!==e)}),b=(e,t)=>h({steps:i.steps.map((n,r)=>r===e?{...n,...t}:n)}),x=(e,t)=>{if(e+t<0||e+t>=i.steps.length)return;let n=[...i.steps],[r]=n.splice(e,1);n.splice(e+t,0,r),h({steps:n})},S=s(this.cat,!0),C=o(this.cat,`spec`),w=m?.visitors==null?i.id?`Fewer than ${u.k} visitors`:`New`:`${d.num(m.visitors)} visitors, ${d.pct(m.success_rate)} succeed`;return e`<section class="m3-card m3-task-card">
      <details class="m3-expand" id=${`task-${i.id||`new-${a}`}`} ?open=${!i.id}>
        <summary>${l(`list-checks`,`sm`)}<span>${i.label||`New task`}</span><span class="m3-hint">${w}</span>${l(`arrow-drop-down`,`m3-chevron`)}</summary>
        <div class="m3-task-form">
          <label class="m3-field"><span>Name</span><input .value=${i.label} placeholder="e.g. Compare two instruments" @input=${e=>h({label:f(e)})}></label>
          <div class="m3-field m3-ac-field">
            <uxa-autocomplete mode="multi" .values=${i.start} .options=${S} .validate=${r} custom-label="Use pattern"
              label="Start pages" placeholder="Search pages or type a pattern such as ^/support/ordering/"
              helper="The task starts on the first page of a visit that matches one of these." @change=${e=>h({start:v(e)})}></uxa-autocomplete>
            ${n(this.cat,i.start)}</div>

          <fieldset class="m3-fieldset"><legend>Succeeds when the same visit reaches</legend>
            ${g.length?e`<ul class="m3-list dense m3-check-list">${g.map(n=>e`<li class="m3-list-item"><label class="m3-check-row">
              <md-checkbox touch-target="wrapper" ?checked=${i.success_goals.includes(n)} @change=${e=>y(n,e.target.checked)}></md-checkbox>
              <span>The goal “${n}”</span></label>${u.goals.includes(n)?t:e`<span class="m3-trailing">Not in Setup › Goals</span>`}</li>`)}</ul>`:e`<p class="m3-supporting">No goals yet. Add page goals in <a href="/goals" data-tab-link="goals">Setup › Goals</a>.</p>`}
            <div class="m3-field m3-ac-field">
              <uxa-autocomplete mode="multi" .values=${i.success_pages} .options=${S} .validate=${r} custom-label="Use pattern"
                label="Or a page" placeholder="purchase-order-confirmation" @change=${e=>h({success_pages:v(e)})}></uxa-autocomplete>
              ${n(this.cat,i.success_pages)}</div>
            <div class="m3-field">
              <uxa-autocomplete mode="multi" .values=${i.success_events} .options=${C} .validate=${_} custom-label="Use event"
                label="Or an event" placeholder="conversion:po_upload, download, copy:sku"
                helper="conversion:po_upload is the analytics conversion po_upload; download is any download." @change=${e=>h({success_events:v(e)})}></uxa-autocomplete></div>
          </fieldset>

          <fieldset class="m3-fieldset"><legend>Steps in between (optional, in order)</legend>
            ${i.steps.length?e`<div class="m3-rule-table steps" role="table" aria-label="Steps">
              <div class="m3-rule-row head" role="row"><span role="columnheader">Step name</span><span role="columnheader">Address pattern</span><span></span></div>
              ${i.steps.map((t,a)=>e`<div class="m3-rule-row" role="row">
                <label class="m3-field bare" role="cell"><span class="sr-only">Step name</span><input .value=${t.label} placeholder="Upload form" @input=${e=>b(a,{label:f(e)})}></label>
                <div class="m3-field bare m3-ac-field" role="cell"><uxa-autocomplete .value=${t.pattern} .options=${S} .validate=${r} custom-label="Use pattern"
                  placeholder="^/support/ordering/purchase-order-upload" input-label="Address pattern" @change=${e=>b(a,{pattern:e.detail})}></uxa-autocomplete>
                  ${n(this.cat,t.pattern)}</div>
                <span role="cell" class="m3-row-actions">
                  <md-icon-button aria-label=${`Move step ${t.label||a+1} up`} aria-disabled=${a===0?`true`:`false`} @click=${()=>x(a,-1)}>${l(`chevron-up`)}</md-icon-button>
                  <md-icon-button aria-label=${`Move step ${t.label||a+1} down`} aria-disabled=${a===i.steps.length-1?`true`:`false`} @click=${()=>x(a,1)}>${l(`chevron-down`)}</md-icon-button>
                  <md-icon-button aria-label=${`Remove step ${t.label||a+1}`} @click=${()=>h({steps:i.steps.filter((e,t)=>t!==a)})}>${l(`close`)}</md-icon-button></span>
              </div>`)}</div>`:e`<p class="m3-supporting">No steps. The task page then shows only start and success, plus the routes people actually take.</p>`}
            <div class="m3-actions"><md-text-button @click=${()=>h({steps:[...i.steps,{label:``,pattern:``}]})}><span slot="icon">${l(`add`)}</span>Add a step</md-text-button></div>
          </fieldset>

          ${this.jobSummary(i)}

          <div class="m3-actions">
            ${i.id&&m?e`<md-text-button @click=${()=>this.go(`jobs`,`all`,null,i.id)}>Open the task page</md-text-button>`:t}
            ${i.in_file?t:e`<md-text-button @click=${()=>this.set(p.filter((e,t)=>t!==a))}>Remove this task</md-text-button>`}
          </div>
          <p class="m3-note">Patterns are matched against the page path without the country prefix (such as /DE-en or /US-en). Plain text matches anywhere; <code>^</code> matches the start.</p>
        </div>
      </details>
    </section>`}jobSummary(n){let r=c(),i=n.id?this.jobs.filter(e=>(e.task_ids||[]).includes(n.id)):[],a=e=>g.find(([t])=>t===e)?.[1]||`Functional`;return e`<fieldset class="m3-fieldset"><legend>The job behind it</legend>
      ${i.length?i.map(n=>e`<div class="m3-job-summary">
        <p class="m3-job-statement">${n.situation?e`When ${n.situation}, `:t}I want to ${n.motivation}${n.outcome?e`, so I can ${n.outcome}`:t}.</p>
        <p class="m3-hint">${n.label} · ${a(n.dimension)} · ${n.importance==null?`Importance not rated (counts as 5)`:`Importance ${r.num(n.importance)} of 10`}</p>
        <a class="m3-link" href=${`/jtbd-setup/${n.id}`} data-tab-link="jtbd-setup" data-item=${n.id}>Edit in Setup › Jobs</a></div>`):e`<p class="m3-supporting">${n.id?`No job is measured by this task yet.`:`Save the task first.`} Link it to a job in
          <a class="m3-link" href="/jtbd-setup" data-tab-link="jtbd-setup">Setup › Jobs</a>, where importance, dimension and the job statement are set.</p>`}
    </fieldset>`}add(e){let t=e?{label:e.label,importance:e.importance??null,job:{situation:e.situation,motivation:e.motivation,outcome:e.outcome,dimension:e.dimension}}:{};this.set([...this.draft,{id:``,label:``,start:[],success_goals:[],success_events:[],success_pages:[],steps:[],in_file:!1,importance:null,job:{},...t}]),this.updateComplete.then(()=>{let e=this.querySelectorAll(`.m3-task-card`),t=e[e.length-1];t?.scrollIntoView({block:`center`,behavior:a()}),(t?.querySelector(`input`))?.focus({preventScroll:!0})})}async save(){let e=e=>e.map(e=>e.trim()).filter(Boolean),t=this.draft.map(t=>({id:t.id,label:t.label.trim(),start:e(t.start),success_goals:t.success_goals,success_events:e(t.success_events),success_pages:e(t.success_pages),steps:t.steps.filter(e=>e.pattern.trim()),importance:t.importance,job:t.job}));try{this.loaded=await m(this.url,{tasks:t},`Saving the tasks and rebuilding the analysis…`,`Tasks saved`),this.draft=this.toDraft(this.loaded)}catch(e){p(`Could not save the tasks`,e)}}async reset(){if(await window.uxaUI?.confirm({icon:`list-checks`,title:`Go back to the tasks from the site file?`,text:`Your changes to the tasks are removed, and tasks you added are deleted.`,confirm:`Reset`}))try{this.loaded=await m(this.url,{tasks:null},`Resetting the tasks and rebuilding the analysis…`,`Tasks reset`),this.draft=this.toDraft(this.loaded)}catch(e){p(`Could not reset the tasks`,e)}}};customElements.define(`uxa-task-setup`,y);export{y as UxaTaskSetup};