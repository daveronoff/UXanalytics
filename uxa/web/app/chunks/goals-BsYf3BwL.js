import{L as e,P as t}from"../shell.js";import"./checkbox-CdJ7Mcxd.js";import{a as n,f as r,i,n as a,o,s,t as c,u as l}from"./catalog-DqFgZX2E.js";import{a as u,n as d,o as f,s as p}from"./ui-0iSlzbbM.js";import{a as m,i as h,n as g,r as _,t as v}from"./settings-ui-D5ZeVxBu.js";var y=e=>/^[\w.\-:]{1,80}$/.test(e)?null:`Use letters, digits, _ . - and : only.`,b=class extends v{constructor(...e){super(...e),this.newEvent=``,this.cat=null,this.usedBy={},this.url=`/api/settings/goals`}static{this.properties={...v.properties,newEvent:{state:!0},cat:{state:!0},usedBy:{state:!0}}}async reload(){await super.reload(),i().then(e=>{this.cat=e}),m(`/api/settings/tasks`).then(e=>{let t={};for(let n of e.tasks)for(let e of n.success_goals||[])(t[e]||=[]).push(n.label);this.usedBy=t}).catch(()=>{this.usedBy={}})}toDraft(e){return{events:e.events.filter(e=>e.selected).map(e=>e.name).sort(),goal_pages:e.goal_pages.map(e=>({id:e.id,pattern:e.pattern,label:e.label,mode:o(e.pattern).mode}))}}render(){if(!this.loaded||!this.draft)return e`${p(`Goals`)}${this.loading()}`;let n=this.loaded,r=this.draft;return e`
      ${p(`Goals`,`What counts as a conversion. Conversion rates, “convert later” in the journey map and the trends all use these goals.`)}
      ${this.events(n,r)}
      ${this.pages(n,r)}
      ${n.customised?e`<section class="m3-card m3-banner">${f(`info`)}<p>These goals were changed in the app. The site file
          (<code>taxonomy.yaml</code>) still holds the original list.</p>
          <md-text-button @click=${()=>this.reset()}>Reset to the site file</md-text-button></section>`:t}
      ${this.saveBar(()=>this.save())}`}used(n){let r=this.usedBy[n];return r?.length?e`<p class="m3-inline-warn neutral">${f(`list-checks`,`sm`)}<span>Counts as success for ${r.length===1?`the task`:`${r.length} tasks:`} ${r.join(`, `)}.</span></p>`:t}async confirmRemove(e){let t=this.usedBy[e];return!t?.length||!!await window.uxaUI?.confirm({icon:`triangle-alert`,title:`Remove the goal “${e}”?`,text:`${t.join(`, `)} ${t.length===1?`counts`:`count`} it as success. Without it, ${t.length===1?`that task needs`:`those tasks need`} another goal, event or page.`,confirm:`Remove`})}events(t,n){let r=u(),i=new Set(n.events),o=[...t.events.map(e=>e.name),...n.events.filter(e=>!t.events.some(t=>t.name===e))],s=e=>t.events.find(t=>t.name===e),c=async(e,t,r)=>{!t&&!await this.confirmRemove(e)?r.checked=!0:this.set({events:t?[...i,e].sort():n.events.filter(t=>t!==e)})},l=e=>{let t=e.trim();t&&!y(t)&&!i.has(t)&&this.set({events:[...i,t].sort()}),this.newEvent=``},f=a(this.cat,`goal`).filter(e=>!i.has(e.value));return e`<section class="m3-card">
      ${d(`target`,`Events that count as a goal`)}
      <p class="m3-body">Conversion events your analytics sends, such as <code>purchase</code> or <code>generate_lead</code>.
        A visitor converts when one of the checked events happens.</p>
      <ul class="m3-list dense m3-check-list">${o.map(n=>{let a=s(n),o=!a||!a.seen?`Not in your data yet`:a.visitors==null?`Fewer than ${t.k} visitors`:`${r.num(a.visitors)} visitors`;return e`<li class="m3-list-item"><label class="m3-check-row">
          <md-checkbox touch-target="wrapper" ?checked=${i.has(n)} @change=${e=>{let t=e.target;c(n,t.checked,t)}}></md-checkbox>
          <code>${n}</code></label><span></span><span class="m3-trailing">${o}</span></li>`})}</ul>
      <div class="m3-inline-form">
        <uxa-autocomplete class="m3-ac-grow" .value=${this.newEvent} .options=${f} .validate=${y} custom-label="Add event"
          label="Add an event" placeholder="Search events seen in your data, or type a name such as book_demo"
          @change=${e=>{this.newEvent=e.detail}} @commit=${e=>l(e.detail)}></uxa-autocomplete>
        <md-text-button @click=${()=>l(this.newEvent)} ?disabled=${!this.newEvent.trim()}>Add</md-text-button>
      </div>
      <p class="m3-note">Suggestions marked “Seen in GA4” arrive in your data but don't count as goals yet. Mark the same events as key events in
        Google Analytics. A new name counts for data imported from now on; events that were never imported as conversions can't be counted for the past.</p>
    </section>`}pages(t,i){let a=u(),p=i.goal_pages,m=(e,t)=>this.set({goal_pages:p.map((n,r)=>r===e?{...n,...t}:n)}),g=e=>t.goal_pages.find(t=>t.pattern===e.pattern&&t.label===e.label),_=e=>t.goal_pages.find(t=>e.id&&t.id===e.id),v=async e=>{let t=_(p[e]);(!t||await this.confirmRemove(t.label))&&this.set({goal_pages:p.filter((t,n)=>n!==e)})},y=s(this.cat);return e`<section class="m3-card">
      ${d(`flag`,`Pages that count as a goal`)}
      <p class="m3-body">Reaching one of these pages counts as converting, for example a thank-you page after a form.
        This works with any source, including Mouseflow on its own.</p>
      ${p.length?e`<div class="m3-goal-edit-list">${p.map((i,s)=>{let u=g(i),d=_(i),p=i.mode===`regex`?i.pattern:o(i.pattern).text,b=d&&d.label!==i.label&&this.usedBy[d.label]?.length;return e`<div class="m3-goal-edit">
          <label class="m3-field"><span>Goal name</span><input .value=${i.label} placeholder="Form sent" @input=${e=>m(s,{label:h(e)})}></label>
          <span class="m3-trailing">${u?u.visitors==null?`Fewer than ${t.k} visitors`:`${a.num(u.visitors)} visitors`:`–`}</span>
          <md-icon-button aria-label=${`Remove ${i.label||`page goal`}`} @click=${()=>v(s)}>${f(`close`)}</md-icon-button>
          <fieldset class="m3-segmented compact" aria-label=${`How the address of ${i.label||`this goal`} matches`}>
            ${c.map(([t,n])=>e`<label class="m3-segment ${i.mode===t?`on`:``}"><input type="radio" name=${`gm-${s}`} .checked=${i.mode===t}
              @change=${e=>this.switchMode(s,i,t,p,e.target)}>${f(`check`,`sm`)}<span>${n}</span></label>`)}</fieldset>
          <div class="m3-field m3-ac-field"><uxa-autocomplete .value=${p} .options=${y} input-label=${`Page address of ${i.label||`this goal`}`}
            .validate=${i.mode===`regex`?r:void 0} custom-label="Use" placeholder=${i.mode===`regex`?`^/shop/checkout/(done|thanks)`:`thank-you`}
            @change=${e=>m(s,{pattern:l(i.mode,e.detail)})}></uxa-autocomplete>${n(this.cat,i.pattern)}</div>
          ${b?e`<p class="m3-inline-warn">${f(`triangle-alert`,`sm`)}<span>${this.usedBy[d.label].join(`, `)} will count “${i.label||`this goal`}” instead of “${d.label}”.</span></p>`:this.used(i.label)}
        </div>`})}</div>`:e`<p class="m3-supporting">No page goals yet.</p>`}
      <div class="m3-actions"><md-text-button @click=${()=>this.set({goal_pages:[...p,{label:``,pattern:``,mode:`contains`}]})}>
        <span slot="icon">${f(`add`)}</span>Add a page goal</md-text-button></div>
      <p class="m3-note">The address is matched against the page path without the country prefix (such as /DE-en or /US-en).</p>
    </section>`}async switchMode(e,t,n,r,i){t.mode===`regex`&&n!==`regex`&&o(t.pattern).mode===`regex`&&!await window.uxaUI?.confirm({icon:`triangle-alert`,title:`Match the pattern as plain text?`,text:`“${t.pattern}” uses pattern syntax. ${c.find(([e])=>e===n)?.[1]} looks for these exact characters, so the goal may stop matching.`,confirm:`Switch`})?(i.checked=!1,this.requestUpdate()):this.set({goal_pages:this.draft.goal_pages.map((t,i)=>i===e?{...t,mode:n,pattern:l(n,r)}:t)})}async save(){let e=this.draft,t=e.goal_pages.filter(e=>e.pattern.trim()).map(({id:e,pattern:t,label:n})=>({id:e,pattern:t,label:n}));try{this.loaded=await _(this.url,{key_conversions:e.events,goal_pages:t},`Saving the goals and rebuilding the analysis…`,`Goals saved`),this.draft=this.toDraft(this.loaded),this.reload()}catch(e){g(`Could not save the goals`,e)}}async reset(){if(await window.uxaUI?.confirm({icon:`flag`,title:`Go back to the goals from the site file?`,text:`Your changes to the goals are removed.`,confirm:`Reset`}))try{this.loaded=await _(this.url,{key_conversions:null,goal_pages:null},`Resetting the goals and rebuilding the analysis…`,`Goals reset`),this.draft=this.toDraft(this.loaded)}catch(e){g(`Could not reset the goals`,e)}}};customElements.define(`uxa-goals`,b);export{b as UxaGoals};