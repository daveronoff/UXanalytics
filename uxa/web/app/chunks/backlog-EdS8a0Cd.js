import{V as e,W as t,t as n}from"../shell.js";import"./filled-tonal-button-BeDmaxpK.js";import"./outlined-button-C7Of4RF0.js";import{STATUS as r}from"./pains-Bvv25ZZr.js";import"./outlined-text-field-CYWAHBYu.js";import"./select-chip-Bqfp3Kag.js";import{a as i,c as a,d as o,i as s,n as c,o as l,r as u,s as d,t as f}from"./ui-Dnpnz99r.js";import{a as p,n as m}from"./settings-ui-B61NjIvO.js";var h=`all`,g={S:`Small (days)`,M:`Medium (1–2 weeks)`,L:`Large (more)`};function _(e){return[...e].sort((e,t)=>(t.impact?.lost_conversions||0)-(e.impact?.lost_conversions||0)||t.severity-e.severity)}function v(e,t,n){let r=e.impact?.lost_conversions,i=[e.statement,``,`Who: ${n.num(e.visitors)} visitors (${n.pct(e.share,1)} of all) in ${t.period.label}.`,`Signal: ${e.signal_label}${e.basis===`derived`?` (derived from behaviour)`:``}.`,e.path?`Page: ${e.path}`:``,r?`Estimated cost: about ${r} key conversion${r===1?``:`s`} in this period (those with the pain converted at ${n.pct(e.impact.rate_with)}, those without at ${n.pct(e.impact.rate_without)}; an estimate, not proof).`:e.impact?`Estimated cost: no conversion loss seen.`:``,`Severity: ${e.severity} (share of visitors × signal weight).`,``,`Evidence in UX Analytics: ${location.origin}/backlog`].filter((e,t,n)=>e!==``||n[t-1]!==``&&t>0);return{title:e.statement.length>110?`${e.statement.slice(0,107).trimEnd()}…`:e.statement,body:i.join(`
`)}}function y(e,t,n){if(!e||!e.tool||!e.url)return null;let r=encodeURIComponent;return e.tool===`jira`?`${e.url}/secure/CreateIssueDetails!init.jspa?pid=${r(e.project)}&issuetype=${r(e.issue_type)}&summary=${r(t)}&description=${r(n)}`:e.tool===`azure`?`${e.url}/${r(e.project)}/_workitems/create/${r(e.issue_type)}?[System.Title]=${r(t)}&[System.Description]=${r(n.replace(/\n/g,`<br>`))}`:null}var b=class extends f{constructor(...e){super(...e),this.statuses=null,this.editing=null,this.tracker=null,this.status=h,this.saving=!1}static{this.properties={...f.properties,statuses:{state:!0},editing:{state:!0},tracker:{state:!0},status:{state:!0},saving:{state:!0}}}connectedCallback(){super.connectedCallback(),p(`/api/settings/tracker`).then(e=>{this.tracker=e}).catch(()=>{this.tracker={tool:``}})}entry(e){return(this.statuses||this.data.pain_status||{})[e]||{status:`open`}}async save(){let e=this.editing;this.saving=!0;try{let t=await fetch(`/api/pains/${e.id}/status`,{method:`PUT`,headers:{"Content-Type":`application/json`},body:JSON.stringify({status:e.status,owner:e.owner,effort:e.effort,ticket:e.ticket})}),n=await t.json().catch(()=>({}));if(!t.ok)throw Error(n.detail||`Something went wrong on the server (${t.status}). Try again`);this.statuses=n.pain_status,this.data.pain_status=n.pain_status,this.editing=null,window.uxaUI?.snackbar(`Saved`)}catch(e){m(`Could not save`,e)}finally{this.saving=!1}}async copy(e){let t=v(e,this.data,i());try{await navigator.clipboard.writeText(`${t.title}\n\n${t.body}`),window.uxaUI?.snackbar(`Copied. Paste it into a new issue.`)}catch{window.uxaUI?.alert(`Could not copy`,`Your browser didn't allow copying. Select the text of the pain and copy it by hand.`)}}editor(e){let n=this.editing,i=e=>{this.editing={...n,...e}},a=e=>e.target.value;return t`<form class="m3-backlog-edit" @submit=${e=>{e.preventDefault(),this.save()}}>
      <md-outlined-select label="Status" .value=${n.status} @change=${e=>i({status:a(e)})}>
        ${Object.entries(r).map(([e,r])=>t`<md-select-option value=${e} ?selected=${n.status===e}><div slot="headline">${r.label}</div></md-select-option>`)}
      </md-outlined-select>
      <md-outlined-select label="Effort" .value=${n.effort} @change=${e=>i({effort:a(e)})}>
        <md-select-option value="" ?selected=${!n.effort}><div slot="headline">Not estimated</div></md-select-option>
        ${Object.entries(g).map(([e,r])=>t`<md-select-option value=${e} ?selected=${n.effort===e}><div slot="headline">${r}</div></md-select-option>`)}
      </md-outlined-select>
      <md-outlined-text-field label="Owner" .value=${n.owner} maxlength="60" @input=${e=>i({owner:a(e)})}></md-outlined-text-field>
      <md-outlined-text-field class="grow" label="Ticket link" type="url" placeholder="https://…" .value=${n.ticket} @input=${e=>i({ticket:a(e)})}></md-outlined-text-field>
      <div class="m3-actions"><md-text-button type="button" @click=${()=>{this.editing=null}}>Cancel</md-text-button>
        <md-filled-tonal-button type="submit" ?disabled=${this.saving}>Save</md-filled-tonal-button></div>
    </form>`}row(a,o){let s=i(),c=this.entry(a.id),u=n()?.can(`editor`),d=a.impact,f=r[c.status]||r.open,p=v(a,this.data,s),m=y(this.tracker,p.title,p.body),h=this.tracker?.tool===`jira`?`Jira`:this.tracker?.tool===`azure`?`Azure DevOps`:``;return t`<li class="m3-list-item m3-backlog-row">
      <span class="m3-backlog-rank" aria-label=${`Rank ${o}`}>${o}</span>
      <div class="m3-list-text">
        <div class="m3-list-headline wrap">${a.statement}</div>
        <div class="m3-list-supporting">${l(s.SIGNAL_ICON[a.signal]||`triangle-alert`,`sm`)} ${s.short(a.signal_label)}, ${s.num(a.visitors)} visitors (${s.pct(a.share,1)}), severity ${a.severity}</div>
        <div class="m3-chips-inline m3-backlog-meta">
          <span class="m3-pain-status ${c.status}">${l(f.icon,`sm`)}${f.label}</span>
          ${c.owner?t`<span class="m3-assist plain">${l(`user`,`sm`)}${c.owner}</span>`:e}
          ${c.effort?t`<span class="m3-assist plain" title=${g[c.effort]}>Effort ${c.effort}</span>`:e}
          ${c.ticket?t`<a class="m3-assist m3-link" href=${c.ticket} target="_blank" rel="noopener">${l(`open-in-new`,`sm`)}Ticket</a>`:e}
        </div>
        ${this.editing?.id===a.id?this.editor(a):t`<div class="m3-actions start">
          ${u?t`<md-text-button @click=${()=>{this.editing={id:a.id,status:c.status,owner:c.owner||``,effort:c.effort||``,ticket:c.ticket||``}}}>
            <span slot="icon">${l(`pencil`)}</span>Edit</md-text-button>`:e}
          ${m&&!c.ticket?t`<md-text-button href=${m} target="_blank" rel="noopener"><span slot="icon">${l(`bug`)}</span>Create ${h} issue</md-text-button>`:e}
          <md-text-button @click=${()=>this.copy(a)}><span slot="icon">${l(`content-copy`)}</span>Copy as issue text</md-text-button>
        </div>`}
      </div>
      <span class="m3-metric m3-backlog-impact">${d&&d.lost_conversions>0?t`<strong>≈ ${s.num(d.lost_conversions)}</strong><span class="m3-hint">conversions lost</span>`:t`<span class="m3-hint">${d?`No conversion loss seen`:`Too few visitors to estimate`}</span>`}</span>
    </li>`}render(){let f=this.data;if(!f)return e;let p=i(),m=_(f.pains),g=m.filter(e=>this.status===`all`||this.entry(e.id).status===this.status),v={};m.forEach(e=>{let t=this.entry(e.id).status;v[t]=(v[t]||0)+1});let y=m.filter(e=>[`open`,`in_progress`].includes(this.entry(e.id).status)).reduce((e,t)=>e+(t.impact?.lost_conversions||0),0),b=n()?.can(`admin`);return t`
      ${d(`Backlog`,`${a(f,!1)}. Every pain, ranked by the key conversions it likely costs, then by severity. Give each an owner and an effort, and open it as an issue in your tracker.`,u(this,`pains`),s(this,`backlog`,t`<uxa-select-chip label="Status" icon="task-alt" .value=${this.status}
          .options=${Object.entries(r).map(([e,t])=>({value:e,label:t.label,count:v[e]||0,icon:t.icon}))}
          @change=${e=>{this.status=h=e.detail}}></uxa-select-chip>`))}
      ${o([{icon:`circle`,label:`Open`,value:v.open||0},{icon:`construction`,label:`In progress`,value:v.in_progress||0},{icon:`build`,label:`Fixed, to verify`,value:v.fixed||0},{icon:`target`,label:`Conversions at stake`,value:`≈ ${p.num(y)}`,hint:`Open and in progress`}])}
      ${this.tracker&&!this.tracker.tool?t`<section class="m3-card m3-banner">${l(`info`)}<p>
        ${b?`Connect Jira or Azure DevOps to open each pain as a pre-filled issue.`:`An admin can connect Jira or Azure DevOps so each pain opens as a pre-filled issue.`}
        Until then, “Copy as issue text” gives you the evidence to paste.</p>
        ${b?t`<md-text-button @click=${()=>this.go(`tracker`)}>Set up the issue tracker</md-text-button>`:e}</section>`:e}
      <section class="m3-card">${c(`list-checks`,`Ranked by impact`,t`<span class="m3-hint">${g.length} of ${m.length}</span>`)}
        ${g.length?t`<ol class="m3-list divided m3-backlog">${g.map(e=>this.row(e,m.indexOf(e)+1))}</ol>`:t`<p class="m3-supporting">No pain has this status.</p>`}
        <p class="m3-note">Conversions lost: of the visitors who were there, those with the pain reached a key conversion less often than those without;
          the difference times the visitors affected. An estimate for this period, not proof that a fix wins them back.</p>
      </section>`}};customElements.define(`uxa-backlog`,b);export{b as UxaBacklog,v as issueText,_ as rankPains,y as trackerUrl};