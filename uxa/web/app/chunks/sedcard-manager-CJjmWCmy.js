import{C as e,S as t,at as n,g as r,h as i,lt as a,ot as o,pt as s}from"../shell.js";import"./filled-button-jMLGjFOm.js";import"./filled-tonal-button-DtF-La0l.js";import"./outlined-button-D3yGoJ2V.js";import{n as c,o as l}from"./settings-ui-DhwqQWHI.js";var u=.3,d=.45,f=.6,p=e=>`${Math.round(100*e)}%`,m=e=>e>=f?`Strong match`:e>=d?`Moderate match`:e>=u?`Weak match`:`No match`,h=e=>`Content mix ${p(e.topic)} · Role ${p(e.role)} · Tasks ${p(e.tasks)}`,g=()=>a`<details class="m3-expand"><summary>${e(`info`,`sm`)}<span>How is the match calculated?</span>${e(`arrow-drop-down`,`m3-chevron`)}</summary>
  <p class="m3-body">The match says how well a persona's description agrees with what one group of real visitors actually does on the website.
    It combines three comparisons:</p>
  <ul class="m3-bullets">
    <li><strong>Content mix (45%)</strong>: are the topics the persona should read the ones this group reads?</li>
    <li><strong>Role (40%)</strong>: what share of the group behaves like the persona's role, for example a researcher?</li>
    <li><strong>Tasks (15%)</strong>: does the group attempt the tasks the persona is expected to do?</li>
  </ul>
  <p class="m3-note">Below 30%: no match. 30 to 44%: weak, worth checking. 45 to 59%: moderate. 60% and up: strong.
    Each group is matched to at most one persona, best matches first. Behaviour alone can't prove who someone is, so even a strong match is a lead, not proof.</p>
</details>`,_=new Set([`name`,`title`,`role`,`description`,`goals`,`key_pages`,`channels`,`devices`,`age`,`gender`]);function v(e){return JSON.parse(JSON.stringify(e||[]))}function y(e){return e==null?``:String(e)}function b(e){return Array.isArray(e)?e.map(e=>String(e)):typeof e==`string`&&e.trim()?[e.trim()]:[]}function x(e){let t=e.replace(/_/g,` `).trim();return t?t[0].toUpperCase()+t.slice(1):e}function S(e){if(typeof e==`number`)return e;if(!e)return 0;let t=String(e).match(/^team_(\d+)$/);return t?Number(t[1]):0}function C(){return{name:``,title:``,role:``,description:``,goals:[],key_pages:[],channels:[],devices:[]}}function w(e){let t={};for(let[n,r]of Object.entries(e))if(n===`goals`||n===`key_pages`||n===`channels`||n===`devices`){let e=Array.isArray(r)?r.map(e=>String(e).trim()).filter(Boolean):[];e.length&&(t[n]=e)}else if(_.has(n)){let e=y(r).trim();e&&(t[n]=e)}else if(Array.isArray(r)&&r.every(e=>typeof e==`string`)){let e=r.map(e=>e.trim()).filter(Boolean);e.length&&(t[n]=e)}else if(typeof r==`string`){let e=r.trim();e&&(t[n]=e)}else r!=null&&(t[n]=r);return t}function T(e){let t={personas:e.map(w)},n=new Blob([JSON.stringify(t,null,2)],{type:`application/json`}),r=URL.createObjectURL(n),i=Object.assign(document.createElement(`a`),{href:r,download:`persona-sedcards.json`});document.body.append(i),i.click(),i.remove(),URL.revokeObjectURL(r)}var E=()=>i(`/api/persona-cards`),D=e=>r(`PUT`,`/api/persona-cards`,{personas:e}),O=class extends n{constructor(...e){super(...e),this.open=!1,this.loading=!1,this.saving=!1,this.error=``,this.original=[],this.cards=[],this.selected=0,this.editing=!1,this.filter=``}static{this.properties={open:{state:!0},loading:{state:!0},saving:{state:!0},error:{state:!0},original:{state:!0},cards:{state:!0},selected:{state:!0},editing:{state:!0},filter:{state:!0}}}createRenderRoot(){return this}get canEdit(){return s()?.can(`editor`)??!0}get dirty(){return JSON.stringify(this.cards.map(w))!==JSON.stringify(this.original.map(w))}async show(e){this.open=!0,this.loading=!0,this.error=``,this.filter=``,this.editing=!!(e?.edit&&this.canEdit),await this.updateComplete;let t=this.querySelector(`md-dialog`);t&&(t.open=!0);try{let t=await E();this.original=v(t),this.cards=v(t);let n=S(e?.cardId);this.selected=n>=0&&n<this.cards.length?n:0,!this.cards.length&&this.canEdit&&this.addCard()}catch(e){this.error=e instanceof Error?e.message:String(e)}finally{this.loading=!1}}async closeDialog(e=!1){if(!e&&this.dirty&&window.uxaUI&&!await window.uxaUI.confirm({icon:`id-card`,title:`Discard unsaved changes?`,text:`You edited your persona sedcards without saving. Close anyway?`,confirm:`Discard`}))return;let t=this.querySelector(`md-dialog`);t&&(t.open=!1),this.open=!1,this.editing=!1}onDialogClosed(){this.open=!1,this.editing=!1}matchInfo(e){let n=s()?.data()?.cards;if(!n)return{};let r=`team_${e}`,i=(n.matched||[]).find(e=>e.card_id===r);if(i)return{matched:i,persona:t().persona(i.persona)};let a=(n.unmatched||[]).find(e=>e.card_id===r);return a?{unmatched:a}:{}}patchSelected(e){this.cards=this.cards.map((t,n)=>n===this.selected?{...t,...e}:t)}addCard(){this.cards.length>=30?window.uxaUI?.snackbar(`You can store up to 30 persona sedcards.`):(this.cards=[...this.cards,C()],this.selected=this.cards.length-1,this.editing=!0)}async deleteSelected(){let e=this.cards[this.selected],t=e&&(y(e.name)||y(e.alias))||`this persona`;if(window.uxaUI&&!await window.uxaUI.confirm({icon:`delete`,title:`Remove ${t}?`,text:`The card is removed from the list. It only disappears for good when you save.`,confirm:`Remove`}))return;let n=this.cards.filter((e,t)=>t!==this.selected);this.cards=n,this.selected=Math.max(0,Math.min(this.selected,n.length-1)),n.length||(this.editing=!1)}downloadJson(){T(this.cards)}async save(){let e=this.cards.map(w);for(let t=0;t<e.length;t++)if(!y(e[t].name).trim()&&!y(e[t].title).trim()){this.selected=t,this.editing=!0,window.uxaUI?.alert(`Missing name or title`,`Persona card #${t+1} needs a name or a title before saving.`);return}this.saving=!0;try{let t=await D(e);this.original=v(t.personas??e),this.cards=v(t.personas??e),this.editing=!1,await s()?.refresh(`Updating your sedcards and comparing them with the data…`);let n=t.cards??e.length,r=t.report?.matched?.length??0;window.uxaUI?.snackbar(n?`${n} sedcard${n===1?``:`s`} saved: ${r} matched to the data`:`All sedcards removed`)}catch(e){c(`Could not save persona sedcards`,e)}finally{this.saving=!1}}renderList(){let t=this.filter.trim().toLowerCase(),n=this.cards.map((e,t)=>({c:e,idx:t})).filter(({c:e})=>!t||`${y(e.name)} ${y(e.title)} ${y(e.role)} ${y(e.segment)}`.toLowerCase().includes(t));return a`<aside class="m3-sc-list" aria-label="Uploaded persona sedcards">
      ${this.cards.length>5?a`<div class="m3-sc-search">
        <label class="m3-field bare"><span class="sr-only">Filter personas</span>
          <input type="search" placeholder="Filter personas…" .value=${this.filter} @input=${e=>{this.filter=l(e)}}>
        </label></div>`:o}
      <ul class="m3-list dense">
        ${n.map(({c:t,idx:n})=>{let r=n===this.selected,i=this.matchInfo(n),s=y(t.name)||y(t.title)||`Persona #${n+1}`,c=y(t.name)&&y(t.title)||y(t.role),l=i.matched?a`<span class="m3-sc-dot matched" title=${`Matched (${p(i.matched.fit)})`}>${e(`circle-check`,`sm`)}</span>`:i.unmatched?a`<span class="m3-sc-dot unmatched" title="Not matched to a behaviour group">${e(`circle`,`sm`)}</span>`:o;return a`<li><button type="button" class="m3-list-item interactive ${r?`selected`:``}"
              aria-current=${r?`true`:`false`}
              @click=${()=>{this.selected=n}}>
            <div class="m3-list-text">
              <div class="m3-list-headline">${s}</div>
              ${c?a`<div class="m3-list-supporting">${c}</div>`:o}
            </div>
            <span class="m3-trailing">${l}</span>
          </button></li>`})}
      </ul>
      ${this.canEdit?a`<div class="m3-sc-list-foot">
        <md-text-button @click=${()=>this.addCard()}><span slot="icon">${e(`add`)}</span>Add persona</md-text-button>
      </div>`:o}
    </aside>`}renderView(t){let n=this.matchInfo(this.selected),r=y(t.name)||y(t.title)||`Persona #${this.selected+1}`,i=y(t.name)?y(t.title):``,c=y(t.role),l=y(t.segment),u=y(t.quote),d=y(t.description),f=b(t.goals),h=b(t.key_pages),g=b(t.channels),v=b(t.devices),S=y(t.age),C=y(t.gender),w=b(t.tags),T=Object.entries(t).filter(([e,t])=>!_.has(e)&&e!==`segment`&&e!==`quote`&&e!==`tags`&&t!=null&&(Array.isArray(t)?t.length>0:String(t).trim()!==``)),E=[];return c&&E.push([`Role`,c]),l&&E.push([`Segment`,l]),S&&E.push([`Age`,S]),C&&E.push([`Gender`,C]),g.length&&E.push([`Channels`,g.join(`, `)]),v.length&&E.push([`Devices`,v.join(`, `)]),a`<div class="m3-sc-detail">
      <div class="m3-sc-head">
        <div>
          <h3 class="m3-title-large">${r}</h3>
          ${i?a`<p class="m3-supporting">${i}</p>`:o}
          ${n.matched&&n.persona?a`<p class="m3-sc-match matched">
            ${e(`circle-check`,`sm`)} Matched to <strong>${n.persona.alias}</strong> (${p(n.matched.fit)} ${m(n.matched.fit).toLowerCase()})
            <button type="button" class="m3-link-btn" @click=${()=>{this.closeDialog(),s()?.navigate(`personas`,n.persona.id)}}>Open persona</button>
          </p>`:n.unmatched?a`<p class="m3-sc-match unmatched">
            ${e(`circle-x`,`sm`)} Not matched to a behaviour group (best fit ${p(n.unmatched.best_fit)})
          </p>`:o}
        </div>
        ${this.canEdit?a`<div class="m3-sc-head-actions">
          <md-filled-tonal-button @click=${()=>{this.editing=!0}}>
            <span slot="icon">${e(`pencil`,``,!1)}</span>Edit
          </md-filled-tonal-button>
          <md-icon-button aria-label="Remove this persona" title="Remove this persona" @click=${()=>this.deleteSelected()}>
            ${e(`delete`)}
          </md-icon-button>
        </div>`:o}
      </div>

      ${u?a`<blockquote class="m3-sc-quote">“${u}”</blockquote>`:o}
      ${d?a`<p class="m3-body">${d}</p>`:o}

      ${E.length?a`<dl class="m3-facts m3-sc-facts">
        ${E.map(([e,t])=>a`<div><dt>${e}</dt><dd>${t}</dd></div>`)}
      </dl>`:o}

      ${w.length?a`<div class="m3-sc-section">
        <h4 class="m3-overline">Tags</h4>
        <div class="m3-chips-inline tight">${w.map(e=>a`<span class="m3-assist plain">${e}</span>`)}</div>
      </div>`:o}

      ${f.length?a`<div class="m3-sc-section">
        <h4 class="m3-overline">Goals</h4>
        <ul class="m3-bullets">${f.map(e=>a`<li>${e}</li>`)}</ul>
      </div>`:o}

      ${h.length?a`<div class="m3-sc-section">
        <h4 class="m3-overline">Key pages &amp; topics</h4>
        <div class="m3-chips-inline tight">${h.map(e=>a`<span class="m3-assist plain">${e}</span>`)}</div>
      </div>`:o}

      ${T.map(([e,t])=>a`<div class="m3-sc-section">
        <h4 class="m3-overline">${x(e)}</h4>
        ${Array.isArray(t)?a`<ul class="m3-bullets">${t.map(e=>a`<li>${typeof e==`string`?e:JSON.stringify(e)}</li>`)}</ul>`:a`<p class="m3-body">${typeof t==`string`?t:JSON.stringify(t)}</p>`}
      </div>`)}
    </div>`}renderEdit(t){let n=Object.keys(t).filter(e=>!_.has(e)),r=e=>l(e).split(`
`),i=e=>l(e).split(`,`).map(e=>e.trimStart());return a`<div class="m3-sc-detail m3-sc-form">
      <div class="m3-sc-head">
        <div>
          <h3 class="m3-title-large">${y(t.name)||y(t.title)||`New persona`}</h3>
          <p class="m3-supporting">Changes are applied to the analysis when you click Save.</p>
        </div>
        <div class="m3-sc-head-actions">
          <md-text-button @click=${()=>{this.editing=!1}}>Preview</md-text-button>
          <md-icon-button aria-label="Remove this persona" title="Remove this persona" @click=${()=>this.deleteSelected()}>
            ${e(`delete`)}
          </md-icon-button>
        </div>
      </div>

      <div class="m3-sc-grid-2">
        <label class="m3-field"><span>Name</span>
          <input .value=${y(t.name)} placeholder="Dr. Lena" @input=${e=>this.patchSelected({name:l(e)})}>
        </label>
        <label class="m3-field"><span>Title</span>
          <input .value=${y(t.title)} placeholder="Immunology postdoc" @input=${e=>this.patchSelected({title:l(e)})}>
        </label>
      </div>

      <div class="m3-sc-grid-3">
        <label class="m3-field"><span>Role</span>
          <input .value=${y(t.role)} placeholder="Postdoctoral researcher" @input=${e=>this.patchSelected({role:l(e)})}>
        </label>
        <label class="m3-field"><span>Age</span>
          <input .value=${y(t.age)} placeholder="25-34" @input=${e=>this.patchSelected({age:l(e)})}>
        </label>
        <label class="m3-field"><span>Gender</span>
          <input .value=${y(t.gender)} placeholder="female" @input=${e=>this.patchSelected({gender:l(e)})}>
        </label>
      </div>

      <label class="m3-field"><span>Description</span>
        <textarea class="m3-prose-input" rows="4" .value=${y(t.description)}
          placeholder="Short summary of who this persona is and what matters to them."
          @input=${e=>this.patchSelected({description:l(e)})}></textarea>
      </label>

      <div class="m3-sc-grid-2">
        <label class="m3-field"><span>Goals (one per line)</span>
          <textarea class="m3-prose-input" rows="4" .value=${b(t.goals).join(`
`)}
            placeholder="Find the right product&#10;Follow a proven protocol"
            @input=${e=>this.patchSelected({goals:r(e)})}></textarea>
        </label>
        <label class="m3-field"><span>Key pages or topics (one per line)</span>
          <textarea class="m3-prose-input" rows="4" .value=${b(t.key_pages).join(`
`)}
            placeholder="/products/...&#10;protocols and MACS Handbook"
            @input=${e=>this.patchSelected({key_pages:r(e)})}></textarea>
        </label>
      </div>

      <div class="m3-sc-grid-2">
        <label class="m3-field"><span>Channels (comma-separated)</span>
          <input .value=${b(t.channels).join(`, `)} placeholder="organic, referral, email"
            @input=${e=>this.patchSelected({channels:i(e)})}>
          <small>e.g. organic, referral, social, email, paid, direct, ai_assistant</small>
        </label>
        <label class="m3-field"><span>Devices (comma-separated)</span>
          <input .value=${b(t.devices).join(`, `)} placeholder="desktop, mobile"
            @input=${e=>this.patchSelected({devices:i(e)})}>
          <small>e.g. desktop, mobile, tablet</small>
        </label>
      </div>

      ${n.length?a`<fieldset class="m3-fieldset">
        <legend>Additional card fields</legend>
        ${n.map(e=>{let n=t[e];if(Array.isArray(n)&&n.every(e=>typeof e==`string`))return a`<label class="m3-field"><span>${x(e)} (one per line)</span>
              <textarea class="m3-prose-input" rows=${Math.min(6,Math.max(2,n.length))}
                .value=${n.join(`
`)}
                @input=${t=>this.patchSelected({[e]:r(t)})}></textarea>
            </label>`;if(typeof n==`string`||n==null){let t=y(n);return t.length>90?a`<label class="m3-field"><span>${x(e)}</span>
                  <textarea class="m3-prose-input" rows="3" .value=${t}
                    @input=${t=>this.patchSelected({[e]:l(t)})}></textarea></label>`:a`<label class="m3-field"><span>${x(e)}</span>
                  <input .value=${t} @input=${t=>this.patchSelected({[e]:l(t)})}></label>`}return o})}
      </fieldset>`:o}
    </div>`}render(){let t=this.cards[this.selected],n=this.dirty;return a`<md-dialog class="m3-sc-dialog" aria-label="Uploaded persona sedcards"
        @cancel=${e=>{this.dirty&&(e.preventDefault(),this.closeDialog())}}
        @closed=${()=>this.onDialogClosed()}>
      <div slot="headline" class="m3-sc-headline">
        <span>${e(`id-card`,`sm`)} Uploaded persona sedcards</span>
        <span class="m3-count">${this.cards.length}</span>
        ${n?a`<span class="m3-sc-unsaved">Unsaved changes</span>`:o}
        <md-icon-button class="m3-sc-close" aria-label="Close" @click=${()=>this.closeDialog()}>${e(`close`)}</md-icon-button>
      </div>
      <div slot="content" class="m3-sc-body">
        ${this.loading?a`<p class="m3-supporting">Loading uploaded personas…</p>`:this.error?a`<div class="m3-banner error">${e(`circle-alert`)}<p>${this.error}</p></div>`:this.cards.length?a`<div class="m3-sc-layout">
              ${this.renderList()}
              <div class="m3-sc-pane">${t?this.editing&&this.canEdit?this.renderEdit(t):this.renderView(t):o}</div>
            </div>`:a`<div class="m3-empty">
              ${e(`id-card`,`lg`)}
              <h3 class="m3-title-large">No uploaded persona sedcards</h3>
              <p class="m3-supporting">Add a persona card here, or upload a JSON/YAML file under Connectors.</p>
              ${this.canEdit?a`<div class="m3-actions">
                <md-filled-tonal-button @click=${()=>this.addCard()}><span slot="icon">${e(`add`)}</span>Add persona</md-filled-tonal-button>
              </div>`:o}
            </div>`}
      </div>
      <div slot="actions" class="m3-sc-actions">
        ${this.cards.length?a`<md-text-button @click=${()=>this.downloadJson()}>
          <span slot="icon">${e(`download`)}</span>Download JSON
        </md-text-button>`:o}
        <span class="m3-sc-spacer"></span>
        ${n&&this.canEdit?a`
          <md-text-button ?disabled=${this.saving} @click=${()=>{this.cards=v(this.original),this.selected=Math.min(this.selected,Math.max(0,this.cards.length-1)),this.editing=!1}}>Discard</md-text-button>
          <md-filled-button ?disabled=${this.saving} @click=${()=>this.save()}>${this.saving?`Saving…`:`Save changes`}</md-filled-button>
        `:a`<md-text-button @click=${()=>this.closeDialog(!0)}>Close</md-text-button>`}
      </div>
    </md-dialog>`}};customElements.define(`uxa-sedcard-manager`,O);function k(e){let t=document.querySelector(`uxa-sedcard-manager`);t||(t=document.createElement(`uxa-sedcard-manager`),document.body.append(t)),t.show(e)}window.uxaOpenSedcards=k;export{m as a,p as i,g as n,h as r,k as t};