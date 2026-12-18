import{F as e,R as t}from"../shell.js";import"./checkbox-CcND1YUs.js";import{t as n}from"./api-CQKtp3If.js";import{a as r,f as i,i as a,n as o,o as s,s as c,t as l,u}from"./catalog-B-Bivm5W.js";import{a as d,n as f,o as p,s as m}from"./ui-BQrpFxLR.js";import{a as h,i as g,n as _,t as v}from"./settings-ui-CuhAXF54.js";var y=e=>/^[\w.\-:]{1,80}$/.test(e)?null:`Use letters, digits, _ . - and : only.`,b=class extends v{constructor(...e){super(...e),this.newEvent=``,this.cat=null,this.usedBy={},this.url=`/api/settings/goals`}static{this.properties={...v.properties,newEvent:{state:!0},cat:{state:!0},usedBy:{state:!0}}}async reload(){await super.reload(),a().then(e=>{this.cat=e}),n(`/api/settings/tasks`).then(e=>{let t={};for(let n of e.tasks)for(let e of n.success_goals||[])(t[e]||=[]).push(n.label);this.usedBy=t}).catch(()=>{this.usedBy={}})}toDraft(e){return{events:e.events.filter(e=>e.selected).map(e=>e.name).sort(),goal_pages:e.goal_pages.map(e=>({id:e.id,pattern:e.pattern,label:e.label,mode:s(e.pattern).mode}))}}render(){if(!this.loaded||!this.draft)return t`${m(`Goals`)}${this.loading()}`;let n=this.loaded,r=this.draft;return t`
      ${m(`Goals`,`What counts as a conversion. Conversion rates, “convert later” in the journey map and the trends all use these goals.`)}
      ${this.events(n,r)}
      ${this.pages(n,r)}
      ${n.customised?t`<section class="m3-card m3-banner">${p(`info`)}<p>These goals were changed in the app. The site file
          (<code>taxonomy.yaml</code>) still holds the original list.</p>
          <md-text-button @click=${()=>this.reset()}>Reset to the site file</md-text-button></section>`:e}
      ${this.saveBar(()=>this.save())}`}used(n){let r=this.usedBy[n];return r?.length?t`<p class="m3-inline-warn neutral">${p(`list-checks`,`sm`)}<span>Counts as success for ${r.length===1?`the task`:`${r.length} tasks:`} ${r.join(`, `)}.</span></p>`:e}async confirmRemove(e){let t=this.usedBy[e];return!t?.length||!!await window.uxaUI?.confirm({icon:`triangle-alert`,title:`Remove the goal “${e}”?`,text:`${t.join(`, `)} ${t.length===1?`counts`:`count`} it as success. Without it, ${t.length===1?`that task needs`:`those tasks need`} another goal, event or page.`,confirm:`Remove`})}events(e,n){let r=d(),i=new Set(n.events),a=[...e.events.map(e=>e.name),...n.events.filter(t=>!e.events.some(e=>e.name===t))],s=t=>e.events.find(e=>e.name===t),c=async(e,t,r)=>{!t&&!await this.confirmRemove(e)?r.checked=!0:this.set({events:t?[...i,e].sort():n.events.filter(t=>t!==e)})},l=e=>{let t=e.trim();t&&!y(t)&&!i.has(t)&&this.set({events:[...i,t].sort()}),this.newEvent=``},u=o(this.cat,`goal`).filter(e=>!i.has(e.value));return t`<section class="m3-card">
      ${f(`target`,`Events that count as a goal`)}
      <p class="m3-body">Conversion events your analytics sends, such as <code>purchase</code> or <code>generate_lead</code>.
        A visitor converts when one of the checked events happens.</p>
      <ul class="m3-list dense m3-check-list">${a.map(n=>{let a=s(n),o=!a||!a.seen?`Not in your data yet`:a.visitors==null?`Fewer than ${e.k} visitors`:`${r.num(a.visitors)} visitors`;return t`<li class="m3-list-item"><label class="m3-check-row">
          <md-checkbox touch-target="wrapper" ?checked=${i.has(n)} @change=${e=>{let t=e.target;c(n,t.checked,t)}}></md-checkbox>
          <code>${n}</code></label><span></span><span class="m3-trailing">${o}</span></li>`})}</ul>
      <div class="m3-inline-form">
        <uxa-autocomplete class="m3-ac-grow" .value=${this.newEvent} .options=${u} .validate=${y} custom-label="Add event"
          label="Add an event" placeholder="Search events seen in your data, or type a name such as book_demo"
          @change=${e=>{this.newEvent=e.detail}} @commit=${e=>l(e.detail)}></uxa-autocomplete>
        <md-text-button @click=${()=>l(this.newEvent)} ?disabled=${!this.newEvent.trim()}>Add</md-text-button>
      </div>
      <p class="m3-note">Suggestions marked “Seen in GA4” arrive in your data but don't count as goals yet. Mark the same events as key events in
        Google Analytics. A new name counts for data imported from now on; events that were never imported as conversions can't be counted for the past.</p>
    </section>`}pages(e,n){let a=d(),o=n.goal_pages,m=(e,t)=>this.set({goal_pages:o.map((n,r)=>r===e?{...n,...t}:n)}),g=t=>e.goal_pages.find(e=>e.pattern===t.pattern&&e.label===t.label),_=t=>e.goal_pages.find(e=>t.id&&e.id===t.id),v=async e=>{let t=_(o[e]);(!t||await this.confirmRemove(t.label))&&this.set({goal_pages:o.filter((t,n)=>n!==e)})},y=c(this.cat);return t`<section class="m3-card">
      ${f(`flag`,`Pages that count as a goal`)}
      <p class="m3-body">Reaching one of these pages counts as converting, for example a thank-you page after a form.
        This works with any source, including Mouseflow on its own.</p>
      ${o.length?t`<div class="m3-goal-edit-list">${o.map((n,o)=>{let c=g(n),d=_(n),f=n.mode===`regex`?n.pattern:s(n.pattern).text,b=d&&d.label!==n.label&&this.usedBy[d.label]?.length;return t`<div class="m3-goal-edit">
          <label class="m3-field"><span>Goal name</span><input .value=${n.label} placeholder="Form sent" @input=${e=>m(o,{label:h(e)})}></label>
          <span class="m3-trailing">${c?c.visitors==null?`Fewer than ${e.k} visitors`:`${a.num(c.visitors)} visitors`:`–`}</span>
          <md-icon-button aria-label=${`Remove ${n.label||`page goal`}`} @click=${()=>v(o)}>${p(`close`)}</md-icon-button>
          <fieldset class="m3-segmented compact" aria-label=${`How the address of ${n.label||`this goal`} matches`}>
            ${l.map(([e,r])=>t`<label class="m3-segment ${n.mode===e?`on`:``}"><input type="radio" name=${`gm-${o}`} .checked=${n.mode===e}
              @change=${t=>this.switchMode(o,n,e,f,t.target)}>${p(`check`,`sm`)}<span>${r}</span></label>`)}</fieldset>
          <div class="m3-field m3-ac-field"><uxa-autocomplete .value=${f} .options=${y} input-label=${`Page address of ${n.label||`this goal`}`}
            .validate=${n.mode===`regex`?i:void 0} custom-label="Use" placeholder=${n.mode===`regex`?`^/shop/checkout/(done|thanks)`:`thank-you`}
            @change=${e=>m(o,{pattern:u(n.mode,e.detail)})}></uxa-autocomplete>${r(this.cat,n.pattern)}</div>
          ${b?t`<p class="m3-inline-warn">${p(`triangle-alert`,`sm`)}<span>${this.usedBy[d.label].join(`, `)} will count “${n.label||`this goal`}” instead of “${d.label}”.</span></p>`:this.used(n.label)}
        </div>`})}</div>`:t`<p class="m3-supporting">No page goals yet.</p>`}
      <div class="m3-actions"><md-text-button @click=${()=>this.set({goal_pages:[...o,{label:``,pattern:``,mode:`contains`}]})}>
        <span slot="icon">${p(`add`)}</span>Add a page goal</md-text-button></div>
      <p class="m3-note">The address is matched against the page path without the country prefix (such as /DE-en or /US-en).</p>
    </section>`}async switchMode(e,t,n,r,i){t.mode===`regex`&&n!==`regex`&&s(t.pattern).mode===`regex`&&!await window.uxaUI?.confirm({icon:`triangle-alert`,title:`Match the pattern as plain text?`,text:`“${t.pattern}” uses pattern syntax. ${l.find(([e])=>e===n)?.[1]} looks for these exact characters, so the goal may stop matching.`,confirm:`Switch`})?(i.checked=!1,this.requestUpdate()):this.set({goal_pages:this.draft.goal_pages.map((t,i)=>i===e?{...t,mode:n,pattern:u(n,r)}:t)})}async save(){let e=this.draft,t=e.goal_pages.filter(e=>e.pattern.trim()).map(({id:e,pattern:t,label:n})=>({id:e,pattern:t,label:n}));try{this.loaded=await g(this.url,{key_conversions:e.events,goal_pages:t},`Saving the goals and rebuilding the analysis…`,`Goals saved`),this.draft=this.toDraft(this.loaded),this.reload()}catch(e){_(`Could not save the goals`,e)}}async reset(){if(await window.uxaUI?.confirm({icon:`flag`,title:`Go back to the goals from the site file?`,text:`Your changes to the goals are removed.`,confirm:`Reset`}))try{this.loaded=await g(this.url,{key_conversions:null,goal_pages:null},`Resetting the goals and rebuilding the analysis…`,`Goals reset`),this.draft=this.toDraft(this.loaded)}catch(e){_(`Could not reset the goals`,e)}}};customElements.define(`uxa-goals`,b);export{b as UxaGoals};