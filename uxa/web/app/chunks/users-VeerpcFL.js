import{G as e,J as t,Q as n,a as r,n as i,o as a,s as o,t as s}from"../shell.js";import{n as c,t as l}from"./api-CQKtp3If.js";import"./filled-tonal-button-D8br7PIU.js";import{a as u,n as d,r as f}from"./settings-ui-BOqRB7OF.js";var p={viewer:`Viewer`,editor:`Editor`,admin:`Admin`};function m(n,r,i,a){if(i===`admin`)return t`<p class="m3-note m3-site-access">Admins always have every site.</p>`;let o=r!==null,s=i===`editor`?[`viewer`,`editor`]:[`viewer`],c=(e,t)=>{let n={...r||{}};t?n[e]=i:delete n[e],a(n)};return t`<fieldset class="m3-site-access"><legend>Sites</legend>
    <label class="m3-pick"><input type="radio" .checked=${!o} @change=${()=>a(null)}> Every site, as ${p[i].toLowerCase()}</label>
    <label class="m3-pick"><input type="radio" .checked=${o} @change=${()=>a(r||{})}> Only these sites</label>
    ${o?t`<ul class="m3-site-picks">${n.map(n=>t`<li>
      <label class="m3-pick"><input type="checkbox" .checked=${!!r[n.id]} @change=${e=>c(n.id,e.target.checked)}> ${n.name}</label>
      ${r[n.id]&&s.length>1?t`<label class="m3-field bare"><span class="sr-only">Role on ${n.name}</span>
        <select @change=${e=>a({...r,[n.id]:u(e)})}>${s.map(e=>t`<option value=${e} ?selected=${r[n.id]===e}>${p[e]}</option>`)}</select></label>`:e}
    </li>`)}</ul>`:e}
  </fieldset>`}function h(e,t){if(e.length<2)return``;if(t.role===`admin`||!t.sites)return`every site`;let n=t=>e.find(e=>e.id===t)?.name||t;return Object.entries(t.sites).map(([e,t])=>`${n(e)} (${p[t].toLowerCase()})`).join(`, `)}var g=class extends s{constructor(...e){super(...e),this.list=null,this.error=``,this.adding=null,this.reset=null,this.access=null,this.shown=new Set}static{this.properties={...s.properties,list:{state:!0},error:{state:!0},adding:{state:!0},reset:{state:!0},access:{state:!0}}}connectedCallback(){super.connectedCallback(),this.release=f(this),this.load()}disconnectedCallback(){super.disconnectedCallback(),this.release?.()}get hasChanges(){let e=this.adding,t=this.querySelector(`.m3-inline-form input`)?.value;return!!(e&&(e.email||e.name||e.password))||!!t}async load(){try{this.list=await l(`/api/users`),this.error=``}catch(e){this.error=e instanceof Error?e.message:String(e)}}async act(e,t,n){try{return await e(),await this.load(),window.uxaUI?.snackbar(t),!0}catch(e){return d(n,e),!1}}pwField(n,r,i,a,o=!1){let s=this.shown.has(a);return t`<div class="m3-field ${o?`grow`:``}"><label for=${a}>${n}</label>
      <span class="m3-pw"><input id=${a} type=${s?`text`:`password`} required minlength="10" autocomplete="new-password" spellcheck="false"
        .value=${r??``} @input=${i?e=>i(u(e)):e}>
      <md-text-button type="button" aria-pressed=${s?`true`:`false`} aria-label=${s?`Hide the password`:`Show the password`}
        @click=${()=>{s?this.shown.delete(a):this.shown.add(a),this.requestUpdate()}}>${s?`Hide`:`Show`}</md-text-button></span></div>`}addForm(){let n=this.adding,r=e=>{this.adding={...this.adding,...e}};return t`<form class="m3-user-form" @submit=${e=>{e.preventDefault(),this.act(()=>c(`POST`,`/api/users`,n),`${n.email} can sign in now`,`Could not add the account`).then(e=>{e&&(this.adding=null)})}}>
      <label class="m3-field"><span>E-mail address</span><input type="email" required autocomplete="off" .value=${n.email} @input=${e=>r({email:u(e)})}></label>
      <label class="m3-field"><span>Name</span><input .value=${n.name} autocomplete="off" @input=${e=>r({name:u(e)})}></label>
      <label class="m3-field"><span>Role</span><select .value=${n.role} @change=${e=>r({role:u(e)})}>
        ${Object.entries(p).map(([e,r])=>t`<option value=${e} ?selected=${n.role===e}>${r}</option>`)}</select></label>
      ${this.pwField(`First password, at least 10 characters`,n.password,e=>r({password:e}),`new-password-add`)}
      ${(this.list?.sites||[]).length>1?m(this.list.sites,n.sites??null,n.role,e=>r({sites:e})):e}
      <p class="m3-note">Send the password to the person yourself, for example in person or by phone. They can change it in the account menu after signing in.</p>
      <div class="m3-actions"><md-text-button type="button" @click=${()=>{this.adding=null}}>Cancel</md-text-button>
        <md-filled-tonal-button type="submit">Add account</md-filled-tonal-button></div>
    </form>`}user(n,i,o){let s=r(),l=i?.id===n.id,d=(e,t)=>this.act(()=>c(`PATCH`,`/api/users/${n.id}`,e),t,`Could not change the account`);return t`<li class="m3-list-item m3-user-row ${n.active?``:`off`}">
      <span class="m3-lead"><span class="m3-initial" aria-hidden="true">${(n.name||n.email)[0].toUpperCase()}</span></span>
      <div class="m3-list-text"><div class="m3-list-headline">${n.name}${l?` (you)`:``}${n.active?``:`, turned off`}</div>
        <div class="m3-list-supporting">${n.email}${n.email===o?`, set on the server`:``} · ${n.last_login?`last signed in ${s.fmtDateTime(n.last_login)}`:`never signed in`}${h(this.list.sites||[],n)?t`<br>Sites: ${h(this.list.sites,n)}`:e}</div>
        ${this.access?.id===n.id?t`<form class="m3-access-form" @submit=${e=>{e.preventDefault();let t=this.access.sites;d(t===null?{all_sites:!0}:{sites:t},`Sites changed for ${n.email}`).then(e=>{e&&(this.access=null)})}}>
          ${m(this.list.sites,this.access.sites,n.role,e=>{this.access={id:n.id,sites:e}})}
          <div class="m3-actions"><md-text-button type="button" @click=${()=>{this.access=null}}>Cancel</md-text-button>
            <md-filled-tonal-button type="submit">Save sites</md-filled-tonal-button></div></form>`:e}
        ${this.reset===n.id?t`<form class="m3-inline-form" @submit=${e=>{e.preventDefault();let t=e.target.querySelector(`input`).value;d({password:t},`New password set for ${n.email}`).then(e=>{e&&(this.reset=null)})}}>
          ${this.pwField(`New password, at least 10 characters`,void 0,void 0,`new-password-${n.id}`,!0)}
          <md-text-button type="button" @click=${()=>{this.reset=null}}>Cancel</md-text-button>
          <md-filled-tonal-button type="submit">Set password</md-filled-tonal-button></form>`:e}
      </div>
      <label class="m3-field bare m3-role-pick"><span class="sr-only">Role of ${n.email}</span>
        <select ?disabled=${l} @change=${e=>d({role:u(e)},`${n.email} is now ${p[u(e)].toLowerCase()}`)}>
          ${Object.entries(p).map(([e,r])=>t`<option value=${e} ?selected=${n.role===e}>${r}</option>`)}</select></label>
      <span class="m3-row-actions m3-row-labelled">
        ${(this.list.sites||[]).length>1&&n.role!==`admin`?t`<md-text-button aria-label=${`Choose the sites ${n.email} can open`}
          @click=${()=>{this.access={id:n.id,sites:n.sites??null}}}><span slot="icon">${a(`web`)}</span>Sites</md-text-button>`:e}
        <md-text-button aria-label=${`Set a new password for ${n.email}`} @click=${()=>{this.reset=n.id}}><span slot="icon">${a(`key`)}</span>New password</md-text-button>
        ${l?e:t`<md-text-button aria-label=${n.active?`Turn off ${n.email}`:`Turn on ${n.email}`}
          @click=${()=>d({active:!n.active},n.active?`${n.email} can't sign in any more`:`${n.email} can sign in again`)}><span slot="icon">${a(n.active?`ban`:`check`)}</span>${n.active?`Turn off`:`Turn on`}</md-text-button>
        <md-text-button aria-label=${`Remove ${n.email}`} @click=${async()=>{await window.uxaUI?.confirm({icon:`delete`,title:`Remove ${n.email}?`,text:`The account is deleted and signed out everywhere. What it changed stays.`,confirm:`Remove`})&&this.act(()=>c(`DELETE`,`/api/users/${n.id}`),`${n.email} removed`,`Could not remove the account`)}}><span slot="icon">${a(`delete`)}</span>Remove</md-text-button>`}
      </span>
    </li>`}keepCard(e){let n=e.env_up_to_date;return t`<section class="m3-card m3-banner">${a(n?`info`:`circle-alert`)}
      <p>${n?t`<strong>Accounts are kept in the server variable <code>UXA_USERS</code>.</strong> After you add or change an account, copy them again
            and replace the variable's value, or the change is lost at the next deploy.`:t`<strong>Copy the accounts to the server, or they are lost at the next deploy.</strong> This server has no permanent storage, so
            its database is rebuilt on every deploy. Copy the accounts, then in Railway open the service's <strong>Variables</strong>,
            add <code>UXA_USERS</code> and paste the value. Do it again after each change here. Passwords are copied only as
            scrypt hashes. With a volume attached to the service, nothing needs to be copied.`}</p>
        <md-filled-tonal-button @click=${()=>this.copyEnv()}><span slot="icon">${a(`key`)}</span>Copy accounts</md-filled-tonal-button>
    </section>`}async copyEnv(){try{let{value:e}=await l(`/api/users/env`);await navigator.clipboard.writeText(e),window.uxaUI?.snackbar(`Copied. Paste it as the value of UXA_USERS in Railway.`)}catch(e){d(`Could not copy the accounts`,e)}}render(){let r=o(`Users`,`Who can sign in, and what each role may do.`);if(this.error)return t`${r}<section class="m3-card m3-banner error">${a(`circle-alert`)}<p>${this.error}</p>
      <md-text-button @click=${()=>this.load()}>Try again</md-text-button></section>`;let s=this.list,c=n()?.me();return s?c?.enabled?t`${r}
      ${s.persistent?e:this.keepCard(s)}
      <section class="m3-card">${i(`user-cog`,`Accounts`,this.adding?e:t`<md-filled-tonal-button class="m3-head-action"
          @click=${()=>{this.adding={email:``,name:``,role:`viewer`,password:``,sites:null}}}><span slot="icon">${a(`user-plus`)}</span>Add account</md-filled-tonal-button>`)}
        ${this.adding?this.addForm():e}
        <ul class="m3-list divided">${s.users.map(e=>this.user(e,c.user,s.bootstrap_admin))}</ul>
      </section>
      <section class="m3-card">${i(`shield-check`,`Roles`)}
        <ul class="m3-list dense">${Object.entries(s.roles).map(([e,n])=>t`<li class="m3-list-item">
          <span class="m3-lead">${a(e===`admin`?`user-cog`:e===`editor`?`pencil`:`scan-eye`)}</span>
          <div class="m3-list-text"><div class="m3-list-headline">${p[e]}</div><div class="m3-list-supporting">${n}</div></div></li>`)}</ul>
        <p class="m3-note">Changing a password or turning an account off signs it out in every browser. Sign-ins, changes and downloads are written to the audit log with the account that did them.</p>
      </section>`:t`${r}<section class="m3-card m3-banner">${a(`info`)}<p>Sign-in is off: this app has no accounts yet, so it is open to anyone who
      can reach it. To turn it on, set <code>UXA_ADMIN_EMAIL</code> and <code>UXA_ADMIN_PASSWORD</code> on the server and restart it, or run
      <code>python -m uxa user add</code>. That first account is an admin and can add everyone else here.</p></section>`:t`${r}<p class="m3-supporting">Loading…</p>`}};customElements.define(`uxa-users`,g);export{g as UxaUsers};