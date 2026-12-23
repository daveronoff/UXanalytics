import{D as e,E as t,S as n,T as r,b as i,ft as a,gt as o,lt as s,v as c,y as l}from"../shell.js";import"./filled-tonal-button-DoUMUOSE.js";import{a as u,n as d,r as f}from"./settings-ui-_2CIABsj.js";var p={viewer:`Viewer`,editor:`Editor`,admin:`Admin`};function m(e,t,n,r){if(n===`admin`)return a`<p class="m3-note m3-site-access">Admins always have every site.</p>`;let i=t!==null,o=n===`editor`?[`viewer`,`editor`]:[`viewer`],c=(e,i)=>{let a={...t||{}};i?a[e]=n:delete a[e],r(a)};return a`<fieldset class="m3-site-access"><legend>Sites</legend>
    <label class="m3-pick"><input type="radio" .checked=${!i} @change=${()=>r(null)}> Every site, as ${p[n].toLowerCase()}</label>
    <label class="m3-pick"><input type="radio" .checked=${i} @change=${()=>r(t||{})}> Only these sites</label>
    ${i?a`<ul class="m3-site-picks">${e.map(e=>a`<li>
      <label class="m3-pick"><input type="checkbox" .checked=${!!t[e.id]} @change=${t=>c(e.id,t.target.checked)}> ${e.name}</label>
      ${t[e.id]&&o.length>1?a`<label class="m3-field bare"><span class="sr-only">Role on ${e.name}</span>
        <select @change=${n=>r({...t,[e.id]:u(n)})}>${o.map(n=>a`<option value=${n} ?selected=${t[e.id]===n}>${p[n]}</option>`)}</select></label>`:s}
    </li>`)}</ul>`:s}
  </fieldset>`}function h(e,t){if(e.length<2)return``;if(t.role===`admin`||!t.sites)return`every site`;let n=t=>e.find(e=>e.id===t)?.name||t;return Object.entries(t.sites).map(([e,t])=>`${n(e)} (${p[t].toLowerCase()})`).join(`, `)}var g=class extends i{constructor(...e){super(...e),this.list=null,this.error=``,this.adding=null,this.reset=null,this.access=null,this.shown=new Set}static{this.properties={...i.properties,list:{state:!0},error:{state:!0},adding:{state:!0},reset:{state:!0},access:{state:!0}}}connectedCallback(){super.connectedCallback(),this.release=f(this),this.load()}disconnectedCallback(){super.disconnectedCallback(),this.release?.()}get hasChanges(){let e=this.adding,t=this.querySelector(`.m3-inline-form input`)?.value;return!!(e&&(e.email||e.name||e.password))||!!t}async load(){try{this.list=await c(`/api/users`),this.error=``}catch(e){this.error=e instanceof Error?e.message:String(e)}}async act(e,t,n){try{return await e(),await this.load(),window.uxaUI?.snackbar(t),!0}catch(e){return d(n,e),!1}}pwField(e,t,n,r,i=!1){let o=this.shown.has(r);return a`<div class="m3-field ${i?`grow`:``}"><label for=${r}>${e}</label>
      <span class="m3-pw"><input id=${r} type=${o?`text`:`password`} required minlength="10" autocomplete="new-password" spellcheck="false"
        .value=${t??``} @input=${n?e=>n(u(e)):s}>
      <md-text-button type="button" aria-pressed=${o?`true`:`false`} aria-label=${o?`Hide the password`:`Show the password`}
        @click=${()=>{o?this.shown.delete(r):this.shown.add(r),this.requestUpdate()}}>${o?`Hide`:`Show`}</md-text-button></span></div>`}addForm(){let e=this.adding,t=e=>{this.adding={...this.adding,...e}};return a`<form class="m3-user-form" @submit=${t=>{t.preventDefault(),this.act(()=>l(`POST`,`/api/users`,e),`${e.email} can sign in now`,`Could not add the account`).then(e=>{e&&(this.adding=null)})}}>
      <label class="m3-field"><span>E-mail address</span><input type="email" required autocomplete="off" .value=${e.email} @input=${e=>t({email:u(e)})}></label>
      <label class="m3-field"><span>Name</span><input .value=${e.name} autocomplete="off" @input=${e=>t({name:u(e)})}></label>
      <label class="m3-field"><span>Role</span><select .value=${e.role} @change=${e=>t({role:u(e)})}>
        ${Object.entries(p).map(([t,n])=>a`<option value=${t} ?selected=${e.role===t}>${n}</option>`)}</select></label>
      ${this.pwField(`First password, at least 10 characters`,e.password,e=>t({password:e}),`new-password-add`)}
      ${(this.list?.sites||[]).length>1?m(this.list.sites,e.sites??null,e.role,e=>t({sites:e})):s}
      <p class="m3-note">Send the password to the person yourself, for example in person or by phone. They can change it in the account menu after signing in.</p>
      <div class="m3-actions"><md-text-button type="button" @click=${()=>{this.adding=null}}>Cancel</md-text-button>
        <md-filled-tonal-button type="submit">Add account</md-filled-tonal-button></div>
    </form>`}user(e,n,i){let o=r(),c=n?.id===e.id,d=(t,n)=>this.act(()=>l(`PATCH`,`/api/users/${e.id}`,t),n,`Could not change the account`);return a`<li class="m3-list-item m3-user-row ${e.active?``:`off`}">
      <span class="m3-lead"><span class="m3-initial" aria-hidden="true">${(e.name||e.email)[0].toUpperCase()}</span></span>
      <div class="m3-list-text"><div class="m3-list-headline">${e.name}${c?` (you)`:``}${e.active?``:`, turned off`}</div>
        <div class="m3-list-supporting">${e.email}${e.email===i?`, set on the server`:``} · ${e.last_login?`last signed in ${o.fmtDateTime(e.last_login)}`:`never signed in`}${h(this.list.sites||[],e)?a`<br>Sites: ${h(this.list.sites,e)}`:s}</div>
        ${this.access?.id===e.id?a`<form class="m3-access-form" @submit=${t=>{t.preventDefault();let n=this.access.sites;d(n===null?{all_sites:!0}:{sites:n},`Sites changed for ${e.email}`).then(e=>{e&&(this.access=null)})}}>
          ${m(this.list.sites,this.access.sites,e.role,t=>{this.access={id:e.id,sites:t}})}
          <div class="m3-actions"><md-text-button type="button" @click=${()=>{this.access=null}}>Cancel</md-text-button>
            <md-filled-tonal-button type="submit">Save sites</md-filled-tonal-button></div></form>`:s}
        ${this.reset===e.id?a`<form class="m3-inline-form" @submit=${t=>{t.preventDefault();let n=t.target.querySelector(`input`).value;d({password:n},`New password set for ${e.email}`).then(e=>{e&&(this.reset=null)})}}>
          ${this.pwField(`New password, at least 10 characters`,void 0,void 0,`new-password-${e.id}`,!0)}
          <md-text-button type="button" @click=${()=>{this.reset=null}}>Cancel</md-text-button>
          <md-filled-tonal-button type="submit">Set password</md-filled-tonal-button></form>`:s}
      </div>
      <label class="m3-field bare m3-role-pick"><span class="sr-only">Role of ${e.email}</span>
        <select ?disabled=${c} @change=${t=>d({role:u(t)},`${e.email} is now ${p[u(t)].toLowerCase()}`)}>
          ${Object.entries(p).map(([t,n])=>a`<option value=${t} ?selected=${e.role===t}>${n}</option>`)}</select></label>
      <span class="m3-row-actions m3-row-labelled">
        ${(this.list.sites||[]).length>1&&e.role!==`admin`?a`<md-text-button aria-label=${`Choose the sites ${e.email} can open`}
          @click=${()=>{this.access={id:e.id,sites:e.sites??null}}}><span slot="icon">${t(`web`)}</span>Sites</md-text-button>`:s}
        <md-text-button aria-label=${`Set a new password for ${e.email}`} @click=${()=>{this.reset=e.id}}><span slot="icon">${t(`key`)}</span>New password</md-text-button>
        ${c?s:a`<md-text-button aria-label=${e.active?`Turn off ${e.email}`:`Turn on ${e.email}`}
          @click=${()=>d({active:!e.active},e.active?`${e.email} can't sign in any more`:`${e.email} can sign in again`)}><span slot="icon">${t(e.active?`ban`:`check`)}</span>${e.active?`Turn off`:`Turn on`}</md-text-button>
        <md-text-button aria-label=${`Remove ${e.email}`} @click=${async()=>{await window.uxaUI?.confirm({icon:`delete`,title:`Remove ${e.email}?`,text:`The account is deleted and signed out everywhere. What it changed stays.`,confirm:`Remove`})&&this.act(()=>l(`DELETE`,`/api/users/${e.id}`),`${e.email} removed`,`Could not remove the account`)}}><span slot="icon">${t(`delete`)}</span>Remove</md-text-button>`}
      </span>
    </li>`}keepCard(e){let n=e.env_up_to_date;return a`<section class="m3-card m3-banner">${t(n?`info`:`circle-alert`)}
      <p>${n?a`<strong>Accounts are kept in the server variable <code>UXA_USERS</code>.</strong> After you add or change an account, copy them again
            and replace the variable's value, or the change is lost at the next deploy.`:a`<strong>Copy the accounts to the server, or they are lost at the next deploy.</strong> This server has no permanent storage, so
            its database is rebuilt on every deploy. Copy the accounts, then in Railway open the service's <strong>Variables</strong>,
            add <code>UXA_USERS</code> and paste the value. Do it again after each change here. Passwords are copied only as
            scrypt hashes. With a volume attached to the service, nothing needs to be copied.`}</p>
        <md-filled-tonal-button @click=${()=>this.copyEnv()}><span slot="icon">${t(`key`)}</span>Copy accounts</md-filled-tonal-button>
    </section>`}async copyEnv(){try{let{value:e}=await c(`/api/users/env`);await navigator.clipboard.writeText(e),window.uxaUI?.snackbar(`Copied. Paste it as the value of UXA_USERS in Railway.`)}catch(e){d(`Could not copy the accounts`,e)}}render(){let r=e(`Users`,`Who can sign in, and what each role may do.`);if(this.error)return a`${r}<section class="m3-card m3-banner error">${t(`circle-alert`)}<p>${this.error}</p>
      <md-text-button @click=${()=>this.load()}>Try again</md-text-button></section>`;let i=this.list,c=o()?.me();return i?c?.enabled?a`${r}
      ${i.persistent?s:this.keepCard(i)}
      <section class="m3-card">${n(`user-cog`,`Accounts`,this.adding?s:a`<md-filled-tonal-button class="m3-head-action"
          @click=${()=>{this.adding={email:``,name:``,role:`viewer`,password:``,sites:null}}}><span slot="icon">${t(`user-plus`)}</span>Add account</md-filled-tonal-button>`)}
        ${this.adding?this.addForm():s}
        <ul class="m3-list divided">${i.users.map(e=>this.user(e,c.user,i.bootstrap_admin))}</ul>
      </section>
      <section class="m3-card">${n(`shield-check`,`Roles`)}
        <ul class="m3-list dense">${Object.entries(i.roles).map(([e,n])=>a`<li class="m3-list-item">
          <span class="m3-lead">${t(e===`admin`?`user-cog`:e===`editor`?`pencil`:`scan-eye`)}</span>
          <div class="m3-list-text"><div class="m3-list-headline">${p[e]}</div><div class="m3-list-supporting">${n}</div></div></li>`)}</ul>
        <p class="m3-note">Changing a password or turning an account off signs it out in every browser. Sign-ins, changes and downloads are written to the audit log with the account that did them.</p>
      </section>`:a`${r}<section class="m3-card m3-banner">${t(`info`)}<p>Sign-in is off: this app has no accounts yet, so it is open to anyone who
      can reach it. To turn it on, set <code>UXA_ADMIN_EMAIL</code> and <code>UXA_ADMIN_PASSWORD</code> on the server and restart it, or run
      <code>python -m uxa user add</code>. That first account is an admin and can add everyone else here.</p></section>`:a`${r}<p class="m3-supporting">Loading…</p>`}};customElements.define(`uxa-users`,g);export{g as UxaUsers};