import{$ as e,K as t,Y as n,c as r,o as i,r as a,s as o,t as s}from"../shell.js";import{n as c,t as l}from"./api-CQKtp3If.js";import"./filled-tonal-button-NpZGacFu.js";import{a as u,n as d,r as f}from"./settings-ui-CXlWRQXn.js";var p={viewer:`Viewer`,editor:`Editor`,admin:`Admin`};function m(e,r,i,a){if(i===`admin`)return n`<p class="m3-note m3-site-access">Admins always have every site.</p>`;let o=r!==null,s=i===`editor`?[`viewer`,`editor`]:[`viewer`],c=(e,t)=>{let n={...r||{}};t?n[e]=i:delete n[e],a(n)};return n`<fieldset class="m3-site-access"><legend>Sites</legend>
    <label class="m3-pick"><input type="radio" .checked=${!o} @change=${()=>a(null)}> Every site, as ${p[i].toLowerCase()}</label>
    <label class="m3-pick"><input type="radio" .checked=${o} @change=${()=>a(r||{})}> Only these sites</label>
    ${o?n`<ul class="m3-site-picks">${e.map(e=>n`<li>
      <label class="m3-pick"><input type="checkbox" .checked=${!!r[e.id]} @change=${t=>c(e.id,t.target.checked)}> ${e.name}</label>
      ${r[e.id]&&s.length>1?n`<label class="m3-field bare"><span class="sr-only">Role on ${e.name}</span>
        <select @change=${t=>a({...r,[e.id]:u(t)})}>${s.map(t=>n`<option value=${t} ?selected=${r[e.id]===t}>${p[t]}</option>`)}</select></label>`:t}
    </li>`)}</ul>`:t}
  </fieldset>`}function h(e,t){if(e.length<2)return``;if(t.role===`admin`||!t.sites)return`every site`;let n=t=>e.find(e=>e.id===t)?.name||t;return Object.entries(t.sites).map(([e,t])=>`${n(e)} (${p[t].toLowerCase()})`).join(`, `)}var g=class extends s{constructor(...e){super(...e),this.list=null,this.error=``,this.adding=null,this.reset=null,this.access=null,this.shown=new Set}static{this.properties={...s.properties,list:{state:!0},error:{state:!0},adding:{state:!0},reset:{state:!0},access:{state:!0}}}connectedCallback(){super.connectedCallback(),this.release=f(this),this.load()}disconnectedCallback(){super.disconnectedCallback(),this.release?.()}get hasChanges(){let e=this.adding,t=this.querySelector(`.m3-inline-form input`)?.value;return!!(e&&(e.email||e.name||e.password))||!!t}async load(){try{this.list=await l(`/api/users`),this.error=``}catch(e){this.error=e instanceof Error?e.message:String(e)}}async act(e,t,n){try{return await e(),await this.load(),window.uxaUI?.snackbar(t),!0}catch(e){return d(n,e),!1}}pwField(e,r,i,a,o=!1){let s=this.shown.has(a);return n`<div class="m3-field ${o?`grow`:``}"><label for=${a}>${e}</label>
      <span class="m3-pw"><input id=${a} type=${s?`text`:`password`} required minlength="10" autocomplete="new-password" spellcheck="false"
        .value=${r??``} @input=${i?e=>i(u(e)):t}>
      <md-text-button type="button" aria-pressed=${s?`true`:`false`} aria-label=${s?`Hide the password`:`Show the password`}
        @click=${()=>{s?this.shown.delete(a):this.shown.add(a),this.requestUpdate()}}>${s?`Hide`:`Show`}</md-text-button></span></div>`}addForm(){let e=this.adding,r=e=>{this.adding={...this.adding,...e}};return n`<form class="m3-user-form" @submit=${t=>{t.preventDefault(),this.act(()=>c(`POST`,`/api/users`,e),`${e.email} can sign in now`,`Could not add the account`).then(e=>{e&&(this.adding=null)})}}>
      <label class="m3-field"><span>E-mail address</span><input type="email" required autocomplete="off" .value=${e.email} @input=${e=>r({email:u(e)})}></label>
      <label class="m3-field"><span>Name</span><input .value=${e.name} autocomplete="off" @input=${e=>r({name:u(e)})}></label>
      <label class="m3-field"><span>Role</span><select .value=${e.role} @change=${e=>r({role:u(e)})}>
        ${Object.entries(p).map(([t,r])=>n`<option value=${t} ?selected=${e.role===t}>${r}</option>`)}</select></label>
      ${this.pwField(`First password, at least 10 characters`,e.password,e=>r({password:e}),`new-password-add`)}
      ${(this.list?.sites||[]).length>1?m(this.list.sites,e.sites??null,e.role,e=>r({sites:e})):t}
      <p class="m3-note">Send the password to the person yourself, for example in person or by phone. They can change it in the account menu after signing in.</p>
      <div class="m3-actions"><md-text-button type="button" @click=${()=>{this.adding=null}}>Cancel</md-text-button>
        <md-filled-tonal-button type="submit">Add account</md-filled-tonal-button></div>
    </form>`}user(e,r,a){let s=i(),l=r?.id===e.id,d=(t,n)=>this.act(()=>c(`PATCH`,`/api/users/${e.id}`,t),n,`Could not change the account`);return n`<li class="m3-list-item m3-user-row ${e.active?``:`off`}">
      <span class="m3-lead"><span class="m3-initial" aria-hidden="true">${(e.name||e.email)[0].toUpperCase()}</span></span>
      <div class="m3-list-text"><div class="m3-list-headline">${e.name}${l?` (you)`:``}${e.active?``:`, turned off`}</div>
        <div class="m3-list-supporting">${e.email}${e.email===a?`, set on the server`:``} · ${e.last_login?`last signed in ${s.fmtDateTime(e.last_login)}`:`never signed in`}${h(this.list.sites||[],e)?n`<br>Sites: ${h(this.list.sites,e)}`:t}</div>
        ${this.access?.id===e.id?n`<form class="m3-access-form" @submit=${t=>{t.preventDefault();let n=this.access.sites;d(n===null?{all_sites:!0}:{sites:n},`Sites changed for ${e.email}`).then(e=>{e&&(this.access=null)})}}>
          ${m(this.list.sites,this.access.sites,e.role,t=>{this.access={id:e.id,sites:t}})}
          <div class="m3-actions"><md-text-button type="button" @click=${()=>{this.access=null}}>Cancel</md-text-button>
            <md-filled-tonal-button type="submit">Save sites</md-filled-tonal-button></div></form>`:t}
        ${this.reset===e.id?n`<form class="m3-inline-form" @submit=${t=>{t.preventDefault();let n=t.target.querySelector(`input`).value;d({password:n},`New password set for ${e.email}`).then(e=>{e&&(this.reset=null)})}}>
          ${this.pwField(`New password, at least 10 characters`,void 0,void 0,`new-password-${e.id}`,!0)}
          <md-text-button type="button" @click=${()=>{this.reset=null}}>Cancel</md-text-button>
          <md-filled-tonal-button type="submit">Set password</md-filled-tonal-button></form>`:t}
      </div>
      <label class="m3-field bare m3-role-pick"><span class="sr-only">Role of ${e.email}</span>
        <select ?disabled=${l} @change=${t=>d({role:u(t)},`${e.email} is now ${p[u(t)].toLowerCase()}`)}>
          ${Object.entries(p).map(([t,r])=>n`<option value=${t} ?selected=${e.role===t}>${r}</option>`)}</select></label>
      <span class="m3-row-actions m3-row-labelled">
        ${(this.list.sites||[]).length>1&&e.role!==`admin`?n`<md-text-button aria-label=${`Choose the sites ${e.email} can open`}
          @click=${()=>{this.access={id:e.id,sites:e.sites??null}}}><span slot="icon">${o(`web`)}</span>Sites</md-text-button>`:t}
        <md-text-button aria-label=${`Set a new password for ${e.email}`} @click=${()=>{this.reset=e.id}}><span slot="icon">${o(`key`)}</span>New password</md-text-button>
        ${l?t:n`<md-text-button aria-label=${e.active?`Turn off ${e.email}`:`Turn on ${e.email}`}
          @click=${()=>d({active:!e.active},e.active?`${e.email} can't sign in any more`:`${e.email} can sign in again`)}><span slot="icon">${o(e.active?`ban`:`check`)}</span>${e.active?`Turn off`:`Turn on`}</md-text-button>
        <md-text-button aria-label=${`Remove ${e.email}`} @click=${async()=>{await window.uxaUI?.confirm({icon:`delete`,title:`Remove ${e.email}?`,text:`The account is deleted and signed out everywhere. What it changed stays.`,confirm:`Remove`})&&this.act(()=>c(`DELETE`,`/api/users/${e.id}`),`${e.email} removed`,`Could not remove the account`)}}><span slot="icon">${o(`delete`)}</span>Remove</md-text-button>`}
      </span>
    </li>`}keepCard(e){let t=e.env_up_to_date;return n`<section class="m3-card m3-banner">${o(t?`info`:`circle-alert`)}
      <p>${t?n`<strong>Accounts are kept in the server variable <code>UXA_USERS</code>.</strong> After you add or change an account, copy them again
            and replace the variable's value, or the change is lost at the next deploy.`:n`<strong>Copy the accounts to the server, or they are lost at the next deploy.</strong> This server has no permanent storage, so
            its database is rebuilt on every deploy. Copy the accounts, then in Railway open the service's <strong>Variables</strong>,
            add <code>UXA_USERS</code> and paste the value. Do it again after each change here. Passwords are copied only as
            scrypt hashes. With a volume attached to the service, nothing needs to be copied.`}</p>
        <md-filled-tonal-button @click=${()=>this.copyEnv()}><span slot="icon">${o(`key`)}</span>Copy accounts</md-filled-tonal-button>
    </section>`}async copyEnv(){try{let{value:e}=await l(`/api/users/env`);await navigator.clipboard.writeText(e),window.uxaUI?.snackbar(`Copied. Paste it as the value of UXA_USERS in Railway.`)}catch(e){d(`Could not copy the accounts`,e)}}render(){let i=r(`Users`,`Who can sign in, and what each role may do.`);if(this.error)return n`${i}<section class="m3-card m3-banner error">${o(`circle-alert`)}<p>${this.error}</p>
      <md-text-button @click=${()=>this.load()}>Try again</md-text-button></section>`;let s=this.list,c=e()?.me();return s?c?.enabled?n`${i}
      ${s.persistent?t:this.keepCard(s)}
      <section class="m3-card">${a(`user-cog`,`Accounts`,this.adding?t:n`<md-filled-tonal-button class="m3-head-action"
          @click=${()=>{this.adding={email:``,name:``,role:`viewer`,password:``,sites:null}}}><span slot="icon">${o(`user-plus`)}</span>Add account</md-filled-tonal-button>`)}
        ${this.adding?this.addForm():t}
        <ul class="m3-list divided">${s.users.map(e=>this.user(e,c.user,s.bootstrap_admin))}</ul>
      </section>
      <section class="m3-card">${a(`shield-check`,`Roles`)}
        <ul class="m3-list dense">${Object.entries(s.roles).map(([e,t])=>n`<li class="m3-list-item">
          <span class="m3-lead">${o(e===`admin`?`user-cog`:e===`editor`?`pencil`:`scan-eye`)}</span>
          <div class="m3-list-text"><div class="m3-list-headline">${p[e]}</div><div class="m3-list-supporting">${t}</div></div></li>`)}</ul>
        <p class="m3-note">Changing a password or turning an account off signs it out in every browser. Sign-ins, changes and downloads are written to the audit log with the account that did them.</p>
      </section>`:n`${i}<section class="m3-card m3-banner">${o(`info`)}<p>Sign-in is off: this app has no accounts yet, so it is open to anyone who
      can reach it. To turn it on, set <code>UXA_ADMIN_EMAIL</code> and <code>UXA_ADMIN_PASSWORD</code> on the server and restart it, or run
      <code>python -m uxa user add</code>. That first account is an admin and can add everyone else here.</p></section>`:n`${i}<p class="m3-supporting">Loading…</p>`}};customElements.define(`uxa-users`,g);export{g as UxaUsers};