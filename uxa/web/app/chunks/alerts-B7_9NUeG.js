import{C as e,S as t,_ as n,g as r,h as i,lt as a,ot as o,w as s,y as c}from"../shell.js";import"./filled-button-jMLGjFOm.js";import"./outlined-button-D3yGoJ2V.js";import"./checkbox-B-iwstB_.js";import"./switch-DyN-Tj76.js";import{n as l,o as u,r as d}from"./settings-ui-DhwqQWHI.js";var f={new_pain:`A pain with at least 5 visitors in the last 7 days that wasn't there the week before.`,task_drop:`A task's success falls by at least the points below, with at least 20 visitors starting it.`,broken_page:`Pages not found (404) or errors appear on a page, or at least double.`},p=class extends n{constructor(...e){super(...e),this.view=null,this.draft=null,this.busy=``,this.error=``}static{this.properties={...n.properties,view:{state:!0},draft:{state:!0},busy:{state:!0},error:{state:!0}}}connectedCallback(){super.connectedCallback(),this.release=d(this),this.load()}disconnectedCallback(){super.disconnectedCallback(),this.release?.()}get hasChanges(){return!!(this.view&&this.draft)&&this.dirty}async load(){try{this.take(await i(`/api/alerts`)),this.error=``}catch(e){this.error=e instanceof Error?e.message:String(e)}}take(e){this.view=e,this.draft={...e.settings,rules:{...e.settings.rules},recipients:(e.settings.recipients||[]).join(`, `)}}set(e){this.draft={...this.draft,...e}}get dirty(){let e=this.view.settings;return JSON.stringify({...this.draft,recipients:void 0})!==JSON.stringify({...e,recipients:void 0})||this.draft.recipients!==(e.recipients||[]).join(`, `)}async run(e,t){this.busy=e;try{await t()}catch(t){l(`Could not ${e}`,t)}finally{this.busy=``}}save(){return this.run(`save the alerts`,async()=>{this.take(await r(`PUT`,`/api/alerts`,this.draft)),window.uxaUI?.snackbar(this.draft.enabled?`Alerts saved. They run after every daily sync.`:`Saved. Alerts are off.`)})}test(){return this.run(`send a test`,async()=>{let e=await r(`POST`,`/api/alerts/test`),t=Object.entries(e.delivery).map(([e,t])=>`${e===`email`?`E-mail`:`Teams`}: ${t===`sent`?`sent`:t}`);window.uxaUI?.snackbar(t.join(`. `)||`No channel to send to`)})}check(){return this.run(`check now`,async()=>{let e=await r(`POST`,`/api/alerts/check`);this.take(e);let t=e.new.length;window.uxaUI?.snackbar(t?e.delivery&&Object.keys(e.delivery).length?`${t} found and sent`:`${t} found${e.enabled?``:`. Alerts are off, so nothing was sent`}`:`Nothing new to report`)})}render(){let n=s(`Alerts`,`The app checks the last 7 days against the 7 days before after every daily sync, and tells your team when something needs a look.`);if(this.error)return a`${n}<section class="m3-card m3-banner error">${e(`circle-alert`)}<p>${this.error}</p>
      <md-text-button @click=${()=>this.load()}>Try again</md-text-button></section>`;if(!this.view)return a`${n}<p class="m3-supporting">Loading…</p>`;let r=this.view,i=this.draft,l=r.channels,d=t();return a`${n}
      ${!l.email&&!l.teams?a`<section class="m3-card m3-banner">${e(`info`)}<p><strong>No channel is set up yet.</strong>
        Set the variables below on the server (in Railway: the service's Variables), then come back to send a test.</p></section>`:o}
      <section class="m3-card">${c(`bell`,`What to alert on`,a`<label class="m3-switch-row"><span>${i.enabled?`On`:`Off`}</span>
          <md-switch ?selected=${i.enabled} aria-label="Alerts on" @change=${e=>this.set({enabled:e.target.selected})}></md-switch></label>`)}
        <ul class="m3-list dense m3-check-list">${Object.entries(r.rules).map(([e,t])=>a`<li class="m3-list-item">
          <label class="m3-check-row"><md-checkbox touch-target="wrapper" ?checked=${i.rules[e]}
            @change=${t=>this.set({rules:{...i.rules,[e]:t.target.checked}})}></md-checkbox>
          <span class="m3-list-text"><span class="m3-list-headline">${t}</span><span class="m3-list-supporting">${f[e]}</span></span></label></li>`)}</ul>
        <div class="m3-inline-form">
          <label class="m3-field"><span>Task drop, in percentage points</span><input type="number" min="1" max="50" step="1" .value=${String(i.task_drop_points)}
            @input=${e=>this.set({task_drop_points:Number(u(e))})}></label>
        </div>
      </section>
      <section class="m3-card">${c(`send`,`Who gets them`)}
        <div class="m3-channel ${l.email?`on`:``}">
          <div class="m3-live-head"><h3 class="m3-live-title">E-mail</h3>${l.email?a`<span class="m3-status connected">${e(`circle-check`,`sm`)}Set up</span>`:a`<span class="m3-status">${e(`circle`,`sm`)}Not set up</span>`}</div>
          <label class="m3-field grow"><span>E-mail addresses, separated by commas</span><input type="text" autocomplete="off" spellcheck="false"
            placeholder="ux-team@example.com, marketing@example.com" .value=${i.recipients} @input=${e=>this.set({recipients:u(e)})}></label>
          ${l.email?o:a`<p class="m3-note">Set <code>UXA_SMTP_HOST</code>, <code>UXA_SMTP_FROM</code> and, if your mail server needs them,
            <code>UXA_SMTP_USER</code>, <code>UXA_SMTP_PASSWORD</code> and <code>UXA_SMTP_PORT</code> (587 by default) on the server.</p>`}
        </div>
        <div class="m3-channel ${l.teams?`on`:``}">
          <div class="m3-live-head"><h3 class="m3-live-title">Microsoft Teams</h3>${l.teams?a`<span class="m3-status connected">${e(`circle-check`,`sm`)}Set up</span>`:a`<span class="m3-status">${e(`circle`,`sm`)}Not set up</span>`}</div>
          <label class="m3-check-row"><md-checkbox touch-target="wrapper" ?checked=${i.teams} ?disabled=${!l.teams}
            @change=${e=>this.set({teams:e.target.checked})}></md-checkbox><span>Post alerts to the Teams channel</span></label>
          ${l.teams?o:a`<p class="m3-note">In Teams, open the channel's <strong>Workflows</strong>, choose
            <strong>Post to a channel when a webhook request is received</strong>, and copy the address it shows. Set it as <code>UXA_TEAMS_WEBHOOK</code> on the server.</p>`}
        </div>
        <div class="m3-actions">
          <md-outlined-button ?disabled=${!!this.busy||!l.email&&!l.teams} @click=${()=>this.test()}><span slot="icon">${e(`send`)}</span>Send a test</md-outlined-button>
          <md-outlined-button ?disabled=${!!this.busy} @click=${()=>this.check()}><span slot="icon">${e(`refresh`)}</span>Check now</md-outlined-button>
          <md-filled-button ?disabled=${!!this.busy||!this.dirty} @click=${()=>this.save()}>Save</md-filled-button>
        </div>
        <p class="m3-note">Alerts run after the daily sync at ${r.schedule}. Each finding is sent once; the same one isn't repeated within 7 days.
          They carry the same cohort numbers as the app, never anything about one person.</p>
      </section>
      <section class="m3-card">${c(`history`,`Recent findings`)}
        ${r.log.length?a`<ul class="m3-list divided">${r.log.map(t=>a`<li class="m3-list-item">
            <span class="m3-lead">${e(t.rule===`task_drop`?`target`:t.rule===`broken_page`?`ban`:`triangle-alert`)}</span>
            <div class="m3-list-text"><div class="m3-list-headline wrap">${t.tab?a`<a href=${`/`+t.tab} data-tab-link=${t.tab.split(`/`)[0]} data-item=${t.tab.split(`/`)[1]||``}>${t.title}</a>`:t.title}</div>
              <div class="m3-list-supporting">${t.text}</div>
              <div class="m3-list-supporting">${d.fmtDate(t.day)}, ${t.sent?`sent`:`not sent`}${t.sent?``:t.delivery&&Object.keys(t.delivery).length?` (${Object.values(t.delivery).join(`; `)})`:` (alerts were off or no channel was set up)`}</div></div></li>`)}</ul>`:a`<p class="m3-supporting">Nothing found yet. Use Check now to run the rules on the last 7 days.</p>`}
      </section>`}};customElements.define(`uxa-alerts`,p);export{p as UxaAlerts};