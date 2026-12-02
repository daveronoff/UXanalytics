// src/themes.gen.ts
var e = [
	{
		id: "brand",
		label: "Brand",
		colors: ["#3c1192"]
	},
	{
		id: "blue",
		label: "Blue",
		colors: ["#4A96D2"]
	},
	{
		id: "teal",
		label: "Teal",
		colors: ["#4BBECF"]
	},
	{
		id: "magenta",
		label: "Magenta",
		colors: ["#DB5197"]
	},
	{
		id: "orange",
		label: "Orange",
		colors: ["#ff7d00"]
	},
	{
		id: "lime",
		label: "Lime",
		colors: ["#C8D400"]
	}
], t = (e, t) => {
	try {
		return localStorage.getItem(e) || t;
	} catch {
		return t;
	}
}, n = (e, t) => {
	try {
		localStorage.setItem(e, t);
	} catch {}
}, r = {
	mode: () => t("uxa-theme", "system"),
	contrast: () => t("uxa-contrast", "standard"),
	palette: () => {
		let n = t("uxa-palette", e[0].id);
		return e.some((e) => e.id === n) ? n : e[0].id;
	},
	setPalette(e) {
		n("uxa-palette", e), i();
	},
	setMode(e) {
		n("uxa-theme", e), i();
	},
	setContrast(e) {
		n("uxa-contrast", e), i();
	}
};
function i() {
	let t = document.documentElement, n = r.mode(), i = r.contrast(), a = r.palette();
	a === e[0].id ? t.removeAttribute("data-palette") : t.dataset.palette = a, n === "system" ? t.removeAttribute("data-theme") : t.dataset.theme = n, i === "standard" ? t.removeAttribute("data-contrast") : t.dataset.contrast = i;
}
// node_modules/@lit/reactive-element/css-tag.js
var a = globalThis, o = a.ShadowRoot && (a.ShadyCSS === void 0 || a.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, s = Symbol(), c = /* @__PURE__ */ new WeakMap(), l = class {
	constructor(e, t, n) {
		if (this._$cssResult$ = !0, n !== s) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
		this.cssText = e, this.t = t;
	}
	get styleSheet() {
		let e = this.o, t = this.t;
		if (o && e === void 0) {
			let n = t !== void 0 && t.length === 1;
			n && (e = c.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), n && c.set(t, e));
		}
		return e;
	}
	toString() {
		return this.cssText;
	}
}, u = (e) => new l(typeof e == "string" ? e : e + "", void 0, s), d = (e, ...t) => new l(e.length === 1 ? e[0] : t.reduce((t, n, r) => t + ((e) => {
	if (!0 === e._$cssResult$) return e.cssText;
	if (typeof e == "number") return e;
	throw Error("Value passed to 'css' function must be a 'css' function result: " + e + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
})(n) + e[r + 1], e[0]), e, s), f = (e, t) => {
	if (o) e.adoptedStyleSheets = t.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
	else for (let n of t) {
		let t = document.createElement("style"), r = a.litNonce;
		r !== void 0 && t.setAttribute("nonce", r), t.textContent = n.cssText, e.appendChild(t);
	}
}, p = o ? (e) => e : (e) => e instanceof CSSStyleSheet ? ((e) => {
	let t = "";
	for (let n of e.cssRules) t += n.cssText;
	return u(t);
})(e) : e, { is: m, defineProperty: h, getOwnPropertyDescriptor: g, getOwnPropertyNames: ee, getOwnPropertySymbols: _, getPrototypeOf: te } = Object, ne = globalThis, re = ne.trustedTypes, ie = re ? re.emptyScript : "", ae = ne.reactiveElementPolyfillSupport, v = (e, t) => e, y = {
	toAttribute(e, t) {
		switch (t) {
			case Boolean:
				e = e ? ie : null;
				break;
			case Object:
			case Array: e = e == null ? e : JSON.stringify(e);
		}
		return e;
	},
	fromAttribute(e, t) {
		let n = e;
		switch (t) {
			case Boolean:
				n = e !== null;
				break;
			case Number:
				n = e === null ? null : Number(e);
				break;
			case Object:
			case Array: try {
				n = JSON.parse(e);
			} catch {
				n = null;
			}
		}
		return n;
	}
}, b = (e, t) => !m(e, t), oe = {
	attribute: !0,
	type: String,
	converter: y,
	reflect: !1,
	useDefault: !1,
	hasChanged: b
};
Symbol.metadata ??= Symbol("metadata"), ne.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
var x = class extends HTMLElement {
	static addInitializer(e) {
		this._$Ei(), (this.l ??= []).push(e);
	}
	static get observedAttributes() {
		return this.finalize(), this._$Eh && [...this._$Eh.keys()];
	}
	static createProperty(e, t = oe) {
		if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
			let n = Symbol(), r = this.getPropertyDescriptor(e, n, t);
			r !== void 0 && h(this.prototype, e, r);
		}
	}
	static getPropertyDescriptor(e, t, n) {
		let { get: r, set: i } = g(this.prototype, e) ?? {
			get() {
				return this[t];
			},
			set(e) {
				this[t] = e;
			}
		};
		return {
			get: r,
			set(t) {
				let a = r?.call(this);
				i?.call(this, t), this.requestUpdate(e, a, n);
			},
			configurable: !0,
			enumerable: !0
		};
	}
	static getPropertyOptions(e) {
		return this.elementProperties.get(e) ?? oe;
	}
	static _$Ei() {
		if (this.hasOwnProperty(v("elementProperties"))) return;
		let e = te(this);
		e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
	}
	static finalize() {
		if (this.hasOwnProperty(v("finalized"))) return;
		if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(v("properties"))) {
			let e = this.properties, t = [...ee(e), ..._(e)];
			for (let n of t) this.createProperty(n, e[n]);
		}
		let e = this[Symbol.metadata];
		if (e !== null) {
			let t = litPropertyMetadata.get(e);
			if (t !== void 0) for (let [e, n] of t) this.elementProperties.set(e, n);
		}
		this._$Eh = /* @__PURE__ */ new Map();
		for (let [e, t] of this.elementProperties) {
			let n = this._$Eu(e, t);
			n !== void 0 && this._$Eh.set(n, e);
		}
		this.elementStyles = this.finalizeStyles(this.styles);
	}
	static finalizeStyles(e) {
		let t = [];
		if (Array.isArray(e)) {
			let n = new Set(e.flat(1 / 0).reverse());
			for (let e of n) t.unshift(p(e));
		} else e !== void 0 && t.push(p(e));
		return t;
	}
	static _$Eu(e, t) {
		let n = t.attribute;
		return !1 === n ? void 0 : typeof n == "string" ? n : typeof e == "string" ? e.toLowerCase() : void 0;
	}
	constructor() {
		super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
	}
	_$Ev() {
		this._$ES = new Promise((e) => this.enableUpdating = e), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((e) => e(this));
	}
	addController(e) {
		(this._$EO ??= /* @__PURE__ */ new Set()).add(e), this.renderRoot !== void 0 && this.isConnected && e.hostConnected?.();
	}
	removeController(e) {
		this._$EO?.delete(e);
	}
	_$E_() {
		let e = /* @__PURE__ */ new Map(), t = this.constructor.elementProperties;
		for (let n of t.keys()) this.hasOwnProperty(n) && (e.set(n, this[n]), delete this[n]);
		e.size > 0 && (this._$Ep = e);
	}
	createRenderRoot() {
		let e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
		return f(e, this.constructor.elementStyles), e;
	}
	connectedCallback() {
		this.renderRoot ??= this.createRenderRoot(), this.enableUpdating(!0), this._$EO?.forEach((e) => e.hostConnected?.());
	}
	enableUpdating(e) {}
	disconnectedCallback() {
		this._$EO?.forEach((e) => e.hostDisconnected?.());
	}
	attributeChangedCallback(e, t, n) {
		this._$AK(e, n);
	}
	_$ET(e, t) {
		let n = this.constructor.elementProperties.get(e), r = this.constructor._$Eu(e, n);
		if (r !== void 0 && !0 === n.reflect) {
			let i = (n.converter?.toAttribute === void 0 ? y : n.converter).toAttribute(t, n.type);
			this._$Em = e, i == null ? this.removeAttribute(r) : this.setAttribute(r, i), this._$Em = null;
		}
	}
	_$AK(e, t) {
		let n = this.constructor, r = n._$Eh.get(e);
		if (r !== void 0 && this._$Em !== r) {
			let e = n.getPropertyOptions(r), i = typeof e.converter == "function" ? { fromAttribute: e.converter } : e.converter?.fromAttribute === void 0 ? y : e.converter;
			this._$Em = r;
			let a = i.fromAttribute(t, e.type);
			this[r] = a ?? this._$Ej?.get(r) ?? a, this._$Em = null;
		}
	}
	requestUpdate(e, t, n, r = !1, i) {
		if (e !== void 0) {
			let a = this.constructor;
			if (!1 === r && (i = this[e]), n ??= a.getPropertyOptions(e), !((n.hasChanged ?? b)(i, t) || n.useDefault && n.reflect && i === this._$Ej?.get(e) && !this.hasAttribute(a._$Eu(e, n)))) return;
			this.C(e, t, n);
		}
		!1 === this.isUpdatePending && (this._$ES = this._$EP());
	}
	C(e, t, { useDefault: n, reflect: r, wrapped: i }, a) {
		n && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(e) && (this._$Ej.set(e, a ?? t ?? this[e]), !0 !== i || a !== void 0) || (this._$AL.has(e) || (this.hasUpdated || n || (t = void 0), this._$AL.set(e, t)), !0 === r && this._$Em !== e && (this._$Eq ??= /* @__PURE__ */ new Set()).add(e));
	}
	async _$EP() {
		this.isUpdatePending = !0;
		try {
			await this._$ES;
		} catch (e) {
			Promise.reject(e);
		}
		let e = this.scheduleUpdate();
		return e != null && await e, !this.isUpdatePending;
	}
	scheduleUpdate() {
		return this.performUpdate();
	}
	performUpdate() {
		if (!this.isUpdatePending) return;
		if (!this.hasUpdated) {
			if (this.renderRoot ??= this.createRenderRoot(), this._$Ep) {
				for (let [e, t] of this._$Ep) this[e] = t;
				this._$Ep = void 0;
			}
			let e = this.constructor.elementProperties;
			if (e.size > 0) for (let [t, n] of e) {
				let { wrapped: e } = n, r = this[t];
				!0 !== e || this._$AL.has(t) || r === void 0 || this.C(t, void 0, n, r);
			}
		}
		let e = !1, t = this._$AL;
		try {
			e = this.shouldUpdate(t), e ? (this.willUpdate(t), this._$EO?.forEach((e) => e.hostUpdate?.()), this.update(t)) : this._$EM();
		} catch (t) {
			throw e = !1, this._$EM(), t;
		}
		e && this._$AE(t);
	}
	willUpdate(e) {}
	_$AE(e) {
		this._$EO?.forEach((e) => e.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(e)), this.updated(e);
	}
	_$EM() {
		this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = !1;
	}
	get updateComplete() {
		return this.getUpdateComplete();
	}
	getUpdateComplete() {
		return this._$ES;
	}
	shouldUpdate(e) {
		return !0;
	}
	update(e) {
		this._$Eq &&= this._$Eq.forEach((e) => this._$ET(e, this[e])), this._$EM();
	}
	updated(e) {}
	firstUpdated(e) {}
};
x.elementStyles = [], x.shadowRootOptions = { mode: "open" }, x[v("elementProperties")] = /* @__PURE__ */ new Map(), x[v("finalized")] = /* @__PURE__ */ new Map(), ae?.({ ReactiveElement: x }), (ne.reactiveElementVersions ??= []).push("2.1.2");
// node_modules/lit-html/lit-html.js
var S = globalThis, se = (e) => e, ce = S.trustedTypes, le = ce ? ce.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, ue = "$lit$", C = `lit$${Math.random().toFixed(9).slice(2)}$`, de = "?" + C, fe = `<${de}>`, pe = document, me = () => pe.createComment(""), he = (e) => e === null || typeof e != "object" && typeof e != "function", ge = Array.isArray, _e = (e) => ge(e) || typeof e?.[Symbol.iterator] == "function", ve = "[ 	\n\f\r]", ye = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, be = /-->/g, xe = />/g, Se = RegExp(`>|${ve}(?:([^\\s"'>=/]+)(${ve}*=${ve}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`, "g"), Ce = /'/g, we = /"/g, Te = /^(?:script|style|textarea|title)$/i, Ee = (e) => (t, ...n) => ({
	_$litType$: e,
	strings: t,
	values: n
}), w = Ee(1), De = Ee(2), T = Symbol.for("lit-noChange"), E = Symbol.for("lit-nothing"), Oe = /* @__PURE__ */ new WeakMap(), ke = pe.createTreeWalker(pe, 129);
function Ae(e, t) {
	if (!ge(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
	return le === void 0 ? t : le.createHTML(t);
}
var je = (e, t) => {
	let n = e.length - 1, r = [], i, a = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = ye;
	for (let t = 0; t < n; t++) {
		let n = e[t], s, c, l = -1, u = 0;
		for (; u < n.length && (o.lastIndex = u, c = o.exec(n), c !== null);) u = o.lastIndex, o === ye ? c[1] === "!--" ? o = be : c[1] === void 0 ? c[2] === void 0 ? c[3] !== void 0 && (o = Se) : (Te.test(c[2]) && (i = RegExp("</" + c[2], "g")), o = Se) : o = xe : o === Se ? c[0] === ">" ? (o = i ?? ye, l = -1) : c[1] === void 0 ? l = -2 : (l = o.lastIndex - c[2].length, s = c[1], o = c[3] === void 0 ? Se : c[3] === "\"" ? we : Ce) : o === we || o === Ce ? o = Se : o === be || o === xe ? o = ye : (o = Se, i = void 0);
		let d = o === Se && e[t + 1].startsWith("/>") ? " " : "";
		a += o === ye ? n + fe : l >= 0 ? (r.push(s), n.slice(0, l) + ue + n.slice(l) + C + d) : n + C + (l === -2 ? t : d);
	}
	return [Ae(e, a + (e[n] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
}, Me = class e {
	constructor({ strings: t, _$litType$: n }, r) {
		let i;
		this.parts = [];
		let a = 0, o = 0, s = t.length - 1, c = this.parts, [l, u] = je(t, n);
		if (this.el = e.createElement(l, r), ke.currentNode = this.el.content, n === 2 || n === 3) {
			let e = this.el.content.firstChild;
			e.replaceWith(...e.childNodes);
		}
		for (; (i = ke.nextNode()) !== null && c.length < s;) {
			if (i.nodeType === 1) {
				if (i.hasAttributes()) for (let e of i.getAttributeNames()) if (e.endsWith(ue)) {
					let t = u[o++], n = i.getAttribute(e).split(C), r = /([.?@])?(.*)/.exec(t);
					c.push({
						type: 1,
						index: a,
						name: r[2],
						strings: n,
						ctor: r[1] === "." ? Le : r[1] === "?" ? Re : r[1] === "@" ? ze : Ie
					}), i.removeAttribute(e);
				} else e.startsWith(C) && (c.push({
					type: 6,
					index: a
				}), i.removeAttribute(e));
				if (Te.test(i.tagName)) {
					let e = i.textContent.split(C), t = e.length - 1;
					if (t > 0) {
						i.textContent = ce ? ce.emptyScript : "";
						for (let n = 0; n < t; n++) i.append(e[n], me()), ke.nextNode(), c.push({
							type: 2,
							index: ++a
						});
						i.append(e[t], me());
					}
				}
			} else if (i.nodeType === 8) {
				if (i.data === de) c.push({
					type: 2,
					index: a
				});
				else {
					let e = -1;
					for (; (e = i.data.indexOf(C, e + 1)) !== -1;) c.push({
						type: 7,
						index: a
					}), e += C.length - 1;
				}
			}
			a++;
		}
	}
	static createElement(e, t) {
		let n = pe.createElement("template");
		return n.innerHTML = e, n;
	}
};
function Ne(e, t, n = e, r) {
	if (t === T) return t;
	let i = r === void 0 ? n._$Cl : n._$Co?.[r], a = he(t) ? void 0 : t._$litDirective$;
	return i?.constructor !== a && (i?._$AO?.(!1), a === void 0 ? i = void 0 : (i = new a(e), i._$AT(e, n, r)), r === void 0 ? n._$Cl = i : (n._$Co ??= [])[r] = i), i !== void 0 && (t = Ne(e, i._$AS(e, t.values), i, r)), t;
}
var Pe = class {
	constructor(e, t) {
		this._$AV = [], this._$AN = void 0, this._$AD = e, this._$AM = t;
	}
	get parentNode() {
		return this._$AM.parentNode;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	u(e) {
		let { el: { content: t }, parts: n } = this._$AD, r = (e?.creationScope ?? pe).importNode(t, !0);
		ke.currentNode = r;
		let i = ke.nextNode(), a = 0, o = 0, s = n[0];
		for (; s !== void 0;) {
			if (a === s.index) {
				let t;
				s.type === 2 ? t = new Fe(i, i.nextSibling, this, e) : s.type === 1 ? t = new s.ctor(i, s.name, s.strings, this, e) : s.type === 6 && (t = new Be(i, this, e)), this._$AV.push(t), s = n[++o];
			}
			a !== s?.index && (i = ke.nextNode(), a++);
		}
		return ke.currentNode = pe, r;
	}
	p(e) {
		let t = 0;
		for (let n of this._$AV) n !== void 0 && (n.strings === void 0 ? n._$AI(e[t]) : (n._$AI(e, n, t), t += n.strings.length - 2)), t++;
	}
}, Fe = class e {
	get _$AU() {
		return this._$AM?._$AU ?? this._$Cv;
	}
	constructor(e, t, n, r) {
		this.type = 2, this._$AH = E, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = n, this.options = r, this._$Cv = r?.isConnected ?? !0;
	}
	get parentNode() {
		let e = this._$AA.parentNode, t = this._$AM;
		return t !== void 0 && e?.nodeType === 11 && (e = t.parentNode), e;
	}
	get startNode() {
		return this._$AA;
	}
	get endNode() {
		return this._$AB;
	}
	_$AI(e, t = this) {
		e = Ne(this, e, t), he(e) ? e === E || e == null || e === "" ? (this._$AH !== E && this._$AR(), this._$AH = E) : e !== this._$AH && e !== T && this._(e) : e._$litType$ === void 0 ? e.nodeType === void 0 ? _e(e) ? this.k(e) : this._(e) : this.T(e) : this.$(e);
	}
	O(e) {
		return this._$AA.parentNode.insertBefore(e, this._$AB);
	}
	T(e) {
		this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
	}
	_(e) {
		this._$AH !== E && he(this._$AH) ? this._$AA.nextSibling.data = e : this.T(pe.createTextNode(e)), this._$AH = e;
	}
	$(e) {
		let { values: t, _$litType$: n } = e, r = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = Me.createElement(Ae(n.h, n.h[0]), this.options)), n);
		if (this._$AH?._$AD === r) this._$AH.p(t);
		else {
			let e = new Pe(r, this), n = e.u(this.options);
			e.p(t), this.T(n), this._$AH = e;
		}
	}
	_$AC(e) {
		let t = Oe.get(e.strings);
		return t === void 0 && Oe.set(e.strings, t = new Me(e)), t;
	}
	k(t) {
		ge(this._$AH) || (this._$AH = [], this._$AR());
		let n = this._$AH, r, i = 0;
		for (let a of t) i === n.length ? n.push(r = new e(this.O(me()), this.O(me()), this, this.options)) : r = n[i], r._$AI(a), i++;
		i < n.length && (this._$AR(r && r._$AB.nextSibling, i), n.length = i);
	}
	_$AR(e = this._$AA.nextSibling, t) {
		for (this._$AP?.(!1, !0, t); e !== this._$AB;) {
			let t = se(e).nextSibling;
			se(e).remove(), e = t;
		}
	}
	setConnected(e) {
		this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
	}
}, Ie = class {
	get tagName() {
		return this.element.tagName;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	constructor(e, t, n, r, i) {
		this.type = 1, this._$AH = E, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = i, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(/* @__PURE__ */ new String()), this.strings = n) : this._$AH = E;
	}
	_$AI(e, t = this, n, r) {
		let i = this.strings, a = !1;
		if (i === void 0) e = Ne(this, e, t, 0), a = !he(e) || e !== this._$AH && e !== T, a && (this._$AH = e);
		else {
			let r = e, o, s;
			for (e = i[0], o = 0; o < i.length - 1; o++) s = Ne(this, r[n + o], t, o), s === T && (s = this._$AH[o]), a ||= !he(s) || s !== this._$AH[o], s === E ? e = E : e !== E && (e += (s ?? "") + i[o + 1]), this._$AH[o] = s;
		}
		a && !r && this.j(e);
	}
	j(e) {
		e === E ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
	}
}, Le = class extends Ie {
	constructor() {
		super(...arguments), this.type = 3;
	}
	j(e) {
		this.element[this.name] = e === E ? void 0 : e;
	}
}, Re = class extends Ie {
	constructor() {
		super(...arguments), this.type = 4;
	}
	j(e) {
		this.element.toggleAttribute(this.name, !!e && e !== E);
	}
}, ze = class extends Ie {
	constructor(e, t, n, r, i) {
		super(e, t, n, r, i), this.type = 5;
	}
	_$AI(e, t = this) {
		if ((e = Ne(this, e, t, 0) ?? E) === T) return;
		let n = this._$AH, r = e === E && n !== E || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, i = e !== E && (n === E || r);
		r && this.element.removeEventListener(this.name, this, n), i && this.element.addEventListener(this.name, this, e), this._$AH = e;
	}
	handleEvent(e) {
		typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
	}
}, Be = class {
	constructor(e, t, n) {
		this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AI(e) {
		Ne(this, e);
	}
};
(0, S.litHtmlPolyfillSupport)?.(Me, Fe), (S.litHtmlVersions ??= []).push("3.3.3");
var Ve = (e, t, n) => {
	let r = n?.renderBefore ?? t, i = r._$litPart$;
	if (i === void 0) {
		let e = n?.renderBefore ?? null;
		r._$litPart$ = i = new Fe(t.insertBefore(me(), e), e, void 0, n ?? {});
	}
	return i._$AI(e), i;
}, He = globalThis, D = class extends x {
	constructor() {
		super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
	}
	createRenderRoot() {
		let e = super.createRenderRoot();
		return this.renderOptions.renderBefore ??= e.firstChild, e;
	}
	update(e) {
		let t = this.render();
		this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Ve(t, this.renderRoot, this.renderOptions);
	}
	connectedCallback() {
		super.connectedCallback(), this._$Do?.setConnected(!0);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._$Do?.setConnected(!1);
	}
	render() {
		return T;
	}
};
D._$litElement$ = !0, D.finalized = !0, He.litElementHydrateSupport?.({ LitElement: D }), (0, He.litElementPolyfillSupport)?.({ LitElement: D }), (He.litElementVersions ??= []).push("4.2.2");
// node_modules/lit-html/directive.js
var Ue = {
	ATTRIBUTE: 1,
	CHILD: 2,
	PROPERTY: 3,
	BOOLEAN_ATTRIBUTE: 4,
	EVENT: 5,
	ELEMENT: 6
}, We = (e) => (...t) => ({
	_$litDirective$: e,
	values: t
}), Ge = class {
	constructor(e) {}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AT(e, t, n) {
		this._$Ct = e, this._$AM = t, this._$Ci = n;
	}
	_$AS(e, t) {
		return this.update(e, t);
	}
	update(e, t) {
		return this.render(...t);
	}
}, Ke = class extends Ge {
	constructor(e) {
		if (super(e), this.it = E, e.type !== Ue.CHILD) throw Error(this.constructor.directiveName + "() can only be used in child bindings");
	}
	render(e) {
		if (e === E || e == null) return this._t = void 0, this.it = e;
		if (e === T) return e;
		if (typeof e != "string") throw Error(this.constructor.directiveName + "() called with a non-string value");
		if (e === this.it) return this._t;
		this.it = e;
		let t = [e];
		return t.raw = t, this._t = {
			_$litType$: this.constructor.resultType,
			strings: t,
			values: []
		};
	}
};
Ke.directiveName = "unsafeHTML", Ke.resultType = 1;
var O = We(Ke);
// node_modules/tslib/tslib.es6.mjs
function k(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
// node_modules/@lit/reactive-element/decorators/custom-element.js
var A = (e) => (t, n) => {
	n === void 0 ? customElements.define(e, t) : n.addInitializer(() => {
		customElements.define(e, t);
	});
}, qe = {
	attribute: !0,
	type: String,
	converter: y,
	reflect: !1,
	hasChanged: b
}, Je = (e = qe, t, n) => {
	let { kind: r, metadata: i } = n, a = globalThis.litPropertyMetadata.get(i);
	if (a === void 0 && globalThis.litPropertyMetadata.set(i, a = /* @__PURE__ */ new Map()), r === "setter" && ((e = Object.create(e)).wrapped = !0), a.set(n.name, e), r === "accessor") {
		let { name: r } = n;
		return {
			set(n) {
				let i = t.get.call(this);
				t.set.call(this, n), this.requestUpdate(r, i, e, !0, n);
			},
			init(t) {
				return t !== void 0 && this.C(r, void 0, e, t), t;
			}
		};
	}
	if (r === "setter") {
		let { name: r } = n;
		return function(n) {
			let i = this[r];
			t.call(this, n), this.requestUpdate(r, i, e, !0, n);
		};
	}
	throw Error("Unsupported decorator location: " + r);
};
function j(e) {
	return (t, n) => typeof n == "object" ? Je(e, t, n) : ((e, t, n) => {
		let r = t.hasOwnProperty(n);
		return t.constructor.createProperty(n, e), r ? Object.getOwnPropertyDescriptor(t, n) : void 0;
	})(e, t, n);
}
// node_modules/@lit/reactive-element/decorators/state.js
function M(e) {
	return j({
		...e,
		state: !0,
		attribute: !1
	});
}
// node_modules/@lit/reactive-element/decorators/base.js
var Ye = (e, t, n) => (n.configurable = !0, n.enumerable = !0, Reflect.decorate && typeof t != "object" && Object.defineProperty(e, t, n), n);
// node_modules/@lit/reactive-element/decorators/query.js
function N(e, t) {
	return (n, r, i) => {
		let a = (t) => t.renderRoot?.querySelector(e) ?? null;
		if (t) {
			let { get: e, set: t } = typeof r == "object" ? n : i ?? (() => {
				let e = Symbol();
				return {
					get() {
						return this[e];
					},
					set(t) {
						this[e] = t;
					}
				};
			})();
			return Ye(n, r, { get() {
				let n = e.call(this);
				return n === void 0 && (n = a(this), (n !== null || this.hasUpdated) && t.call(this, n)), n;
			} });
		}
		return Ye(n, r, { get() {
			return a(this);
		} });
	};
}
// node_modules/@lit/reactive-element/decorators/query-all.js
var Xe;
function Ze(e) {
	return (t, n) => Ye(t, n, { get() {
		return (this.renderRoot ?? (Xe ??= document.createDocumentFragment())).querySelectorAll(e);
	} });
}
// node_modules/@lit/reactive-element/decorators/query-assigned-elements.js
function Qe(e) {
	return (t, n) => {
		let { slot: r, selector: i } = e ?? {}, a = "slot" + (r ? `[name=${r}]` : ":not([name])");
		return Ye(t, n, { get() {
			let t = (this.renderRoot?.querySelector(a))?.assignedElements(e) ?? [];
			return i === void 0 ? t : t.filter((e) => e.matches(i));
		} });
	};
}
// node_modules/@lit/reactive-element/decorators/query-assigned-nodes.js
function $e(e) {
	return (t, n) => {
		let { slot: r } = e ?? {}, i = "slot" + (r ? `[name=${r}]` : ":not([name])");
		return Ye(t, n, { get() {
			return (this.renderRoot?.querySelector(i))?.assignedNodes(e) ?? [];
		} });
	};
}
// node_modules/@material/web/internal/controller/attachable-controller.js
var et = Symbol("attachableController"), tt = new MutationObserver((e) => {
	for (let t of e) t.target[et]?.hostConnected();
}), nt = class {
	get htmlFor() {
		return this.host.getAttribute("for");
	}
	set htmlFor(e) {
		e === null ? this.host.removeAttribute("for") : this.host.setAttribute("for", e);
	}
	get control() {
		return this.host.hasAttribute("for") ? !this.htmlFor || !this.host.isConnected ? null : this.host.getRootNode().querySelector(`#${this.htmlFor}`) : this.currentControl || this.host.parentElement;
	}
	set control(e) {
		e ? this.attach(e) : this.detach();
	}
	constructor(e, t) {
		this.host = e, this.onControlChange = t, this.currentControl = null, e.addController(this), e[et] = this, tt?.observe(e, { attributeFilter: ["for"] });
	}
	attach(e) {
		e !== this.currentControl && (this.setCurrentControl(e), this.host.removeAttribute("for"));
	}
	detach() {
		this.setCurrentControl(null), this.host.setAttribute("for", "");
	}
	hostConnected() {
		this.setCurrentControl(this.control);
	}
	hostDisconnected() {
		this.setCurrentControl(null);
	}
	setCurrentControl(e) {
		this.onControlChange(this.currentControl, e), this.currentControl = e;
	}
}, rt = [
	"focusin",
	"focusout",
	"pointerdown"
], it = class extends D {
	constructor() {
		super(...arguments), this.visible = !1, this.inward = !1, this.attachableController = new nt(this, this.onControlChange.bind(this));
	}
	get htmlFor() {
		return this.attachableController.htmlFor;
	}
	set htmlFor(e) {
		this.attachableController.htmlFor = e;
	}
	get control() {
		return this.attachableController.control;
	}
	set control(e) {
		this.attachableController.control = e;
	}
	attach(e) {
		this.attachableController.attach(e);
	}
	detach() {
		this.attachableController.detach();
	}
	connectedCallback() {
		super.connectedCallback(), this.setAttribute("aria-hidden", "true");
	}
	handleEvent(e) {
		if (!e[at]) {
			switch (e.type) {
				default: return;
				case "focusin":
					this.visible = this.control?.matches(":focus-visible") ?? !1;
					break;
				case "focusout":
				case "pointerdown": this.visible = !1;
			}
			e[at] = !0;
		}
	}
	onControlChange(e, t) {
		for (let n of rt) e?.removeEventListener(n, this), t?.addEventListener(n, this);
	}
	update(e) {
		e.has("visible") && this.dispatchEvent(new Event("visibility-changed")), super.update(e);
	}
};
k([j({
	type: Boolean,
	reflect: !0
})], it.prototype, "visible", void 0), k([j({
	type: Boolean,
	reflect: !0
})], it.prototype, "inward", void 0);
var at = Symbol("handledByFocusRing"), ot = d`:host{animation-delay:0s,calc(var(--md-focus-ring-duration, 600ms)*.25);animation-duration:calc(var(--md-focus-ring-duration, 600ms)*.25),calc(var(--md-focus-ring-duration, 600ms)*.75);animation-timing-function:cubic-bezier(0.2, 0, 0, 1);box-sizing:border-box;color:var(--md-focus-ring-color, var(--md-sys-color-secondary, #625b71));display:none;pointer-events:none;position:absolute}:host([visible]){display:flex}:host(:not([inward])){animation-name:outward-grow,outward-shrink;border-end-end-radius:calc(var(--md-focus-ring-shape-end-end, var(--md-focus-ring-shape, var(--md-sys-shape-corner-full, 9999px))) + var(--md-focus-ring-outward-offset, 2px));border-end-start-radius:calc(var(--md-focus-ring-shape-end-start, var(--md-focus-ring-shape, var(--md-sys-shape-corner-full, 9999px))) + var(--md-focus-ring-outward-offset, 2px));border-start-end-radius:calc(var(--md-focus-ring-shape-start-end, var(--md-focus-ring-shape, var(--md-sys-shape-corner-full, 9999px))) + var(--md-focus-ring-outward-offset, 2px));border-start-start-radius:calc(var(--md-focus-ring-shape-start-start, var(--md-focus-ring-shape, var(--md-sys-shape-corner-full, 9999px))) + var(--md-focus-ring-outward-offset, 2px));inset:calc(-1*var(--md-focus-ring-outward-offset, 2px));outline:var(--md-focus-ring-width, 3px) solid currentColor}:host([inward]){animation-name:inward-grow,inward-shrink;border-end-end-radius:calc(var(--md-focus-ring-shape-end-end, var(--md-focus-ring-shape, var(--md-sys-shape-corner-full, 9999px))) - var(--md-focus-ring-inward-offset, 0px));border-end-start-radius:calc(var(--md-focus-ring-shape-end-start, var(--md-focus-ring-shape, var(--md-sys-shape-corner-full, 9999px))) - var(--md-focus-ring-inward-offset, 0px));border-start-end-radius:calc(var(--md-focus-ring-shape-start-end, var(--md-focus-ring-shape, var(--md-sys-shape-corner-full, 9999px))) - var(--md-focus-ring-inward-offset, 0px));border-start-start-radius:calc(var(--md-focus-ring-shape-start-start, var(--md-focus-ring-shape, var(--md-sys-shape-corner-full, 9999px))) - var(--md-focus-ring-inward-offset, 0px));border:var(--md-focus-ring-width, 3px) solid currentColor;inset:var(--md-focus-ring-inward-offset, 0px)}@keyframes outward-grow{from{outline-width:0}to{outline-width:var(--md-focus-ring-active-width, 8px)}}@keyframes outward-shrink{from{outline-width:var(--md-focus-ring-active-width, 8px)}}@keyframes inward-grow{from{border-width:0}to{border-width:var(--md-focus-ring-active-width, 8px)}}@keyframes inward-shrink{from{border-width:var(--md-focus-ring-active-width, 8px)}}@media(prefers-reduced-motion){:host{animation:none}}
`;
ot.styleSheet;
// node_modules/@material/web/focus/md-focus-ring.js
var st = class extends it {};
st.styles = [ot], st = k([A("md-focus-ring")], st);
// node_modules/lit-html/directives/class-map.js
var ct = We(class extends Ge {
	constructor(e) {
		if (super(e), e.type !== Ue.ATTRIBUTE || e.name !== "class" || e.strings?.length > 2) throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.");
	}
	render(e) {
		return " " + Object.keys(e).filter((t) => e[t]).join(" ") + " ";
	}
	update(e, [t]) {
		if (this.st === void 0) {
			this.st = /* @__PURE__ */ new Set(), e.strings !== void 0 && (this.nt = new Set(e.strings.join(" ").split(/\s/).filter((e) => e !== "")));
			for (let e in t) t[e] && !this.nt?.has(e) && this.st.add(e);
			return this.render(t);
		}
		let n = e.element.classList;
		for (let e of this.st) e in t || (n.remove(e), this.st.delete(e));
		for (let e in t) {
			let r = !!t[e];
			r === this.st.has(e) || this.nt?.has(e) || (r ? (n.add(e), this.st.add(e)) : (n.remove(e), this.st.delete(e)));
		}
		return T;
	}
}), P = {
	STANDARD: "cubic-bezier(0.2, 0, 0, 1)",
	STANDARD_ACCELERATE: "cubic-bezier(.3,0,1,1)",
	STANDARD_DECELERATE: "cubic-bezier(0,0,0,1)",
	EMPHASIZED: "cubic-bezier(.3,0,0,1)",
	EMPHASIZED_ACCELERATE: "cubic-bezier(.3,0,.8,.15)",
	EMPHASIZED_DECELERATE: "cubic-bezier(.05,.7,.1,1)"
};
function lt() {
	let e = null;
	return {
		start() {
			return e?.abort(), e = new AbortController(), e.signal;
		},
		finish() {
			e = null;
		}
	};
}
// node_modules/@material/web/ripple/internal/ripple.js
var ut = 450, dt = 225, ft = .2, pt = 10, mt = 75, ht = .35, gt = "::after", _t = "forwards", F;
(function(e) {
	e[e.INACTIVE = 0] = "INACTIVE", e[e.TOUCH_DELAY = 1] = "TOUCH_DELAY", e[e.HOLDING = 2] = "HOLDING", e[e.WAITING_FOR_CLICK = 3] = "WAITING_FOR_CLICK";
})(F ||= {});
var vt = [
	"click",
	"contextmenu",
	"pointercancel",
	"pointerdown",
	"pointerenter",
	"pointerleave",
	"pointerup"
], yt = 150, bt = window.matchMedia("(forced-colors: active)"), xt = class extends D {
	constructor() {
		super(...arguments), this.disabled = !1, this.hovered = !1, this.pressed = !1, this.rippleSize = "", this.rippleScale = "", this.initialSize = 0, this.state = F.INACTIVE, this.attachableController = new nt(this, this.onControlChange.bind(this));
	}
	get htmlFor() {
		return this.attachableController.htmlFor;
	}
	set htmlFor(e) {
		this.attachableController.htmlFor = e;
	}
	get control() {
		return this.attachableController.control;
	}
	set control(e) {
		this.attachableController.control = e;
	}
	attach(e) {
		this.attachableController.attach(e);
	}
	detach() {
		this.attachableController.detach();
	}
	connectedCallback() {
		super.connectedCallback(), this.setAttribute("aria-hidden", "true");
	}
	render() {
		return w`<div class="surface ${ct({
			hovered: this.hovered,
			pressed: this.pressed
		})}"></div>`;
	}
	update(e) {
		e.has("disabled") && this.disabled && (this.hovered = !1, this.pressed = !1), super.update(e);
	}
	handlePointerenter(e) {
		this.shouldReactToEvent(e) && (this.hovered = !0);
	}
	handlePointerleave(e) {
		this.shouldReactToEvent(e) && (this.hovered = !1, this.state !== F.INACTIVE && this.endPressAnimation());
	}
	handlePointerup(e) {
		this.shouldReactToEvent(e) && (this.state === F.HOLDING ? this.state = F.WAITING_FOR_CLICK : this.state === F.TOUCH_DELAY && (this.state = F.WAITING_FOR_CLICK, this.startPressAnimation(this.rippleStartEvent)));
	}
	async handlePointerdown(e) {
		this.shouldReactToEvent(e) && (this.rippleStartEvent = e, this.isTouch(e) ? (this.state = F.TOUCH_DELAY, await new Promise((e) => {
			setTimeout(e, yt);
		}), this.state === F.TOUCH_DELAY && (this.state = F.HOLDING, this.startPressAnimation(e))) : (this.state = F.WAITING_FOR_CLICK, this.startPressAnimation(e)));
	}
	handleClick() {
		this.disabled || (this.state === F.WAITING_FOR_CLICK ? this.endPressAnimation() : this.state === F.INACTIVE && (this.startPressAnimation(), this.endPressAnimation()));
	}
	handlePointercancel(e) {
		this.shouldReactToEvent(e) && this.endPressAnimation();
	}
	handleContextmenu() {
		this.disabled || this.endPressAnimation();
	}
	determineRippleSize() {
		let { height: e, width: t } = this.getBoundingClientRect(), n = Math.max(e, t), r = Math.max(ht * n, mt), i = this.currentCSSZoom ?? 1, a = Math.floor(n * ft / i), o = Math.sqrt(t ** 2 + e ** 2) + pt;
		this.initialSize = a;
		let s = (o + r) / a;
		this.rippleScale = `${s / i}`, this.rippleSize = `${a}px`;
	}
	getNormalizedPointerEventCoords(e) {
		let { scrollX: t, scrollY: n } = window, { left: r, top: i } = this.getBoundingClientRect(), a = t + r, o = n + i, { pageX: s, pageY: c } = e, l = this.currentCSSZoom ?? 1;
		return {
			x: (s - a) / l,
			y: (c - o) / l
		};
	}
	getTranslationCoordinates(e) {
		let { height: t, width: n } = this.getBoundingClientRect(), r = this.currentCSSZoom ?? 1, i = {
			x: (n / r - this.initialSize) / 2,
			y: (t / r - this.initialSize) / 2
		}, a;
		return a = e instanceof PointerEvent ? this.getNormalizedPointerEventCoords(e) : {
			x: n / r / 2,
			y: t / r / 2
		}, a = {
			x: a.x - this.initialSize / 2,
			y: a.y - this.initialSize / 2
		}, {
			startPoint: a,
			endPoint: i
		};
	}
	startPressAnimation(e) {
		if (!this.mdRoot) return;
		this.pressed = !0, this.growAnimation?.cancel(), this.determineRippleSize();
		let { startPoint: t, endPoint: n } = this.getTranslationCoordinates(e), r = `${t.x}px, ${t.y}px`, i = `${n.x}px, ${n.y}px`;
		this.growAnimation = this.mdRoot.animate({
			top: [0, 0],
			left: [0, 0],
			height: [this.rippleSize, this.rippleSize],
			width: [this.rippleSize, this.rippleSize],
			transform: [`translate(${r}) scale(1)`, `translate(${i}) scale(${this.rippleScale})`]
		}, {
			pseudoElement: gt,
			duration: ut,
			easing: P.STANDARD,
			fill: _t
		});
	}
	async endPressAnimation() {
		this.rippleStartEvent = void 0, this.state = F.INACTIVE;
		let e = this.growAnimation, t = 1e400;
		typeof e?.currentTime == "number" ? t = e.currentTime : e?.currentTime && (t = e.currentTime.to("ms").value), t >= dt ? this.pressed = !1 : (await new Promise((e) => {
			setTimeout(e, dt - t);
		}), this.growAnimation === e && (this.pressed = !1));
	}
	shouldReactToEvent(e) {
		if (this.disabled || !e.isPrimary || this.rippleStartEvent && this.rippleStartEvent.pointerId !== e.pointerId) return !1;
		if (e.type === "pointerenter" || e.type === "pointerleave") return !this.isTouch(e);
		let t = e.buttons === 1;
		return this.isTouch(e) || t;
	}
	isTouch({ pointerType: e }) {
		return e === "touch";
	}
	async handleEvent(e) {
		if (!bt?.matches) switch (e.type) {
			case "click":
				this.handleClick();
				break;
			case "contextmenu":
				this.handleContextmenu();
				break;
			case "pointercancel":
				this.handlePointercancel(e);
				break;
			case "pointerdown":
				await this.handlePointerdown(e);
				break;
			case "pointerenter":
				this.handlePointerenter(e);
				break;
			case "pointerleave":
				this.handlePointerleave(e);
				break;
			case "pointerup": this.handlePointerup(e);
		}
	}
	onControlChange(e, t) {
		for (let n of vt) e?.removeEventListener(n, this), t?.addEventListener(n, this);
	}
};
k([j({
	type: Boolean,
	reflect: !0
})], xt.prototype, "disabled", void 0), k([M()], xt.prototype, "hovered", void 0), k([M()], xt.prototype, "pressed", void 0), k([N(".surface")], xt.prototype, "mdRoot", void 0);
// node_modules/@material/web/ripple/internal/ripple-styles.cssresult.js
var St = d`:host{display:flex;margin:auto;pointer-events:none}:host([disabled]){display:none}@media(forced-colors: active){:host{display:none}}:host,.surface{border-radius:inherit;position:absolute;inset:0;overflow:hidden}.surface{-webkit-tap-highlight-color:rgba(0,0,0,0)}.surface::before,.surface::after{content:"";opacity:0;position:absolute}.surface::before{background-color:var(--md-ripple-hover-color, var(--md-sys-color-on-surface, #1d1b20));inset:0;transition:opacity 15ms linear,background-color 15ms linear}.surface::after{background:radial-gradient(closest-side, var(--md-ripple-pressed-color, var(--md-sys-color-on-surface, #1d1b20)) max(100% - 70px, 65%), transparent 100%);transform-origin:center center;transition:opacity 375ms linear}.hovered::before{background-color:var(--md-ripple-hover-color, var(--md-sys-color-on-surface, #1d1b20));opacity:var(--md-ripple-hover-opacity, 0.08)}.pressed::after{opacity:var(--md-ripple-pressed-opacity, 0.12);transition-duration:105ms}
`;
St.styleSheet;
// node_modules/@material/web/ripple/ripple.js
var Ct = class extends xt {};
Ct.styles = [St], Ct = k([A("md-ripple")], Ct);
// node_modules/lit-html/static.js
var wt = Symbol.for(""), Tt = (e) => {
	if (e?.r === wt) return e?._$litStatic$;
}, Et = (e, ...t) => ({
	_$litStatic$: t.reduce((t, n, r) => t + ((e) => {
		if (e._$litStatic$ !== void 0) return e._$litStatic$;
		throw Error(`Value passed to 'literal' function must be a 'literal' result: ${e}. Use 'unsafeStatic' to pass non-literal values, but\n            take care to ensure page security.`);
	})(n) + e[r + 1], e[0]),
	r: wt
}), Dt = /* @__PURE__ */ new Map(), Ot = ((e) => (t, ...n) => {
	let r = n.length, i, a, o = [], s = [], c, l = 0, u = !1;
	for (; l < r;) {
		for (c = t[l]; l < r && (a = n[l], (i = Tt(a)) !== void 0);) c += i + t[++l], u = !0;
		l !== r && s.push(a), o.push(c), l++;
	}
	if (l === r && o.push(t[r]), u) {
		let e = o.join("$$lit$$");
		(t = Dt.get(e)) === void 0 && (o.raw = o, Dt.set(e, t = o)), n = s;
	}
	return e(t, ...n);
})(w), kt = /* @__PURE__ */ "role.ariaAtomic.ariaAutoComplete.ariaBusy.ariaChecked.ariaColCount.ariaColIndex.ariaColSpan.ariaCurrent.ariaDisabled.ariaExpanded.ariaHasPopup.ariaHidden.ariaInvalid.ariaKeyShortcuts.ariaLabel.ariaLevel.ariaLive.ariaModal.ariaMultiLine.ariaMultiSelectable.ariaOrientation.ariaPlaceholder.ariaPosInSet.ariaPressed.ariaReadOnly.ariaRequired.ariaRoleDescription.ariaRowCount.ariaRowIndex.ariaRowSpan.ariaSelected.ariaSetSize.ariaSort.ariaValueMax.ariaValueMin.ariaValueNow.ariaValueText".split("."), At = kt.map(Mt);
function jt(e) {
	return At.includes(e);
}
function Mt(e) {
	return e.replace("aria", "aria-").replace(/Elements?/g, "").toLowerCase();
}
// node_modules/@material/web/internal/aria/delegate.js
var Nt = Symbol("privateIgnoreAttributeChangesFor");
function Pt(e) {
	var t;
	class n extends e {
		constructor() {
			super(...arguments), this[t] = /* @__PURE__ */ new Set();
		}
		attributeChangedCallback(e, t, n) {
			if (!jt(e)) {
				super.attributeChangedCallback(e, t, n);
				return;
			}
			if (this[Nt].has(e)) return;
			this[Nt].add(e), this.removeAttribute(e), this[Nt].delete(e);
			let r = Lt(e);
			n === null ? delete this.dataset[r] : this.dataset[r] = n, this.requestUpdate(Lt(e), t);
		}
		getAttribute(e) {
			return jt(e) ? super.getAttribute(It(e)) : super.getAttribute(e);
		}
		removeAttribute(e) {
			super.removeAttribute(e), jt(e) && (super.removeAttribute(It(e)), this.requestUpdate());
		}
	}
	return t = Nt, Ft(n), n;
}
function Ft(e) {
	for (let t of kt) {
		let n = Mt(t), r = It(n), i = Lt(n);
		e.createProperty(t, {
			attribute: n,
			noAccessor: !0
		}), e.createProperty(Symbol(r), {
			attribute: r,
			noAccessor: !0
		}), Object.defineProperty(e.prototype, t, {
			configurable: !0,
			enumerable: !0,
			get() {
				return this.dataset[i] ?? null;
			},
			set(e) {
				let n = this.dataset[i] ?? null;
				e !== n && (e === null ? delete this.dataset[i] : this.dataset[i] = e, this.requestUpdate(t, n));
			}
		});
	}
}
function It(e) {
	return `data-${e}`;
}
function Lt(e) {
	return e.replace(/-\w/, (e) => e[1].toUpperCase());
}
// node_modules/@material/web/internal/controller/is-rtl.js
function Rt(e, t = !0) {
	return t && getComputedStyle(e).getPropertyValue("direction").trim() === "rtl";
}
// node_modules/@material/web/internal/events/dispatch-hooks.js
var zt = Symbol("dispatchHooks");
function Bt(e, t) {
	let n = e[zt];
	if (!n) throw Error(`'${e.type}' event needs setupDispatchHooks().`);
	n.addEventListener("after", t, { once: !0 });
}
var Vt = /* @__PURE__ */ new WeakMap();
function Ht(e, ...t) {
	let n = Vt.get(e);
	n || (n = /* @__PURE__ */ new Set(), Vt.set(e, n));
	for (let r of t) n.has(r) || (e.addEventListener(r, (e) => {
		let t = new EventTarget();
		e[zt] = t;
		let n = new AbortController(), i = () => {
			n.abort(), t.dispatchEvent(new Event("after"));
		}, a = (e) => function() {
			e.call(this), i();
		};
		e.stopPropagation = a(e.stopPropagation), e.stopImmediatePropagation = a(e.stopImmediatePropagation);
		let o = e.composedPath(), s;
		s = e.composed && e.bubbles ? o[o.length - 1] : e.bubbles ? o[0].getRootNode() : o[0], s.addEventListener(r, () => {
			i();
		}, {
			once: !0,
			signal: n.signal
		});
	}, { capture: !0 }), n.add(r));
}
// node_modules/@material/web/labs/behaviors/element-internals.js
var Ut = Symbol("internals"), Wt = Symbol("privateInternals");
function Gt(e) {
	class t extends e {
		get [Ut]() {
			return this[Wt] || (this[Wt] = this.attachInternals()), this[Wt];
		}
	}
	return t;
}
// node_modules/@material/web/labs/behaviors/form-associated.js
var Kt = Symbol("getFormValue"), qt = Symbol("getFormState");
function Jt(e) {
	class t extends e {
		get form() {
			return this[Ut].form;
		}
		get labels() {
			return this[Ut].labels;
		}
		get name() {
			return this.getAttribute("name") ?? "";
		}
		set name(e) {
			this.setAttribute("name", e);
		}
		get disabled() {
			return this.hasAttribute("disabled");
		}
		set disabled(e) {
			this.toggleAttribute("disabled", !!e);
		}
		attributeChangedCallback(e, t, n) {
			if (e === "name" || e === "disabled") {
				let n = e === "disabled" ? t !== null : t;
				this.requestUpdate(e, n);
			} else super.attributeChangedCallback(e, t, n);
		}
		requestUpdate(e, t, n) {
			super.requestUpdate(e, t, n), this[Ut].setFormValue(this[Kt](), this[qt]());
		}
		[Kt]() {
			return this.getAttribute("value");
		}
		[qt]() {
			return this[Kt]();
		}
		formDisabledCallback(e) {
			this.disabled = e;
		}
	}
	return t.formAssociated = !0, k([j({ noAccessor: !0 })], t.prototype, "name", null), k([j({
		type: Boolean,
		noAccessor: !0
	})], t.prototype, "disabled", null), t;
}
// node_modules/@material/web/labs/behaviors/form-submitter.js
function Yt(e) {
	class t extends e {
		get name() {
			return this.getAttribute("name") ?? "";
		}
		set name(e) {
			this.setAttribute("name", e);
		}
		constructor(...e) {
			super(...e), this.type = "submit", this.value = "", Ht(this, "click"), this.addEventListener("click", async (e) => {
				let t = this.type === "reset", n = this.type === "submit", r = this[Ut], { form: i } = r;
				i && (n || t) && Bt(e, () => {
					e.defaultPrevented || (t ? i.reset() : (i.addEventListener("submit", (e) => {
						Object.defineProperty(e, "submitter", {
							configurable: !0,
							enumerable: !0,
							get: () => this
						});
					}, {
						capture: !0,
						once: !0
					}), r.setFormValue(this.value), i.requestSubmit()));
				});
			});
		}
	}
	return k([j()], t.prototype, "type", void 0), k([j({ reflect: !0 })], t.prototype, "value", void 0), t;
}
// node_modules/@material/web/iconbutton/internal/icon-button.js
var Xt = Pt(Yt(Jt(Gt(D)))), I = class extends Xt {
	constructor() {
		super(), this.softDisabled = !1, this.flipIconInRtl = !1, this.href = "", this.download = "", this.target = "", this.ariaLabelSelected = "", this.toggle = !1, this.selected = !1, this.flipIcon = Rt(this, this.flipIconInRtl), Ht(this, "click"), this.addEventListener("click", (e) => {
			if (this.softDisabled || this.disabled && this.href) {
				e.stopImmediatePropagation(), e.preventDefault();
				return;
			}
			let t = this.selected;
			Bt(e, () => {
				!this.toggle || this.disabled || e.defaultPrevented || (this.selected = !t, this.dispatchEvent(new InputEvent("input", {
					bubbles: !0,
					composed: !0
				})), this.dispatchEvent(new Event("change", { bubbles: !0 })));
			});
		});
	}
	willUpdate() {
		this.href && (this.disabled = !1, this.softDisabled = !1);
	}
	render() {
		let e = this.href ? Et`div` : Et`button`, { ariaLabel: t, ariaHasPopup: n, ariaExpanded: r } = this, i = t && this.ariaLabelSelected, a = this.toggle ? this.selected : E, o = E;
		return this.href || (o = i && this.selected ? this.ariaLabelSelected : t), Ot`<${e}
        class="icon-button ${ct(this.getRenderClasses())}"
        id="button"
        aria-label="${o || E}"
        aria-haspopup="${!this.href && n || E}"
        aria-expanded="${!this.href && r || E}"
        aria-pressed="${a}"
        aria-disabled=${!this.href && this.softDisabled || E}
        ?disabled="${!this.href && this.disabled}">
        ${this.renderFocusRing()}
        ${this.renderRipple()}
        ${this.selected ? E : this.renderIcon()}
        ${this.selected ? this.renderSelectedIcon() : E}
        ${this.href ? this.renderLink() : this.renderTouchTarget()}
  </${e}>`;
	}
	renderLink() {
		let { ariaLabel: e } = this;
		return w`
      <a
        class="link"
        id="link"
        href="${this.href}"
        download="${this.download || E}"
        target="${this.target || E}"
        aria-label="${e || E}">
        ${this.renderTouchTarget()}
      </a>
    `;
	}
	getRenderClasses() {
		return {
			"flip-icon": this.flipIcon,
			selected: this.toggle && this.selected
		};
	}
	renderIcon() {
		return w`<span class="icon"><slot></slot></span>`;
	}
	renderSelectedIcon() {
		return w`<span class="icon icon--selected"
      ><slot name="selected"><slot></slot></slot
    ></span>`;
	}
	renderTouchTarget() {
		return w`<span class="touch"></span>`;
	}
	renderFocusRing() {
		return w`<md-focus-ring
      part="focus-ring"
      for=${this.href ? "link" : "button"}></md-focus-ring>`;
	}
	renderRipple() {
		let e = !this.href && (this.disabled || this.softDisabled);
		return w`<md-ripple
      for=${this.href ? "link" : E}
      ?disabled="${e}"></md-ripple>`;
	}
	connectedCallback() {
		this.flipIcon = Rt(this, this.flipIconInRtl), super.connectedCallback();
	}
};
I.shadowRootOptions = {
	mode: "open",
	delegatesFocus: !0
}, k([j({
	type: Boolean,
	attribute: "soft-disabled",
	reflect: !0
})], I.prototype, "softDisabled", void 0), k([j({
	type: Boolean,
	attribute: "flip-icon-in-rtl"
})], I.prototype, "flipIconInRtl", void 0), k([j()], I.prototype, "href", void 0), k([j()], I.prototype, "download", void 0), k([j()], I.prototype, "target", void 0), k([j({ attribute: "aria-label-selected" })], I.prototype, "ariaLabelSelected", void 0), k([j({ type: Boolean })], I.prototype, "toggle", void 0), k([j({
	type: Boolean,
	reflect: !0
})], I.prototype, "selected", void 0), k([M()], I.prototype, "flipIcon", void 0);
// node_modules/@material/web/iconbutton/internal/shared-styles.cssresult.js
var Zt = d`:host{display:inline-flex;outline:none;-webkit-tap-highlight-color:rgba(0,0,0,0);height:var(--_container-height);width:var(--_container-width);justify-content:center}:host([touch-target=wrapper]){margin:max(0px,(48px - var(--_container-height))/2) max(0px,(48px - var(--_container-width))/2)}md-focus-ring{--md-focus-ring-shape-start-start: var(--_container-shape-start-start);--md-focus-ring-shape-start-end: var(--_container-shape-start-end);--md-focus-ring-shape-end-end: var(--_container-shape-end-end);--md-focus-ring-shape-end-start: var(--_container-shape-end-start)}:host(:is([disabled],[soft-disabled])){pointer-events:none}.icon-button{place-items:center;background:none;border:none;box-sizing:border-box;cursor:pointer;display:flex;place-content:center;outline:none;padding:0;position:relative;text-decoration:none;user-select:none;z-index:0;flex:1;border-start-start-radius:var(--_container-shape-start-start);border-start-end-radius:var(--_container-shape-start-end);border-end-start-radius:var(--_container-shape-end-start);border-end-end-radius:var(--_container-shape-end-end)}.icon ::slotted(*){font-size:var(--_icon-size);height:var(--_icon-size);width:var(--_icon-size);font-weight:inherit}md-ripple{z-index:-1;border-start-start-radius:var(--_container-shape-start-start);border-start-end-radius:var(--_container-shape-start-end);border-end-start-radius:var(--_container-shape-end-start);border-end-end-radius:var(--_container-shape-end-end)}.flip-icon .icon{transform:scaleX(-1)}.icon{display:inline-flex}.link{display:grid;height:100%;outline:none;place-items:center;position:absolute;width:100%}.touch{position:absolute;height:max(48px,100%);width:max(48px,100%)}:host([touch-target=none]) .touch{display:none}@media(forced-colors: active){:host(:is([disabled],[soft-disabled])){--_disabled-icon-color: GrayText;--_disabled-icon-opacity: 1}}
`;
Zt.styleSheet;
// node_modules/@material/web/iconbutton/internal/standard-styles.cssresult.js
var Qt = d`:host{--_disabled-icon-color: var(--md-icon-button-disabled-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-icon-opacity: var(--md-icon-button-disabled-icon-opacity, 0.38);--_icon-size: var(--md-icon-button-icon-size, 24px);--_selected-focus-icon-color: var(--md-icon-button-selected-focus-icon-color, var(--md-sys-color-primary, #6750a4));--_selected-hover-icon-color: var(--md-icon-button-selected-hover-icon-color, var(--md-sys-color-primary, #6750a4));--_selected-hover-state-layer-color: var(--md-icon-button-selected-hover-state-layer-color, var(--md-sys-color-primary, #6750a4));--_selected-hover-state-layer-opacity: var(--md-icon-button-selected-hover-state-layer-opacity, 0.08);--_selected-icon-color: var(--md-icon-button-selected-icon-color, var(--md-sys-color-primary, #6750a4));--_selected-pressed-icon-color: var(--md-icon-button-selected-pressed-icon-color, var(--md-sys-color-primary, #6750a4));--_selected-pressed-state-layer-color: var(--md-icon-button-selected-pressed-state-layer-color, var(--md-sys-color-primary, #6750a4));--_selected-pressed-state-layer-opacity: var(--md-icon-button-selected-pressed-state-layer-opacity, 0.12);--_state-layer-height: var(--md-icon-button-state-layer-height, 40px);--_state-layer-shape: var(--md-icon-button-state-layer-shape, var(--md-sys-shape-corner-full, 9999px));--_state-layer-width: var(--md-icon-button-state-layer-width, 40px);--_focus-icon-color: var(--md-icon-button-focus-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_hover-icon-color: var(--md-icon-button-hover-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_hover-state-layer-color: var(--md-icon-button-hover-state-layer-color, var(--md-sys-color-on-surface-variant, #49454f));--_hover-state-layer-opacity: var(--md-icon-button-hover-state-layer-opacity, 0.08);--_icon-color: var(--md-icon-button-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_pressed-icon-color: var(--md-icon-button-pressed-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_pressed-state-layer-color: var(--md-icon-button-pressed-state-layer-color, var(--md-sys-color-on-surface-variant, #49454f));--_pressed-state-layer-opacity: var(--md-icon-button-pressed-state-layer-opacity, 0.12);--_container-shape-start-start: 0;--_container-shape-start-end: 0;--_container-shape-end-end: 0;--_container-shape-end-start: 0;--_container-height: 0;--_container-width: 0;height:var(--_state-layer-height);width:var(--_state-layer-width)}:host([touch-target=wrapper]){margin:max(0px,(48px - var(--_state-layer-height))/2) max(0px,(48px - var(--_state-layer-width))/2)}md-focus-ring{--md-focus-ring-shape-start-start: var(--_state-layer-shape);--md-focus-ring-shape-start-end: var(--_state-layer-shape);--md-focus-ring-shape-end-end: var(--_state-layer-shape);--md-focus-ring-shape-end-start: var(--_state-layer-shape)}.standard{background-color:rgba(0,0,0,0);color:var(--_icon-color);--md-ripple-hover-color: var(--_hover-state-layer-color);--md-ripple-hover-opacity: var(--_hover-state-layer-opacity);--md-ripple-pressed-color: var(--_pressed-state-layer-color);--md-ripple-pressed-opacity: var(--_pressed-state-layer-opacity)}.standard:hover{color:var(--_hover-icon-color)}.standard:focus{color:var(--_focus-icon-color)}.standard:active{color:var(--_pressed-icon-color)}.standard:is(:disabled,[aria-disabled=true]){color:var(--_disabled-icon-color)}md-ripple{border-radius:var(--_state-layer-shape)}.standard:is(:disabled,[aria-disabled=true]){opacity:var(--_disabled-icon-opacity)}.selected:not(:disabled,[aria-disabled=true]){color:var(--_selected-icon-color)}.selected:not(:disabled,[aria-disabled=true]):hover{color:var(--_selected-hover-icon-color)}.selected:not(:disabled,[aria-disabled=true]):focus{color:var(--_selected-focus-icon-color)}.selected:not(:disabled,[aria-disabled=true]):active{color:var(--_selected-pressed-icon-color)}.selected{--md-ripple-hover-color: var(--_selected-hover-state-layer-color);--md-ripple-hover-opacity: var(--_selected-hover-state-layer-opacity);--md-ripple-pressed-color: var(--_selected-pressed-state-layer-color);--md-ripple-pressed-opacity: var(--_selected-pressed-state-layer-opacity)}
`;
Qt.styleSheet;
// node_modules/@material/web/iconbutton/icon-button.js
var $t = class extends I {
	getRenderClasses() {
		return {
			...super.getRenderClasses(),
			standard: !0
		};
	}
};
$t.styles = [Zt, Qt], $t = k([A("md-icon-button")], $t);
// node_modules/@material/web/elevation/internal/elevation.js
var en = class extends D {
	connectedCallback() {
		super.connectedCallback(), this.setAttribute("aria-hidden", "true");
	}
	render() {
		return w`<span class="shadow"></span>`;
	}
}, tn = d`:host,.shadow,.shadow::before,.shadow::after{border-radius:inherit;inset:0;position:absolute;transition-duration:inherit;transition-property:inherit;transition-timing-function:inherit}:host{display:flex;pointer-events:none;transition-property:box-shadow,opacity}.shadow::before,.shadow::after{content:"";transition-property:box-shadow,opacity;--_level: var(--md-elevation-level, 0);--_shadow-color: var(--md-elevation-shadow-color, var(--md-sys-color-shadow, #000))}.shadow::before{box-shadow:0px calc(1px*(clamp(0,var(--_level),1) + clamp(0,var(--_level) - 3,1) + 2*clamp(0,var(--_level) - 4,1))) calc(1px*(2*clamp(0,var(--_level),1) + clamp(0,var(--_level) - 2,1) + clamp(0,var(--_level) - 4,1))) 0px var(--_shadow-color);opacity:.3}.shadow::after{box-shadow:0px calc(1px*(clamp(0,var(--_level),1) + clamp(0,var(--_level) - 1,1) + 2*clamp(0,var(--_level) - 2,3))) calc(1px*(3*clamp(0,var(--_level),2) + 2*clamp(0,var(--_level) - 2,3))) calc(1px*(clamp(0,var(--_level),4) + 2*clamp(0,var(--_level) - 4,1))) var(--_shadow-color);opacity:.15}
`;
tn.styleSheet;
// node_modules/@material/web/elevation/elevation.js
var nn = class extends en {};
nn.styles = [tn], nn = k([A("md-elevation")], nn);
// node_modules/lit-html/directives/style-map.js
var rn = "important", an = " !" + rn, on = We(class extends Ge {
	constructor(e) {
		if (super(e), e.type !== Ue.ATTRIBUTE || e.name !== "style" || e.strings?.length > 2) throw Error("The `styleMap` directive must be used in the `style` attribute and must be the only part in the attribute.");
	}
	render(e) {
		return Object.keys(e).reduce((t, n) => {
			let r = e[n];
			return r == null ? t : t + `${n = n.includes("-") ? n : n.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g, "-$&").toLowerCase()}:${r};`;
		}, "");
	}
	update(e, [t]) {
		let { style: n } = e.element;
		if (this.ft === void 0) return this.ft = new Set(Object.keys(t)), this.render(t);
		for (let e of this.ft) t[e] ?? (this.ft.delete(e), e.includes("-") ? n.removeProperty(e) : n[e] = null);
		for (let e in t) {
			let r = t[e];
			if (r != null) {
				this.ft.add(e);
				let t = typeof r == "string" && r.endsWith(an);
				e.includes("-") || t ? n.setProperty(e, t ? r.slice(0, -11) : r, t ? rn : "") : n[e] = r;
			}
		}
		return T;
	}
});
// node_modules/@material/web/list/internal/list-navigation-helpers.js
function sn(e, t = L) {
	let n = un(e, t);
	return n && (n.tabIndex = 0, n.focus()), n;
}
function cn(e, t = L) {
	let n = dn(e, t);
	return n && (n.tabIndex = 0, n.focus()), n;
}
function ln(e, t = L) {
	for (let n = 0; n < e.length; n++) {
		let r = e[n];
		if (r.tabIndex === 0 && t(r)) return {
			item: r,
			index: n
		};
	}
	return null;
}
function un(e, t = L) {
	for (let n of e) if (t(n)) return n;
	return null;
}
function dn(e, t = L) {
	for (let n = e.length - 1; n >= 0; n--) {
		let r = e[n];
		if (t(r)) return r;
	}
	return null;
}
function fn(e, t, n = L, r = !0) {
	for (let i = 1; i < e.length; i++) {
		let a = (i + t) % e.length;
		if (a < t && !r) return null;
		let o = e[a];
		if (n(o)) return o;
	}
	return e[t] ? e[t] : null;
}
function pn(e, t, n = L, r = !0) {
	for (let i = 1; i < e.length; i++) {
		let a = (t - i + e.length) % e.length;
		if (a > t && !r) return null;
		let o = e[a];
		if (n(o)) return o;
	}
	return e[t] ? e[t] : null;
}
function mn(e, t, n = L, r = !0) {
	if (t) {
		let i = fn(e, t.index, n, r);
		return i && (i.tabIndex = 0, i.focus()), i;
	}
	return sn(e, n);
}
function hn(e, t, n = L, r = !0) {
	if (t) {
		let i = pn(e, t.index, n, r);
		return i && (i.tabIndex = 0, i.focus()), i;
	}
	return cn(e, n);
}
function L(e) {
	return !e.disabled;
}
// node_modules/@material/web/list/internal/list-controller.js
var R = {
	ArrowDown: "ArrowDown",
	ArrowLeft: "ArrowLeft",
	ArrowUp: "ArrowUp",
	ArrowRight: "ArrowRight",
	Home: "Home",
	End: "End"
}, gn = class {
	constructor(e) {
		this.handleKeydown = (e) => {
			let t = e.key;
			if (e.defaultPrevented || !this.isNavigableKey(t)) return;
			let n = this.items;
			if (!n.length) return;
			let r = ln(n, this.isActivatable);
			e.preventDefault();
			let i = this.isRtl(), a = i ? R.ArrowRight : R.ArrowLeft, o = i ? R.ArrowLeft : R.ArrowRight, s = null;
			switch (t) {
				case R.ArrowDown:
				case o:
					s = mn(n, r, this.isActivatable, this.wrapNavigation());
					break;
				case R.ArrowUp:
				case a:
					s = hn(n, r, this.isActivatable, this.wrapNavigation());
					break;
				case R.Home:
					s = sn(n, this.isActivatable);
					break;
				case R.End: s = cn(n, this.isActivatable);
			}
			s && r && r.item !== s && (r.item.tabIndex = -1);
		}, this.onDeactivateItems = () => {
			let e = this.items;
			for (let t of e) this.deactivateItem(t);
		}, this.onRequestActivation = (e) => {
			this.onDeactivateItems();
			let t = e.target;
			this.activateItem(t), t.focus();
		}, this.onSlotchange = () => {
			let e = this.items, t = !1;
			for (let n of e) !n.disabled && n.tabIndex > -1 && !t ? (t = !0, n.tabIndex = 0) : n.tabIndex = -1;
			if (t) return;
			let n = un(e, this.isActivatable);
			n && (n.tabIndex = 0);
		};
		let { isItem: t, getPossibleItems: n, isRtl: r, deactivateItem: i, activateItem: a, isNavigableKey: o, isActivatable: s, wrapNavigation: c } = e;
		this.isItem = t, this.getPossibleItems = n, this.isRtl = r, this.deactivateItem = i, this.activateItem = a, this.isNavigableKey = o, this.isActivatable = s, this.wrapNavigation = c ?? (() => !0);
	}
	get items() {
		let e = this.getPossibleItems(), t = [];
		for (let n of e) {
			if (this.isItem(n)) {
				t.push(n);
				continue;
			}
			let e = n.item;
			e && this.isItem(e) && t.push(e);
		}
		return t;
	}
	activateNextItem() {
		let e = this.items, t = ln(e, this.isActivatable);
		return t && (t.item.tabIndex = -1), mn(e, t, this.isActivatable, this.wrapNavigation());
	}
	activatePreviousItem() {
		let e = this.items, t = ln(e, this.isActivatable);
		return t && (t.item.tabIndex = -1), hn(e, t, this.isActivatable, this.wrapNavigation());
	}
};
// node_modules/@material/web/menu/internal/controllers/shared.js
function _n(e, t) {
	return new CustomEvent("close-menu", {
		bubbles: !0,
		composed: !0,
		detail: {
			initiator: e,
			reason: t,
			itemPath: [e]
		}
	});
}
var vn = _n, yn = {
	SPACE: "Space",
	ENTER: "Enter"
}, bn = {
	CLICK_SELECTION: "click-selection",
	KEYDOWN: "keydown"
}, xn = {
	ESCAPE: "Escape",
	SPACE: yn.SPACE,
	ENTER: yn.ENTER
};
function Sn(e) {
	return Object.values(xn).some((t) => t === e);
}
function Cn(e, t) {
	let n = new Event("md-contains", {
		bubbles: !0,
		composed: !0
	}), r = [], i = (e) => {
		r = e.composedPath();
	};
	return t.addEventListener("md-contains", i), e.dispatchEvent(n), t.removeEventListener("md-contains", i), r.length > 0;
}
var wn = {
	NONE: "none",
	LIST_ROOT: "list-root",
	FIRST_ITEM: "first-item",
	LAST_ITEM: "last-item"
}, Tn = {
	END_START: "end-start",
	END_END: "end-end",
	START_START: "start-start",
	START_END: "start-end"
}, En = class {
	constructor(e, t) {
		this.host = e, this.getProperties = t, this.surfaceStylesInternal = { display: "none" }, this.lastValues = { isOpen: !1 }, this.host.addController(this);
	}
	get surfaceStyles() {
		return this.surfaceStylesInternal;
	}
	async position() {
		let { surfaceEl: e, anchorEl: t, anchorCorner: n, surfaceCorner: r, positioning: i, xOffset: a, yOffset: o, disableBlockFlip: s, disableInlineFlip: c, repositionStrategy: l } = this.getProperties(), u = n.toLowerCase().trim(), d = r.toLowerCase().trim();
		if (!e || !t) return;
		let f = window.innerWidth, p = window.innerHeight, m = document.createElement("div");
		m.style.opacity = "0", m.style.position = "fixed", m.style.display = "block", m.style.inset = "0", document.body.appendChild(m);
		let h = m.getBoundingClientRect();
		m.remove();
		let g = window.innerHeight - h.bottom, ee = window.innerWidth - h.right;
		this.surfaceStylesInternal = {
			display: "block",
			opacity: "0"
		}, this.host.requestUpdate(), await this.host.updateComplete, e.popover && e.isConnected && e.showPopover();
		let _ = e.getSurfacePositionClientRect ? e.getSurfacePositionClientRect() : e.getBoundingClientRect(), te = t.getSurfacePositionClientRect ? t.getSurfacePositionClientRect() : t.getBoundingClientRect(), [ne, re] = d.split("-"), [ie, ae] = u.split("-"), v = getComputedStyle(e).direction === "ltr", { blockInset: y, blockOutOfBoundsCorrection: b, surfaceBlockProperty: oe } = this.calculateBlock({
			surfaceRect: _,
			anchorRect: te,
			anchorBlock: ie,
			surfaceBlock: ne,
			yOffset: o,
			positioning: i,
			windowInnerHeight: p,
			blockScrollbarHeight: g
		});
		if (b && !s) {
			let e = ne === "start" ? "end" : "start", t = ie === "start" ? "end" : "start", n = this.calculateBlock({
				surfaceRect: _,
				anchorRect: te,
				anchorBlock: t,
				surfaceBlock: e,
				yOffset: o,
				positioning: i,
				windowInnerHeight: p,
				blockScrollbarHeight: g
			});
			b > n.blockOutOfBoundsCorrection && (y = n.blockInset, b = n.blockOutOfBoundsCorrection, oe = n.surfaceBlockProperty);
		}
		let { inlineInset: x, inlineOutOfBoundsCorrection: S, surfaceInlineProperty: se } = this.calculateInline({
			surfaceRect: _,
			anchorRect: te,
			anchorInline: ae,
			surfaceInline: re,
			xOffset: a,
			positioning: i,
			isLTR: v,
			windowInnerWidth: f,
			inlineScrollbarWidth: ee
		});
		if (S && !c) {
			let e = re === "start" ? "end" : "start", t = ae === "start" ? "end" : "start", n = this.calculateInline({
				surfaceRect: _,
				anchorRect: te,
				anchorInline: t,
				surfaceInline: e,
				xOffset: a,
				positioning: i,
				isLTR: v,
				windowInnerWidth: f,
				inlineScrollbarWidth: ee
			});
			Math.abs(S) > Math.abs(n.inlineOutOfBoundsCorrection) && (x = n.inlineInset, S = n.inlineOutOfBoundsCorrection, se = n.surfaceInlineProperty);
		}
		l === "move" && (y -= b, x -= S), this.surfaceStylesInternal = {
			display: "block",
			opacity: "1",
			[oe]: `${y}px`,
			[se]: `${x}px`
		}, l === "resize" && (b && (this.surfaceStylesInternal.height = `${_.height - b}px`), S && (this.surfaceStylesInternal.width = `${_.width - S}px`)), this.host.requestUpdate();
	}
	calculateBlock(e) {
		let { surfaceRect: t, anchorRect: n, anchorBlock: r, surfaceBlock: i, yOffset: a, positioning: o, windowInnerHeight: s, blockScrollbarHeight: c } = e, l = +(o === "fixed" || o === "document"), u = +(o === "document"), d = +(i === "start"), f = +(i === "end"), p = (r === i ? 0 : 1) * n.height + a, m = d * n.top + f * (s - n.bottom - c), h = d * window.scrollY - f * window.scrollY, g = Math.abs(Math.min(0, s - m - p - t.height));
		return {
			blockInset: l * m + u * h + p,
			blockOutOfBoundsCorrection: g,
			surfaceBlockProperty: i === "start" ? "inset-block-start" : "inset-block-end"
		};
	}
	calculateInline(e) {
		let { isLTR: t, surfaceInline: n, anchorInline: r, anchorRect: i, surfaceRect: a, xOffset: o, positioning: s, windowInnerWidth: c, inlineScrollbarWidth: l } = e, u = +(s === "fixed" || s === "document"), d = +(s === "document"), f = +!!t, p = +!t, m = +(n === "start"), h = +(n === "end"), g = (r === n ? 0 : 1) * i.width + o, ee = m * i.left + h * (c - i.right - l), _ = m * (c - i.right - l) + h * i.left, te = f * ee + p * _, ne = m * window.scrollX - h * window.scrollX, re = h * window.scrollX - m * window.scrollX, ie = f * ne + p * re, ae = Math.abs(Math.min(0, c - te - g - a.width)), v = u * te + g + d * ie, y = n === "start" ? "inset-inline-start" : "inset-inline-end";
		return (s === "document" || s === "fixed") && (y = n === "start" && t || n === "end" && !t ? "left" : "right"), {
			inlineInset: v,
			inlineOutOfBoundsCorrection: ae,
			surfaceInlineProperty: y
		};
	}
	hostUpdate() {
		this.onUpdate();
	}
	hostUpdated() {
		this.onUpdate();
	}
	async onUpdate() {
		let e = this.getProperties(), t = !1;
		for (let [n, r] of Object.entries(e)) if (t ||= r !== this.lastValues[n], t) break;
		let n = this.lastValues.isOpen !== e.isOpen, r = !!e.anchorEl, i = !!e.surfaceEl;
		t && r && i && (this.lastValues.isOpen = e.isOpen, e.isOpen ? (this.lastValues = e, await this.position(), e.onOpen()) : n && (await e.beforeClose(), this.close(), e.onClose()));
	}
	close() {
		this.surfaceStylesInternal = { display: "none" }, this.host.requestUpdate();
		let e = this.getProperties().surfaceEl;
		e?.popover && e?.isConnected && e.hidePopover();
	}
}, z = {
	INDEX: 0,
	ITEM: 1,
	TEXT: 2
}, Dn = class {
	constructor(e) {
		this.getProperties = e, this.typeaheadRecords = [], this.typaheadBuffer = "", this.cancelTypeaheadTimeout = 0, this.isTypingAhead = !1, this.lastActiveRecord = null, this.onKeydown = (e) => {
			this.isTypingAhead ? this.typeahead(e) : this.beginTypeahead(e);
		}, this.endTypeahead = () => {
			this.isTypingAhead = !1, this.typaheadBuffer = "", this.typeaheadRecords = [];
		};
	}
	get items() {
		return this.getProperties().getItems();
	}
	get active() {
		return this.getProperties().active;
	}
	beginTypeahead(e) {
		this.active && (e.code === "Space" || e.code === "Enter" || e.code.startsWith("Arrow") || e.code === "Escape" || (this.isTypingAhead = !0, this.typeaheadRecords = this.items.map((e, t) => [
			t,
			e,
			e.typeaheadText.trim().toLowerCase()
		]), this.lastActiveRecord = this.typeaheadRecords.find((e) => e[z.ITEM].tabIndex === 0) ?? null, this.lastActiveRecord && (this.lastActiveRecord[z.ITEM].tabIndex = -1), this.typeahead(e)));
	}
	typeahead(e) {
		if (e.defaultPrevented) return;
		if (clearTimeout(this.cancelTypeaheadTimeout), e.code === "Enter" || e.code.startsWith("Arrow") || e.code === "Escape") {
			this.endTypeahead(), this.lastActiveRecord && (this.lastActiveRecord[z.ITEM].tabIndex = -1);
			return;
		}
		e.code === "Space" && e.preventDefault(), this.cancelTypeaheadTimeout = setTimeout(this.endTypeahead, this.getProperties().typeaheadBufferTime), this.typaheadBuffer += e.key.toLowerCase();
		let t = this.lastActiveRecord ? this.lastActiveRecord[z.INDEX] : -1, n = this.typeaheadRecords.length, r = (e) => (e[z.INDEX] + n - t) % n, i = this.typeaheadRecords.filter((e) => !e[z.ITEM].disabled && e[z.TEXT].startsWith(this.typaheadBuffer)).sort((e, t) => r(e) - r(t));
		if (i.length === 0) {
			clearTimeout(this.cancelTypeaheadTimeout), this.lastActiveRecord && (this.lastActiveRecord[z.ITEM].tabIndex = -1), this.endTypeahead();
			return;
		}
		let a = this.typaheadBuffer.length === 1, o;
		o = this.lastActiveRecord === i[0] && a ? i[1] ?? i[0] : i[0], this.lastActiveRecord && (this.lastActiveRecord[z.ITEM].tabIndex = -1), this.lastActiveRecord = o, o[z.ITEM].tabIndex = 0, o[z.ITEM].focus();
	}
}, On = /* @__PURE__ */ new Set([
	R.ArrowDown,
	R.ArrowUp,
	R.Home,
	R.End
]), kn = /* @__PURE__ */ new Set([
	R.ArrowLeft,
	R.ArrowRight,
	...On
]);
function An(e = document) {
	let t = e.activeElement;
	for (; t && t?.shadowRoot?.activeElement;) t = t.shadowRoot.activeElement;
	return t;
}
var B = class extends D {
	get openDirection() {
		return this.menuCorner.split("-")[0] === "start" ? "DOWN" : "UP";
	}
	get anchorElement() {
		return this.anchor ? this.getRootNode().querySelector(`#${this.anchor}`) : this.currentAnchorElement;
	}
	set anchorElement(e) {
		this.currentAnchorElement = e, this.requestUpdate("anchorElement");
	}
	constructor() {
		super(), this.anchor = "", this.positioning = "absolute", this.quick = !1, this.hasOverflow = !1, this.open = !1, this.xOffset = 0, this.yOffset = 0, this.noHorizontalFlip = !1, this.noVerticalFlip = !1, this.typeaheadDelay = 200, this.anchorCorner = Tn.END_START, this.menuCorner = Tn.START_START, this.stayOpenOnOutsideClick = !1, this.stayOpenOnFocusout = !1, this.skipRestoreFocus = !1, this.defaultFocus = wn.FIRST_ITEM, this.noNavigationWrap = !1, this.typeaheadActive = !0, this.isSubmenu = !1, this.pointerPath = [], this.isRepositioning = !1, this.openCloseAnimationSignal = lt(), this.listController = new gn({
			isItem: (e) => e.hasAttribute("md-menu-item"),
			getPossibleItems: () => this.slotItems,
			isRtl: () => getComputedStyle(this).direction === "rtl",
			deactivateItem: (e) => {
				e.selected = !1, e.tabIndex = -1;
			},
			activateItem: (e) => {
				e.selected = !0, e.tabIndex = 0;
			},
			isNavigableKey: (e) => this.isSubmenu ? e === (getComputedStyle(this).direction === "rtl" ? R.ArrowLeft : R.ArrowRight) || On.has(e) : kn.has(e),
			wrapNavigation: () => !this.noNavigationWrap
		}), this.lastFocusedElement = null, this.typeaheadController = new Dn(() => ({
			getItems: () => this.items,
			typeaheadBufferTime: this.typeaheadDelay,
			active: this.typeaheadActive
		})), this.currentAnchorElement = null, this.internals = this.attachInternals(), this.menuPositionController = new En(this, () => ({
			anchorCorner: this.anchorCorner,
			surfaceCorner: this.menuCorner,
			surfaceEl: this.surfaceEl,
			anchorEl: this.anchorElement,
			positioning: this.positioning === "popover" ? "document" : this.positioning,
			isOpen: this.open,
			xOffset: this.xOffset,
			yOffset: this.yOffset,
			disableBlockFlip: this.noVerticalFlip,
			disableInlineFlip: this.noHorizontalFlip,
			onOpen: this.onOpened,
			beforeClose: this.beforeClose,
			onClose: this.onClosed,
			repositionStrategy: this.hasOverflow && this.positioning !== "popover" ? "move" : "resize"
		})), this.onWindowResize = () => {
			this.isRepositioning || this.positioning !== "document" && this.positioning !== "fixed" && this.positioning !== "popover" || (this.isRepositioning = !0, this.reposition(), this.isRepositioning = !1);
		}, this.handleFocusout = async (e) => {
			let t = this.anchorElement;
			if (this.stayOpenOnFocusout || !this.open || this.pointerPath.includes(t)) return;
			if (e.relatedTarget) {
				if (Cn(e.relatedTarget, this) || this.pointerPath.length !== 0 && Cn(e.relatedTarget, t)) return;
			} else if (this.pointerPath.includes(this)) return;
			let n = this.skipRestoreFocus;
			this.skipRestoreFocus = !0, this.close(), await this.updateComplete, this.skipRestoreFocus = n;
		}, this.onOpened = async () => {
			this.lastFocusedElement = An();
			let e = this.items, t = ln(e);
			t && this.defaultFocus !== wn.NONE && (t.item.tabIndex = -1);
			let n = !this.quick;
			switch (this.quick ? this.dispatchEvent(new Event("opening")) : n = !!await this.animateOpen(), this.defaultFocus) {
				case wn.FIRST_ITEM:
					let t = un(e);
					t && (t.tabIndex = 0, t.focus(), await t.updateComplete);
					break;
				case wn.LAST_ITEM:
					let n = dn(e);
					n && (n.tabIndex = 0, n.focus(), await n.updateComplete);
					break;
				case wn.LIST_ROOT:
					this.focus();
					break;
				default:
				case wn.NONE:
			}
			n || this.dispatchEvent(new Event("opened"));
		}, this.beforeClose = async () => {
			this.open = !1, this.skipRestoreFocus || this.lastFocusedElement?.focus?.(), this.quick || await this.animateClose();
		}, this.onClosed = () => {
			this.quick && (this.dispatchEvent(new Event("closing")), this.dispatchEvent(new Event("closed")));
		}, this.onWindowPointerdown = (e) => {
			this.pointerPath = e.composedPath();
		}, this.onDocumentClick = (e) => {
			if (!this.open) return;
			let t = e.composedPath();
			this.stayOpenOnOutsideClick || t.includes(this) || t.includes(this.anchorElement) || (this.open = !1);
		}, this.internals.role = "menu", this.addEventListener("keydown", this.handleKeydown), this.addEventListener("keydown", this.captureKeydown, { capture: !0 }), this.addEventListener("focusout", this.handleFocusout);
	}
	get items() {
		return this.listController.items;
	}
	willUpdate(e) {
		e.has("open") && (this.open ? this.removeAttribute("aria-hidden") : this.setAttribute("aria-hidden", "true"));
	}
	update(e) {
		e.has("open") && (this.open ? this.setUpGlobalEventListeners() : this.cleanUpGlobalEventListeners()), e.has("positioning") && this.positioning === "popover" && !this.showPopover && (this.positioning = "fixed"), super.update(e);
	}
	connectedCallback() {
		super.connectedCallback(), this.open && this.setUpGlobalEventListeners();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.cleanUpGlobalEventListeners();
	}
	getBoundingClientRect() {
		return this.surfaceEl ? this.surfaceEl.getBoundingClientRect() : super.getBoundingClientRect();
	}
	getClientRects() {
		return this.surfaceEl ? this.surfaceEl.getClientRects() : super.getClientRects();
	}
	render() {
		return this.renderSurface();
	}
	renderSurface() {
		return w`
      <div
        class="menu ${ct(this.getSurfaceClasses())}"
        style=${on(this.menuPositionController.surfaceStyles)}
        popover=${this.positioning === "popover" ? "manual" : E}>
        ${this.renderElevation()}
        <div class="items">
          <div class="item-padding"> ${this.renderMenuItems()} </div>
        </div>
      </div>
    `;
	}
	renderMenuItems() {
		return w`<slot
      @close-menu=${this.onCloseMenu}
      @deactivate-items=${this.onDeactivateItems}
      @request-activation=${this.onRequestActivation}
      @deactivate-typeahead=${this.handleDeactivateTypeahead}
      @activate-typeahead=${this.handleActivateTypeahead}
      @stay-open-on-focusout=${this.handleStayOpenOnFocusout}
      @close-on-focusout=${this.handleCloseOnFocusout}
      @slotchange=${this.listController.onSlotchange}></slot>`;
	}
	renderElevation() {
		return w`<md-elevation part="elevation"></md-elevation>`;
	}
	getSurfaceClasses() {
		return {
			open: this.open,
			fixed: this.positioning === "fixed",
			"has-overflow": this.hasOverflow
		};
	}
	captureKeydown(e) {
		e.target === this && !e.defaultPrevented && Sn(e.code) && (e.preventDefault(), this.close()), this.typeaheadController.onKeydown(e);
	}
	async animateOpen() {
		let e = this.surfaceEl, t = this.slotEl;
		if (!e || !t) return !0;
		let n = this.openDirection;
		this.dispatchEvent(new Event("opening")), e.classList.toggle("animating", !0);
		let r = this.openCloseAnimationSignal.start(), i = e.offsetHeight, a = n === "UP", o = this.items, s = 250 / o.length, c = e.animate([{ height: "0px" }, { height: `${i}px` }], {
			duration: 500,
			easing: P.EMPHASIZED
		}), l = t.animate([{ transform: a ? `translateY(-${i}px)` : "" }, { transform: "" }], {
			duration: 500,
			easing: P.EMPHASIZED
		}), u = e.animate([{ opacity: 0 }, { opacity: 1 }], 50), d = [];
		for (let e = 0; e < o.length; e++) {
			let t = o[a ? o.length - 1 - e : e], n = t.animate([{ opacity: 0 }, { opacity: 1 }], {
				duration: 250,
				delay: s * e
			});
			t.classList.toggle("md-menu-hidden", !0), n.addEventListener("finish", () => {
				t.classList.toggle("md-menu-hidden", !1);
			}), d.push([t, n]);
		}
		let f = (e) => {}, p = new Promise((e) => {
			f = e;
		});
		return r.addEventListener("abort", () => {
			c.cancel(), l.cancel(), u.cancel(), d.forEach(([e, t]) => {
				e.classList.toggle("md-menu-hidden", !1), t.cancel();
			}), f(!0);
		}), c.addEventListener("finish", () => {
			e.classList.toggle("animating", !1), this.openCloseAnimationSignal.finish(), f(!1);
		}), await p;
	}
	animateClose() {
		let e, t = new Promise((t) => {
			e = t;
		}), n = this.surfaceEl, r = this.slotEl;
		if (!n || !r) return e(!1), t;
		let i = this.openDirection === "UP";
		this.dispatchEvent(new Event("closing")), n.classList.toggle("animating", !0);
		let a = this.openCloseAnimationSignal.start(), o = n.offsetHeight, s = this.items, c = 50 / s.length, l = n.animate([{ height: `${o}px` }, { height: `${o * .35}px` }], {
			duration: 150,
			easing: P.EMPHASIZED_ACCELERATE
		}), u = r.animate([{ transform: "" }, { transform: i ? `translateY(-${o * .65}px)` : "" }], {
			duration: 150,
			easing: P.EMPHASIZED_ACCELERATE
		}), d = n.animate([{ opacity: 1 }, { opacity: 0 }], {
			duration: 50,
			delay: 100
		}), f = [];
		for (let e = 0; e < s.length; e++) {
			let t = s[i ? e : s.length - 1 - e], n = t.animate([{ opacity: 1 }, { opacity: 0 }], {
				duration: 50,
				delay: 50 + c * e
			});
			n.addEventListener("finish", () => {
				t.classList.toggle("md-menu-hidden", !0);
			}), f.push([t, n]);
		}
		return a.addEventListener("abort", () => {
			l.cancel(), u.cancel(), d.cancel(), f.forEach(([e, t]) => {
				t.cancel(), e.classList.toggle("md-menu-hidden", !1);
			}), e(!1);
		}), l.addEventListener("finish", () => {
			n.classList.toggle("animating", !1), f.forEach(([e]) => {
				e.classList.toggle("md-menu-hidden", !1);
			}), this.openCloseAnimationSignal.finish(), this.dispatchEvent(new Event("closed")), e(!0);
		}), t;
	}
	handleKeydown(e) {
		this.pointerPath = [], this.listController.handleKeydown(e);
	}
	setUpGlobalEventListeners() {
		document.addEventListener("click", this.onDocumentClick, { capture: !0 }), window.addEventListener("pointerdown", this.onWindowPointerdown), document.addEventListener("resize", this.onWindowResize, { passive: !0 }), window.addEventListener("resize", this.onWindowResize, { passive: !0 });
	}
	cleanUpGlobalEventListeners() {
		document.removeEventListener("click", this.onDocumentClick, { capture: !0 }), window.removeEventListener("pointerdown", this.onWindowPointerdown), document.removeEventListener("resize", this.onWindowResize), window.removeEventListener("resize", this.onWindowResize);
	}
	onCloseMenu() {
		this.close();
	}
	onDeactivateItems(e) {
		e.stopPropagation(), this.listController.onDeactivateItems();
	}
	onRequestActivation(e) {
		e.stopPropagation(), this.listController.onRequestActivation(e);
	}
	handleDeactivateTypeahead(e) {
		e.stopPropagation(), this.typeaheadActive = !1;
	}
	handleActivateTypeahead(e) {
		e.stopPropagation(), this.typeaheadActive = !0;
	}
	handleStayOpenOnFocusout(e) {
		e.stopPropagation(), this.stayOpenOnFocusout = !0;
	}
	handleCloseOnFocusout(e) {
		e.stopPropagation(), this.stayOpenOnFocusout = !1;
	}
	close() {
		this.open = !1, this.slotItems.forEach((e) => {
			e.close?.();
		});
	}
	show() {
		this.open = !0;
	}
	activateNextItem() {
		return this.listController.activateNextItem() ?? null;
	}
	activatePreviousItem() {
		return this.listController.activatePreviousItem() ?? null;
	}
	reposition() {
		this.open && this.menuPositionController.position();
	}
};
k([N(".menu")], B.prototype, "surfaceEl", void 0), k([N("slot")], B.prototype, "slotEl", void 0), k([j()], B.prototype, "anchor", void 0), k([j()], B.prototype, "positioning", void 0), k([j({ type: Boolean })], B.prototype, "quick", void 0), k([j({
	type: Boolean,
	attribute: "has-overflow"
})], B.prototype, "hasOverflow", void 0), k([j({
	type: Boolean,
	reflect: !0
})], B.prototype, "open", void 0), k([j({
	type: Number,
	attribute: "x-offset"
})], B.prototype, "xOffset", void 0), k([j({
	type: Number,
	attribute: "y-offset"
})], B.prototype, "yOffset", void 0), k([j({
	type: Boolean,
	attribute: "no-horizontal-flip"
})], B.prototype, "noHorizontalFlip", void 0), k([j({
	type: Boolean,
	attribute: "no-vertical-flip"
})], B.prototype, "noVerticalFlip", void 0), k([j({
	type: Number,
	attribute: "typeahead-delay"
})], B.prototype, "typeaheadDelay", void 0), k([j({ attribute: "anchor-corner" })], B.prototype, "anchorCorner", void 0), k([j({ attribute: "menu-corner" })], B.prototype, "menuCorner", void 0), k([j({
	type: Boolean,
	attribute: "stay-open-on-outside-click"
})], B.prototype, "stayOpenOnOutsideClick", void 0), k([j({
	type: Boolean,
	attribute: "stay-open-on-focusout"
})], B.prototype, "stayOpenOnFocusout", void 0), k([j({
	type: Boolean,
	attribute: "skip-restore-focus"
})], B.prototype, "skipRestoreFocus", void 0), k([j({ attribute: "default-focus" })], B.prototype, "defaultFocus", void 0), k([j({
	type: Boolean,
	attribute: "no-navigation-wrap"
})], B.prototype, "noNavigationWrap", void 0), k([Qe({ flatten: !0 })], B.prototype, "slotItems", void 0), k([M()], B.prototype, "typeaheadActive", void 0);
// node_modules/@material/web/menu/internal/menu-styles.cssresult.js
var jn = d`:host{--md-elevation-level: var(--md-menu-container-elevation, 2);--md-elevation-shadow-color: var(--md-menu-container-shadow-color, var(--md-sys-color-shadow, #000));min-width:112px;color:unset;display:contents}md-focus-ring{--md-focus-ring-shape: var(--md-menu-container-shape, var(--md-sys-shape-corner-extra-small, 4px))}.menu{border-radius:var(--md-menu-container-shape, var(--md-sys-shape-corner-extra-small, 4px));display:none;inset:auto;border:none;padding:0px;overflow:visible;background-color:rgba(0,0,0,0);color:inherit;opacity:0;z-index:20;position:absolute;user-select:none;max-height:inherit;height:inherit;min-width:inherit;max-width:inherit;scrollbar-width:inherit}.menu::backdrop{display:none}.fixed{position:fixed}.items{display:block;list-style-type:none;margin:0;outline:none;box-sizing:border-box;background-color:var(--md-menu-container-color, var(--md-sys-color-surface-container, #f3edf7));height:inherit;max-height:inherit;overflow:auto;min-width:inherit;max-width:inherit;border-radius:inherit;scrollbar-width:inherit}.item-padding{padding-block:var(--md-menu-top-space, 8px) var(--md-menu-bottom-space, 8px)}.has-overflow:not([popover]) .items{overflow:visible}.has-overflow.animating .items,.animating .items{overflow:hidden}.has-overflow.animating .items{pointer-events:none}.animating ::slotted(.md-menu-hidden){opacity:0}slot{display:block;height:inherit;max-height:inherit}::slotted(:is(md-divider,[role=separator])){margin:8px 0}@media(forced-colors: active){.menu{border-style:solid;border-color:CanvasText;border-width:1px}}
`;
jn.styleSheet;
// node_modules/@material/web/menu/menu.js
var Mn = class extends B {};
Mn.styles = [jn], Mn = k([A("md-menu")], Mn);
// node_modules/@material/web/labs/item/internal/item.js
var Nn = class extends D {
	constructor() {
		super(...arguments), this.multiline = !1;
	}
	render() {
		return w`
      <slot name="container"></slot>
      <slot class="non-text" name="start"></slot>
      <div class="text">
        <slot name="overline" @slotchange=${this.handleTextSlotChange}></slot>
        <slot
          class="default-slot"
          @slotchange=${this.handleTextSlotChange}></slot>
        <slot name="headline" @slotchange=${this.handleTextSlotChange}></slot>
        <slot
          name="supporting-text"
          @slotchange=${this.handleTextSlotChange}></slot>
      </div>
      <slot class="non-text" name="trailing-supporting-text"></slot>
      <slot class="non-text" name="end"></slot>
    `;
	}
	handleTextSlotChange() {
		let e = !1, t = 0;
		for (let n of this.textSlots) if (Pn(n) && (t += 1), t > 1) {
			e = !0;
			break;
		}
		this.multiline = e;
	}
};
k([j({
	type: Boolean,
	reflect: !0
})], Nn.prototype, "multiline", void 0), k([Ze(".text slot")], Nn.prototype, "textSlots", void 0);
function Pn(e) {
	for (let t of e.assignedNodes({ flatten: !0 })) {
		let e = t.nodeType === Node.ELEMENT_NODE, n = t.nodeType === Node.TEXT_NODE && t.textContent?.match(/\S/);
		if (e || n) return !0;
	}
	return !1;
}
// node_modules/@material/web/labs/item/internal/item-styles.cssresult.js
var Fn = d`:host{color:var(--md-sys-color-on-surface, #1d1b20);font-family:var(--md-sys-typescale-body-large-font, var(--md-ref-typeface-plain, Roboto));font-size:var(--md-sys-typescale-body-large-size, 1rem);font-weight:var(--md-sys-typescale-body-large-weight, var(--md-ref-typeface-weight-regular, 400));line-height:var(--md-sys-typescale-body-large-line-height, 1.5rem);align-items:center;box-sizing:border-box;display:flex;gap:16px;min-height:56px;overflow:hidden;padding:12px 16px;position:relative;text-overflow:ellipsis}:host([multiline]){min-height:72px}[name=overline]{color:var(--md-sys-color-on-surface-variant, #49454f);font-family:var(--md-sys-typescale-label-small-font, var(--md-ref-typeface-plain, Roboto));font-size:var(--md-sys-typescale-label-small-size, 0.6875rem);font-weight:var(--md-sys-typescale-label-small-weight, var(--md-ref-typeface-weight-medium, 500));line-height:var(--md-sys-typescale-label-small-line-height, 1rem)}[name=supporting-text]{color:var(--md-sys-color-on-surface-variant, #49454f);font-family:var(--md-sys-typescale-body-medium-font, var(--md-ref-typeface-plain, Roboto));font-size:var(--md-sys-typescale-body-medium-size, 0.875rem);font-weight:var(--md-sys-typescale-body-medium-weight, var(--md-ref-typeface-weight-regular, 400));line-height:var(--md-sys-typescale-body-medium-line-height, 1.25rem)}[name=trailing-supporting-text]{color:var(--md-sys-color-on-surface-variant, #49454f);font-family:var(--md-sys-typescale-label-small-font, var(--md-ref-typeface-plain, Roboto));font-size:var(--md-sys-typescale-label-small-size, 0.6875rem);font-weight:var(--md-sys-typescale-label-small-weight, var(--md-ref-typeface-weight-medium, 500));line-height:var(--md-sys-typescale-label-small-line-height, 1rem)}[name=container]::slotted(*){inset:0;position:absolute}.default-slot{display:inline}.default-slot,.text ::slotted(*){overflow:hidden;text-overflow:ellipsis}.text{display:flex;flex:1;flex-direction:column;overflow:hidden}
`;
Fn.styleSheet;
// node_modules/@material/web/labs/item/item.js
var In = class extends Nn {};
In.styles = [Fn], In = k([A("md-item")], In);
// node_modules/@material/web/menu/internal/controllers/menuItemController.js
var Ln = class {
	constructor(e, t) {
		this.host = e, this.internalTypeaheadText = null, this.onClick = () => {
			this.host.keepOpen || this.host.dispatchEvent(vn(this.host, { kind: bn.CLICK_SELECTION }));
		}, this.onKeydown = (e) => {
			if (this.host.href && e.code === "Enter") {
				let e = this.getInteractiveElement();
				e instanceof HTMLAnchorElement && e.click();
			}
			if (e.defaultPrevented) return;
			let t = e.code;
			this.host.keepOpen && t !== "Escape" || Sn(t) && (e.preventDefault(), this.host.dispatchEvent(vn(this.host, {
				kind: bn.KEYDOWN,
				key: t
			})));
		}, this.getHeadlineElements = t.getHeadlineElements, this.getSupportingTextElements = t.getSupportingTextElements, this.getDefaultElements = t.getDefaultElements, this.getInteractiveElement = t.getInteractiveElement, this.host.addController(this);
	}
	get typeaheadText() {
		if (this.internalTypeaheadText !== null) return this.internalTypeaheadText;
		let e = this.getHeadlineElements(), t = [];
		return e.forEach((e) => {
			e.textContent && e.textContent.trim() && t.push(e.textContent.trim());
		}), t.length === 0 && this.getDefaultElements().forEach((e) => {
			e.textContent && e.textContent.trim() && t.push(e.textContent.trim());
		}), t.length === 0 && this.getSupportingTextElements().forEach((e) => {
			e.textContent && e.textContent.trim() && t.push(e.textContent.trim());
		}), t.join(" ");
	}
	get tagName() {
		switch (this.host.type) {
			case "link": return "a";
			case "button": return "button";
			default:
			case "menuitem":
			case "option": return "li";
		}
	}
	get role() {
		return this.host.type === "option" ? "option" : "menuitem";
	}
	hostConnected() {
		this.host.toggleAttribute("md-menu-item", !0);
	}
	hostUpdate() {
		this.host.href && (this.host.type = "link");
	}
	setTypeaheadText(e) {
		this.internalTypeaheadText = e;
	}
}, Rn = Pt(D), V = class extends Rn {
	constructor() {
		super(...arguments), this.disabled = !1, this.type = "menuitem", this.href = "", this.target = "", this.keepOpen = !1, this.selected = !1, this.menuItemController = new Ln(this, {
			getHeadlineElements: () => this.headlineElements,
			getSupportingTextElements: () => this.supportingTextElements,
			getDefaultElements: () => this.defaultElements,
			getInteractiveElement: () => this.listItemRoot
		});
	}
	get typeaheadText() {
		return this.menuItemController.typeaheadText;
	}
	set typeaheadText(e) {
		this.menuItemController.setTypeaheadText(e);
	}
	render() {
		return this.renderListItem(w`
      <md-item>
        <div slot="container">
          ${this.renderRipple()} ${this.renderFocusRing()}
        </div>
        <slot name="start" slot="start"></slot>
        <slot name="end" slot="end"></slot>
        ${this.renderBody()}
      </md-item>
    `);
	}
	renderListItem(e) {
		let t = this.type === "link", n;
		switch (this.menuItemController.tagName) {
			case "a":
				n = Et`a`;
				break;
			case "button":
				n = Et`button`;
				break;
			default:
			case "li": n = Et`li`;
		}
		let r = t && this.target ? this.target : E;
		return Ot`
      <${n}
        id="item"
        tabindex=${this.disabled && !t ? -1 : 0}
        role=${this.menuItemController.role}
        aria-label=${this.ariaLabel || E}
        aria-selected=${this.ariaSelected || E}
        aria-checked=${this.ariaChecked || E}
        aria-expanded=${this.ariaExpanded || E}
        aria-haspopup=${this.ariaHasPopup || E}
        class="list-item ${ct(this.getRenderClasses())}"
        href=${this.href || E}
        target=${r}
        @click=${this.menuItemController.onClick}
        @keydown=${this.menuItemController.onKeydown}
      >${e}</${n}>
    `;
	}
	renderRipple() {
		return w` <md-ripple
      part="ripple"
      for="item"
      ?disabled=${this.disabled}></md-ripple>`;
	}
	renderFocusRing() {
		return w` <md-focus-ring
      part="focus-ring"
      for="item"
      inward></md-focus-ring>`;
	}
	getRenderClasses() {
		return {
			disabled: this.disabled,
			selected: this.selected
		};
	}
	renderBody() {
		return w`
      <slot></slot>
      <slot name="overline" slot="overline"></slot>
      <slot name="headline" slot="headline"></slot>
      <slot name="supporting-text" slot="supporting-text"></slot>
      <slot
        name="trailing-supporting-text"
        slot="trailing-supporting-text"></slot>
    `;
	}
	focus() {
		this.listItemRoot?.focus();
	}
};
V.shadowRootOptions = {
	...D.shadowRootOptions,
	delegatesFocus: !0
}, k([j({
	type: Boolean,
	reflect: !0
})], V.prototype, "disabled", void 0), k([j()], V.prototype, "type", void 0), k([j()], V.prototype, "href", void 0), k([j()], V.prototype, "target", void 0), k([j({
	type: Boolean,
	attribute: "keep-open"
})], V.prototype, "keepOpen", void 0), k([j({ type: Boolean })], V.prototype, "selected", void 0), k([N(".list-item")], V.prototype, "listItemRoot", void 0), k([Qe({ slot: "headline" })], V.prototype, "headlineElements", void 0), k([Qe({ slot: "supporting-text" })], V.prototype, "supportingTextElements", void 0), k([$e({ slot: "" })], V.prototype, "defaultElements", void 0), k([j({ attribute: "typeahead-text" })], V.prototype, "typeaheadText", null);
// node_modules/@material/web/menu/internal/menuitem/menu-item-styles.cssresult.js
var zn = d`:host{display:flex;gap:16px;--md-ripple-hover-color: var(--md-menu-item-hover-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--md-ripple-hover-opacity: var(--md-menu-item-hover-state-layer-opacity, 0.08);--md-ripple-pressed-color: var(--md-menu-item-pressed-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--md-ripple-pressed-opacity: var(--md-menu-item-pressed-state-layer-opacity, 0.12)}:host([disabled]){opacity:var(--md-menu-item-disabled-opacity, 0.3);pointer-events:none}md-focus-ring{z-index:1;--md-focus-ring-shape: 8px}a,button,li{background:none;border:none;padding:0;margin:0;text-align:unset;text-decoration:none}.list-item{border-radius:inherit;display:flex;flex:1;gap:inherit;max-width:inherit;min-width:inherit;outline:none;-webkit-tap-highlight-color:rgba(0,0,0,0)}.list-item:not(.disabled){cursor:pointer}[slot=container]{pointer-events:none}md-ripple{border-radius:inherit}md-item{border-radius:inherit;flex:1;color:var(--md-menu-item-label-text-color, var(--md-sys-color-on-surface, #1d1b20));font-family:var(--md-menu-item-label-text-font, var(--md-sys-typescale-body-large-font, var(--md-ref-typeface-plain, Roboto)));font-size:var(--md-menu-item-label-text-size, var(--md-sys-typescale-body-large-size, 1rem));line-height:var(--md-menu-item-label-text-line-height, var(--md-sys-typescale-body-large-line-height, 1.5rem));font-weight:var(--md-menu-item-label-text-weight, var(--md-sys-typescale-body-large-weight, var(--md-ref-typeface-weight-regular, 400)));min-height:var(--md-menu-item-one-line-container-height, 56px);padding-top:var(--md-menu-item-top-space, 12px);padding-bottom:var(--md-menu-item-bottom-space, 12px);padding-inline-start:var(--md-menu-item-leading-space, 16px);padding-inline-end:var(--md-menu-item-trailing-space, 16px);gap:inherit}md-item[multiline]{min-height:var(--md-menu-item-two-line-container-height, 72px)}[slot=supporting-text]{color:var(--md-menu-item-supporting-text-color, var(--md-sys-color-on-surface-variant, #49454f));font-family:var(--md-menu-item-supporting-text-font, var(--md-sys-typescale-body-medium-font, var(--md-ref-typeface-plain, Roboto)));font-size:var(--md-menu-item-supporting-text-size, var(--md-sys-typescale-body-medium-size, 0.875rem));line-height:var(--md-menu-item-supporting-text-line-height, var(--md-sys-typescale-body-medium-line-height, 1.25rem));font-weight:var(--md-menu-item-supporting-text-weight, var(--md-sys-typescale-body-medium-weight, var(--md-ref-typeface-weight-regular, 400)))}[slot=trailing-supporting-text]{color:var(--md-menu-item-trailing-supporting-text-color, var(--md-sys-color-on-surface-variant, #49454f));font-family:var(--md-menu-item-trailing-supporting-text-font, var(--md-sys-typescale-label-small-font, var(--md-ref-typeface-plain, Roboto)));font-size:var(--md-menu-item-trailing-supporting-text-size, var(--md-sys-typescale-label-small-size, 0.6875rem));line-height:var(--md-menu-item-trailing-supporting-text-line-height, var(--md-sys-typescale-label-small-line-height, 1rem));font-weight:var(--md-menu-item-trailing-supporting-text-weight, var(--md-sys-typescale-label-small-weight, var(--md-ref-typeface-weight-medium, 500)))}:is([slot=start],[slot=end])::slotted(*){fill:currentColor}[slot=start]{color:var(--md-menu-item-leading-icon-color, var(--md-sys-color-on-surface-variant, #49454f))}[slot=end]{color:var(--md-menu-item-trailing-icon-color, var(--md-sys-color-on-surface-variant, #49454f))}.list-item{background-color:var(--md-menu-item-container-color, transparent)}.list-item.selected{background-color:var(--md-menu-item-selected-container-color, var(--md-sys-color-secondary-container, #e8def8))}.selected:not(.disabled) ::slotted(*){color:var(--md-menu-item-selected-label-text-color, var(--md-sys-color-on-secondary-container, #1d192b))}@media(forced-colors: active){:host([disabled]),:host([disabled]) slot{color:GrayText;opacity:1}.list-item{position:relative}.list-item.selected::before{content:"";position:absolute;inset:0;box-sizing:border-box;border-radius:inherit;pointer-events:none;border:3px double CanvasText}}
`;
zn.styleSheet;
// node_modules/@material/web/menu/menu-item.js
var Bn = class extends V {};
Bn.styles = [zn], Bn = k([A("md-menu-item")], Bn);
// node_modules/@material/web/divider/internal/divider.js
var Vn = class extends D {
	constructor() {
		super(...arguments), this.inset = !1, this.insetStart = !1, this.insetEnd = !1;
	}
};
k([j({
	type: Boolean,
	reflect: !0
})], Vn.prototype, "inset", void 0), k([j({
	type: Boolean,
	reflect: !0,
	attribute: "inset-start"
})], Vn.prototype, "insetStart", void 0), k([j({
	type: Boolean,
	reflect: !0,
	attribute: "inset-end"
})], Vn.prototype, "insetEnd", void 0);
// node_modules/@material/web/divider/internal/divider-styles.cssresult.js
var Hn = d`:host{box-sizing:border-box;color:var(--md-divider-color, var(--md-sys-color-outline-variant, #cac4d0));display:flex;height:var(--md-divider-thickness, 1px);width:100%}:host([inset]),:host([inset-start]){padding-inline-start:16px}:host([inset]),:host([inset-end]){padding-inline-end:16px}:host::before{background:currentColor;content:"";height:100%;width:100%}@media(forced-colors: active){:host::before{background:CanvasText}}
`;
Hn.styleSheet;
// node_modules/@material/web/divider/divider.js
var Un = class extends Vn {};
Un.styles = [Hn], Un = k([A("md-divider")], Un);
// src/nav.ts
function Wn(e) {
	return [
		{
			label: "Insights",
			items: [
				{
					id: "overview",
					label: "Overview",
					icon: "gauge"
				},
				{
					id: "personas",
					label: "Personas",
					icon: "users"
				},
				{
					id: "journeys",
					label: "Journeys",
					icon: "route"
				},
				{
					id: "jobs",
					label: "Jobs to be done",
					icon: "target"
				},
				{
					id: "pains",
					label: "Pains and needs",
					icon: "triangle-alert"
				},
				{
					id: "trends",
					label: "Trends",
					icon: "trending-up"
				}
			]
		},
		{
			label: "Evidence",
			items: [{
				id: "assumptions",
				label: "Assumptions",
				icon: "lightbulb"
			}]
		},
		{
			label: "Data",
			items: [
				...e ? [{
					id: "orgs",
					label: "Organisations",
					icon: "building-2"
				}] : [],
				{
					id: "connectors",
					label: "Connectors",
					icon: "link"
				},
				{
					id: "privacy",
					label: "Privacy",
					icon: "shield-check"
				}
			]
		}
	];
}
var Gn = {
	jobs: "Jobs",
	pains: "Pains",
	orgs: "Orgs"
}, Kn = d`
  .ico { width: 24px; height: 24px; flex: none; display: block; fill: currentColor; }
  md-icon-button svg { width: 24px; height: 24px; fill: currentColor; }
`, qn = class extends D {
	constructor(...e) {
		super(...e), this.sections = [], this.active = "", this.mode = "expanded", this.open = !1, this.canExpand = !1;
	}
	static {
		this.properties = {
			sections: { attribute: !1 },
			active: {},
			mode: { reflect: !0 },
			open: {
				type: Boolean,
				reflect: !0
			},
			canExpand: {
				type: Boolean,
				attribute: "can-expand"
			}
		};
	}
	go(e, t) {
		e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0 || (e.preventDefault(), this.dispatchEvent(new CustomEvent("navigate", {
			detail: t,
			bubbles: !0,
			composed: !0
		})));
	}
	toggle() {
		this.dispatchEvent(new CustomEvent("toggle", {
			bubbles: !0,
			composed: !0
		}));
	}
	close() {
		this.dispatchEvent(new CustomEvent("close", {
			bubbles: !0,
			composed: !0
		}));
	}
	updated(e) {
		e.has("open") && this.open && this.mode === "modal" && this.renderRoot.querySelector("[aria-current='page'], a")?.focus();
	}
	render() {
		let e = this.mode !== "collapsed", t = w`<nav class="rail" aria-label="Sections">${w`<div class="header">
      ${this.mode === "modal" || this.canExpand ? w`<md-icon-button @click=${this.mode === "modal" ? this.close : this.toggle}
          aria-label=${this.mode === "collapsed" ? "Expand navigation" : this.mode === "modal" ? "Close navigation" : "Collapse navigation"}>
          ${O(ICON(this.mode === "collapsed" ? "menu" : "menu-open"))}</md-icon-button>` : E}
      ${e ? w`<span class="brand">UX Analytics</span>` : E}
    </div>`}<div class="items">${this.sections.map((t, n) => w`
      ${e ? w`<h2 class="section">${t.label}</h2>` : n ? w`<div class="gap"></div>` : E}
      ${t.items.map((t) => {
			let n = t.id === this.active;
			return w`<a href=${t.id === "overview" ? "/" : `/${t.id}`} class="item" aria-current=${n ? "page" : E}
            @click=${(e) => this.go(e, t.id)}>
          <span class="indicator"><md-focus-ring part="focus-ring"></md-focus-ring><md-ripple></md-ripple>
            ${O(ICON(t.icon, "", n))}${e ? w`<span class="label">${t.label}</span>` : E}</span>
          ${e ? E : w`<span class="label">${Gn[t.id] || t.label}</span>`}
        </a>`;
		})}`)}</div></nav>`;
		return this.mode === "modal" ? w`<div class="scrim" @click=${this.close}></div>
          <div class="modal" role="dialog" aria-modal="true" aria-label="Navigation" @keydown=${(e) => e.key === "Escape" && this.close()}>${t}</div>` : t;
	}
	static {
		this.styles = [Kn, d`
    :host { display: block; }
    .rail { display: flex; flex-direction: column; height: 100%; box-sizing: border-box; padding: 12px 0 24px; overflow-y: auto; scrollbar-width: thin; }
    .header { display: flex; align-items: center; gap: 12px; min-height: 56px; padding: 0 20px; margin-bottom: 8px; }
    :host([mode="collapsed"]) .header { justify-content: center; padding: 0; }
    .brand { font: var(--md-sys-typescale-title-large-weight) var(--md-sys-typescale-title-large-size) / var(--md-sys-typescale-title-large-line-height) var(--md-ref-typeface-brand);
      font-weight: var(--md-sys-typescale-emphasized-title-large-weight); font-stretch: 95%; color: var(--md-sys-color-on-surface); white-space: nowrap; }
    .items { display: flex; flex-direction: column; }
    .section { margin: 16px 0 4px; padding: 0 36px; color: var(--md-sys-color-on-surface-variant);
      font: var(--md-sys-typescale-title-small-weight) var(--md-sys-typescale-title-small-size) / var(--md-sys-typescale-title-small-line-height) var(--md-ref-typeface-plain);
      letter-spacing: var(--md-sys-typescale-title-small-tracking); }
    .section:first-of-type { margin-top: 0; }
    .gap { height: 12px; }
    a { text-decoration: none; color: var(--md-sys-color-on-surface-variant); outline: none; -webkit-tap-highlight-color: transparent; }
    .indicator { position: relative; display: flex; align-items: center; justify-content: center; border-radius: var(--md-sys-shape-corner-full);
      --md-focus-ring-shape: var(--md-sys-shape-corner-full);
      transition: background-color var(--md-sys-motion-spring-effects-fast-duration) var(--md-sys-motion-spring-effects-fast); }
    .ico { width: 24px; height: 24px; }
    .label { font: var(--md-sys-typescale-label-large-weight) var(--md-sys-typescale-label-large-size) / var(--md-sys-typescale-label-large-line-height) var(--md-ref-typeface-plain);
      letter-spacing: var(--md-sys-typescale-label-large-tracking); }
    [aria-current="page"] { color: var(--md-sys-color-on-surface); }
    [aria-current="page"] .indicator { background: var(--md-sys-color-secondary-container); color: var(--md-sys-color-on-secondary-container); }
    [aria-current="page"] .label { font-weight: var(--md-sys-typescale-emphasized-label-large-weight); }

    /* collapsed: 56x32 indicator, label-medium underneath, 4dp between them */
    :host([mode="collapsed"]) .item { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 6px 0; }
    :host([mode="collapsed"]) .indicator { width: 56px; height: 32px; }
    :host([mode="collapsed"]) .label { font-size: var(--md-sys-typescale-label-medium-size); line-height: var(--md-sys-typescale-label-medium-line-height);
      letter-spacing: var(--md-sys-typescale-label-medium-tracking); text-align: center; max-width: 88px; }
    :host([mode="collapsed"]) [aria-current="page"] .indicator { animation: grow var(--md-sys-motion-spring-spatial-fast-duration) var(--md-sys-motion-spring-spatial-fast); }
    @keyframes grow { from { transform: scaleX(.5); } }

    /* expanded: full-width 56dp indicator holding icon and label */
    :host(:not([mode="collapsed"])) .item { display: block; padding: 0 20px; }
    :host(:not([mode="collapsed"])) .indicator { justify-content: flex-start; gap: 12px; height: 56px; padding: 0 16px; }

    /* modal: expanded rail over a scrim */
    :host([mode="modal"]) { position: fixed; inset: 0; z-index: 40; pointer-events: none; }
    :host([mode="modal"][open]) { pointer-events: auto; }
    .scrim { position: absolute; inset: 0; background: var(--md-sys-color-scrim); opacity: 0;
      transition: opacity var(--md-sys-motion-spring-effects-default-duration) var(--md-sys-motion-spring-effects-default); }
    :host([open]) .scrim { opacity: .32; }
    .modal { position: absolute; inset: 0 auto 0 0; width: min(320px, 85vw); background: var(--md-sys-color-surface-container);
      border-radius: 0 var(--md-sys-shape-corner-large) var(--md-sys-shape-corner-large) 0; box-shadow: var(--md-sys-elevation-level1);
      transform: translateX(-105%); transition: transform var(--md-sys-motion-spring-spatial-default-duration) var(--md-sys-motion-spring-spatial-default); }
    :host([open]) .modal { transform: none; }
    @media (prefers-reduced-motion: reduce) { * { transition: none !important; animation: none !important; } }
  `];
	}
};
customElements.define("uxa-nav-rail", qn);
// src/legacy.ts
var H = () => window.uxa;
function Jn(e = location) {
	let [, t = "", n = ""] = e.pathname.match(/^\/([a-z-]*)\/?([\w-]*)/) || [], r = new URLSearchParams(e.search).get("persona");
	return {
		tab: t || "overview",
		scope: t === "personas" && n || r || "all"
	};
}
function Yn({ tab: e, scope: t }) {
	if (e === "personas" && t && t !== "all") return `/personas/${encodeURIComponent(t)}`;
	let n = e === "overview" ? "/" : `/${e}`;
	return t && t !== "all" ? `${n}?persona=${encodeURIComponent(t)}` : n;
}
// src/components/app-shell.ts
var Xn = [
	["large", "(min-width: 1200px)"],
	["expanded", "(min-width: 840px)"],
	["medium", "(min-width: 600px)"]
], Zn = {
	get: (e, t) => {
		try {
			return localStorage.getItem(e) ?? t;
		} catch {
			return t;
		}
	},
	set: (e, t) => {
		try {
			localStorage.setItem(e, t);
		} catch {}
	}
}, Qn = class extends D {
	constructor(...e) {
		super(...e), this.size = "large", this.view = Jn(), this.data = null, this.navOpen = !1, this.railExpanded = Zn.get("uxa-rail", "expanded") === "expanded", this.scrolled = !1, this.themeMode = r.mode(), this.contrast = r.contrast(), this.palette = r.palette(), this.firstRender = !0, this.popping = !1;
	}
	static {
		this.properties = {
			size: { state: !0 },
			view: { state: !0 },
			data: { state: !0 },
			navOpen: { state: !0 },
			railExpanded: { state: !0 },
			scrolled: { state: !0 },
			themeMode: { state: !0 },
			contrast: { state: !0 },
			palette: { state: !0 }
		};
	}
	connectedCallback() {
		super.connectedCallback();
		let e = () => {
			this.size = Xn.find(([, e]) => matchMedia(e).matches)?.[0] ?? "compact", this.size !== "compact" && (this.navOpen = !1);
		};
		Xn.forEach(([, t]) => matchMedia(t).addEventListener("change", e)), e(), window.addEventListener("uxa:data", (e) => {
			this.data = e.detail;
		}), window.addEventListener("uxa:render", (e) => this.onRender(e.detail)), window.addEventListener("popstate", () => {
			let e = Jn();
			this.popping = !0, H()?.navigate(e.tab, e.scope), this.popping = !1;
		}), window.addEventListener("scroll", () => {
			this.scrolled = window.scrollY > 4;
		}, { passive: !0 });
		let t = H();
		t?.data() && (this.data = t.data(), this.onRender(t.state()));
	}
	onRender(e) {
		this.view = e;
		let t = H(), n = Yn({
			tab: e.tab,
			scope: e.scope === "all" || !t ? e.scope : t.slug(e.scope)
		});
		n !== location.pathname + location.search && (this.firstRender || this.popping ? history.replaceState(null, "", n) : history.pushState(null, "", n)), this.firstRender = !1;
		let r = Wn(!!this.data?.available.organizations).flatMap((e) => e.items).find((t) => t.id === e.tab);
		document.title = `${r ? r.label : "UX Analytics"} · UX Analytics`;
	}
	get railMode() {
		return this.size === "compact" ? "modal" : this.size === "large" && this.railExpanded ? "expanded" : "collapsed";
	}
	navigate(e, t = this.view.scope) {
		this.navOpen = !1, H()?.navigate(e, t), window.scrollTo(0, 0);
	}
	toggleRail() {
		this.size === "large" && (this.railExpanded = !this.railExpanded, Zn.set("uxa-rail", this.railExpanded ? "expanded" : "collapsed"));
	}
	openMenu(e) {
		let t = this.renderRoot.querySelector(`#${e}`);
		t && (t.open = !t.open);
	}
	themeMenu() {
		let t = [
			[
				"system",
				"System default",
				"theme-auto"
			],
			[
				"light",
				"Light",
				"light-mode"
			],
			[
				"dark",
				"Dark",
				"dark-mode"
			]
		], n = [
			["standard", "Standard contrast"],
			["medium", "Medium contrast"],
			["high", "High contrast"]
		], i = (e) => e ? w`<span slot="end" class="check">${O(ICON("check"))}</span>` : E, a = t.find(([e]) => e === this.themeMode)[2];
		return w`<span class="anchor">
      <md-icon-button id="theme-anchor" aria-label="Theme and contrast" aria-haspopup="menu" @click=${() => this.openMenu("theme-menu")}>${O(ICON(a))}</md-icon-button>
      <md-menu id="theme-menu" anchor="theme-anchor" positioning="popover" anchor-corner="end-end" menu-corner="start-end">
        ${e.length > 1 ? w`<div class="menu-label" role="presentation">Color theme</div>
        ${e.map((e) => w`<md-menu-item ?selected=${e.id === this.palette} @click=${() => {
			r.setPalette(e.id), this.palette = e.id;
		}}>
          <span slot="start" class="swatch" style=${`--a:${e.colors[0]};--b:${e.colors[1] || e.colors[0]};--c:${e.colors[1] || e.colors[0]}`}></span>
          <div slot="headline">${e.label}</div>${e.id === this.palette ? w`<span slot="end" class="check">${O(ICON("check"))}</span>` : E}</md-menu-item>`)}
        <md-divider role="separator" tabindex="-1"></md-divider>` : E}
        <div class="menu-label" role="presentation">Appearance</div>
        ${t.map(([e, t]) => w`<md-menu-item ?selected=${e === this.themeMode} @click=${() => {
			r.setMode(e), this.themeMode = e;
		}}>
          ${i(e === this.themeMode)}<div slot="headline">${t}</div></md-menu-item>`)}
        <md-divider role="separator" tabindex="-1"></md-divider>
        ${n.map(([e, t]) => w`<md-menu-item ?selected=${e === this.contrast} @click=${() => {
			r.setContrast(e), this.contrast = e;
		}}>
          ${i(e === this.contrast)}<div slot="headline">${t}</div></md-menu-item>`)}
      </md-menu></span>`;
	}
	render() {
		let e = this.railMode, t = this.data?.site.name;
		return w`
      <uxa-nav-rail class="nav" .sections=${Wn(!!this.data?.available.organizations)} .active=${this.view.tab} .mode=${e}
        ?open=${this.navOpen} ?can-expand=${this.size === "large"}
        @navigate=${(e) => this.navigate(e.detail)} @toggle=${this.toggleRail} @close=${() => {
			this.navOpen = !1;
		}}></uxa-nav-rail>
      <div class="body" data-rail=${e}>
        <header class="bar ${this.scrolled ? "scrolled" : ""}">
          ${e === "modal" ? w`<md-icon-button aria-label="Open navigation" @click=${() => {
			this.navOpen = !0;
		}}>${O(ICON("menu"))}</md-icon-button>` : E}
          <div class="title">${e === "modal" ? "UX Analytics" : t || "UX Analytics"}</div>
          <slot name="legend" class=${this.size === "large" ? "" : "hide"}></slot>
          ${this.themeMenu()}
        </header>
        <slot name="content"></slot>
      </div>`;
	}
	static {
		this.styles = [Kn, d`
    :host { display: block; min-height: 100vh; }
    .nav { position: fixed; inset: 0 auto 0 0; z-index: 7; width: 256px;
      transition: width var(--md-sys-motion-spring-spatial-default-duration) var(--md-sys-motion-spring-spatial-default); }
    .nav[mode="collapsed"] { width: 96px; }
    .nav[mode="modal"] { right: 0; width: auto; z-index: 40; }
    .body { margin-left: 256px; transition: margin-left var(--md-sys-motion-spring-spatial-default-duration) var(--md-sys-motion-spring-spatial-default); }
    .body[data-rail="collapsed"] { margin-left: 96px; }
    .body[data-rail="modal"] { margin-left: 0; }

    /* small top app bar: 64dp, surface; takes surface-container-high once content scrolls under it */
    .bar { position: sticky; top: 0; z-index: 6; display: flex; align-items: center; gap: 8px; height: 64px; padding: 0 16px 0 24px;
      background: var(--page, var(--md-sys-color-surface)); color: var(--md-sys-color-on-surface);
      transition: background-color var(--md-sys-motion-spring-effects-default-duration) var(--md-sys-motion-spring-effects-default); }
    .body[data-rail="modal"] .bar { padding: 0 8px 0 4px; }
    .bar.scrolled { background: var(--md-sys-color-surface-container-high); }
    .title { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      font: var(--md-sys-typescale-title-large-weight) var(--md-sys-typescale-title-large-size) / var(--md-sys-typescale-title-large-line-height) var(--md-ref-typeface-brand); }
    .body:not([data-rail="modal"]) .title { font-size: var(--md-sys-typescale-title-medium-size); line-height: var(--md-sys-typescale-title-medium-line-height);
      font-weight: var(--md-sys-typescale-title-medium-weight); letter-spacing: var(--md-sys-typescale-title-medium-tracking); color: var(--md-sys-color-on-surface-variant); }
    slot.hide { display: none !important; }
    slot[name="legend"] { display: contents; }
    .anchor { position: relative; display: inline-flex; }

    .av { display: inline-flex; line-height: 0; }
    .av .badge { display: none; }
    md-menu { --md-menu-container-shape: var(--md-sys-shape-corner-large); min-width: 240px; }
    md-menu-item .ico { width: 24px; height: 24px; }
    .check { width: 24px; display: inline-flex; }
    .menu-label { padding: 12px 16px 4px; color: var(--md-sys-color-on-surface-variant); font-size: var(--md-sys-typescale-label-medium-size);
      font-weight: var(--md-sys-typescale-emphasized-label-medium-weight); letter-spacing: var(--md-sys-typescale-label-medium-tracking); }
    /* the theme in one round swatch: the violet for what you click, the accent color for decoration */
    .swatch { width: 24px; height: 24px; border-radius: 50%; flex: none; box-shadow: inset 0 0 0 1px rgb(0 0 0 / .12);
      background: conic-gradient(from -90deg, var(--a) 0 50%, var(--b) 0 75%, var(--c) 0); }
    @media (prefers-reduced-motion: reduce) { * { transition: none !important; } }
  `];
	}
};
customElements.define("uxa-app-shell", Qn);
// node_modules/@material/web/internal/events/redispatch-event.js
function $n(e, t) {
	t.bubbles && (!e.shadowRoot || t.composed) && t.stopPropagation();
	let n = Reflect.construct(t.constructor, [t.type, t]), r = e.dispatchEvent(n);
	return r || t.preventDefault(), r;
}
// node_modules/@material/web/dialog/internal/animations.js
var er = {
	dialog: [[[{ transform: "translateY(-50px)" }, { transform: "translateY(0)" }], {
		duration: 500,
		easing: P.EMPHASIZED
	}]],
	scrim: [[[{ opacity: 0 }, { opacity: .32 }], {
		duration: 500,
		easing: "linear"
	}]],
	container: [[[{ opacity: 0 }, { opacity: 1 }], {
		duration: 50,
		easing: "linear",
		pseudoElement: "::before"
	}], [[{ height: "35%" }, { height: "100%" }], {
		duration: 500,
		easing: P.EMPHASIZED,
		pseudoElement: "::before"
	}]],
	headline: [[[
		{ opacity: 0 },
		{
			opacity: 0,
			offset: .2
		},
		{ opacity: 1 }
	], {
		duration: 250,
		easing: "linear",
		fill: "forwards"
	}]],
	content: [[[
		{ opacity: 0 },
		{
			opacity: 0,
			offset: .2
		},
		{ opacity: 1 }
	], {
		duration: 250,
		easing: "linear",
		fill: "forwards"
	}]],
	actions: [[[
		{ opacity: 0 },
		{
			opacity: 0,
			offset: .5
		},
		{ opacity: 1 }
	], {
		duration: 300,
		easing: "linear",
		fill: "forwards"
	}]]
}, tr = {
	dialog: [[[{ transform: "translateY(0)" }, { transform: "translateY(-50px)" }], {
		duration: 150,
		easing: P.EMPHASIZED_ACCELERATE
	}]],
	scrim: [[[{ opacity: .32 }, { opacity: 0 }], {
		duration: 150,
		easing: "linear"
	}]],
	container: [[[{ height: "100%" }, { height: "35%" }], {
		duration: 150,
		easing: P.EMPHASIZED_ACCELERATE,
		pseudoElement: "::before"
	}], [[{ opacity: "1" }, { opacity: "0" }], {
		delay: 100,
		duration: 50,
		easing: "linear",
		pseudoElement: "::before"
	}]],
	headline: [[[{ opacity: 1 }, { opacity: 0 }], {
		duration: 100,
		easing: "linear",
		fill: "forwards"
	}]],
	content: [[[{ opacity: 1 }, { opacity: 0 }], {
		duration: 100,
		easing: "linear",
		fill: "forwards"
	}]],
	actions: [[[{ opacity: 1 }, { opacity: 0 }], {
		duration: 100,
		easing: "linear",
		fill: "forwards"
	}]]
}, nr = Pt(D), U = class extends nr {
	get open() {
		return this.isOpen;
	}
	set open(e) {
		e !== this.isOpen && (this.isOpen = e, e ? (this.setAttribute("open", ""), this.show()) : (this.removeAttribute("open"), this.close()));
	}
	constructor() {
		super(), this.quick = !1, this.returnValue = "", this.noFocusTrap = !1, this.getOpenAnimation = () => er, this.getCloseAnimation = () => tr, this.isOpen = !1, this.isOpening = !1, this.isConnectedPromise = this.getIsConnectedPromise(), this.isAtScrollTop = !1, this.isAtScrollBottom = !1, this.nextClickIsFromContent = !1, this.hasHeadline = !1, this.hasActions = !1, this.hasIcon = !1, this.escapePressedWithoutCancel = !1, this.treewalker = document.createTreeWalker(this, NodeFilter.SHOW_ELEMENT), this.addEventListener("submit", this.handleSubmit);
	}
	async show() {
		this.isOpening = !0, await this.isConnectedPromise, await this.updateComplete;
		let e = this.dialog;
		e.open || !this.isOpening ? this.isOpening = !1 : this.dispatchEvent(new Event("open", { cancelable: !0 })) ? (e.showModal(), this.open = !0, this.scroller && (this.scroller.scrollTop = 0), this.querySelector("[autofocus]")?.focus(), await this.animateDialog(this.getOpenAnimation()), this.dispatchEvent(new Event("opened")), this.isOpening = !1) : (this.open = !1, this.isOpening = !1);
	}
	async close(e = this.returnValue) {
		if (this.isOpening = !1, !this.isConnected) {
			this.open = !1;
			return;
		}
		await this.updateComplete;
		let t = this.dialog;
		if (!t.open || this.isOpening) {
			this.open = !1;
			return;
		}
		let n = this.returnValue;
		this.returnValue = e, this.dispatchEvent(new Event("close", { cancelable: !0 })) ? (await this.animateDialog(this.getCloseAnimation()), t.close(e), this.open = !1, this.dispatchEvent(new Event("closed"))) : this.returnValue = n;
	}
	connectedCallback() {
		super.connectedCallback(), this.isConnectedPromiseResolve();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.isConnectedPromise = this.getIsConnectedPromise();
	}
	render() {
		let e = this.open && !(this.isAtScrollTop && this.isAtScrollBottom), t = {
			"has-headline": this.hasHeadline,
			"has-actions": this.hasActions,
			"has-icon": this.hasIcon,
			scrollable: e,
			"show-top-divider": e && !this.isAtScrollTop,
			"show-bottom-divider": e && !this.isAtScrollBottom
		}, n = this.open && !this.noFocusTrap, r = w`
      <div
        class="focus-trap"
        tabindex="0"
        aria-hidden="true"
        @focus=${this.handleFocusTrapFocus}></div>
    `, { ariaLabel: i } = this;
		return w`
      <div class="scrim"></div>
      <dialog
        class=${ct(t)}
        aria-label=${i || E}
        aria-labelledby=${this.hasHeadline ? "headline" : E}
        role=${this.type === "alert" ? "alertdialog" : E}
        @cancel=${this.handleCancel}
        @click=${this.handleDialogClick}
        @close=${this.handleClose}
        @keydown=${this.handleKeydown}
        .returnValue=${this.returnValue || E}>
        ${n ? r : E}
        <div class="container" @click=${this.handleContentClick}>
          <div class="headline">
            <div class="icon" aria-hidden="true">
              <slot name="icon" @slotchange=${this.handleIconChange}></slot>
            </div>
            <h2 id="headline" aria-hidden=${!this.hasHeadline || E}>
              <slot
                name="headline"
                @slotchange=${this.handleHeadlineChange}></slot>
            </h2>
            <md-divider></md-divider>
          </div>
          <div class="scroller">
            <div class="content">
              <div class="top anchor"></div>
              <slot name="content"></slot>
              <div class="bottom anchor"></div>
            </div>
          </div>
          <div class="actions">
            <md-divider></md-divider>
            <slot name="actions" @slotchange=${this.handleActionsChange}></slot>
          </div>
        </div>
        ${n ? r : E}
      </dialog>
    `;
	}
	firstUpdated() {
		this.intersectionObserver = new IntersectionObserver((e) => {
			for (let t of e) this.handleAnchorIntersection(t);
		}, { root: this.scroller }), this.intersectionObserver.observe(this.topAnchor), this.intersectionObserver.observe(this.bottomAnchor);
	}
	handleDialogClick() {
		this.nextClickIsFromContent ? this.nextClickIsFromContent = !1 : this.dispatchEvent(new Event("cancel", { cancelable: !0 })) && this.close();
	}
	handleContentClick() {
		this.nextClickIsFromContent = !0;
	}
	handleSubmit(e) {
		let t = e.target, { submitter: n } = e;
		t.getAttribute("method") === "dialog" && n && this.close(n.getAttribute("value") ?? this.returnValue);
	}
	handleCancel(e) {
		if (e.target !== this.dialog) return;
		this.escapePressedWithoutCancel = !1;
		let t = !$n(this, e);
		e.preventDefault(), t || this.close();
	}
	handleClose() {
		this.escapePressedWithoutCancel && (this.escapePressedWithoutCancel = !1, this.dialog?.dispatchEvent(new Event("cancel", { cancelable: !0 })));
	}
	handleKeydown(e) {
		e.key === "Escape" && (this.escapePressedWithoutCancel = !0, setTimeout(() => {
			this.escapePressedWithoutCancel = !1;
		}));
	}
	async animateDialog(e) {
		if (this.cancelAnimations?.abort(), this.cancelAnimations = new AbortController(), this.quick) return;
		let { dialog: t, scrim: n, container: r, headline: i, content: a, actions: o } = this;
		if (!t || !n || !r || !i || !a || !o) return;
		let { container: s, dialog: c, scrim: l, headline: u, content: d, actions: f } = e, p = [
			[t, c ?? []],
			[n, l ?? []],
			[r, s ?? []],
			[i, u ?? []],
			[a, d ?? []],
			[o, f ?? []]
		], m = [];
		for (let [e, t] of p) for (let n of t) {
			let t = e.animate(...n);
			this.cancelAnimations.signal.addEventListener("abort", () => {
				t.cancel();
			}), m.push(t);
		}
		await Promise.all(m.map((e) => e.finished.catch(() => {})));
	}
	handleHeadlineChange(e) {
		let t = e.target;
		this.hasHeadline = t.assignedElements().length > 0;
	}
	handleActionsChange(e) {
		let t = e.target;
		this.hasActions = t.assignedElements().length > 0;
	}
	handleIconChange(e) {
		let t = e.target;
		this.hasIcon = t.assignedElements().length > 0;
	}
	handleAnchorIntersection(e) {
		let { target: t, isIntersecting: n } = e;
		t === this.topAnchor && (this.isAtScrollTop = n), t === this.bottomAnchor && (this.isAtScrollBottom = n);
	}
	getIsConnectedPromise() {
		return new Promise((e) => {
			this.isConnectedPromiseResolve = e;
		});
	}
	handleFocusTrapFocus(e) {
		let [t, n] = this.getFirstAndLastFocusableChildren();
		if (!t || !n) {
			this.dialog?.focus();
			return;
		}
		let r = e.target === this.firstFocusTrap, i = !r, a = e.relatedTarget === t, o = e.relatedTarget === n, s = !a && !o;
		i && o || r && s ? t.focus() : (r && a || i && s) && n.focus();
	}
	getFirstAndLastFocusableChildren() {
		if (!this.treewalker) return [null, null];
		let e = null, t = null;
		for (this.treewalker.currentNode = this.treewalker.root; this.treewalker.nextNode();) {
			let n = this.treewalker.currentNode;
			rr(n) && (e ||= n, t = n);
		}
		return [e, t];
	}
};
k([j({ type: Boolean })], U.prototype, "open", null), k([j({ type: Boolean })], U.prototype, "quick", void 0), k([j({ attribute: !1 })], U.prototype, "returnValue", void 0), k([j()], U.prototype, "type", void 0), k([j({
	type: Boolean,
	attribute: "no-focus-trap"
})], U.prototype, "noFocusTrap", void 0), k([N("dialog")], U.prototype, "dialog", void 0), k([N(".scrim")], U.prototype, "scrim", void 0), k([N(".container")], U.prototype, "container", void 0), k([N(".headline")], U.prototype, "headline", void 0), k([N(".content")], U.prototype, "content", void 0), k([N(".actions")], U.prototype, "actions", void 0), k([M()], U.prototype, "isAtScrollTop", void 0), k([M()], U.prototype, "isAtScrollBottom", void 0), k([N(".scroller")], U.prototype, "scroller", void 0), k([N(".top.anchor")], U.prototype, "topAnchor", void 0), k([N(".bottom.anchor")], U.prototype, "bottomAnchor", void 0), k([N(".focus-trap")], U.prototype, "firstFocusTrap", void 0), k([M()], U.prototype, "hasHeadline", void 0), k([M()], U.prototype, "hasActions", void 0), k([M()], U.prototype, "hasIcon", void 0);
function rr(e) {
	let t = ":not(:disabled,[disabled])";
	return e.matches(":is(button,input,select,textarea,object,:is(a,area)[href],[tabindex],[contenteditable=true])" + t + ":not([tabindex^=\"-\"])") ? !0 : !e.localName.includes("-") || !e.matches(t) ? !1 : e.shadowRoot?.delegatesFocus ?? !1;
}
// node_modules/@material/web/dialog/internal/dialog-styles.cssresult.js
var ir = d`:host{border-start-start-radius:var(--md-dialog-container-shape-start-start, var(--md-dialog-container-shape, var(--md-sys-shape-corner-extra-large, 28px)));border-start-end-radius:var(--md-dialog-container-shape-start-end, var(--md-dialog-container-shape, var(--md-sys-shape-corner-extra-large, 28px)));border-end-end-radius:var(--md-dialog-container-shape-end-end, var(--md-dialog-container-shape, var(--md-sys-shape-corner-extra-large, 28px)));border-end-start-radius:var(--md-dialog-container-shape-end-start, var(--md-dialog-container-shape, var(--md-sys-shape-corner-extra-large, 28px)));display:contents;margin:auto;max-height:min(560px,100% - 48px);max-width:min(560px,100% - 48px);min-height:140px;min-width:280px;position:fixed;height:fit-content;width:fit-content}dialog{background:rgba(0,0,0,0);border:none;border-radius:inherit;flex-direction:column;height:inherit;margin:inherit;max-height:inherit;max-width:inherit;min-height:inherit;min-width:inherit;outline:none;overflow:visible;padding:0;width:inherit}dialog[open]{display:flex}::backdrop{background:none}.scrim{background:var(--md-sys-color-scrim, #000);display:none;inset:0;opacity:32%;pointer-events:none;position:fixed;z-index:1}:host([open]) .scrim{display:flex}h2{all:unset;align-self:stretch}.headline{align-items:center;color:var(--md-dialog-headline-color, var(--md-sys-color-on-surface, #1d1b20));display:flex;flex-direction:column;font-family:var(--md-dialog-headline-font, var(--md-sys-typescale-headline-small-font, var(--md-ref-typeface-brand, Roboto)));font-size:var(--md-dialog-headline-size, var(--md-sys-typescale-headline-small-size, 1.5rem));line-height:var(--md-dialog-headline-line-height, var(--md-sys-typescale-headline-small-line-height, 2rem));font-weight:var(--md-dialog-headline-weight, var(--md-sys-typescale-headline-small-weight, var(--md-ref-typeface-weight-regular, 400)));position:relative}slot[name=headline]::slotted(*){align-items:center;align-self:stretch;box-sizing:border-box;display:flex;gap:8px;padding:24px 24px 0}.icon{display:flex}slot[name=icon]::slotted(*){color:var(--md-dialog-icon-color, var(--md-sys-color-secondary, #625b71));fill:currentColor;font-size:var(--md-dialog-icon-size, 24px);margin-top:24px;height:var(--md-dialog-icon-size, 24px);width:var(--md-dialog-icon-size, 24px)}.has-icon slot[name=headline]::slotted(*){justify-content:center;padding-top:16px}.scrollable slot[name=headline]::slotted(*){padding-bottom:16px}.scrollable.has-headline slot[name=content]::slotted(*){padding-top:8px}.container{border-radius:inherit;display:flex;flex-direction:column;flex-grow:1;overflow:hidden;position:relative;transform-origin:top}.container::before{background:var(--md-dialog-container-color, var(--md-sys-color-surface-container-high, #ece6f0));border-radius:inherit;content:"";inset:0;position:absolute}.scroller{display:flex;flex:1;flex-direction:column;overflow:hidden;z-index:1}.scrollable .scroller{overflow-y:scroll}.content{color:var(--md-dialog-supporting-text-color, var(--md-sys-color-on-surface-variant, #49454f));font-family:var(--md-dialog-supporting-text-font, var(--md-sys-typescale-body-medium-font, var(--md-ref-typeface-plain, Roboto)));font-size:var(--md-dialog-supporting-text-size, var(--md-sys-typescale-body-medium-size, 0.875rem));line-height:var(--md-dialog-supporting-text-line-height, var(--md-sys-typescale-body-medium-line-height, 1.25rem));flex:1;font-weight:var(--md-dialog-supporting-text-weight, var(--md-sys-typescale-body-medium-weight, var(--md-ref-typeface-weight-regular, 400)));height:min-content;position:relative}slot[name=content]::slotted(*){box-sizing:border-box;padding:24px}.anchor{position:absolute}.top.anchor{top:0}.bottom.anchor{bottom:0}.actions{position:relative}slot[name=actions]::slotted(*){box-sizing:border-box;display:flex;gap:8px;justify-content:flex-end;padding:16px 24px 24px}.has-actions slot[name=content]::slotted(*){padding-bottom:8px}md-divider{display:none;position:absolute}.has-headline.show-top-divider .headline md-divider,.has-actions.show-bottom-divider .actions md-divider{display:flex}.headline md-divider{bottom:0}.actions md-divider{top:0}@media(forced-colors: active){dialog{outline:2px solid WindowText}}
`;
ir.styleSheet;
// node_modules/@material/web/dialog/dialog.js
var ar = class extends U {};
ar.styles = [ir], ar = k([A("md-dialog")], ar);
// node_modules/@material/web/button/internal/shared-styles.cssresult.js
var or = d`:host{border-start-start-radius:var(--_container-shape-start-start);border-start-end-radius:var(--_container-shape-start-end);border-end-start-radius:var(--_container-shape-end-start);border-end-end-radius:var(--_container-shape-end-end);box-sizing:border-box;cursor:pointer;display:inline-flex;gap:8px;min-height:var(--_container-height);outline:none;padding-block:calc((var(--_container-height) - max(var(--_label-text-line-height),var(--_icon-size)))/2);padding-inline-start:var(--_leading-space);padding-inline-end:var(--_trailing-space);place-content:center;place-items:center;position:relative;font-family:var(--_label-text-font);font-size:var(--_label-text-size);line-height:var(--_label-text-line-height);font-weight:var(--_label-text-weight);text-overflow:ellipsis;text-wrap:nowrap;user-select:none;-webkit-tap-highlight-color:rgba(0,0,0,0);vertical-align:top;--md-ripple-hover-color: var(--_hover-state-layer-color);--md-ripple-pressed-color: var(--_pressed-state-layer-color);--md-ripple-hover-opacity: var(--_hover-state-layer-opacity);--md-ripple-pressed-opacity: var(--_pressed-state-layer-opacity)}md-focus-ring{--md-focus-ring-shape-start-start: var(--_container-shape-start-start);--md-focus-ring-shape-start-end: var(--_container-shape-start-end);--md-focus-ring-shape-end-end: var(--_container-shape-end-end);--md-focus-ring-shape-end-start: var(--_container-shape-end-start)}:host(:is([disabled],[soft-disabled])){cursor:default;pointer-events:none}.button{border-radius:inherit;cursor:inherit;display:inline-flex;align-items:center;justify-content:center;border:none;outline:none;-webkit-appearance:none;vertical-align:middle;background:rgba(0,0,0,0);text-decoration:none;min-width:calc(64px - var(--_leading-space) - var(--_trailing-space));width:100%;z-index:0;height:100%;font:inherit;color:var(--_label-text-color);padding:0;gap:inherit;text-transform:inherit}.button::-moz-focus-inner{padding:0;border:0}:host(:hover) .button{color:var(--_hover-label-text-color)}:host(:focus-within) .button{color:var(--_focus-label-text-color)}:host(:active) .button{color:var(--_pressed-label-text-color)}.background{background:var(--_container-color);border-radius:inherit;inset:0;position:absolute}.label{overflow:hidden}:is(.button,.label,.label slot),.label ::slotted(*){text-overflow:inherit}:host(:is([disabled],[soft-disabled])) .label{color:var(--_disabled-label-text-color);opacity:var(--_disabled-label-text-opacity)}:host(:is([disabled],[soft-disabled])) .background{background:var(--_disabled-container-color);opacity:var(--_disabled-container-opacity)}@media(forced-colors: active){.background{border:1px solid CanvasText}:host(:is([disabled],[soft-disabled])){--_disabled-icon-color: GrayText;--_disabled-icon-opacity: 1;--_disabled-container-opacity: 1;--_disabled-label-text-color: GrayText;--_disabled-label-text-opacity: 1}}:host([has-icon]:not([trailing-icon])){padding-inline-start:var(--_with-leading-icon-leading-space);padding-inline-end:var(--_with-leading-icon-trailing-space)}:host([has-icon][trailing-icon]){padding-inline-start:var(--_with-trailing-icon-leading-space);padding-inline-end:var(--_with-trailing-icon-trailing-space)}::slotted([slot=icon]){display:inline-flex;position:relative;writing-mode:horizontal-tb;fill:currentColor;flex-shrink:0;color:var(--_icon-color);font-size:var(--_icon-size);inline-size:var(--_icon-size);block-size:var(--_icon-size)}:host(:hover) ::slotted([slot=icon]){color:var(--_hover-icon-color)}:host(:focus-within) ::slotted([slot=icon]){color:var(--_focus-icon-color)}:host(:active) ::slotted([slot=icon]){color:var(--_pressed-icon-color)}:host(:is([disabled],[soft-disabled])) ::slotted([slot=icon]){color:var(--_disabled-icon-color);opacity:var(--_disabled-icon-opacity)}.touch{position:absolute;top:50%;height:max(48px,100%);left:0;right:0;transform:translateY(-50%)}:host([touch-target=wrapper]){margin:max(0px,(48px - var(--_container-height))/2) 0}:host([touch-target=none]) .touch{display:none}
`;
or.styleSheet;
// node_modules/@material/web/internal/events/form-label-activation.js
function sr(e) {
	let t = new MouseEvent("click", { bubbles: !0 });
	return e.dispatchEvent(t), t;
}
function cr(e) {
	return e.currentTarget !== e.target || e.composedPath()[0] !== e.target || e.target.disabled ? !1 : !lr(e);
}
function lr(e) {
	let t = ur;
	return t && (e.preventDefault(), e.stopImmediatePropagation()), dr(), t;
}
var ur = !1;
async function dr() {
	ur = !0, await null, ur = !1;
}
// node_modules/@material/web/button/internal/button.js
var fr = Pt(Yt(Jt(Gt(D)))), W = class extends fr {
	constructor() {
		super(), this.softDisabled = !1, this.href = "", this.download = "", this.target = "", this.trailingIcon = !1, this.hasIcon = !1, this.addEventListener("click", this.handleClick.bind(this));
	}
	focus() {
		this.buttonElement?.focus();
	}
	blur() {
		this.buttonElement?.blur();
	}
	render() {
		let e = this.disabled || this.softDisabled, t = this.href ? this.renderLink() : this.renderButton(), n = this.href ? "link" : "button";
		return w`
      ${this.renderElevationOrOutline?.()}
      <div class="background"></div>
      <md-focus-ring part="focus-ring" for=${n}></md-focus-ring>
      <md-ripple
        part="ripple"
        for=${n}
        ?disabled="${e}"></md-ripple>
      ${t}
    `;
	}
	renderButton() {
		let { ariaLabel: e, ariaHasPopup: t, ariaExpanded: n } = this;
		return w`<button
      id="button"
      class="button"
      ?disabled=${this.disabled}
      aria-disabled=${this.softDisabled || E}
      aria-label="${e || E}"
      aria-haspopup="${t || E}"
      aria-expanded="${n || E}">
      ${this.renderContent()}
    </button>`;
	}
	renderLink() {
		let { ariaLabel: e, ariaHasPopup: t, ariaExpanded: n } = this;
		return w`<a
      id="link"
      class="button"
      aria-label="${e || E}"
      aria-haspopup="${t || E}"
      aria-expanded="${n || E}"
      aria-disabled=${this.disabled || this.softDisabled || E}
      tabindex="${this.disabled && !this.softDisabled ? -1 : E}"
      href=${this.href}
      download=${this.download || E}
      target=${this.target || E}
      >${this.renderContent()}
    </a>`;
	}
	renderContent() {
		let e = w`<slot
      name="icon"
      @slotchange="${this.handleSlotChange}"></slot>`;
		return w`
      <span class="touch"></span>
      ${this.trailingIcon ? E : e}
      <span class="label"><slot></slot></span>
      ${this.trailingIcon ? e : E}
    `;
	}
	handleClick(e) {
		this.softDisabled || this.disabled && this.href ? (e.stopImmediatePropagation(), e.preventDefault()) : cr(e) && this.buttonElement && (this.focus(), sr(this.buttonElement));
	}
	handleSlotChange() {
		this.hasIcon = this.assignedIcons.length > 0;
	}
};
W.shadowRootOptions = {
	mode: "open",
	delegatesFocus: !0
}, k([j({
	type: Boolean,
	attribute: "soft-disabled",
	reflect: !0
})], W.prototype, "softDisabled", void 0), k([j()], W.prototype, "href", void 0), k([j()], W.prototype, "download", void 0), k([j()], W.prototype, "target", void 0), k([j({
	type: Boolean,
	attribute: "trailing-icon",
	reflect: !0
})], W.prototype, "trailingIcon", void 0), k([j({
	type: Boolean,
	attribute: "has-icon",
	reflect: !0
})], W.prototype, "hasIcon", void 0), k([N(".button")], W.prototype, "buttonElement", void 0), k([Qe({
	slot: "icon",
	flatten: !0
})], W.prototype, "assignedIcons", void 0);
// node_modules/@material/web/button/internal/text-button.js
var pr = class extends W {}, mr = d`:host{--_container-height: var(--md-text-button-container-height, 40px);--_disabled-label-text-color: var(--md-text-button-disabled-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-label-text-opacity: var(--md-text-button-disabled-label-text-opacity, 0.38);--_focus-label-text-color: var(--md-text-button-focus-label-text-color, var(--md-sys-color-primary, #6750a4));--_hover-label-text-color: var(--md-text-button-hover-label-text-color, var(--md-sys-color-primary, #6750a4));--_hover-state-layer-color: var(--md-text-button-hover-state-layer-color, var(--md-sys-color-primary, #6750a4));--_hover-state-layer-opacity: var(--md-text-button-hover-state-layer-opacity, 0.08);--_label-text-color: var(--md-text-button-label-text-color, var(--md-sys-color-primary, #6750a4));--_label-text-font: var(--md-text-button-label-text-font, var(--md-sys-typescale-label-large-font, var(--md-ref-typeface-plain, Roboto)));--_label-text-line-height: var(--md-text-button-label-text-line-height, var(--md-sys-typescale-label-large-line-height, 1.25rem));--_label-text-size: var(--md-text-button-label-text-size, var(--md-sys-typescale-label-large-size, 0.875rem));--_label-text-weight: var(--md-text-button-label-text-weight, var(--md-sys-typescale-label-large-weight, var(--md-ref-typeface-weight-medium, 500)));--_pressed-label-text-color: var(--md-text-button-pressed-label-text-color, var(--md-sys-color-primary, #6750a4));--_pressed-state-layer-color: var(--md-text-button-pressed-state-layer-color, var(--md-sys-color-primary, #6750a4));--_pressed-state-layer-opacity: var(--md-text-button-pressed-state-layer-opacity, 0.12);--_disabled-icon-color: var(--md-text-button-disabled-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-icon-opacity: var(--md-text-button-disabled-icon-opacity, 0.38);--_focus-icon-color: var(--md-text-button-focus-icon-color, var(--md-sys-color-primary, #6750a4));--_hover-icon-color: var(--md-text-button-hover-icon-color, var(--md-sys-color-primary, #6750a4));--_icon-color: var(--md-text-button-icon-color, var(--md-sys-color-primary, #6750a4));--_icon-size: var(--md-text-button-icon-size, 18px);--_pressed-icon-color: var(--md-text-button-pressed-icon-color, var(--md-sys-color-primary, #6750a4));--_container-shape-start-start: var(--md-text-button-container-shape-start-start, var(--md-text-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_container-shape-start-end: var(--md-text-button-container-shape-start-end, var(--md-text-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_container-shape-end-end: var(--md-text-button-container-shape-end-end, var(--md-text-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_container-shape-end-start: var(--md-text-button-container-shape-end-start, var(--md-text-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_leading-space: var(--md-text-button-leading-space, 12px);--_trailing-space: var(--md-text-button-trailing-space, 12px);--_with-leading-icon-leading-space: var(--md-text-button-with-leading-icon-leading-space, 12px);--_with-leading-icon-trailing-space: var(--md-text-button-with-leading-icon-trailing-space, 16px);--_with-trailing-icon-leading-space: var(--md-text-button-with-trailing-icon-leading-space, 16px);--_with-trailing-icon-trailing-space: var(--md-text-button-with-trailing-icon-trailing-space, 12px);--_container-color: none;--_disabled-container-color: none;--_disabled-container-opacity: 0}
`;
mr.styleSheet;
// node_modules/@material/web/button/text-button.js
var hr = class extends pr {};
hr.styles = [or, mr], hr = k([A("md-text-button")], hr);
// src/components/feedback.ts
var gr = class extends D {
	constructor(...e) {
		super(...e), this.dlg = null, this.snack = null, this.timer = 0, this.queue = [], this.n = 0;
	}
	static {
		this.properties = {
			dlg: { state: !0 },
			snack: { state: !0 }
		};
	}
	static {
		this.styles = [Kn, d`
    /* its own stacking context above the app bar and the navigation, so the scrim covers them */
    :host { position: fixed; z-index: 100; }
    md-dialog { max-width: min(560px, calc(100vw - 48px)); --md-dialog-container-color: var(--md-sys-color-surface-container-high); }
    md-dialog [slot="headline"] { font-family: inherit; }
    md-dialog [slot="icon"] { color: var(--md-sys-color-secondary); }
    md-dialog [slot="icon"] .ico { width: 24px; height: 24px; }
    md-dialog p { margin: 0; white-space: pre-line; color: var(--md-sys-color-on-surface-variant); }
    .snackbar { position: fixed; z-index: 50; left: 50%; bottom: 24px; transform: translateX(-50%); box-sizing: border-box;
      min-width: min(344px, calc(100vw - 32px)); max-width: min(672px, calc(100vw - 32px)); min-height: 48px; padding: 4px 4px 4px 16px;
      display: flex; gap: 4px; align-items: center; border-radius: var(--md-sys-shape-corner-extra-small);
      background: var(--md-sys-color-inverse-surface); color: var(--md-sys-color-inverse-on-surface); box-shadow: var(--md-sys-elevation-level3);
      font-size: var(--md-sys-typescale-body-medium-size); line-height: var(--md-sys-typescale-body-medium-line-height);
      animation: in var(--md-sys-motion-spring-spatial-default-duration) var(--md-sys-motion-spring-spatial-default) both; }
    .snackbar .text { flex: 1; padding: 10px 0; }
    .snackbar md-text-button { --md-text-button-label-text-color: var(--md-sys-color-inverse-primary);
      --md-text-button-hover-label-text-color: var(--md-sys-color-inverse-primary); --md-text-button-focus-label-text-color: var(--md-sys-color-inverse-primary);
      --md-text-button-pressed-label-text-color: var(--md-sys-color-inverse-primary); }
    .snackbar md-icon-button { --md-icon-button-icon-color: var(--md-sys-color-inverse-on-surface);
      --md-icon-button-hover-icon-color: var(--md-sys-color-inverse-on-surface); color: var(--md-sys-color-inverse-on-surface); }
    @keyframes in { from { transform: translate(-50%, 24px); opacity: 0; } }
    /* above the bottom of a compact window, clear of the thumb */
    @media (max-width: 599px) { .snackbar { bottom: 16px; } }
    @media (prefers-reduced-motion: reduce) { .snackbar { animation: none; } }
  `];
	}
	connectedCallback() {
		super.connectedCallback(), window.uxaUI = {
			confirm: (e) => new Promise((t) => {
				this.dlg = {
					...e,
					resolve: t
				};
			}),
			alert: (e, t) => new Promise((n) => {
				this.dlg = {
					title: e,
					text: t,
					alert: !0,
					confirm: "OK",
					icon: "circle-alert",
					resolve: () => n()
				};
			}),
			snackbar: (e, t = {}) => this.enqueue({
				text: e,
				...t,
				id: ++this.n
			})
		};
	}
	enqueue(e) {
		this.snack ? this.queue.push(e) : (this.snack = e, this.timer = window.setTimeout(() => this.dismiss(), e.duration ?? (e.action ? 8e3 : 5e3)));
	}
	dismiss() {
		clearTimeout(this.timer), this.snack = null;
		let e = this.queue.shift();
		e && setTimeout(() => this.enqueue(e), 150);
	}
	updated() {
		let e = this.renderRoot.querySelector("md-dialog");
		e && this.dlg && !e.open && e.show();
	}
	closed(e) {
		let t = e.target.returnValue === "ok", n = this.dlg?.resolve;
		this.dlg = null, n?.(t);
	}
	render() {
		let e = this.dlg, t = this.snack;
		return w`
      ${e ? w`<md-dialog type=${e.alert ? "alert" : E} @closed=${this.closed}>
        ${e.icon ? w`<span slot="icon">${O(ICON(e.icon))}</span>` : E}
        <div slot="headline">${e.title}</div>
        <form slot="content" id="f" method="dialog"><p>${e.text}</p></form>
        <div slot="actions">
          ${e.alert ? E : w`<md-text-button form="f" value="cancel" autofocus>${e.cancel || "Cancel"}</md-text-button>`}
          <md-text-button form="f" value="ok" ?autofocus=${!!e.alert}>${e.confirm || "OK"}</md-text-button>
        </div>
      </md-dialog>` : E}
      <div role="status" aria-live="polite">${t ? w`<div class="snackbar" @mouseenter=${() => clearTimeout(this.timer)}
          @mouseleave=${() => {
			this.timer = window.setTimeout(() => this.dismiss(), 3e3);
		}}>
        <span class="text">${t.text}</span>
        ${t.action ? w`<md-text-button @click=${() => {
			this.dismiss(), t.onAction?.();
		}}>${t.action}</md-text-button>` : E}
        <md-icon-button aria-label="Close" @click=${() => this.dismiss()}>${O(ICON("close"))}</md-icon-button>
      </div>` : E}</div>`;
	}
};
customElements.define("uxa-feedback", gr), document.body.append(document.createElement("uxa-feedback"));
// node_modules/@material/web/button/internal/filled-button.js
var _r = class extends W {
	renderElevationOrOutline() {
		return w`<md-elevation part="elevation"></md-elevation>`;
	}
}, vr = d`:host{--_container-color: var(--md-filled-button-container-color, var(--md-sys-color-primary, #6750a4));--_container-elevation: var(--md-filled-button-container-elevation, 0);--_container-height: var(--md-filled-button-container-height, 40px);--_container-shadow-color: var(--md-filled-button-container-shadow-color, var(--md-sys-color-shadow, #000));--_disabled-container-color: var(--md-filled-button-disabled-container-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-container-elevation: var(--md-filled-button-disabled-container-elevation, 0);--_disabled-container-opacity: var(--md-filled-button-disabled-container-opacity, 0.12);--_disabled-label-text-color: var(--md-filled-button-disabled-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-label-text-opacity: var(--md-filled-button-disabled-label-text-opacity, 0.38);--_focus-container-elevation: var(--md-filled-button-focus-container-elevation, 0);--_focus-label-text-color: var(--md-filled-button-focus-label-text-color, var(--md-sys-color-on-primary, #fff));--_hover-container-elevation: var(--md-filled-button-hover-container-elevation, 1);--_hover-label-text-color: var(--md-filled-button-hover-label-text-color, var(--md-sys-color-on-primary, #fff));--_hover-state-layer-color: var(--md-filled-button-hover-state-layer-color, var(--md-sys-color-on-primary, #fff));--_hover-state-layer-opacity: var(--md-filled-button-hover-state-layer-opacity, 0.08);--_label-text-color: var(--md-filled-button-label-text-color, var(--md-sys-color-on-primary, #fff));--_label-text-font: var(--md-filled-button-label-text-font, var(--md-sys-typescale-label-large-font, var(--md-ref-typeface-plain, Roboto)));--_label-text-line-height: var(--md-filled-button-label-text-line-height, var(--md-sys-typescale-label-large-line-height, 1.25rem));--_label-text-size: var(--md-filled-button-label-text-size, var(--md-sys-typescale-label-large-size, 0.875rem));--_label-text-weight: var(--md-filled-button-label-text-weight, var(--md-sys-typescale-label-large-weight, var(--md-ref-typeface-weight-medium, 500)));--_pressed-container-elevation: var(--md-filled-button-pressed-container-elevation, 0);--_pressed-label-text-color: var(--md-filled-button-pressed-label-text-color, var(--md-sys-color-on-primary, #fff));--_pressed-state-layer-color: var(--md-filled-button-pressed-state-layer-color, var(--md-sys-color-on-primary, #fff));--_pressed-state-layer-opacity: var(--md-filled-button-pressed-state-layer-opacity, 0.12);--_disabled-icon-color: var(--md-filled-button-disabled-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-icon-opacity: var(--md-filled-button-disabled-icon-opacity, 0.38);--_focus-icon-color: var(--md-filled-button-focus-icon-color, var(--md-sys-color-on-primary, #fff));--_hover-icon-color: var(--md-filled-button-hover-icon-color, var(--md-sys-color-on-primary, #fff));--_icon-color: var(--md-filled-button-icon-color, var(--md-sys-color-on-primary, #fff));--_icon-size: var(--md-filled-button-icon-size, 18px);--_pressed-icon-color: var(--md-filled-button-pressed-icon-color, var(--md-sys-color-on-primary, #fff));--_container-shape-start-start: var(--md-filled-button-container-shape-start-start, var(--md-filled-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_container-shape-start-end: var(--md-filled-button-container-shape-start-end, var(--md-filled-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_container-shape-end-end: var(--md-filled-button-container-shape-end-end, var(--md-filled-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_container-shape-end-start: var(--md-filled-button-container-shape-end-start, var(--md-filled-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_leading-space: var(--md-filled-button-leading-space, 24px);--_trailing-space: var(--md-filled-button-trailing-space, 24px);--_with-leading-icon-leading-space: var(--md-filled-button-with-leading-icon-leading-space, 16px);--_with-leading-icon-trailing-space: var(--md-filled-button-with-leading-icon-trailing-space, 24px);--_with-trailing-icon-leading-space: var(--md-filled-button-with-trailing-icon-leading-space, 24px);--_with-trailing-icon-trailing-space: var(--md-filled-button-with-trailing-icon-trailing-space, 16px)}
`;
vr.styleSheet;
// node_modules/@material/web/button/internal/shared-elevation-styles.cssresult.js
var yr = d`md-elevation{transition-duration:280ms}:host(:is([disabled],[soft-disabled])) md-elevation{transition:none}md-elevation{--md-elevation-level: var(--_container-elevation);--md-elevation-shadow-color: var(--_container-shadow-color)}:host(:focus-within) md-elevation{--md-elevation-level: var(--_focus-container-elevation)}:host(:hover) md-elevation{--md-elevation-level: var(--_hover-container-elevation)}:host(:active) md-elevation{--md-elevation-level: var(--_pressed-container-elevation)}:host(:is([disabled],[soft-disabled])) md-elevation{--md-elevation-level: var(--_disabled-container-elevation)}
`;
yr.styleSheet;
// node_modules/@material/web/button/filled-button.js
var br = class extends _r {};
br.styles = [
	or,
	yr,
	vr
], br = k([A("md-filled-button")], br);
// src/motion.ts
var xr = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
function Sr(e, t, n) {
	let r = document;
	if (!(e instanceof HTMLElement) || !r.startViewTransition || xr()) {
		t();
		return;
	}
	let i = document.documentElement, a = () => document.querySelector(n);
	e.style.viewTransitionName = "uxa-container", i.dataset.vt = "", r.startViewTransition(async () => {
		e.style.viewTransitionName = "", t(), await document.querySelector("#app > *")?.updateComplete;
		let n = a();
		n && (n.style.viewTransitionName = "uxa-container");
	}).finished.finally(() => {
		delete i.dataset.vt;
		let e = a();
		e && (e.style.viewTransitionName = "");
	});
}
// src/components/persona-filter.ts
var Cr = d`
    :host { display: inline-flex; }
    .anchor { position: relative; display: inline-flex; align-items: center; }
    /* M3 filter chip: 32dp high (48dp touch target from the row's padding), small corners, outlined */
    .chip { position: relative; display: inline-flex; align-items: center; gap: 8px; height: 32px; padding: 0 8px; margin: 0;
      border: 1px solid var(--md-sys-color-outline); border-radius: var(--md-sys-shape-corner-small); background: transparent;
      color: var(--md-sys-color-on-surface-variant); cursor: pointer; outline: none; --md-focus-ring-shape: var(--md-sys-shape-corner-small);
      font: var(--md-sys-typescale-label-large-weight) var(--md-sys-typescale-label-large-size) / var(--md-sys-typescale-label-large-line-height) var(--md-ref-typeface-plain);
      letter-spacing: var(--md-sys-typescale-label-large-tracking); }
    .chip::after { content: ""; position: absolute; inset: -8px 0; }   /* 48dp touch target */
    .chip .ico { width: 18px; height: 18px; }
    .chip.selected { background: var(--md-sys-color-secondary-container); color: var(--md-sys-color-on-secondary-container); border-color: transparent;
      padding: 0 12px 0 4px; border-radius: var(--md-sys-shape-corner-small) 0 0 var(--md-sys-shape-corner-small); }
    .label { max-width: 40ch; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    @media (max-width: 599px) { .title { display: none; } }
    .clear { position: relative; display: inline-grid; place-items: center; width: 32px; height: 32px; padding: 0; border: 0; cursor: pointer; outline: none;
      background: var(--md-sys-color-secondary-container); color: var(--md-sys-color-on-secondary-container); margin-left: 1px;
      border-radius: 0 var(--md-sys-shape-corner-small) var(--md-sys-shape-corner-small) 0; --md-focus-ring-shape: var(--md-sys-shape-corner-small); }
    .clear::after { content: ""; position: absolute; inset: -8px -4px; }
    .clear .ico { width: 18px; height: 18px; }
    .av { display: inline-flex; line-height: 0; }
    .av .badge { display: none; }
    md-menu { --md-menu-container-shape: var(--md-sys-shape-corner-large); min-width: 280px; max-height: min(70vh, 640px); }
    md-menu-item .ico { width: 24px; height: 24px; }
    .group { display: flex; align-items: center; gap: 8px; padding: 12px 16px 6px; font-size: var(--md-sys-typescale-label-medium-size);
      font-weight: var(--md-sys-typescale-emphasized-label-medium-weight); letter-spacing: var(--md-sys-typescale-label-medium-tracking); color: var(--md-sys-color-on-surface); }
    .group .share { color: var(--md-sys-color-on-surface-variant); font-weight: 400; }
    .gav { width: 20px; height: 20px; flex: none; display: grid; place-items: center; color: #fff; background: var(--gc);
      -webkit-mask: var(--gs) center / contain no-repeat; mask: var(--gs) center / contain no-repeat; }
    .gav .ico { width: 12px; height: 12px; }
`, wr = class extends D {
	constructor(...e) {
		super(...e), this.data = null, this.scope = "all", this.tab = "overview";
	}
	static {
		this.properties = {
			data: { attribute: !1 },
			scope: {},
			tab: {}
		};
	}
	pick(e) {
		H()?.navigate(this.tab, e);
	}
	render() {
		let e = H(), t = this.data;
		if (!e || !t) return E;
		let n = t.personas.find((e) => e.id === this.scope), r = (t) => w`<md-menu-item ?selected=${t.id === this.scope} @click=${() => this.pick(t.id)}>
        <span slot="start" class="av">${O(e.avatar(t, 32))}</span>
        <div slot="headline">${t.alias}</div><div slot="supporting-text">${t.title}, ${Math.round(100 * t.share)}%</div>
      </md-menu-item>`, i = t.groups || [];
		return w`<span class="anchor">
      <button id="anchor" class="chip ${n ? "selected" : ""}" style=${n ? `--gc: var(--g${n.group.color})` : ""} aria-haspopup="menu"
          aria-label=${n ? `Persona: ${n.alias}, ${n.title}. Change` : "Persona: all visitors. Choose a persona"}
          @click=${() => {
			let e = this.renderRoot.querySelector("md-menu");
			e && (e.open = !e.open);
		}}>
        <md-focus-ring></md-focus-ring><md-ripple></md-ripple>
        ${n ? w`<span class="av">${O(e.avatar(n, 24))}</span>` : O(ICON("users"))}
        <span class="label">${n ? w`${n.alias}<span class="title">, ${n.title}</span>` : "Persona"}</span>
        ${n ? E : O(ICON("arrow-drop-down"))}
      </button>
      ${n ? w`<button class="clear" aria-label="Show all visitors" @click=${() => this.pick("all")}>
        <md-focus-ring></md-focus-ring><md-ripple></md-ripple>${O(ICON("close"))}</button>` : E}
      <md-menu anchor="anchor" positioning="popover" anchor-corner="end-start" menu-corner="start-start">
        <md-menu-item ?selected=${this.scope === "all"} @click=${() => this.pick("all")}>
          <span slot="start" class="av">${O(ICON("users"))}</span><div slot="headline">All visitors</div>
          <div slot="supporting-text">The whole audience</div></md-menu-item>
        ${i.length ? i.map((e) => w`<md-divider role="separator" tabindex="-1"></md-divider>
            <div class="group" role="presentation" style="--gc:var(--g${e.color});--gs:var(--md-shape-${{
			1: "cookie-9",
			2: "clover-4",
			3: "triangle",
			4: "pentagon"
		}[e.color] || "circle"})"><span class="gav">${O(ICON(e.icon))}</span>${e.label}
              <span class="share">· ${Math.round(100 * e.share)}% of engaged visitors</span></div>
            ${e.personas.map((e) => t.personas.find((t) => t.id === e)).filter(Boolean).map(r)}`) : t.personas.map(r)}
      </md-menu></span>`;
	}
	static {
		this.styles = [Kn, Cr];
	}
};
customElements.define("uxa-persona-filter", wr);
// src/views/ui.ts
var G = () => H().h, K = (e) => e ? O(e) : E, q = (e, t = "", n = !1) => O(ICON(e, t, n)), J = class extends D {
	constructor(...e) {
		super(...e), this.data = null, this.scope = "all";
	}
	static {
		this.properties = {
			data: { attribute: !1 },
			scope: {}
		};
	}
	createRenderRoot() {
		return this;
	}
	go(e, t, n) {
		Sr(n, () => {
			H()?.navigate(e, t), window.scrollTo(0, 0);
		}, ".m3-detail .m3-hero");
	}
};
function Y(e, t, n, r) {
	return w`<header class="m3-page-head">
    <div class="m3-page-title"><h1 class="m3-headline">${e}</h1>${n ? w`<div class="m3-page-trailing">${n}</div>` : E}</div>
    ${r ?? E}
    ${t ? w`<p class="m3-supporting">${t}</p>` : E}
  </header>`;
}
function Tr(e, t, n) {
	return w`<div class="m3-filter-row" role="group" aria-label="Filters">
    <uxa-persona-filter .data=${e.data} .scope=${e.scope} tab=${t}></uxa-persona-filter>
    ${n ? w`<span class="m3-filter-divider" aria-hidden="true"></span>${n}` : E}
  </div>`;
}
function X(e, t, n) {
	return w`<div class="m3-card-head"><span class="m3-icon-box">${q(e)}</span><h2>${t}</h2>${n ?? E}</div>`;
}
function Er(e, t = "") {
	return w`<div class="m3-stats ${t}">${e.map((e) => w`<div class="m3-stat">
    <div class="m3-stat-label">${q(e.icon)}<span>${e.label}</span></div>
    <div class="m3-stat-value">${e.value}</div>${K(e.delta)}</div>`)}</div>`;
}
// src/views/overview.ts
function Dr(e) {
	let t = e.trends.periods, n = G();
	if (!t || !t.current) return E;
	let r = t.current, i = t.previous, a = (e, t, r) => e == null || t == null ? n.delta(null) : n.delta(e - t, r, { points: !0 });
	return Er([
		{
			icon: "users",
			label: `Visitors, last ${t.days} days`,
			value: n.num(r.visitors),
			delta: n.delta(t.change.visitors, !0)
		},
		{
			icon: "target",
			label: "Key conversion rate",
			value: n.pct(r.conversion_rate, 1),
			delta: a(r.conversion_rate, i.conversion_rate, !0)
		},
		{
			icon: "circle-check",
			label: "Task success rate",
			value: n.pct(r.task_success_rate),
			delta: a(r.task_success_rate, i.task_success_rate, !0)
		},
		{
			icon: "triangle-alert",
			label: "Friction signals per visit",
			value: (r.friction_per_session ?? 0).toFixed(2),
			delta: n.delta(t.change.friction_per_session, !1)
		},
		{
			icon: "layers",
			label: "Pages per visit",
			value: (r.pages_per_session ?? 0).toFixed(1),
			delta: n.delta(t.change.pages_per_session, null)
		}
	]);
}
function Or(e) {
	let t = G();
	return e.groups.map((n) => {
		let r = e.items.filter((e) => e.group === n.id);
		return r.length ? w`<section class="m3-card">${X(n.icon, n.label)}
      <ul class="m3-list">${r.map((e) => w`<li class="m3-list-item">
        <span class="m3-lead tone-${e.tone}">${q(t.TONE_ICON[e.tone])}</span>
        <div class="m3-list-text"><div class="m3-list-headline">${e.title}</div>
          <div class="m3-list-supporting">${e.text} ${e.basis === "measured" ? E : K(t.ev({
			basis: e.basis,
			confidence: e.confidence,
			why: ""
		}, { compact: !0 }))}</div></div>
      </li>`)}</ul></section>` : E;
	});
}
var kr = class extends J {
	groupsPane(e) {
		let t = G(), n = window.uxa;
		return w`<section class="m3-card m3-pane">
      ${X("users", "Persona groups")}
      <p class="m3-supporting">Choose a persona to focus every section on it.</p>
      <div class="m3-pgroups">
      ${e.groups.map((r) => w`<section class="m3-pgroup" aria-labelledby=${`og-${r.id}`}>
        <h3 class="m3-pgroup-head" id=${`og-${r.id}`} style="--gc:${t.gc(r)};--gshape:var(--md-shape-${t.gshape(r)})">
          <span class="m3-swatch sm">${q(r.icon)}</span><span class="m3-pgroup-name">${r.label}</span>
          <span class="m3-pgroup-share">${t.pct(r.share)} of engaged visitors</span></h3>
        <ul class="m3-list dense m3-pgroup-list">${r.personas.map((r) => {
			let i = e.personas.find((e) => e.id === r);
			return w`<li><button class="m3-list-item interactive" data-scope=${i.id} style="--gc:${t.gc(i.group)}">
            <span class="m3-lead">${K(n.avatar(i, 40))}</span>
            <span class="m3-list-text"><span class="m3-list-headline">${i.alias}</span><span class="m3-list-supporting">${i.title}</span></span>
            <span class="m3-trailing">${t.pct(i.share)}</span></button></li>`;
		})}</ul></section>`)}
      </div>
    </section>`;
	}
	personaBanner(e) {
		let t = G(), n = window.uxa;
		return w`<section class="m3-card m3-hero" style="--gc:${t.gc(e.group)}">
      ${K(n.avatar(e, 72))}
      <div class="m3-hero-text"><h2 class="m3-title-large">${e.alias}, ${e.title} ${K(t.ev(e.claims.identity))}</h2>
        <p class="m3-supporting">${q(e.group.icon, "sm")} ${e.group.label}, ${t.num(e.visitors)} visitors, ${t.pct(e.share)} of engaged visitors</p>
        <p>${e.summary}</p>
        <div class="m3-actions"><md-filled-button @click=${() => this.go("personas")}>Open persona</md-filled-button>
          <md-text-button @click=${() => this.go("overview", "all")}>Show all visitors</md-text-button></div></div>
    </section>`;
	}
	render() {
		let e = this.data;
		if (!e) return E;
		let t = e._persona, n = e.trends.periods.days || 30;
		return w`
      ${Y("Overview", `Last ${n} days compared with the ${n} days before`, void 0, Tr(this, "overview"))}
      ${t ? this.personaBanner(t) : E}
      ${Dr(e)}
      <div class="m3-feed ${t ? "single" : ""}">
        <div class="m3-feed-main">${Or(e.insights)}</div>
        ${t ? E : w`<aside class="m3-feed-side" aria-label="Persona groups">${this.groupsPane(e)}</aside>`}
      </div>
      <h2 class="m3-section-title">Who they are</h2>
      ${K(G().whoCards(e, t))}`;
	}
};
customElements.define("uxa-overview", kr);
// node_modules/@material/web/labs/behaviors/focusable.js
var Ar = Symbol("isFocusable"), jr = Symbol("privateIsFocusable"), Mr = Symbol("externalTabIndex"), Nr = Symbol("isUpdatingTabIndex"), Pr = Symbol("updateTabIndex");
function Fr(e) {
	var t, n, r;
	class i extends e {
		constructor() {
			super(...arguments), this[t] = !0, this[n] = null, this[r] = !1;
		}
		get [Ar]() {
			return this[jr];
		}
		set [Ar](e) {
			this[Ar] !== e && (this[jr] = e, this[Pr]());
		}
		connectedCallback() {
			super.connectedCallback(), this[Pr]();
		}
		attributeChangedCallback(e, t, n) {
			e === "tabindex" ? (this.requestUpdate("tabIndex", Number(t ?? -1)), this[Nr] || (this.hasAttribute("tabindex") ? this[Mr] = this.tabIndex : (this[Mr] = null, this[Pr]()))) : super.attributeChangedCallback(e, t, n);
		}
		[(t = jr, n = Mr, r = Nr, Pr)]() {
			let e = this[Ar] ? 0 : -1, t = this[Mr] ?? e;
			this[Nr] = !0, this.tabIndex = t, this[Nr] = !1;
		}
	}
	return k([j({ noAccessor: !0 })], i.prototype, "tabIndex", void 0), i;
}
// node_modules/@material/web/tabs/internal/tab.js
var Ir = Symbol("animateIndicator"), Lr = Fr(D), Z = class extends Lr {
	get selected() {
		return this.active;
	}
	set selected(e) {
		this.active = e;
	}
	constructor() {
		super(), this.isTab = !0, this.active = !1, this.hasIcon = !1, this.iconOnly = !1, this.fullWidthIndicator = !1, this.internals = this.attachInternals(), this.internals.role = "tab", this.addEventListener("keydown", this.handleKeydown.bind(this));
	}
	render() {
		let e = w`<div class="indicator"></div>`;
		return w`<div
      class="button"
      role="presentation"
      @click=${this.handleContentClick}>
      <md-focus-ring part="focus-ring" inward .control=${this}></md-focus-ring>
      <md-elevation part="elevation"></md-elevation>
      <md-ripple .control=${this}></md-ripple>
      <div
        class="content ${ct(this.getContentClasses())}"
        role="presentation">
        <slot name="icon" @slotchange=${this.handleIconSlotChange}></slot>
        <slot @slotchange=${this.handleSlotChange}></slot>
        ${this.fullWidthIndicator ? E : e}
      </div>
      ${this.fullWidthIndicator ? e : E}
    </div>`;
	}
	getContentClasses() {
		return {
			"has-icon": this.hasIcon,
			"has-label": !this.iconOnly
		};
	}
	updated() {
		this.internals.ariaSelected = String(this.active);
	}
	async handleKeydown(e) {
		await 0, e.defaultPrevented || (e.key === "Enter" || e.key === " ") && (e.preventDefault(), this.click());
	}
	handleContentClick(e) {
		e.stopPropagation(), this.click();
	}
	[Ir](e) {
		if (!this.indicator) return;
		this.indicator.getAnimations().forEach((e) => {
			e.cancel();
		});
		let t = this.getKeyframes(e);
		t !== null && this.indicator.animate(t, {
			duration: 250,
			easing: P.EMPHASIZED
		});
	}
	getKeyframes(e) {
		let t = Rr();
		if (!this.active) return t ? [{ opacity: 1 }, { transform: "none" }] : null;
		let n = {}, r = e.indicator?.getBoundingClientRect() ?? {}, i = r.left, a = r.width, o = this.indicator.getBoundingClientRect(), s = o.left, c = a / o.width;
		return !t && i !== void 0 && s !== void 0 && !isNaN(c) ? n.transform = `translateX(${(i - s).toFixed(4)}px) scaleX(${c.toFixed(4)})` : n.opacity = 0, [n, { transform: "none" }];
	}
	handleSlotChange() {
		this.iconOnly = !1;
		for (let e of this.assignedDefaultNodes) {
			let t = e.nodeType === Node.TEXT_NODE && !!e.wholeText.match(/\S/);
			if (e.nodeType === Node.ELEMENT_NODE || t) return;
		}
		this.iconOnly = !0;
	}
	handleIconSlotChange() {
		this.hasIcon = this.assignedIcons.length > 0;
	}
};
k([j({
	type: Boolean,
	reflect: !0,
	attribute: "md-tab"
})], Z.prototype, "isTab", void 0), k([j({
	type: Boolean,
	reflect: !0
})], Z.prototype, "active", void 0), k([j({ type: Boolean })], Z.prototype, "selected", null), k([j({
	type: Boolean,
	attribute: "has-icon"
})], Z.prototype, "hasIcon", void 0), k([j({
	type: Boolean,
	attribute: "icon-only"
})], Z.prototype, "iconOnly", void 0), k([N(".indicator")], Z.prototype, "indicator", void 0), k([M()], Z.prototype, "fullWidthIndicator", void 0), k([$e({ flatten: !0 })], Z.prototype, "assignedDefaultNodes", void 0), k([Qe({
	slot: "icon",
	flatten: !0
})], Z.prototype, "assignedIcons", void 0);
function Rr() {
	return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
// node_modules/@material/web/tabs/internal/tabs.js
var zr = class extends D {
	get activeTab() {
		return this.tabs.find((e) => e.active) ?? null;
	}
	set activeTab(e) {
		e && this.activateTab(e);
	}
	get activeTabIndex() {
		return this.tabs.findIndex((e) => e.active);
	}
	set activeTabIndex(e) {
		let t = () => {
			let t = this.tabs[e];
			t && this.activateTab(t);
		};
		this.slotElement ? t() : this.updateComplete.then(t);
	}
	get focusedTab() {
		return this.tabs.find((e) => e.matches(":focus-within"));
	}
	constructor() {
		super(), this.autoActivate = !1, this.internals = this.attachInternals(), this.internals.role = "tablist", this.addEventListener("keydown", this.handleKeydown.bind(this)), this.addEventListener("keyup", this.handleKeyup.bind(this)), this.addEventListener("focusout", this.handleFocusout.bind(this));
	}
	async scrollToTab(e) {
		await this.updateComplete;
		let { tabs: t } = this;
		if (e ??= this.activeTab, !e || !t.includes(e) || !this.tabsScrollerElement) return;
		for (let e of this.tabs) await e.updateComplete;
		let n = e.offsetLeft, r = e.offsetWidth, i = this.scrollLeft, a = this.offsetWidth, o = n - 48, s = n + r - a + 48, c = Math.min(o, Math.max(s, i)), l = this.focusedTab ? "auto" : "instant";
		this.tabsScrollerElement.scrollTo({
			behavior: l,
			top: 0,
			left: c
		});
	}
	render() {
		return w`
      <div class="tabs">
        <slot
          @slotchange=${this.handleSlotChange}
          @click=${this.handleTabClick}></slot>
      </div>
      <md-divider part="divider"></md-divider>
    `;
	}
	async handleTabClick(e) {
		let t = e.target;
		await 0, e.defaultPrevented || !Br(t) || t.active || this.activateTab(t);
	}
	activateTab(e) {
		let { tabs: t } = this, n = this.activeTab;
		if (t.includes(e) && n !== e) {
			for (let n of t) n.active = n === e;
			if (n) {
				if (!this.dispatchEvent(new Event("change", {
					bubbles: !0,
					cancelable: !0
				}))) {
					for (let e of t) e.active = e === n;
					return;
				}
				e[Ir](n);
			}
			this.updateFocusableTab(e), this.scrollToTab(e);
		}
	}
	updateFocusableTab(e) {
		for (let t of this.tabs) t.tabIndex = t === e ? 0 : -1;
	}
	async handleKeydown(e) {
		await 0;
		let t = e.key === "ArrowLeft", n = e.key === "ArrowRight", r = e.key === "Home", i = e.key === "End";
		if (e.defaultPrevented || !t && !n && !r && !i) return;
		let { tabs: a } = this;
		if (a.length < 2) return;
		e.preventDefault();
		let o;
		if (r || i) o = r ? 0 : a.length - 1;
		else {
			let e = getComputedStyle(this).direction === "rtl" ? t : n, { focusedTab: r } = this;
			if (!r) o = e ? 0 : a.length - 1;
			else {
				let t = this.tabs.indexOf(r);
				o = e ? t + 1 : t - 1, o >= a.length ? o = 0 : o < 0 && (o = a.length - 1);
			}
		}
		let s = a[o];
		s.focus(), this.autoActivate ? this.activateTab(s) : this.updateFocusableTab(s);
	}
	handleKeyup() {
		this.scrollToTab(this.focusedTab ?? this.activeTab);
	}
	handleFocusout() {
		if (this.matches(":focus-within")) return;
		let { activeTab: e } = this;
		e && this.updateFocusableTab(e);
	}
	handleSlotChange() {
		let e = this.tabs[0];
		!this.activeTab && e && this.activateTab(e), this.scrollToTab(this.activeTab);
	}
};
k([Qe({
	flatten: !0,
	selector: "[md-tab]"
})], zr.prototype, "tabs", void 0), k([j({
	type: Number,
	attribute: "active-tab-index"
})], zr.prototype, "activeTabIndex", null), k([j({
	type: Boolean,
	attribute: "auto-activate"
})], zr.prototype, "autoActivate", void 0), k([N(".tabs")], zr.prototype, "tabsScrollerElement", void 0), k([N("slot")], zr.prototype, "slotElement", void 0);
function Br(e) {
	return e instanceof HTMLElement && e.hasAttribute("md-tab");
}
// node_modules/@material/web/tabs/internal/tabs-styles.cssresult.js
var Vr = d`:host{box-sizing:border-box;display:flex;flex-direction:column;overflow:auto;scroll-behavior:smooth;scrollbar-width:none;position:relative}:host([hidden]){display:none}:host::-webkit-scrollbar{display:none}.tabs{align-items:end;display:flex;height:100%;overflow:inherit;scroll-behavior:inherit;scrollbar-width:inherit;justify-content:space-between;width:100%}::slotted(*){flex:1}::slotted([active]){z-index:1}
`;
Vr.styleSheet;
// node_modules/@material/web/tabs/tabs.js
var Hr = class extends zr {};
Hr.styles = [Vr], Hr = k([A("md-tabs")], Hr);
// node_modules/@material/web/tabs/internal/secondary-tab.js
var Ur = class extends Z {
	constructor() {
		super(...arguments), this.fullWidthIndicator = !0;
	}
}, Wr = d`:host{--_active-indicator-color: var(--md-secondary-tab-active-indicator-color, var(--md-sys-color-primary, #6750a4));--_active-indicator-height: var(--md-secondary-tab-active-indicator-height, 2px);--_active-label-text-color: var(--md-secondary-tab-active-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_container-color: var(--md-secondary-tab-container-color, var(--md-sys-color-surface, #fef7ff));--_container-elevation: var(--md-secondary-tab-container-elevation, 0);--_container-height: var(--md-secondary-tab-container-height, 48px);--_focus-label-text-color: var(--md-secondary-tab-focus-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_hover-label-text-color: var(--md-secondary-tab-hover-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_hover-state-layer-color: var(--md-secondary-tab-hover-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--_hover-state-layer-opacity: var(--md-secondary-tab-hover-state-layer-opacity, 0.08);--_label-text-font: var(--md-secondary-tab-label-text-font, var(--md-sys-typescale-title-small-font, var(--md-ref-typeface-plain, Roboto)));--_label-text-line-height: var(--md-secondary-tab-label-text-line-height, var(--md-sys-typescale-title-small-line-height, 1.25rem));--_label-text-size: var(--md-secondary-tab-label-text-size, var(--md-sys-typescale-title-small-size, 0.875rem));--_label-text-weight: var(--md-secondary-tab-label-text-weight, var(--md-sys-typescale-title-small-weight, var(--md-ref-typeface-weight-medium, 500)));--_pressed-label-text-color: var(--md-secondary-tab-pressed-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_pressed-state-layer-color: var(--md-secondary-tab-pressed-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--_pressed-state-layer-opacity: var(--md-secondary-tab-pressed-state-layer-opacity, 0.12);--_active-focus-icon-color: var(--md-secondary-tab-active-focus-icon-color, );--_active-focus-label-text-color: var(--md-secondary-tab-active-focus-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_active-hover-icon-color: var(--md-secondary-tab-active-hover-icon-color, );--_active-hover-label-text-color: var(--md-secondary-tab-active-hover-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_active-hover-state-layer-color: var(--md-secondary-tab-active-hover-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--_active-hover-state-layer-opacity: var(--md-secondary-tab-active-hover-state-layer-opacity, 0.08);--_active-icon-color: var(--md-secondary-tab-active-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_active-indicator-shape: var(--md-secondary-tab-active-indicator-shape, 0);--_active-pressed-icon-color: var(--md-secondary-tab-active-pressed-icon-color, );--_active-pressed-label-text-color: var(--md-secondary-tab-active-pressed-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_active-pressed-state-layer-color: var(--md-secondary-tab-active-pressed-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--_active-pressed-state-layer-opacity: var(--md-secondary-tab-active-pressed-state-layer-opacity, 0.12);--_label-text-color: var(--md-secondary-tab-label-text-color, var(--md-sys-color-on-surface-variant, #49454f));--_focus-icon-color: var(--md-secondary-tab-focus-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_hover-icon-color: var(--md-secondary-tab-hover-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_icon-size: var(--md-secondary-tab-icon-size, 24px);--_icon-color: var(--md-secondary-tab-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_pressed-icon-color: var(--md-secondary-tab-pressed-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_container-shape-start-start: var(--md-secondary-tab-container-shape-start-start, var(--md-secondary-tab-container-shape, var(--md-sys-shape-corner-none, 0px)));--_container-shape-start-end: var(--md-secondary-tab-container-shape-start-end, var(--md-secondary-tab-container-shape, var(--md-sys-shape-corner-none, 0px)));--_container-shape-end-end: var(--md-secondary-tab-container-shape-end-end, var(--md-secondary-tab-container-shape, var(--md-sys-shape-corner-none, 0px)));--_container-shape-end-start: var(--md-secondary-tab-container-shape-end-start, var(--md-secondary-tab-container-shape, var(--md-sys-shape-corner-none, 0px)))}
`;
Wr.styleSheet;
// node_modules/@material/web/tabs/internal/tab-styles.cssresult.js
var Gr = d`:host{display:inline-flex;align-items:center;justify-content:center;outline:none;padding:0 16px;position:relative;-webkit-tap-highlight-color:rgba(0,0,0,0);vertical-align:middle;user-select:none;font-family:var(--_label-text-font);font-size:var(--_label-text-size);line-height:var(--_label-text-line-height);font-weight:var(--_label-text-weight);color:var(--_label-text-color);z-index:0;--md-ripple-hover-color: var(--_hover-state-layer-color);--md-ripple-hover-opacity: var(--_hover-state-layer-opacity);--md-ripple-pressed-color: var(--_pressed-state-layer-color);--md-ripple-pressed-opacity: var(--_pressed-state-layer-opacity);--md-elevation-level: var(--_container-elevation)}md-focus-ring{--md-focus-ring-shape: 8px}:host([active]) md-focus-ring{margin-bottom:calc(var(--_active-indicator-height) + 1px)}.button::before{background:var(--_container-color);content:"";inset:0;position:absolute;z-index:-1}.button::before,md-ripple,md-elevation{border-start-start-radius:var(--_container-shape-start-start);border-start-end-radius:var(--_container-shape-start-end);border-end-end-radius:var(--_container-shape-end-end);border-end-start-radius:var(--_container-shape-end-start)}.content{position:relative;box-sizing:border-box;display:inline-flex;flex-direction:row;align-items:center;justify-content:center;height:var(--_container-height);gap:8px}.indicator{position:absolute;box-sizing:border-box;z-index:-1;transform-origin:bottom left;background:var(--_active-indicator-color);border-radius:var(--_active-indicator-shape);height:var(--_active-indicator-height);inset:auto 0 0 0;opacity:0}::slotted([slot=icon]){display:inline-flex;position:relative;writing-mode:horizontal-tb;fill:currentColor;color:var(--_icon-color);font-size:var(--_icon-size);width:var(--_icon-size);height:var(--_icon-size)}:host(:hover){color:var(--_hover-label-text-color);cursor:pointer}:host(:hover) ::slotted([slot=icon]){color:var(--_hover-icon-color)}:host(:focus){color:var(--_focus-label-text-color)}:host(:focus) ::slotted([slot=icon]){color:var(--_focus-icon-color)}:host(:active){color:var(--_pressed-label-text-color)}:host(:active) ::slotted([slot=icon]){color:var(--_pressed-icon-color)}:host([active]) .indicator{opacity:1}:host([active]){color:var(--_active-label-text-color);--md-ripple-hover-color: var(--_active-hover-state-layer-color);--md-ripple-hover-opacity: var(--_active-hover-state-layer-opacity);--md-ripple-pressed-color: var(--_active-pressed-state-layer-color);--md-ripple-pressed-opacity: var(--_active-pressed-state-layer-opacity)}:host([active]) ::slotted([slot=icon]){color:var(--_active-icon-color)}:host([active]:hover){color:var(--_active-hover-label-text-color)}:host([active]:hover) ::slotted([slot=icon]){color:var(--_active-hover-icon-color)}:host([active]:focus){color:var(--_active-focus-label-text-color)}:host([active]:focus) ::slotted([slot=icon]){color:var(--_active-focus-icon-color)}:host([active]:active){color:var(--_active-pressed-label-text-color)}:host([active]:active) ::slotted([slot=icon]){color:var(--_active-pressed-icon-color)}:host,::slotted(*){white-space:nowrap}@media(forced-colors: active){.indicator{background:CanvasText}}
`;
Gr.styleSheet;
// node_modules/@material/web/tabs/secondary-tab.js
var Kr = class extends Ur {};
Kr.styles = [Gr, Wr], Kr = k([A("md-secondary-tab")], Kr);
// src/views/fit.ts
var qr = .3, Jr = .45, Yr = .6, Xr = (e) => `${Math.round(100 * e)}%`, Zr = (e) => e >= Yr ? "Strong match" : e >= Jr ? "Moderate match" : e >= qr ? "Weak match" : "No match", Qr = (e) => `Content mix ${Xr(e.topic)} · Role ${Xr(e.role)} · Tasks ${Xr(e.tasks)}`, $r = () => w`<details class="m3-expand"><summary>${q("info", "sm")}<span>How is the match calculated?</span>${q("arrow-drop-down", "m3-chevron")}</summary>
  <p class="m3-body">The match says how well a persona's description agrees with what one group of real visitors actually does on the website.
    It combines three comparisons:</p>
  <ul class="m3-bullets">
    <li><strong>Content mix (45%)</strong>: are the topics the persona should read the ones this group reads?</li>
    <li><strong>Role (40%)</strong>: what share of the group behaves like the persona's role, for example a researcher?</li>
    <li><strong>Tasks (15%)</strong>: does the group attempt the tasks the persona is expected to do?</li>
  </ul>
  <p class="m3-note">Below 30%: no match. 30 to 44%: weak, worth checking. 45 to 59%: moderate. 60% and up: strong.
    Each group is matched to at most one persona, best matches first. Behaviour alone can't prove who someone is, so even a strong match is a lead, not proof.</p>
</details>`, ei = [
	"Profile",
	"Jobs and pains",
	"Journey",
	"Evidence"
], ti = class extends J {
	constructor(...e) {
		super(...e), this.tab = 0;
	}
	static {
		this.properties = {
			...J.properties,
			tab: { state: !0 }
		};
	}
	list(e) {
		let t = G(), n = window.uxa;
		return w`<nav class="m3-card m3-list-pane" aria-label="Personas">
      ${e.groups.map((r) => w`<section class="m3-pgroup" aria-labelledby=${`pg-${r.id}`}>
        <h2 class="m3-pgroup-head" id=${`pg-${r.id}`} style="--gc:${t.gc(r)};--gshape:var(--md-shape-${t.gshape(r)})">
          <span class="m3-swatch sm">${q(r.icon)}</span><span class="m3-pgroup-name">${r.label}</span>
          <span class="m3-pgroup-share">${t.pct(r.share)} of engaged visitors</span></h2>
        <ul class="m3-list m3-pgroup-list">${r.personas.map((r) => {
			let i = e.personas.find((e) => e.id === r), a = r === this.scope;
			return w`<li><button class="m3-list-item interactive ${a ? "selected" : ""}" aria-current=${a ? "true" : "false"}
              style="--gc:${t.gc(i.group)}" @click=${(e) => {
				this.tab = 0, this.go("personas", a ? "all" : i.id, a ? null : e.currentTarget);
			}}>
            <span class="m3-lead">${K(n.avatar(i, 40))}</span>
            <span class="m3-list-text"><span class="m3-list-headline">${i.alias}
              ${i.continuity && i.continuity.emerging ? w`<span class="m3-badge-new">New</span>` : E}</span>
              <span class="m3-list-supporting">${i.title}</span></span>
            <span class="m3-trailing">${t.pct(i.share)}</span></button></li>`;
		})}</ul></section>`)}
    </nav>`;
	}
	empty(e) {
		let t = G();
		return w`<div class="m3-detail-empty">
      <section class="m3-card m3-empty">${q("users", "lg")}
        <h2 class="m3-title-large">Choose a persona</h2>
        <p class="m3-supporting">Personas start as written hypotheses about who uses the site. Visitors are grouped by behaviour, and each group is
          matched to the hypothesis it fits best. The marker next to each name shows how sure that match is.</p></section>
      ${e.unsupported_hypotheses.length ? w`<section class="m3-card outlined">${X("circle-x", "Hypotheses the data does not support")}
        <ul class="m3-list">${e.unsupported_hypotheses.map((e) => w`<li class="m3-list-item"><span class="m3-lead tone-neutral">${q("user")}</span>
          <div class="m3-list-text"><div class="m3-list-headline">${e.alias}, ${e.title} ${K(t.ev({
			basis: "assumption",
			confidence: "low",
			why: e.rationale,
			validate: e.validate
		}))}</div>
          <div class="m3-list-supporting">${e.summary || ""} ${e.overlaps_with ? `Its expected behaviour overlaps with ${e.overlaps_with}, who explains that group better.` : "No behaviour group fits it."}</div></div></li>`)}</ul></section>` : E}
      ${K(t.continuityCard(e))}
      <p class="m3-supporting">${q("id-card", "sm")} Upload your team's own persona sedcards in
        <a href="/connectors" data-tab-link="connectors" data-anchor="sedcards">Connectors</a>.</p>
    </div>`;
	}
	detail(e, t) {
		let n = G(), r = window.uxa, i = n.gc(t.group), a = t.trend && t.trend.change, o = t.identity_source === "team" ? ", named from your sedcard" : t.identity_source === "unexplained" ? ", not explained by any hypothesis" : "";
		return w`<article class="m3-detail" aria-label=${`Persona ${t.alias}`} style="--gc:${i};--gshape:var(--md-shape-${n.gshape(t.group)})">
      <div class="m3-detail-top">
        <md-icon-button class="m3-back" aria-label="All personas" @click=${() => this.go("personas", "all")}>${q("arrow-back")}</md-icon-button>
      </div>
      <section class="m3-card m3-hero">
        ${K(r.avatar(t, 88))}
        <div class="m3-hero-text">
          <h2 class="m3-headline-small">${t.alias}, ${t.title} ${K(n.ev(t.claims.identity))}</h2>
          <p class="m3-supporting">${q(t.group.icon, "sm")} ${t.group.label}, ${n.num(t.visitors)} visitors, ${n.pct(t.share)} of engaged visitors${o}</p>
          <p class="m3-body-large">${t.summary}</p>
          <div class="m3-actions">
            <md-filled-button @click=${() => this.go("journeys")}>Journey map</md-filled-button>
            <md-text-button @click=${() => this.go("personas", "all")}>Show all visitors</md-text-button></div>
        </div>
      </section>
      ${Er([
			{
				icon: "target",
				label: "Converts",
				value: n.pct(t.metrics.conversion_rate)
			},
			{
				icon: "circle-check",
				label: "Task success",
				value: n.pct(t.metrics.task_success_rate)
			},
			{
				icon: "triangle-alert",
				label: "Friction per visit",
				value: t.metrics.friction_per_session
			},
			{
				icon: "gauge",
				label: "Intent, 0 to 100",
				value: t.metrics.avg_intent
			},
			{
				icon: "trending-up",
				label: "Change, 30 days",
				value: a == null ? "–" : `${a > 0 ? "+" : ""}${Math.round(100 * a)}%`
			}
		], "compact")}
      <md-tabs aria-label="Persona details" .activeTabIndex=${this.tab} @change=${(e) => {
			this.tab = e.target.activeTabIndex;
		}}>
        ${ei.map((e) => w`<md-secondary-tab>${e}</md-secondary-tab>`)}
      </md-tabs>
      <div class="m3-tab-panel" role="tabpanel" aria-label=${ei[this.tab]}>${this.panel(e, t)}</div>
    </article>`;
	}
	panel(e, t) {
		let n = G(), r = n.gc(t.group);
		switch (this.tab) {
			case 0: return K(n.whoCards(e, t));
			case 1: return w`<div class="m3-grid-2">
        <section class="m3-card">${X("target", "Jobs to be done", K(n.ev(t.claims.jobs)))}<ol class="m3-numbered">${t.jobs.map((e) => w`<li>${e}</li>`)}</ol></section>
        <section class="m3-card">${X("list-checks", "Tasks and how well they go", t.tasks[0] ? K(n.ev(t.tasks[0].claims.success)) : E)}
          ${K(n.bars(t.goals, {
				label: "task",
				value: "success_rate",
				fmt: (e) => n.pct(e),
				max: 1,
				color: r,
				tip: (e) => `${e.task}: ${n.pct(e.success_rate)} success across ${n.num(e.visitors)} visitors`
			}))}<p class="m3-note">Bar = task success rate.</p></section>
        <section class="m3-card">${X("triangle-alert", "Pains")}
          ${t.pains.length ? w`<ul class="m3-list">${t.pains.slice(0, 5).map((e) => w`<li class="m3-list-item"><span class="m3-lead tone-negative">${q(n.SIGNAL_ICON[e.signal] || "triangle-alert")}</span>
            <div class="m3-list-text"><div class="m3-list-headline wrap">${e.statement}</div><div class="m3-list-supporting">${n.pct(e.share)} of this persona ${K(n.ev(e.claims.cause, { compact: !0 }))}</div></div></li>`)}</ul>` : w`<p class="m3-supporting">No pain clears the threshold.</p>`}</section>
        <section class="m3-card">${X("book-open", "Needs", K(n.ev(t.claims.needs)))}${K(n.bars(t.needs.content_needs.slice(0, 6), {
				value: "share",
				fmt: (e) => n.pct(e),
				max: 1,
				color: r
			}))}
          ${t.needs.content_gaps.length ? w`<p class="m3-note">${q("search-x", "sm")} Searches that don't find anything: ${t.needs.content_gaps.slice(0, 4).map((e) => `“${e.query}”`).join(", ")}</p>` : E}</section>
      </div>`;
			case 2: return w`<section class="m3-card">${X("route", "Journey at a glance")}
        <ol class="m3-stage-chain">${t.journey_map.stages.map((e) => w`<li class="m3-stage">
          <span class="m3-stage-icon">${q(n.STAGE_ICON[e.stage] || "flag")}</span>
          <span class="m3-list-headline">${n.cap(e.stage)}</span>
          <span class="m3-list-supporting">${n.pct(e.share)} reach it</span>
          <span class="feel ${e.feeling}">${q(n.FEEL_ICON[e.feeling], "sm")} ${n.cap(e.feeling)}</span></li>`)}</ol>
        <div class="m3-actions"><md-filled-button @click=${() => this.go("journeys")}>Open ${t.alias}'s journey map</md-filled-button></div></section>`;
			default: return w`<div class="m3-stack">
        ${t.hypothesis ? w`<section class="m3-card">${X("lightbulb", t.identity_source === "team" ? `Original hypothesis: ${t.hypothesis.alias}, ${t.hypothesis.title}` : `Our hypothesis: ${t.hypothesis.alias}, ${t.hypothesis.title}`)}
          ${t.identity_source === "team" ? w`<p class="m3-supporting">Your sedcard's name is used instead.</p>` : E}
          <p>${t.hypothesis.summary || ""}</p>
          <dl class="m3-defs">
            <dt>Why we assumed it</dt><dd>${t.hypothesis.rationale || ""}</dd>
            <dt>How to check</dt><dd>${t.hypothesis.validate || ""}</dd>
            <dt>Match with the data</dt><dd>${Xr(t.hypothesis.fit.score)}, ${Zr(t.hypothesis.fit.score).toLowerCase()} (${Qr(t.hypothesis.fit).toLowerCase()})</dd>
            <dt>Origin</dt><dd>${t.hypothesis.origin || ""}</dd></dl>
          <div class="m3-expanders">${$r()}</div>
          ${String(t.hypothesis.id).startsWith("draft_") ? w`<div class="m3-actions"><md-text-button data-remove-hyp=${t.hypothesis.id}>Remove this accepted draft</md-text-button></div>` : E}
        </section>` : E}
        ${t.draft ? K(n.draftPanel(t)) : E}
        ${K(n.teamCardPanel(t))}
        <section class="m3-card">${K(n.historyPanel(t))}</section>
      </div>`;
		}
	}
	render() {
		let e = this.data;
		if (!e) return E;
		if (!e.personas.length) return w`${Y("Personas")}<p class="m3-supporting">Not enough data to form personas yet.</p>`;
		let t = e._persona;
		return w`
      ${Y("Personas", `${e.personas.length} personas in ${e.groups.length} groups, from behaviour tested against our hypotheses`)}
      <div class="m3-list-detail ${t ? "has-detail" : ""}">
        ${this.list(e)}
        <div class="m3-detail-pane">${t ? this.detail(e, t) : this.empty(e)}</div>
      </div>`;
	}
};
customElements.define("uxa-personas", ti);
// src/views/journey-map.ts
var ni = {
	get: (e, t) => {
		try {
			return localStorage.getItem(e) || t;
		} catch {
			return t;
		}
	},
	set: (e, t) => {
		try {
			localStorage.setItem(e, t);
		} catch {}
	}
}, Q = ni.get("uxa-emo", "aggregated") === "individual", ri = (e) => Math.abs(e) < .05 ? "0.0" : e > 0 ? `+${e.toFixed(1)}` : e.toFixed(1), ii = {
	positive: "positive",
	neutral: "neutral",
	frustrated: "negative"
}, ai = (e) => {
	let t = /^(.*?)\s*\(([^)]+)\)\s*$/.exec(e || "");
	return t ? [t[2], t[1]] : [e, ""];
}, oi = (e) => {
	let t = e.split("/").filter(Boolean);
	return t.length > 1 ? `…/${t[t.length - 1]}` : e;
}, si = (e) => e.struggle_share == null ? `${e.friction_rate.toFixed(2)} friction signals per page` : `${Math.round(100 * e.struggle_share)}% struggled`;
function ci(e) {
	let t = e.feeling_settings || {
		band: 1.25,
		floor: .02
	};
	return `A visitor struggled when the friction they hit in this stage weighs at least as much as one rage click (a dead click counts 0.6, a quick exit 0.3). Across the site, ${Math.round(100 * (e.struggle_baseline || 0))}% of visitors struggle per stage. Frustrated: at least ${Math.round(100 * (t.band - 1))}% more struggle here than that. Positive: at least ${Math.round(100 * (1 - 1 / t.band))}% fewer, or under ${Math.round(100 * t.floor)}% overall. Neutral: in between.`;
}
function li(e, t) {
	let n = window.uxa?.data(), r = G(), i = (e, t, n, r, i = !1) => ({
		id: e,
		name: t,
		color: r,
		ref: i,
		values: Object.fromEntries((n && n.stages || []).map((e) => [e.stage, e]))
	}), a = t !== "all" && e._persona;
	return a ? [i("all", "All visitors", n.journey_map, "var(--md-sys-color-outline)", !0), i(a.id, a.alias, e.journey_map, r.gc(a.group))] : Q ? n.personas.map((e, t) => i(e.id, e.alias, e.journey_map, `var(--emo-${t % 10 + 1})`)) : [i("all", "All visitors", e.journey_map, "var(--series-1)")];
}
function ui(e) {
	let t = [], n = [];
	return e.forEach((e) => {
		e ? n.push(e) : (n.length && t.push(n), n = []);
	}), n.length && t.push(n), t.filter((e) => e.length > 1).map((e) => {
		let t = `M${e[0][0]},${e[0][1]}`;
		for (let n = 0; n < e.length - 1; n++) {
			let r = e[n - 1] || e[n], i = e[n], a = e[n + 1], o = e[n + 2] || a;
			t += ` C${i[0] + (a[0] - r[0]) / 6},${i[1] + (a[1] - r[1]) / 6} ${a[0] - (o[0] - i[0]) / 6},${a[1] - (o[1] - i[1]) / 6} ${a[0]},${a[1]}`;
		}
		return t;
	}).join(" ");
}
function di(e, t, n, r) {
	let i = li(e, t), a = n.length, o = 100 * a, s = (e) => (2 - Math.max(-2, Math.min(2, e))) / 4 * 100, c = (e) => n.map((t, n) => {
		let r = e.values[t.stage];
		return r && r.emotion != null ? [100 * n + 50, s(r.emotion)] : null;
	}), l = c(i[i.length - 1]).filter(Boolean), u = l.length > 1 ? `${ui(l)} L${l[l.length - 1][0]},50 L${l[0][0]},50 Z` : "", d = G();
	return w`<div class="jm-emo"><div class="jm-emo-area">
    <svg class="jm-emo-plot" viewBox="0 0 ${o} ${100}" preserveAspectRatio="none" aria-hidden="true">
      <defs><clipPath id="jm-up"><rect x="0" y="0" width=${o} height="50"/></clipPath><clipPath id="jm-down"><rect x="0" y="50" width=${o} height="50"/></clipPath></defs>
      ${[
		0,
		25,
		75,
		100
	].map((e) => De`<line class="grid" x1="0" x2=${o} y1=${e} y2=${e}/>`)}
      <line class="zero" x1="0" x2=${o} y1="50" y2="50"/>
      ${i.length <= 2 && u ? De`<path class="area up" d=${u} clip-path="url(#jm-up)"/><path class="area down" d=${u} clip-path="url(#jm-down)"/>` : E}
      ${i.map((e) => De`<path class="line ${e.ref ? "ref" : ""} ${i.length > 2 ? "thin" : ""}" d=${ui(c(e))} stroke=${e.color} vector-effect="non-scaling-stroke"/>`)}
    </svg>
    ${i.flatMap((e) => n.map((t, n) => {
		let r = e.values[t.stage];
		if (!r || r.emotion == null) return E;
		let o = `${e.name}, ${t.stage}: mood ${ri(r.emotion)} (${r.feeling}), ${si(r)}, ${d.num(r.visitors)} visitors`, c = i.length <= 2 && !e.ref;
		return w`<span class="jm-dot ${c ? `big tone-${ii[r.feeling] || "neutral"}` : ""} ${e.ref ? "ref" : ""}" tabindex="0" role="img" aria-label=${o} data-tip=${o}
        style="left:${100 * (n + .5) / a}%;top:${s(r.emotion)}%;--c:${e.color}">${c ? q(d.FEEL_ICON[r.feeling] || "meh", "sm") : E}</span>`;
	}))}
    <div class="jm-emo-scale" aria-hidden="true"><span>smooth</span><span>frustrating</span></div></div>
    <div class="jm-emo-legend">
      ${t === "all" ? w`<div class="m3-seg" role="group" aria-label="Emotion curve">
          <button aria-pressed=${String(!Q)} @click=${() => {
		Q && (Q = !1, ni.set("uxa-emo", "aggregated"), r());
	}}>${Q ? E : q("check", "sm")}All visitors</button>
          <button aria-pressed=${String(Q)} @click=${() => {
		Q || (Q = !0, ni.set("uxa-emo", "individual"), r());
	}}>${Q ? q("check", "sm") : E}Compare personas</button></div>` : E}
      ${i.length > 1 ? i.map((e) => e.id !== "all" && e.id !== t ? w`<button class="jm-key" data-scope=${e.id} style="--c:${e.color}" data-tip=${`Focus on ${e.name}`}><i></i>${e.name}</button>` : w`<span class="jm-key ${e.ref ? "ref" : ""}" style="--c:${e.color}"><i></i>${e.name}</span>`) : E}
    </div>
  </div>`;
}
function fi(e, t, n) {
	let r = G(), i = e.journey_map, a = i.stages || [];
	if (!a.length) return w`<p class="m3-supporting">Not enough data for a journey map.</p>`;
	let o = a[0].claims, s = a.length, c = Math.max(...a.map((e) => e.share), .01), l = (e, t, n, i) => w`<div class="jm-rowh" role="rowheader"><span class="jm-rowh-t">${q(e, "sm")}${t}${n ? K(r.ev(n, { compact: !0 })) : E}</span>${i ? w`<span class="jm-rowh-s">${i}</span>` : E}</div>`, u = (e, t) => w`<div class="jm-stage" style="--i:${t}">
    <span class="jm-step">${t + 1}</span><span class="jm-stage-icon">${q(r.STAGE_ICON[e.stage] || "flag")}</span>
    <h3 class="jm-stage-name">${r.cap(e.stage)}</h3></div>`, d = (e) => w`<div class="jm-reach" data-tip=${`${r.num(e.visitors)} visitors reach this stage`}>
    <div class="jm-reach-bar"><span style="height:${100 * e.share / c}%"></span></div>
    <div class="jm-reach-n"><strong>${r.pct(e.share)}</strong><span>${r.num(e.visitors)} visitors</span></div></div>`, f = (e) => w`<div class="jm-feel">
    <span class="jm-feel-chip tone-${ii[e.feeling] || "neutral"}" tabindex="0" data-tip=${ci(i)}>${q(r.FEEL_ICON[e.feeling] || "meh", "sm")}${r.cap(e.feeling)}${e.emotion == null ? E : w`<b>${ri(e.emotion)}</b>`}</span>
    <span class="jm-sub">${si(e)}${i.struggle_baseline == null ? E : w`<br>site average ${r.pct(i.struggle_baseline)}`}${e.median_seconds_per_page ? w`<br>${e.median_seconds_per_page} s per page` : E}</span></div>`, p = (e) => e.doing.length ? w`<ul class="jm-bars">${e.doing.map((e) => w`<li>
      <span class="jm-bar-label">${e.topic}</span><span class="jm-bar-val">${r.pct(e.share)}</span>
      <span class="jm-bar"><span style="width:${100 * e.share}%"></span></span></li>`)}</ul>` : w`<span class="jm-sub">–</span>`, m = (e) => {
		if (!e.pain) return w`<span class="jm-sub">No problem clears the threshold</span>`;
		let [t, n] = ai(e.pain.where);
		return w`<div class="jm-pain" data-tip=${e.pain.statement}>
      <span class="jm-pain-signal">${q(r.SIGNAL_ICON[e.pain.signal] || "triangle-alert", "sm")}${r.short(e.pain.signal_label)}</span>
      <span class="jm-pain-where">${r.cap(t)}</span>${n ? w`<span class="jm-pain-path" title=${n}>${oi(n)}</span>` : E}
      <span class="jm-pain-n">${r.num(e.pain.visitors)} visitors</span></div>`;
	}, h = (e) => w`<ul class="jm-next">${e.next.map((e) => {
		let t = e.to === "converted" ? "conv" : e.to === "left the site" ? "left" : "";
		return w`<li class=${t}>${q(t === "conv" ? "circle-check" : t === "left" ? "log-out" : r.STAGE_ICON[e.to] || "arrow-right", "sm")}<span class="jm-next-to">${r.cap(e.to)}</span><span class="jm-next-v">${r.pct(e.share)}</span>
        <span class="jm-bar"><span style="width:${100 * e.share}%"></span></span></li>`;
	})}</ul>
    <div class="jm-later">${q("target", "sm")}<span><strong>${r.pct(e.converted_later)}</strong> convert later</span></div>`, g = [
		[l("users", "Reach", o.stage, "share of visitors"), d],
		[l("activity", "What they do"), p],
		[l("smile", "How it feels", o.feeling), f],
		[l("triangle-alert", "Main problem"), m],
		[l("arrow-right", "Where they go next"), h]
	];
	return w`
    <div class="jm" style="--n:${s}" role="table" aria-label="Journey map">
      <div class="jm-row jm-head" role="row"><div class="jm-corner" role="columnheader"><span class="jm-sub">Stage</span></div>
        ${a.map((e, t) => w`<div class="jm-cell" role="columnheader">${u(e, t)}</div>`)}</div>
      <div class="jm-row" role="row">${g[0][0]}${a.map((e) => w`<div class="jm-cell" role="cell">${g[0][1](e)}</div>`)}</div>
      <div class="jm-row jm-emo-row" role="row">${l("heart", "Emotion", o.feeling, "+2 smooth, −2 frustrating")}
        <div class="jm-emo-cell" role="cell">${di(e, t, a, n)}</div></div>
      ${g.slice(1).map(([e, t]) => w`<div class="jm-row" role="row">${e}${a.map((e) => w`<div class="jm-cell" role="cell">${t(e)}</div>`)}</div>`)}
    </div>
    <div class="jm-cards">${a.map((e, t) => w`<article class="jm-card">
      ${u(e, t)}${d(e)}
      <h4 class="jm-card-h">How it feels</h4>${f(e)}
      <h4 class="jm-card-h">What they do</h4>${p(e)}
      <h4 class="jm-card-h">Main problem</h4>${m(e)}
      <h4 class="jm-card-h">Where they go next</h4>${h(e)}</article>`)}</div>`;
}
// src/views/journeys.ts
var pi = class extends J {
	render() {
		let e = this.data;
		if (!e) return E;
		let t = G(), n = e.journeys, r = (n.top_paths || [])[0];
		return w`
      ${Y("Journeys", "Each column is a stage, from first contact to using the product and getting support", void 0, Tr(this, "journeys"))}
      ${Er([
			{
				icon: "target",
				label: "Visitors converting",
				value: t.pct(n.conversion_rate, 1)
			},
			{
				icon: "repeat",
				label: "Median visits to convert",
				value: n.median_sessions_to_convert || "–"
			},
			{
				icon: "clock",
				label: "Median days to convert",
				value: n.median_days_to_convert || "–"
			}
		])}
      <section class="m3-card m3-full-bleed">
        ${X("route", "Journey map", w`<span class="m3-hint">Read a column top to bottom. “Next” can point to an earlier stage.</span>`)}
        ${fi(e, this.scope, () => this.requestUpdate())}
      </section>
      <section class="m3-card">${X("workflow", "Most common stage sequences")}
        ${(n.top_paths || []).length ? w`<ul class="m3-list">${n.top_paths.map((e) => w`<li class="m3-list-item m3-path">
          <div class="m3-list-text"><div class="m3-chain">${e.path.replace(" ↺", "").split(" → ").map((e, n) => w`${n ? q("arrow-right", "sm") : E}
            <span class="m3-assist">${q(t.STAGE_ICON[e] || "circle", "sm")}${t.cap(e)}</span>`)}
            ${e.path.endsWith("↺") ? w`<span class="m3-assist plain" data-tip="These visitors went back and forth between the stages">${q("repeat", "sm")} back and forth</span>` : E}</div></div>
          <div class="m3-progress wide" role="img" aria-label=${t.pct(e.share)}><span style="width:${Math.min(100, 100 * e.share / (r.share || 1))}%"></span></div>
          <span class="m3-trailing">${t.pct(e.share)}</span></li>`)}</ul>` : w`<p class="m3-supporting">No sequence is shared by enough visitors.</p>`}
        <p class="m3-note">Stages each visitor reached across all their visits, in the order they first reached them. Only sequences shared by at least ${e.k_anonymity} visitors are shown.</p>
      </section>`;
	}
};
customElements.define("uxa-journeys", pi);
// src/views/jtbd-map.ts
var mi = {
	functional: "var(--g1)",
	emotional: "var(--g2)",
	social: "var(--g3)"
}, hi = {
	functional: "Getting something done",
	emotional: "How it makes them feel",
	social: "How it makes them look to others"
}, gi = (e) => e.satisfaction > e.importance ? "overserved" : e.opportunity > 10 ? "underserved" : "served", _i = {
	underserved: "Underserved",
	served: "Appropriately served",
	overserved: "Overserved"
}, vi = () => window.matchMedia("(max-width: 599px)").matches;
function yi(e, t, n, r) {
	let i = Math.max(1, ...e.map((e) => e.visitors)), a = e.map((e, a) => {
		let o = e.satisfaction / 10 * t, s = (1 - e.importance / 10) * n;
		return {
			t: e,
			n: a + 1,
			r: r * (12 + 16 * Math.sqrt(e.visitors / i)),
			x: o,
			y: s,
			px: o,
			py: s
		};
	});
	for (let e = 0; e < 60; e++) {
		let e = !1;
		for (let t = 0; t < a.length; t++) for (let n = t + 1; n < a.length; n++) {
			let r = a[t], i = a[n], o = i.x - r.x, s = i.y - r.y, c = Math.hypot(o, s) || .01, l = r.r + i.r + 2;
			if (c < l) {
				let t = (l - c) / 2, n = o / c, a = s / c;
				r.x -= n * t, r.y -= a * t, i.x += n * t, i.y += a * t, e = !0;
			}
		}
		if (a.forEach((e) => {
			e.x = Math.min(t, Math.max(0, e.x)), e.y = Math.min(n, Math.max(0, e.y));
		}), !e) break;
	}
	return a;
}
function bi(e, t, n) {
	let r = G();
	if (!e.length) return w`<p class="m3-supporting">No jobs found in this data.</p>`;
	let i = vi(), a = i ? 260 : 640, o = i ? 300 : 340, s = yi(e, a, o, i ? .75 : 1), c = (e, t) => `${100 * e / t}%`, l = [...new Set(e.map((e) => e.job_dimension))], u = [
		0,
		2,
		4,
		6,
		8,
		10
	], d = {
		underserved: 0,
		served: 0,
		overserved: 0
	};
	return e.forEach((e) => {
		d[gi(e)] += 1;
	}), w`<div class="jt" @pointerleave=${() => n(null)}>
    <div class="jt-y-title" aria-hidden="true">Importance</div>
    <div class="jt-y-ticks" aria-hidden="true">${u.map((e) => w`<span style="bottom:${c(e, 10)}">${e}</span>`)}</div>
    <div class="jt-plot" role="group" aria-label=${`Opportunity landscape: ${e.length} jobs. ${d.underserved} underserved, ${d.served} appropriately served, ${d.overserved} overserved.`}>
      <svg class="jt-zones" viewBox="0 0 10 10" preserveAspectRatio="none" aria-hidden="true">
        ${De`<polygon class="z-over" points="0,10 10,10 10,0"/>
          <polygon class="z-under" points="0,0 10,0 0,5"/>
          ${u.map((e) => De`<line class="grid" x1=${e} x2=${e} y1="0" y2="10"/><line class="grid" x1="0" x2="10" y1=${e} y2=${e}/>`)}
          <line class="edge" x1="0" y1="10" x2="10" y2="0"/><line class="edge" x1="0" y1="5" x2="10" y2="0"/>`}
      </svg>
      <span class="jt-zone under" aria-hidden="true">${q("target", "sm")}Underserved <b>${d.underserved}</b></span>
      <span class="jt-zone served" aria-hidden="true">Appropriately served <b>${d.served}</b></span>
      <span class="jt-zone over" aria-hidden="true">Overserved <b>${d.overserved}</b></span>
      ${s.filter((e) => Math.hypot(e.x - e.px, e.y - e.py) > 3).map((e) => w`<span class="jt-pin" aria-hidden="true"
          style="left:${c(e.px, a)};top:${c(e.py, o)}"></span>`)}
      <svg class="jt-leaders" viewBox="0 0 ${a} ${o}" preserveAspectRatio="none" aria-hidden="true">
        ${s.filter((e) => Math.hypot(e.x - e.px, e.y - e.py) > 3).map((e) => De`<line x1=${e.px} y1=${e.py} x2=${e.x} y2=${e.y}/>`)}
      </svg>
      ${[...s].sort((e, t) => t.r - e.r).map((e) => {
		let i = e.t, s = `${e.n}. ${i.label}\n${r.cap(i.job_dimension)} job, ${_i[gi(i)].toLowerCase()}\nImportance ${i.importance}, satisfaction ${i.satisfaction}, opportunity ${i.opportunity}\n${r.num(i.visitors)} visitors`;
		return w`<span class="jt-bubble ${t === i.id ? "hl" : ""} ${t && t !== i.id ? "dim" : ""}" tabindex="0" role="img"
          aria-label=${s.replace(/\n/g, ". ")} data-tip=${s}
          style="left:${c(e.x, a)};top:${c(e.y, o)};--r:${e.r}px;--c:${mi[i.job_dimension] || "var(--series-1)"}"
          @pointerenter=${() => n(i.id)} @focus=${() => n(i.id)} @blur=${() => n(null)}>${e.n}</span>`;
	})}
    </div>
    <div class="jt-x-ticks" aria-hidden="true">${u.map((e) => w`<span style="left:${c(e, 10)}">${e}</span>`)}</div>
    <div class="jt-x-title" aria-hidden="true">Satisfaction</div>
  </div>
  <div class="jt-legend">
    ${l.map((e) => w`<span class="jt-key" title=${hi[e] || ""}><i style="--c:${mi[e] || "var(--series-1)"}"></i>${r.cap(e)}</span>`)}
    <span class="jt-key zone"><i class="under"></i>Underserved ${d.underserved}</span>
    <span class="jt-key zone"><i class="served"></i>Appropriately served ${d.served}</span>
    <span class="jt-key zone"><i class="over"></i>Overserved ${d.overserved}</span>
    <span class="jt-key size"><i class="s"></i><i class="l"></i>Bubble size: visitors</span>
    <span class="jt-key">${q("hash", "sm")}Number: rank in the list below</span>
  </div>`;
}
// src/views/jobs.ts
var xi = class extends J {
	constructor(...e) {
		super(...e), this.hl = null;
	}
	static {
		this.properties = {
			...J.properties,
			hl: { state: !0 }
		};
	}
	render() {
		let e = this.data;
		if (!e) return E;
		let t = G(), n = e.tasks[0] && e.tasks[0].claims, r = Object.fromEntries(e.trends.tasks.map((e) => [e.id, e]));
		return w`
      ${Y("Jobs to be done", "Opportunity = importance + max(importance − satisfaction, 0)", void 0, Tr(this, "jobs"))}
      <section class="m3-card">${X("chart-line", "Opportunity landscape", w`${n ? K(t.ev(n.success)) : E}`)}
        ${bi(e.tasks, this.hl, (e) => {
			this.hl = e;
		})}
        <p class="m3-note">Importance: share of visitors attempting the job, scaled 0 to 10. Satisfaction: observed task success, 0 to 10. Underserved means opportunity above 10, overserved means satisfaction above importance.</p></section>
      <section class="m3-card">${X("list-checks", "Jobs, most opportunity first", n ? K(t.ev(n.success, { compact: !0 })) : E)}
        <div class="m3-cols-head" aria-hidden="true"><span>Job</span><span>Visitors</span><span>Success</span><span>30 days</span><span>Opportunity</span></div>
        <ul class="m3-list divided">${e.tasks.map((e, n) => w`<li class="m3-list-item m3-job ${this.hl === e.id ? "hl" : ""}"
          @pointerenter=${() => {
			this.hl = e.id;
		}} @pointerleave=${() => {
			this.hl = null;
		}}>
          <span class="m3-lead jt-num" style="--c:${mi[e.job_dimension] || "var(--series-1)"}" aria-label=${`Rank ${n + 1}`}>${n + 1}</span>
          <div class="m3-list-text">
            <div class="m3-list-headline">${e.label}</div>
            <div class="m3-list-supporting">${e.job.text} ${K(t.ev(e.claims.job, { compact: !0 }))}</div>
            <div class="m3-chips-inline">
              <span class="m3-assist">${q(t.DIM_ICON[e.job_dimension] || "wrench", "sm")}${t.cap(e.job_dimension)}</span>
              <span class="m3-assist plain zone-${gi(e)}">${q(gi(e) === "underserved" ? "target" : gi(e) === "overserved" ? "trending-down" : "circle-check", "sm")}${_i[gi(e)]}</span>
              ${e.success_drivers.length ? w`<span class="m3-assist plain" data-tip=${`Success more likely after: ${e.success_drivers.map((e) => e.topic).join(", ")}`}>${q("lightbulb", "sm")}Success after ${e.success_drivers[0].topic}${e.success_drivers.length > 1 ? ` +${e.success_drivers.length - 1}` : ""}</span>` : E}
              ${e.top_exit_pages.length ? w`<span class="m3-assist plain" data-tip=${`Drop-off at: ${e.top_exit_pages.slice(0, 3).map((e) => e.url).join(", ")}`}>${q("log-out", "sm")}Drop-off at ${e.top_exit_pages[0].url}</span>` : E}
            </div>
          </div>
          <span class="m3-metric" data-label="Visitors">${t.num(e.visitors)}</span>
          <span class="m3-metric" data-label="Success">${K(t.statusFor(e.success_rate))}</span>
          <span class="m3-metric" data-label="30 days">${r[e.id] ? K(t.delta(r[e.id].change_points, !0, { points: !0 })) : "–"}</span>
          <span class="m3-metric strong" data-label="Opportunity">${e.opportunity}</span>
        </li>`)}</ul></section>`;
	}
};
customElements.define("uxa-jobs", xi);
// src/components/select-chip.ts
var Si = class extends D {
	constructor(...e) {
		super(...e), this.label = "", this.icon = "", this.value = "all", this.options = [];
	}
	static {
		this.properties = {
			label: {},
			icon: {},
			value: {},
			options: { attribute: !1 }
		};
	}
	choose(e) {
		this.value = e, this.dispatchEvent(new CustomEvent("change", {
			detail: e,
			bubbles: !0,
			composed: !0
		}));
	}
	render() {
		let e = this.options.find((e) => e.value === this.value);
		return w`<span class="anchor">
      <button id="anchor" class="chip ${e ? "selected" : ""}" aria-haspopup="menu"
          aria-label=${`${this.label}: ${e ? e.label : "all"}. Change`}
          @click=${() => {
			let e = this.renderRoot.querySelector("md-menu");
			e && (e.open = !e.open);
		}}>
        <md-focus-ring></md-focus-ring><md-ripple></md-ripple>
        ${e && e.icon ? O(ICON(e.icon)) : this.icon ? O(ICON(this.icon)) : E}
        <span class="label">${e ? e.label : this.label}</span>${e ? E : O(ICON("arrow-drop-down"))}
      </button>
      ${e ? w`<button class="clear" aria-label=${`Clear the ${this.label.toLowerCase()} filter`} @click=${() => this.choose("all")}>
        <md-focus-ring></md-focus-ring><md-ripple></md-ripple>${O(ICON("close"))}</button>` : E}
      <md-menu anchor="anchor" positioning="popover" anchor-corner="end-start" menu-corner="start-start">
        <md-menu-item ?selected=${!e} @click=${() => this.choose("all")}><div slot="headline">All</div></md-menu-item>
        ${this.options.map((e) => w`<md-menu-item ?selected=${e.value === this.value} @click=${() => this.choose(e.value)}>
          ${e.icon ? w`<span slot="start">${O(ICON(e.icon))}</span>` : E}
          <div slot="headline">${e.label}</div>${e.count == null ? E : w`<span slot="end" class="count">${e.count}</span>`}</md-menu-item>`)}
      </md-menu></span>`;
	}
	static {
		this.styles = [Kn, Cr];
	}
};
customElements.define("uxa-select-chip", Si);
// src/views/pains.ts
var Ci = "all", wi = class extends J {
	constructor(...e) {
		super(...e), this.filter = Ci;
	}
	static {
		this.properties = {
			...J.properties,
			filter: { state: !0 }
		};
	}
	setFilter(e) {
		this.filter = Ci = e;
	}
	render() {
		let e = this.data;
		if (!e) return E;
		let t = G(), n = e.needs, r = {};
		e.pains.forEach((e) => {
			(r[e.signal] = r[e.signal] || []).push(e);
		}), this.filter !== "all" && !r[this.filter] && (this.filter = "all");
		let i = Object.fromEntries(e.trends.pains.map((e) => [e.signal + e.where, e])), a = Object.entries(r).filter(([e]) => this.filter === "all" || e === this.filter);
		return w`
      ${Y("Pains and needs", "Severity = share of visitors affected × signal weight", void 0, Tr(this, "pains", Object.keys(r).length > 1 ? w`<uxa-select-chip label="Signal" icon="triangle-alert" .value=${this.filter}
          .options=${Object.entries(r).map(([e, n]) => ({
			value: e,
			label: t.short(n[0].signal_label),
			count: n.length,
			icon: t.SIGNAL_ICON[e] || "triangle-alert"
		}))}
          @change=${(e) => this.setFilter(e.detail)}></uxa-select-chip>` : E))}
      ${e.available.click_signals ? E : w`<section class="m3-card m3-banner">${q("info")}<p>Only Google Analytics is connected, so frustration is read from behaviour:
        going straight back, forms started but not sent or started twice, reworded searches, 404 pages and very short visits. Rage clicks, dead clicks and errors need a session analytics tool.</p>
        <md-text-button @click=${() => this.go("connectors")}>See connectors</md-text-button></section>`}
      <div class="m3-grid-2">${a.map(([e, n]) => w`<section class="m3-card">
        ${X(t.SIGNAL_ICON[e] || "triangle-alert", t.short(n[0].signal_label), K(t.ev(n[0].claims.signal)))}
        <ul class="m3-list divided">${n.map((e) => {
			let n = i[e.signal + e.where];
			return w`<li class="m3-list-item">
          <span class="m3-lead tone-negative">${q("triangle-alert")}</span>
          <div class="m3-list-text"><div class="m3-list-headline wrap">${e.statement} ${K(t.ev(e.claims.cause, { compact: !0 }))}</div>
            <div class="m3-list-supporting">${t.num(e.visitors)} visitors (${t.pct(e.share, 1)}) ${n ? K(t.delta(n.change, !1, { note: "vs previous 30 days" })) : E}</div></div>
          <span class="m3-metric strong" title="Severity">${e.severity}</span></li>`;
		})}</ul></section>`)}</div>
      <h2 class="m3-section-title">Needs</h2>
      <div class="m3-grid-3">
        <section class="m3-card">${X("book-open", "What people read up on", K(t.ev({
			basis: "assumption",
			confidence: "medium",
			why: "Needs are attached to pages in taxonomy.yaml; reading a page suggests the need."
		})))}${K(t.bars(n.content_needs, { icon: () => "book-open" }))}</section>
        <section class="m3-card">${X("search-x", "Searches that don't find anything", K(t.ev(n.claim)))}${K(t.bars(n.content_gaps, {
			label: "query",
			icon: () => "search-x",
			color: "var(--bad)",
			tip: (e) => `${e.query}: ${t.num(e.visitors)} visitors${e.struggle_rate ? `, ${t.pct(e.struggle_rate)} of those who searched it reworded or left` : ""}`
		}))}</section>
        <section class="m3-card">${X("search", "Top search terms")}${K(t.bars(n.search_terms, {
			label: "term",
			icon: () => "search"
		}))}</section>
      </div>`;
	}
};
customElements.define("uxa-pains", wi);
// src/views/trends.ts
var Ti = class extends J {
	render() {
		let e = this.data;
		if (!e) return E;
		let t = G(), n = e.trends, r = n.weeks, i = n.annotations, a = (e) => r.map((t) => t[e]), o = (e, n, a) => K(t.lineChart({
			weeks: r,
			annotations: i,
			title: e,
			series: n,
			...a ? { fmt: a } : {}
		})), s = n.pains.filter((e) => Math.min(e.exposed_visitors.current, e.exposed_visitors.previous) >= 20).slice(0, 8), c = {
			basis: e.available.click_signals ? "measured" : "derived",
			confidence: "medium",
			why: e.available.click_signals ? "Click-level friction from session analytics plus GA4 behaviour." : "Derived from GA4 behaviour only."
		};
		return w`
      ${Y("Trends", `Weekly, last ${r.length} weeks; a dashed line is the week in progress`, void 0, Tr(this, "trends"))}
      ${Dr(e)}
      ${i.length ? w`<section class="m3-card">${X("flag", "Logged events", w`<span class="m3-hint">Marked on every chart</span>`)}
        <div class="m3-chips-inline">${i.map((e) => w`<span class="m3-assist">${q(t.KIND_ICON[e.kind] || "flag", "sm")}
          <strong>${e.label}</strong>&nbsp;${t.fmtDate(e.start)}${e.end ? ` to ${t.fmtDate(e.end)}` : " onward"}</span>`)}</div></section>` : E}
      <div class="m3-charts">
        <section class="m3-card">${X("users", "Visitors per week")}${o("Visitors per week", [{
			name: "Active visitors",
			values: a("visitors"),
			color: "var(--series-1)"
		}, {
			name: "New visitors",
			values: a("new_visitors"),
			color: "var(--series-2)"
		}])}</section>
        <section class="m3-card">${X("target", "Key conversion rate")}${o("Conversion rate per week", [{
			name: "Conversion rate",
			values: a("conversion_rate"),
			color: "var(--series-1)"
		}], (e) => t.pct(e))}</section>
        <section class="m3-card">${X("circle-check", "Task success rate", e.tasks[0] ? K(t.ev(e.tasks[0].claims.success)) : E)}${o("Task success per week", [{
			name: "Task success",
			values: a("task_success_rate"),
			color: "var(--series-1)"
		}], (e) => t.pct(e))}</section>
        <section class="m3-card">${X("triangle-alert", "Friction signals per visit", K(t.ev(c)))}${o("Friction per visit per week", [{
			name: "Friction per visit",
			values: a("friction_per_session"),
			color: "var(--series-1)"
		}], (e) => e.toFixed(2))}</section>
      </div>
      <div class="m3-grid-2">
        ${e._persona ? E : w`<section class="m3-card">${X("users", "How each persona develops", w`<span class="m3-hint">Active visitors, last ${n.periods.days} days against the ${n.periods.days} before</span>`)}
          <ul class="m3-list sparks">${e.personas.map((e) => {
			let r = n.personas.find((t) => t.id === e.id) || {};
			return w`<li>
            <button class="m3-list-item interactive" data-scope=${e.id} style="--gc:${t.gc(e.group)}">
              <span class="m3-lead">${K(H().avatar(e, 40))}</span>
              <div class="m3-list-text"><div class="m3-list-headline">${e.alias}</div><div class="m3-list-supporting">${e.title}</div></div>
              <span class="m3-spark">${K(t.sparkline(r.weekly || [], t.gc(e.group)))}</span>
              <span class="m3-trailing m3-num-stack"><strong>${t.num(r.current)}</strong>${K(t.delta(r.change, null))}</span></button></li>`;
		})}</ul></section>`}
        <section class="m3-card">${X("activity", "Pains on the move", w`<span class="m3-hint">Share of visitors on that page who hit it</span>`)}
          ${s.length ? w`<ul class="m3-list divided sparks">${s.map((e) => {
			let n = ["rising", "new"].includes(e.direction), r = ["falling", "resolved"].includes(e.direction), i = n ? "negative" : r ? "positive" : "neutral", a = e.linked_event && Math.min(e.exposed_visitors.current, e.exposed_visitors.previous) >= 40 ? e.linked_event : null;
			return w`<li class="m3-list-item">
              <span class="m3-lead tone-${i}">${q(n ? "trending-up" : r ? "trending-down" : "minus")}</span>
              <div class="m3-list-text"><div class="m3-list-headline wrap">${e.statement}</div>
                <div class="m3-list-supporting">${q(t.SIGNAL_ICON[e.signal] || "triangle-alert", "sm")} ${t.short(e.signal_label || e.signal)}</div>
                ${a ? w`<div class="m3-chips-inline"><span class="m3-assist plain">${q(t.KIND_ICON[a.kind] || "flag", "sm")}Changed around “${a.label}”, ${t.fmtDate(a.start)} ${K(t.ev(a.claim, { compact: !0 }))}</span></div>` : E}</div>
              <span class="m3-spark">${K(t.sparkline(e.weekly, n ? "var(--bad)" : r ? "var(--good)" : "var(--ink-3)"))}</span>
              <span class="m3-trailing m3-num-stack"><strong>${t.pct(e.current_share)}</strong><span class="m3-hint">was ${t.pct(e.previous_share)}</span></span></li>`;
		})}</ul>` : w`<p class="m3-supporting">No significant changes.</p>`}</section>
      </div>
      <div class="m3-grid-3">
        <section class="m3-card">${X("search", "Searches gaining ground")}
          ${K(t.bars(t.dedupeTerms(n.searches).slice(0, 8).map((e) => ({
			...e,
			label: e.term
		})), {
			value: "current",
			icon: () => "search",
			tip: (e) => `${e.term}: ${e.current} visitors in the last 30 days (was ${e.previous})`
		}))}
          <p class="m3-note">Visitors who searched for it in the last 30 days, sorted by growth.</p></section>
        <section class="m3-card">${X("share-2", "Channel mix")}
          <ul class="m3-list dense">${n.channels.map((e) => w`<li class="m3-list-item">
            <span class="m3-lead">${q(t.CHANNEL_ICON[e.channel] || "link")}</span>
            <div class="m3-list-text"><div class="m3-list-headline">${t.cap(e.channel)}</div></div>
            <span class="m3-trailing m3-num-stack"><strong>${t.pct(e.current_share)}</strong>${K(t.delta(e.change, null))}</span></li>`)}</ul>
          <p class="m3-note">Share of visitors arriving through each channel at least once.</p></section>
        <section class="m3-card">${X("list-checks", "Task success change")}
          <ul class="m3-list dense no-lead">${n.tasks.map((e) => w`<li class="m3-list-item">
            <div class="m3-list-text"><div class="m3-list-headline wrap">${e.label}</div></div>
            <span class="m3-trailing m3-num-stack"><strong>${t.pct(e.current)}</strong>${K(t.delta(e.change_points, !0, { points: !0 }))}</span></li>`)}</ul></section>
      </div>`;
	}
};
customElements.define("uxa-trends", Ti);
// node_modules/@material/web/chips/internal/chip.js
var Ei = Pt(D), $ = class extends Ei {
	get rippleDisabled() {
		return this.disabled || this.softDisabled;
	}
	constructor() {
		super(), this.disabled = !1, this.softDisabled = !1, this.alwaysFocusable = !1, this.label = "", this.hasIcon = !1, this.addEventListener("click", this.handleClick.bind(this));
	}
	focus(e) {
		(!this.disabled || this.alwaysFocusable) && super.focus(e);
	}
	render() {
		return w`
      <div class="container ${ct(this.getContainerClasses())}">
        ${this.renderContainerContent()}
      </div>
    `;
	}
	updated(e) {
		e.has("disabled") && e.get("disabled") !== void 0 && this.dispatchEvent(new Event("update-focus", { bubbles: !0 }));
	}
	getContainerClasses() {
		return {
			disabled: this.disabled || this.softDisabled,
			"has-icon": this.hasIcon
		};
	}
	renderContainerContent() {
		return w`
      ${this.renderOutline()}
      <md-focus-ring part="focus-ring" for=${this.primaryId}></md-focus-ring>
      <md-ripple
        for=${this.primaryId}
        ?disabled=${this.rippleDisabled}></md-ripple>
      ${this.renderPrimaryAction(this.renderPrimaryContent())}
    `;
	}
	renderOutline() {
		return w`<span class="outline"></span>`;
	}
	renderLeadingIcon() {
		return w`<slot name="icon" @slotchange=${this.handleIconChange}></slot>`;
	}
	renderPrimaryContent() {
		return w`
      <span class="leading icon" aria-hidden="true">
        ${this.renderLeadingIcon()}
      </span>
      <span class="label">
        <span class="label-text" id="label">
          ${this.label ? this.label : w`<slot></slot>`}
        </span>
      </span>
      <span class="touch"></span>
    `;
	}
	handleIconChange(e) {
		let t = e.target;
		this.hasIcon = t.assignedElements({ flatten: !0 }).length > 0;
	}
	handleClick(e) {
		(this.softDisabled || this.disabled && this.alwaysFocusable) && (e.stopImmediatePropagation(), e.preventDefault());
	}
};
$.shadowRootOptions = {
	...D.shadowRootOptions,
	delegatesFocus: !0
}, k([j({
	type: Boolean,
	reflect: !0
})], $.prototype, "disabled", void 0), k([j({
	type: Boolean,
	attribute: "soft-disabled",
	reflect: !0
})], $.prototype, "softDisabled", void 0), k([j({
	type: Boolean,
	attribute: "always-focusable"
})], $.prototype, "alwaysFocusable", void 0), k([j()], $.prototype, "label", void 0), k([j({
	type: Boolean,
	reflect: !0,
	attribute: "has-icon"
})], $.prototype, "hasIcon", void 0);
// node_modules/@material/web/chips/internal/chip-set.js
var Di = class extends D {
	get chips() {
		return this.childElements.filter((e) => e instanceof $);
	}
	constructor() {
		super(), this.internals = this.attachInternals(), this.addEventListener("focusin", this.updateTabIndices.bind(this)), this.addEventListener("update-focus", this.updateTabIndices.bind(this)), this.addEventListener("keydown", this.handleKeyDown.bind(this)), this.internals.role = "toolbar";
	}
	render() {
		return w`<slot @slotchange=${this.updateTabIndices}></slot>`;
	}
	handleKeyDown(e) {
		let t = e.key === "ArrowLeft", n = e.key === "ArrowRight", r = e.key === "Home", i = e.key === "End";
		if (!t && !n && !r && !i) return;
		let { chips: a } = this;
		if (a.length < 2) return;
		if (e.preventDefault(), r || i) {
			a[r ? 0 : a.length - 1].focus({ trailing: i }), this.updateTabIndices();
			return;
		}
		let o = getComputedStyle(this).direction === "rtl" ? t : n, s = a.find((e) => e.matches(":focus-within"));
		if (!s) {
			(o ? a[0] : a[a.length - 1]).focus({ trailing: !o }), this.updateTabIndices();
			return;
		}
		let c = a.indexOf(s), l = o ? c + 1 : c - 1;
		for (; l !== c;) {
			l >= a.length ? l = 0 : l < 0 && (l = a.length - 1);
			let e = a[l];
			if (e.disabled && !e.alwaysFocusable) o ? l++ : l--;
			else {
				e.focus({ trailing: !o }), this.updateTabIndices();
				break;
			}
		}
	}
	updateTabIndices() {
		let { chips: e } = this, t;
		for (let n of e) {
			let e = n.alwaysFocusable || !n.disabled;
			n.matches(":focus-within") && e ? t = n : (e && !t && (t = n), n.tabIndex = -1);
		}
		t && (t.tabIndex = 0);
	}
};
k([Qe()], Di.prototype, "childElements", void 0);
// node_modules/@material/web/chips/internal/chip-set-styles.cssresult.js
var Oi = d`:host{display:flex;flex-wrap:wrap;gap:8px}
`;
Oi.styleSheet;
// node_modules/@material/web/chips/chip-set.js
var ki = class extends Di {};
ki.styles = [Oi], ki = k([A("md-chip-set")], ki);
// node_modules/@material/web/chips/internal/elevated-styles.cssresult.js
var Ai = d`.elevated{--md-elevation-level: var(--_elevated-container-elevation);--md-elevation-shadow-color: var(--_elevated-container-shadow-color)}.elevated::before{background:var(--_elevated-container-color)}.elevated:hover{--md-elevation-level: var(--_elevated-hover-container-elevation)}.elevated:focus-within{--md-elevation-level: var(--_elevated-focus-container-elevation)}.elevated:active{--md-elevation-level: var(--_elevated-pressed-container-elevation)}.elevated.disabled{--md-elevation-level: var(--_elevated-disabled-container-elevation)}.elevated.disabled::before{background:var(--_elevated-disabled-container-color);opacity:var(--_elevated-disabled-container-opacity)}@media(forced-colors: active){.elevated md-elevation{border:1px solid CanvasText}.elevated.disabled md-elevation{border-color:GrayText}}
`;
Ai.styleSheet;
// node_modules/@material/web/chips/internal/multi-action-chip.js
var ji = "aria-label-remove", Mi = class extends $ {
	get ariaLabelRemove() {
		if (this.hasAttribute(ji)) return this.getAttribute(ji);
		let { ariaLabel: e } = this;
		return e || this.label ? `Remove ${e || this.label}` : null;
	}
	set ariaLabelRemove(e) {
		e !== this.ariaLabelRemove && (e === null ? this.removeAttribute(ji) : this.setAttribute(ji, e), this.requestUpdate());
	}
	constructor() {
		super(), this.handleTrailingActionFocus = this.handleTrailingActionFocus.bind(this), this.addEventListener("keydown", this.handleKeyDown.bind(this));
	}
	focus(e) {
		(this.alwaysFocusable || !this.disabled) && e?.trailing && this.trailingAction ? this.trailingAction.focus(e) : super.focus(e);
	}
	renderContainerContent() {
		return w`
      ${super.renderContainerContent()}
      ${this.renderTrailingAction(this.handleTrailingActionFocus)}
    `;
	}
	handleKeyDown(e) {
		let t = e.key === "ArrowLeft", n = e.key === "ArrowRight";
		if (!t && !n || !this.primaryAction || !this.trailingAction) return;
		let r = getComputedStyle(this).direction === "rtl" ? t : n, i = this.primaryAction?.matches(":focus-within"), a = this.trailingAction?.matches(":focus-within");
		r && a || !r && i || (e.preventDefault(), e.stopPropagation(), (r ? this.trailingAction : this.primaryAction).focus());
	}
	handleTrailingActionFocus() {
		let { primaryAction: e, trailingAction: t } = this;
		e && t && (e.tabIndex = -1, t.addEventListener("focusout", () => {
			e.tabIndex = 0;
		}, { once: !0 }));
	}
};
// node_modules/@material/web/chips/internal/trailing-icons.js
function Ni({ ariaLabel: e, disabled: t, focusListener: n, tabbable: r = !1 }) {
	return w`
    <span id="remove-label" hidden aria-hidden="true">Remove</span>
    <button
      class="trailing action"
      aria-label=${e || E}
      aria-labelledby=${e ? E : "remove-label label"}
      tabindex=${r ? E : -1}
      @click=${Pi}
      @focus=${n}>
      <md-focus-ring part="trailing-focus-ring"></md-focus-ring>
      <md-ripple ?disabled=${t}></md-ripple>
      <span class="trailing icon" aria-hidden="true">
        <slot name="remove-trailing-icon">
          <svg viewBox="0 96 960 960">
            <path
              d="m249 849-42-42 231-231-231-231 42-42 231 231 231-231 42 42-231 231 231 231-42 42-231-231-231 231Z" />
          </svg>
        </slot>
      </span>
      <span class="touch"></span>
    </button>
  `;
}
function Pi(e) {
	this.disabled || this.softDisabled || (e.stopPropagation(), this.dispatchEvent(new Event("remove", { cancelable: !0 })) && this.remove());
}
// node_modules/@material/web/chips/internal/filter-chip.js
var Fi = class extends Mi {
	constructor() {
		super(...arguments), this.elevated = !1, this.removable = !1, this.selected = !1, this.hasSelectedIcon = !1;
	}
	get primaryId() {
		return "button";
	}
	getContainerClasses() {
		return {
			...super.getContainerClasses(),
			elevated: this.elevated,
			selected: this.selected,
			"has-trailing": this.removable,
			"has-icon": this.hasIcon || this.selected
		};
	}
	renderPrimaryAction(e) {
		let { ariaLabel: t } = this;
		return w`
      <button
        class="primary action"
        id="button"
        aria-label=${t || E}
        aria-pressed=${this.selected}
        aria-disabled=${this.softDisabled || E}
        ?disabled=${this.disabled && !this.alwaysFocusable}
        @click=${this.handleClickOnChild}
        >${e}</button
      >
    `;
	}
	renderLeadingIcon() {
		return this.selected ? w`
      <slot name="selected-icon">
        <svg class="checkmark" viewBox="0 0 18 18" aria-hidden="true">
          <path
            d="M6.75012 12.1274L3.62262 8.99988L2.55762 10.0574L6.75012 14.2499L15.7501 5.24988L14.6926 4.19238L6.75012 12.1274Z" />
        </svg>
      </slot>
    ` : super.renderLeadingIcon();
	}
	renderTrailingAction(e) {
		return this.removable ? Ni({
			focusListener: e,
			ariaLabel: this.ariaLabelRemove,
			disabled: this.disabled || this.softDisabled
		}) : E;
	}
	renderOutline() {
		return this.elevated ? w`<md-elevation part="elevation"></md-elevation>` : super.renderOutline();
	}
	handleClickOnChild(e) {
		if (this.disabled || this.softDisabled) return;
		let t = this.selected;
		this.selected = !this.selected, $n(this, e) || (this.selected = t);
	}
};
k([j({ type: Boolean })], Fi.prototype, "elevated", void 0), k([j({ type: Boolean })], Fi.prototype, "removable", void 0), k([j({
	type: Boolean,
	reflect: !0
})], Fi.prototype, "selected", void 0), k([j({
	type: Boolean,
	reflect: !0,
	attribute: "has-selected-icon"
})], Fi.prototype, "hasSelectedIcon", void 0), k([N(".primary.action")], Fi.prototype, "primaryAction", void 0), k([N(".trailing.action")], Fi.prototype, "trailingAction", void 0);
// node_modules/@material/web/chips/internal/filter-styles.cssresult.js
var Ii = d`:host{--_container-height: var(--md-filter-chip-container-height, 32px);--_disabled-label-text-color: var(--md-filter-chip-disabled-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-label-text-opacity: var(--md-filter-chip-disabled-label-text-opacity, 0.38);--_elevated-container-elevation: var(--md-filter-chip-elevated-container-elevation, 1);--_elevated-container-shadow-color: var(--md-filter-chip-elevated-container-shadow-color, var(--md-sys-color-shadow, #000));--_elevated-disabled-container-color: var(--md-filter-chip-elevated-disabled-container-color, var(--md-sys-color-on-surface, #1d1b20));--_elevated-disabled-container-elevation: var(--md-filter-chip-elevated-disabled-container-elevation, 0);--_elevated-disabled-container-opacity: var(--md-filter-chip-elevated-disabled-container-opacity, 0.12);--_elevated-focus-container-elevation: var(--md-filter-chip-elevated-focus-container-elevation, 1);--_elevated-hover-container-elevation: var(--md-filter-chip-elevated-hover-container-elevation, 2);--_elevated-pressed-container-elevation: var(--md-filter-chip-elevated-pressed-container-elevation, 1);--_elevated-selected-container-color: var(--md-filter-chip-elevated-selected-container-color, var(--md-sys-color-secondary-container, #e8def8));--_label-text-font: var(--md-filter-chip-label-text-font, var(--md-sys-typescale-label-large-font, var(--md-ref-typeface-plain, Roboto)));--_label-text-line-height: var(--md-filter-chip-label-text-line-height, var(--md-sys-typescale-label-large-line-height, 1.25rem));--_label-text-size: var(--md-filter-chip-label-text-size, var(--md-sys-typescale-label-large-size, 0.875rem));--_label-text-weight: var(--md-filter-chip-label-text-weight, var(--md-sys-typescale-label-large-weight, var(--md-ref-typeface-weight-medium, 500)));--_selected-focus-label-text-color: var(--md-filter-chip-selected-focus-label-text-color, var(--md-sys-color-on-secondary-container, #1d192b));--_selected-hover-label-text-color: var(--md-filter-chip-selected-hover-label-text-color, var(--md-sys-color-on-secondary-container, #1d192b));--_selected-hover-state-layer-color: var(--md-filter-chip-selected-hover-state-layer-color, var(--md-sys-color-on-secondary-container, #1d192b));--_selected-hover-state-layer-opacity: var(--md-filter-chip-selected-hover-state-layer-opacity, 0.08);--_selected-label-text-color: var(--md-filter-chip-selected-label-text-color, var(--md-sys-color-on-secondary-container, #1d192b));--_selected-pressed-label-text-color: var(--md-filter-chip-selected-pressed-label-text-color, var(--md-sys-color-on-secondary-container, #1d192b));--_selected-pressed-state-layer-color: var(--md-filter-chip-selected-pressed-state-layer-color, var(--md-sys-color-on-surface-variant, #49454f));--_selected-pressed-state-layer-opacity: var(--md-filter-chip-selected-pressed-state-layer-opacity, 0.12);--_elevated-container-color: var(--md-filter-chip-elevated-container-color, var(--md-sys-color-surface-container-low, #f7f2fa));--_disabled-outline-color: var(--md-filter-chip-disabled-outline-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-outline-opacity: var(--md-filter-chip-disabled-outline-opacity, 0.12);--_disabled-selected-container-color: var(--md-filter-chip-disabled-selected-container-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-selected-container-opacity: var(--md-filter-chip-disabled-selected-container-opacity, 0.12);--_focus-outline-color: var(--md-filter-chip-focus-outline-color, var(--md-sys-color-on-surface-variant, #49454f));--_outline-color: var(--md-filter-chip-outline-color, var(--md-sys-color-outline, #79747e));--_outline-width: var(--md-filter-chip-outline-width, 1px);--_selected-container-color: var(--md-filter-chip-selected-container-color, var(--md-sys-color-secondary-container, #e8def8));--_selected-outline-width: var(--md-filter-chip-selected-outline-width, 0px);--_focus-label-text-color: var(--md-filter-chip-focus-label-text-color, var(--md-sys-color-on-surface-variant, #49454f));--_hover-label-text-color: var(--md-filter-chip-hover-label-text-color, var(--md-sys-color-on-surface-variant, #49454f));--_hover-state-layer-color: var(--md-filter-chip-hover-state-layer-color, var(--md-sys-color-on-surface-variant, #49454f));--_hover-state-layer-opacity: var(--md-filter-chip-hover-state-layer-opacity, 0.08);--_label-text-color: var(--md-filter-chip-label-text-color, var(--md-sys-color-on-surface-variant, #49454f));--_pressed-label-text-color: var(--md-filter-chip-pressed-label-text-color, var(--md-sys-color-on-surface-variant, #49454f));--_pressed-state-layer-color: var(--md-filter-chip-pressed-state-layer-color, var(--md-sys-color-on-secondary-container, #1d192b));--_pressed-state-layer-opacity: var(--md-filter-chip-pressed-state-layer-opacity, 0.12);--_icon-size: var(--md-filter-chip-icon-size, 18px);--_disabled-leading-icon-color: var(--md-filter-chip-disabled-leading-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-leading-icon-opacity: var(--md-filter-chip-disabled-leading-icon-opacity, 0.38);--_selected-focus-leading-icon-color: var(--md-filter-chip-selected-focus-leading-icon-color, var(--md-sys-color-on-secondary-container, #1d192b));--_selected-hover-leading-icon-color: var(--md-filter-chip-selected-hover-leading-icon-color, var(--md-sys-color-on-secondary-container, #1d192b));--_selected-leading-icon-color: var(--md-filter-chip-selected-leading-icon-color, var(--md-sys-color-on-secondary-container, #1d192b));--_selected-pressed-leading-icon-color: var(--md-filter-chip-selected-pressed-leading-icon-color, var(--md-sys-color-on-secondary-container, #1d192b));--_focus-leading-icon-color: var(--md-filter-chip-focus-leading-icon-color, var(--md-sys-color-primary, #6750a4));--_hover-leading-icon-color: var(--md-filter-chip-hover-leading-icon-color, var(--md-sys-color-primary, #6750a4));--_leading-icon-color: var(--md-filter-chip-leading-icon-color, var(--md-sys-color-primary, #6750a4));--_pressed-leading-icon-color: var(--md-filter-chip-pressed-leading-icon-color, var(--md-sys-color-primary, #6750a4));--_disabled-trailing-icon-color: var(--md-filter-chip-disabled-trailing-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-trailing-icon-opacity: var(--md-filter-chip-disabled-trailing-icon-opacity, 0.38);--_selected-focus-trailing-icon-color: var(--md-filter-chip-selected-focus-trailing-icon-color, var(--md-sys-color-on-secondary-container, #1d192b));--_selected-hover-trailing-icon-color: var(--md-filter-chip-selected-hover-trailing-icon-color, var(--md-sys-color-on-secondary-container, #1d192b));--_selected-pressed-trailing-icon-color: var(--md-filter-chip-selected-pressed-trailing-icon-color, var(--md-sys-color-on-secondary-container, #1d192b));--_selected-trailing-icon-color: var(--md-filter-chip-selected-trailing-icon-color, var(--md-sys-color-on-secondary-container, #1d192b));--_focus-trailing-icon-color: var(--md-filter-chip-focus-trailing-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_hover-trailing-icon-color: var(--md-filter-chip-hover-trailing-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_pressed-trailing-icon-color: var(--md-filter-chip-pressed-trailing-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_trailing-icon-color: var(--md-filter-chip-trailing-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_container-shape-start-start: var(--md-filter-chip-container-shape-start-start, var(--md-filter-chip-container-shape, var(--md-sys-shape-corner-small, 8px)));--_container-shape-start-end: var(--md-filter-chip-container-shape-start-end, var(--md-filter-chip-container-shape, var(--md-sys-shape-corner-small, 8px)));--_container-shape-end-end: var(--md-filter-chip-container-shape-end-end, var(--md-filter-chip-container-shape, var(--md-sys-shape-corner-small, 8px)));--_container-shape-end-start: var(--md-filter-chip-container-shape-end-start, var(--md-filter-chip-container-shape, var(--md-sys-shape-corner-small, 8px)));--_leading-space: var(--md-filter-chip-leading-space, 16px);--_trailing-space: var(--md-filter-chip-trailing-space, 16px);--_icon-label-space: var(--md-filter-chip-icon-label-space, 8px);--_with-leading-icon-leading-space: var(--md-filter-chip-with-leading-icon-leading-space, 8px);--_with-trailing-icon-trailing-space: var(--md-filter-chip-with-trailing-icon-trailing-space, 8px)}.selected.elevated::before{background:var(--_elevated-selected-container-color)}.checkmark{height:var(--_icon-size);width:var(--_icon-size)}.disabled .checkmark{opacity:var(--_disabled-leading-icon-opacity)}@media(forced-colors: active){.disabled .checkmark{opacity:1}}
`;
Ii.styleSheet;
// node_modules/@material/web/chips/internal/selectable-styles.cssresult.js
var Li = d`.selected{--md-ripple-hover-color: var(--_selected-hover-state-layer-color);--md-ripple-hover-opacity: var(--_selected-hover-state-layer-opacity);--md-ripple-pressed-color: var(--_selected-pressed-state-layer-color);--md-ripple-pressed-opacity: var(--_selected-pressed-state-layer-opacity)}:where(.selected)::before{background:var(--_selected-container-color)}:where(.selected) .outline{border-width:var(--_selected-outline-width)}:where(.selected.disabled)::before{background:var(--_disabled-selected-container-color);opacity:var(--_disabled-selected-container-opacity)}:where(.selected) .label{color:var(--_selected-label-text-color)}:where(.selected:hover) .label{color:var(--_selected-hover-label-text-color)}:where(.selected:focus) .label{color:var(--_selected-focus-label-text-color)}:where(.selected:active) .label{color:var(--_selected-pressed-label-text-color)}:where(.selected) .leading.icon{color:var(--_selected-leading-icon-color)}:where(.selected:hover) .leading.icon{color:var(--_selected-hover-leading-icon-color)}:where(.selected:focus) .leading.icon{color:var(--_selected-focus-leading-icon-color)}:where(.selected:active) .leading.icon{color:var(--_selected-pressed-leading-icon-color)}@media(forced-colors: active){:where(.selected:not(.elevated))::before{border:1px solid CanvasText}:where(.selected) .outline{border-width:1px}}
`;
Li.styleSheet;
// node_modules/@material/web/chips/internal/shared-styles.cssresult.js
var Ri = d`:host{border-start-start-radius:var(--_container-shape-start-start);border-start-end-radius:var(--_container-shape-start-end);border-end-start-radius:var(--_container-shape-end-start);border-end-end-radius:var(--_container-shape-end-end);display:inline-flex;height:var(--_container-height);cursor:pointer;-webkit-tap-highlight-color:rgba(0,0,0,0);--md-ripple-hover-color: var(--_hover-state-layer-color);--md-ripple-hover-opacity: var(--_hover-state-layer-opacity);--md-ripple-pressed-color: var(--_pressed-state-layer-color);--md-ripple-pressed-opacity: var(--_pressed-state-layer-opacity)}:host(:is([disabled],[soft-disabled])){pointer-events:none}:host([touch-target=wrapper]){margin:max(0px,(48px - var(--_container-height))/2) 0}md-focus-ring{--md-focus-ring-shape-start-start: var(--_container-shape-start-start);--md-focus-ring-shape-start-end: var(--_container-shape-start-end);--md-focus-ring-shape-end-end: var(--_container-shape-end-end);--md-focus-ring-shape-end-start: var(--_container-shape-end-start)}.container{border-radius:inherit;box-sizing:border-box;display:flex;height:100%;position:relative;width:100%}.container::before{border-radius:inherit;content:"";inset:0;pointer-events:none;position:absolute}.container:not(.disabled){cursor:pointer}.container.disabled{pointer-events:none}.cell{display:flex}.action{align-items:baseline;appearance:none;background:none;border:none;border-radius:inherit;display:flex;outline:none;padding:0;position:relative;text-decoration:none}.primary.action{min-width:0;padding-inline-start:var(--_leading-space);padding-inline-end:var(--_trailing-space)}.has-icon .primary.action{padding-inline-start:var(--_with-leading-icon-leading-space)}.touch{height:48px;inset:50% 0 0;position:absolute;transform:translateY(-50%);width:100%}:host([touch-target=none]) .touch{display:none}.outline{border:var(--_outline-width) solid var(--_outline-color);border-radius:inherit;inset:0;pointer-events:none;position:absolute}:where(:focus) .outline{border-color:var(--_focus-outline-color)}:where(.disabled) .outline{border-color:var(--_disabled-outline-color);opacity:var(--_disabled-outline-opacity)}md-ripple{border-radius:inherit}.label,.icon,.touch{z-index:1}.label{align-items:center;color:var(--_label-text-color);display:flex;font-family:var(--_label-text-font);font-size:var(--_label-text-size);font-weight:var(--_label-text-weight);height:100%;line-height:var(--_label-text-line-height);overflow:hidden;user-select:none}.label-text{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}:where(:hover) .label{color:var(--_hover-label-text-color)}:where(:focus) .label{color:var(--_focus-label-text-color)}:where(:active) .label{color:var(--_pressed-label-text-color)}:where(.disabled) .label{color:var(--_disabled-label-text-color);opacity:var(--_disabled-label-text-opacity)}.icon{align-self:center;display:flex;fill:currentColor;position:relative}.icon ::slotted(:first-child){font-size:var(--_icon-size);height:var(--_icon-size);width:var(--_icon-size)}.leading.icon{color:var(--_leading-icon-color)}.leading.icon ::slotted(*),.leading.icon svg{margin-inline-end:var(--_icon-label-space)}:where(:hover) .leading.icon{color:var(--_hover-leading-icon-color)}:where(:focus) .leading.icon{color:var(--_focus-leading-icon-color)}:where(:active) .leading.icon{color:var(--_pressed-leading-icon-color)}:where(.disabled) .leading.icon{color:var(--_disabled-leading-icon-color);opacity:var(--_disabled-leading-icon-opacity)}@media(forced-colors: active){:where(.disabled) :is(.label,.outline,.leading.icon){color:GrayText;opacity:1}}a,button{text-transform:inherit}a,button:not(:disabled,[aria-disabled=true]){cursor:inherit}
`;
Ri.styleSheet;
// node_modules/@material/web/chips/internal/trailing-icon-styles.cssresult.js
var zi = d`.trailing.action{align-items:center;justify-content:center;padding-inline-start:var(--_icon-label-space);padding-inline-end:var(--_with-trailing-icon-trailing-space)}.trailing.action :is(md-ripple,md-focus-ring){border-radius:50%;height:calc(1.3333333333*var(--_icon-size));width:calc(1.3333333333*var(--_icon-size))}.trailing.action md-focus-ring{inset:unset}.has-trailing .primary.action{padding-inline-end:0}.trailing.icon{color:var(--_trailing-icon-color);height:var(--_icon-size);width:var(--_icon-size)}:where(:hover) .trailing.icon{color:var(--_hover-trailing-icon-color)}:where(:focus) .trailing.icon{color:var(--_focus-trailing-icon-color)}:where(:active) .trailing.icon{color:var(--_pressed-trailing-icon-color)}:where(.disabled) .trailing.icon{color:var(--_disabled-trailing-icon-color);opacity:var(--_disabled-trailing-icon-opacity)}:where(.selected) .trailing.icon{color:var(--_selected-trailing-icon-color)}:where(.selected:hover) .trailing.icon{color:var(--_selected-hover-trailing-icon-color)}:where(.selected:focus) .trailing.icon{color:var(--_selected-focus-trailing-icon-color)}:where(.selected:active) .trailing.icon{color:var(--_selected-pressed-trailing-icon-color)}@media(forced-colors: active){.trailing.icon{color:ButtonText}:where(.disabled) .trailing.icon{color:GrayText;opacity:1}}
`;
zi.styleSheet;
// node_modules/@material/web/chips/filter-chip.js
var Bi = class extends Fi {};
Bi.styles = [
	Ri,
	Ai,
	zi,
	Li,
	Ii
], Bi = k([A("md-filter-chip")], Bi);
// src/views/assumptions.ts
var Vi = {
	area: "all",
	confidence: "all"
}, Hi = [
	"low",
	"medium",
	"high"
], Ui = class extends J {
	constructor(...e) {
		super(...e), this.area = Vi.area, this.confidence = Vi.confidence;
	}
	static {
		this.properties = {
			...J.properties,
			area: { state: !0 },
			confidence: { state: !0 }
		};
	}
	set(e, t) {
		let n = this[e] === t ? "all" : t;
		this[e] = Vi[e] = n;
	}
	render() {
		let e = this.data;
		if (!e) return E;
		let t = G(), n = H(), r = (t) => e.personas.find((e) => e.id === t), i = e.assumptions;
		e._persona && (i = i.filter((t) => t.persona === e._persona.id));
		let a = {
			low: 0,
			medium: 0,
			high: 0
		};
		i.forEach((e) => {
			a[e.confidence] != null && (a[e.confidence] += 1);
		});
		let o = i.length || 1, s = [...new Set(i.map((e) => e.area))];
		this.area !== "all" && !s.includes(this.area) && (this.area = "all");
		let c = i.filter((e) => (this.area === "all" || e.area === this.area) && (this.confidence === "all" || e.confidence === this.confidence)), l = {};
		c.forEach((e) => {
			(l[e.area] = l[e.area] || []).push(e);
		});
		let u = (e) => t.AREA_LABEL[e] || t.cap(e);
		return w`
      ${Y("Assumptions", "Everything interpreted rather than counted, least certain first", void 0, Tr(this, "assumptions", w`
        <uxa-select-chip label="Topic" icon="tag" .value=${this.area}
          .options=${s.map((e) => ({
			value: e,
			label: u(e),
			count: i.filter((t) => t.area === e).length
		}))}
          @change=${(e) => {
			this.area = Vi.area = e.detail;
		}}></uxa-select-chip>
        <md-chip-set class="m3-filters" aria-label="Filter by confidence">
          ${Hi.map((e) => w`<md-filter-chip label=${`${t.cap(e)} confidence`} ?selected=${this.confidence === e} ?disabled=${!a[e]}
            @click=${() => this.set("confidence", e)}></md-filter-chip>`)}
        </md-chip-set>`))}
      <section class="m3-card">
        ${X("lightbulb", `${i.length} assumptions`, w`<span class="m3-hint">${a.low} low, ${a.medium} medium, ${a.high} high confidence</span>`)}
        <div class="m3-conf-bar" role="img" aria-label=${`${a.low} low, ${a.medium} medium, ${a.high} high confidence`}>
          ${Hi.map((e) => a[e] ? w`<span class="c-${e}" style="flex-grow:${a[e] / o}"></span>` : E)}</div>
        <p class="m3-note">Each one says why we believe it, how to check it with real people, and which connector would make it more certain.</p>
      </section>
      ${Object.keys(l).length ? Object.entries(l).map(([e, i]) => w`<section class="m3-card">
        ${X(t.AREA_ICON?.[e] || "lightbulb", u(e), w`<span class="m3-hint">${i.length} assumption${i.length > 1 ? "s" : ""}, ${i.filter((e) => e.confidence === "low").length} low confidence</span>`)}
        <ul class="m3-list divided">${i.map((e) => {
			let i = e.persona && r(e.persona);
			return w`<li class="m3-list-item m3-assumption">
          <span class="m3-lead conf-${e.confidence}" title=${`${t.cap(e.confidence)} confidence`}>${q(e.confidence === "high" ? "circle-check" : e.confidence === "medium" ? "circle-dot" : "circle-dashed")}</span>
          <div class="m3-list-text">
            <div class="m3-list-headline wrap">${e.claim} ${K(t.ev(e, { compact: !0 }))}</div>
            ${e.why ? w`<div class="m3-list-supporting">${e.why}</div>` : E}
            ${e.validate ? w`<div class="m3-check">${q("flask-conical", "sm")}<span><strong>How to check:</strong> ${e.validate}</span></div>` : E}
            <div class="m3-chips-inline">
              ${i ? w`<button class="m3-assist" data-scope=${i.id} style="--gc:${t.gc(i.group)}">${K(n.avatar(i, 20))}${i.alias}</button>` : e.subject ? w`<span class="m3-assist plain">${q("tag", "sm")}${e.subject}</span>` : E}
              ${(e.improve_with || []).map((e) => w`<button class="m3-assist" data-tab-link="connectors">${q("link", "sm")}${t.connectorName(e)}</button>`)}
            </div>
          </div>
          <span class="m3-trailing m3-conf-label conf-${e.confidence}">${t.cap(e.confidence)}</span>
        </li>`;
		})}</ul></section>`) : w`<section class="m3-card m3-empty">${q("filter-x")}<p>No assumptions match these filters.</p>
          <md-text-button @click=${() => {
			this.area = Vi.area = "all", this.confidence = Vi.confidence = "all";
		}}>Show all</md-text-button></section>`}`;
	}
};
customElements.define("uxa-assumptions", Ui);
// src/views/orgs.ts
var Wi = class extends J {
	render() {
		let e = this.data;
		if (!e) return E;
		let t = G(), n = e.organizations;
		return w`
      ${Y("Organisations", `${t.pct(n.coverage)} of visitors on identifiable corporate networks`)}
      <section class="m3-card">${X("building-2", "Organisations, most visitors first")}
        ${n.organizations.length ? w`
        <div class="m3-cols-head m3-org" aria-hidden="true"><span>Organisation</span><span>Visitors</span><span>Roles</span><span>Intent</span></div>
        <ul class="m3-list divided">${n.organizations.map((e) => w`<li class="m3-list-item m3-org">
          <span class="m3-lead">${q("building-2")}</span>
          <div class="m3-list-text">
            <div class="m3-list-headline">${e.name}${e.converted ? w`<span class="m3-status connected">${q("circle-check", "sm")}Converted</span>` : E}</div>
            <div class="m3-list-supporting">${e.industry} · ${e.size_band}</div>
            <div class="m3-chips-inline">
              <span class="m3-assist">${q(t.STAGE_ICON[e.furthest_stage] || "flag", "sm")}Furthest: ${t.cap(e.furthest_stage)}</span>
              ${e.top_topics.map((e) => w`<span class="m3-assist plain">${e}</span>`)}
            </div>
          </div>
          <span class="m3-metric" data-label="Visitors">${t.num(e.visitors)}</span>
          <span class="m3-metric" data-label="Roles">${e.committee_breadth}</span>
          <span class="m3-metric strong" data-label="Intent">${e.avg_intent}</span>
        </li>`)}</ul>` : w`<p class="m3-supporting">No organisation has enough visitors to be listed.</p>`}
        <p class="m3-note">Only organisations with at least ${e.k_anonymity} visitors are listed. Home and mobile networks are never resolved,
          and per-role counts inside an organisation are never shown.</p></section>`;
	}
};
customElements.define("uxa-orgs", Wi);
// node_modules/@material/web/button/internal/filled-tonal-button.js
var Gi = class extends W {
	renderElevationOrOutline() {
		return w`<md-elevation part="elevation"></md-elevation>`;
	}
}, Ki = d`:host{--_container-color: var(--md-filled-tonal-button-container-color, var(--md-sys-color-secondary-container, #e8def8));--_container-elevation: var(--md-filled-tonal-button-container-elevation, 0);--_container-height: var(--md-filled-tonal-button-container-height, 40px);--_container-shadow-color: var(--md-filled-tonal-button-container-shadow-color, var(--md-sys-color-shadow, #000));--_disabled-container-color: var(--md-filled-tonal-button-disabled-container-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-container-elevation: var(--md-filled-tonal-button-disabled-container-elevation, 0);--_disabled-container-opacity: var(--md-filled-tonal-button-disabled-container-opacity, 0.12);--_disabled-label-text-color: var(--md-filled-tonal-button-disabled-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-label-text-opacity: var(--md-filled-tonal-button-disabled-label-text-opacity, 0.38);--_focus-container-elevation: var(--md-filled-tonal-button-focus-container-elevation, 0);--_focus-label-text-color: var(--md-filled-tonal-button-focus-label-text-color, var(--md-sys-color-on-secondary-container, #1d192b));--_hover-container-elevation: var(--md-filled-tonal-button-hover-container-elevation, 1);--_hover-label-text-color: var(--md-filled-tonal-button-hover-label-text-color, var(--md-sys-color-on-secondary-container, #1d192b));--_hover-state-layer-color: var(--md-filled-tonal-button-hover-state-layer-color, var(--md-sys-color-on-secondary-container, #1d192b));--_hover-state-layer-opacity: var(--md-filled-tonal-button-hover-state-layer-opacity, 0.08);--_label-text-color: var(--md-filled-tonal-button-label-text-color, var(--md-sys-color-on-secondary-container, #1d192b));--_label-text-font: var(--md-filled-tonal-button-label-text-font, var(--md-sys-typescale-label-large-font, var(--md-ref-typeface-plain, Roboto)));--_label-text-line-height: var(--md-filled-tonal-button-label-text-line-height, var(--md-sys-typescale-label-large-line-height, 1.25rem));--_label-text-size: var(--md-filled-tonal-button-label-text-size, var(--md-sys-typescale-label-large-size, 0.875rem));--_label-text-weight: var(--md-filled-tonal-button-label-text-weight, var(--md-sys-typescale-label-large-weight, var(--md-ref-typeface-weight-medium, 500)));--_pressed-container-elevation: var(--md-filled-tonal-button-pressed-container-elevation, 0);--_pressed-label-text-color: var(--md-filled-tonal-button-pressed-label-text-color, var(--md-sys-color-on-secondary-container, #1d192b));--_pressed-state-layer-color: var(--md-filled-tonal-button-pressed-state-layer-color, var(--md-sys-color-on-secondary-container, #1d192b));--_pressed-state-layer-opacity: var(--md-filled-tonal-button-pressed-state-layer-opacity, 0.12);--_disabled-icon-color: var(--md-filled-tonal-button-disabled-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-icon-opacity: var(--md-filled-tonal-button-disabled-icon-opacity, 0.38);--_focus-icon-color: var(--md-filled-tonal-button-focus-icon-color, var(--md-sys-color-on-secondary-container, #1d192b));--_hover-icon-color: var(--md-filled-tonal-button-hover-icon-color, var(--md-sys-color-on-secondary-container, #1d192b));--_icon-color: var(--md-filled-tonal-button-icon-color, var(--md-sys-color-on-secondary-container, #1d192b));--_icon-size: var(--md-filled-tonal-button-icon-size, 18px);--_pressed-icon-color: var(--md-filled-tonal-button-pressed-icon-color, var(--md-sys-color-on-secondary-container, #1d192b));--_container-shape-start-start: var(--md-filled-tonal-button-container-shape-start-start, var(--md-filled-tonal-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_container-shape-start-end: var(--md-filled-tonal-button-container-shape-start-end, var(--md-filled-tonal-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_container-shape-end-end: var(--md-filled-tonal-button-container-shape-end-end, var(--md-filled-tonal-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_container-shape-end-start: var(--md-filled-tonal-button-container-shape-end-start, var(--md-filled-tonal-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_leading-space: var(--md-filled-tonal-button-leading-space, 24px);--_trailing-space: var(--md-filled-tonal-button-trailing-space, 24px);--_with-leading-icon-leading-space: var(--md-filled-tonal-button-with-leading-icon-leading-space, 16px);--_with-leading-icon-trailing-space: var(--md-filled-tonal-button-with-leading-icon-trailing-space, 24px);--_with-trailing-icon-leading-space: var(--md-filled-tonal-button-with-trailing-icon-leading-space, 24px);--_with-trailing-icon-trailing-space: var(--md-filled-tonal-button-with-trailing-icon-trailing-space, 16px)}
`;
Ki.styleSheet;
// node_modules/@material/web/button/filled-tonal-button.js
var qi = class extends Gi {};
qi.styles = [
	or,
	yr,
	Ki
], qi = k([A("md-filled-tonal-button")], qi);
// node_modules/@material/web/button/internal/outlined-button.js
var Ji = class extends W {
	renderElevationOrOutline() {
		return w`<div class="outline"></div>`;
	}
}, Yi = d`:host{--_container-height: var(--md-outlined-button-container-height, 40px);--_disabled-label-text-color: var(--md-outlined-button-disabled-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-label-text-opacity: var(--md-outlined-button-disabled-label-text-opacity, 0.38);--_disabled-outline-color: var(--md-outlined-button-disabled-outline-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-outline-opacity: var(--md-outlined-button-disabled-outline-opacity, 0.12);--_focus-label-text-color: var(--md-outlined-button-focus-label-text-color, var(--md-sys-color-primary, #6750a4));--_hover-label-text-color: var(--md-outlined-button-hover-label-text-color, var(--md-sys-color-primary, #6750a4));--_hover-state-layer-color: var(--md-outlined-button-hover-state-layer-color, var(--md-sys-color-primary, #6750a4));--_hover-state-layer-opacity: var(--md-outlined-button-hover-state-layer-opacity, 0.08);--_label-text-color: var(--md-outlined-button-label-text-color, var(--md-sys-color-primary, #6750a4));--_label-text-font: var(--md-outlined-button-label-text-font, var(--md-sys-typescale-label-large-font, var(--md-ref-typeface-plain, Roboto)));--_label-text-line-height: var(--md-outlined-button-label-text-line-height, var(--md-sys-typescale-label-large-line-height, 1.25rem));--_label-text-size: var(--md-outlined-button-label-text-size, var(--md-sys-typescale-label-large-size, 0.875rem));--_label-text-weight: var(--md-outlined-button-label-text-weight, var(--md-sys-typescale-label-large-weight, var(--md-ref-typeface-weight-medium, 500)));--_outline-color: var(--md-outlined-button-outline-color, var(--md-sys-color-outline, #79747e));--_outline-width: var(--md-outlined-button-outline-width, 1px);--_pressed-label-text-color: var(--md-outlined-button-pressed-label-text-color, var(--md-sys-color-primary, #6750a4));--_pressed-outline-color: var(--md-outlined-button-pressed-outline-color, var(--md-sys-color-outline, #79747e));--_pressed-state-layer-color: var(--md-outlined-button-pressed-state-layer-color, var(--md-sys-color-primary, #6750a4));--_pressed-state-layer-opacity: var(--md-outlined-button-pressed-state-layer-opacity, 0.12);--_disabled-icon-color: var(--md-outlined-button-disabled-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-icon-opacity: var(--md-outlined-button-disabled-icon-opacity, 0.38);--_focus-icon-color: var(--md-outlined-button-focus-icon-color, var(--md-sys-color-primary, #6750a4));--_hover-icon-color: var(--md-outlined-button-hover-icon-color, var(--md-sys-color-primary, #6750a4));--_icon-color: var(--md-outlined-button-icon-color, var(--md-sys-color-primary, #6750a4));--_icon-size: var(--md-outlined-button-icon-size, 18px);--_pressed-icon-color: var(--md-outlined-button-pressed-icon-color, var(--md-sys-color-primary, #6750a4));--_container-shape-start-start: var(--md-outlined-button-container-shape-start-start, var(--md-outlined-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_container-shape-start-end: var(--md-outlined-button-container-shape-start-end, var(--md-outlined-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_container-shape-end-end: var(--md-outlined-button-container-shape-end-end, var(--md-outlined-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_container-shape-end-start: var(--md-outlined-button-container-shape-end-start, var(--md-outlined-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_leading-space: var(--md-outlined-button-leading-space, 24px);--_trailing-space: var(--md-outlined-button-trailing-space, 24px);--_with-leading-icon-leading-space: var(--md-outlined-button-with-leading-icon-leading-space, 16px);--_with-leading-icon-trailing-space: var(--md-outlined-button-with-leading-icon-trailing-space, 24px);--_with-trailing-icon-leading-space: var(--md-outlined-button-with-trailing-icon-leading-space, 24px);--_with-trailing-icon-trailing-space: var(--md-outlined-button-with-trailing-icon-trailing-space, 16px);--_container-color: none;--_disabled-container-color: none;--_disabled-container-opacity: 0}.outline{inset:0;border-style:solid;position:absolute;box-sizing:border-box;border-color:var(--_outline-color);border-start-start-radius:var(--_container-shape-start-start);border-start-end-radius:var(--_container-shape-start-end);border-end-start-radius:var(--_container-shape-end-start);border-end-end-radius:var(--_container-shape-end-end)}:host(:active) .outline{border-color:var(--_pressed-outline-color)}:host(:is([disabled],[soft-disabled])) .outline{border-color:var(--_disabled-outline-color);opacity:var(--_disabled-outline-opacity)}@media(forced-colors: active){:host(:is([disabled],[soft-disabled])) .background{border-color:GrayText}:host(:is([disabled],[soft-disabled])) .outline{opacity:1}}.outline,md-ripple{border-width:var(--_outline-width)}md-ripple{inline-size:calc(100% - 2*var(--_outline-width));block-size:calc(100% - 2*var(--_outline-width));border-style:solid;border-color:rgba(0,0,0,0)}
`;
Yi.styleSheet;
// node_modules/@material/web/button/outlined-button.js
var Xi = class extends Ji {};
Xi.styles = [or, Yi], Xi = k([A("md-outlined-button")], Xi);
// src/views/connectors.ts
var Zi = {
	connected: "circle-check",
	available: "circle",
	planned: "clock"
}, Qi = [
	[
		"connected",
		"Connected",
		"Data from these sources is in the analysis"
	],
	[
		"available",
		"Available",
		"Implemented: try them with demo data, upload an export, or set up credentials"
	],
	[
		"planned",
		"Planned",
		"Described, not implemented yet"
	]
], $i = (e) => e.currentTarget.parentElement.querySelector("input[type=file]").click(), ea = class extends J {
	render() {
		let e = this.data;
		if (!e) return E;
		let t = e.connectors, n = e.data_mode === "uploaded";
		return w`
      ${Y("Connectors", `${t.filter((e) => e.status === "connected").length} of ${t.length} connected. Google Analytics is the base; each further source makes specific assumptions more certain.`)}
      ${n ? w`<section class="m3-card m3-banner tonal">${q("database")}<p><strong>You're looking at your uploaded data.</strong>
          The demo data is switched off. Upload more files below, or go back to the demo data, which removes everything you uploaded.</p>
          <md-text-button data-reset-demo>Back to demo data</md-text-button></section>` : w`<section class="m3-card m3-banner">${q("info")}<p>You're looking at demo data. Connectors that are implemented can be tried with demo data first:
          the whole analysis is rebuilt as if the source were connected. Connectors whose tool can export data also take a file, and your first file with visits replaces the demo data.</p></section>`}
      ${this.sedcards(e)}
      ${Qi.map(([e, r, i]) => {
			let a = t.filter((t) => t.status === e);
			return a.length ? w`<section class="m3-conn-section" aria-labelledby=${`sec-${e}`}>
          <div class="m3-section-head"><h2 class="m3-section-title" id=${`sec-${e}`}>${r} <span class="m3-count">${a.length}</span></h2><p class="m3-supporting">${i}</p></div>
          <div class="m3-conn-grid">${a.map((e) => this.card(e, n))}</div></section>` : E;
		})}`;
	}
	sedcards(e) {
		let t = G(), n = H(), r = e.cards, i = r.unmatched || [], a = (r.suggested_new || []).map((e) => t.persona(e)).filter(Boolean), o = (e, r = "") => w`<button class="m3-assist" data-scope=${e.id} style="--gc:${t.gc(e.group)}">${K(n.avatar(e, 20))}${e.alias}${r}</button>`;
		return w`<section class="m3-card" id="sedcards">
      ${X("id-card", "Check your own persona sedcards", r.uploaded ? w`<span class="m3-hint">${r.uploaded} uploaded</span>` : E)}
      <p class="m3-body">Upload your team's persona cards as JSON or YAML. Each card is matched to a behaviour group, every field is checked against the data,
        and you get concrete suggestions. Matched personas then carry your names and titles across the app.</p>
      <div class="m3-actions">
        <span class="m3-file"><md-filled-button @click=${$i}><span slot="icon">${q("upload", "", !1)}</span>Upload sedcards</md-filled-button>
          <input type="file" id="cards-file" accept=".json,.yaml,.yml,application/json" class="sr-only" tabindex="-1" aria-hidden="true"></span>
        <md-outlined-button data-download-template>Download the template</md-outlined-button>
        ${r.uploaded ? w`<md-text-button data-remove-cards>Remove uploaded cards</md-text-button>` : E}
      </div>
      ${r.uploaded ? w`<div class="m3-grid-2 m3-sedcard-result">
        <div><h3 class="m3-subhead">Matched to the data</h3>${r.matched.length ? w`<ul class="m3-list dense">${r.matched.map((e) => {
			let n = t.persona(e.persona);
			return n ? w`<li class="m3-list-item">
            <span class="m3-lead tone-positive">${q("circle-check")}</span><div class="m3-list-text"><div class="m3-fit-line">${o(n)}<span class="m3-fit" title="Match score ${e.fit.toFixed(2)} on a 0 to 1 scale"><strong>${Xr(e.fit)}</strong> ${Zr(e.fit)}</span></div>
            ${e.topic == null ? E : w`<div class="m3-list-supporting">${Qr(e)}</div>`}</div></li>` : E;
		})}</ul>` : w`<p class="m3-supporting">None.</p>`}</div>
        <div><h3 class="m3-subhead">Not found in the data</h3>${i.length ? w`<ul class="m3-list dense">${i.map((e) => w`<li class="m3-list-item">
            <span class="m3-lead tone-negative">${q("circle-x")}</span><div class="m3-list-text"><div class="m3-list-headline wrap"><strong>${e.name}</strong>${e.title ? `, ${e.title}` : ""}</div>
            <div class="m3-list-supporting">No behaviour group fits (best match ${Xr(e.best_fit)}, a card needs at least 30%). Check whether this persona uses the website at all.</div></div></li>`)}</ul>` : w`<p class="m3-supporting">Every card matches a group.</p>`}</div>
        <div class="m3-expanders m3-fit-help">${$r()}</div>
        ${a.length ? w`<div><h3 class="m3-subhead">Groups your cards don't describe yet</h3>
          <div class="m3-chips-inline">${a.map((e) => o(e, `, ${e.title}, ${t.pct(e.share)}`))}</div>
          <p class="m3-note">Consider writing new sedcards for these groups.</p></div>` : E}
      </div>` : E}
    </section>`;
	}
	card(e, t) {
		let n = G(), r = e.uploads || [], i = r[0], a = e.demo_source && !e.required && !t && !r.length, o = e.export ? w`<span class="m3-file">
        ${r.length ? w`<md-outlined-button @click=${$i}><span slot="icon">${q("upload")}</span>Upload another file</md-outlined-button>` : w`<md-filled-button @click=${$i}><span slot="icon">${q("upload")}</span>Upload export</md-filled-button>`}
        <input type="file" class="sr-only" tabindex="-1" aria-hidden="true" data-upload-connector=${e.id} accept=${e.export.accept}></span>` : E, s = a ? e.status === "connected" ? w`<md-text-button data-demo=${e.demo_source} data-enable="false">Disconnect demo data</md-text-button>` : e.export ? w`<md-filled-tonal-button data-demo=${e.demo_source} data-enable="true"><span slot="icon">${q("sparkles")}</span>Try with demo data</md-filled-tonal-button>` : w`<md-filled-button data-demo=${e.demo_source} data-enable="true"><span slot="icon">${q("sparkles")}</span>Try with demo data</md-filled-button>` : E, c = e.upload ? w`<md-filled-tonal-button data-tab-link="connectors" data-anchor="sedcards"><span slot="icon">${q("id-card")}</span>${e.status === "connected" ? "Review sedcards" : "Upload sedcards"}</md-filled-tonal-button>` : E, l = !!(e.export || a || e.upload);
		return w`<article class="m3-card m3-conn ${e.status}" id=${`conn-${e.id}`}>
      <header class="m3-conn-head"><span class="m3-icon-box">${q(e.icon)}</span>
        <div class="m3-list-text"><h3 class="m3-conn-name">${e.name}</h3><div class="m3-list-supporting">${e.category}</div></div>
        <span class="m3-status ${e.status}">${q(Zi[e.status], "sm")}${n.cap(e.status)}${e.mode ? `, ${e.mode}` : ""}</span></header>
      <div class="m3-conn-cols">
        <div><h4 class="m3-overline">Adds</h4><ul class="m3-bullets">${e.provides.map((e) => w`<li>${e}</li>`)}</ul></div>
        <div><h4 class="m3-overline">How it helps</h4><ul class="m3-bullets">${e.helps.map((e) => w`<li>${e}</li>`)}</ul></div>
      </div>
      <div><h4 class="m3-overline">Makes more certain</h4><div class="m3-chips-inline tight">${e.improves_labels.map((e) => w`<span class="m3-assist plain">${e}</span>`)}</div></div>
      ${i ? w`<div class="m3-upload-log">${q("file-check")}<div class="m3-list-text"><div class="m3-list-headline">${i.file}<span class="m3-hint">${n.fmtDateTime(i.at)}</span></div>
        <div class="m3-list-supporting">${n.uploadSummary(e.id, i.summary)}${r.length > 1 ? w`<br>${r.length - 1} earlier upload${r.length > 2 ? "s" : ""}` : E}</div></div></div>` : E}
      ${e.sync ? this.sync(e.sync) : E}
      ${e.live ? this.live(e.live) : E}
      ${e.no_export ? w`<p class="m3-note m3-inline-note">${q("ban", "sm")}<span>${e.no_export}</span></p>` : E}
      <div class="m3-expanders">
        <details class="m3-expand"><summary>${q("shield-check", "sm")}<span>Setup and privacy</span>${q("arrow-drop-down", "m3-chevron")}</summary>
          <ul class="m3-bullets">${e.setup.map((e) => w`<li>${e}</li>`)}</ul><p class="m3-note">${e.privacy}</p></details>
        ${e.export ? w`<details class="m3-expand"><summary>${q("download", "sm")}<span>How to export</span>${q("arrow-drop-down", "m3-chevron")}</summary>
          <ul class="m3-bullets">${e.export.how.map((e) => w`<li>${e}</li>`)}</ul>
          <p class="m3-note">Files: ${e.export.accept.replace(/\./g, "").replace(/,/g, ", ").toUpperCase()}. Everything goes through the same consent check and pseudonymisation as a live connection.</p></details>` : E}
      </div>
      ${l ? w`<div class="m3-actions">${o}${s}${c}</div>` : E}
    </article>`;
	}
	live(e) {
		let t = G(), n = e.last;
		if (!e.configured) return w`<section class="m3-live">
      <div class="m3-live-head"><h4 class="m3-live-title">Live API</h4><span class="m3-status">${q("circle", "sm")}Not set up</span></div>
      <p class="m3-supporting">Add the Mouseflow credentials on the server to pull recordings every night. See Setup and privacy below.</p></section>`;
		let r = !e.running && n && !n.ok, i = e.running ? w`<span class="m3-status available">${q("cloud-sync", "sm")}Pulling…</span>` : r ? w`<span class="m3-status error">${q("circle-alert", "sm")}Needs attention</span>` : n ? w`<span class="m3-status connected">${q("circle-check", "sm")}Connected</span>` : w`<span class="m3-status">${q("circle", "sm")}Not pulled yet</span>`, a = e.website?.name || e.website?.domain || "Website not checked yet", o = Math.min(100, 100 * (e.calls_this_month || 0) / (e.monthly_quota || 1));
		return w`<section class="m3-live" aria-label="Mouseflow live API">
      <div class="m3-live-head"><h4 class="m3-live-title">Live API</h4>${i}</div>
      <dl class="m3-facts">
        <div><dt>Website</dt><dd>${a} <span class="m3-hint">${String(e.region).toUpperCase()}</span></dd></div>
        <div><dt>Last pull</dt><dd>${n ? w`${t.fmtDateTime(n.at)}${n.ok ? w` <span class="m3-hint">${t.num(n.recordings)} recordings</span>` : E}` : "Never"}</dd></div>
        <div><dt>API calls this month</dt><dd>${t.num(e.calls_this_month)} <span class="m3-hint">of ${t.num(e.monthly_quota)}</span>
          <div class="m3-progress thin" role="progressbar" aria-label="API calls used this month" aria-valuenow=${Math.round(o)} aria-valuemin="0" aria-valuemax="100"><span style="width:${o}%"></span></div></dd></div>
      </dl>
      ${e.running ? this.pulling(e.progress) : E}
      ${r ? w`<div class="m3-live-error">${q("circle-alert", "sm")}<div><p>${n.error}</p>
        ${n.detail ? w`<details class="m3-live-detail"><summary>Details</summary><pre>${n.detail}</pre></details>` : E}</div></div>` : E}
      <div class="m3-actions">
        <md-outlined-button data-mf-test>Test connection</md-outlined-button>
        <md-filled-tonal-button data-mf-sync ?disabled=${e.running}><span slot="icon">${q("cloud-sync", "", !1)}</span>Pull now</md-filled-tonal-button>
      </div></section>`;
	}
	pulling(e) {
		let t = G(), n = e && e.days ? Math.round(100 * e.days_done / e.days) : 0, r = e ? e.step === "analysing" ? `Adding ${t.num(e.recordings)} recordings to the analysis…` : `Day ${e.days_done} of ${e.days} · ${t.num(e.recordings)} recordings so far` : "Starting…";
		return w`<div class="m3-live-progress"><div class="m3-progress" role="progressbar" aria-label="Mouseflow pull" aria-valuenow=${n} aria-valuemin="0" aria-valuemax="100">
      <span style="width:${Math.max(n, 2)}%"></span></div><p class="m3-supporting" aria-live="polite">${r}</p></div>`;
	}
	sync(e) {
		let t = G(), n = e.last;
		return w`<div class="m3-sync">${q("cloud-sync")}<div class="m3-list-text">
      <div class="m3-list-headline">Daily sync ${e.enabled ? `at ${e.schedule}` : "is off"}</div>
      <div class="m3-list-supporting">${n ? `Last run ${t.fmtDateTime(n.at)}: ${n.ok ? `${n.mode}, ${t.num(n.stored)} visits stored in ${n.seconds} s` : `failed (${n.error})`}.` : "Not run yet."}
        ${e.enabled ? `Next run ${t.fmtDateTime(e.next)}.` : w`Turn it on with <code>UXA_DAILY_SYNC=1</code>, or run <code>python -m uxa sync --source ga4</code> from cron.`}</div></div>
      <md-text-button data-sync-now>Sync now</md-text-button></div>`;
	}
};
customElements.define("uxa-connectors", ea);
// src/views/privacy.ts
var ta = class extends J {
	render() {
		let e = this.data;
		if (!e) return E;
		let t = G(), n = e.privacy, r = n.ingest, i = [
			[
				"circle-check",
				"Consent gate",
				"Visits without analytics consent are discarded before storage."
			],
			[
				"lock",
				"Keyed pseudonyms",
				`HMAC-SHA256, rotated ${n.pseudonym_rotation}.`
			],
			[
				"globe",
				"No IP addresses",
				"None from Google Analytics. With company lookup, IPs are truncated and discarded after the lookup."
			],
			[
				"link",
				"Clean URLs",
				"Reduced to an allow-list of query parameters; e-mails, phone numbers, IBANs and IDs scrubbed."
			],
			[
				"users",
				`k-anonymity, k = ${n.k_anonymity}`,
				"On every breakdown; no individual-level views."
			],
			[
				"ban",
				"No special-category data",
				"Nothing under Art. 9 is inferred. Age and gender only as Google's aggregates or estimates from them."
			],
			[
				"type",
				"Local fonts",
				"Fonts are served by this app, not loaded from Google."
			],
			[
				"calendar",
				`Retention: ${n.retention_days} days`,
				"Enforced on every sync."
			],
			[
				"file-text",
				"Data-subject rights",
				"Export and erasure via /api/dsar/*; all actions audit-logged."
			]
		], a = Object.entries(n.suppressed_by_dimension).map(([e, t]) => ({
			label: e.replace(/_/g, " "),
			visitors: t
		})).sort((e, t) => t.visitors - e.visitors).slice(0, 10);
		return w`
      ${Y("Privacy and compliance", "How visits are filtered, pseudonymised and aggregated before anything is shown.")}
      ${n.using_dev_secret ? w`<section class="m3-card m3-banner error">${q("triangle-alert")}<p><strong>Development secret in use.</strong>
        Set <code>UXA_PSEUDONYM_SECRET</code> before processing real data.</p></section>` : E}
      ${Er([
			{
				icon: "download",
				label: "Visits received",
				value: t.num(r.received)
			},
			{
				icon: "ban",
				label: "Dropped: no consent",
				value: t.num(r.dropped_no_consent)
			},
			{
				icon: "lock",
				label: "Stored, pseudonymised",
				value: t.num(r.stored)
			},
			{
				icon: "eye",
				label: "Breakdown cells hidden",
				value: t.num(n.cells_suppressed)
			}
		])}
      <div class="m3-grid-2">
        <section class="m3-card">${X("shield-check", "Safeguards active")}
          <ul class="m3-list divided">${i.map(([e, t, n]) => w`<li class="m3-list-item">
            <span class="m3-lead tone-positive">${q(e)}</span>
            <div class="m3-list-text"><div class="m3-list-headline">${t}</div><div class="m3-list-supporting">${n}</div></div><span></span></li>`)}</ul>
          <div class="m3-actions"><md-text-button href="/api/privacy/ropa" target="_blank"><span slot="icon">${q("file-text")}</span>Open the record of processing (JSON)</md-text-button></div>
        </section>
        <section class="m3-card">${X("eye", "Hidden cells by dimension", w`<span class="m3-hint">Fewer than ${n.k_anonymity} visitors</span>`)}
          ${K(t.bars(a))}
          <p class="m3-note">Connected sources: ${n.sources.map((e) => t.connectorName(e)).join(", ")}.</p></section>
      </div>`;
	}
};
// src/views/index.ts
customElements.define("uxa-privacy", ta), window.uxaViews = {
	overview: "uxa-overview",
	personas: "uxa-personas",
	journeys: "uxa-journeys",
	jobs: "uxa-jobs",
	pains: "uxa-pains",
	trends: "uxa-trends",
	assumptions: "uxa-assumptions",
	orgs: "uxa-orgs",
	connectors: "uxa-connectors",
	privacy: "uxa-privacy"
};
var na = window.uxa;
if (na && na.data()) {
	let e = na.state();
	na.navigate(e.tab, e.scope);
}
// src/main.ts
i();
