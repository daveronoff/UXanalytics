import{L as e,N as t,P as n,k as r,n as i}from"../shell.js";import{f as a}from"./ui-hraN52Wm.js";var o=class extends t{constructor(...e){super(...e),this.label=``,this.icon=``,this.value=`all`,this.options=[]}static{this.properties={label:{},icon:{},value:{},options:{attribute:!1}}}choose(e){this.value=e,this.dispatchEvent(new CustomEvent(`change`,{detail:e,bubbles:!0,composed:!0}))}render(){let t=this.options.find(e=>e.value===this.value);return e`<span class="anchor">
      <button id="anchor" class="chip ${t?`selected`:``}" aria-haspopup="menu"
          aria-label=${`${this.label}: ${t?t.label:`all`}. Change`}
          @click=${()=>{let e=this.renderRoot.querySelector(`md-menu`);e&&(e.open=!e.open)}}>
        <md-focus-ring></md-focus-ring><md-ripple></md-ripple>
        ${t&&t.icon?r(ICON(t.icon)):this.icon?r(ICON(this.icon)):n}
        <span class="label">${t?t.label:this.label}</span>${t?n:r(ICON(`arrow-drop-down`))}
      </button>
      ${t?e`<button class="clear" aria-label=${`Clear the ${this.label.toLowerCase()} filter`} @click=${()=>this.choose(`all`)}>
        <md-focus-ring></md-focus-ring><md-ripple></md-ripple>${r(ICON(`close`))}</button>`:n}
      <md-menu anchor="anchor" positioning="popover" anchor-corner="end-start" menu-corner="start-start">
        <md-menu-item ?selected=${!t} @click=${()=>this.choose(`all`)}><div slot="headline">All</div></md-menu-item>
        ${this.options.map(t=>e`<md-menu-item ?selected=${t.value===this.value} @click=${()=>this.choose(t.value)}>
          ${t.icon?e`<span slot="start">${r(ICON(t.icon))}</span>`:n}
          <div slot="headline">${t.label}</div>${t.count==null?n:e`<span slot="end" class="count">${t.count}</span>`}</md-menu-item>`)}
      </md-menu></span>`}static{this.styles=[i,a]}};customElements.define(`uxa-select-chip`,o);