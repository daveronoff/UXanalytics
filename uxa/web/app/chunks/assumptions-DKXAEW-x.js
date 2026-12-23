import{C as e,D as t,E as n,S as r,T as i,b as a,ft as o,gt as s,k as c,lt as l,w as u}from"../shell.js";var d={area:`all`,confidence:`all`},f=[`low`,`medium`,`high`],p=class extends a{constructor(...e){super(...e),this.area=d.area,this.confidence=d.confidence,this.allOpen=!1}static{this.properties={...a.properties,area:{state:!0},confidence:{state:!0},allOpen:{state:!0}}}render(){let a=this.data;if(!a)return l;let p=i(),m=s(),h=!!m.can(`admin`),g=e=>a.personas.find(t=>t.id===e),_=a.assumptions;a._persona?_=_.filter(e=>e.persona===a._persona.id):a._group&&(_=_.filter(e=>(a._group.personas||[]).includes(e.persona)));let v={low:0,medium:0,high:0};_.forEach(e=>{v[e.confidence]!=null&&(v[e.confidence]+=1)});let y=_.length||1,b=[...new Set(_.map(e=>e.area))];this.area!==`all`&&!b.includes(this.area)&&(this.area=`all`);let x=_.filter(e=>(this.area===`all`||e.area===this.area)&&(this.confidence===`all`||e.confidence===this.confidence)),S={};x.forEach(e=>{(S[e.area]=S[e.area]||[]).push(e)});let C=e=>p.AREA_LABEL[e]||p.cap(e),w=Object.entries(S),T=this.area!==`all`||this.confidence!==`all`;return o`
      ${t(`Assumptions`,`Everything interpreted rather than counted, least certain first`,e(this,`assumptions`),u(this,`assumptions`,[{label:`Topic`,icon:`tag`,value:this.area,options:b.map(e=>({value:e,label:C(e),count:_.filter(t=>t.area===e).length})),change:e=>{this.area=d.area=e}},{label:`Confidence`,icon:`circle-check`,value:this.confidence,options:f.filter(e=>v[e]||e===this.confidence).map(e=>({value:e,label:p.cap(e),count:v[e]})),change:e=>{this.confidence=d.confidence=e}}]))}
      <section class="m3-card">
        ${r(`lightbulb`,`${_.length} assumptions`,o`<span class="m3-hint">${v.low} low, ${v.medium} medium, ${v.high} high confidence</span>
          ${w.length>1?o`<button type="button" class="m3-btn-sec sm" @click=${()=>{this.allOpen=!this.allOpen}}>${this.allOpen?`Collapse groups`:`Expand all ${w.length} groups`}</button>`:l}`)}
        <div class="m3-conf-bar" role="img" aria-label=${`${v.low} low, ${v.medium} medium, ${v.high} high confidence`}>
          ${f.map(e=>v[e]?o`<span class="c-${e}" style="flex-grow:${v[e]/y}"></span>`:l)}</div>
        <p class="m3-note">Each group explains why we believe it, how to verify it with real people, and which connector makes it more certain.</p>
      </section>
      ${w.length?w.map(([e,t],r)=>{let i=[...new Set(t.map(e=>e.validate).filter(Boolean))],a=t.length>1&&i.length===1?i[0]:``,s=t.filter(e=>e.confidence===`low`).length;return o`<details class="m3-card m3-acc" ?open=${r===0||T||this.allOpen}>
          <summary class="m3-acc-head">
            <span class="m3-icon-box">${n(p.AREA_ICON?.[e]||`lightbulb`)}</span>
            <h2>${C(e)}</h2>
            <span class="m3-hint">${t.length} assumption${t.length>1?`s`:``}${s?`, ${s} low confidence`:``}</span>
            <span class="m3-acc-chev" aria-hidden="true">${n(`chevron-down`,`sm`)}</span>
          </summary>
          ${a?o`<div class="m3-check shared">${n(`flask-conical`,`sm`)}<span><strong>How to check this group:</strong> ${a}</span></div>`:l}
          <ul class="m3-list divided">${t.map(e=>{let t=e.persona&&g(e.persona);return o`<li class="m3-list-item m3-assumption">
            <span class="m3-lead conf-${e.confidence}" title=${`${p.cap(e.confidence)} confidence`}>${n(e.confidence===`high`?`circle-check`:e.confidence===`medium`?`circle-dot`:`circle-dashed`)}</span>
            <div class="m3-list-text">
              <div class="m3-list-headline wrap">${e.claim} ${c(p.ev(e,{compact:!0}))}</div>
              ${e.why?o`<div class="m3-list-supporting">${e.why}</div>`:l}
              ${e.validate&&!a?o`<div class="m3-check">${n(`flask-conical`,`sm`)}<span><strong>How to check:</strong> ${e.validate}</span></div>`:l}
              <div class="m3-chips-inline">
                ${t?o`<button class="m3-assist" data-scope=${t.id} style="--gc:${p.gc(t.group)}">${c(m.avatar(t,20))}${t.alias}</button>`:e.subject?o`<span class="m3-assist plain">${n(`tag`,`sm`)}${e.subject}</span>`:l}
                ${(e.improve_with||[]).map(e=>h?o`<a class="m3-assist" href="/admin/connectors" data-tab-link="connectors" title="More certain with this source: open Connectors">${n(`link`,`sm`)}${p.connectorName(e)}</a>`:o`<span class="m3-assist plain" title="More certain with this source">${n(`link`,`sm`)}${p.connectorName(e)}</span>`)}
              </div>
            </div>
            <span class="m3-trailing m3-conf-label conf-${e.confidence}">${p.cap(e.confidence)}</span>
          </li>`})}</ul></details>`}):o`<section class="m3-card m3-empty">${n(`filter-x`)}<p>No assumptions match these filters.</p>
          <md-text-button @click=${()=>{this.area=d.area=`all`,this.confidence=d.confidence=`all`}}>Show all</md-text-button></section>`}`}};customElements.define(`uxa-assumptions`,p);export{p as UxaAssumptions};