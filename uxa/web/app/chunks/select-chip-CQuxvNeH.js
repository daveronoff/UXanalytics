import{B as e,G as t,J as n,W as r,m as i,p as a}from"../shell.js";var o=class extends r{constructor(...e){super(...e),this.label=``,this.icon=``,this.value=`all`,this.options=[]}static{this.properties={label:{},icon:{},value:{},options:{attribute:!1}}}choose(e){this.value=e,this.dispatchEvent(new CustomEvent(`change`,{detail:e,bubbles:!0,composed:!0}))}render(){let r=this.options.find(e=>e.value===this.value);return n`<span class="anchor">
      <button id="anchor" class="chip ${r?`selected`:``}" aria-haspopup="menu"
          aria-label=${`${this.label}: ${r?r.label:`all`}. Change`}
          @click=${()=>{let e=this.renderRoot.querySelector(`md-menu`);e&&(e.open=!e.open)}}>
        <md-focus-ring></md-focus-ring><md-ripple></md-ripple>
        ${r&&r.icon?e(ICON(r.icon)):this.icon?e(ICON(this.icon)):t}
        <span class="label">${r?r.label:this.label}</span>${r?t:e(ICON(`arrow-drop-down`))}
      </button>
      ${r?n`<button class="clear" aria-label=${`Clear the ${this.label.toLowerCase()} filter`} @click=${()=>this.choose(`all`)}>
        <md-focus-ring></md-focus-ring><md-ripple></md-ripple>${e(ICON(`close`))}</button>`:t}
      <md-menu anchor="anchor" positioning="popover" anchor-corner="end-start" menu-corner="start-start">
        <md-menu-item ?selected=${!r} @click=${()=>this.choose(`all`)}><div slot="headline">All</div></md-menu-item>
        ${this.options.map(r=>n`<md-menu-item ?selected=${r.value===this.value} @click=${()=>this.choose(r.value)}>
          ${r.icon?n`<span slot="start">${e(ICON(r.icon))}</span>`:t}
          <div slot="headline">${r.label}</div>${r.count==null?t:n`<span slot="end" class="count">${r.count}</span>`}</md-menu-item>`)}
      </md-menu></span>`}static{this.styles=[i,a]}};customElements.define(`uxa-select-chip`,o);