import{C as e,S as t,_ as n,g as r,h as i,lt as a,ot as o,pt as s,w as c,y as l}from"../shell.js";import"./filled-tonal-button-DtF-La0l.js";import{n as u,o as d,r as f}from"./settings-ui-DhwqQWHI.js";var p={viewer:`Viewer`,editor:`Editor`,admin:`Admin`};function m(e,t,n,r){if(n===`admin`)return a`<p class="m3-note m3-site-access">Admins always have every site.</p>`;let i=t!==null,s=n===`editor`?[`viewer`,`editor`]:[`viewer`],c=(e,i)=>{let a={...t||{}};i?a[e]=n:delete a[e],r(a)};return a`<fieldset class="m3-site-access"><legend>Sites</legend>
    <label class="m3-pick"><input type="radio" .checked=${!i} @change=${()=>r(null)}> Every site, as ${p[n].toLowerCase()}</label>
    <label class="m3-pick"><input type="radio" .checked=${i} @change=${()=>r(t||{})}> Only these sites</label>
    ${i?a`<ul class="m3-site-picks">${e.map(e=>a`<li>
      <label class="m3-pick"><input type="checkbox" .checked=${!!t[e.id]} @change=${t=>c(e.id,t.target.checked)}> ${e.name}</label>
      ${t[e.id]&&s.length>1?a`<label class="m3-field bare"><span class="sr-only">Role on ${e.name}</span>
        <select @change=${n=>r({...t,[e.id]:d(n)})}>${s.map(n=>a`<option value=${n} ?selected=${t[e.id]===n}>${p[n]}</option>`)}</select></label>`:o}
    </li>`)}</ul>`:o}
  </fieldset>`}function h(e,t){if(e.length<2)return``;if(t.role===`admin`||!t.sites)return`every site`;let n=t=>e.find(e=>e.id===t)?.name||t;return Object.entries(t.sites).map(([e,t])=>`${n(e)} (${p[t].toLowerCase()})`).join(`, `)}var g=class extends n{constructor(...e){super(...e),this.list=null,this.error=``,this.adding=null,this.reset=null,this.access=null,this.shown=new Set}static{this.properties={...n.properties,list:{state:!0},error:{state:!0},adding:{state:!0},reset:{state:!0},access:{state:!0}}}connectedCallback(){super.connectedCallback(),this.release=f(this),this.load()}disconnectedCallback(){super.disconnectedCallback(),this.release?.()}get hasChanges(){let e=this.adding,t=this.querySelector(`.m3-inline-form input`)?.value;return!!(e&&(e.email||e.name||e.password))||!!t}async load(){try{this.list=await i(`/api/users`),this.error=``}catch(e){this.error=e instanceof Error?e.message:String(e)}}async act(e,t,n){try{return await e(),await this.load(),window.uxaUI?.snackbar(t),!0}catch(e){return u(n,e),!1}}pwField(e,t,n,r,i=!1){let s=this.shown.has(r);return a`<div class="m3-field ${i?`grow`:``}"><label for=${r}>${e}</label>
      <span class="m3-pw"><input id=${r} type=${s?`text`:`password`} required minlength="10" autocomplete="new-password" spellcheck="false"
        .value=${t??``} @input=${n?e=>n(d(e)):o}>
      <md-text-button type="button" aria-pressed=${s?`true`:`false`} aria-label=${s?`Hide the password`:`Show the password`}
        @click=${()=>{s?this.shown.delete(r):this.shown.add(r),this.requestUpdate()}}>${s?`Hide`:`Show`}</md-text-button></span></div>`}addForm(){let e=this.adding,t=e=>{this.adding={...this.adding,...e}};return a`<form class="m3-user-form" @submit=${t=>{t.preventDefault(),this.act(()=>r(`POST`,`/api/users`,e),`${e.email} can sign in now`,`Could not add the account`).then(e=>{e&&(this.adding=null)})}}>
      <label class="m3-field"><span>E-mail address</span><input type="email" required autocomplete="off" .value=${e.email} @input=${e=>t({email:d(e)})}></label>
      <label class="m3-field"><span>Name</span><input .value=${e.name} autocomplete="off" @input=${e=>t({name:d(e)})}></label>
      <label class="m3-field"><span>Role</span><select .value=${e.role} @change=${e=>t({role:d(e)})}>
        ${Object.entries(p).map(([t,n])=>a`<option value=${t} ?selected=${e.role===t}>${n}</option>`)}</select></label>
      ${this.pwField(`First password, at least 10 characters`,e.password,e=>t({password:e}),`new-password-add`)}
      ${(this.list?.sites||[]).length>1?m(this.list.sites,e.sites??null,e.role,e=>t({sites:e})):o}
      <p class="m3-note">Send the password to the person yourself, for example in person or by phone. They can change it in the account menu after signing in.</p>
      <div class="m3-actions"><md-text-button type="button" @click=${()=>{this.adding=null}}>Cancel</md-text-button>
        <md-filled-tonal-button type="submit">Add account</md-filled-tonal-button></div>
    </form>`}user(n,i,s){let c=t(),l=i?.id===n.id,u=(e,t)=>this.act(()=>r(`PATCH`,`/api/users/${n.id}`,e),t,`Could not change the account`);return a`<li class="m3-list-item m3-user-row ${n.active?``:`off`}">
      <span class="m3-lead"><span class="m3-initial" aria-hidden="true">${(n.name||n.email)[0].toUpperCase()}</span></span>
      <div class="m3-list-text"><div class="m3-list-headline">${n.name}${l?` (you)`:``}${n.active?``:`, turned off`}</div>
        <div class="m3-list-supporting">${n.email}${n.email===s?`, set on the server`:``} · ${n.last_login?`last signed in ${c.fmtDateTime(n.last_login)}`:`never signed in`}${h(this.list.sites||[],n)?a`<br>Sites: ${h(this.list.sites,n)}`:o}</div>
        ${this.access?.id===n.id?a`<form class="m3-access-form" @submit=${e=>{e.preventDefault();let t=this.access.sites;u(t===null?{all_sites:!0}:{sites:t},`Sites changed for ${n.email}`).then(e=>{e&&(this.access=null)})}}>
          ${m(this.list.sites,this.access.sites,n.role,e=>{this.access={id:n.id,sites:e}})}
          <div class="m3-actions"><md-text-button type="button" @click=${()=>{this.access=null}}>Cancel</md-text-button>
            <md-filled-tonal-button type="submit">Save sites</md-filled-tonal-button></div></form>`:o}
        ${this.reset===n.id?a`<form class="m3-inline-form" @submit=${e=>{e.preventDefault();let t=e.target.querySelector(`input`).value;u({password:t},`New password set for ${n.email}`).then(e=>{e&&(this.reset=null)})}}>
          ${this.pwField(`New password, at least 10 characters`,void 0,void 0,`new-password-${n.id}`,!0)}
          <md-text-button type="button" @click=${()=>{this.reset=null}}>Cancel</md-text-button>
          <md-filled-tonal-button type="submit">Set password</md-filled-tonal-button></form>`:o}
      </div>
      <label class="m3-field bare m3-role-pick"><span class="sr-only">Role of ${n.email}</span>
        <select ?disabled=${l} @change=${e=>u({role:d(e)},`${n.email} is now ${p[d(e)].toLowerCase()}`)}>
          ${Object.entries(p).map(([e,t])=>a`<option value=${e} ?selected=${n.role===e}>${t}</option>`)}</select></label>
      <span class="m3-row-actions m3-row-labelled">
        ${(this.list.sites||[]).length>1&&n.role!==`admin`?a`<md-text-button aria-label=${`Choose the sites ${n.email} can open`}
          @click=${()=>{this.access={id:n.id,sites:n.sites??null}}}><span slot="icon">${e(`web`)}</span>Sites</md-text-button>`:o}
        <md-text-button aria-label=${`Set a new password for ${n.email}`} @click=${()=>{this.reset=n.id}}><span slot="icon">${e(`key`)}</span>New password</md-text-button>
        ${l?o:a`<md-text-button aria-label=${n.active?`Turn off ${n.email}`:`Turn on ${n.email}`}
          @click=${()=>u({active:!n.active},n.active?`${n.email} can't sign in any more`:`${n.email} can sign in again`)}><span slot="icon">${e(n.active?`ban`:`check`)}</span>${n.active?`Turn off`:`Turn on`}</md-text-button>
        <md-text-button aria-label=${`Remove ${n.email}`} @click=${async()=>{await window.uxaUI?.confirm({icon:`delete`,title:`Remove ${n.email}?`,text:`The account is deleted and signed out everywhere. What it changed stays.`,confirm:`Remove`})&&this.act(()=>r(`DELETE`,`/api/users/${n.id}`),`${n.email} removed`,`Could not remove the account`)}}><span slot="icon">${e(`delete`)}</span>Remove</md-text-button>`}
      </span>
    </li>`}keepCard(t){let n=t.env_up_to_date;return a`<section class="m3-card m3-banner">${e(n?`info`:`circle-alert`)}
      <p>${n?a`<strong>Accounts are kept in the server variable <code>UXA_USERS</code>.</strong> After you add or change an account, copy them again
            and replace the variable's value, or the change is lost at the next deploy.`:a`<strong>Copy the accounts to the server, or they are lost at the next deploy.</strong> This server has no permanent storage, so
            its database is rebuilt on every deploy. Copy the accounts, then in Railway open the service's <strong>Variables</strong>,
            add <code>UXA_USERS</code> and paste the value. Do it again after each change here. Passwords are copied only as
            scrypt hashes. With a volume attached to the service, nothing needs to be copied.`}</p>
        <md-filled-tonal-button @click=${()=>this.copyEnv()}><span slot="icon">${e(`key`)}</span>Copy accounts</md-filled-tonal-button>
    </section>`}async copyEnv(){try{let{value:e}=await i(`/api/users/env`);await navigator.clipboard.writeText(e),window.uxaUI?.snackbar(`Copied. Paste it as the value of UXA_USERS in Railway.`)}catch(e){u(`Could not copy the accounts`,e)}}render(){let t=c(`Users`,`Who can sign in, and what each role may do.`);if(this.error)return a`${t}<section class="m3-card m3-banner error">${e(`circle-alert`)}<p>${this.error}</p>
      <md-text-button @click=${()=>this.load()}>Try again</md-text-button></section>`;let n=this.list,r=s()?.me();return n?r?.enabled?a`${t}
      ${n.persistent?o:this.keepCard(n)}
      <section class="m3-card">${l(`user-cog`,`Accounts`,this.adding?o:a`<md-filled-tonal-button class="m3-head-action"
          @click=${()=>{this.adding={email:``,name:``,role:`viewer`,password:``,sites:null}}}><span slot="icon">${e(`user-plus`)}</span>Add account</md-filled-tonal-button>`)}
        ${this.adding?this.addForm():o}
        <ul class="m3-list divided">${n.users.map(e=>this.user(e,r.user,n.bootstrap_admin))}</ul>
      </section>
      <section class="m3-card">${l(`shield-check`,`Roles`)}
        <ul class="m3-list dense">${Object.entries(n.roles).map(([t,n])=>a`<li class="m3-list-item">
          <span class="m3-lead">${e(t===`admin`?`user-cog`:t===`editor`?`pencil`:`scan-eye`)}</span>
          <div class="m3-list-text"><div class="m3-list-headline">${p[t]}</div><div class="m3-list-supporting">${n}</div></div></li>`)}</ul>
        <p class="m3-note">Changing a password or turning an account off signs it out in every browser. Sign-ins, changes and downloads are written to the audit log with the account that did them.</p>
      </section>`:a`${t}<section class="m3-card m3-banner">${e(`info`)}<p>Sign-in is off: this app has no accounts yet, so it is open to anyone who
      can reach it. To turn it on, set <code>UXA_ADMIN_EMAIL</code> and <code>UXA_ADMIN_PASSWORD</code> on the server and restart it, or run
      <code>python -m uxa user add</code>. That first account is an admin and can add everyone else here.</p></section>`:a`${t}<p class="m3-supporting">Loading…</p>`}};customElements.define(`uxa-users`,g);export{g as UxaUsers};