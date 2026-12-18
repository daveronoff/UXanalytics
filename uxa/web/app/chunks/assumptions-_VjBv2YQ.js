import{G as e,J as t,Q as n,a as r,i,n as a,o,r as s,s as c,t as l,u}from"../shell.js";import"./filter-chip-DIGIfDta.js";import"./select-chip-CQuxvNeH.js";var d={area:`all`,confidence:`all`},f=[`low`,`medium`,`high`],p=class extends l{constructor(...e){super(...e),this.area=d.area,this.confidence=d.confidence,this.allOpen=!1}static{this.properties={...l.properties,area:{state:!0},confidence:{state:!0},allOpen:{state:!0}}}set(e,t){let n=this[e]===t?`all`:t;this[e]=d[e]=n}render(){let l=this.data;if(!l)return e;let p=r(),m=n(),h=!!m.can(`admin`),g=e=>l.personas.find(t=>t.id===e),_=l.assumptions;l._persona?_=_.filter(e=>e.persona===l._persona.id):l._group&&(_=_.filter(e=>(l._group.personas||[]).includes(e.persona)));let v={low:0,medium:0,high:0};_.forEach(e=>{v[e.confidence]!=null&&(v[e.confidence]+=1)});let y=_.length||1,b=[...new Set(_.map(e=>e.area))];this.area!==`all`&&!b.includes(this.area)&&(this.area=`all`);let x=_.filter(e=>(this.area===`all`||e.area===this.area)&&(this.confidence===`all`||e.confidence===this.confidence)),S={};x.forEach(e=>{(S[e.area]=S[e.area]||[]).push(e)});let C=e=>p.AREA_LABEL[e]||p.cap(e),w=Object.entries(S),T=this.area!==`all`||this.confidence!==`all`;return t`
      ${c(`Assumptions`,`Everything interpreted rather than counted, least certain first`,s(this,`assumptions`),i(this,`assumptions`,t`
        <uxa-select-chip label="Topic" icon="tag" .value=${this.area}
          .options=${b.map(e=>({value:e,label:C(e),count:_.filter(t=>t.area===e).length}))}
          @change=${e=>{this.area=d.area=e.detail}}></uxa-select-chip>
        <md-chip-set class="m3-filters" aria-label="Filter by confidence">
          ${f.map(e=>t`<md-filter-chip label=${`${p.cap(e)} confidence`} ?selected=${this.confidence===e} ?disabled=${!v[e]}
            @click=${()=>this.set(`confidence`,e)}></md-filter-chip>`)}
        </md-chip-set>`))}
      <section class="m3-card">
        ${a(`lightbulb`,`${_.length} assumptions`,t`<span class="m3-hint">${v.low} low, ${v.medium} medium, ${v.high} high confidence</span>
          ${w.length>1?t`<button type="button" class="m3-btn-sec sm" @click=${()=>{this.allOpen=!this.allOpen}}>${this.allOpen?`Collapse groups`:`Expand all ${w.length} groups`}</button>`:e}`)}
        <div class="m3-conf-bar" role="img" aria-label=${`${v.low} low, ${v.medium} medium, ${v.high} high confidence`}>
          ${f.map(n=>v[n]?t`<span class="c-${n}" style="flex-grow:${v[n]/y}"></span>`:e)}</div>
        <p class="m3-note">Each group explains why we believe it, how to verify it with real people, and which connector makes it more certain.</p>
      </section>
      ${w.length?w.map(([n,r],i)=>{let a=[...new Set(r.map(e=>e.validate).filter(Boolean))],s=r.length>1&&a.length===1?a[0]:``,c=r.filter(e=>e.confidence===`low`).length;return t`<details class="m3-card m3-acc" ?open=${i===0||T||this.allOpen}>
          <summary class="m3-acc-head">
            <span class="m3-icon-box">${o(p.AREA_ICON?.[n]||`lightbulb`)}</span>
            <h2>${C(n)}</h2>
            <span class="m3-hint">${r.length} assumption${r.length>1?`s`:``}${c?`, ${c} low confidence`:``}</span>
            <span class="m3-acc-chev" aria-hidden="true">${o(`chevron-down`,`sm`)}</span>
          </summary>
          ${s?t`<div class="m3-check shared">${o(`flask-conical`,`sm`)}<span><strong>How to check this group:</strong> ${s}</span></div>`:e}
          <ul class="m3-list divided">${r.map(n=>{let r=n.persona&&g(n.persona);return t`<li class="m3-list-item m3-assumption">
            <span class="m3-lead conf-${n.confidence}" title=${`${p.cap(n.confidence)} confidence`}>${o(n.confidence===`high`?`circle-check`:n.confidence===`medium`?`circle-dot`:`circle-dashed`)}</span>
            <div class="m3-list-text">
              <div class="m3-list-headline wrap">${n.claim} ${u(p.ev(n,{compact:!0}))}</div>
              ${n.why?t`<div class="m3-list-supporting">${n.why}</div>`:e}
              ${n.validate&&!s?t`<div class="m3-check">${o(`flask-conical`,`sm`)}<span><strong>How to check:</strong> ${n.validate}</span></div>`:e}
              <div class="m3-chips-inline">
                ${r?t`<button class="m3-assist" data-scope=${r.id} style="--gc:${p.gc(r.group)}">${u(m.avatar(r,20))}${r.alias}</button>`:n.subject?t`<span class="m3-assist plain">${o(`tag`,`sm`)}${n.subject}</span>`:e}
                ${(n.improve_with||[]).map(e=>h?t`<a class="m3-assist" href="/admin/connectors" data-tab-link="connectors" title="More certain with this source: open Connectors">${o(`link`,`sm`)}${p.connectorName(e)}</a>`:t`<span class="m3-assist plain" title="More certain with this source">${o(`link`,`sm`)}${p.connectorName(e)}</span>`)}
              </div>
            </div>
            <span class="m3-trailing m3-conf-label conf-${n.confidence}">${p.cap(n.confidence)}</span>
          </li>`})}</ul></details>`}):t`<section class="m3-card m3-empty">${o(`filter-x`)}<p>No assumptions match these filters.</p>
          <md-text-button @click=${()=>{this.area=d.area=`all`,this.confidence=d.confidence=`all`}}>Show all</md-text-button></section>`}`}};customElements.define(`uxa-assumptions`,p);export{p as UxaAssumptions};