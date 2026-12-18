import{F as e,H as t,R as n}from"../shell.js";import"./filled-tonal-button-CHhh_o48.js";import{n as r,t as i}from"./api-CQKtp3If.js";import{a,n as o,o as s,s as c,t as l}from"./ui-CWNZ2aEw.js";import{a as u,n as d,r as f}from"./settings-ui-Dq5yIzxf.js";var p={viewer:`Viewer`,editor:`Editor`,admin:`Admin`};function m(t,r,i,a){if(i===`admin`)return n`<p class="m3-note m3-site-access">Admins always have every site.</p>`;let o=r!==null,s=i===`editor`?[`viewer`,`editor`]:[`viewer`],c=(e,t)=>{let n={...r||{}};t?n[e]=i:delete n[e],a(n)};return n`<fieldset class="m3-site-access"><legend>Sites</legend>
    <label class="m3-pick"><input type="radio" .checked=${!o} @change=${()=>a(null)}> Every site, as ${p[i].toLowerCase()}</label>
    <label class="m3-pick"><input type="radio" .checked=${o} @change=${()=>a(r||{})}> Only these sites</label>
    ${o?n`<ul class="m3-site-picks">${t.map(t=>n`<li>
      <label class="m3-pick"><input type="checkbox" .checked=${!!r[t.id]} @change=${e=>c(t.id,e.target.checked)}> ${t.name}</label>
      ${r[t.id]&&s.length>1?n`<label class="m3-field bare"><span class="sr-only">Role on ${t.name}</span>
        <select @change=${e=>a({...r,[t.id]:u(e)})}>${s.map(e=>n`<option value=${e} ?selected=${r[t.id]===e}>${p[e]}</option>`)}</select></label>`:e}
    </li>`)}</ul>`:e}
  </fieldset>`}function h(e,t){if(e.length<2)return``;if(t.role===`admin`||!t.sites)return`every site`;let n=t=>e.find(e=>e.id===t)?.name||t;return Object.entries(t.sites).map(([e,t])=>`${n(e)} (${p[t].toLowerCase()})`).join(`, `)}var g=class extends l{constructor(...e){super(...e),this.list=null,this.error=``,this.adding=null,this.reset=null,this.access=null,this.shown=new Set}static{this.properties={...l.properties,list:{state:!0},error:{state:!0},adding:{state:!0},reset:{state:!0},access:{state:!0}}}connectedCallback(){super.connectedCallback(),this.release=f(this),this.load()}disconnectedCallback(){super.disconnectedCallback(),this.release?.()}get hasChanges(){let e=this.adding,t=this.querySelector(`.m3-inline-form input`)?.value;return!!(e&&(e.email||e.name||e.password))||!!t}async load(){try{this.list=await i(`/api/users`),this.error=``}catch(e){this.error=e instanceof Error?e.message:String(e)}}async act(e,t,n){try{return await e(),await this.load(),window.uxaUI?.snackbar(t),!0}catch(e){return d(n,e),!1}}pwField(t,r,i,a,o=!1){let s=this.shown.has(a);return n`<div class="m3-field ${o?`grow`:``}"><label for=${a}>${t}</label>
      <span class="m3-pw"><input id=${a} type=${s?`text`:`password`} required minlength="10" autocomplete="new-password" spellcheck="false"
        .value=${r??``} @input=${i?e=>i(u(e)):e}>
      <md-text-button type="button" aria-pressed=${s?`true`:`false`} aria-label=${s?`Hide the password`:`Show the password`}
        @click=${()=>{s?this.shown.delete(a):this.shown.add(a),this.requestUpdate()}}>${s?`Hide`:`Show`}</md-text-button></span></div>`}addForm(){let t=this.adding,i=e=>{this.adding={...this.adding,...e}};return n`<form class="m3-user-form" @submit=${e=>{e.preventDefault(),this.act(()=>r(`POST`,`/api/users`,t),`${t.email} can sign in now`,`Could not add the account`).then(e=>{e&&(this.adding=null)})}}>
      <label class="m3-field"><span>E-mail address</span><input type="email" required autocomplete="off" .value=${t.email} @input=${e=>i({email:u(e)})}></label>
      <label class="m3-field"><span>Name</span><input .value=${t.name} autocomplete="off" @input=${e=>i({name:u(e)})}></label>
      <label class="m3-field"><span>Role</span><select .value=${t.role} @change=${e=>i({role:u(e)})}>
        ${Object.entries(p).map(([e,r])=>n`<option value=${e} ?selected=${t.role===e}>${r}</option>`)}</select></label>
      ${this.pwField(`First password, at least 10 characters`,t.password,e=>i({password:e}),`new-password-add`)}
      ${(this.list?.sites||[]).length>1?m(this.list.sites,t.sites??null,t.role,e=>i({sites:e})):e}
      <p class="m3-note">Send the password to the person yourself, for example in person or by phone. They can change it in the account menu after signing in.</p>
      <div class="m3-actions"><md-text-button type="button" @click=${()=>{this.adding=null}}>Cancel</md-text-button>
        <md-filled-tonal-button type="submit">Add account</md-filled-tonal-button></div>
    </form>`}user(t,i,o){let c=a(),l=i?.id===t.id,d=(e,n)=>this.act(()=>r(`PATCH`,`/api/users/${t.id}`,e),n,`Could not change the account`);return n`<li class="m3-list-item m3-user-row ${t.active?``:`off`}">
      <span class="m3-lead"><span class="m3-initial" aria-hidden="true">${(t.name||t.email)[0].toUpperCase()}</span></span>
      <div class="m3-list-text"><div class="m3-list-headline">${t.name}${l?` (you)`:``}${t.active?``:`, turned off`}</div>
        <div class="m3-list-supporting">${t.email}${t.email===o?`, set on the server`:``} · ${t.last_login?`last signed in ${c.fmtDateTime(t.last_login)}`:`never signed in`}${h(this.list.sites||[],t)?n`<br>Sites: ${h(this.list.sites,t)}`:e}</div>
        ${this.access?.id===t.id?n`<form class="m3-access-form" @submit=${e=>{e.preventDefault();let n=this.access.sites;d(n===null?{all_sites:!0}:{sites:n},`Sites changed for ${t.email}`).then(e=>{e&&(this.access=null)})}}>
          ${m(this.list.sites,this.access.sites,t.role,e=>{this.access={id:t.id,sites:e}})}
          <div class="m3-actions"><md-text-button type="button" @click=${()=>{this.access=null}}>Cancel</md-text-button>
            <md-filled-tonal-button type="submit">Save sites</md-filled-tonal-button></div></form>`:e}
        ${this.reset===t.id?n`<form class="m3-inline-form" @submit=${e=>{e.preventDefault();let n=e.target.querySelector(`input`).value;d({password:n},`New password set for ${t.email}`).then(e=>{e&&(this.reset=null)})}}>
          ${this.pwField(`New password, at least 10 characters`,void 0,void 0,`new-password-${t.id}`,!0)}
          <md-text-button type="button" @click=${()=>{this.reset=null}}>Cancel</md-text-button>
          <md-filled-tonal-button type="submit">Set password</md-filled-tonal-button></form>`:e}
      </div>
      <label class="m3-field bare m3-role-pick"><span class="sr-only">Role of ${t.email}</span>
        <select ?disabled=${l} @change=${e=>d({role:u(e)},`${t.email} is now ${p[u(e)].toLowerCase()}`)}>
          ${Object.entries(p).map(([e,r])=>n`<option value=${e} ?selected=${t.role===e}>${r}</option>`)}</select></label>
      <span class="m3-row-actions m3-row-labelled">
        ${(this.list.sites||[]).length>1&&t.role!==`admin`?n`<md-text-button aria-label=${`Choose the sites ${t.email} can open`}
          @click=${()=>{this.access={id:t.id,sites:t.sites??null}}}><span slot="icon">${s(`web`)}</span>Sites</md-text-button>`:e}
        <md-text-button aria-label=${`Set a new password for ${t.email}`} @click=${()=>{this.reset=t.id}}><span slot="icon">${s(`key`)}</span>New password</md-text-button>
        ${l?e:n`<md-text-button aria-label=${t.active?`Turn off ${t.email}`:`Turn on ${t.email}`}
          @click=${()=>d({active:!t.active},t.active?`${t.email} can't sign in any more`:`${t.email} can sign in again`)}><span slot="icon">${s(t.active?`ban`:`check`)}</span>${t.active?`Turn off`:`Turn on`}</md-text-button>
        <md-text-button aria-label=${`Remove ${t.email}`} @click=${async()=>{await window.uxaUI?.confirm({icon:`delete`,title:`Remove ${t.email}?`,text:`The account is deleted and signed out everywhere. What it changed stays.`,confirm:`Remove`})&&this.act(()=>r(`DELETE`,`/api/users/${t.id}`),`${t.email} removed`,`Could not remove the account`)}}><span slot="icon">${s(`delete`)}</span>Remove</md-text-button>`}
      </span>
    </li>`}keepCard(e){let t=e.env_up_to_date;return n`<section class="m3-card m3-banner">${s(t?`info`:`circle-alert`)}
      <p>${t?n`<strong>Accounts are kept in the server variable <code>UXA_USERS</code>.</strong> After you add or change an account, copy them again
            and replace the variable's value, or the change is lost at the next deploy.`:n`<strong>Copy the accounts to the server, or they are lost at the next deploy.</strong> This server has no permanent storage, so
            its database is rebuilt on every deploy. Copy the accounts, then in Railway open the service's <strong>Variables</strong>,
            add <code>UXA_USERS</code> and paste the value. Do it again after each change here. Passwords are copied only as
            scrypt hashes. With a volume attached to the service, nothing needs to be copied.`}</p>
        <md-filled-tonal-button @click=${()=>this.copyEnv()}><span slot="icon">${s(`key`)}</span>Copy accounts</md-filled-tonal-button>
    </section>`}async copyEnv(){try{let{value:e}=await i(`/api/users/env`);await navigator.clipboard.writeText(e),window.uxaUI?.snackbar(`Copied. Paste it as the value of UXA_USERS in Railway.`)}catch(e){d(`Could not copy the accounts`,e)}}render(){let r=c(`Users`,`Who can sign in, and what each role may do.`);if(this.error)return n`${r}<section class="m3-card m3-banner error">${s(`circle-alert`)}<p>${this.error}</p>
      <md-text-button @click=${()=>this.load()}>Try again</md-text-button></section>`;let i=this.list,a=t()?.me();return i?a?.enabled?n`${r}
      ${i.persistent?e:this.keepCard(i)}
      <section class="m3-card">${o(`user-cog`,`Accounts`,this.adding?e:n`<md-filled-tonal-button class="m3-head-action"
          @click=${()=>{this.adding={email:``,name:``,role:`viewer`,password:``,sites:null}}}><span slot="icon">${s(`user-plus`)}</span>Add account</md-filled-tonal-button>`)}
        ${this.adding?this.addForm():e}
        <ul class="m3-list divided">${i.users.map(e=>this.user(e,a.user,i.bootstrap_admin))}</ul>
      </section>
      <section class="m3-card">${o(`shield-check`,`Roles`)}
        <ul class="m3-list dense">${Object.entries(i.roles).map(([e,t])=>n`<li class="m3-list-item">
          <span class="m3-lead">${s(e===`admin`?`user-cog`:e===`editor`?`pencil`:`scan-eye`)}</span>
          <div class="m3-list-text"><div class="m3-list-headline">${p[e]}</div><div class="m3-list-supporting">${t}</div></div></li>`)}</ul>
        <p class="m3-note">Changing a password or turning an account off signs it out in every browser. Sign-ins, changes and downloads are written to the audit log with the account that did them.</p>
      </section>`:n`${r}<section class="m3-card m3-banner">${s(`info`)}<p>Sign-in is off: this app has no accounts yet, so it is open to anyone who
      can reach it. To turn it on, set <code>UXA_ADMIN_EMAIL</code> and <code>UXA_ADMIN_PASSWORD</code> on the server and restart it, or run
      <code>python -m uxa user add</code>. That first account is an admin and can add everyone else here.</p></section>`:n`${r}<p class="m3-supporting">Loading…</p>`}};customElements.define(`uxa-users`,g);export{g as UxaUsers};