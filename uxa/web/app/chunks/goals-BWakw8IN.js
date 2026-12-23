import{C as e,S as t,a as n,c as r,d as i,f as a,lt as o,m as s,n as c,o as l,ot as u,r as d,s as f,t as p,w as m}from"../shell.js";import"./switch-DyN-Tj76.js";import"./uxa-autocomplete-BYnd92sW.js";import{a as h,n as g,o as _,t as v}from"./settings-ui-DhwqQWHI.js";var y=e=>/^[\w.\-:]{1,80}$/.test(e)?null:`Use letters, digits, _ . - and : only.`,b=e=>e.length>2?`${e.length} jobs`:e.map(e=>`“${e}”`).join(` and `),x=class extends v{constructor(...e){super(...e),this.cat=null,this.open=[],this.added=0,this.url=`/api/settings/goals`}static{this.properties={...v.properties,cat:{state:!0},open:{state:!0}}}async reload(){await super.reload(),n().then(e=>{this.cat=e})}toDraft(e){return{goals:e.goals.map(e=>({k:e.id,id:e.id,label:e.label,key:e.key,events:[...e.events],pages:e.pages.map(e=>({pattern:e,mode:f(e).mode}))}))}}render(){if(!this.loaded||!this.draft)return o`${m(`Goals`)}${this.loading()}`;let t=this.loaded,n=this.draft.goals,r=n.filter(e=>e.key).length;return o`
      ${m(`Goals`,`The finish lines of your jobs. A goal is reached by a page, an event or both.`)}
      <section class="m3-card">
        <p class="m3-body"><strong>${r} of ${n.length}</strong> goals are key conversions. Only those make up the key conversion rate; the others show whether a job is done.</p>
        ${n.length?o`<div class="m3-goal-head" aria-hidden="true"><span>Goal</span><span>Visitors</span><span>Key conversion</span></div>
          <ul class="m3-goal-list">${n.map((e,n)=>this.row(e,n,t))}</ul>`:o`<p class="m3-supporting">No goals yet.</p>`}
        <div class="m3-actions"><md-text-button id="add-goal" @click=${()=>this.add()}><span slot="icon">${e(`add`)}</span>Add a goal</md-text-button></div>
        <p class="m3-note">Visitors in all stored data. A page or event counts for the first key conversion in the list that it matches.</p>
      </section>
      ${t.customised?o`<section class="m3-card m3-banner">${e(`info`)}<p>These goals were changed in the app. The site file
          (<code>taxonomy.yaml</code>) still holds the original list.</p>
          <md-text-button @click=${()=>this.reset()}>Reset to the site file</md-text-button></section>`:u}
      ${this.saveBar(()=>this.save())}`}edit(e,t){this.set({goals:this.draft.goals.map((n,r)=>r===e?{...n,...t}:n)})}saved(e){return this.loaded.goals.find(t=>t.id===e.id)}toggleOpen(e){this.open=this.open.includes(e)?this.open.filter(t=>t!==e):[...this.open,e]}row(n,r,i){let a=t(),s=this.saved(n),c=s?.used_by||[],l=this.open.includes(n.k),f=n.label||`New goal`,p=[...n.pages.filter(e=>e.pattern.trim()).map(e=>this.pageWords(e.pattern)),...n.events.map(d)],m=s?s.visitors==null?`Fewer than ${i.k}`:a.num(s.visitors):`New`;return o`<li class="m3-goal-item" id=${`goal-${n.k}`}>
      <div class="m3-goal-line">
        <button type="button" class="m3-goal-open" aria-expanded=${l?`true`:`false`} aria-controls=${`goal-form-${n.k}`} @click=${()=>this.toggleOpen(n.k)}>
          <span class="m3-goal-name">${f}</span>
          <span class="m3-goal-words">${p.length?p.map(e=>e[0].toUpperCase()+e.slice(1)).join(` · `):`Add a page or an event`}</span>
          ${c.length?o`<span class="m3-goal-words">Finishes ${b(c)}</span>`:u}
          ${e(`arrow-drop-down`,`m3-chevron`)}</button>
        <span class="m3-goal-count"><span class="m3-goal-cap">Visitors: </span>${m}</span>
        <span class="m3-goal-cap" aria-hidden="true">Key conversion</span>
        <md-switch aria-label=${`${f} is a key conversion`} ?selected=${n.key}
          @change=${e=>this.edit(r,{key:e.target.selected})}></md-switch>
      </div>
      <div id=${`goal-form-${n.k}`} class="m3-task-form" ?hidden=${!l}>${l?this.form(n,r,c,s):u}</div>
    </li>`}pageWords(e){for(let t of this.loaded.goals){let n=t.pages.indexOf(e);if(n>=0)return t.page_words[n]}let t=f(e);return t.mode===`regex`?`a page matching the pattern`:`a page ${t.mode===`exact`?`at`:t.mode===`starts`?`starting with`:`with`} “${t.text}”${t.mode===`contains`?` in its address`:``}`}form(t,n,c,d){let m=t.label||`this goal`,h=r(this.cat),g=(e,r)=>this.edit(n,{pages:t.pages.map((t,n)=>n===e?{...t,...r}:t)});return o`
      <label class="m3-field"><span>Name</span><input .value=${t.label} maxlength="80" placeholder="Order placed" @input=${e=>this.edit(n,{label:_(e)})}></label>
      ${d&&c.length&&d.label!==t.label?o`<p class="m3-inline-warn neutral">${e(`info`,`sm`)}<span>${b(c)} will use the new name.</span></p>`:u}
      <fieldset class="m3-fieldset"><legend>Reached by any of these pages</legend>
        ${t.pages.map((r,a)=>{let c=r.mode===`regex`?r.pattern:f(r.pattern).text,u=t.pages.length>1?`Page ${a+1} of ${m}`:`Page of ${m}`;return o`<div class="m3-goal-edit">
            <fieldset class="m3-segmented compact" aria-label=${`How the address matches: ${u}`}>
              ${p.map(([n,i])=>o`<label class="m3-segment ${r.mode===n?`on`:``}"><input type="radio" name=${`gm-${t.k}-${a}`} .checked=${r.mode===n}
                @change=${e=>this.switchMode(r,n,c,e.target,e=>g(a,e))}>${e(`check`,`sm`)}<span>${i}</span></label>`)}</fieldset>
            <md-icon-button aria-label=${`Remove: ${u}`} @click=${()=>this.edit(n,{pages:t.pages.filter((e,t)=>t!==a)})}>${e(`close`)}</md-icon-button>
            <div class="m3-field m3-ac-field"><uxa-autocomplete .value=${c} .options=${h} input-label=${`Address: ${u}`}
              .validate=${r.mode===`regex`?s:void 0} custom-label="Use" placeholder=${r.mode===`regex`?`^/shop/checkout/(done|thanks)`:`thank-you`}
              @change=${e=>g(a,{pattern:i(r.mode,e.detail)})}></uxa-autocomplete>${l(this.cat,r.pattern)}</div>
          </div>`})}
        <div class="m3-actions"><md-text-button @click=${()=>this.edit(n,{pages:[...t.pages,{pattern:``,mode:`contains`}]})}><span slot="icon">${e(`add`)}</span>Add a page</md-text-button></div>
        <p class="m3-note">Matched against the page path without the country prefix, such as /DE-en. Pages also work with Mouseflow alone.</p>
      </fieldset>
      <fieldset class="m3-fieldset"><legend>Or by any of these events</legend>
        <uxa-autocomplete mode="multi" .values=${t.events} .options=${this.eventChoices(t.events)} .validate=${y} custom-label="Use event"
          input-label=${`Events of ${m}`} placeholder="Search events, or type a name such as book_demo"
          helper="An event that was never imported counts from the next import on, not for the past."
          @change=${e=>this.edit(n,{events:[...new Set(e.detail.map(e=>a(e,this.cat)))]})}></uxa-autocomplete>
      </fieldset>
      <div class="m3-actions"><md-text-button @click=${()=>this.removeGoal(n,c)}>Remove this goal</md-text-button></div>`}eventChoices(e){let t=c(this.cat,`spec`).map(e=>({...e,label:d(e.value),title:void 0,keywords:`${e.value} ${e.keywords||``}`}));return[...t,...e.filter(e=>!t.some(t=>t.value===e)).map(e=>({value:e,label:d(e)}))]}async switchMode(e,t,n,r,a){e.mode===`regex`&&t!==`regex`&&f(e.pattern).mode===`regex`&&!await window.uxaUI?.confirm({icon:`triangle-alert`,title:`Match the pattern as plain text?`,text:`“${e.pattern}” uses pattern syntax. ${p.find(([e])=>e===t)?.[1]} looks for these exact characters, so the goal may stop matching.`,confirm:`Switch`})?(r.checked=!1,this.requestUpdate()):a({mode:t,pattern:i(t,n)})}add(){let e=`new-${++this.added}`;this.set({goals:[...this.draft.goals,{k:e,id:``,label:``,key:!1,pages:[],events:[]}]}),this.open=[...this.open,e],this.updateComplete.then(()=>this.querySelector(`#goal-${e} .m3-field input`)?.focus())}async removeGoal(e,t){let n=this.draft.goals[e];(!t.length||await window.uxaUI?.confirm({icon:`triangle-alert`,title:`Remove the goal “${n.label}”?`,text:`It finishes ${b(t)}. ${t.length===1?`That job keeps`:`Those jobs keep`} counting the same pages and events, only without the goal's name.`,confirm:`Remove`}))&&(this.set({goals:this.draft.goals.filter(e=>e.k!==n.k)}),this.updateComplete.then(()=>this.querySelector(`#add-goal`)?.focus()))}async save(){let e=this.draft.goals.map(e=>({id:e.id,label:e.label.trim(),key:e.key,events:e.events,pages:e.pages.map(e=>e.pattern.trim()).filter(Boolean)})),t=e.findIndex(e=>!e.label||!(e.pages.length||e.events.length));if(t>=0){let n=this.draft.goals[t];return this.open.includes(n.k)||(this.open=[...this.open,n.k]),g(`This goal isn't finished`,Error(e[t].label?`Add a page or an event that reaches “${e[t].label}”.`:`Give the new goal a name.`))}await this.send({goals:e},`Saving the goals and rebuilding the analysis…`,`Goals saved`,`Could not save the goals`)}async reset(){await window.uxaUI?.confirm({icon:`flag`,title:`Go back to the goals from the site file?`,text:`Your changes to the goals are removed.`,confirm:`Reset`})&&await this.send({goals:null},`Resetting the goals and rebuilding the analysis…`,`Goals reset`,`Could not reset the goals`)}async send(e,t,r,i){try{this.loaded=await h(this.url,e,t,r),this.draft=this.toDraft(this.loaded),this.open=[],n().then(e=>{this.cat=e})}catch(e){g(i,e)}}};customElements.define(`uxa-goals`,x);export{x as UxaGoals};