// src/theme.ts
var e = (e, t) => {
	try {
		return localStorage.getItem(e) || t;
	} catch {
		return t;
	}
}, t = (e, t) => {
	try {
		localStorage.setItem(e, t);
	} catch {}
}, n = {
	mode: () => e("uxa-theme", "system"),
	contrast: () => e("uxa-contrast", "standard"),
	setMode(e) {
		t("uxa-theme", e), r();
	},
	setContrast(e) {
		t("uxa-contrast", e), r();
	}
};
function r() {
	let e = document.documentElement, t = n.mode(), r = n.contrast();
	t === "system" ? e.removeAttribute("data-theme") : e.dataset.theme = t, r === "standard" ? e.removeAttribute("data-contrast") : e.dataset.contrast = r;
}
// node_modules/@lit/reactive-element/css-tag.js
var i = globalThis, a = i.ShadowRoot && (i.ShadyCSS === void 0 || i.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, o = Symbol(), s = /* @__PURE__ */ new WeakMap(), c = class {
	constructor(e, t, n) {
		if (this._$cssResult$ = !0, n !== o) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
		this.cssText = e, this.t = t;
	}
	get styleSheet() {
		let e = this.o, t = this.t;
		if (a && e === void 0) {
			let n = t !== void 0 && t.length === 1;
			n && (e = s.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), n && s.set(t, e));
		}
		return e;
	}
	toString() {
		return this.cssText;
	}
}, l = (e) => new c(typeof e == "string" ? e : e + "", void 0, o), u = (e, ...t) => new c(e.length === 1 ? e[0] : t.reduce((t, n, r) => t + ((e) => {
	if (!0 === e._$cssResult$) return e.cssText;
	if (typeof e == "number") return e;
	throw Error("Value passed to 'css' function must be a 'css' function result: " + e + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
})(n) + e[r + 1], e[0]), e, o), d = (e, t) => {
	if (a) e.adoptedStyleSheets = t.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
	else for (let n of t) {
		let t = document.createElement("style"), r = i.litNonce;
		r !== void 0 && t.setAttribute("nonce", r), t.textContent = n.cssText, e.appendChild(t);
	}
}, f = a ? (e) => e : (e) => e instanceof CSSStyleSheet ? ((e) => {
	let t = "";
	for (let n of e.cssRules) t += n.cssText;
	return l(t);
})(e) : e, { is: p, defineProperty: m, getOwnPropertyDescriptor: h, getOwnPropertyNames: g, getOwnPropertySymbols: ee, getPrototypeOf: _ } = Object, v = globalThis, te = v.trustedTypes, ne = te ? te.emptyScript : "", re = v.reactiveElementPolyfillSupport, y = (e, t) => e, b = {
	toAttribute(e, t) {
		switch (t) {
			case Boolean:
				e = e ? ne : null;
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
}, x = (e, t) => !p(e, t), S = {
	attribute: !0,
	type: String,
	converter: b,
	reflect: !1,
	useDefault: !1,
	hasChanged: x
};
Symbol.metadata ??= Symbol("metadata"), v.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
var C = class extends HTMLElement {
	static addInitializer(e) {
		this._$Ei(), (this.l ??= []).push(e);
	}
	static get observedAttributes() {
		return this.finalize(), this._$Eh && [...this._$Eh.keys()];
	}
	static createProperty(e, t = S) {
		if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
			let n = Symbol(), r = this.getPropertyDescriptor(e, n, t);
			r !== void 0 && m(this.prototype, e, r);
		}
	}
	static getPropertyDescriptor(e, t, n) {
		let { get: r, set: i } = h(this.prototype, e) ?? {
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
		return this.elementProperties.get(e) ?? S;
	}
	static _$Ei() {
		if (this.hasOwnProperty(y("elementProperties"))) return;
		let e = _(this);
		e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
	}
	static finalize() {
		if (this.hasOwnProperty(y("finalized"))) return;
		if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(y("properties"))) {
			let e = this.properties, t = [...g(e), ...ee(e)];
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
			for (let e of n) t.unshift(f(e));
		} else e !== void 0 && t.push(f(e));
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
		return d(e, this.constructor.elementStyles), e;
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
			let i = (n.converter?.toAttribute === void 0 ? b : n.converter).toAttribute(t, n.type);
			this._$Em = e, i == null ? this.removeAttribute(r) : this.setAttribute(r, i), this._$Em = null;
		}
	}
	_$AK(e, t) {
		let n = this.constructor, r = n._$Eh.get(e);
		if (r !== void 0 && this._$Em !== r) {
			let e = n.getPropertyOptions(r), i = typeof e.converter == "function" ? { fromAttribute: e.converter } : e.converter?.fromAttribute === void 0 ? b : e.converter;
			this._$Em = r;
			let a = i.fromAttribute(t, e.type);
			this[r] = a ?? this._$Ej?.get(r) ?? a, this._$Em = null;
		}
	}
	requestUpdate(e, t, n, r = !1, i) {
		if (e !== void 0) {
			let a = this.constructor;
			if (!1 === r && (i = this[e]), n ??= a.getPropertyOptions(e), !((n.hasChanged ?? x)(i, t) || n.useDefault && n.reflect && i === this._$Ej?.get(e) && !this.hasAttribute(a._$Eu(e, n)))) return;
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
C.elementStyles = [], C.shadowRootOptions = { mode: "open" }, C[y("elementProperties")] = /* @__PURE__ */ new Map(), C[y("finalized")] = /* @__PURE__ */ new Map(), re?.({ ReactiveElement: C }), (v.reactiveElementVersions ??= []).push("2.1.2");
// node_modules/lit-html/lit-html.js
var w = globalThis, T = (e) => e, E = w.trustedTypes, ie = E ? E.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, ae = "$lit$", D = `lit$${Math.random().toFixed(9).slice(2)}$`, oe = "?" + D, se = `<${oe}>`, O = document, ce = () => O.createComment(""), le = (e) => e === null || typeof e != "object" && typeof e != "function", ue = Array.isArray, de = (e) => ue(e) || typeof e?.[Symbol.iterator] == "function", fe = "[ 	\n\f\r]", k = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, pe = /-->/g, me = />/g, A = RegExp(`>|${fe}(?:([^\\s"'>=/]+)(${fe}*=${fe}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`, "g"), he = /'/g, ge = /"/g, _e = /^(?:script|style|textarea|title)$/i, j = ((e) => (t, ...n) => ({
	_$litType$: e,
	strings: t,
	values: n
}))(1), M = Symbol.for("lit-noChange"), N = Symbol.for("lit-nothing"), ve = /* @__PURE__ */ new WeakMap(), P = O.createTreeWalker(O, 129);
function ye(e, t) {
	if (!ue(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
	return ie === void 0 ? t : ie.createHTML(t);
}
var be = (e, t) => {
	let n = e.length - 1, r = [], i, a = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = k;
	for (let t = 0; t < n; t++) {
		let n = e[t], s, c, l = -1, u = 0;
		for (; u < n.length && (o.lastIndex = u, c = o.exec(n), c !== null);) u = o.lastIndex, o === k ? c[1] === "!--" ? o = pe : c[1] === void 0 ? c[2] === void 0 ? c[3] !== void 0 && (o = A) : (_e.test(c[2]) && (i = RegExp("</" + c[2], "g")), o = A) : o = me : o === A ? c[0] === ">" ? (o = i ?? k, l = -1) : c[1] === void 0 ? l = -2 : (l = o.lastIndex - c[2].length, s = c[1], o = c[3] === void 0 ? A : c[3] === "\"" ? ge : he) : o === ge || o === he ? o = A : o === pe || o === me ? o = k : (o = A, i = void 0);
		let d = o === A && e[t + 1].startsWith("/>") ? " " : "";
		a += o === k ? n + se : l >= 0 ? (r.push(s), n.slice(0, l) + ae + n.slice(l) + D + d) : n + D + (l === -2 ? t : d);
	}
	return [ye(e, a + (e[n] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
}, xe = class e {
	constructor({ strings: t, _$litType$: n }, r) {
		let i;
		this.parts = [];
		let a = 0, o = 0, s = t.length - 1, c = this.parts, [l, u] = be(t, n);
		if (this.el = e.createElement(l, r), P.currentNode = this.el.content, n === 2 || n === 3) {
			let e = this.el.content.firstChild;
			e.replaceWith(...e.childNodes);
		}
		for (; (i = P.nextNode()) !== null && c.length < s;) {
			if (i.nodeType === 1) {
				if (i.hasAttributes()) for (let e of i.getAttributeNames()) if (e.endsWith(ae)) {
					let t = u[o++], n = i.getAttribute(e).split(D), r = /([.?@])?(.*)/.exec(t);
					c.push({
						type: 1,
						index: a,
						name: r[2],
						strings: n,
						ctor: r[1] === "." ? Te : r[1] === "?" ? Ee : r[1] === "@" ? De : we
					}), i.removeAttribute(e);
				} else e.startsWith(D) && (c.push({
					type: 6,
					index: a
				}), i.removeAttribute(e));
				if (_e.test(i.tagName)) {
					let e = i.textContent.split(D), t = e.length - 1;
					if (t > 0) {
						i.textContent = E ? E.emptyScript : "";
						for (let n = 0; n < t; n++) i.append(e[n], ce()), P.nextNode(), c.push({
							type: 2,
							index: ++a
						});
						i.append(e[t], ce());
					}
				}
			} else if (i.nodeType === 8) {
				if (i.data === oe) c.push({
					type: 2,
					index: a
				});
				else {
					let e = -1;
					for (; (e = i.data.indexOf(D, e + 1)) !== -1;) c.push({
						type: 7,
						index: a
					}), e += D.length - 1;
				}
			}
			a++;
		}
	}
	static createElement(e, t) {
		let n = O.createElement("template");
		return n.innerHTML = e, n;
	}
};
function F(e, t, n = e, r) {
	if (t === M) return t;
	let i = r === void 0 ? n._$Cl : n._$Co?.[r], a = le(t) ? void 0 : t._$litDirective$;
	return i?.constructor !== a && (i?._$AO?.(!1), a === void 0 ? i = void 0 : (i = new a(e), i._$AT(e, n, r)), r === void 0 ? n._$Cl = i : (n._$Co ??= [])[r] = i), i !== void 0 && (t = F(e, i._$AS(e, t.values), i, r)), t;
}
var Se = class {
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
		let { el: { content: t }, parts: n } = this._$AD, r = (e?.creationScope ?? O).importNode(t, !0);
		P.currentNode = r;
		let i = P.nextNode(), a = 0, o = 0, s = n[0];
		for (; s !== void 0;) {
			if (a === s.index) {
				let t;
				s.type === 2 ? t = new Ce(i, i.nextSibling, this, e) : s.type === 1 ? t = new s.ctor(i, s.name, s.strings, this, e) : s.type === 6 && (t = new Oe(i, this, e)), this._$AV.push(t), s = n[++o];
			}
			a !== s?.index && (i = P.nextNode(), a++);
		}
		return P.currentNode = O, r;
	}
	p(e) {
		let t = 0;
		for (let n of this._$AV) n !== void 0 && (n.strings === void 0 ? n._$AI(e[t]) : (n._$AI(e, n, t), t += n.strings.length - 2)), t++;
	}
}, Ce = class e {
	get _$AU() {
		return this._$AM?._$AU ?? this._$Cv;
	}
	constructor(e, t, n, r) {
		this.type = 2, this._$AH = N, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = n, this.options = r, this._$Cv = r?.isConnected ?? !0;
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
		e = F(this, e, t), le(e) ? e === N || e == null || e === "" ? (this._$AH !== N && this._$AR(), this._$AH = N) : e !== this._$AH && e !== M && this._(e) : e._$litType$ === void 0 ? e.nodeType === void 0 ? de(e) ? this.k(e) : this._(e) : this.T(e) : this.$(e);
	}
	O(e) {
		return this._$AA.parentNode.insertBefore(e, this._$AB);
	}
	T(e) {
		this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
	}
	_(e) {
		this._$AH !== N && le(this._$AH) ? this._$AA.nextSibling.data = e : this.T(O.createTextNode(e)), this._$AH = e;
	}
	$(e) {
		let { values: t, _$litType$: n } = e, r = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = xe.createElement(ye(n.h, n.h[0]), this.options)), n);
		if (this._$AH?._$AD === r) this._$AH.p(t);
		else {
			let e = new Se(r, this), n = e.u(this.options);
			e.p(t), this.T(n), this._$AH = e;
		}
	}
	_$AC(e) {
		let t = ve.get(e.strings);
		return t === void 0 && ve.set(e.strings, t = new xe(e)), t;
	}
	k(t) {
		ue(this._$AH) || (this._$AH = [], this._$AR());
		let n = this._$AH, r, i = 0;
		for (let a of t) i === n.length ? n.push(r = new e(this.O(ce()), this.O(ce()), this, this.options)) : r = n[i], r._$AI(a), i++;
		i < n.length && (this._$AR(r && r._$AB.nextSibling, i), n.length = i);
	}
	_$AR(e = this._$AA.nextSibling, t) {
		for (this._$AP?.(!1, !0, t); e !== this._$AB;) {
			let t = T(e).nextSibling;
			T(e).remove(), e = t;
		}
	}
	setConnected(e) {
		this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
	}
}, we = class {
	get tagName() {
		return this.element.tagName;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	constructor(e, t, n, r, i) {
		this.type = 1, this._$AH = N, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = i, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(/* @__PURE__ */ new String()), this.strings = n) : this._$AH = N;
	}
	_$AI(e, t = this, n, r) {
		let i = this.strings, a = !1;
		if (i === void 0) e = F(this, e, t, 0), a = !le(e) || e !== this._$AH && e !== M, a && (this._$AH = e);
		else {
			let r = e, o, s;
			for (e = i[0], o = 0; o < i.length - 1; o++) s = F(this, r[n + o], t, o), s === M && (s = this._$AH[o]), a ||= !le(s) || s !== this._$AH[o], s === N ? e = N : e !== N && (e += (s ?? "") + i[o + 1]), this._$AH[o] = s;
		}
		a && !r && this.j(e);
	}
	j(e) {
		e === N ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
	}
}, Te = class extends we {
	constructor() {
		super(...arguments), this.type = 3;
	}
	j(e) {
		this.element[this.name] = e === N ? void 0 : e;
	}
}, Ee = class extends we {
	constructor() {
		super(...arguments), this.type = 4;
	}
	j(e) {
		this.element.toggleAttribute(this.name, !!e && e !== N);
	}
}, De = class extends we {
	constructor(e, t, n, r, i) {
		super(e, t, n, r, i), this.type = 5;
	}
	_$AI(e, t = this) {
		if ((e = F(this, e, t, 0) ?? N) === M) return;
		let n = this._$AH, r = e === N && n !== N || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, i = e !== N && (n === N || r);
		r && this.element.removeEventListener(this.name, this, n), i && this.element.addEventListener(this.name, this, e), this._$AH = e;
	}
	handleEvent(e) {
		typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
	}
}, Oe = class {
	constructor(e, t, n) {
		this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AI(e) {
		F(this, e);
	}
};
(0, w.litHtmlPolyfillSupport)?.(xe, Ce), (w.litHtmlVersions ??= []).push("3.3.3");
var ke = (e, t, n) => {
	let r = n?.renderBefore ?? t, i = r._$litPart$;
	if (i === void 0) {
		let e = n?.renderBefore ?? null;
		r._$litPart$ = i = new Ce(t.insertBefore(ce(), e), e, void 0, n ?? {});
	}
	return i._$AI(e), i;
}, Ae = globalThis, I = class extends C {
	constructor() {
		super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
	}
	createRenderRoot() {
		let e = super.createRenderRoot();
		return this.renderOptions.renderBefore ??= e.firstChild, e;
	}
	update(e) {
		let t = this.render();
		this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = ke(t, this.renderRoot, this.renderOptions);
	}
	connectedCallback() {
		super.connectedCallback(), this._$Do?.setConnected(!0);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._$Do?.setConnected(!1);
	}
	render() {
		return M;
	}
};
I._$litElement$ = !0, I.finalized = !0, Ae.litElementHydrateSupport?.({ LitElement: I }), (0, Ae.litElementPolyfillSupport)?.({ LitElement: I }), (Ae.litElementVersions ??= []).push("4.2.2");
// node_modules/lit-html/directive.js
var je = {
	ATTRIBUTE: 1,
	CHILD: 2,
	PROPERTY: 3,
	BOOLEAN_ATTRIBUTE: 4,
	EVENT: 5,
	ELEMENT: 6
}, Me = (e) => (...t) => ({
	_$litDirective$: e,
	values: t
}), Ne = class {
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
}, Pe = class extends Ne {
	constructor(e) {
		if (super(e), this.it = N, e.type !== je.CHILD) throw Error(this.constructor.directiveName + "() can only be used in child bindings");
	}
	render(e) {
		if (e === N || e == null) return this._t = void 0, this.it = e;
		if (e === M) return e;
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
Pe.directiveName = "unsafeHTML", Pe.resultType = 1;
var L = Me(Pe);
// node_modules/tslib/tslib.es6.mjs
function R(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
// node_modules/@lit/reactive-element/decorators/custom-element.js
var z = (e) => (t, n) => {
	n === void 0 ? customElements.define(e, t) : n.addInitializer(() => {
		customElements.define(e, t);
	});
}, Fe = {
	attribute: !0,
	type: String,
	converter: b,
	reflect: !1,
	hasChanged: x
}, Ie = (e = Fe, t, n) => {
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
function B(e) {
	return (t, n) => typeof n == "object" ? Ie(e, t, n) : ((e, t, n) => {
		let r = t.hasOwnProperty(n);
		return t.constructor.createProperty(n, e), r ? Object.getOwnPropertyDescriptor(t, n) : void 0;
	})(e, t, n);
}
// node_modules/@lit/reactive-element/decorators/state.js
function Le(e) {
	return B({
		...e,
		state: !0,
		attribute: !1
	});
}
// node_modules/@lit/reactive-element/decorators/base.js
var V = (e, t, n) => (n.configurable = !0, n.enumerable = !0, Reflect.decorate && typeof t != "object" && Object.defineProperty(e, t, n), n);
// node_modules/@lit/reactive-element/decorators/query.js
function Re(e, t) {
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
			return V(n, r, { get() {
				let n = e.call(this);
				return n === void 0 && (n = a(this), (n !== null || this.hasUpdated) && t.call(this, n)), n;
			} });
		}
		return V(n, r, { get() {
			return a(this);
		} });
	};
}
// node_modules/@lit/reactive-element/decorators/query-all.js
var ze;
function Be(e) {
	return (t, n) => V(t, n, { get() {
		return (this.renderRoot ?? (ze ??= document.createDocumentFragment())).querySelectorAll(e);
	} });
}
// node_modules/@lit/reactive-element/decorators/query-assigned-elements.js
function Ve(e) {
	return (t, n) => {
		let { slot: r, selector: i } = e ?? {}, a = "slot" + (r ? `[name=${r}]` : ":not([name])");
		return V(t, n, { get() {
			let t = (this.renderRoot?.querySelector(a))?.assignedElements(e) ?? [];
			return i === void 0 ? t : t.filter((e) => e.matches(i));
		} });
	};
}
// node_modules/@lit/reactive-element/decorators/query-assigned-nodes.js
function He(e) {
	return (t, n) => {
		let { slot: r } = e ?? {}, i = "slot" + (r ? `[name=${r}]` : ":not([name])");
		return V(t, n, { get() {
			return (this.renderRoot?.querySelector(i))?.assignedNodes(e) ?? [];
		} });
	};
}
// node_modules/@material/web/internal/controller/attachable-controller.js
var Ue = Symbol("attachableController"), We = new MutationObserver((e) => {
	for (let t of e) t.target[Ue]?.hostConnected();
}), Ge = class {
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
		this.host = e, this.onControlChange = t, this.currentControl = null, e.addController(this), e[Ue] = this, We?.observe(e, { attributeFilter: ["for"] });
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
}, Ke = [
	"focusin",
	"focusout",
	"pointerdown"
], qe = class extends I {
	constructor() {
		super(...arguments), this.visible = !1, this.inward = !1, this.attachableController = new Ge(this, this.onControlChange.bind(this));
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
		if (!e[Je]) {
			switch (e.type) {
				default: return;
				case "focusin":
					this.visible = this.control?.matches(":focus-visible") ?? !1;
					break;
				case "focusout":
				case "pointerdown": this.visible = !1;
			}
			e[Je] = !0;
		}
	}
	onControlChange(e, t) {
		for (let n of Ke) e?.removeEventListener(n, this), t?.addEventListener(n, this);
	}
	update(e) {
		e.has("visible") && this.dispatchEvent(new Event("visibility-changed")), super.update(e);
	}
};
R([B({
	type: Boolean,
	reflect: !0
})], qe.prototype, "visible", void 0), R([B({
	type: Boolean,
	reflect: !0
})], qe.prototype, "inward", void 0);
var Je = Symbol("handledByFocusRing"), Ye = u`:host{animation-delay:0s,calc(var(--md-focus-ring-duration, 600ms)*.25);animation-duration:calc(var(--md-focus-ring-duration, 600ms)*.25),calc(var(--md-focus-ring-duration, 600ms)*.75);animation-timing-function:cubic-bezier(0.2, 0, 0, 1);box-sizing:border-box;color:var(--md-focus-ring-color, var(--md-sys-color-secondary, #625b71));display:none;pointer-events:none;position:absolute}:host([visible]){display:flex}:host(:not([inward])){animation-name:outward-grow,outward-shrink;border-end-end-radius:calc(var(--md-focus-ring-shape-end-end, var(--md-focus-ring-shape, var(--md-sys-shape-corner-full, 9999px))) + var(--md-focus-ring-outward-offset, 2px));border-end-start-radius:calc(var(--md-focus-ring-shape-end-start, var(--md-focus-ring-shape, var(--md-sys-shape-corner-full, 9999px))) + var(--md-focus-ring-outward-offset, 2px));border-start-end-radius:calc(var(--md-focus-ring-shape-start-end, var(--md-focus-ring-shape, var(--md-sys-shape-corner-full, 9999px))) + var(--md-focus-ring-outward-offset, 2px));border-start-start-radius:calc(var(--md-focus-ring-shape-start-start, var(--md-focus-ring-shape, var(--md-sys-shape-corner-full, 9999px))) + var(--md-focus-ring-outward-offset, 2px));inset:calc(-1*var(--md-focus-ring-outward-offset, 2px));outline:var(--md-focus-ring-width, 3px) solid currentColor}:host([inward]){animation-name:inward-grow,inward-shrink;border-end-end-radius:calc(var(--md-focus-ring-shape-end-end, var(--md-focus-ring-shape, var(--md-sys-shape-corner-full, 9999px))) - var(--md-focus-ring-inward-offset, 0px));border-end-start-radius:calc(var(--md-focus-ring-shape-end-start, var(--md-focus-ring-shape, var(--md-sys-shape-corner-full, 9999px))) - var(--md-focus-ring-inward-offset, 0px));border-start-end-radius:calc(var(--md-focus-ring-shape-start-end, var(--md-focus-ring-shape, var(--md-sys-shape-corner-full, 9999px))) - var(--md-focus-ring-inward-offset, 0px));border-start-start-radius:calc(var(--md-focus-ring-shape-start-start, var(--md-focus-ring-shape, var(--md-sys-shape-corner-full, 9999px))) - var(--md-focus-ring-inward-offset, 0px));border:var(--md-focus-ring-width, 3px) solid currentColor;inset:var(--md-focus-ring-inward-offset, 0px)}@keyframes outward-grow{from{outline-width:0}to{outline-width:var(--md-focus-ring-active-width, 8px)}}@keyframes outward-shrink{from{outline-width:var(--md-focus-ring-active-width, 8px)}}@keyframes inward-grow{from{border-width:0}to{border-width:var(--md-focus-ring-active-width, 8px)}}@keyframes inward-shrink{from{border-width:var(--md-focus-ring-active-width, 8px)}}@media(prefers-reduced-motion){:host{animation:none}}
`;
Ye.styleSheet;
// node_modules/@material/web/focus/md-focus-ring.js
var Xe = class extends qe {};
Xe.styles = [Ye], Xe = R([z("md-focus-ring")], Xe);
// node_modules/lit-html/directives/class-map.js
var Ze = Me(class extends Ne {
	constructor(e) {
		if (super(e), e.type !== je.ATTRIBUTE || e.name !== "class" || e.strings?.length > 2) throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.");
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
		return M;
	}
}), H = {
	STANDARD: "cubic-bezier(0.2, 0, 0, 1)",
	STANDARD_ACCELERATE: "cubic-bezier(.3,0,1,1)",
	STANDARD_DECELERATE: "cubic-bezier(0,0,0,1)",
	EMPHASIZED: "cubic-bezier(.3,0,0,1)",
	EMPHASIZED_ACCELERATE: "cubic-bezier(.3,0,.8,.15)",
	EMPHASIZED_DECELERATE: "cubic-bezier(.05,.7,.1,1)"
};
function Qe() {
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
var $e = 450, et = 225, tt = .2, nt = 10, rt = 75, it = .35, at = "::after", ot = "forwards", U;
(function(e) {
	e[e.INACTIVE = 0] = "INACTIVE", e[e.TOUCH_DELAY = 1] = "TOUCH_DELAY", e[e.HOLDING = 2] = "HOLDING", e[e.WAITING_FOR_CLICK = 3] = "WAITING_FOR_CLICK";
})(U ||= {});
var st = [
	"click",
	"contextmenu",
	"pointercancel",
	"pointerdown",
	"pointerenter",
	"pointerleave",
	"pointerup"
], ct = 150, lt = window.matchMedia("(forced-colors: active)"), W = class extends I {
	constructor() {
		super(...arguments), this.disabled = !1, this.hovered = !1, this.pressed = !1, this.rippleSize = "", this.rippleScale = "", this.initialSize = 0, this.state = U.INACTIVE, this.attachableController = new Ge(this, this.onControlChange.bind(this));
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
		return j`<div class="surface ${Ze({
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
		this.shouldReactToEvent(e) && (this.hovered = !1, this.state !== U.INACTIVE && this.endPressAnimation());
	}
	handlePointerup(e) {
		this.shouldReactToEvent(e) && (this.state === U.HOLDING ? this.state = U.WAITING_FOR_CLICK : this.state === U.TOUCH_DELAY && (this.state = U.WAITING_FOR_CLICK, this.startPressAnimation(this.rippleStartEvent)));
	}
	async handlePointerdown(e) {
		this.shouldReactToEvent(e) && (this.rippleStartEvent = e, this.isTouch(e) ? (this.state = U.TOUCH_DELAY, await new Promise((e) => {
			setTimeout(e, ct);
		}), this.state === U.TOUCH_DELAY && (this.state = U.HOLDING, this.startPressAnimation(e))) : (this.state = U.WAITING_FOR_CLICK, this.startPressAnimation(e)));
	}
	handleClick() {
		this.disabled || (this.state === U.WAITING_FOR_CLICK ? this.endPressAnimation() : this.state === U.INACTIVE && (this.startPressAnimation(), this.endPressAnimation()));
	}
	handlePointercancel(e) {
		this.shouldReactToEvent(e) && this.endPressAnimation();
	}
	handleContextmenu() {
		this.disabled || this.endPressAnimation();
	}
	determineRippleSize() {
		let { height: e, width: t } = this.getBoundingClientRect(), n = Math.max(e, t), r = Math.max(it * n, rt), i = this.currentCSSZoom ?? 1, a = Math.floor(n * tt / i), o = Math.sqrt(t ** 2 + e ** 2) + nt;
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
			pseudoElement: at,
			duration: $e,
			easing: H.STANDARD,
			fill: ot
		});
	}
	async endPressAnimation() {
		this.rippleStartEvent = void 0, this.state = U.INACTIVE;
		let e = this.growAnimation, t = 1e400;
		typeof e?.currentTime == "number" ? t = e.currentTime : e?.currentTime && (t = e.currentTime.to("ms").value), t >= et ? this.pressed = !1 : (await new Promise((e) => {
			setTimeout(e, et - t);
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
		if (!lt?.matches) switch (e.type) {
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
		for (let n of st) e?.removeEventListener(n, this), t?.addEventListener(n, this);
	}
};
R([B({
	type: Boolean,
	reflect: !0
})], W.prototype, "disabled", void 0), R([Le()], W.prototype, "hovered", void 0), R([Le()], W.prototype, "pressed", void 0), R([Re(".surface")], W.prototype, "mdRoot", void 0);
// node_modules/@material/web/ripple/internal/ripple-styles.cssresult.js
var ut = u`:host{display:flex;margin:auto;pointer-events:none}:host([disabled]){display:none}@media(forced-colors: active){:host{display:none}}:host,.surface{border-radius:inherit;position:absolute;inset:0;overflow:hidden}.surface{-webkit-tap-highlight-color:rgba(0,0,0,0)}.surface::before,.surface::after{content:"";opacity:0;position:absolute}.surface::before{background-color:var(--md-ripple-hover-color, var(--md-sys-color-on-surface, #1d1b20));inset:0;transition:opacity 15ms linear,background-color 15ms linear}.surface::after{background:radial-gradient(closest-side, var(--md-ripple-pressed-color, var(--md-sys-color-on-surface, #1d1b20)) max(100% - 70px, 65%), transparent 100%);transform-origin:center center;transition:opacity 375ms linear}.hovered::before{background-color:var(--md-ripple-hover-color, var(--md-sys-color-on-surface, #1d1b20));opacity:var(--md-ripple-hover-opacity, 0.08)}.pressed::after{opacity:var(--md-ripple-pressed-opacity, 0.12);transition-duration:105ms}
`;
ut.styleSheet;
// node_modules/@material/web/ripple/ripple.js
var dt = class extends W {};
dt.styles = [ut], dt = R([z("md-ripple")], dt);
// node_modules/lit-html/static.js
var ft = Symbol.for(""), pt = (e) => {
	if (e?.r === ft) return e?._$litStatic$;
}, G = (e, ...t) => ({
	_$litStatic$: t.reduce((t, n, r) => t + ((e) => {
		if (e._$litStatic$ !== void 0) return e._$litStatic$;
		throw Error(`Value passed to 'literal' function must be a 'literal' result: ${e}. Use 'unsafeStatic' to pass non-literal values, but\n            take care to ensure page security.`);
	})(n) + e[r + 1], e[0]),
	r: ft
}), mt = /* @__PURE__ */ new Map(), ht = ((e) => (t, ...n) => {
	let r = n.length, i, a, o = [], s = [], c, l = 0, u = !1;
	for (; l < r;) {
		for (c = t[l]; l < r && (a = n[l], (i = pt(a)) !== void 0);) c += i + t[++l], u = !0;
		l !== r && s.push(a), o.push(c), l++;
	}
	if (l === r && o.push(t[r]), u) {
		let e = o.join("$$lit$$");
		(t = mt.get(e)) === void 0 && (o.raw = o, mt.set(e, t = o)), n = s;
	}
	return e(t, ...n);
})(j), gt = /* @__PURE__ */ "role.ariaAtomic.ariaAutoComplete.ariaBusy.ariaChecked.ariaColCount.ariaColIndex.ariaColSpan.ariaCurrent.ariaDisabled.ariaExpanded.ariaHasPopup.ariaHidden.ariaInvalid.ariaKeyShortcuts.ariaLabel.ariaLevel.ariaLive.ariaModal.ariaMultiLine.ariaMultiSelectable.ariaOrientation.ariaPlaceholder.ariaPosInSet.ariaPressed.ariaReadOnly.ariaRequired.ariaRoleDescription.ariaRowCount.ariaRowIndex.ariaRowSpan.ariaSelected.ariaSetSize.ariaSort.ariaValueMax.ariaValueMin.ariaValueNow.ariaValueText".split("."), _t = gt.map(yt);
function vt(e) {
	return _t.includes(e);
}
function yt(e) {
	return e.replace("aria", "aria-").replace(/Elements?/g, "").toLowerCase();
}
// node_modules/@material/web/internal/aria/delegate.js
var bt = Symbol("privateIgnoreAttributeChangesFor");
function xt(e) {
	var t;
	class n extends e {
		constructor() {
			super(...arguments), this[t] = /* @__PURE__ */ new Set();
		}
		attributeChangedCallback(e, t, n) {
			if (!vt(e)) {
				super.attributeChangedCallback(e, t, n);
				return;
			}
			if (this[bt].has(e)) return;
			this[bt].add(e), this.removeAttribute(e), this[bt].delete(e);
			let r = wt(e);
			n === null ? delete this.dataset[r] : this.dataset[r] = n, this.requestUpdate(wt(e), t);
		}
		getAttribute(e) {
			return vt(e) ? super.getAttribute(Ct(e)) : super.getAttribute(e);
		}
		removeAttribute(e) {
			super.removeAttribute(e), vt(e) && (super.removeAttribute(Ct(e)), this.requestUpdate());
		}
	}
	return t = bt, St(n), n;
}
function St(e) {
	for (let t of gt) {
		let n = yt(t), r = Ct(n), i = wt(n);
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
function Ct(e) {
	return `data-${e}`;
}
function wt(e) {
	return e.replace(/-\w/, (e) => e[1].toUpperCase());
}
// node_modules/@material/web/internal/controller/is-rtl.js
function Tt(e, t = !0) {
	return t && getComputedStyle(e).getPropertyValue("direction").trim() === "rtl";
}
// node_modules/@material/web/internal/events/dispatch-hooks.js
var Et = Symbol("dispatchHooks");
function Dt(e, t) {
	let n = e[Et];
	if (!n) throw Error(`'${e.type}' event needs setupDispatchHooks().`);
	n.addEventListener("after", t, { once: !0 });
}
var Ot = /* @__PURE__ */ new WeakMap();
function kt(e, ...t) {
	let n = Ot.get(e);
	n || (n = /* @__PURE__ */ new Set(), Ot.set(e, n));
	for (let r of t) n.has(r) || (e.addEventListener(r, (e) => {
		let t = new EventTarget();
		e[Et] = t;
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
var K = Symbol("internals"), At = Symbol("privateInternals");
function jt(e) {
	class t extends e {
		get [K]() {
			return this[At] || (this[At] = this.attachInternals()), this[At];
		}
	}
	return t;
}
// node_modules/@material/web/labs/behaviors/form-associated.js
var Mt = Symbol("getFormValue"), Nt = Symbol("getFormState");
function Pt(e) {
	class t extends e {
		get form() {
			return this[K].form;
		}
		get labels() {
			return this[K].labels;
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
			super.requestUpdate(e, t, n), this[K].setFormValue(this[Mt](), this[Nt]());
		}
		[Mt]() {
			return this.getAttribute("value");
		}
		[Nt]() {
			return this[Mt]();
		}
		formDisabledCallback(e) {
			this.disabled = e;
		}
	}
	return t.formAssociated = !0, R([B({ noAccessor: !0 })], t.prototype, "name", null), R([B({
		type: Boolean,
		noAccessor: !0
	})], t.prototype, "disabled", null), t;
}
// node_modules/@material/web/labs/behaviors/form-submitter.js
function Ft(e) {
	class t extends e {
		get name() {
			return this.getAttribute("name") ?? "";
		}
		set name(e) {
			this.setAttribute("name", e);
		}
		constructor(...e) {
			super(...e), this.type = "submit", this.value = "", kt(this, "click"), this.addEventListener("click", async (e) => {
				let t = this.type === "reset", n = this.type === "submit", r = this[K], { form: i } = r;
				i && (n || t) && Dt(e, () => {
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
	return R([B()], t.prototype, "type", void 0), R([B({ reflect: !0 })], t.prototype, "value", void 0), t;
}
// node_modules/@material/web/iconbutton/internal/icon-button.js
var It = xt(Ft(Pt(jt(I)))), q = class extends It {
	constructor() {
		super(), this.softDisabled = !1, this.flipIconInRtl = !1, this.href = "", this.download = "", this.target = "", this.ariaLabelSelected = "", this.toggle = !1, this.selected = !1, this.flipIcon = Tt(this, this.flipIconInRtl), kt(this, "click"), this.addEventListener("click", (e) => {
			if (this.softDisabled || this.disabled && this.href) {
				e.stopImmediatePropagation(), e.preventDefault();
				return;
			}
			let t = this.selected;
			Dt(e, () => {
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
		let e = this.href ? G`div` : G`button`, { ariaLabel: t, ariaHasPopup: n, ariaExpanded: r } = this, i = t && this.ariaLabelSelected, a = this.toggle ? this.selected : N, o = N;
		return this.href || (o = i && this.selected ? this.ariaLabelSelected : t), ht`<${e}
        class="icon-button ${Ze(this.getRenderClasses())}"
        id="button"
        aria-label="${o || N}"
        aria-haspopup="${!this.href && n || N}"
        aria-expanded="${!this.href && r || N}"
        aria-pressed="${a}"
        aria-disabled=${!this.href && this.softDisabled || N}
        ?disabled="${!this.href && this.disabled}">
        ${this.renderFocusRing()}
        ${this.renderRipple()}
        ${this.selected ? N : this.renderIcon()}
        ${this.selected ? this.renderSelectedIcon() : N}
        ${this.href ? this.renderLink() : this.renderTouchTarget()}
  </${e}>`;
	}
	renderLink() {
		let { ariaLabel: e } = this;
		return j`
      <a
        class="link"
        id="link"
        href="${this.href}"
        download="${this.download || N}"
        target="${this.target || N}"
        aria-label="${e || N}">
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
		return j`<span class="icon"><slot></slot></span>`;
	}
	renderSelectedIcon() {
		return j`<span class="icon icon--selected"
      ><slot name="selected"><slot></slot></slot
    ></span>`;
	}
	renderTouchTarget() {
		return j`<span class="touch"></span>`;
	}
	renderFocusRing() {
		return j`<md-focus-ring
      part="focus-ring"
      for=${this.href ? "link" : "button"}></md-focus-ring>`;
	}
	renderRipple() {
		let e = !this.href && (this.disabled || this.softDisabled);
		return j`<md-ripple
      for=${this.href ? "link" : N}
      ?disabled="${e}"></md-ripple>`;
	}
	connectedCallback() {
		this.flipIcon = Tt(this, this.flipIconInRtl), super.connectedCallback();
	}
};
q.shadowRootOptions = {
	mode: "open",
	delegatesFocus: !0
}, R([B({
	type: Boolean,
	attribute: "soft-disabled",
	reflect: !0
})], q.prototype, "softDisabled", void 0), R([B({
	type: Boolean,
	attribute: "flip-icon-in-rtl"
})], q.prototype, "flipIconInRtl", void 0), R([B()], q.prototype, "href", void 0), R([B()], q.prototype, "download", void 0), R([B()], q.prototype, "target", void 0), R([B({ attribute: "aria-label-selected" })], q.prototype, "ariaLabelSelected", void 0), R([B({ type: Boolean })], q.prototype, "toggle", void 0), R([B({
	type: Boolean,
	reflect: !0
})], q.prototype, "selected", void 0), R([Le()], q.prototype, "flipIcon", void 0);
// node_modules/@material/web/iconbutton/internal/shared-styles.cssresult.js
var Lt = u`:host{display:inline-flex;outline:none;-webkit-tap-highlight-color:rgba(0,0,0,0);height:var(--_container-height);width:var(--_container-width);justify-content:center}:host([touch-target=wrapper]){margin:max(0px,(48px - var(--_container-height))/2) max(0px,(48px - var(--_container-width))/2)}md-focus-ring{--md-focus-ring-shape-start-start: var(--_container-shape-start-start);--md-focus-ring-shape-start-end: var(--_container-shape-start-end);--md-focus-ring-shape-end-end: var(--_container-shape-end-end);--md-focus-ring-shape-end-start: var(--_container-shape-end-start)}:host(:is([disabled],[soft-disabled])){pointer-events:none}.icon-button{place-items:center;background:none;border:none;box-sizing:border-box;cursor:pointer;display:flex;place-content:center;outline:none;padding:0;position:relative;text-decoration:none;user-select:none;z-index:0;flex:1;border-start-start-radius:var(--_container-shape-start-start);border-start-end-radius:var(--_container-shape-start-end);border-end-start-radius:var(--_container-shape-end-start);border-end-end-radius:var(--_container-shape-end-end)}.icon ::slotted(*){font-size:var(--_icon-size);height:var(--_icon-size);width:var(--_icon-size);font-weight:inherit}md-ripple{z-index:-1;border-start-start-radius:var(--_container-shape-start-start);border-start-end-radius:var(--_container-shape-start-end);border-end-start-radius:var(--_container-shape-end-start);border-end-end-radius:var(--_container-shape-end-end)}.flip-icon .icon{transform:scaleX(-1)}.icon{display:inline-flex}.link{display:grid;height:100%;outline:none;place-items:center;position:absolute;width:100%}.touch{position:absolute;height:max(48px,100%);width:max(48px,100%)}:host([touch-target=none]) .touch{display:none}@media(forced-colors: active){:host(:is([disabled],[soft-disabled])){--_disabled-icon-color: GrayText;--_disabled-icon-opacity: 1}}
`;
Lt.styleSheet;
// node_modules/@material/web/iconbutton/internal/standard-styles.cssresult.js
var Rt = u`:host{--_disabled-icon-color: var(--md-icon-button-disabled-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-icon-opacity: var(--md-icon-button-disabled-icon-opacity, 0.38);--_icon-size: var(--md-icon-button-icon-size, 24px);--_selected-focus-icon-color: var(--md-icon-button-selected-focus-icon-color, var(--md-sys-color-primary, #6750a4));--_selected-hover-icon-color: var(--md-icon-button-selected-hover-icon-color, var(--md-sys-color-primary, #6750a4));--_selected-hover-state-layer-color: var(--md-icon-button-selected-hover-state-layer-color, var(--md-sys-color-primary, #6750a4));--_selected-hover-state-layer-opacity: var(--md-icon-button-selected-hover-state-layer-opacity, 0.08);--_selected-icon-color: var(--md-icon-button-selected-icon-color, var(--md-sys-color-primary, #6750a4));--_selected-pressed-icon-color: var(--md-icon-button-selected-pressed-icon-color, var(--md-sys-color-primary, #6750a4));--_selected-pressed-state-layer-color: var(--md-icon-button-selected-pressed-state-layer-color, var(--md-sys-color-primary, #6750a4));--_selected-pressed-state-layer-opacity: var(--md-icon-button-selected-pressed-state-layer-opacity, 0.12);--_state-layer-height: var(--md-icon-button-state-layer-height, 40px);--_state-layer-shape: var(--md-icon-button-state-layer-shape, var(--md-sys-shape-corner-full, 9999px));--_state-layer-width: var(--md-icon-button-state-layer-width, 40px);--_focus-icon-color: var(--md-icon-button-focus-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_hover-icon-color: var(--md-icon-button-hover-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_hover-state-layer-color: var(--md-icon-button-hover-state-layer-color, var(--md-sys-color-on-surface-variant, #49454f));--_hover-state-layer-opacity: var(--md-icon-button-hover-state-layer-opacity, 0.08);--_icon-color: var(--md-icon-button-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_pressed-icon-color: var(--md-icon-button-pressed-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_pressed-state-layer-color: var(--md-icon-button-pressed-state-layer-color, var(--md-sys-color-on-surface-variant, #49454f));--_pressed-state-layer-opacity: var(--md-icon-button-pressed-state-layer-opacity, 0.12);--_container-shape-start-start: 0;--_container-shape-start-end: 0;--_container-shape-end-end: 0;--_container-shape-end-start: 0;--_container-height: 0;--_container-width: 0;height:var(--_state-layer-height);width:var(--_state-layer-width)}:host([touch-target=wrapper]){margin:max(0px,(48px - var(--_state-layer-height))/2) max(0px,(48px - var(--_state-layer-width))/2)}md-focus-ring{--md-focus-ring-shape-start-start: var(--_state-layer-shape);--md-focus-ring-shape-start-end: var(--_state-layer-shape);--md-focus-ring-shape-end-end: var(--_state-layer-shape);--md-focus-ring-shape-end-start: var(--_state-layer-shape)}.standard{background-color:rgba(0,0,0,0);color:var(--_icon-color);--md-ripple-hover-color: var(--_hover-state-layer-color);--md-ripple-hover-opacity: var(--_hover-state-layer-opacity);--md-ripple-pressed-color: var(--_pressed-state-layer-color);--md-ripple-pressed-opacity: var(--_pressed-state-layer-opacity)}.standard:hover{color:var(--_hover-icon-color)}.standard:focus{color:var(--_focus-icon-color)}.standard:active{color:var(--_pressed-icon-color)}.standard:is(:disabled,[aria-disabled=true]){color:var(--_disabled-icon-color)}md-ripple{border-radius:var(--_state-layer-shape)}.standard:is(:disabled,[aria-disabled=true]){opacity:var(--_disabled-icon-opacity)}.selected:not(:disabled,[aria-disabled=true]){color:var(--_selected-icon-color)}.selected:not(:disabled,[aria-disabled=true]):hover{color:var(--_selected-hover-icon-color)}.selected:not(:disabled,[aria-disabled=true]):focus{color:var(--_selected-focus-icon-color)}.selected:not(:disabled,[aria-disabled=true]):active{color:var(--_selected-pressed-icon-color)}.selected{--md-ripple-hover-color: var(--_selected-hover-state-layer-color);--md-ripple-hover-opacity: var(--_selected-hover-state-layer-opacity);--md-ripple-pressed-color: var(--_selected-pressed-state-layer-color);--md-ripple-pressed-opacity: var(--_selected-pressed-state-layer-opacity)}
`;
Rt.styleSheet;
// node_modules/@material/web/iconbutton/icon-button.js
var zt = class extends q {
	getRenderClasses() {
		return {
			...super.getRenderClasses(),
			standard: !0
		};
	}
};
zt.styles = [Lt, Rt], zt = R([z("md-icon-button")], zt);
// node_modules/@material/web/elevation/internal/elevation.js
var Bt = class extends I {
	connectedCallback() {
		super.connectedCallback(), this.setAttribute("aria-hidden", "true");
	}
	render() {
		return j`<span class="shadow"></span>`;
	}
}, Vt = u`:host,.shadow,.shadow::before,.shadow::after{border-radius:inherit;inset:0;position:absolute;transition-duration:inherit;transition-property:inherit;transition-timing-function:inherit}:host{display:flex;pointer-events:none;transition-property:box-shadow,opacity}.shadow::before,.shadow::after{content:"";transition-property:box-shadow,opacity;--_level: var(--md-elevation-level, 0);--_shadow-color: var(--md-elevation-shadow-color, var(--md-sys-color-shadow, #000))}.shadow::before{box-shadow:0px calc(1px*(clamp(0,var(--_level),1) + clamp(0,var(--_level) - 3,1) + 2*clamp(0,var(--_level) - 4,1))) calc(1px*(2*clamp(0,var(--_level),1) + clamp(0,var(--_level) - 2,1) + clamp(0,var(--_level) - 4,1))) 0px var(--_shadow-color);opacity:.3}.shadow::after{box-shadow:0px calc(1px*(clamp(0,var(--_level),1) + clamp(0,var(--_level) - 1,1) + 2*clamp(0,var(--_level) - 2,3))) calc(1px*(3*clamp(0,var(--_level),2) + 2*clamp(0,var(--_level) - 2,3))) calc(1px*(clamp(0,var(--_level),4) + 2*clamp(0,var(--_level) - 4,1))) var(--_shadow-color);opacity:.15}
`;
Vt.styleSheet;
// node_modules/@material/web/elevation/elevation.js
var Ht = class extends Bt {};
Ht.styles = [Vt], Ht = R([z("md-elevation")], Ht);
// node_modules/lit-html/directives/style-map.js
var Ut = "important", Wt = " !" + Ut, Gt = Me(class extends Ne {
	constructor(e) {
		if (super(e), e.type !== je.ATTRIBUTE || e.name !== "style" || e.strings?.length > 2) throw Error("The `styleMap` directive must be used in the `style` attribute and must be the only part in the attribute.");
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
				let t = typeof r == "string" && r.endsWith(Wt);
				e.includes("-") || t ? n.setProperty(e, t ? r.slice(0, -11) : r, t ? Ut : "") : n[e] = r;
			}
		}
		return M;
	}
});
// node_modules/@material/web/list/internal/list-navigation-helpers.js
function Kt(e, t = J) {
	let n = Yt(e, t);
	return n && (n.tabIndex = 0, n.focus()), n;
}
function qt(e, t = J) {
	let n = Xt(e, t);
	return n && (n.tabIndex = 0, n.focus()), n;
}
function Jt(e, t = J) {
	for (let n = 0; n < e.length; n++) {
		let r = e[n];
		if (r.tabIndex === 0 && t(r)) return {
			item: r,
			index: n
		};
	}
	return null;
}
function Yt(e, t = J) {
	for (let n of e) if (t(n)) return n;
	return null;
}
function Xt(e, t = J) {
	for (let n = e.length - 1; n >= 0; n--) {
		let r = e[n];
		if (t(r)) return r;
	}
	return null;
}
function Zt(e, t, n = J, r = !0) {
	for (let i = 1; i < e.length; i++) {
		let a = (i + t) % e.length;
		if (a < t && !r) return null;
		let o = e[a];
		if (n(o)) return o;
	}
	return e[t] ? e[t] : null;
}
function Qt(e, t, n = J, r = !0) {
	for (let i = 1; i < e.length; i++) {
		let a = (t - i + e.length) % e.length;
		if (a > t && !r) return null;
		let o = e[a];
		if (n(o)) return o;
	}
	return e[t] ? e[t] : null;
}
function $t(e, t, n = J, r = !0) {
	if (t) {
		let i = Zt(e, t.index, n, r);
		return i && (i.tabIndex = 0, i.focus()), i;
	}
	return Kt(e, n);
}
function en(e, t, n = J, r = !0) {
	if (t) {
		let i = Qt(e, t.index, n, r);
		return i && (i.tabIndex = 0, i.focus()), i;
	}
	return qt(e, n);
}
function J(e) {
	return !e.disabled;
}
// node_modules/@material/web/list/internal/list-controller.js
var Y = {
	ArrowDown: "ArrowDown",
	ArrowLeft: "ArrowLeft",
	ArrowUp: "ArrowUp",
	ArrowRight: "ArrowRight",
	Home: "Home",
	End: "End"
}, tn = class {
	constructor(e) {
		this.handleKeydown = (e) => {
			let t = e.key;
			if (e.defaultPrevented || !this.isNavigableKey(t)) return;
			let n = this.items;
			if (!n.length) return;
			let r = Jt(n, this.isActivatable);
			e.preventDefault();
			let i = this.isRtl(), a = i ? Y.ArrowRight : Y.ArrowLeft, o = i ? Y.ArrowLeft : Y.ArrowRight, s = null;
			switch (t) {
				case Y.ArrowDown:
				case o:
					s = $t(n, r, this.isActivatable, this.wrapNavigation());
					break;
				case Y.ArrowUp:
				case a:
					s = en(n, r, this.isActivatable, this.wrapNavigation());
					break;
				case Y.Home:
					s = Kt(n, this.isActivatable);
					break;
				case Y.End: s = qt(n, this.isActivatable);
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
			let n = Yt(e, this.isActivatable);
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
		let e = this.items, t = Jt(e, this.isActivatable);
		return t && (t.item.tabIndex = -1), $t(e, t, this.isActivatable, this.wrapNavigation());
	}
	activatePreviousItem() {
		let e = this.items, t = Jt(e, this.isActivatable);
		return t && (t.item.tabIndex = -1), en(e, t, this.isActivatable, this.wrapNavigation());
	}
};
// node_modules/@material/web/menu/internal/controllers/shared.js
function nn(e, t) {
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
var rn = nn, an = {
	SPACE: "Space",
	ENTER: "Enter"
}, on = {
	CLICK_SELECTION: "click-selection",
	KEYDOWN: "keydown"
}, sn = {
	ESCAPE: "Escape",
	SPACE: an.SPACE,
	ENTER: an.ENTER
};
function cn(e) {
	return Object.values(sn).some((t) => t === e);
}
function ln(e, t) {
	let n = new Event("md-contains", {
		bubbles: !0,
		composed: !0
	}), r = [], i = (e) => {
		r = e.composedPath();
	};
	return t.addEventListener("md-contains", i), e.dispatchEvent(n), t.removeEventListener("md-contains", i), r.length > 0;
}
var X = {
	NONE: "none",
	LIST_ROOT: "list-root",
	FIRST_ITEM: "first-item",
	LAST_ITEM: "last-item"
}, un = {
	END_START: "end-start",
	END_END: "end-end",
	START_START: "start-start",
	START_END: "start-end"
}, dn = class {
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
		let _ = e.getSurfacePositionClientRect ? e.getSurfacePositionClientRect() : e.getBoundingClientRect(), v = t.getSurfacePositionClientRect ? t.getSurfacePositionClientRect() : t.getBoundingClientRect(), [te, ne] = d.split("-"), [re, y] = u.split("-"), b = getComputedStyle(e).direction === "ltr", { blockInset: x, blockOutOfBoundsCorrection: S, surfaceBlockProperty: C } = this.calculateBlock({
			surfaceRect: _,
			anchorRect: v,
			anchorBlock: re,
			surfaceBlock: te,
			yOffset: o,
			positioning: i,
			windowInnerHeight: p,
			blockScrollbarHeight: g
		});
		if (S && !s) {
			let e = te === "start" ? "end" : "start", t = re === "start" ? "end" : "start", n = this.calculateBlock({
				surfaceRect: _,
				anchorRect: v,
				anchorBlock: t,
				surfaceBlock: e,
				yOffset: o,
				positioning: i,
				windowInnerHeight: p,
				blockScrollbarHeight: g
			});
			S > n.blockOutOfBoundsCorrection && (x = n.blockInset, S = n.blockOutOfBoundsCorrection, C = n.surfaceBlockProperty);
		}
		let { inlineInset: w, inlineOutOfBoundsCorrection: T, surfaceInlineProperty: E } = this.calculateInline({
			surfaceRect: _,
			anchorRect: v,
			anchorInline: y,
			surfaceInline: ne,
			xOffset: a,
			positioning: i,
			isLTR: b,
			windowInnerWidth: f,
			inlineScrollbarWidth: ee
		});
		if (T && !c) {
			let e = ne === "start" ? "end" : "start", t = y === "start" ? "end" : "start", n = this.calculateInline({
				surfaceRect: _,
				anchorRect: v,
				anchorInline: t,
				surfaceInline: e,
				xOffset: a,
				positioning: i,
				isLTR: b,
				windowInnerWidth: f,
				inlineScrollbarWidth: ee
			});
			Math.abs(T) > Math.abs(n.inlineOutOfBoundsCorrection) && (w = n.inlineInset, T = n.inlineOutOfBoundsCorrection, E = n.surfaceInlineProperty);
		}
		l === "move" && (x -= S, w -= T), this.surfaceStylesInternal = {
			display: "block",
			opacity: "1",
			[C]: `${x}px`,
			[E]: `${w}px`
		}, l === "resize" && (S && (this.surfaceStylesInternal.height = `${_.height - S}px`), T && (this.surfaceStylesInternal.width = `${_.width - T}px`)), this.host.requestUpdate();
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
		let { isLTR: t, surfaceInline: n, anchorInline: r, anchorRect: i, surfaceRect: a, xOffset: o, positioning: s, windowInnerWidth: c, inlineScrollbarWidth: l } = e, u = +(s === "fixed" || s === "document"), d = +(s === "document"), f = +!!t, p = +!t, m = +(n === "start"), h = +(n === "end"), g = (r === n ? 0 : 1) * i.width + o, ee = m * i.left + h * (c - i.right - l), _ = m * (c - i.right - l) + h * i.left, v = f * ee + p * _, te = m * window.scrollX - h * window.scrollX, ne = h * window.scrollX - m * window.scrollX, re = f * te + p * ne, y = Math.abs(Math.min(0, c - v - g - a.width)), b = u * v + g + d * re, x = n === "start" ? "inset-inline-start" : "inset-inline-end";
		return (s === "document" || s === "fixed") && (x = n === "start" && t || n === "end" && !t ? "left" : "right"), {
			inlineInset: b,
			inlineOutOfBoundsCorrection: y,
			surfaceInlineProperty: x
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
}, Z = {
	INDEX: 0,
	ITEM: 1,
	TEXT: 2
}, fn = class {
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
		]), this.lastActiveRecord = this.typeaheadRecords.find((e) => e[Z.ITEM].tabIndex === 0) ?? null, this.lastActiveRecord && (this.lastActiveRecord[Z.ITEM].tabIndex = -1), this.typeahead(e)));
	}
	typeahead(e) {
		if (e.defaultPrevented) return;
		if (clearTimeout(this.cancelTypeaheadTimeout), e.code === "Enter" || e.code.startsWith("Arrow") || e.code === "Escape") {
			this.endTypeahead(), this.lastActiveRecord && (this.lastActiveRecord[Z.ITEM].tabIndex = -1);
			return;
		}
		e.code === "Space" && e.preventDefault(), this.cancelTypeaheadTimeout = setTimeout(this.endTypeahead, this.getProperties().typeaheadBufferTime), this.typaheadBuffer += e.key.toLowerCase();
		let t = this.lastActiveRecord ? this.lastActiveRecord[Z.INDEX] : -1, n = this.typeaheadRecords.length, r = (e) => (e[Z.INDEX] + n - t) % n, i = this.typeaheadRecords.filter((e) => !e[Z.ITEM].disabled && e[Z.TEXT].startsWith(this.typaheadBuffer)).sort((e, t) => r(e) - r(t));
		if (i.length === 0) {
			clearTimeout(this.cancelTypeaheadTimeout), this.lastActiveRecord && (this.lastActiveRecord[Z.ITEM].tabIndex = -1), this.endTypeahead();
			return;
		}
		let a = this.typaheadBuffer.length === 1, o;
		o = this.lastActiveRecord === i[0] && a ? i[1] ?? i[0] : i[0], this.lastActiveRecord && (this.lastActiveRecord[Z.ITEM].tabIndex = -1), this.lastActiveRecord = o, o[Z.ITEM].tabIndex = 0, o[Z.ITEM].focus();
	}
}, pn = /* @__PURE__ */ new Set([
	Y.ArrowDown,
	Y.ArrowUp,
	Y.Home,
	Y.End
]), mn = /* @__PURE__ */ new Set([
	Y.ArrowLeft,
	Y.ArrowRight,
	...pn
]);
function hn(e = document) {
	let t = e.activeElement;
	for (; t && t?.shadowRoot?.activeElement;) t = t.shadowRoot.activeElement;
	return t;
}
var Q = class extends I {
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
		super(), this.anchor = "", this.positioning = "absolute", this.quick = !1, this.hasOverflow = !1, this.open = !1, this.xOffset = 0, this.yOffset = 0, this.noHorizontalFlip = !1, this.noVerticalFlip = !1, this.typeaheadDelay = 200, this.anchorCorner = un.END_START, this.menuCorner = un.START_START, this.stayOpenOnOutsideClick = !1, this.stayOpenOnFocusout = !1, this.skipRestoreFocus = !1, this.defaultFocus = X.FIRST_ITEM, this.noNavigationWrap = !1, this.typeaheadActive = !0, this.isSubmenu = !1, this.pointerPath = [], this.isRepositioning = !1, this.openCloseAnimationSignal = Qe(), this.listController = new tn({
			isItem: (e) => e.hasAttribute("md-menu-item"),
			getPossibleItems: () => this.slotItems,
			isRtl: () => getComputedStyle(this).direction === "rtl",
			deactivateItem: (e) => {
				e.selected = !1, e.tabIndex = -1;
			},
			activateItem: (e) => {
				e.selected = !0, e.tabIndex = 0;
			},
			isNavigableKey: (e) => this.isSubmenu ? e === (getComputedStyle(this).direction === "rtl" ? Y.ArrowLeft : Y.ArrowRight) || pn.has(e) : mn.has(e),
			wrapNavigation: () => !this.noNavigationWrap
		}), this.lastFocusedElement = null, this.typeaheadController = new fn(() => ({
			getItems: () => this.items,
			typeaheadBufferTime: this.typeaheadDelay,
			active: this.typeaheadActive
		})), this.currentAnchorElement = null, this.internals = this.attachInternals(), this.menuPositionController = new dn(this, () => ({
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
				if (ln(e.relatedTarget, this) || this.pointerPath.length !== 0 && ln(e.relatedTarget, t)) return;
			} else if (this.pointerPath.includes(this)) return;
			let n = this.skipRestoreFocus;
			this.skipRestoreFocus = !0, this.close(), await this.updateComplete, this.skipRestoreFocus = n;
		}, this.onOpened = async () => {
			this.lastFocusedElement = hn();
			let e = this.items, t = Jt(e);
			t && this.defaultFocus !== X.NONE && (t.item.tabIndex = -1);
			let n = !this.quick;
			switch (this.quick ? this.dispatchEvent(new Event("opening")) : n = !!await this.animateOpen(), this.defaultFocus) {
				case X.FIRST_ITEM:
					let t = Yt(e);
					t && (t.tabIndex = 0, t.focus(), await t.updateComplete);
					break;
				case X.LAST_ITEM:
					let n = Xt(e);
					n && (n.tabIndex = 0, n.focus(), await n.updateComplete);
					break;
				case X.LIST_ROOT:
					this.focus();
					break;
				default:
				case X.NONE:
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
		return j`
      <div
        class="menu ${Ze(this.getSurfaceClasses())}"
        style=${Gt(this.menuPositionController.surfaceStyles)}
        popover=${this.positioning === "popover" ? "manual" : N}>
        ${this.renderElevation()}
        <div class="items">
          <div class="item-padding"> ${this.renderMenuItems()} </div>
        </div>
      </div>
    `;
	}
	renderMenuItems() {
		return j`<slot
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
		return j`<md-elevation part="elevation"></md-elevation>`;
	}
	getSurfaceClasses() {
		return {
			open: this.open,
			fixed: this.positioning === "fixed",
			"has-overflow": this.hasOverflow
		};
	}
	captureKeydown(e) {
		e.target === this && !e.defaultPrevented && cn(e.code) && (e.preventDefault(), this.close()), this.typeaheadController.onKeydown(e);
	}
	async animateOpen() {
		let e = this.surfaceEl, t = this.slotEl;
		if (!e || !t) return !0;
		let n = this.openDirection;
		this.dispatchEvent(new Event("opening")), e.classList.toggle("animating", !0);
		let r = this.openCloseAnimationSignal.start(), i = e.offsetHeight, a = n === "UP", o = this.items, s = 250 / o.length, c = e.animate([{ height: "0px" }, { height: `${i}px` }], {
			duration: 500,
			easing: H.EMPHASIZED
		}), l = t.animate([{ transform: a ? `translateY(-${i}px)` : "" }, { transform: "" }], {
			duration: 500,
			easing: H.EMPHASIZED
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
			easing: H.EMPHASIZED_ACCELERATE
		}), u = r.animate([{ transform: "" }, { transform: i ? `translateY(-${o * .65}px)` : "" }], {
			duration: 150,
			easing: H.EMPHASIZED_ACCELERATE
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
R([Re(".menu")], Q.prototype, "surfaceEl", void 0), R([Re("slot")], Q.prototype, "slotEl", void 0), R([B()], Q.prototype, "anchor", void 0), R([B()], Q.prototype, "positioning", void 0), R([B({ type: Boolean })], Q.prototype, "quick", void 0), R([B({
	type: Boolean,
	attribute: "has-overflow"
})], Q.prototype, "hasOverflow", void 0), R([B({
	type: Boolean,
	reflect: !0
})], Q.prototype, "open", void 0), R([B({
	type: Number,
	attribute: "x-offset"
})], Q.prototype, "xOffset", void 0), R([B({
	type: Number,
	attribute: "y-offset"
})], Q.prototype, "yOffset", void 0), R([B({
	type: Boolean,
	attribute: "no-horizontal-flip"
})], Q.prototype, "noHorizontalFlip", void 0), R([B({
	type: Boolean,
	attribute: "no-vertical-flip"
})], Q.prototype, "noVerticalFlip", void 0), R([B({
	type: Number,
	attribute: "typeahead-delay"
})], Q.prototype, "typeaheadDelay", void 0), R([B({ attribute: "anchor-corner" })], Q.prototype, "anchorCorner", void 0), R([B({ attribute: "menu-corner" })], Q.prototype, "menuCorner", void 0), R([B({
	type: Boolean,
	attribute: "stay-open-on-outside-click"
})], Q.prototype, "stayOpenOnOutsideClick", void 0), R([B({
	type: Boolean,
	attribute: "stay-open-on-focusout"
})], Q.prototype, "stayOpenOnFocusout", void 0), R([B({
	type: Boolean,
	attribute: "skip-restore-focus"
})], Q.prototype, "skipRestoreFocus", void 0), R([B({ attribute: "default-focus" })], Q.prototype, "defaultFocus", void 0), R([B({
	type: Boolean,
	attribute: "no-navigation-wrap"
})], Q.prototype, "noNavigationWrap", void 0), R([Ve({ flatten: !0 })], Q.prototype, "slotItems", void 0), R([Le()], Q.prototype, "typeaheadActive", void 0);
// node_modules/@material/web/menu/internal/menu-styles.cssresult.js
var gn = u`:host{--md-elevation-level: var(--md-menu-container-elevation, 2);--md-elevation-shadow-color: var(--md-menu-container-shadow-color, var(--md-sys-color-shadow, #000));min-width:112px;color:unset;display:contents}md-focus-ring{--md-focus-ring-shape: var(--md-menu-container-shape, var(--md-sys-shape-corner-extra-small, 4px))}.menu{border-radius:var(--md-menu-container-shape, var(--md-sys-shape-corner-extra-small, 4px));display:none;inset:auto;border:none;padding:0px;overflow:visible;background-color:rgba(0,0,0,0);color:inherit;opacity:0;z-index:20;position:absolute;user-select:none;max-height:inherit;height:inherit;min-width:inherit;max-width:inherit;scrollbar-width:inherit}.menu::backdrop{display:none}.fixed{position:fixed}.items{display:block;list-style-type:none;margin:0;outline:none;box-sizing:border-box;background-color:var(--md-menu-container-color, var(--md-sys-color-surface-container, #f3edf7));height:inherit;max-height:inherit;overflow:auto;min-width:inherit;max-width:inherit;border-radius:inherit;scrollbar-width:inherit}.item-padding{padding-block:var(--md-menu-top-space, 8px) var(--md-menu-bottom-space, 8px)}.has-overflow:not([popover]) .items{overflow:visible}.has-overflow.animating .items,.animating .items{overflow:hidden}.has-overflow.animating .items{pointer-events:none}.animating ::slotted(.md-menu-hidden){opacity:0}slot{display:block;height:inherit;max-height:inherit}::slotted(:is(md-divider,[role=separator])){margin:8px 0}@media(forced-colors: active){.menu{border-style:solid;border-color:CanvasText;border-width:1px}}
`;
gn.styleSheet;
// node_modules/@material/web/menu/menu.js
var _n = class extends Q {};
_n.styles = [gn], _n = R([z("md-menu")], _n);
// node_modules/@material/web/labs/item/internal/item.js
var vn = class extends I {
	constructor() {
		super(...arguments), this.multiline = !1;
	}
	render() {
		return j`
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
		for (let n of this.textSlots) if (yn(n) && (t += 1), t > 1) {
			e = !0;
			break;
		}
		this.multiline = e;
	}
};
R([B({
	type: Boolean,
	reflect: !0
})], vn.prototype, "multiline", void 0), R([Be(".text slot")], vn.prototype, "textSlots", void 0);
function yn(e) {
	for (let t of e.assignedNodes({ flatten: !0 })) {
		let e = t.nodeType === Node.ELEMENT_NODE, n = t.nodeType === Node.TEXT_NODE && t.textContent?.match(/\S/);
		if (e || n) return !0;
	}
	return !1;
}
// node_modules/@material/web/labs/item/internal/item-styles.cssresult.js
var bn = u`:host{color:var(--md-sys-color-on-surface, #1d1b20);font-family:var(--md-sys-typescale-body-large-font, var(--md-ref-typeface-plain, Roboto));font-size:var(--md-sys-typescale-body-large-size, 1rem);font-weight:var(--md-sys-typescale-body-large-weight, var(--md-ref-typeface-weight-regular, 400));line-height:var(--md-sys-typescale-body-large-line-height, 1.5rem);align-items:center;box-sizing:border-box;display:flex;gap:16px;min-height:56px;overflow:hidden;padding:12px 16px;position:relative;text-overflow:ellipsis}:host([multiline]){min-height:72px}[name=overline]{color:var(--md-sys-color-on-surface-variant, #49454f);font-family:var(--md-sys-typescale-label-small-font, var(--md-ref-typeface-plain, Roboto));font-size:var(--md-sys-typescale-label-small-size, 0.6875rem);font-weight:var(--md-sys-typescale-label-small-weight, var(--md-ref-typeface-weight-medium, 500));line-height:var(--md-sys-typescale-label-small-line-height, 1rem)}[name=supporting-text]{color:var(--md-sys-color-on-surface-variant, #49454f);font-family:var(--md-sys-typescale-body-medium-font, var(--md-ref-typeface-plain, Roboto));font-size:var(--md-sys-typescale-body-medium-size, 0.875rem);font-weight:var(--md-sys-typescale-body-medium-weight, var(--md-ref-typeface-weight-regular, 400));line-height:var(--md-sys-typescale-body-medium-line-height, 1.25rem)}[name=trailing-supporting-text]{color:var(--md-sys-color-on-surface-variant, #49454f);font-family:var(--md-sys-typescale-label-small-font, var(--md-ref-typeface-plain, Roboto));font-size:var(--md-sys-typescale-label-small-size, 0.6875rem);font-weight:var(--md-sys-typescale-label-small-weight, var(--md-ref-typeface-weight-medium, 500));line-height:var(--md-sys-typescale-label-small-line-height, 1rem)}[name=container]::slotted(*){inset:0;position:absolute}.default-slot{display:inline}.default-slot,.text ::slotted(*){overflow:hidden;text-overflow:ellipsis}.text{display:flex;flex:1;flex-direction:column;overflow:hidden}
`;
bn.styleSheet;
// node_modules/@material/web/labs/item/item.js
var xn = class extends vn {};
xn.styles = [bn], xn = R([z("md-item")], xn);
// node_modules/@material/web/menu/internal/controllers/menuItemController.js
var Sn = class {
	constructor(e, t) {
		this.host = e, this.internalTypeaheadText = null, this.onClick = () => {
			this.host.keepOpen || this.host.dispatchEvent(rn(this.host, { kind: on.CLICK_SELECTION }));
		}, this.onKeydown = (e) => {
			if (this.host.href && e.code === "Enter") {
				let e = this.getInteractiveElement();
				e instanceof HTMLAnchorElement && e.click();
			}
			if (e.defaultPrevented) return;
			let t = e.code;
			this.host.keepOpen && t !== "Escape" || cn(t) && (e.preventDefault(), this.host.dispatchEvent(rn(this.host, {
				kind: on.KEYDOWN,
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
}, Cn = xt(I), $ = class extends Cn {
	constructor() {
		super(...arguments), this.disabled = !1, this.type = "menuitem", this.href = "", this.target = "", this.keepOpen = !1, this.selected = !1, this.menuItemController = new Sn(this, {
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
		return this.renderListItem(j`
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
				n = G`a`;
				break;
			case "button":
				n = G`button`;
				break;
			default:
			case "li": n = G`li`;
		}
		let r = t && this.target ? this.target : N;
		return ht`
      <${n}
        id="item"
        tabindex=${this.disabled && !t ? -1 : 0}
        role=${this.menuItemController.role}
        aria-label=${this.ariaLabel || N}
        aria-selected=${this.ariaSelected || N}
        aria-checked=${this.ariaChecked || N}
        aria-expanded=${this.ariaExpanded || N}
        aria-haspopup=${this.ariaHasPopup || N}
        class="list-item ${Ze(this.getRenderClasses())}"
        href=${this.href || N}
        target=${r}
        @click=${this.menuItemController.onClick}
        @keydown=${this.menuItemController.onKeydown}
      >${e}</${n}>
    `;
	}
	renderRipple() {
		return j` <md-ripple
      part="ripple"
      for="item"
      ?disabled=${this.disabled}></md-ripple>`;
	}
	renderFocusRing() {
		return j` <md-focus-ring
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
		return j`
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
$.shadowRootOptions = {
	...I.shadowRootOptions,
	delegatesFocus: !0
}, R([B({
	type: Boolean,
	reflect: !0
})], $.prototype, "disabled", void 0), R([B()], $.prototype, "type", void 0), R([B()], $.prototype, "href", void 0), R([B()], $.prototype, "target", void 0), R([B({
	type: Boolean,
	attribute: "keep-open"
})], $.prototype, "keepOpen", void 0), R([B({ type: Boolean })], $.prototype, "selected", void 0), R([Re(".list-item")], $.prototype, "listItemRoot", void 0), R([Ve({ slot: "headline" })], $.prototype, "headlineElements", void 0), R([Ve({ slot: "supporting-text" })], $.prototype, "supportingTextElements", void 0), R([He({ slot: "" })], $.prototype, "defaultElements", void 0), R([B({ attribute: "typeahead-text" })], $.prototype, "typeaheadText", null);
// node_modules/@material/web/menu/internal/menuitem/menu-item-styles.cssresult.js
var wn = u`:host{display:flex;gap:16px;--md-ripple-hover-color: var(--md-menu-item-hover-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--md-ripple-hover-opacity: var(--md-menu-item-hover-state-layer-opacity, 0.08);--md-ripple-pressed-color: var(--md-menu-item-pressed-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--md-ripple-pressed-opacity: var(--md-menu-item-pressed-state-layer-opacity, 0.12)}:host([disabled]){opacity:var(--md-menu-item-disabled-opacity, 0.3);pointer-events:none}md-focus-ring{z-index:1;--md-focus-ring-shape: 8px}a,button,li{background:none;border:none;padding:0;margin:0;text-align:unset;text-decoration:none}.list-item{border-radius:inherit;display:flex;flex:1;gap:inherit;max-width:inherit;min-width:inherit;outline:none;-webkit-tap-highlight-color:rgba(0,0,0,0)}.list-item:not(.disabled){cursor:pointer}[slot=container]{pointer-events:none}md-ripple{border-radius:inherit}md-item{border-radius:inherit;flex:1;color:var(--md-menu-item-label-text-color, var(--md-sys-color-on-surface, #1d1b20));font-family:var(--md-menu-item-label-text-font, var(--md-sys-typescale-body-large-font, var(--md-ref-typeface-plain, Roboto)));font-size:var(--md-menu-item-label-text-size, var(--md-sys-typescale-body-large-size, 1rem));line-height:var(--md-menu-item-label-text-line-height, var(--md-sys-typescale-body-large-line-height, 1.5rem));font-weight:var(--md-menu-item-label-text-weight, var(--md-sys-typescale-body-large-weight, var(--md-ref-typeface-weight-regular, 400)));min-height:var(--md-menu-item-one-line-container-height, 56px);padding-top:var(--md-menu-item-top-space, 12px);padding-bottom:var(--md-menu-item-bottom-space, 12px);padding-inline-start:var(--md-menu-item-leading-space, 16px);padding-inline-end:var(--md-menu-item-trailing-space, 16px);gap:inherit}md-item[multiline]{min-height:var(--md-menu-item-two-line-container-height, 72px)}[slot=supporting-text]{color:var(--md-menu-item-supporting-text-color, var(--md-sys-color-on-surface-variant, #49454f));font-family:var(--md-menu-item-supporting-text-font, var(--md-sys-typescale-body-medium-font, var(--md-ref-typeface-plain, Roboto)));font-size:var(--md-menu-item-supporting-text-size, var(--md-sys-typescale-body-medium-size, 0.875rem));line-height:var(--md-menu-item-supporting-text-line-height, var(--md-sys-typescale-body-medium-line-height, 1.25rem));font-weight:var(--md-menu-item-supporting-text-weight, var(--md-sys-typescale-body-medium-weight, var(--md-ref-typeface-weight-regular, 400)))}[slot=trailing-supporting-text]{color:var(--md-menu-item-trailing-supporting-text-color, var(--md-sys-color-on-surface-variant, #49454f));font-family:var(--md-menu-item-trailing-supporting-text-font, var(--md-sys-typescale-label-small-font, var(--md-ref-typeface-plain, Roboto)));font-size:var(--md-menu-item-trailing-supporting-text-size, var(--md-sys-typescale-label-small-size, 0.6875rem));line-height:var(--md-menu-item-trailing-supporting-text-line-height, var(--md-sys-typescale-label-small-line-height, 1rem));font-weight:var(--md-menu-item-trailing-supporting-text-weight, var(--md-sys-typescale-label-small-weight, var(--md-ref-typeface-weight-medium, 500)))}:is([slot=start],[slot=end])::slotted(*){fill:currentColor}[slot=start]{color:var(--md-menu-item-leading-icon-color, var(--md-sys-color-on-surface-variant, #49454f))}[slot=end]{color:var(--md-menu-item-trailing-icon-color, var(--md-sys-color-on-surface-variant, #49454f))}.list-item{background-color:var(--md-menu-item-container-color, transparent)}.list-item.selected{background-color:var(--md-menu-item-selected-container-color, var(--md-sys-color-secondary-container, #e8def8))}.selected:not(.disabled) ::slotted(*){color:var(--md-menu-item-selected-label-text-color, var(--md-sys-color-on-secondary-container, #1d192b))}@media(forced-colors: active){:host([disabled]),:host([disabled]) slot{color:GrayText;opacity:1}.list-item{position:relative}.list-item.selected::before{content:"";position:absolute;inset:0;box-sizing:border-box;border-radius:inherit;pointer-events:none;border:3px double CanvasText}}
`;
wn.styleSheet;
// node_modules/@material/web/menu/menu-item.js
var Tn = class extends $ {};
Tn.styles = [wn], Tn = R([z("md-menu-item")], Tn);
// node_modules/@material/web/divider/internal/divider.js
var En = class extends I {
	constructor() {
		super(...arguments), this.inset = !1, this.insetStart = !1, this.insetEnd = !1;
	}
};
R([B({
	type: Boolean,
	reflect: !0
})], En.prototype, "inset", void 0), R([B({
	type: Boolean,
	reflect: !0,
	attribute: "inset-start"
})], En.prototype, "insetStart", void 0), R([B({
	type: Boolean,
	reflect: !0,
	attribute: "inset-end"
})], En.prototype, "insetEnd", void 0);
// node_modules/@material/web/divider/internal/divider-styles.cssresult.js
var Dn = u`:host{box-sizing:border-box;color:var(--md-divider-color, var(--md-sys-color-outline-variant, #cac4d0));display:flex;height:var(--md-divider-thickness, 1px);width:100%}:host([inset]),:host([inset-start]){padding-inline-start:16px}:host([inset]),:host([inset-end]){padding-inline-end:16px}:host::before{background:currentColor;content:"";height:100%;width:100%}@media(forced-colors: active){:host::before{background:CanvasText}}
`;
Dn.styleSheet;
// node_modules/@material/web/divider/divider.js
var On = class extends En {};
On.styles = [Dn], On = R([z("md-divider")], On);
// src/nav.ts
function kn(e) {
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
var An = {
	jobs: "Jobs",
	pains: "Pains",
	orgs: "Orgs"
}, jn = u`
  .ico { width: 24px; height: 24px; flex: none; display: block; fill: currentColor; }
  md-icon-button svg { width: 24px; height: 24px; fill: currentColor; }
`, Mn = class extends I {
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
		let e = this.mode !== "collapsed", t = j`<nav class="rail" aria-label="Sections">${j`<div class="header">
      ${this.mode === "modal" || this.canExpand ? j`<md-icon-button @click=${this.mode === "modal" ? this.close : this.toggle}
          aria-label=${this.mode === "collapsed" ? "Expand navigation" : this.mode === "modal" ? "Close navigation" : "Collapse navigation"}>
          ${L(ICON(this.mode === "collapsed" ? "menu" : "menu-open"))}</md-icon-button>` : N}
      ${e ? j`<span class="brand">UX Analytics</span>` : N}
    </div>`}<div class="items">${this.sections.map((t, n) => j`
      ${e ? j`<h2 class="section">${t.label}</h2>` : n ? j`<div class="gap"></div>` : N}
      ${t.items.map((t) => {
			let n = t.id === this.active;
			return j`<a href=${t.id === "overview" ? "/" : `/${t.id}`} class="item" aria-current=${n ? "page" : N}
            @click=${(e) => this.go(e, t.id)}>
          <span class="indicator"><md-focus-ring part="focus-ring"></md-focus-ring><md-ripple></md-ripple>
            ${L(ICON(t.icon, "", n))}${e ? j`<span class="label">${t.label}</span>` : N}</span>
          ${e ? N : j`<span class="label">${An[t.id] || t.label}</span>`}
        </a>`;
		})}`)}</div></nav>`;
		return this.mode === "modal" ? j`<div class="scrim" @click=${this.close}></div>
          <div class="modal" role="dialog" aria-modal="true" aria-label="Navigation" @keydown=${(e) => e.key === "Escape" && this.close()}>${t}</div>` : t;
	}
	static {
		this.styles = [jn, u`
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
customElements.define("uxa-nav-rail", Mn);
// src/legacy.ts
var Nn = () => window.uxa;
function Pn(e = location) {
	let [, t = "", n = ""] = e.pathname.match(/^\/([a-z-]*)\/?([\w-]*)/) || [], r = new URLSearchParams(e.search).get("persona");
	return {
		tab: t || "overview",
		scope: t === "personas" && n || r || "all"
	};
}
function Fn({ tab: e, scope: t }) {
	if (e === "personas" && t && t !== "all") return `/personas/${encodeURIComponent(t)}`;
	let n = e === "overview" ? "/" : `/${e}`;
	return t && t !== "all" ? `${n}?persona=${encodeURIComponent(t)}` : n;
}
// src/components/app-shell.ts
var In = [
	["large", "(min-width: 1200px)"],
	["expanded", "(min-width: 840px)"],
	["medium", "(min-width: 600px)"]
], Ln = {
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
}, Rn = class extends I {
	constructor(...e) {
		super(...e), this.size = "large", this.view = Pn(), this.data = null, this.navOpen = !1, this.railExpanded = Ln.get("uxa-rail", "expanded") === "expanded", this.scrolled = !1, this.themeMode = n.mode(), this.contrast = n.contrast(), this.firstRender = !0, this.popping = !1;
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
			contrast: { state: !0 }
		};
	}
	connectedCallback() {
		super.connectedCallback();
		let e = () => {
			this.size = In.find(([, e]) => matchMedia(e).matches)?.[0] ?? "compact", this.size !== "compact" && (this.navOpen = !1);
		};
		In.forEach(([, t]) => matchMedia(t).addEventListener("change", e)), e(), window.addEventListener("uxa:data", (e) => {
			this.data = e.detail;
		}), window.addEventListener("uxa:render", (e) => this.onRender(e.detail)), window.addEventListener("popstate", () => {
			let e = Pn();
			this.popping = !0, Nn()?.navigate(e.tab, e.scope), this.popping = !1;
		}), window.addEventListener("scroll", () => {
			this.scrolled = window.scrollY > 4;
		}, { passive: !0 });
		let t = Nn();
		t?.data() && (this.data = t.data(), this.onRender(t.state()));
	}
	onRender(e) {
		this.view = e;
		let t = Nn(), n = Fn({
			tab: e.tab,
			scope: e.scope === "all" || !t ? e.scope : t.slug(e.scope)
		});
		n !== location.pathname + location.search && (this.firstRender || this.popping ? history.replaceState(null, "", n) : history.pushState(null, "", n)), this.firstRender = !1;
		let r = kn(!!this.data?.available.organizations).flatMap((e) => e.items).find((t) => t.id === e.tab);
		document.title = `${r ? r.label : "UX Analytics"} · UX Analytics`;
	}
	get railMode() {
		return this.size === "compact" ? "modal" : this.size === "large" && this.railExpanded ? "expanded" : "collapsed";
	}
	navigate(e, t = this.view.scope) {
		this.navOpen = !1, Nn()?.navigate(e, t), window.scrollTo(0, 0);
	}
	toggleRail() {
		this.size === "large" && (this.railExpanded = !this.railExpanded, Ln.set("uxa-rail", this.railExpanded ? "expanded" : "collapsed"));
	}
	openMenu(e) {
		let t = this.renderRoot.querySelector(`#${e}`);
		t && (t.open = !t.open);
	}
	personaFilter() {
		let e = Nn(), t = this.data;
		if (!e || !t || !e.scoped(this.view.tab)) return N;
		let n = t.personas.find((e) => e.id === this.view.scope), r = (e) => this.navigate(this.view.tab, e);
		return j`<span class="anchor">
      <button id="persona-anchor" class="filter ${n ? "selected" : ""}" style=${n ? `--gc: var(--g${n.group.color})` : ""}
          aria-haspopup="menu" aria-label=${`Focus: ${n ? `${n.alias}, ${n.title}` : "All visitors"}. Change focus`} @click=${() => this.openMenu("persona-menu")}>
        <md-focus-ring></md-focus-ring><md-ripple></md-ripple>
        ${n ? j`<span class="av">${L(e.avatar(n, 24))}</span>` : L(ICON("users"))}
        <span class="filter-label">${n ? n.alias : "All visitors"}</span>${L(ICON("arrow-drop-down"))}
      </button>
      <md-menu id="persona-menu" anchor="persona-anchor" positioning="popover" anchor-corner="end-start" menu-corner="start-start">
        <md-menu-item ?selected=${this.view.scope === "all"} @click=${() => r("all")}>
          <span slot="start" class="av">${L(ICON("users"))}</span><div slot="headline">All visitors</div>
          <div slot="supporting-text">Every tab shows the whole audience</div></md-menu-item>
        <md-divider role="separator" tabindex="-1"></md-divider>
        ${t.personas.map((t) => j`<md-menu-item ?selected=${t.id === this.view.scope} @click=${() => r(t.id)}>
        <span slot="start" class="av">${L(e.avatar(t, 32))}</span>
        <div slot="headline">${t.alias}</div><div slot="supporting-text">${t.title}, ${Math.round(100 * t.share)}%</div>
      </md-menu-item>`)}
      </md-menu></span>`;
	}
	themeMenu() {
		let e = [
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
		], t = [
			["standard", "Standard contrast"],
			["medium", "Medium contrast"],
			["high", "High contrast"]
		], r = (e) => j`<span slot="start" class="check">${e ? L(ICON("check")) : N}</span>`, i = e.find(([e]) => e === this.themeMode)[2];
		return j`<span class="anchor">
      <md-icon-button id="theme-anchor" aria-label="Theme and contrast" aria-haspopup="menu" @click=${() => this.openMenu("theme-menu")}>${L(ICON(i))}</md-icon-button>
      <md-menu id="theme-menu" anchor="theme-anchor" positioning="popover" anchor-corner="end-end" menu-corner="start-end">
        ${e.map(([e, t]) => j`<md-menu-item ?selected=${e === this.themeMode} @click=${() => {
			n.setMode(e), this.themeMode = e;
		}}>
          ${r(e === this.themeMode)}<div slot="headline">${t}</div></md-menu-item>`)}
        <md-divider role="separator" tabindex="-1"></md-divider>
        ${t.map(([e, t]) => j`<md-menu-item ?selected=${e === this.contrast} @click=${() => {
			n.setContrast(e), this.contrast = e;
		}}>
          ${r(e === this.contrast)}<div slot="headline">${t}</div></md-menu-item>`)}
      </md-menu></span>`;
	}
	render() {
		let e = this.railMode, t = this.data?.site.name;
		return j`
      <uxa-nav-rail class="nav" .sections=${kn(!!this.data?.available.organizations)} .active=${this.view.tab} .mode=${e}
        ?open=${this.navOpen} ?can-expand=${this.size === "large"}
        @navigate=${(e) => this.navigate(e.detail)} @toggle=${this.toggleRail} @close=${() => {
			this.navOpen = !1;
		}}></uxa-nav-rail>
      <div class="body" data-rail=${e}>
        <header class="bar ${this.scrolled ? "scrolled" : ""}">
          ${e === "modal" ? j`<md-icon-button aria-label="Open navigation" @click=${() => {
			this.navOpen = !0;
		}}>${L(ICON("menu"))}</md-icon-button>` : N}
          <div class="title">${e === "modal" ? "UX Analytics" : t || "UX Analytics"}</div>
          <slot name="legend" class=${this.size === "large" ? "" : "hide"}></slot>
          ${this.personaFilter()}
          ${this.themeMenu()}
        </header>
        <slot name="content"></slot>
      </div>`;
	}
	static {
		this.styles = [jn, u`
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

    /* persona focus: a filter chip with a menu (M3 filter chip, selected = secondary container) */
    .filter { position: relative; display: inline-flex; align-items: center; gap: 8px; height: 40px; padding: 0 8px 0 8px; margin: 0 4px;
      border: 1px solid var(--md-sys-color-outline-variant); border-radius: var(--md-sys-shape-corner-small); background: transparent; color: var(--md-sys-color-on-surface-variant);
      cursor: pointer; outline: none; font: var(--md-sys-typescale-label-large-weight) var(--md-sys-typescale-label-large-size) / var(--md-sys-typescale-label-large-line-height) var(--md-ref-typeface-plain);
      letter-spacing: var(--md-sys-typescale-label-large-tracking); --md-focus-ring-shape: var(--md-sys-shape-corner-small);
      transition: border-radius var(--md-sys-motion-spring-spatial-fast-duration) var(--md-sys-motion-spring-spatial-fast); }
    .filter .ico { width: 18px; height: 18px; }
    .filter.selected { background: color-mix(in srgb, var(--gc) 16%, var(--md-sys-color-secondary-container)); color: var(--md-sys-color-on-secondary-container);
      border-color: transparent; border-radius: var(--md-sys-shape-corner-full); --md-focus-ring-shape: var(--md-sys-shape-corner-full); padding-left: 4px; }
    .filter-label { max-width: 22ch; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .av { display: inline-flex; line-height: 0; }
    .av .badge { display: none; }
    md-menu { --md-menu-container-shape: var(--md-sys-shape-corner-large); min-width: 240px; }
    md-menu-item .ico { width: 24px; height: 24px; }
    .check { width: 24px; display: inline-flex; }
    @media (prefers-reduced-motion: reduce) { * { transition: none !important; } }
  `];
	}
};
// src/main.ts
customElements.define("uxa-app-shell", Rn), r();
