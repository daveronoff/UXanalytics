import{L as e,P as t,t as n}from"../shell.js";import"./filter-chip-7QSFwYcF.js";import"./select-chip-BtJG4g9X.js";import{a as r,i,n as a,o,s,t as c,u as l}from"./ui-0iSlzbbM.js";var u={area:`all`,confidence:`all`},d=[`low`,`medium`,`high`],f=class extends c{constructor(...e){super(...e),this.area=u.area,this.confidence=u.confidence,this.allOpen=!1}static{this.properties={...c.properties,area:{state:!0},confidence:{state:!0},allOpen:{state:!0}}}set(e,t){let n=this[e]===t?`all`:t;this[e]=u[e]=n}render(){let c=this.data;if(!c)return t;let f=r(),p=n(),m=e=>c.personas.find(t=>t.id===e),h=c.assumptions;c._persona?h=h.filter(e=>e.persona===c._persona.id):c._group&&(h=h.filter(e=>(c._group.personas||[]).includes(e.persona)));let g={low:0,medium:0,high:0};h.forEach(e=>{g[e.confidence]!=null&&(g[e.confidence]+=1)});let _=h.length||1,v=[...new Set(h.map(e=>e.area))];this.area!==`all`&&!v.includes(this.area)&&(this.area=`all`);let y=h.filter(e=>(this.area===`all`||e.area===this.area)&&(this.confidence===`all`||e.confidence===this.confidence)),b={};y.forEach(e=>{(b[e.area]=b[e.area]||[]).push(e)});let x=e=>f.AREA_LABEL[e]||f.cap(e),S=Object.entries(b),C=this.area!==`all`||this.confidence!==`all`;return e`
      ${s(`Assumptions`,`Everything interpreted rather than counted, least certain first`,void 0,i(this,`assumptions`,e`
        <uxa-select-chip label="Topic" icon="tag" .value=${this.area}
          .options=${v.map(e=>({value:e,label:x(e),count:h.filter(t=>t.area===e).length}))}
          @change=${e=>{this.area=u.area=e.detail}}></uxa-select-chip>
        <md-chip-set class="m3-filters" aria-label="Filter by confidence">
          ${d.map(t=>e`<md-filter-chip label=${`${f.cap(t)} confidence`} ?selected=${this.confidence===t} ?disabled=${!g[t]}
            @click=${()=>this.set(`confidence`,t)}></md-filter-chip>`)}
        </md-chip-set>`))}
      <section class="m3-card">
        ${a(`lightbulb`,`${h.length} assumptions`,e`<span class="m3-hint">${g.low} low, ${g.medium} medium, ${g.high} high confidence</span>
          ${S.length>1?e`<button type="button" class="m3-btn-sec sm" @click=${()=>{this.allOpen=!this.allOpen}}>${this.allOpen?`Collapse groups`:`Expand all ${S.length} groups`}</button>`:t}`)}
        <div class="m3-conf-bar" role="img" aria-label=${`${g.low} low, ${g.medium} medium, ${g.high} high confidence`}>
          ${d.map(n=>g[n]?e`<span class="c-${n}" style="flex-grow:${g[n]/_}"></span>`:t)}</div>
        <p class="m3-note">Each group explains why we believe it, how to verify it with real people, and which connector makes it more certain.</p>
      </section>
      ${S.length?S.map(([n,r],i)=>{let a=[...new Set(r.map(e=>e.validate).filter(Boolean))],s=r.length>1&&a.length===1?a[0]:``,c=r.filter(e=>e.confidence===`low`).length;return e`<details class="m3-card m3-acc" ?open=${i===0||C||this.allOpen}>
          <summary class="m3-acc-head">
            <span class="m3-icon-box">${o(f.AREA_ICON?.[n]||`lightbulb`)}</span>
            <h2>${x(n)}</h2>
            <span class="m3-hint">${r.length} assumption${r.length>1?`s`:``}${c?`, ${c} low confidence`:``}</span>
            <span class="m3-acc-chev" aria-hidden="true">${o(`chevron-down`,`sm`)}</span>
          </summary>
          ${s?e`<div class="m3-check shared">${o(`flask-conical`,`sm`)}<span><strong>How to check this group:</strong> ${s}</span></div>`:t}
          <ul class="m3-list divided">${r.map(n=>{let r=n.persona&&m(n.persona);return e`<li class="m3-list-item m3-assumption">
            <span class="m3-lead conf-${n.confidence}" title=${`${f.cap(n.confidence)} confidence`}>${o(n.confidence===`high`?`circle-check`:n.confidence===`medium`?`circle-dot`:`circle-dashed`)}</span>
            <div class="m3-list-text">
              <div class="m3-list-headline wrap">${n.claim} ${l(f.ev(n,{compact:!0}))}</div>
              ${n.why?e`<div class="m3-list-supporting">${n.why}</div>`:t}
              ${n.validate&&!s?e`<div class="m3-check">${o(`flask-conical`,`sm`)}<span><strong>How to check:</strong> ${n.validate}</span></div>`:t}
              <div class="m3-chips-inline">
                ${r?e`<button class="m3-assist" data-scope=${r.id} style="--gc:${f.gc(r.group)}">${l(p.avatar(r,20))}${r.alias}</button>`:n.subject?e`<span class="m3-assist plain">${o(`tag`,`sm`)}${n.subject}</span>`:t}
                ${(n.improve_with||[]).map(t=>e`<button class="m3-assist" data-tab-link="connectors">${o(`link`,`sm`)}${f.connectorName(t)}</button>`)}
              </div>
            </div>
            <span class="m3-trailing m3-conf-label conf-${n.confidence}">${f.cap(n.confidence)}</span>
          </li>`})}</ul></details>`}):e`<section class="m3-card m3-empty">${o(`filter-x`)}<p>No assumptions match these filters.</p>
          <md-text-button @click=${()=>{this.area=u.area=`all`,this.confidence=u.confidence=`all`}}>Show all</md-text-button></section>`}`}};customElements.define(`uxa-assumptions`,f);export{f as UxaAssumptions};