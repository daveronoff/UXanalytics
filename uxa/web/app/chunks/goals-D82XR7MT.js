import{W as e,c as t,o as n,q as r,r as i,s as a}from"../shell.js";import{t as o}from"./api-CQKtp3If.js";import"./checkbox-DNZh-MrT.js";import{a as s,f as c,i as l,n as u,o as d,s as f,t as p,u as m}from"./catalog-Co-lh2SQ.js";import{a as h,i as g,n as _,t as v}from"./settings-ui-CiLL9P4P.js";var y=e=>/^[\w.\-:]{1,80}$/.test(e)?null:`Use letters, digits, _ . - and : only.`,b=class extends v{constructor(...e){super(...e),this.newEvent=``,this.cat=null,this.usedBy={},this.url=`/api/settings/goals`}static{this.properties={...v.properties,newEvent:{state:!0},cat:{state:!0},usedBy:{state:!0}}}async reload(){await super.reload(),l().then(e=>{this.cat=e}),o(`/api/settings/tasks`).then(e=>{let t={};for(let n of e.tasks)for(let e of n.success_goals||[])(t[e]||=[]).push(n.label);this.usedBy=t}).catch(()=>{this.usedBy={}})}toDraft(e){return{events:e.events.filter(e=>e.selected).map(e=>e.name).sort(),goal_pages:e.goal_pages.map(e=>({id:e.id,pattern:e.pattern,label:e.label,mode:d(e.pattern).mode}))}}render(){if(!this.loaded||!this.draft)return r`${t(`Goals`)}${this.loading()}`;let n=this.loaded,i=this.draft;return r`
      ${t(`Goals`,`What counts as a conversion. Conversion rates, “convert later” in the journey map and the trends all use these goals.`)}
      ${this.events(n,i)}
      ${this.pages(n,i)}
      ${n.customised?r`<section class="m3-card m3-banner">${a(`info`)}<p>These goals were changed in the app. The site file
          (<code>taxonomy.yaml</code>) still holds the original list.</p>
          <md-text-button @click=${()=>this.reset()}>Reset to the site file</md-text-button></section>`:e}
      ${this.saveBar(()=>this.save())}`}used(t){let n=this.usedBy[t];return n?.length?r`<p class="m3-inline-warn neutral">${a(`list-checks`,`sm`)}<span>Counts as success for ${n.length===1?`the task`:`${n.length} tasks:`} ${n.join(`, `)}.</span></p>`:e}async confirmRemove(e){let t=this.usedBy[e];return!t?.length||!!await window.uxaUI?.confirm({icon:`triangle-alert`,title:`Remove the goal “${e}”?`,text:`${t.join(`, `)} ${t.length===1?`counts`:`count`} it as success. Without it, ${t.length===1?`that task needs`:`those tasks need`} another goal, event or page.`,confirm:`Remove`})}events(e,t){let a=n(),o=new Set(t.events),s=[...e.events.map(e=>e.name),...t.events.filter(t=>!e.events.some(e=>e.name===t))],c=t=>e.events.find(e=>e.name===t),l=async(e,n,r)=>{!n&&!await this.confirmRemove(e)?r.checked=!0:this.set({events:n?[...o,e].sort():t.events.filter(t=>t!==e)})},d=e=>{let t=e.trim();t&&!y(t)&&!o.has(t)&&this.set({events:[...o,t].sort()}),this.newEvent=``},f=u(this.cat,`goal`).filter(e=>!o.has(e.value));return r`<section class="m3-card">
      ${i(`target`,`Events that count as a goal`)}
      <p class="m3-body">Conversion events your analytics sends, such as <code>purchase</code> or <code>generate_lead</code>.
        A visitor converts when one of the checked events happens.</p>
      <ul class="m3-list dense m3-check-list">${s.map(t=>{let n=c(t),i=!n||!n.seen?`Not in your data yet`:n.visitors==null?`Fewer than ${e.k} visitors`:`${a.num(n.visitors)} visitors`;return r`<li class="m3-list-item"><label class="m3-check-row">
          <md-checkbox touch-target="wrapper" ?checked=${o.has(t)} @change=${e=>{let n=e.target;l(t,n.checked,n)}}></md-checkbox>
          <code>${t}</code></label><span></span><span class="m3-trailing">${i}</span></li>`})}</ul>
      <div class="m3-inline-form">
        <uxa-autocomplete class="m3-ac-grow" .value=${this.newEvent} .options=${f} .validate=${y} custom-label="Add event"
          label="Add an event" placeholder="Search events seen in your data, or type a name such as book_demo"
          @change=${e=>{this.newEvent=e.detail}} @commit=${e=>d(e.detail)}></uxa-autocomplete>
        <md-text-button @click=${()=>d(this.newEvent)} ?disabled=${!this.newEvent.trim()}>Add</md-text-button>
      </div>
      <p class="m3-note">Suggestions marked “Seen in GA4” arrive in your data but don't count as goals yet. Mark the same events as key events in
        Google Analytics. A new name counts for data imported from now on; events that were never imported as conversions can't be counted for the past.</p>
    </section>`}pages(e,t){let o=n(),l=t.goal_pages,u=(e,t)=>this.set({goal_pages:l.map((n,r)=>r===e?{...n,...t}:n)}),g=t=>e.goal_pages.find(e=>e.pattern===t.pattern&&e.label===t.label),_=t=>e.goal_pages.find(e=>t.id&&e.id===t.id),v=async e=>{let t=_(l[e]);(!t||await this.confirmRemove(t.label))&&this.set({goal_pages:l.filter((t,n)=>n!==e)})},y=f(this.cat);return r`<section class="m3-card">
      ${i(`flag`,`Pages that count as a goal`)}
      <p class="m3-body">Reaching one of these pages counts as converting, for example a thank-you page after a form.
        This works with any source, including Mouseflow on its own.</p>
      ${l.length?r`<div class="m3-goal-edit-list">${l.map((t,n)=>{let i=g(t),l=_(t),f=t.mode===`regex`?t.pattern:d(t.pattern).text,b=l&&l.label!==t.label&&this.usedBy[l.label]?.length;return r`<div class="m3-goal-edit">
          <label class="m3-field"><span>Goal name</span><input .value=${t.label} placeholder="Form sent" @input=${e=>u(n,{label:h(e)})}></label>
          <span class="m3-trailing">${i?i.visitors==null?`Fewer than ${e.k} visitors`:`${o.num(i.visitors)} visitors`:`–`}</span>
          <md-icon-button aria-label=${`Remove ${t.label||`page goal`}`} @click=${()=>v(n)}>${a(`close`)}</md-icon-button>
          <fieldset class="m3-segmented compact" aria-label=${`How the address of ${t.label||`this goal`} matches`}>
            ${p.map(([e,i])=>r`<label class="m3-segment ${t.mode===e?`on`:``}"><input type="radio" name=${`gm-${n}`} .checked=${t.mode===e}
              @change=${r=>this.switchMode(n,t,e,f,r.target)}>${a(`check`,`sm`)}<span>${i}</span></label>`)}</fieldset>
          <div class="m3-field m3-ac-field"><uxa-autocomplete .value=${f} .options=${y} input-label=${`Page address of ${t.label||`this goal`}`}
            .validate=${t.mode===`regex`?c:void 0} custom-label="Use" placeholder=${t.mode===`regex`?`^/shop/checkout/(done|thanks)`:`thank-you`}
            @change=${e=>u(n,{pattern:m(t.mode,e.detail)})}></uxa-autocomplete>${s(this.cat,t.pattern)}</div>
          ${b?r`<p class="m3-inline-warn">${a(`triangle-alert`,`sm`)}<span>${this.usedBy[l.label].join(`, `)} will count “${t.label||`this goal`}” instead of “${l.label}”.</span></p>`:this.used(t.label)}
        </div>`})}</div>`:r`<p class="m3-supporting">No page goals yet.</p>`}
      <div class="m3-actions"><md-text-button @click=${()=>this.set({goal_pages:[...l,{label:``,pattern:``,mode:`contains`}]})}>
        <span slot="icon">${a(`add`)}</span>Add a page goal</md-text-button></div>
      <p class="m3-note">The address is matched against the page path without the country prefix (such as /DE-en or /US-en).</p>
    </section>`}async switchMode(e,t,n,r,i){t.mode===`regex`&&n!==`regex`&&d(t.pattern).mode===`regex`&&!await window.uxaUI?.confirm({icon:`triangle-alert`,title:`Match the pattern as plain text?`,text:`“${t.pattern}” uses pattern syntax. ${p.find(([e])=>e===n)?.[1]} looks for these exact characters, so the goal may stop matching.`,confirm:`Switch`})?(i.checked=!1,this.requestUpdate()):this.set({goal_pages:this.draft.goal_pages.map((t,i)=>i===e?{...t,mode:n,pattern:m(n,r)}:t)})}async save(){let e=this.draft,t=e.goal_pages.filter(e=>e.pattern.trim()).map(({id:e,pattern:t,label:n})=>({id:e,pattern:t,label:n}));try{this.loaded=await g(this.url,{key_conversions:e.events,goal_pages:t},`Saving the goals and rebuilding the analysis…`,`Goals saved`),this.draft=this.toDraft(this.loaded),this.reload()}catch(e){_(`Could not save the goals`,e)}}async reset(){if(await window.uxaUI?.confirm({icon:`flag`,title:`Go back to the goals from the site file?`,text:`Your changes to the goals are removed.`,confirm:`Reset`}))try{this.loaded=await g(this.url,{key_conversions:null,goal_pages:null},`Resetting the goals and rebuilding the analysis…`,`Goals reset`),this.draft=this.toDraft(this.loaded)}catch(e){_(`Could not reset the goals`,e)}}};customElements.define(`uxa-goals`,b);export{b as UxaGoals};