import{V as e,W as t}from"../shell.js";import"./checkbox-Bd5kL3Kk.js";import{a as n,o as r,s as i}from"./ui-Dnpnz99r.js";import{i as a,n as o,r as s,t as c}from"./settings-ui-B61NjIvO.js";var l=e=>a(e).split(`
`),u=class extends c{constructor(...e){super(...e),this.url=`/api/settings/tasks`,this.scrolled=``}toDraft(e){return e.tasks.map(e=>({id:e.id,label:e.label,start:[...e.start],success_goals:[...e.success_goals],success_events:[...e.success_events],success_pages:[...e.success_pages],steps:e.steps.map(e=>({...e})),in_file:e.in_file,importance:e.importance??null,job:{...e.job||{}}}))}set(e){this.draft=e}updated(){if(this.item&&this.loaded&&this.scrolled!==this.item){this.scrolled=this.item;let e=this.querySelector(`#task-${CSS.escape(this.item)}`);e&&(e.open=!0,e.scrollIntoView({block:`start`,behavior:`smooth`}))}}render(){if(!this.loaded||!this.draft)return t`${i(`Tasks`)}${this.loading()}`;let n=this.loaded,a=this.draft;return t`
      ${i(`Tasks`,`How each task is measured: where it starts, what counts as success, and the steps in between. Jobs to be done, the personas and the task pages all use these rules.`)}
      <section class="m3-card m3-banner">${r(`info`)}<p>A task starts on the first page of a visit that matches a start pattern. It succeeds when the
        <strong>same visit</strong> reaches one of its goals, events or success pages. Goals come from <a href="/goals" data-tab-link="goals">Setup › Goals</a>,
        so a page goal such as an order confirmation also works with Mouseflow alone.</p></section>
      <div class="m3-stack">${a.map((e,t)=>this.task(e,t,n))}</div>
      <div class="m3-actions"><md-text-button @click=${()=>this.add()}><span slot="icon">${r(`add`)}</span>Add a task</md-text-button></div>
      ${n.customised?t`<section class="m3-card m3-banner">${r(`info`)}<p>Tasks were changed in the app. The site file (<code>taxonomy.yaml</code>) still holds the originals.</p>
        <md-text-button @click=${()=>this.reset()}>Reset to the site file</md-text-button></section>`:e}
      ${this.saveBar(()=>this.save())}`}task(i,o,s){let c=n(),u=this.draft,d=s.tasks.find(e=>e.id===i.id),f=e=>this.set(u.map((t,n)=>n===o?{...t,...e}:t)),p=[...new Set([...s.goals,...i.success_goals])],m=(e,t)=>f({success_goals:t?[...i.success_goals,e]:i.success_goals.filter(t=>t!==e)}),h=(e,t)=>f({steps:i.steps.map((n,r)=>r===e?{...n,...t}:n)}),g=(e,t)=>{let n=[...i.steps],[r]=n.splice(e,1);n.splice(e+t,0,r),f({steps:n})},_=d?.visitors==null?i.id?`Fewer than ${s.k} visitors`:`New`:`${c.num(d.visitors)} visitors, ${c.pct(d.success_rate)} succeed`;return t`<section class="m3-card m3-task-card">
      <details class="m3-expand" id=${`task-${i.id||`new-${o}`}`} ?open=${!i.id}>
        <summary>${r(`list-checks`,`sm`)}<span>${i.label||`New task`}</span><span class="m3-hint">${_}</span>${r(`arrow-drop-down`,`m3-chevron`)}</summary>
        <div class="m3-task-form">
          <label class="m3-field"><span>Name</span><input .value=${i.label} placeholder="Order through procurement" @input=${e=>f({label:a(e)})}></label>
          <label class="m3-field"><span>Start pages, one pattern per line</span>
            <textarea rows="2" spellcheck="false" .value=${i.start.join(`
`)} placeholder="^/support/ordering/purchase-order-upload" @input=${e=>f({start:l(e)})}></textarea>
            <small>The task starts on the first page of a visit that matches one of these.</small></label>

          <fieldset class="m3-fieldset"><legend>Succeeds when the same visit reaches</legend>
            ${p.length?t`<ul class="m3-list dense m3-check-list">${p.map(n=>t`<li class="m3-list-item"><label class="m3-check-row">
              <md-checkbox touch-target="wrapper" ?checked=${i.success_goals.includes(n)} @change=${e=>m(n,e.target.checked)}></md-checkbox>
              <span>The goal “${n}”</span></label>${s.goals.includes(n)?e:t`<span class="m3-trailing">Not in Setup › Goals</span>`}</li>`)}</ul>`:t`<p class="m3-supporting">No goals yet. Add page goals in <a href="/goals" data-tab-link="goals">Setup › Goals</a>.</p>`}
            <label class="m3-field"><span>Or a page, one pattern per line</span>
              <textarea rows="1" spellcheck="false" .value=${i.success_pages.join(`
`)} placeholder="purchase-order-confirmation" @input=${e=>f({success_pages:l(e)})}></textarea></label>
            <label class="m3-field"><span>Or an event, one per line</span>
              <textarea rows="1" spellcheck="false" .value=${i.success_events.join(`
`)} placeholder="conversion:po_upload" @input=${e=>f({success_events:l(e)})}></textarea>
              <small><code>conversion:po_upload</code> is the analytics conversion po_upload; <code>download</code> is any download.</small></label>
          </fieldset>

          <fieldset class="m3-fieldset"><legend>Steps in between (optional, in order)</legend>
            ${i.steps.length?t`<div class="m3-rule-table steps" role="table" aria-label="Steps">
              <div class="m3-rule-row head" role="row"><span role="columnheader">Step name</span><span role="columnheader">Address pattern</span><span></span></div>
              ${i.steps.map((e,n)=>t`<div class="m3-rule-row" role="row">
                <label class="m3-field bare" role="cell"><span class="sr-only">Step name</span><input .value=${e.label} placeholder="Upload form" @input=${e=>h(n,{label:a(e)})}></label>
                <label class="m3-field bare" role="cell"><span class="sr-only">Address pattern</span><input .value=${e.pattern} spellcheck="false" placeholder="^/support/ordering/purchase-order-upload" @input=${e=>h(n,{pattern:a(e)})}></label>
                <span role="cell" class="m3-row-actions">
                  <md-icon-button aria-label="Move up" ?disabled=${n===0} @click=${()=>g(n,-1)}>${r(`chevron-up`)}</md-icon-button>
                  <md-icon-button aria-label="Move down" ?disabled=${n===i.steps.length-1} @click=${()=>g(n,1)}>${r(`chevron-down`)}</md-icon-button>
                  <md-icon-button aria-label=${`Remove step ${e.label||n+1}`} @click=${()=>f({steps:i.steps.filter((e,t)=>t!==n)})}>${r(`close`)}</md-icon-button></span>
              </div>`)}</div>`:t`<p class="m3-supporting">No steps. The task page then shows only start and success, plus the routes people actually take.</p>`}
            <div class="m3-actions"><md-text-button @click=${()=>f({steps:[...i.steps,{label:``,pattern:``}]})}><span slot="icon">${r(`add`)}</span>Add a step</md-text-button></div>
          </fieldset>

          <fieldset class="m3-fieldset"><legend>The job behind it</legend>
            <label class="m3-field"><span>How much it matters to the people who do it, 1 to 10</span>
              <input type="number" min="1" max="10" step="1" inputmode="numeric" .value=${i.importance==null?``:String(i.importance)} placeholder="Not rated (counts as 5)"
                @input=${e=>f({importance:a(e)===``?null:Number(a(e))})}>
              <small>Your team's rating, an assumption until people confirm it. It sets the job's importance in the opportunity landscape; how many people try it does not.</small></label>
            <div class="m3-job-fields">
              <label class="m3-field"><span>When …</span><input .value=${i.job.situation||``} placeholder="a lab has asked me to buy products"
                @input=${e=>f({job:{...i.job,situation:a(e)}})}></label>
              <label class="m3-field"><span>I want to …</span><input .value=${i.job.motivation||``} placeholder="place orders through our purchasing system"
                @input=${e=>f({job:{...i.job,motivation:a(e)}})}></label>
              <label class="m3-field"><span>so I can …</span><input .value=${i.job.outcome||``} placeholder="stay compliant with our procurement rules"
                @input=${e=>f({job:{...i.job,outcome:a(e)}})}></label>
            </div>
          </fieldset>

          <div class="m3-actions">
            ${i.id&&d?t`<md-text-button @click=${()=>this.go(`jobs`,`all`,null,i.id)}>Open the task page</md-text-button>`:e}
            ${i.in_file?e:t`<md-text-button @click=${()=>this.set(u.filter((e,t)=>t!==o))}>Remove this task</md-text-button>`}
          </div>
          <p class="m3-note">Patterns are matched against the page path without the country prefix (such as /DE-en or /US-en). Plain text matches anywhere; <code>^</code> matches the start.</p>
        </div>
      </details>
    </section>`}add(){this.set([...this.draft,{id:``,label:``,start:[],success_goals:[],success_events:[],success_pages:[],steps:[],in_file:!1,importance:null,job:{}}]),this.updateComplete.then(()=>{let e=this.querySelectorAll(`.m3-task-card`),t=e[e.length-1];t?.scrollIntoView({block:`center`,behavior:`smooth`}),(t?.querySelector(`input`))?.focus({preventScroll:!0})})}async save(){let e=e=>e.map(e=>e.trim()).filter(Boolean),t=this.draft.map(t=>({id:t.id,label:t.label.trim(),start:e(t.start),success_goals:t.success_goals,success_events:e(t.success_events),success_pages:e(t.success_pages),steps:t.steps.filter(e=>e.pattern.trim()),importance:t.importance,job:t.job}));try{this.loaded=await s(this.url,{tasks:t},`Saving the tasks and rebuilding the analysis…`,`Tasks saved`),this.draft=this.toDraft(this.loaded)}catch(e){o(`Could not save the tasks`,e)}}async reset(){if(await window.uxaUI?.confirm({icon:`list-checks`,title:`Go back to the tasks from the site file?`,text:`Your changes to the tasks are removed, and tasks you added are deleted.`,confirm:`Reset`}))try{this.loaded=await s(this.url,{tasks:null},`Resetting the tasks and rebuilding the analysis…`,`Tasks reset`),this.draft=this.toDraft(this.loaded)}catch(e){o(`Could not reset the tasks`,e)}}};customElements.define(`uxa-task-setup`,u);export{u as UxaTaskSetup};