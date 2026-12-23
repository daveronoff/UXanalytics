import{D as e,E as t,T as n,_ as r,a as i,c as a,d as o,f as s,ft as c,g as l,l as u,lt as d,m as f,n as p,o as m,p as h,r as g,s as _,t as v}from"../shell.js";import"./switch-D48d1ccr.js";import"./uxa-autocomplete-BBkX4uq5.js";import{a as y,i as b,n as x,t as S}from"./settings-ui-_2CIABsj.js";var C=e=>e.length>2?`${e.length} jobs`:e.map(e=>`“${e}”`).join(` and `),w=class extends S{constructor(...e){super(...e),this.cat=null,this.open=[],this.added=0,this.shown=``,this.url=`/api/settings/goals`}static{this.properties={...S.properties,cat:{state:!0},open:{state:!0}}}async reload(){await super.reload(),i().then(e=>{this.cat=e})}toDraft(e){return{goals:e.goals.map(e=>({k:e.id,id:e.id,label:e.label,key:e.key,events:[...e.events],pages:e.pages.map(e=>({pattern:e,mode:_(e).mode}))}))}}updated(){this.item&&this.loaded&&this.shown!==this.item&&(this.shown=this.item,this.open.includes(this.item)||(this.open=[...this.open,this.item]),this.updateComplete.then(()=>this.querySelector(`#goal-${CSS.escape(this.item)}`)?.scrollIntoView({block:`center`,behavior:s()})))}render(){if(!this.loaded||!this.draft)return c`${e(`Goals`)}${this.loading()}`;let n=this.loaded,r=this.draft.goals,i=r.filter(e=>e.key).length;return c`
      ${e(`Goals`,`The finish lines of your jobs. A goal is reached by a page, an event or both.`)}
      <section class="m3-card">
        <p class="m3-body"><strong>${i} of ${r.length}</strong> goals are key conversions. Only those make up the key conversion rate; the others show whether a job is done.</p>
        ${r.length?c`<div class="m3-goal-head" aria-hidden="true"><span>Goal</span><span>Visitors</span><span>Key conversion</span></div>
          <ul class="m3-goal-list">${r.map((e,t)=>this.row(e,t,n))}</ul>`:c`<p class="m3-supporting">No goals yet.</p>`}
        <div class="m3-actions"><md-text-button id="add-goal" @click=${()=>this.add()}><span slot="icon">${t(`add`)}</span>Add a goal</md-text-button></div>
        <p class="m3-note">Visitors in all stored data. A page or event counts for the first key conversion in the list that it matches.</p>
      </section>
      ${n.customised?c`<section class="m3-card m3-banner">${t(`info`)}<p>These goals were changed in the app. The site file
          (<code>taxonomy.yaml</code>) still holds the original list.</p>
          <md-text-button @click=${()=>this.reset()}>Reset to the site file</md-text-button></section>`:d}
      ${this.saveBar(()=>this.save())}`}edit(e,t){this.set({goals:this.draft.goals.map((n,r)=>r===e?{...n,...t}:n)})}saved(e){return this.loaded.goals.find(t=>t.id===e.id)}toggleOpen(e){this.open=this.open.includes(e)?this.open.filter(t=>t!==e):[...this.open,e]}row(e,r,i){let a=n(),s=this.saved(e),l=s?.used_by||[],u=this.open.includes(e.k),f=e.label||`New goal`,p=[...e.pages.filter(e=>e.pattern.trim()).map(e=>this.pageWords(e.pattern)),...e.events.map(g)],m=s?s.visitors==null?`Fewer than ${i.k}`:a.num(s.visitors):`New`;return c`<li class="m3-goal-item" id=${`goal-${e.k}`}>
      <div class="m3-goal-line">
        <button type="button" class="m3-goal-open" aria-expanded=${u?`true`:`false`} aria-controls=${`goal-form-${e.k}`} @click=${()=>this.toggleOpen(e.k)}>
          <span class="m3-goal-name">${f}</span>
          <span class="m3-goal-words">${p.length?p.map(o).join(` · `):`Add a page or an event`}</span>
          ${l.length?c`<span class="m3-goal-words">Finishes ${C(l)}</span>`:d}
          ${t(`arrow-drop-down`,`m3-chevron`)}</button>
        <span class="m3-goal-count"><span class="m3-goal-cap">Visitors: </span>${m}</span>
        <span class="m3-goal-cap" aria-hidden="true">Key conversion</span>
        <md-switch aria-label=${`${f} is a key conversion`} ?selected=${e.key}
          @change=${e=>this.edit(r,{key:e.target.selected})}></md-switch>
      </div>
      <div id=${`goal-form-${e.k}`} class="m3-task-form" ?hidden=${!u}>${u?this.form(e,r,l,s):d}</div>
    </li>`}pageWords(e){for(let t of this.loaded.goals){let n=t.pages.indexOf(e);if(n>=0)return t.page_words[n]}return u(e)}form(e,n,i,o){let s=e.label||`this goal`,u=a(this.cat),p=(t,r)=>this.edit(n,{pages:e.pages.map((e,n)=>n===t?{...e,...r}:e)});return c`
      <label class="m3-field"><span>Name</span><input .value=${e.label} maxlength="80" placeholder="Order placed" @input=${e=>this.edit(n,{label:y(e)})}></label>
      ${o&&i.length&&o.label!==e.label?c`<p class="m3-inline-warn neutral">${t(`info`,`sm`)}<span>${C(i)} will use the new name.</span></p>`:d}
      <fieldset class="m3-fieldset"><legend>Reached by any of these pages</legend>
        ${e.pages.map((i,a)=>{let o=i.mode===`regex`?i.pattern:_(i.pattern).text,l=e.pages.length>1?`Page ${a+1} of ${s}`:`Page of ${s}`;return c`<div class="m3-goal-edit">
            <fieldset class="m3-segmented compact" aria-label=${`How the address matches: ${l}`}>
              ${v.map(([n,r])=>c`<label class="m3-segment ${i.mode===n?`on`:``}"><input type="radio" name=${`gm-${e.k}-${a}`} .checked=${i.mode===n}
                @change=${e=>this.switchMode(i,n,o,e.target,e=>p(a,e))}>${t(`check`,`sm`)}<span>${r}</span></label>`)}</fieldset>
            <md-icon-button aria-label=${`Remove: ${l}`} @click=${()=>this.edit(n,{pages:e.pages.filter((e,t)=>t!==a)})}>${t(`close`)}</md-icon-button>
            <div class="m3-field m3-ac-field"><uxa-autocomplete .value=${o} .options=${u} input-label=${`Address: ${l}`}
              .validate=${i.mode===`regex`?r:void 0} custom-label="Use" placeholder=${i.mode===`regex`?`^/shop/checkout/(done|thanks)`:`thank-you`}
              @change=${e=>p(a,{pattern:h(i.mode,e.detail)})}></uxa-autocomplete>${m(this.cat,i.pattern)}</div>
          </div>`})}
        <div class="m3-actions"><md-text-button @click=${()=>this.edit(n,{pages:[...e.pages,{pattern:``,mode:`contains`}]})}><span slot="icon">${t(`add`)}</span>Add a page</md-text-button></div>
        <p class="m3-note">Matched against the page path without the country prefix, such as /DE-en. Pages also work with Mouseflow alone.</p>
      </fieldset>
      <fieldset class="m3-fieldset"><legend>Or by any of these events</legend>
        <uxa-autocomplete mode="multi" .values=${e.events} .options=${this.eventChoices(e.events)} .validate=${l} custom-label="Use event"
          input-label=${`Events of ${s}`} placeholder="Search events, or type a name such as book_demo"
          helper="An event that was never imported counts from the next import on, not for the past."
          @change=${e=>this.edit(n,{events:[...new Set(e.detail.map(e=>f(e,this.cat)))]})}></uxa-autocomplete>
      </fieldset>
      <div class="m3-actions"><md-text-button @click=${()=>this.removeGoal(n,i)}>Remove this goal</md-text-button></div>`}eventChoices(e){let t=p(this.cat,`spec`).map(e=>({...e,label:g(e.value),title:void 0,keywords:`${e.value} ${e.keywords||``}`}));return[...t,...e.filter(e=>!t.some(t=>t.value===e)).map(e=>({value:e,label:g(e)}))]}async switchMode(e,t,n,r,i){e.mode===`regex`&&t!==`regex`&&_(e.pattern).mode===`regex`&&!await window.uxaUI?.confirm({icon:`triangle-alert`,title:`Match the pattern as plain text?`,text:`“${e.pattern}” uses pattern syntax. ${v.find(([e])=>e===t)?.[1]} looks for these exact characters, so the goal may stop matching.`,confirm:`Switch`})?(r.checked=!1,this.requestUpdate()):i({mode:t,pattern:h(t,n)})}add(){let e=`new-${++this.added}`;this.set({goals:[...this.draft.goals,{k:e,id:``,label:``,key:!1,pages:[],events:[]}]}),this.open=[...this.open,e],this.updateComplete.then(()=>this.querySelector(`#goal-${e} .m3-field input`)?.focus())}async removeGoal(e,t){let n=this.draft.goals[e];(!t.length||await window.uxaUI?.confirm({icon:`triangle-alert`,title:`Remove the goal “${n.label}”?`,text:`It finishes ${C(t)}. ${t.length===1?`That job keeps`:`Those jobs keep`} counting the same pages and events, only without the goal's name.`,confirm:`Remove`}))&&(this.set({goals:this.draft.goals.filter(e=>e.k!==n.k)}),this.updateComplete.then(()=>this.querySelector(`#add-goal`)?.focus()))}async save(){let e=this.draft.goals.map(e=>({id:e.id,label:e.label.trim(),key:e.key,events:e.events,pages:e.pages.map(e=>e.pattern.trim()).filter(Boolean)})),t=e.findIndex(e=>!e.label||!(e.pages.length||e.events.length));if(t>=0){let n=this.draft.goals[t];return this.open.includes(n.k)||(this.open=[...this.open,n.k]),x(`This goal isn't finished`,Error(e[t].label?`Add a page or an event that reaches “${e[t].label}”.`:`Give the new goal a name.`))}await this.send({goals:e},`Saving the goals and rebuilding the analysis…`,`Goals saved`,`Could not save the goals`)}async reset(){await window.uxaUI?.confirm({icon:`flag`,title:`Go back to the goals from the site file?`,text:`Your changes to the goals are removed.`,confirm:`Reset`})&&await this.send({goals:null},`Resetting the goals and rebuilding the analysis…`,`Goals reset`,`Could not reset the goals`)}async send(e,t,n,r){try{this.loaded=await b(this.url,e,t,n),this.draft=this.toDraft(this.loaded),this.open=[],i().then(e=>{this.cat=e})}catch(e){x(r,e)}}};customElements.define(`uxa-goals`,w);export{w as UxaGoals};