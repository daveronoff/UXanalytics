import{B as e,I as t,V as n,W as r,n as i}from"../shell.js";import{f as a}from"./ui-Dnpnz99r.js";var o=class extends e{constructor(...e){super(...e),this.label=``,this.icon=``,this.value=`all`,this.options=[]}static{this.properties={label:{},icon:{},value:{},options:{attribute:!1}}}choose(e){this.value=e,this.dispatchEvent(new CustomEvent(`change`,{detail:e,bubbles:!0,composed:!0}))}render(){let e=this.options.find(e=>e.value===this.value);return r`<span class="anchor">
      <button id="anchor" class="chip ${e?`selected`:``}" aria-haspopup="menu"
          aria-label=${`${this.label}: ${e?e.label:`all`}. Change`}
          @click=${()=>{let e=this.renderRoot.querySelector(`md-menu`);e&&(e.open=!e.open)}}>
        <md-focus-ring></md-focus-ring><md-ripple></md-ripple>
        ${e&&e.icon?t(ICON(e.icon)):this.icon?t(ICON(this.icon)):n}
        <span class="label">${e?e.label:this.label}</span>${e?n:t(ICON(`arrow-drop-down`))}
      </button>
      ${e?r`<button class="clear" aria-label=${`Clear the ${this.label.toLowerCase()} filter`} @click=${()=>this.choose(`all`)}>
        <md-focus-ring></md-focus-ring><md-ripple></md-ripple>${t(ICON(`close`))}</button>`:n}
      <md-menu anchor="anchor" positioning="popover" anchor-corner="end-start" menu-corner="start-start">
        <md-menu-item ?selected=${!e} @click=${()=>this.choose(`all`)}><div slot="headline">All</div></md-menu-item>
        ${this.options.map(e=>r`<md-menu-item ?selected=${e.value===this.value} @click=${()=>this.choose(e.value)}>
          ${e.icon?r`<span slot="start">${t(ICON(e.icon))}</span>`:n}
          <div slot="headline">${e.label}</div>${e.count==null?n:r`<span slot="end" class="count">${e.count}</span>`}</md-menu-item>`)}
      </md-menu></span>`}static{this.styles=[i,a]}};customElements.define(`uxa-select-chip`,o);