import{D as e,E as t,S as n,T as r,b as i,ft as a,lt as o,v as s,y as c}from"../shell.js";import"./filled-button-CY1hxnT_.js";import"./outlined-button-B4JoFRqE.js";import"./checkbox-DQwfLL16.js";import"./switch-D48d1ccr.js";import{a as l,n as u,r as d}from"./settings-ui-_2CIABsj.js";var f={new_pain:`A pain with at least 5 visitors in the last 7 days that wasn't there the week before.`,task_drop:`A job's success falls by at least the points below, with at least 20 visitors starting it.`,broken_page:`Pages not found (404) or errors appear on a page, or at least double.`},p=class extends i{constructor(...e){super(...e),this.view=null,this.draft=null,this.busy=``,this.error=``}static{this.properties={...i.properties,view:{state:!0},draft:{state:!0},busy:{state:!0},error:{state:!0}}}connectedCallback(){super.connectedCallback(),this.release=d(this),this.load()}disconnectedCallback(){super.disconnectedCallback(),this.release?.()}get hasChanges(){return!!(this.view&&this.draft)&&this.dirty}async load(){try{this.take(await s(`/api/alerts`)),this.error=``}catch(e){this.error=e instanceof Error?e.message:String(e)}}take(e){this.view=e,this.draft={...e.settings,rules:{...e.settings.rules},recipients:(e.settings.recipients||[]).join(`, `)}}set(e){this.draft={...this.draft,...e}}get dirty(){let e=this.view.settings;return JSON.stringify({...this.draft,recipients:void 0})!==JSON.stringify({...e,recipients:void 0})||this.draft.recipients!==(e.recipients||[]).join(`, `)}async run(e,t){this.busy=e;try{await t()}catch(t){u(`Could not ${e}`,t)}finally{this.busy=``}}save(){return this.run(`save the alerts`,async()=>{this.take(await c(`PUT`,`/api/alerts`,this.draft)),window.uxaUI?.snackbar(this.draft.enabled?`Alerts saved. They run after every daily sync.`:`Saved. Alerts are off.`)})}test(){return this.run(`send a test`,async()=>{let e=await c(`POST`,`/api/alerts/test`),t=Object.entries(e.delivery).map(([e,t])=>`${e===`email`?`E-mail`:`Teams`}: ${t===`sent`?`sent`:t}`);window.uxaUI?.snackbar(t.join(`. `)||`No channel to send to`)})}check(){return this.run(`check now`,async()=>{let e=await c(`POST`,`/api/alerts/check`);this.take(e);let t=e.new.length;window.uxaUI?.snackbar(t?e.delivery&&Object.keys(e.delivery).length?`${t} found and sent`:`${t} found${e.enabled?``:`. Alerts are off, so nothing was sent`}`:`Nothing new to report`)})}render(){let i=e(`Alerts`,`The app checks the last 7 days against the 7 days before after every daily sync, and tells your team when something needs a look.`);if(this.error)return a`${i}<section class="m3-card m3-banner error">${t(`circle-alert`)}<p>${this.error}</p>
      <md-text-button @click=${()=>this.load()}>Try again</md-text-button></section>`;if(!this.view)return a`${i}<p class="m3-supporting">Loading…</p>`;let s=this.view,c=this.draft,u=s.channels,d=r();return a`${i}
      ${!u.email&&!u.teams?a`<section class="m3-card m3-banner">${t(`info`)}<p><strong>No channel is set up yet.</strong>
        Set the variables below on the server (in Railway: the service's Variables), then come back to send a test.</p></section>`:o}
      <section class="m3-card">${n(`bell`,`What to alert on`,a`<label class="m3-switch-row"><span>${c.enabled?`On`:`Off`}</span>
          <md-switch ?selected=${c.enabled} aria-label="Alerts on" @change=${e=>this.set({enabled:e.target.selected})}></md-switch></label>`)}
        <ul class="m3-list dense m3-check-list">${Object.entries(s.rules).map(([e,t])=>a`<li class="m3-list-item">
          <label class="m3-check-row"><md-checkbox touch-target="wrapper" ?checked=${c.rules[e]}
            @change=${t=>this.set({rules:{...c.rules,[e]:t.target.checked}})}></md-checkbox>
          <span class="m3-list-text"><span class="m3-list-headline">${t}</span><span class="m3-list-supporting">${f[e]}</span></span></label></li>`)}</ul>
        <div class="m3-inline-form">
          <label class="m3-field"><span>Job success drop, in percentage points</span><input type="number" min="1" max="50" step="1" .value=${String(c.task_drop_points)}
            @input=${e=>this.set({task_drop_points:Number(l(e))})}></label>
        </div>
      </section>
      <section class="m3-card">${n(`send`,`Who gets them`)}
        <div class="m3-channel ${u.email?`on`:``}">
          <div class="m3-live-head"><h3 class="m3-live-title">E-mail</h3>${u.email?a`<span class="m3-status connected">${t(`circle-check`,`sm`)}Set up</span>`:a`<span class="m3-status">${t(`circle`,`sm`)}Not set up</span>`}</div>
          <label class="m3-field grow"><span>E-mail addresses, separated by commas</span><input type="text" autocomplete="off" spellcheck="false"
            placeholder="ux-team@example.com, marketing@example.com" .value=${c.recipients} @input=${e=>this.set({recipients:l(e)})}></label>
          ${u.email?o:a`<p class="m3-note">Set <code>UXA_SMTP_HOST</code>, <code>UXA_SMTP_FROM</code> and, if your mail server needs them,
            <code>UXA_SMTP_USER</code>, <code>UXA_SMTP_PASSWORD</code> and <code>UXA_SMTP_PORT</code> (587 by default) on the server.</p>`}
        </div>
        <div class="m3-channel ${u.teams?`on`:``}">
          <div class="m3-live-head"><h3 class="m3-live-title">Microsoft Teams</h3>${u.teams?a`<span class="m3-status connected">${t(`circle-check`,`sm`)}Set up</span>`:a`<span class="m3-status">${t(`circle`,`sm`)}Not set up</span>`}</div>
          <label class="m3-check-row"><md-checkbox touch-target="wrapper" ?checked=${c.teams} ?disabled=${!u.teams}
            @change=${e=>this.set({teams:e.target.checked})}></md-checkbox><span>Post alerts to the Teams channel</span></label>
          ${u.teams?o:a`<p class="m3-note">In Teams, open the channel's <strong>Workflows</strong>, choose
            <strong>Post to a channel when a webhook request is received</strong>, and copy the address it shows. Set it as <code>UXA_TEAMS_WEBHOOK</code> on the server.</p>`}
        </div>
        <div class="m3-actions">
          <md-outlined-button ?disabled=${!!this.busy||!u.email&&!u.teams} @click=${()=>this.test()}><span slot="icon">${t(`send`)}</span>Send a test</md-outlined-button>
          <md-outlined-button ?disabled=${!!this.busy} @click=${()=>this.check()}><span slot="icon">${t(`refresh`)}</span>Check now</md-outlined-button>
          <md-filled-button ?disabled=${!!this.busy||!this.dirty} @click=${()=>this.save()}>Save</md-filled-button>
        </div>
        <p class="m3-note">Alerts run after the daily sync at ${s.schedule}. Each finding is sent once; the same one isn't repeated within 7 days.
          They carry the same cohort numbers as the app, never anything about one person.</p>
      </section>
      <section class="m3-card">${n(`history`,`Recent findings`)}
        ${s.log.length?a`<ul class="m3-list divided">${s.log.map(e=>a`<li class="m3-list-item">
            <span class="m3-lead">${t(e.rule===`task_drop`?`target`:e.rule===`broken_page`?`ban`:`triangle-alert`)}</span>
            <div class="m3-list-text"><div class="m3-list-headline wrap">${e.tab?a`<a href=${`/`+e.tab} data-tab-link=${e.tab.split(`/`)[0]} data-item=${e.tab.split(`/`)[1]||``}>${e.title}</a>`:e.title}</div>
              <div class="m3-list-supporting">${e.text}</div>
              <div class="m3-list-supporting">${d.fmtDate(e.day)}, ${e.sent?`sent`:`not sent`}${e.sent?``:e.delivery&&Object.keys(e.delivery).length?` (${Object.values(e.delivery).join(`; `)})`:` (alerts were off or no channel was set up)`}</div></div></li>`)}</ul>`:a`<p class="m3-supporting">Nothing found yet. Use Check now to run the rules on the last 7 days.</p>`}
      </section>`}};customElements.define(`uxa-alerts`,p);export{p as UxaAlerts};