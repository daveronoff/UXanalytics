import{L as e,P as t}from"../shell.js";import"./filter-chip-7QSFwYcF.js";import"./catalog-DqFgZX2E.js";import{a as n,o as r}from"./ui-0iSlzbbM.js";import{i}from"./settings-ui-D5ZeVxBu.js";var a=[[`functional`,`Functional`],[`emotional`,`Emotional`],[`social`,`Social`]];function o(t,n,i,o=`Dimension`){return e`<fieldset class="m3-segmented"><legend class="sr-only">${o}</legend>
    ${a.map(([a,o])=>e`<label class="m3-segment ${n===a?`on`:``}">
      <input type="radio" name=${t} .value=${a} .checked=${n===a} @change=${()=>i(a)}>
      ${r(`check`,`sm`)}<span>${o}</span></label>`)}</fieldset>`}function s(n,a,o){let s=e=>{let t=Math.min(10,Math.max(1,(n??5)+e));t!==n&&a(t)},c=o.charAt(0).toLowerCase()+o.slice(1);return e`<div class="m3-stepper" role="group" aria-label=${o}>
    <md-icon-button aria-label=${`Lower ${c}`} aria-disabled=${n!=null&&n<=1?`true`:`false`} @click=${()=>s(-1)}>${r(`minus`)}</md-icon-button>
    <input type="number" min="1" max="10" step="1" inputmode="numeric" aria-label=${o} placeholder="–"
      .value=${n==null?``:String(n)} @input=${e=>{let t=i(e);a(t===``?null:Math.min(10,Math.max(1,Math.round(Number(t)))))}}>
    <md-icon-button aria-label=${`Raise ${c}`} aria-disabled=${n!=null&&n>=10?`true`:`false`} @click=${()=>s(1)}>${r(`add`)}</md-icon-button>
    <span class="sr-only" role="status">${n==null?`Not rated`:`Importance ${n}`}</span>
    ${n==null?e`<span class="m3-hint">Not rated, counts as 5</span>`:t}
  </div>`}var c={site:`From the site file`,edited:`Changed in the app`,custom:`Added in the app`};function l(a,l,u){let d=n(),f=u.loaded,p=f.jobs.find(e=>e.id===a.id),m=f.roles,h=f.tasks,g=h.map(e=>({value:e.id,label:e.label,keywords:e.id})),_=e=>h.find(t=>t.id===e)?.label||e,v=(e,t)=>u.edit({roles:t?[...new Set([...a.roles,e])]:a.roles.filter(t=>t!==e)}),y=p?.visitors==null?a.id&&p?`Fewer than ${f.k} visitors`:`New`:`${d.num(p.visitors)} visitors${p.opportunity==null?``:`, opportunity ${d.num(p.opportunity)}`}`,b=a.id||`new-${l}`;return e`<section class="m3-card m3-task-card">
    <details class="m3-expand" id=${`job-${b}`} ?open=${!a.id}>
      <summary>${r(`target`,`sm`)}<span>${a.label||`New job`}</span><span class="m3-hint">${y}</span>${r(`arrow-drop-down`,`m3-chevron`)}</summary>
      <div class="m3-task-form">
        <label class="m3-field"><span>Name</span><input .value=${a.label} placeholder="Keep experiments running" @input=${e=>u.edit({label:i(e)})}></label>
        <div class="m3-job-fields">
          <label class="m3-field"><span>When …</span><input .value=${a.situation} placeholder="our lab runs low on reagents" @input=${e=>u.edit({situation:i(e)})}></label>
          <label class="m3-field"><span>I want to …</span><input .value=${a.motivation} placeholder="reorder what we used before" @input=${e=>u.edit({motivation:i(e)})}></label>
          <label class="m3-field"><span>so I can …</span><input .value=${a.outcome} placeholder="keep experiments on schedule" @input=${e=>u.edit({outcome:i(e)})}></label>
        </div>
        <div class="m3-job-rate">
          <div class="m3-field"><span aria-hidden="true">Dimension</span>${o(`dim-${b}`,a.dimension,e=>u.edit({dimension:e}),`Dimension of ${a.label||`this job`}`)}</div>
          <div class="m3-field"><span>Importance, 1 to 10</span>${s(a.importance,e=>u.edit({importance:e}),`Importance of ${a.label||`this job`}`)}</div>
        </div>

        <fieldset class="m3-fieldset"><legend>Whose job it is</legend>
          <p class="m3-supporting">Personas of these roles show it as “Their own job”.</p>
          <md-chip-set aria-label="Roles">${m.map(t=>e`<md-filter-chip label=${t.label} ?selected=${a.roles.includes(t.id)}
            @click=${()=>v(t.id,!a.roles.includes(t.id))}></md-filter-chip>`)}</md-chip-set>
        </fieldset>

        <fieldset class="m3-fieldset"><legend>Tasks that measure it</legend>
          <uxa-autocomplete mode="multi" .values=${a.task_ids} .options=${g} label="Linked tasks" placeholder="Search tasks"
            .allowCustom=${!1} helper="A visitor gets the job done when any linked task succeeds."
            @change=${e=>u.edit({task_ids:e.detail})}></uxa-autocomplete>
          <div class="m3-actions m3-wrap">
            ${a.task_ids.map(t=>e`<md-text-button @click=${()=>u.openTask(t)}><span slot="icon">${r(`open-in-new`)}</span><span class="m3-ellipsis">Set up “${_(t)}”</span></md-text-button>`)}
            <md-text-button @click=${u.newTask}><span slot="icon">${r(`add`)}</span>Create a task for this job</md-text-button>
          </div>
        </fieldset>

        <div class="m3-actions">
          <span class="m3-hint">${c[a.source]||c.custom}</span>
          ${a.in_file?t:e`<md-text-button @click=${u.remove}>Remove this job</md-text-button>`}
        </div>
      </div>
    </details>
  </section>`}export{l as i,o as n,s as r,a as t};