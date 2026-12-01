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
})(e) : e, { is: p, defineProperty: m, getOwnPropertyDescriptor: h, getOwnPropertyNames: ee, getOwnPropertySymbols: te, getPrototypeOf: g } = Object, _ = globalThis, ne = _.trustedTypes, re = ne ? ne.emptyScript : "", ie = _.reactiveElementPolyfillSupport, v = (e, t) => e, y = {
	toAttribute(e, t) {
		switch (t) {
			case Boolean:
				e = e ? re : null;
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
}, b = (e, t) => !p(e, t), x = {
	attribute: !0,
	type: String,
	converter: y,
	reflect: !1,
	useDefault: !1,
	hasChanged: b
};
Symbol.metadata ??= Symbol("metadata"), _.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
var S = class extends HTMLElement {
	static addInitializer(e) {
		this._$Ei(), (this.l ??= []).push(e);
	}
	static get observedAttributes() {
		return this.finalize(), this._$Eh && [...this._$Eh.keys()];
	}
	static createProperty(e, t = x) {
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
		return this.elementProperties.get(e) ?? x;
	}
	static _$Ei() {
		if (this.hasOwnProperty(v("elementProperties"))) return;
		let e = g(this);
		e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
	}
	static finalize() {
		if (this.hasOwnProperty(v("finalized"))) return;
		if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(v("properties"))) {
			let e = this.properties, t = [...ee(e), ...te(e)];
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
S.elementStyles = [], S.shadowRootOptions = { mode: "open" }, S[v("elementProperties")] = /* @__PURE__ */ new Map(), S[v("finalized")] = /* @__PURE__ */ new Map(), ie?.({ ReactiveElement: S }), (_.reactiveElementVersions ??= []).push("2.1.2");
// node_modules/lit-html/lit-html.js
var ae = globalThis, C = (e) => e, oe = ae.trustedTypes, se = oe ? oe.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, ce = "$lit$", w = `lit$${Math.random().toFixed(9).slice(2)}$`, le = "?" + w, ue = `<${le}>`, T = document, de = () => T.createComment(""), fe = (e) => e === null || typeof e != "object" && typeof e != "function", pe = Array.isArray, me = (e) => pe(e) || typeof e?.[Symbol.iterator] == "function", he = "[ 	\n\f\r]", ge = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, _e = /-->/g, ve = />/g, E = RegExp(`>|${he}(?:([^\\s"'>=/]+)(${he}*=${he}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`, "g"), ye = /'/g, be = /"/g, xe = /^(?:script|style|textarea|title)$/i, D = ((e) => (t, ...n) => ({
	_$litType$: e,
	strings: t,
	values: n
}))(1), O = Symbol.for("lit-noChange"), k = Symbol.for("lit-nothing"), Se = /* @__PURE__ */ new WeakMap(), A = T.createTreeWalker(T, 129);
function Ce(e, t) {
	if (!pe(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
	return se === void 0 ? t : se.createHTML(t);
}
var we = (e, t) => {
	let n = e.length - 1, r = [], i, a = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = ge;
	for (let t = 0; t < n; t++) {
		let n = e[t], s, c, l = -1, u = 0;
		for (; u < n.length && (o.lastIndex = u, c = o.exec(n), c !== null);) u = o.lastIndex, o === ge ? c[1] === "!--" ? o = _e : c[1] === void 0 ? c[2] === void 0 ? c[3] !== void 0 && (o = E) : (xe.test(c[2]) && (i = RegExp("</" + c[2], "g")), o = E) : o = ve : o === E ? c[0] === ">" ? (o = i ?? ge, l = -1) : c[1] === void 0 ? l = -2 : (l = o.lastIndex - c[2].length, s = c[1], o = c[3] === void 0 ? E : c[3] === "\"" ? be : ye) : o === be || o === ye ? o = E : o === _e || o === ve ? o = ge : (o = E, i = void 0);
		let d = o === E && e[t + 1].startsWith("/>") ? " " : "";
		a += o === ge ? n + ue : l >= 0 ? (r.push(s), n.slice(0, l) + ce + n.slice(l) + w + d) : n + w + (l === -2 ? t : d);
	}
	return [Ce(e, a + (e[n] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
}, Te = class e {
	constructor({ strings: t, _$litType$: n }, r) {
		let i;
		this.parts = [];
		let a = 0, o = 0, s = t.length - 1, c = this.parts, [l, u] = we(t, n);
		if (this.el = e.createElement(l, r), A.currentNode = this.el.content, n === 2 || n === 3) {
			let e = this.el.content.firstChild;
			e.replaceWith(...e.childNodes);
		}
		for (; (i = A.nextNode()) !== null && c.length < s;) {
			if (i.nodeType === 1) {
				if (i.hasAttributes()) for (let e of i.getAttributeNames()) if (e.endsWith(ce)) {
					let t = u[o++], n = i.getAttribute(e).split(w), r = /([.?@])?(.*)/.exec(t);
					c.push({
						type: 1,
						index: a,
						name: r[2],
						strings: n,
						ctor: r[1] === "." ? Ae : r[1] === "?" ? je : r[1] === "@" ? Me : ke
					}), i.removeAttribute(e);
				} else e.startsWith(w) && (c.push({
					type: 6,
					index: a
				}), i.removeAttribute(e));
				if (xe.test(i.tagName)) {
					let e = i.textContent.split(w), t = e.length - 1;
					if (t > 0) {
						i.textContent = oe ? oe.emptyScript : "";
						for (let n = 0; n < t; n++) i.append(e[n], de()), A.nextNode(), c.push({
							type: 2,
							index: ++a
						});
						i.append(e[t], de());
					}
				}
			} else if (i.nodeType === 8) {
				if (i.data === le) c.push({
					type: 2,
					index: a
				});
				else {
					let e = -1;
					for (; (e = i.data.indexOf(w, e + 1)) !== -1;) c.push({
						type: 7,
						index: a
					}), e += w.length - 1;
				}
			}
			a++;
		}
	}
	static createElement(e, t) {
		let n = T.createElement("template");
		return n.innerHTML = e, n;
	}
};
function Ee(e, t, n = e, r) {
	if (t === O) return t;
	let i = r === void 0 ? n._$Cl : n._$Co?.[r], a = fe(t) ? void 0 : t._$litDirective$;
	return i?.constructor !== a && (i?._$AO?.(!1), a === void 0 ? i = void 0 : (i = new a(e), i._$AT(e, n, r)), r === void 0 ? n._$Cl = i : (n._$Co ??= [])[r] = i), i !== void 0 && (t = Ee(e, i._$AS(e, t.values), i, r)), t;
}
var De = class {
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
		let { el: { content: t }, parts: n } = this._$AD, r = (e?.creationScope ?? T).importNode(t, !0);
		A.currentNode = r;
		let i = A.nextNode(), a = 0, o = 0, s = n[0];
		for (; s !== void 0;) {
			if (a === s.index) {
				let t;
				s.type === 2 ? t = new Oe(i, i.nextSibling, this, e) : s.type === 1 ? t = new s.ctor(i, s.name, s.strings, this, e) : s.type === 6 && (t = new Ne(i, this, e)), this._$AV.push(t), s = n[++o];
			}
			a !== s?.index && (i = A.nextNode(), a++);
		}
		return A.currentNode = T, r;
	}
	p(e) {
		let t = 0;
		for (let n of this._$AV) n !== void 0 && (n.strings === void 0 ? n._$AI(e[t]) : (n._$AI(e, n, t), t += n.strings.length - 2)), t++;
	}
}, Oe = class e {
	get _$AU() {
		return this._$AM?._$AU ?? this._$Cv;
	}
	constructor(e, t, n, r) {
		this.type = 2, this._$AH = k, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = n, this.options = r, this._$Cv = r?.isConnected ?? !0;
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
		e = Ee(this, e, t), fe(e) ? e === k || e == null || e === "" ? (this._$AH !== k && this._$AR(), this._$AH = k) : e !== this._$AH && e !== O && this._(e) : e._$litType$ === void 0 ? e.nodeType === void 0 ? me(e) ? this.k(e) : this._(e) : this.T(e) : this.$(e);
	}
	O(e) {
		return this._$AA.parentNode.insertBefore(e, this._$AB);
	}
	T(e) {
		this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
	}
	_(e) {
		this._$AH !== k && fe(this._$AH) ? this._$AA.nextSibling.data = e : this.T(T.createTextNode(e)), this._$AH = e;
	}
	$(e) {
		let { values: t, _$litType$: n } = e, r = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = Te.createElement(Ce(n.h, n.h[0]), this.options)), n);
		if (this._$AH?._$AD === r) this._$AH.p(t);
		else {
			let e = new De(r, this), n = e.u(this.options);
			e.p(t), this.T(n), this._$AH = e;
		}
	}
	_$AC(e) {
		let t = Se.get(e.strings);
		return t === void 0 && Se.set(e.strings, t = new Te(e)), t;
	}
	k(t) {
		pe(this._$AH) || (this._$AH = [], this._$AR());
		let n = this._$AH, r, i = 0;
		for (let a of t) i === n.length ? n.push(r = new e(this.O(de()), this.O(de()), this, this.options)) : r = n[i], r._$AI(a), i++;
		i < n.length && (this._$AR(r && r._$AB.nextSibling, i), n.length = i);
	}
	_$AR(e = this._$AA.nextSibling, t) {
		for (this._$AP?.(!1, !0, t); e !== this._$AB;) {
			let t = C(e).nextSibling;
			C(e).remove(), e = t;
		}
	}
	setConnected(e) {
		this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
	}
}, ke = class {
	get tagName() {
		return this.element.tagName;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	constructor(e, t, n, r, i) {
		this.type = 1, this._$AH = k, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = i, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(/* @__PURE__ */ new String()), this.strings = n) : this._$AH = k;
	}
	_$AI(e, t = this, n, r) {
		let i = this.strings, a = !1;
		if (i === void 0) e = Ee(this, e, t, 0), a = !fe(e) || e !== this._$AH && e !== O, a && (this._$AH = e);
		else {
			let r = e, o, s;
			for (e = i[0], o = 0; o < i.length - 1; o++) s = Ee(this, r[n + o], t, o), s === O && (s = this._$AH[o]), a ||= !fe(s) || s !== this._$AH[o], s === k ? e = k : e !== k && (e += (s ?? "") + i[o + 1]), this._$AH[o] = s;
		}
		a && !r && this.j(e);
	}
	j(e) {
		e === k ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
	}
}, Ae = class extends ke {
	constructor() {
		super(...arguments), this.type = 3;
	}
	j(e) {
		this.element[this.name] = e === k ? void 0 : e;
	}
}, je = class extends ke {
	constructor() {
		super(...arguments), this.type = 4;
	}
	j(e) {
		this.element.toggleAttribute(this.name, !!e && e !== k);
	}
}, Me = class extends ke {
	constructor(e, t, n, r, i) {
		super(e, t, n, r, i), this.type = 5;
	}
	_$AI(e, t = this) {
		if ((e = Ee(this, e, t, 0) ?? k) === O) return;
		let n = this._$AH, r = e === k && n !== k || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, i = e !== k && (n === k || r);
		r && this.element.removeEventListener(this.name, this, n), i && this.element.addEventListener(this.name, this, e), this._$AH = e;
	}
	handleEvent(e) {
		typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
	}
}, Ne = class {
	constructor(e, t, n) {
		this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AI(e) {
		Ee(this, e);
	}
};
(0, ae.litHtmlPolyfillSupport)?.(Te, Oe), (ae.litHtmlVersions ??= []).push("3.3.3");
var Pe = (e, t, n) => {
	let r = n?.renderBefore ?? t, i = r._$litPart$;
	if (i === void 0) {
		let e = n?.renderBefore ?? null;
		r._$litPart$ = i = new Oe(t.insertBefore(de(), e), e, void 0, n ?? {});
	}
	return i._$AI(e), i;
}, Fe = globalThis, j = class extends S {
	constructor() {
		super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
	}
	createRenderRoot() {
		let e = super.createRenderRoot();
		return this.renderOptions.renderBefore ??= e.firstChild, e;
	}
	update(e) {
		let t = this.render();
		this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Pe(t, this.renderRoot, this.renderOptions);
	}
	connectedCallback() {
		super.connectedCallback(), this._$Do?.setConnected(!0);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._$Do?.setConnected(!1);
	}
	render() {
		return O;
	}
};
j._$litElement$ = !0, j.finalized = !0, Fe.litElementHydrateSupport?.({ LitElement: j }), (0, Fe.litElementPolyfillSupport)?.({ LitElement: j }), (Fe.litElementVersions ??= []).push("4.2.2");
// node_modules/lit-html/directive.js
var Ie = {
	ATTRIBUTE: 1,
	CHILD: 2,
	PROPERTY: 3,
	BOOLEAN_ATTRIBUTE: 4,
	EVENT: 5,
	ELEMENT: 6
}, Le = (e) => (...t) => ({
	_$litDirective$: e,
	values: t
}), Re = class {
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
}, ze = class extends Re {
	constructor(e) {
		if (super(e), this.it = k, e.type !== Ie.CHILD) throw Error(this.constructor.directiveName + "() can only be used in child bindings");
	}
	render(e) {
		if (e === k || e == null) return this._t = void 0, this.it = e;
		if (e === O) return e;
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
ze.directiveName = "unsafeHTML", ze.resultType = 1;
var M = Le(ze);
// node_modules/tslib/tslib.es6.mjs
function N(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
// node_modules/@lit/reactive-element/decorators/custom-element.js
var P = (e) => (t, n) => {
	n === void 0 ? customElements.define(e, t) : n.addInitializer(() => {
		customElements.define(e, t);
	});
}, Be = {
	attribute: !0,
	type: String,
	converter: y,
	reflect: !1,
	hasChanged: b
}, Ve = (e = Be, t, n) => {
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
function F(e) {
	return (t, n) => typeof n == "object" ? Ve(e, t, n) : ((e, t, n) => {
		let r = t.hasOwnProperty(n);
		return t.constructor.createProperty(n, e), r ? Object.getOwnPropertyDescriptor(t, n) : void 0;
	})(e, t, n);
}
// node_modules/@lit/reactive-element/decorators/state.js
function He(e) {
	return F({
		...e,
		state: !0,
		attribute: !1
	});
}
// node_modules/@lit/reactive-element/decorators/base.js
var Ue = (e, t, n) => (n.configurable = !0, n.enumerable = !0, Reflect.decorate && typeof t != "object" && Object.defineProperty(e, t, n), n);
// node_modules/@lit/reactive-element/decorators/query.js
function I(e, t) {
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
			return Ue(n, r, { get() {
				let n = e.call(this);
				return n === void 0 && (n = a(this), (n !== null || this.hasUpdated) && t.call(this, n)), n;
			} });
		}
		return Ue(n, r, { get() {
			return a(this);
		} });
	};
}
// node_modules/@lit/reactive-element/decorators/query-all.js
var We;
function Ge(e) {
	return (t, n) => Ue(t, n, { get() {
		return (this.renderRoot ?? (We ??= document.createDocumentFragment())).querySelectorAll(e);
	} });
}
// node_modules/@lit/reactive-element/decorators/query-assigned-elements.js
function L(e) {
	return (t, n) => {
		let { slot: r, selector: i } = e ?? {}, a = "slot" + (r ? `[name=${r}]` : ":not([name])");
		return Ue(t, n, { get() {
			let t = (this.renderRoot?.querySelector(a))?.assignedElements(e) ?? [];
			return i === void 0 ? t : t.filter((e) => e.matches(i));
		} });
	};
}
// node_modules/@lit/reactive-element/decorators/query-assigned-nodes.js
function Ke(e) {
	return (t, n) => {
		let { slot: r } = e ?? {}, i = "slot" + (r ? `[name=${r}]` : ":not([name])");
		return Ue(t, n, { get() {
			return (this.renderRoot?.querySelector(i))?.assignedNodes(e) ?? [];
		} });
	};
}
// node_modules/@material/web/internal/controller/attachable-controller.js
var qe = Symbol("attachableController"), Je = new MutationObserver((e) => {
	for (let t of e) t.target[qe]?.hostConnected();
}), Ye = class {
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
		this.host = e, this.onControlChange = t, this.currentControl = null, e.addController(this), e[qe] = this, Je?.observe(e, { attributeFilter: ["for"] });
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
}, Xe = [
	"focusin",
	"focusout",
	"pointerdown"
], Ze = class extends j {
	constructor() {
		super(...arguments), this.visible = !1, this.inward = !1, this.attachableController = new Ye(this, this.onControlChange.bind(this));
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
		if (!e[Qe]) {
			switch (e.type) {
				default: return;
				case "focusin":
					this.visible = this.control?.matches(":focus-visible") ?? !1;
					break;
				case "focusout":
				case "pointerdown": this.visible = !1;
			}
			e[Qe] = !0;
		}
	}
	onControlChange(e, t) {
		for (let n of Xe) e?.removeEventListener(n, this), t?.addEventListener(n, this);
	}
	update(e) {
		e.has("visible") && this.dispatchEvent(new Event("visibility-changed")), super.update(e);
	}
};
N([F({
	type: Boolean,
	reflect: !0
})], Ze.prototype, "visible", void 0), N([F({
	type: Boolean,
	reflect: !0
})], Ze.prototype, "inward", void 0);
var Qe = Symbol("handledByFocusRing"), $e = u`:host{animation-delay:0s,calc(var(--md-focus-ring-duration, 600ms)*.25);animation-duration:calc(var(--md-focus-ring-duration, 600ms)*.25),calc(var(--md-focus-ring-duration, 600ms)*.75);animation-timing-function:cubic-bezier(0.2, 0, 0, 1);box-sizing:border-box;color:var(--md-focus-ring-color, var(--md-sys-color-secondary, #625b71));display:none;pointer-events:none;position:absolute}:host([visible]){display:flex}:host(:not([inward])){animation-name:outward-grow,outward-shrink;border-end-end-radius:calc(var(--md-focus-ring-shape-end-end, var(--md-focus-ring-shape, var(--md-sys-shape-corner-full, 9999px))) + var(--md-focus-ring-outward-offset, 2px));border-end-start-radius:calc(var(--md-focus-ring-shape-end-start, var(--md-focus-ring-shape, var(--md-sys-shape-corner-full, 9999px))) + var(--md-focus-ring-outward-offset, 2px));border-start-end-radius:calc(var(--md-focus-ring-shape-start-end, var(--md-focus-ring-shape, var(--md-sys-shape-corner-full, 9999px))) + var(--md-focus-ring-outward-offset, 2px));border-start-start-radius:calc(var(--md-focus-ring-shape-start-start, var(--md-focus-ring-shape, var(--md-sys-shape-corner-full, 9999px))) + var(--md-focus-ring-outward-offset, 2px));inset:calc(-1*var(--md-focus-ring-outward-offset, 2px));outline:var(--md-focus-ring-width, 3px) solid currentColor}:host([inward]){animation-name:inward-grow,inward-shrink;border-end-end-radius:calc(var(--md-focus-ring-shape-end-end, var(--md-focus-ring-shape, var(--md-sys-shape-corner-full, 9999px))) - var(--md-focus-ring-inward-offset, 0px));border-end-start-radius:calc(var(--md-focus-ring-shape-end-start, var(--md-focus-ring-shape, var(--md-sys-shape-corner-full, 9999px))) - var(--md-focus-ring-inward-offset, 0px));border-start-end-radius:calc(var(--md-focus-ring-shape-start-end, var(--md-focus-ring-shape, var(--md-sys-shape-corner-full, 9999px))) - var(--md-focus-ring-inward-offset, 0px));border-start-start-radius:calc(var(--md-focus-ring-shape-start-start, var(--md-focus-ring-shape, var(--md-sys-shape-corner-full, 9999px))) - var(--md-focus-ring-inward-offset, 0px));border:var(--md-focus-ring-width, 3px) solid currentColor;inset:var(--md-focus-ring-inward-offset, 0px)}@keyframes outward-grow{from{outline-width:0}to{outline-width:var(--md-focus-ring-active-width, 8px)}}@keyframes outward-shrink{from{outline-width:var(--md-focus-ring-active-width, 8px)}}@keyframes inward-grow{from{border-width:0}to{border-width:var(--md-focus-ring-active-width, 8px)}}@keyframes inward-shrink{from{border-width:var(--md-focus-ring-active-width, 8px)}}@media(prefers-reduced-motion){:host{animation:none}}
`;
$e.styleSheet;
// node_modules/@material/web/focus/md-focus-ring.js
var et = class extends Ze {};
et.styles = [$e], et = N([P("md-focus-ring")], et);
// node_modules/lit-html/directives/class-map.js
var tt = Le(class extends Re {
	constructor(e) {
		if (super(e), e.type !== Ie.ATTRIBUTE || e.name !== "class" || e.strings?.length > 2) throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.");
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
		return O;
	}
}), R = {
	STANDARD: "cubic-bezier(0.2, 0, 0, 1)",
	STANDARD_ACCELERATE: "cubic-bezier(.3,0,1,1)",
	STANDARD_DECELERATE: "cubic-bezier(0,0,0,1)",
	EMPHASIZED: "cubic-bezier(.3,0,0,1)",
	EMPHASIZED_ACCELERATE: "cubic-bezier(.3,0,.8,.15)",
	EMPHASIZED_DECELERATE: "cubic-bezier(.05,.7,.1,1)"
};
function nt() {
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
var rt = 450, it = 225, at = .2, ot = 10, st = 75, ct = .35, lt = "::after", ut = "forwards", z;
(function(e) {
	e[e.INACTIVE = 0] = "INACTIVE", e[e.TOUCH_DELAY = 1] = "TOUCH_DELAY", e[e.HOLDING = 2] = "HOLDING", e[e.WAITING_FOR_CLICK = 3] = "WAITING_FOR_CLICK";
})(z ||= {});
var dt = [
	"click",
	"contextmenu",
	"pointercancel",
	"pointerdown",
	"pointerenter",
	"pointerleave",
	"pointerup"
], ft = 150, pt = window.matchMedia("(forced-colors: active)"), mt = class extends j {
	constructor() {
		super(...arguments), this.disabled = !1, this.hovered = !1, this.pressed = !1, this.rippleSize = "", this.rippleScale = "", this.initialSize = 0, this.state = z.INACTIVE, this.attachableController = new Ye(this, this.onControlChange.bind(this));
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
		return D`<div class="surface ${tt({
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
		this.shouldReactToEvent(e) && (this.hovered = !1, this.state !== z.INACTIVE && this.endPressAnimation());
	}
	handlePointerup(e) {
		this.shouldReactToEvent(e) && (this.state === z.HOLDING ? this.state = z.WAITING_FOR_CLICK : this.state === z.TOUCH_DELAY && (this.state = z.WAITING_FOR_CLICK, this.startPressAnimation(this.rippleStartEvent)));
	}
	async handlePointerdown(e) {
		this.shouldReactToEvent(e) && (this.rippleStartEvent = e, this.isTouch(e) ? (this.state = z.TOUCH_DELAY, await new Promise((e) => {
			setTimeout(e, ft);
		}), this.state === z.TOUCH_DELAY && (this.state = z.HOLDING, this.startPressAnimation(e))) : (this.state = z.WAITING_FOR_CLICK, this.startPressAnimation(e)));
	}
	handleClick() {
		this.disabled || (this.state === z.WAITING_FOR_CLICK ? this.endPressAnimation() : this.state === z.INACTIVE && (this.startPressAnimation(), this.endPressAnimation()));
	}
	handlePointercancel(e) {
		this.shouldReactToEvent(e) && this.endPressAnimation();
	}
	handleContextmenu() {
		this.disabled || this.endPressAnimation();
	}
	determineRippleSize() {
		let { height: e, width: t } = this.getBoundingClientRect(), n = Math.max(e, t), r = Math.max(ct * n, st), i = this.currentCSSZoom ?? 1, a = Math.floor(n * at / i), o = Math.sqrt(t ** 2 + e ** 2) + ot;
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
			pseudoElement: lt,
			duration: rt,
			easing: R.STANDARD,
			fill: ut
		});
	}
	async endPressAnimation() {
		this.rippleStartEvent = void 0, this.state = z.INACTIVE;
		let e = this.growAnimation, t = 1e400;
		typeof e?.currentTime == "number" ? t = e.currentTime : e?.currentTime && (t = e.currentTime.to("ms").value), t >= it ? this.pressed = !1 : (await new Promise((e) => {
			setTimeout(e, it - t);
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
		if (!pt?.matches) switch (e.type) {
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
		for (let n of dt) e?.removeEventListener(n, this), t?.addEventListener(n, this);
	}
};
N([F({
	type: Boolean,
	reflect: !0
})], mt.prototype, "disabled", void 0), N([He()], mt.prototype, "hovered", void 0), N([He()], mt.prototype, "pressed", void 0), N([I(".surface")], mt.prototype, "mdRoot", void 0);
// node_modules/@material/web/ripple/internal/ripple-styles.cssresult.js
var ht = u`:host{display:flex;margin:auto;pointer-events:none}:host([disabled]){display:none}@media(forced-colors: active){:host{display:none}}:host,.surface{border-radius:inherit;position:absolute;inset:0;overflow:hidden}.surface{-webkit-tap-highlight-color:rgba(0,0,0,0)}.surface::before,.surface::after{content:"";opacity:0;position:absolute}.surface::before{background-color:var(--md-ripple-hover-color, var(--md-sys-color-on-surface, #1d1b20));inset:0;transition:opacity 15ms linear,background-color 15ms linear}.surface::after{background:radial-gradient(closest-side, var(--md-ripple-pressed-color, var(--md-sys-color-on-surface, #1d1b20)) max(100% - 70px, 65%), transparent 100%);transform-origin:center center;transition:opacity 375ms linear}.hovered::before{background-color:var(--md-ripple-hover-color, var(--md-sys-color-on-surface, #1d1b20));opacity:var(--md-ripple-hover-opacity, 0.08)}.pressed::after{opacity:var(--md-ripple-pressed-opacity, 0.12);transition-duration:105ms}
`;
ht.styleSheet;
// node_modules/@material/web/ripple/ripple.js
var gt = class extends mt {};
gt.styles = [ht], gt = N([P("md-ripple")], gt);
// node_modules/lit-html/static.js
var _t = Symbol.for(""), vt = (e) => {
	if (e?.r === _t) return e?._$litStatic$;
}, yt = (e, ...t) => ({
	_$litStatic$: t.reduce((t, n, r) => t + ((e) => {
		if (e._$litStatic$ !== void 0) return e._$litStatic$;
		throw Error(`Value passed to 'literal' function must be a 'literal' result: ${e}. Use 'unsafeStatic' to pass non-literal values, but\n            take care to ensure page security.`);
	})(n) + e[r + 1], e[0]),
	r: _t
}), bt = /* @__PURE__ */ new Map(), xt = ((e) => (t, ...n) => {
	let r = n.length, i, a, o = [], s = [], c, l = 0, u = !1;
	for (; l < r;) {
		for (c = t[l]; l < r && (a = n[l], (i = vt(a)) !== void 0);) c += i + t[++l], u = !0;
		l !== r && s.push(a), o.push(c), l++;
	}
	if (l === r && o.push(t[r]), u) {
		let e = o.join("$$lit$$");
		(t = bt.get(e)) === void 0 && (o.raw = o, bt.set(e, t = o)), n = s;
	}
	return e(t, ...n);
})(D), St = /* @__PURE__ */ "role.ariaAtomic.ariaAutoComplete.ariaBusy.ariaChecked.ariaColCount.ariaColIndex.ariaColSpan.ariaCurrent.ariaDisabled.ariaExpanded.ariaHasPopup.ariaHidden.ariaInvalid.ariaKeyShortcuts.ariaLabel.ariaLevel.ariaLive.ariaModal.ariaMultiLine.ariaMultiSelectable.ariaOrientation.ariaPlaceholder.ariaPosInSet.ariaPressed.ariaReadOnly.ariaRequired.ariaRoleDescription.ariaRowCount.ariaRowIndex.ariaRowSpan.ariaSelected.ariaSetSize.ariaSort.ariaValueMax.ariaValueMin.ariaValueNow.ariaValueText".split("."), Ct = St.map(Tt);
function wt(e) {
	return Ct.includes(e);
}
function Tt(e) {
	return e.replace("aria", "aria-").replace(/Elements?/g, "").toLowerCase();
}
// node_modules/@material/web/internal/aria/delegate.js
var Et = Symbol("privateIgnoreAttributeChangesFor");
function Dt(e) {
	var t;
	class n extends e {
		constructor() {
			super(...arguments), this[t] = /* @__PURE__ */ new Set();
		}
		attributeChangedCallback(e, t, n) {
			if (!wt(e)) {
				super.attributeChangedCallback(e, t, n);
				return;
			}
			if (this[Et].has(e)) return;
			this[Et].add(e), this.removeAttribute(e), this[Et].delete(e);
			let r = At(e);
			n === null ? delete this.dataset[r] : this.dataset[r] = n, this.requestUpdate(At(e), t);
		}
		getAttribute(e) {
			return wt(e) ? super.getAttribute(kt(e)) : super.getAttribute(e);
		}
		removeAttribute(e) {
			super.removeAttribute(e), wt(e) && (super.removeAttribute(kt(e)), this.requestUpdate());
		}
	}
	return t = Et, Ot(n), n;
}
function Ot(e) {
	for (let t of St) {
		let n = Tt(t), r = kt(n), i = At(n);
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
function kt(e) {
	return `data-${e}`;
}
function At(e) {
	return e.replace(/-\w/, (e) => e[1].toUpperCase());
}
// node_modules/@material/web/internal/controller/is-rtl.js
function jt(e, t = !0) {
	return t && getComputedStyle(e).getPropertyValue("direction").trim() === "rtl";
}
// node_modules/@material/web/internal/events/dispatch-hooks.js
var Mt = Symbol("dispatchHooks");
function Nt(e, t) {
	let n = e[Mt];
	if (!n) throw Error(`'${e.type}' event needs setupDispatchHooks().`);
	n.addEventListener("after", t, { once: !0 });
}
var Pt = /* @__PURE__ */ new WeakMap();
function Ft(e, ...t) {
	let n = Pt.get(e);
	n || (n = /* @__PURE__ */ new Set(), Pt.set(e, n));
	for (let r of t) n.has(r) || (e.addEventListener(r, (e) => {
		let t = new EventTarget();
		e[Mt] = t;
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
var It = Symbol("internals"), Lt = Symbol("privateInternals");
function Rt(e) {
	class t extends e {
		get [It]() {
			return this[Lt] || (this[Lt] = this.attachInternals()), this[Lt];
		}
	}
	return t;
}
// node_modules/@material/web/labs/behaviors/form-associated.js
var zt = Symbol("getFormValue"), Bt = Symbol("getFormState");
function Vt(e) {
	class t extends e {
		get form() {
			return this[It].form;
		}
		get labels() {
			return this[It].labels;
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
			super.requestUpdate(e, t, n), this[It].setFormValue(this[zt](), this[Bt]());
		}
		[zt]() {
			return this.getAttribute("value");
		}
		[Bt]() {
			return this[zt]();
		}
		formDisabledCallback(e) {
			this.disabled = e;
		}
	}
	return t.formAssociated = !0, N([F({ noAccessor: !0 })], t.prototype, "name", null), N([F({
		type: Boolean,
		noAccessor: !0
	})], t.prototype, "disabled", null), t;
}
// node_modules/@material/web/labs/behaviors/form-submitter.js
function Ht(e) {
	class t extends e {
		get name() {
			return this.getAttribute("name") ?? "";
		}
		set name(e) {
			this.setAttribute("name", e);
		}
		constructor(...e) {
			super(...e), this.type = "submit", this.value = "", Ft(this, "click"), this.addEventListener("click", async (e) => {
				let t = this.type === "reset", n = this.type === "submit", r = this[It], { form: i } = r;
				i && (n || t) && Nt(e, () => {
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
	return N([F()], t.prototype, "type", void 0), N([F({ reflect: !0 })], t.prototype, "value", void 0), t;
}
// node_modules/@material/web/iconbutton/internal/icon-button.js
var Ut = Dt(Ht(Vt(Rt(j)))), B = class extends Ut {
	constructor() {
		super(), this.softDisabled = !1, this.flipIconInRtl = !1, this.href = "", this.download = "", this.target = "", this.ariaLabelSelected = "", this.toggle = !1, this.selected = !1, this.flipIcon = jt(this, this.flipIconInRtl), Ft(this, "click"), this.addEventListener("click", (e) => {
			if (this.softDisabled || this.disabled && this.href) {
				e.stopImmediatePropagation(), e.preventDefault();
				return;
			}
			let t = this.selected;
			Nt(e, () => {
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
		let e = this.href ? yt`div` : yt`button`, { ariaLabel: t, ariaHasPopup: n, ariaExpanded: r } = this, i = t && this.ariaLabelSelected, a = this.toggle ? this.selected : k, o = k;
		return this.href || (o = i && this.selected ? this.ariaLabelSelected : t), xt`<${e}
        class="icon-button ${tt(this.getRenderClasses())}"
        id="button"
        aria-label="${o || k}"
        aria-haspopup="${!this.href && n || k}"
        aria-expanded="${!this.href && r || k}"
        aria-pressed="${a}"
        aria-disabled=${!this.href && this.softDisabled || k}
        ?disabled="${!this.href && this.disabled}">
        ${this.renderFocusRing()}
        ${this.renderRipple()}
        ${this.selected ? k : this.renderIcon()}
        ${this.selected ? this.renderSelectedIcon() : k}
        ${this.href ? this.renderLink() : this.renderTouchTarget()}
  </${e}>`;
	}
	renderLink() {
		let { ariaLabel: e } = this;
		return D`
      <a
        class="link"
        id="link"
        href="${this.href}"
        download="${this.download || k}"
        target="${this.target || k}"
        aria-label="${e || k}">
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
		return D`<span class="icon"><slot></slot></span>`;
	}
	renderSelectedIcon() {
		return D`<span class="icon icon--selected"
      ><slot name="selected"><slot></slot></slot
    ></span>`;
	}
	renderTouchTarget() {
		return D`<span class="touch"></span>`;
	}
	renderFocusRing() {
		return D`<md-focus-ring
      part="focus-ring"
      for=${this.href ? "link" : "button"}></md-focus-ring>`;
	}
	renderRipple() {
		let e = !this.href && (this.disabled || this.softDisabled);
		return D`<md-ripple
      for=${this.href ? "link" : k}
      ?disabled="${e}"></md-ripple>`;
	}
	connectedCallback() {
		this.flipIcon = jt(this, this.flipIconInRtl), super.connectedCallback();
	}
};
B.shadowRootOptions = {
	mode: "open",
	delegatesFocus: !0
}, N([F({
	type: Boolean,
	attribute: "soft-disabled",
	reflect: !0
})], B.prototype, "softDisabled", void 0), N([F({
	type: Boolean,
	attribute: "flip-icon-in-rtl"
})], B.prototype, "flipIconInRtl", void 0), N([F()], B.prototype, "href", void 0), N([F()], B.prototype, "download", void 0), N([F()], B.prototype, "target", void 0), N([F({ attribute: "aria-label-selected" })], B.prototype, "ariaLabelSelected", void 0), N([F({ type: Boolean })], B.prototype, "toggle", void 0), N([F({
	type: Boolean,
	reflect: !0
})], B.prototype, "selected", void 0), N([He()], B.prototype, "flipIcon", void 0);
// node_modules/@material/web/iconbutton/internal/shared-styles.cssresult.js
var Wt = u`:host{display:inline-flex;outline:none;-webkit-tap-highlight-color:rgba(0,0,0,0);height:var(--_container-height);width:var(--_container-width);justify-content:center}:host([touch-target=wrapper]){margin:max(0px,(48px - var(--_container-height))/2) max(0px,(48px - var(--_container-width))/2)}md-focus-ring{--md-focus-ring-shape-start-start: var(--_container-shape-start-start);--md-focus-ring-shape-start-end: var(--_container-shape-start-end);--md-focus-ring-shape-end-end: var(--_container-shape-end-end);--md-focus-ring-shape-end-start: var(--_container-shape-end-start)}:host(:is([disabled],[soft-disabled])){pointer-events:none}.icon-button{place-items:center;background:none;border:none;box-sizing:border-box;cursor:pointer;display:flex;place-content:center;outline:none;padding:0;position:relative;text-decoration:none;user-select:none;z-index:0;flex:1;border-start-start-radius:var(--_container-shape-start-start);border-start-end-radius:var(--_container-shape-start-end);border-end-start-radius:var(--_container-shape-end-start);border-end-end-radius:var(--_container-shape-end-end)}.icon ::slotted(*){font-size:var(--_icon-size);height:var(--_icon-size);width:var(--_icon-size);font-weight:inherit}md-ripple{z-index:-1;border-start-start-radius:var(--_container-shape-start-start);border-start-end-radius:var(--_container-shape-start-end);border-end-start-radius:var(--_container-shape-end-start);border-end-end-radius:var(--_container-shape-end-end)}.flip-icon .icon{transform:scaleX(-1)}.icon{display:inline-flex}.link{display:grid;height:100%;outline:none;place-items:center;position:absolute;width:100%}.touch{position:absolute;height:max(48px,100%);width:max(48px,100%)}:host([touch-target=none]) .touch{display:none}@media(forced-colors: active){:host(:is([disabled],[soft-disabled])){--_disabled-icon-color: GrayText;--_disabled-icon-opacity: 1}}
`;
Wt.styleSheet;
// node_modules/@material/web/iconbutton/internal/standard-styles.cssresult.js
var Gt = u`:host{--_disabled-icon-color: var(--md-icon-button-disabled-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-icon-opacity: var(--md-icon-button-disabled-icon-opacity, 0.38);--_icon-size: var(--md-icon-button-icon-size, 24px);--_selected-focus-icon-color: var(--md-icon-button-selected-focus-icon-color, var(--md-sys-color-primary, #6750a4));--_selected-hover-icon-color: var(--md-icon-button-selected-hover-icon-color, var(--md-sys-color-primary, #6750a4));--_selected-hover-state-layer-color: var(--md-icon-button-selected-hover-state-layer-color, var(--md-sys-color-primary, #6750a4));--_selected-hover-state-layer-opacity: var(--md-icon-button-selected-hover-state-layer-opacity, 0.08);--_selected-icon-color: var(--md-icon-button-selected-icon-color, var(--md-sys-color-primary, #6750a4));--_selected-pressed-icon-color: var(--md-icon-button-selected-pressed-icon-color, var(--md-sys-color-primary, #6750a4));--_selected-pressed-state-layer-color: var(--md-icon-button-selected-pressed-state-layer-color, var(--md-sys-color-primary, #6750a4));--_selected-pressed-state-layer-opacity: var(--md-icon-button-selected-pressed-state-layer-opacity, 0.12);--_state-layer-height: var(--md-icon-button-state-layer-height, 40px);--_state-layer-shape: var(--md-icon-button-state-layer-shape, var(--md-sys-shape-corner-full, 9999px));--_state-layer-width: var(--md-icon-button-state-layer-width, 40px);--_focus-icon-color: var(--md-icon-button-focus-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_hover-icon-color: var(--md-icon-button-hover-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_hover-state-layer-color: var(--md-icon-button-hover-state-layer-color, var(--md-sys-color-on-surface-variant, #49454f));--_hover-state-layer-opacity: var(--md-icon-button-hover-state-layer-opacity, 0.08);--_icon-color: var(--md-icon-button-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_pressed-icon-color: var(--md-icon-button-pressed-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_pressed-state-layer-color: var(--md-icon-button-pressed-state-layer-color, var(--md-sys-color-on-surface-variant, #49454f));--_pressed-state-layer-opacity: var(--md-icon-button-pressed-state-layer-opacity, 0.12);--_container-shape-start-start: 0;--_container-shape-start-end: 0;--_container-shape-end-end: 0;--_container-shape-end-start: 0;--_container-height: 0;--_container-width: 0;height:var(--_state-layer-height);width:var(--_state-layer-width)}:host([touch-target=wrapper]){margin:max(0px,(48px - var(--_state-layer-height))/2) max(0px,(48px - var(--_state-layer-width))/2)}md-focus-ring{--md-focus-ring-shape-start-start: var(--_state-layer-shape);--md-focus-ring-shape-start-end: var(--_state-layer-shape);--md-focus-ring-shape-end-end: var(--_state-layer-shape);--md-focus-ring-shape-end-start: var(--_state-layer-shape)}.standard{background-color:rgba(0,0,0,0);color:var(--_icon-color);--md-ripple-hover-color: var(--_hover-state-layer-color);--md-ripple-hover-opacity: var(--_hover-state-layer-opacity);--md-ripple-pressed-color: var(--_pressed-state-layer-color);--md-ripple-pressed-opacity: var(--_pressed-state-layer-opacity)}.standard:hover{color:var(--_hover-icon-color)}.standard:focus{color:var(--_focus-icon-color)}.standard:active{color:var(--_pressed-icon-color)}.standard:is(:disabled,[aria-disabled=true]){color:var(--_disabled-icon-color)}md-ripple{border-radius:var(--_state-layer-shape)}.standard:is(:disabled,[aria-disabled=true]){opacity:var(--_disabled-icon-opacity)}.selected:not(:disabled,[aria-disabled=true]){color:var(--_selected-icon-color)}.selected:not(:disabled,[aria-disabled=true]):hover{color:var(--_selected-hover-icon-color)}.selected:not(:disabled,[aria-disabled=true]):focus{color:var(--_selected-focus-icon-color)}.selected:not(:disabled,[aria-disabled=true]):active{color:var(--_selected-pressed-icon-color)}.selected{--md-ripple-hover-color: var(--_selected-hover-state-layer-color);--md-ripple-hover-opacity: var(--_selected-hover-state-layer-opacity);--md-ripple-pressed-color: var(--_selected-pressed-state-layer-color);--md-ripple-pressed-opacity: var(--_selected-pressed-state-layer-opacity)}
`;
Gt.styleSheet;
// node_modules/@material/web/iconbutton/icon-button.js
var Kt = class extends B {
	getRenderClasses() {
		return {
			...super.getRenderClasses(),
			standard: !0
		};
	}
};
Kt.styles = [Wt, Gt], Kt = N([P("md-icon-button")], Kt);
// node_modules/@material/web/elevation/internal/elevation.js
var qt = class extends j {
	connectedCallback() {
		super.connectedCallback(), this.setAttribute("aria-hidden", "true");
	}
	render() {
		return D`<span class="shadow"></span>`;
	}
}, Jt = u`:host,.shadow,.shadow::before,.shadow::after{border-radius:inherit;inset:0;position:absolute;transition-duration:inherit;transition-property:inherit;transition-timing-function:inherit}:host{display:flex;pointer-events:none;transition-property:box-shadow,opacity}.shadow::before,.shadow::after{content:"";transition-property:box-shadow,opacity;--_level: var(--md-elevation-level, 0);--_shadow-color: var(--md-elevation-shadow-color, var(--md-sys-color-shadow, #000))}.shadow::before{box-shadow:0px calc(1px*(clamp(0,var(--_level),1) + clamp(0,var(--_level) - 3,1) + 2*clamp(0,var(--_level) - 4,1))) calc(1px*(2*clamp(0,var(--_level),1) + clamp(0,var(--_level) - 2,1) + clamp(0,var(--_level) - 4,1))) 0px var(--_shadow-color);opacity:.3}.shadow::after{box-shadow:0px calc(1px*(clamp(0,var(--_level),1) + clamp(0,var(--_level) - 1,1) + 2*clamp(0,var(--_level) - 2,3))) calc(1px*(3*clamp(0,var(--_level),2) + 2*clamp(0,var(--_level) - 2,3))) calc(1px*(clamp(0,var(--_level),4) + 2*clamp(0,var(--_level) - 4,1))) var(--_shadow-color);opacity:.15}
`;
Jt.styleSheet;
// node_modules/@material/web/elevation/elevation.js
var Yt = class extends qt {};
Yt.styles = [Jt], Yt = N([P("md-elevation")], Yt);
// node_modules/lit-html/directives/style-map.js
var Xt = "important", Zt = " !" + Xt, Qt = Le(class extends Re {
	constructor(e) {
		if (super(e), e.type !== Ie.ATTRIBUTE || e.name !== "style" || e.strings?.length > 2) throw Error("The `styleMap` directive must be used in the `style` attribute and must be the only part in the attribute.");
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
				let t = typeof r == "string" && r.endsWith(Zt);
				e.includes("-") || t ? n.setProperty(e, t ? r.slice(0, -11) : r, t ? Xt : "") : n[e] = r;
			}
		}
		return O;
	}
});
// node_modules/@material/web/list/internal/list-navigation-helpers.js
function $t(e, t = V) {
	let n = nn(e, t);
	return n && (n.tabIndex = 0, n.focus()), n;
}
function en(e, t = V) {
	let n = rn(e, t);
	return n && (n.tabIndex = 0, n.focus()), n;
}
function tn(e, t = V) {
	for (let n = 0; n < e.length; n++) {
		let r = e[n];
		if (r.tabIndex === 0 && t(r)) return {
			item: r,
			index: n
		};
	}
	return null;
}
function nn(e, t = V) {
	for (let n of e) if (t(n)) return n;
	return null;
}
function rn(e, t = V) {
	for (let n = e.length - 1; n >= 0; n--) {
		let r = e[n];
		if (t(r)) return r;
	}
	return null;
}
function an(e, t, n = V, r = !0) {
	for (let i = 1; i < e.length; i++) {
		let a = (i + t) % e.length;
		if (a < t && !r) return null;
		let o = e[a];
		if (n(o)) return o;
	}
	return e[t] ? e[t] : null;
}
function on(e, t, n = V, r = !0) {
	for (let i = 1; i < e.length; i++) {
		let a = (t - i + e.length) % e.length;
		if (a > t && !r) return null;
		let o = e[a];
		if (n(o)) return o;
	}
	return e[t] ? e[t] : null;
}
function sn(e, t, n = V, r = !0) {
	if (t) {
		let i = an(e, t.index, n, r);
		return i && (i.tabIndex = 0, i.focus()), i;
	}
	return $t(e, n);
}
function cn(e, t, n = V, r = !0) {
	if (t) {
		let i = on(e, t.index, n, r);
		return i && (i.tabIndex = 0, i.focus()), i;
	}
	return en(e, n);
}
function V(e) {
	return !e.disabled;
}
// node_modules/@material/web/list/internal/list-controller.js
var H = {
	ArrowDown: "ArrowDown",
	ArrowLeft: "ArrowLeft",
	ArrowUp: "ArrowUp",
	ArrowRight: "ArrowRight",
	Home: "Home",
	End: "End"
}, ln = class {
	constructor(e) {
		this.handleKeydown = (e) => {
			let t = e.key;
			if (e.defaultPrevented || !this.isNavigableKey(t)) return;
			let n = this.items;
			if (!n.length) return;
			let r = tn(n, this.isActivatable);
			e.preventDefault();
			let i = this.isRtl(), a = i ? H.ArrowRight : H.ArrowLeft, o = i ? H.ArrowLeft : H.ArrowRight, s = null;
			switch (t) {
				case H.ArrowDown:
				case o:
					s = sn(n, r, this.isActivatable, this.wrapNavigation());
					break;
				case H.ArrowUp:
				case a:
					s = cn(n, r, this.isActivatable, this.wrapNavigation());
					break;
				case H.Home:
					s = $t(n, this.isActivatable);
					break;
				case H.End: s = en(n, this.isActivatable);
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
			let n = nn(e, this.isActivatable);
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
		let e = this.items, t = tn(e, this.isActivatable);
		return t && (t.item.tabIndex = -1), sn(e, t, this.isActivatable, this.wrapNavigation());
	}
	activatePreviousItem() {
		let e = this.items, t = tn(e, this.isActivatable);
		return t && (t.item.tabIndex = -1), cn(e, t, this.isActivatable, this.wrapNavigation());
	}
};
// node_modules/@material/web/menu/internal/controllers/shared.js
function un(e, t) {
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
var dn = un, fn = {
	SPACE: "Space",
	ENTER: "Enter"
}, pn = {
	CLICK_SELECTION: "click-selection",
	KEYDOWN: "keydown"
}, mn = {
	ESCAPE: "Escape",
	SPACE: fn.SPACE,
	ENTER: fn.ENTER
};
function hn(e) {
	return Object.values(mn).some((t) => t === e);
}
function gn(e, t) {
	let n = new Event("md-contains", {
		bubbles: !0,
		composed: !0
	}), r = [], i = (e) => {
		r = e.composedPath();
	};
	return t.addEventListener("md-contains", i), e.dispatchEvent(n), t.removeEventListener("md-contains", i), r.length > 0;
}
var U = {
	NONE: "none",
	LIST_ROOT: "list-root",
	FIRST_ITEM: "first-item",
	LAST_ITEM: "last-item"
}, _n = {
	END_START: "end-start",
	END_END: "end-end",
	START_START: "start-start",
	START_END: "start-end"
}, vn = class {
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
		let ee = window.innerHeight - h.bottom, te = window.innerWidth - h.right;
		this.surfaceStylesInternal = {
			display: "block",
			opacity: "0"
		}, this.host.requestUpdate(), await this.host.updateComplete, e.popover && e.isConnected && e.showPopover();
		let g = e.getSurfacePositionClientRect ? e.getSurfacePositionClientRect() : e.getBoundingClientRect(), _ = t.getSurfacePositionClientRect ? t.getSurfacePositionClientRect() : t.getBoundingClientRect(), [ne, re] = d.split("-"), [ie, v] = u.split("-"), y = getComputedStyle(e).direction === "ltr", { blockInset: b, blockOutOfBoundsCorrection: x, surfaceBlockProperty: S } = this.calculateBlock({
			surfaceRect: g,
			anchorRect: _,
			anchorBlock: ie,
			surfaceBlock: ne,
			yOffset: o,
			positioning: i,
			windowInnerHeight: p,
			blockScrollbarHeight: ee
		});
		if (x && !s) {
			let e = ne === "start" ? "end" : "start", t = ie === "start" ? "end" : "start", n = this.calculateBlock({
				surfaceRect: g,
				anchorRect: _,
				anchorBlock: t,
				surfaceBlock: e,
				yOffset: o,
				positioning: i,
				windowInnerHeight: p,
				blockScrollbarHeight: ee
			});
			x > n.blockOutOfBoundsCorrection && (b = n.blockInset, x = n.blockOutOfBoundsCorrection, S = n.surfaceBlockProperty);
		}
		let { inlineInset: ae, inlineOutOfBoundsCorrection: C, surfaceInlineProperty: oe } = this.calculateInline({
			surfaceRect: g,
			anchorRect: _,
			anchorInline: v,
			surfaceInline: re,
			xOffset: a,
			positioning: i,
			isLTR: y,
			windowInnerWidth: f,
			inlineScrollbarWidth: te
		});
		if (C && !c) {
			let e = re === "start" ? "end" : "start", t = v === "start" ? "end" : "start", n = this.calculateInline({
				surfaceRect: g,
				anchorRect: _,
				anchorInline: t,
				surfaceInline: e,
				xOffset: a,
				positioning: i,
				isLTR: y,
				windowInnerWidth: f,
				inlineScrollbarWidth: te
			});
			Math.abs(C) > Math.abs(n.inlineOutOfBoundsCorrection) && (ae = n.inlineInset, C = n.inlineOutOfBoundsCorrection, oe = n.surfaceInlineProperty);
		}
		l === "move" && (b -= x, ae -= C), this.surfaceStylesInternal = {
			display: "block",
			opacity: "1",
			[S]: `${b}px`,
			[oe]: `${ae}px`
		}, l === "resize" && (x && (this.surfaceStylesInternal.height = `${g.height - x}px`), C && (this.surfaceStylesInternal.width = `${g.width - C}px`)), this.host.requestUpdate();
	}
	calculateBlock(e) {
		let { surfaceRect: t, anchorRect: n, anchorBlock: r, surfaceBlock: i, yOffset: a, positioning: o, windowInnerHeight: s, blockScrollbarHeight: c } = e, l = +(o === "fixed" || o === "document"), u = +(o === "document"), d = +(i === "start"), f = +(i === "end"), p = (r === i ? 0 : 1) * n.height + a, m = d * n.top + f * (s - n.bottom - c), h = d * window.scrollY - f * window.scrollY, ee = Math.abs(Math.min(0, s - m - p - t.height));
		return {
			blockInset: l * m + u * h + p,
			blockOutOfBoundsCorrection: ee,
			surfaceBlockProperty: i === "start" ? "inset-block-start" : "inset-block-end"
		};
	}
	calculateInline(e) {
		let { isLTR: t, surfaceInline: n, anchorInline: r, anchorRect: i, surfaceRect: a, xOffset: o, positioning: s, windowInnerWidth: c, inlineScrollbarWidth: l } = e, u = +(s === "fixed" || s === "document"), d = +(s === "document"), f = +!!t, p = +!t, m = +(n === "start"), h = +(n === "end"), ee = (r === n ? 0 : 1) * i.width + o, te = m * i.left + h * (c - i.right - l), g = m * (c - i.right - l) + h * i.left, _ = f * te + p * g, ne = m * window.scrollX - h * window.scrollX, re = h * window.scrollX - m * window.scrollX, ie = f * ne + p * re, v = Math.abs(Math.min(0, c - _ - ee - a.width)), y = u * _ + ee + d * ie, b = n === "start" ? "inset-inline-start" : "inset-inline-end";
		return (s === "document" || s === "fixed") && (b = n === "start" && t || n === "end" && !t ? "left" : "right"), {
			inlineInset: y,
			inlineOutOfBoundsCorrection: v,
			surfaceInlineProperty: b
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
}, W = {
	INDEX: 0,
	ITEM: 1,
	TEXT: 2
}, yn = class {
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
		]), this.lastActiveRecord = this.typeaheadRecords.find((e) => e[W.ITEM].tabIndex === 0) ?? null, this.lastActiveRecord && (this.lastActiveRecord[W.ITEM].tabIndex = -1), this.typeahead(e)));
	}
	typeahead(e) {
		if (e.defaultPrevented) return;
		if (clearTimeout(this.cancelTypeaheadTimeout), e.code === "Enter" || e.code.startsWith("Arrow") || e.code === "Escape") {
			this.endTypeahead(), this.lastActiveRecord && (this.lastActiveRecord[W.ITEM].tabIndex = -1);
			return;
		}
		e.code === "Space" && e.preventDefault(), this.cancelTypeaheadTimeout = setTimeout(this.endTypeahead, this.getProperties().typeaheadBufferTime), this.typaheadBuffer += e.key.toLowerCase();
		let t = this.lastActiveRecord ? this.lastActiveRecord[W.INDEX] : -1, n = this.typeaheadRecords.length, r = (e) => (e[W.INDEX] + n - t) % n, i = this.typeaheadRecords.filter((e) => !e[W.ITEM].disabled && e[W.TEXT].startsWith(this.typaheadBuffer)).sort((e, t) => r(e) - r(t));
		if (i.length === 0) {
			clearTimeout(this.cancelTypeaheadTimeout), this.lastActiveRecord && (this.lastActiveRecord[W.ITEM].tabIndex = -1), this.endTypeahead();
			return;
		}
		let a = this.typaheadBuffer.length === 1, o;
		o = this.lastActiveRecord === i[0] && a ? i[1] ?? i[0] : i[0], this.lastActiveRecord && (this.lastActiveRecord[W.ITEM].tabIndex = -1), this.lastActiveRecord = o, o[W.ITEM].tabIndex = 0, o[W.ITEM].focus();
	}
}, bn = /* @__PURE__ */ new Set([
	H.ArrowDown,
	H.ArrowUp,
	H.Home,
	H.End
]), xn = /* @__PURE__ */ new Set([
	H.ArrowLeft,
	H.ArrowRight,
	...bn
]);
function Sn(e = document) {
	let t = e.activeElement;
	for (; t && t?.shadowRoot?.activeElement;) t = t.shadowRoot.activeElement;
	return t;
}
var G = class extends j {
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
		super(), this.anchor = "", this.positioning = "absolute", this.quick = !1, this.hasOverflow = !1, this.open = !1, this.xOffset = 0, this.yOffset = 0, this.noHorizontalFlip = !1, this.noVerticalFlip = !1, this.typeaheadDelay = 200, this.anchorCorner = _n.END_START, this.menuCorner = _n.START_START, this.stayOpenOnOutsideClick = !1, this.stayOpenOnFocusout = !1, this.skipRestoreFocus = !1, this.defaultFocus = U.FIRST_ITEM, this.noNavigationWrap = !1, this.typeaheadActive = !0, this.isSubmenu = !1, this.pointerPath = [], this.isRepositioning = !1, this.openCloseAnimationSignal = nt(), this.listController = new ln({
			isItem: (e) => e.hasAttribute("md-menu-item"),
			getPossibleItems: () => this.slotItems,
			isRtl: () => getComputedStyle(this).direction === "rtl",
			deactivateItem: (e) => {
				e.selected = !1, e.tabIndex = -1;
			},
			activateItem: (e) => {
				e.selected = !0, e.tabIndex = 0;
			},
			isNavigableKey: (e) => this.isSubmenu ? e === (getComputedStyle(this).direction === "rtl" ? H.ArrowLeft : H.ArrowRight) || bn.has(e) : xn.has(e),
			wrapNavigation: () => !this.noNavigationWrap
		}), this.lastFocusedElement = null, this.typeaheadController = new yn(() => ({
			getItems: () => this.items,
			typeaheadBufferTime: this.typeaheadDelay,
			active: this.typeaheadActive
		})), this.currentAnchorElement = null, this.internals = this.attachInternals(), this.menuPositionController = new vn(this, () => ({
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
				if (gn(e.relatedTarget, this) || this.pointerPath.length !== 0 && gn(e.relatedTarget, t)) return;
			} else if (this.pointerPath.includes(this)) return;
			let n = this.skipRestoreFocus;
			this.skipRestoreFocus = !0, this.close(), await this.updateComplete, this.skipRestoreFocus = n;
		}, this.onOpened = async () => {
			this.lastFocusedElement = Sn();
			let e = this.items, t = tn(e);
			t && this.defaultFocus !== U.NONE && (t.item.tabIndex = -1);
			let n = !this.quick;
			switch (this.quick ? this.dispatchEvent(new Event("opening")) : n = !!await this.animateOpen(), this.defaultFocus) {
				case U.FIRST_ITEM:
					let t = nn(e);
					t && (t.tabIndex = 0, t.focus(), await t.updateComplete);
					break;
				case U.LAST_ITEM:
					let n = rn(e);
					n && (n.tabIndex = 0, n.focus(), await n.updateComplete);
					break;
				case U.LIST_ROOT:
					this.focus();
					break;
				default:
				case U.NONE:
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
		return D`
      <div
        class="menu ${tt(this.getSurfaceClasses())}"
        style=${Qt(this.menuPositionController.surfaceStyles)}
        popover=${this.positioning === "popover" ? "manual" : k}>
        ${this.renderElevation()}
        <div class="items">
          <div class="item-padding"> ${this.renderMenuItems()} </div>
        </div>
      </div>
    `;
	}
	renderMenuItems() {
		return D`<slot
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
		return D`<md-elevation part="elevation"></md-elevation>`;
	}
	getSurfaceClasses() {
		return {
			open: this.open,
			fixed: this.positioning === "fixed",
			"has-overflow": this.hasOverflow
		};
	}
	captureKeydown(e) {
		e.target === this && !e.defaultPrevented && hn(e.code) && (e.preventDefault(), this.close()), this.typeaheadController.onKeydown(e);
	}
	async animateOpen() {
		let e = this.surfaceEl, t = this.slotEl;
		if (!e || !t) return !0;
		let n = this.openDirection;
		this.dispatchEvent(new Event("opening")), e.classList.toggle("animating", !0);
		let r = this.openCloseAnimationSignal.start(), i = e.offsetHeight, a = n === "UP", o = this.items, s = 250 / o.length, c = e.animate([{ height: "0px" }, { height: `${i}px` }], {
			duration: 500,
			easing: R.EMPHASIZED
		}), l = t.animate([{ transform: a ? `translateY(-${i}px)` : "" }, { transform: "" }], {
			duration: 500,
			easing: R.EMPHASIZED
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
			easing: R.EMPHASIZED_ACCELERATE
		}), u = r.animate([{ transform: "" }, { transform: i ? `translateY(-${o * .65}px)` : "" }], {
			duration: 150,
			easing: R.EMPHASIZED_ACCELERATE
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
N([I(".menu")], G.prototype, "surfaceEl", void 0), N([I("slot")], G.prototype, "slotEl", void 0), N([F()], G.prototype, "anchor", void 0), N([F()], G.prototype, "positioning", void 0), N([F({ type: Boolean })], G.prototype, "quick", void 0), N([F({
	type: Boolean,
	attribute: "has-overflow"
})], G.prototype, "hasOverflow", void 0), N([F({
	type: Boolean,
	reflect: !0
})], G.prototype, "open", void 0), N([F({
	type: Number,
	attribute: "x-offset"
})], G.prototype, "xOffset", void 0), N([F({
	type: Number,
	attribute: "y-offset"
})], G.prototype, "yOffset", void 0), N([F({
	type: Boolean,
	attribute: "no-horizontal-flip"
})], G.prototype, "noHorizontalFlip", void 0), N([F({
	type: Boolean,
	attribute: "no-vertical-flip"
})], G.prototype, "noVerticalFlip", void 0), N([F({
	type: Number,
	attribute: "typeahead-delay"
})], G.prototype, "typeaheadDelay", void 0), N([F({ attribute: "anchor-corner" })], G.prototype, "anchorCorner", void 0), N([F({ attribute: "menu-corner" })], G.prototype, "menuCorner", void 0), N([F({
	type: Boolean,
	attribute: "stay-open-on-outside-click"
})], G.prototype, "stayOpenOnOutsideClick", void 0), N([F({
	type: Boolean,
	attribute: "stay-open-on-focusout"
})], G.prototype, "stayOpenOnFocusout", void 0), N([F({
	type: Boolean,
	attribute: "skip-restore-focus"
})], G.prototype, "skipRestoreFocus", void 0), N([F({ attribute: "default-focus" })], G.prototype, "defaultFocus", void 0), N([F({
	type: Boolean,
	attribute: "no-navigation-wrap"
})], G.prototype, "noNavigationWrap", void 0), N([L({ flatten: !0 })], G.prototype, "slotItems", void 0), N([He()], G.prototype, "typeaheadActive", void 0);
// node_modules/@material/web/menu/internal/menu-styles.cssresult.js
var Cn = u`:host{--md-elevation-level: var(--md-menu-container-elevation, 2);--md-elevation-shadow-color: var(--md-menu-container-shadow-color, var(--md-sys-color-shadow, #000));min-width:112px;color:unset;display:contents}md-focus-ring{--md-focus-ring-shape: var(--md-menu-container-shape, var(--md-sys-shape-corner-extra-small, 4px))}.menu{border-radius:var(--md-menu-container-shape, var(--md-sys-shape-corner-extra-small, 4px));display:none;inset:auto;border:none;padding:0px;overflow:visible;background-color:rgba(0,0,0,0);color:inherit;opacity:0;z-index:20;position:absolute;user-select:none;max-height:inherit;height:inherit;min-width:inherit;max-width:inherit;scrollbar-width:inherit}.menu::backdrop{display:none}.fixed{position:fixed}.items{display:block;list-style-type:none;margin:0;outline:none;box-sizing:border-box;background-color:var(--md-menu-container-color, var(--md-sys-color-surface-container, #f3edf7));height:inherit;max-height:inherit;overflow:auto;min-width:inherit;max-width:inherit;border-radius:inherit;scrollbar-width:inherit}.item-padding{padding-block:var(--md-menu-top-space, 8px) var(--md-menu-bottom-space, 8px)}.has-overflow:not([popover]) .items{overflow:visible}.has-overflow.animating .items,.animating .items{overflow:hidden}.has-overflow.animating .items{pointer-events:none}.animating ::slotted(.md-menu-hidden){opacity:0}slot{display:block;height:inherit;max-height:inherit}::slotted(:is(md-divider,[role=separator])){margin:8px 0}@media(forced-colors: active){.menu{border-style:solid;border-color:CanvasText;border-width:1px}}
`;
Cn.styleSheet;
// node_modules/@material/web/menu/menu.js
var wn = class extends G {};
wn.styles = [Cn], wn = N([P("md-menu")], wn);
// node_modules/@material/web/labs/item/internal/item.js
var Tn = class extends j {
	constructor() {
		super(...arguments), this.multiline = !1;
	}
	render() {
		return D`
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
		for (let n of this.textSlots) if (En(n) && (t += 1), t > 1) {
			e = !0;
			break;
		}
		this.multiline = e;
	}
};
N([F({
	type: Boolean,
	reflect: !0
})], Tn.prototype, "multiline", void 0), N([Ge(".text slot")], Tn.prototype, "textSlots", void 0);
function En(e) {
	for (let t of e.assignedNodes({ flatten: !0 })) {
		let e = t.nodeType === Node.ELEMENT_NODE, n = t.nodeType === Node.TEXT_NODE && t.textContent?.match(/\S/);
		if (e || n) return !0;
	}
	return !1;
}
// node_modules/@material/web/labs/item/internal/item-styles.cssresult.js
var Dn = u`:host{color:var(--md-sys-color-on-surface, #1d1b20);font-family:var(--md-sys-typescale-body-large-font, var(--md-ref-typeface-plain, Roboto));font-size:var(--md-sys-typescale-body-large-size, 1rem);font-weight:var(--md-sys-typescale-body-large-weight, var(--md-ref-typeface-weight-regular, 400));line-height:var(--md-sys-typescale-body-large-line-height, 1.5rem);align-items:center;box-sizing:border-box;display:flex;gap:16px;min-height:56px;overflow:hidden;padding:12px 16px;position:relative;text-overflow:ellipsis}:host([multiline]){min-height:72px}[name=overline]{color:var(--md-sys-color-on-surface-variant, #49454f);font-family:var(--md-sys-typescale-label-small-font, var(--md-ref-typeface-plain, Roboto));font-size:var(--md-sys-typescale-label-small-size, 0.6875rem);font-weight:var(--md-sys-typescale-label-small-weight, var(--md-ref-typeface-weight-medium, 500));line-height:var(--md-sys-typescale-label-small-line-height, 1rem)}[name=supporting-text]{color:var(--md-sys-color-on-surface-variant, #49454f);font-family:var(--md-sys-typescale-body-medium-font, var(--md-ref-typeface-plain, Roboto));font-size:var(--md-sys-typescale-body-medium-size, 0.875rem);font-weight:var(--md-sys-typescale-body-medium-weight, var(--md-ref-typeface-weight-regular, 400));line-height:var(--md-sys-typescale-body-medium-line-height, 1.25rem)}[name=trailing-supporting-text]{color:var(--md-sys-color-on-surface-variant, #49454f);font-family:var(--md-sys-typescale-label-small-font, var(--md-ref-typeface-plain, Roboto));font-size:var(--md-sys-typescale-label-small-size, 0.6875rem);font-weight:var(--md-sys-typescale-label-small-weight, var(--md-ref-typeface-weight-medium, 500));line-height:var(--md-sys-typescale-label-small-line-height, 1rem)}[name=container]::slotted(*){inset:0;position:absolute}.default-slot{display:inline}.default-slot,.text ::slotted(*){overflow:hidden;text-overflow:ellipsis}.text{display:flex;flex:1;flex-direction:column;overflow:hidden}
`;
Dn.styleSheet;
// node_modules/@material/web/labs/item/item.js
var On = class extends Tn {};
On.styles = [Dn], On = N([P("md-item")], On);
// node_modules/@material/web/menu/internal/controllers/menuItemController.js
var kn = class {
	constructor(e, t) {
		this.host = e, this.internalTypeaheadText = null, this.onClick = () => {
			this.host.keepOpen || this.host.dispatchEvent(dn(this.host, { kind: pn.CLICK_SELECTION }));
		}, this.onKeydown = (e) => {
			if (this.host.href && e.code === "Enter") {
				let e = this.getInteractiveElement();
				e instanceof HTMLAnchorElement && e.click();
			}
			if (e.defaultPrevented) return;
			let t = e.code;
			this.host.keepOpen && t !== "Escape" || hn(t) && (e.preventDefault(), this.host.dispatchEvent(dn(this.host, {
				kind: pn.KEYDOWN,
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
}, An = Dt(j), K = class extends An {
	constructor() {
		super(...arguments), this.disabled = !1, this.type = "menuitem", this.href = "", this.target = "", this.keepOpen = !1, this.selected = !1, this.menuItemController = new kn(this, {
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
		return this.renderListItem(D`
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
				n = yt`a`;
				break;
			case "button":
				n = yt`button`;
				break;
			default:
			case "li": n = yt`li`;
		}
		let r = t && this.target ? this.target : k;
		return xt`
      <${n}
        id="item"
        tabindex=${this.disabled && !t ? -1 : 0}
        role=${this.menuItemController.role}
        aria-label=${this.ariaLabel || k}
        aria-selected=${this.ariaSelected || k}
        aria-checked=${this.ariaChecked || k}
        aria-expanded=${this.ariaExpanded || k}
        aria-haspopup=${this.ariaHasPopup || k}
        class="list-item ${tt(this.getRenderClasses())}"
        href=${this.href || k}
        target=${r}
        @click=${this.menuItemController.onClick}
        @keydown=${this.menuItemController.onKeydown}
      >${e}</${n}>
    `;
	}
	renderRipple() {
		return D` <md-ripple
      part="ripple"
      for="item"
      ?disabled=${this.disabled}></md-ripple>`;
	}
	renderFocusRing() {
		return D` <md-focus-ring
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
		return D`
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
K.shadowRootOptions = {
	...j.shadowRootOptions,
	delegatesFocus: !0
}, N([F({
	type: Boolean,
	reflect: !0
})], K.prototype, "disabled", void 0), N([F()], K.prototype, "type", void 0), N([F()], K.prototype, "href", void 0), N([F()], K.prototype, "target", void 0), N([F({
	type: Boolean,
	attribute: "keep-open"
})], K.prototype, "keepOpen", void 0), N([F({ type: Boolean })], K.prototype, "selected", void 0), N([I(".list-item")], K.prototype, "listItemRoot", void 0), N([L({ slot: "headline" })], K.prototype, "headlineElements", void 0), N([L({ slot: "supporting-text" })], K.prototype, "supportingTextElements", void 0), N([Ke({ slot: "" })], K.prototype, "defaultElements", void 0), N([F({ attribute: "typeahead-text" })], K.prototype, "typeaheadText", null);
// node_modules/@material/web/menu/internal/menuitem/menu-item-styles.cssresult.js
var jn = u`:host{display:flex;gap:16px;--md-ripple-hover-color: var(--md-menu-item-hover-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--md-ripple-hover-opacity: var(--md-menu-item-hover-state-layer-opacity, 0.08);--md-ripple-pressed-color: var(--md-menu-item-pressed-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--md-ripple-pressed-opacity: var(--md-menu-item-pressed-state-layer-opacity, 0.12)}:host([disabled]){opacity:var(--md-menu-item-disabled-opacity, 0.3);pointer-events:none}md-focus-ring{z-index:1;--md-focus-ring-shape: 8px}a,button,li{background:none;border:none;padding:0;margin:0;text-align:unset;text-decoration:none}.list-item{border-radius:inherit;display:flex;flex:1;gap:inherit;max-width:inherit;min-width:inherit;outline:none;-webkit-tap-highlight-color:rgba(0,0,0,0)}.list-item:not(.disabled){cursor:pointer}[slot=container]{pointer-events:none}md-ripple{border-radius:inherit}md-item{border-radius:inherit;flex:1;color:var(--md-menu-item-label-text-color, var(--md-sys-color-on-surface, #1d1b20));font-family:var(--md-menu-item-label-text-font, var(--md-sys-typescale-body-large-font, var(--md-ref-typeface-plain, Roboto)));font-size:var(--md-menu-item-label-text-size, var(--md-sys-typescale-body-large-size, 1rem));line-height:var(--md-menu-item-label-text-line-height, var(--md-sys-typescale-body-large-line-height, 1.5rem));font-weight:var(--md-menu-item-label-text-weight, var(--md-sys-typescale-body-large-weight, var(--md-ref-typeface-weight-regular, 400)));min-height:var(--md-menu-item-one-line-container-height, 56px);padding-top:var(--md-menu-item-top-space, 12px);padding-bottom:var(--md-menu-item-bottom-space, 12px);padding-inline-start:var(--md-menu-item-leading-space, 16px);padding-inline-end:var(--md-menu-item-trailing-space, 16px);gap:inherit}md-item[multiline]{min-height:var(--md-menu-item-two-line-container-height, 72px)}[slot=supporting-text]{color:var(--md-menu-item-supporting-text-color, var(--md-sys-color-on-surface-variant, #49454f));font-family:var(--md-menu-item-supporting-text-font, var(--md-sys-typescale-body-medium-font, var(--md-ref-typeface-plain, Roboto)));font-size:var(--md-menu-item-supporting-text-size, var(--md-sys-typescale-body-medium-size, 0.875rem));line-height:var(--md-menu-item-supporting-text-line-height, var(--md-sys-typescale-body-medium-line-height, 1.25rem));font-weight:var(--md-menu-item-supporting-text-weight, var(--md-sys-typescale-body-medium-weight, var(--md-ref-typeface-weight-regular, 400)))}[slot=trailing-supporting-text]{color:var(--md-menu-item-trailing-supporting-text-color, var(--md-sys-color-on-surface-variant, #49454f));font-family:var(--md-menu-item-trailing-supporting-text-font, var(--md-sys-typescale-label-small-font, var(--md-ref-typeface-plain, Roboto)));font-size:var(--md-menu-item-trailing-supporting-text-size, var(--md-sys-typescale-label-small-size, 0.6875rem));line-height:var(--md-menu-item-trailing-supporting-text-line-height, var(--md-sys-typescale-label-small-line-height, 1rem));font-weight:var(--md-menu-item-trailing-supporting-text-weight, var(--md-sys-typescale-label-small-weight, var(--md-ref-typeface-weight-medium, 500)))}:is([slot=start],[slot=end])::slotted(*){fill:currentColor}[slot=start]{color:var(--md-menu-item-leading-icon-color, var(--md-sys-color-on-surface-variant, #49454f))}[slot=end]{color:var(--md-menu-item-trailing-icon-color, var(--md-sys-color-on-surface-variant, #49454f))}.list-item{background-color:var(--md-menu-item-container-color, transparent)}.list-item.selected{background-color:var(--md-menu-item-selected-container-color, var(--md-sys-color-secondary-container, #e8def8))}.selected:not(.disabled) ::slotted(*){color:var(--md-menu-item-selected-label-text-color, var(--md-sys-color-on-secondary-container, #1d192b))}@media(forced-colors: active){:host([disabled]),:host([disabled]) slot{color:GrayText;opacity:1}.list-item{position:relative}.list-item.selected::before{content:"";position:absolute;inset:0;box-sizing:border-box;border-radius:inherit;pointer-events:none;border:3px double CanvasText}}
`;
jn.styleSheet;
// node_modules/@material/web/menu/menu-item.js
var Mn = class extends K {};
Mn.styles = [jn], Mn = N([P("md-menu-item")], Mn);
// node_modules/@material/web/divider/internal/divider.js
var Nn = class extends j {
	constructor() {
		super(...arguments), this.inset = !1, this.insetStart = !1, this.insetEnd = !1;
	}
};
N([F({
	type: Boolean,
	reflect: !0
})], Nn.prototype, "inset", void 0), N([F({
	type: Boolean,
	reflect: !0,
	attribute: "inset-start"
})], Nn.prototype, "insetStart", void 0), N([F({
	type: Boolean,
	reflect: !0,
	attribute: "inset-end"
})], Nn.prototype, "insetEnd", void 0);
// node_modules/@material/web/divider/internal/divider-styles.cssresult.js
var Pn = u`:host{box-sizing:border-box;color:var(--md-divider-color, var(--md-sys-color-outline-variant, #cac4d0));display:flex;height:var(--md-divider-thickness, 1px);width:100%}:host([inset]),:host([inset-start]){padding-inline-start:16px}:host([inset]),:host([inset-end]){padding-inline-end:16px}:host::before{background:currentColor;content:"";height:100%;width:100%}@media(forced-colors: active){:host::before{background:CanvasText}}
`;
Pn.styleSheet;
// node_modules/@material/web/divider/divider.js
var Fn = class extends Nn {};
Fn.styles = [Pn], Fn = N([P("md-divider")], Fn);
// src/nav.ts
function In(e) {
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
var Ln = {
	jobs: "Jobs",
	pains: "Pains",
	orgs: "Orgs"
}, Rn = u`
  .ico { width: 24px; height: 24px; flex: none; display: block; fill: currentColor; }
  md-icon-button svg { width: 24px; height: 24px; fill: currentColor; }
`, zn = class extends j {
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
		let e = this.mode !== "collapsed", t = D`<nav class="rail" aria-label="Sections">${D`<div class="header">
      ${this.mode === "modal" || this.canExpand ? D`<md-icon-button @click=${this.mode === "modal" ? this.close : this.toggle}
          aria-label=${this.mode === "collapsed" ? "Expand navigation" : this.mode === "modal" ? "Close navigation" : "Collapse navigation"}>
          ${M(ICON(this.mode === "collapsed" ? "menu" : "menu-open"))}</md-icon-button>` : k}
      ${e ? D`<span class="brand">UX Analytics</span>` : k}
    </div>`}<div class="items">${this.sections.map((t, n) => D`
      ${e ? D`<h2 class="section">${t.label}</h2>` : n ? D`<div class="gap"></div>` : k}
      ${t.items.map((t) => {
			let n = t.id === this.active;
			return D`<a href=${t.id === "overview" ? "/" : `/${t.id}`} class="item" aria-current=${n ? "page" : k}
            @click=${(e) => this.go(e, t.id)}>
          <span class="indicator"><md-focus-ring part="focus-ring"></md-focus-ring><md-ripple></md-ripple>
            ${M(ICON(t.icon, "", n))}${e ? D`<span class="label">${t.label}</span>` : k}</span>
          ${e ? k : D`<span class="label">${Ln[t.id] || t.label}</span>`}
        </a>`;
		})}`)}</div></nav>`;
		return this.mode === "modal" ? D`<div class="scrim" @click=${this.close}></div>
          <div class="modal" role="dialog" aria-modal="true" aria-label="Navigation" @keydown=${(e) => e.key === "Escape" && this.close()}>${t}</div>` : t;
	}
	static {
		this.styles = [Rn, u`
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
customElements.define("uxa-nav-rail", zn);
// src/legacy.ts
var q = () => window.uxa;
function Bn(e = location) {
	let [, t = "", n = ""] = e.pathname.match(/^\/([a-z-]*)\/?([\w-]*)/) || [], r = new URLSearchParams(e.search).get("persona");
	return {
		tab: t || "overview",
		scope: t === "personas" && n || r || "all"
	};
}
function Vn({ tab: e, scope: t }) {
	if (e === "personas" && t && t !== "all") return `/personas/${encodeURIComponent(t)}`;
	let n = e === "overview" ? "/" : `/${e}`;
	return t && t !== "all" ? `${n}?persona=${encodeURIComponent(t)}` : n;
}
// src/components/app-shell.ts
var Hn = [
	["large", "(min-width: 1200px)"],
	["expanded", "(min-width: 840px)"],
	["medium", "(min-width: 600px)"]
], Un = {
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
}, Wn = class extends j {
	constructor(...e) {
		super(...e), this.size = "large", this.view = Bn(), this.data = null, this.navOpen = !1, this.railExpanded = Un.get("uxa-rail", "expanded") === "expanded", this.scrolled = !1, this.themeMode = n.mode(), this.contrast = n.contrast(), this.firstRender = !0, this.popping = !1;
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
			this.size = Hn.find(([, e]) => matchMedia(e).matches)?.[0] ?? "compact", this.size !== "compact" && (this.navOpen = !1);
		};
		Hn.forEach(([, t]) => matchMedia(t).addEventListener("change", e)), e(), window.addEventListener("uxa:data", (e) => {
			this.data = e.detail;
		}), window.addEventListener("uxa:render", (e) => this.onRender(e.detail)), window.addEventListener("popstate", () => {
			let e = Bn();
			this.popping = !0, q()?.navigate(e.tab, e.scope), this.popping = !1;
		}), window.addEventListener("scroll", () => {
			this.scrolled = window.scrollY > 4;
		}, { passive: !0 });
		let t = q();
		t?.data() && (this.data = t.data(), this.onRender(t.state()));
	}
	onRender(e) {
		this.view = e;
		let t = q(), n = Vn({
			tab: e.tab,
			scope: e.scope === "all" || !t ? e.scope : t.slug(e.scope)
		});
		n !== location.pathname + location.search && (this.firstRender || this.popping ? history.replaceState(null, "", n) : history.pushState(null, "", n)), this.firstRender = !1;
		let r = In(!!this.data?.available.organizations).flatMap((e) => e.items).find((t) => t.id === e.tab);
		document.title = `${r ? r.label : "UX Analytics"} · UX Analytics`;
	}
	get railMode() {
		return this.size === "compact" ? "modal" : this.size === "large" && this.railExpanded ? "expanded" : "collapsed";
	}
	navigate(e, t = this.view.scope) {
		this.navOpen = !1, q()?.navigate(e, t), window.scrollTo(0, 0);
	}
	toggleRail() {
		this.size === "large" && (this.railExpanded = !this.railExpanded, Un.set("uxa-rail", this.railExpanded ? "expanded" : "collapsed"));
	}
	openMenu(e) {
		let t = this.renderRoot.querySelector(`#${e}`);
		t && (t.open = !t.open);
	}
	personaFilter() {
		let e = q(), t = this.data;
		if (!e || !t || !e.scoped(this.view.tab)) return k;
		let n = t.personas.find((e) => e.id === this.view.scope), r = (e) => this.navigate(this.view.tab, e);
		return D`<span class="anchor">
      <button id="persona-anchor" class="filter ${n ? "selected" : ""}" style=${n ? `--gc: var(--g${n.group.color})` : ""}
          aria-haspopup="menu" aria-label=${`Focus: ${n ? `${n.alias}, ${n.title}` : "All visitors"}. Change focus`} @click=${() => this.openMenu("persona-menu")}>
        <md-focus-ring></md-focus-ring><md-ripple></md-ripple>
        ${n ? D`<span class="av">${M(e.avatar(n, 24))}</span>` : M(ICON("users"))}
        <span class="filter-label">${n ? n.alias : "All visitors"}</span>${M(ICON("arrow-drop-down"))}
      </button>
      <md-menu id="persona-menu" anchor="persona-anchor" positioning="popover" anchor-corner="end-start" menu-corner="start-start">
        <md-menu-item ?selected=${this.view.scope === "all"} @click=${() => r("all")}>
          <span slot="start" class="av">${M(ICON("users"))}</span><div slot="headline">All visitors</div>
          <div slot="supporting-text">Every tab shows the whole audience</div></md-menu-item>
        <md-divider role="separator" tabindex="-1"></md-divider>
        ${t.personas.map((t) => D`<md-menu-item ?selected=${t.id === this.view.scope} @click=${() => r(t.id)}>
        <span slot="start" class="av">${M(e.avatar(t, 32))}</span>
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
		], r = (e) => D`<span slot="start" class="check">${e ? M(ICON("check")) : k}</span>`, i = e.find(([e]) => e === this.themeMode)[2];
		return D`<span class="anchor">
      <md-icon-button id="theme-anchor" aria-label="Theme and contrast" aria-haspopup="menu" @click=${() => this.openMenu("theme-menu")}>${M(ICON(i))}</md-icon-button>
      <md-menu id="theme-menu" anchor="theme-anchor" positioning="popover" anchor-corner="end-end" menu-corner="start-end">
        ${e.map(([e, t]) => D`<md-menu-item ?selected=${e === this.themeMode} @click=${() => {
			n.setMode(e), this.themeMode = e;
		}}>
          ${r(e === this.themeMode)}<div slot="headline">${t}</div></md-menu-item>`)}
        <md-divider role="separator" tabindex="-1"></md-divider>
        ${t.map(([e, t]) => D`<md-menu-item ?selected=${e === this.contrast} @click=${() => {
			n.setContrast(e), this.contrast = e;
		}}>
          ${r(e === this.contrast)}<div slot="headline">${t}</div></md-menu-item>`)}
      </md-menu></span>`;
	}
	render() {
		let e = this.railMode, t = this.data?.site.name;
		return D`
      <uxa-nav-rail class="nav" .sections=${In(!!this.data?.available.organizations)} .active=${this.view.tab} .mode=${e}
        ?open=${this.navOpen} ?can-expand=${this.size === "large"}
        @navigate=${(e) => this.navigate(e.detail)} @toggle=${this.toggleRail} @close=${() => {
			this.navOpen = !1;
		}}></uxa-nav-rail>
      <div class="body" data-rail=${e}>
        <header class="bar ${this.scrolled ? "scrolled" : ""}">
          ${e === "modal" ? D`<md-icon-button aria-label="Open navigation" @click=${() => {
			this.navOpen = !0;
		}}>${M(ICON("menu"))}</md-icon-button>` : k}
          <div class="title">${e === "modal" ? "UX Analytics" : t || "UX Analytics"}</div>
          <slot name="legend" class=${this.size === "large" ? "" : "hide"}></slot>
          ${this.personaFilter()}
          ${this.themeMenu()}
        </header>
        <slot name="content"></slot>
      </div>`;
	}
	static {
		this.styles = [Rn, u`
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
customElements.define("uxa-app-shell", Wn);
// src/views/ui.ts
var J = () => q().h, Y = (e) => e ? M(e) : k, X = (e, t = "", n = !1) => M(ICON(e, t, n)), Gn = class extends j {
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
	go(e, t) {
		q()?.navigate(e, t), window.scrollTo(0, 0);
	}
};
function Kn(e, t, n) {
	return D`<header class="m3-page-head">
    <div><h2 class="m3-headline">${e}</h2>${t ? D`<p class="m3-supporting">${t}</p>` : k}</div>
    ${n ? D`<div class="m3-page-trailing">${n}</div>` : k}
  </header>`;
}
function Z(e, t, n) {
	return D`<div class="m3-card-head"><span class="m3-icon-box">${X(e)}</span><h3>${t}</h3>${n ?? k}</div>`;
}
function qn(e, t = "") {
	return D`<div class="m3-stats ${t}">${e.map((e) => D`<div class="m3-stat">
    <div class="m3-stat-label">${X(e.icon)}<span>${e.label}</span></div>
    <div class="m3-stat-value">${e.value}</div>${Y(e.delta)}</div>`)}</div>`;
}
function Jn(e) {
	let t = e._persona;
	return t ? D`Focused on <strong>${t.alias}, ${t.title}</strong> ${Y(J().ev(t.claims.identity))}` : D`All visitors`;
}
// src/views/overview.ts
function Yn(e) {
	let t = e.trends.periods, n = J();
	if (!t || !t.current) return k;
	let r = t.current, i = t.previous, a = (e, t, r) => e == null || t == null ? n.delta(null) : n.delta(e - t, r, { points: !0 });
	return qn([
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
function Xn(e) {
	let t = J();
	return e.groups.map((n) => {
		let r = e.items.filter((e) => e.group === n.id);
		return r.length ? D`<section class="m3-card">${Z(n.icon, n.label)}
      <ul class="m3-list">${r.map((e) => D`<li class="m3-list-item">
        <span class="m3-lead tone-${e.tone}">${X(t.TONE_ICON[e.tone])}</span>
        <div class="m3-list-text"><div class="m3-list-headline">${e.title}</div>
          <div class="m3-list-supporting">${e.text} ${e.basis === "measured" ? k : Y(t.ev({
			basis: e.basis,
			confidence: e.confidence,
			why: ""
		}, { compact: !0 }))}</div></div>
      </li>`)}</ul></section>` : k;
	});
}
var Zn = class extends Gn {
	groupsPane(e) {
		let t = J(), n = window.uxa;
		return D`<section class="m3-card m3-pane">
      ${Z("users", "Persona groups")}
      <p class="m3-supporting">Choose a persona to focus every section on it.</p>
      ${e.groups.map((r) => D`<div class="m3-group" style="--gc:${t.gc(r)};--gshape:var(--md-shape-${t.gshape(r)})">
        <div class="m3-group-head"><span class="m3-swatch">${X(r.icon)}</span>
          <div class="m3-list-text"><div class="m3-list-headline">${r.label}</div><div class="m3-list-supporting">${t.pct(r.share)} of engaged visitors</div></div></div>
        <div class="m3-progress" role="img" aria-label=${`${t.pct(r.share)} of engaged visitors`}><span style="width:${100 * r.share}%"></span></div>
        <ul class="m3-list dense">${r.personas.map((r) => {
			let i = e.personas.find((e) => e.id === r);
			return D`<li><button class="m3-list-item interactive" data-scope=${i.id} style="--gc:${t.gc(i.group)}">
            <span class="m3-lead">${Y(n.avatar(i, 40))}</span>
            <span class="m3-list-text"><span class="m3-list-headline">${i.alias}</span><span class="m3-list-supporting">${i.title}</span></span>
            <span class="m3-trailing">${t.pct(i.share)}</span></button></li>`;
		})}</ul></div>`)}
    </section>`;
	}
	personaBanner(e) {
		let t = J(), n = window.uxa;
		return D`<section class="m3-card m3-hero" style="--gc:${t.gc(e.group)}">
      ${Y(n.avatar(e, 72))}
      <div class="m3-hero-text"><h3 class="m3-title-large">${e.alias}, ${e.title} ${Y(t.ev(e.claims.identity))}</h3>
        <p class="m3-supporting">${X(e.group.icon, "sm")} ${e.group.label}, ${t.num(e.visitors)} visitors, ${t.pct(e.share)} of engaged visitors</p>
        <p>${e.summary}</p>
        <div class="m3-actions"><md-filled-tonal-button @click=${() => this.go("personas")}>Open persona</md-filled-tonal-button>
          <md-text-button @click=${() => this.go("overview", "all")}>Show all visitors</md-text-button></div></div>
    </section>`;
	}
	render() {
		let e = this.data;
		if (!e) return k;
		let t = e._persona, n = e.trends.periods.days || 30;
		return D`
      ${Kn("Overview", D`${Jn(e)} · last ${n} days compared with the ${n} days before`)}
      ${t ? this.personaBanner(t) : k}
      ${Yn(e)}
      <div class="m3-feed ${t ? "single" : ""}">
        <div class="m3-feed-main">${Xn(e.insights)}</div>
        ${t ? k : D`<aside class="m3-feed-side" aria-label="Persona groups">${this.groupsPane(e)}</aside>`}
      </div>
      <h3 class="m3-section-title">Who they are</h3>
      ${Y(J().whoCards(e, t))}`;
	}
};
customElements.define("uxa-overview", Zn);
// node_modules/@material/web/labs/behaviors/focusable.js
var Qn = Symbol("isFocusable"), $n = Symbol("privateIsFocusable"), er = Symbol("externalTabIndex"), tr = Symbol("isUpdatingTabIndex"), nr = Symbol("updateTabIndex");
function rr(e) {
	var t, n, r;
	class i extends e {
		constructor() {
			super(...arguments), this[t] = !0, this[n] = null, this[r] = !1;
		}
		get [Qn]() {
			return this[$n];
		}
		set [Qn](e) {
			this[Qn] !== e && (this[$n] = e, this[nr]());
		}
		connectedCallback() {
			super.connectedCallback(), this[nr]();
		}
		attributeChangedCallback(e, t, n) {
			e === "tabindex" ? (this.requestUpdate("tabIndex", Number(t ?? -1)), this[tr] || (this.hasAttribute("tabindex") ? this[er] = this.tabIndex : (this[er] = null, this[nr]()))) : super.attributeChangedCallback(e, t, n);
		}
		[(t = $n, n = er, r = tr, nr)]() {
			let e = this[Qn] ? 0 : -1, t = this[er] ?? e;
			this[tr] = !0, this.tabIndex = t, this[tr] = !1;
		}
	}
	return N([F({ noAccessor: !0 })], i.prototype, "tabIndex", void 0), i;
}
// node_modules/@material/web/tabs/internal/tab.js
var ir = Symbol("animateIndicator"), ar = rr(j), Q = class extends ar {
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
		let e = D`<div class="indicator"></div>`;
		return D`<div
      class="button"
      role="presentation"
      @click=${this.handleContentClick}>
      <md-focus-ring part="focus-ring" inward .control=${this}></md-focus-ring>
      <md-elevation part="elevation"></md-elevation>
      <md-ripple .control=${this}></md-ripple>
      <div
        class="content ${tt(this.getContentClasses())}"
        role="presentation">
        <slot name="icon" @slotchange=${this.handleIconSlotChange}></slot>
        <slot @slotchange=${this.handleSlotChange}></slot>
        ${this.fullWidthIndicator ? k : e}
      </div>
      ${this.fullWidthIndicator ? e : k}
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
	[ir](e) {
		if (!this.indicator) return;
		this.indicator.getAnimations().forEach((e) => {
			e.cancel();
		});
		let t = this.getKeyframes(e);
		t !== null && this.indicator.animate(t, {
			duration: 250,
			easing: R.EMPHASIZED
		});
	}
	getKeyframes(e) {
		let t = or();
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
N([F({
	type: Boolean,
	reflect: !0,
	attribute: "md-tab"
})], Q.prototype, "isTab", void 0), N([F({
	type: Boolean,
	reflect: !0
})], Q.prototype, "active", void 0), N([F({ type: Boolean })], Q.prototype, "selected", null), N([F({
	type: Boolean,
	attribute: "has-icon"
})], Q.prototype, "hasIcon", void 0), N([F({
	type: Boolean,
	attribute: "icon-only"
})], Q.prototype, "iconOnly", void 0), N([I(".indicator")], Q.prototype, "indicator", void 0), N([He()], Q.prototype, "fullWidthIndicator", void 0), N([Ke({ flatten: !0 })], Q.prototype, "assignedDefaultNodes", void 0), N([L({
	slot: "icon",
	flatten: !0
})], Q.prototype, "assignedIcons", void 0);
function or() {
	return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
// node_modules/@material/web/tabs/internal/tabs.js
var sr = class extends j {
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
		return D`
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
		await 0, e.defaultPrevented || !cr(t) || t.active || this.activateTab(t);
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
				e[ir](n);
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
N([L({
	flatten: !0,
	selector: "[md-tab]"
})], sr.prototype, "tabs", void 0), N([F({
	type: Number,
	attribute: "active-tab-index"
})], sr.prototype, "activeTabIndex", null), N([F({
	type: Boolean,
	attribute: "auto-activate"
})], sr.prototype, "autoActivate", void 0), N([I(".tabs")], sr.prototype, "tabsScrollerElement", void 0), N([I("slot")], sr.prototype, "slotElement", void 0);
function cr(e) {
	return e instanceof HTMLElement && e.hasAttribute("md-tab");
}
// node_modules/@material/web/tabs/internal/tabs-styles.cssresult.js
var lr = u`:host{box-sizing:border-box;display:flex;flex-direction:column;overflow:auto;scroll-behavior:smooth;scrollbar-width:none;position:relative}:host([hidden]){display:none}:host::-webkit-scrollbar{display:none}.tabs{align-items:end;display:flex;height:100%;overflow:inherit;scroll-behavior:inherit;scrollbar-width:inherit;justify-content:space-between;width:100%}::slotted(*){flex:1}::slotted([active]){z-index:1}
`;
lr.styleSheet;
// node_modules/@material/web/tabs/tabs.js
var ur = class extends sr {};
ur.styles = [lr], ur = N([P("md-tabs")], ur);
// node_modules/@material/web/tabs/internal/secondary-tab.js
var dr = class extends Q {
	constructor() {
		super(...arguments), this.fullWidthIndicator = !0;
	}
}, fr = u`:host{--_active-indicator-color: var(--md-secondary-tab-active-indicator-color, var(--md-sys-color-primary, #6750a4));--_active-indicator-height: var(--md-secondary-tab-active-indicator-height, 2px);--_active-label-text-color: var(--md-secondary-tab-active-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_container-color: var(--md-secondary-tab-container-color, var(--md-sys-color-surface, #fef7ff));--_container-elevation: var(--md-secondary-tab-container-elevation, 0);--_container-height: var(--md-secondary-tab-container-height, 48px);--_focus-label-text-color: var(--md-secondary-tab-focus-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_hover-label-text-color: var(--md-secondary-tab-hover-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_hover-state-layer-color: var(--md-secondary-tab-hover-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--_hover-state-layer-opacity: var(--md-secondary-tab-hover-state-layer-opacity, 0.08);--_label-text-font: var(--md-secondary-tab-label-text-font, var(--md-sys-typescale-title-small-font, var(--md-ref-typeface-plain, Roboto)));--_label-text-line-height: var(--md-secondary-tab-label-text-line-height, var(--md-sys-typescale-title-small-line-height, 1.25rem));--_label-text-size: var(--md-secondary-tab-label-text-size, var(--md-sys-typescale-title-small-size, 0.875rem));--_label-text-weight: var(--md-secondary-tab-label-text-weight, var(--md-sys-typescale-title-small-weight, var(--md-ref-typeface-weight-medium, 500)));--_pressed-label-text-color: var(--md-secondary-tab-pressed-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_pressed-state-layer-color: var(--md-secondary-tab-pressed-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--_pressed-state-layer-opacity: var(--md-secondary-tab-pressed-state-layer-opacity, 0.12);--_active-focus-icon-color: var(--md-secondary-tab-active-focus-icon-color, );--_active-focus-label-text-color: var(--md-secondary-tab-active-focus-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_active-hover-icon-color: var(--md-secondary-tab-active-hover-icon-color, );--_active-hover-label-text-color: var(--md-secondary-tab-active-hover-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_active-hover-state-layer-color: var(--md-secondary-tab-active-hover-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--_active-hover-state-layer-opacity: var(--md-secondary-tab-active-hover-state-layer-opacity, 0.08);--_active-icon-color: var(--md-secondary-tab-active-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_active-indicator-shape: var(--md-secondary-tab-active-indicator-shape, 0);--_active-pressed-icon-color: var(--md-secondary-tab-active-pressed-icon-color, );--_active-pressed-label-text-color: var(--md-secondary-tab-active-pressed-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_active-pressed-state-layer-color: var(--md-secondary-tab-active-pressed-state-layer-color, var(--md-sys-color-on-surface, #1d1b20));--_active-pressed-state-layer-opacity: var(--md-secondary-tab-active-pressed-state-layer-opacity, 0.12);--_label-text-color: var(--md-secondary-tab-label-text-color, var(--md-sys-color-on-surface-variant, #49454f));--_focus-icon-color: var(--md-secondary-tab-focus-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_hover-icon-color: var(--md-secondary-tab-hover-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_icon-size: var(--md-secondary-tab-icon-size, 24px);--_icon-color: var(--md-secondary-tab-icon-color, var(--md-sys-color-on-surface-variant, #49454f));--_pressed-icon-color: var(--md-secondary-tab-pressed-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_container-shape-start-start: var(--md-secondary-tab-container-shape-start-start, var(--md-secondary-tab-container-shape, var(--md-sys-shape-corner-none, 0px)));--_container-shape-start-end: var(--md-secondary-tab-container-shape-start-end, var(--md-secondary-tab-container-shape, var(--md-sys-shape-corner-none, 0px)));--_container-shape-end-end: var(--md-secondary-tab-container-shape-end-end, var(--md-secondary-tab-container-shape, var(--md-sys-shape-corner-none, 0px)));--_container-shape-end-start: var(--md-secondary-tab-container-shape-end-start, var(--md-secondary-tab-container-shape, var(--md-sys-shape-corner-none, 0px)))}
`;
fr.styleSheet;
// node_modules/@material/web/tabs/internal/tab-styles.cssresult.js
var pr = u`:host{display:inline-flex;align-items:center;justify-content:center;outline:none;padding:0 16px;position:relative;-webkit-tap-highlight-color:rgba(0,0,0,0);vertical-align:middle;user-select:none;font-family:var(--_label-text-font);font-size:var(--_label-text-size);line-height:var(--_label-text-line-height);font-weight:var(--_label-text-weight);color:var(--_label-text-color);z-index:0;--md-ripple-hover-color: var(--_hover-state-layer-color);--md-ripple-hover-opacity: var(--_hover-state-layer-opacity);--md-ripple-pressed-color: var(--_pressed-state-layer-color);--md-ripple-pressed-opacity: var(--_pressed-state-layer-opacity);--md-elevation-level: var(--_container-elevation)}md-focus-ring{--md-focus-ring-shape: 8px}:host([active]) md-focus-ring{margin-bottom:calc(var(--_active-indicator-height) + 1px)}.button::before{background:var(--_container-color);content:"";inset:0;position:absolute;z-index:-1}.button::before,md-ripple,md-elevation{border-start-start-radius:var(--_container-shape-start-start);border-start-end-radius:var(--_container-shape-start-end);border-end-end-radius:var(--_container-shape-end-end);border-end-start-radius:var(--_container-shape-end-start)}.content{position:relative;box-sizing:border-box;display:inline-flex;flex-direction:row;align-items:center;justify-content:center;height:var(--_container-height);gap:8px}.indicator{position:absolute;box-sizing:border-box;z-index:-1;transform-origin:bottom left;background:var(--_active-indicator-color);border-radius:var(--_active-indicator-shape);height:var(--_active-indicator-height);inset:auto 0 0 0;opacity:0}::slotted([slot=icon]){display:inline-flex;position:relative;writing-mode:horizontal-tb;fill:currentColor;color:var(--_icon-color);font-size:var(--_icon-size);width:var(--_icon-size);height:var(--_icon-size)}:host(:hover){color:var(--_hover-label-text-color);cursor:pointer}:host(:hover) ::slotted([slot=icon]){color:var(--_hover-icon-color)}:host(:focus){color:var(--_focus-label-text-color)}:host(:focus) ::slotted([slot=icon]){color:var(--_focus-icon-color)}:host(:active){color:var(--_pressed-label-text-color)}:host(:active) ::slotted([slot=icon]){color:var(--_pressed-icon-color)}:host([active]) .indicator{opacity:1}:host([active]){color:var(--_active-label-text-color);--md-ripple-hover-color: var(--_active-hover-state-layer-color);--md-ripple-hover-opacity: var(--_active-hover-state-layer-opacity);--md-ripple-pressed-color: var(--_active-pressed-state-layer-color);--md-ripple-pressed-opacity: var(--_active-pressed-state-layer-opacity)}:host([active]) ::slotted([slot=icon]){color:var(--_active-icon-color)}:host([active]:hover){color:var(--_active-hover-label-text-color)}:host([active]:hover) ::slotted([slot=icon]){color:var(--_active-hover-icon-color)}:host([active]:focus){color:var(--_active-focus-label-text-color)}:host([active]:focus) ::slotted([slot=icon]){color:var(--_active-focus-icon-color)}:host([active]:active){color:var(--_active-pressed-label-text-color)}:host([active]:active) ::slotted([slot=icon]){color:var(--_active-pressed-icon-color)}:host,::slotted(*){white-space:nowrap}@media(forced-colors: active){.indicator{background:CanvasText}}
`;
pr.styleSheet;
// node_modules/@material/web/tabs/secondary-tab.js
var mr = class extends dr {};
mr.styles = [pr, fr], mr = N([P("md-secondary-tab")], mr);
// node_modules/@material/web/internal/events/form-label-activation.js
function hr(e) {
	let t = new MouseEvent("click", { bubbles: !0 });
	return e.dispatchEvent(t), t;
}
function gr(e) {
	return e.currentTarget !== e.target || e.composedPath()[0] !== e.target || e.target.disabled ? !1 : !_r(e);
}
function _r(e) {
	let t = vr;
	return t && (e.preventDefault(), e.stopImmediatePropagation()), yr(), t;
}
var vr = !1;
async function yr() {
	vr = !0, await null, vr = !1;
}
// node_modules/@material/web/button/internal/button.js
var br = Dt(Ht(Vt(Rt(j)))), $ = class extends br {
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
		return D`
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
		return D`<button
      id="button"
      class="button"
      ?disabled=${this.disabled}
      aria-disabled=${this.softDisabled || k}
      aria-label="${e || k}"
      aria-haspopup="${t || k}"
      aria-expanded="${n || k}">
      ${this.renderContent()}
    </button>`;
	}
	renderLink() {
		let { ariaLabel: e, ariaHasPopup: t, ariaExpanded: n } = this;
		return D`<a
      id="link"
      class="button"
      aria-label="${e || k}"
      aria-haspopup="${t || k}"
      aria-expanded="${n || k}"
      aria-disabled=${this.disabled || this.softDisabled || k}
      tabindex="${this.disabled && !this.softDisabled ? -1 : k}"
      href=${this.href}
      download=${this.download || k}
      target=${this.target || k}
      >${this.renderContent()}
    </a>`;
	}
	renderContent() {
		let e = D`<slot
      name="icon"
      @slotchange="${this.handleSlotChange}"></slot>`;
		return D`
      <span class="touch"></span>
      ${this.trailingIcon ? k : e}
      <span class="label"><slot></slot></span>
      ${this.trailingIcon ? e : k}
    `;
	}
	handleClick(e) {
		this.softDisabled || this.disabled && this.href ? (e.stopImmediatePropagation(), e.preventDefault()) : gr(e) && this.buttonElement && (this.focus(), hr(this.buttonElement));
	}
	handleSlotChange() {
		this.hasIcon = this.assignedIcons.length > 0;
	}
};
$.shadowRootOptions = {
	mode: "open",
	delegatesFocus: !0
}, N([F({
	type: Boolean,
	attribute: "soft-disabled",
	reflect: !0
})], $.prototype, "softDisabled", void 0), N([F()], $.prototype, "href", void 0), N([F()], $.prototype, "download", void 0), N([F()], $.prototype, "target", void 0), N([F({
	type: Boolean,
	attribute: "trailing-icon",
	reflect: !0
})], $.prototype, "trailingIcon", void 0), N([F({
	type: Boolean,
	attribute: "has-icon",
	reflect: !0
})], $.prototype, "hasIcon", void 0), N([I(".button")], $.prototype, "buttonElement", void 0), N([L({
	slot: "icon",
	flatten: !0
})], $.prototype, "assignedIcons", void 0);
// node_modules/@material/web/button/internal/filled-tonal-button.js
var xr = class extends $ {
	renderElevationOrOutline() {
		return D`<md-elevation part="elevation"></md-elevation>`;
	}
}, Sr = u`:host{--_container-color: var(--md-filled-tonal-button-container-color, var(--md-sys-color-secondary-container, #e8def8));--_container-elevation: var(--md-filled-tonal-button-container-elevation, 0);--_container-height: var(--md-filled-tonal-button-container-height, 40px);--_container-shadow-color: var(--md-filled-tonal-button-container-shadow-color, var(--md-sys-color-shadow, #000));--_disabled-container-color: var(--md-filled-tonal-button-disabled-container-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-container-elevation: var(--md-filled-tonal-button-disabled-container-elevation, 0);--_disabled-container-opacity: var(--md-filled-tonal-button-disabled-container-opacity, 0.12);--_disabled-label-text-color: var(--md-filled-tonal-button-disabled-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-label-text-opacity: var(--md-filled-tonal-button-disabled-label-text-opacity, 0.38);--_focus-container-elevation: var(--md-filled-tonal-button-focus-container-elevation, 0);--_focus-label-text-color: var(--md-filled-tonal-button-focus-label-text-color, var(--md-sys-color-on-secondary-container, #1d192b));--_hover-container-elevation: var(--md-filled-tonal-button-hover-container-elevation, 1);--_hover-label-text-color: var(--md-filled-tonal-button-hover-label-text-color, var(--md-sys-color-on-secondary-container, #1d192b));--_hover-state-layer-color: var(--md-filled-tonal-button-hover-state-layer-color, var(--md-sys-color-on-secondary-container, #1d192b));--_hover-state-layer-opacity: var(--md-filled-tonal-button-hover-state-layer-opacity, 0.08);--_label-text-color: var(--md-filled-tonal-button-label-text-color, var(--md-sys-color-on-secondary-container, #1d192b));--_label-text-font: var(--md-filled-tonal-button-label-text-font, var(--md-sys-typescale-label-large-font, var(--md-ref-typeface-plain, Roboto)));--_label-text-line-height: var(--md-filled-tonal-button-label-text-line-height, var(--md-sys-typescale-label-large-line-height, 1.25rem));--_label-text-size: var(--md-filled-tonal-button-label-text-size, var(--md-sys-typescale-label-large-size, 0.875rem));--_label-text-weight: var(--md-filled-tonal-button-label-text-weight, var(--md-sys-typescale-label-large-weight, var(--md-ref-typeface-weight-medium, 500)));--_pressed-container-elevation: var(--md-filled-tonal-button-pressed-container-elevation, 0);--_pressed-label-text-color: var(--md-filled-tonal-button-pressed-label-text-color, var(--md-sys-color-on-secondary-container, #1d192b));--_pressed-state-layer-color: var(--md-filled-tonal-button-pressed-state-layer-color, var(--md-sys-color-on-secondary-container, #1d192b));--_pressed-state-layer-opacity: var(--md-filled-tonal-button-pressed-state-layer-opacity, 0.12);--_disabled-icon-color: var(--md-filled-tonal-button-disabled-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-icon-opacity: var(--md-filled-tonal-button-disabled-icon-opacity, 0.38);--_focus-icon-color: var(--md-filled-tonal-button-focus-icon-color, var(--md-sys-color-on-secondary-container, #1d192b));--_hover-icon-color: var(--md-filled-tonal-button-hover-icon-color, var(--md-sys-color-on-secondary-container, #1d192b));--_icon-color: var(--md-filled-tonal-button-icon-color, var(--md-sys-color-on-secondary-container, #1d192b));--_icon-size: var(--md-filled-tonal-button-icon-size, 18px);--_pressed-icon-color: var(--md-filled-tonal-button-pressed-icon-color, var(--md-sys-color-on-secondary-container, #1d192b));--_container-shape-start-start: var(--md-filled-tonal-button-container-shape-start-start, var(--md-filled-tonal-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_container-shape-start-end: var(--md-filled-tonal-button-container-shape-start-end, var(--md-filled-tonal-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_container-shape-end-end: var(--md-filled-tonal-button-container-shape-end-end, var(--md-filled-tonal-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_container-shape-end-start: var(--md-filled-tonal-button-container-shape-end-start, var(--md-filled-tonal-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_leading-space: var(--md-filled-tonal-button-leading-space, 24px);--_trailing-space: var(--md-filled-tonal-button-trailing-space, 24px);--_with-leading-icon-leading-space: var(--md-filled-tonal-button-with-leading-icon-leading-space, 16px);--_with-leading-icon-trailing-space: var(--md-filled-tonal-button-with-leading-icon-trailing-space, 24px);--_with-trailing-icon-leading-space: var(--md-filled-tonal-button-with-trailing-icon-leading-space, 24px);--_with-trailing-icon-trailing-space: var(--md-filled-tonal-button-with-trailing-icon-trailing-space, 16px)}
`;
Sr.styleSheet;
// node_modules/@material/web/button/internal/shared-elevation-styles.cssresult.js
var Cr = u`md-elevation{transition-duration:280ms}:host(:is([disabled],[soft-disabled])) md-elevation{transition:none}md-elevation{--md-elevation-level: var(--_container-elevation);--md-elevation-shadow-color: var(--_container-shadow-color)}:host(:focus-within) md-elevation{--md-elevation-level: var(--_focus-container-elevation)}:host(:hover) md-elevation{--md-elevation-level: var(--_hover-container-elevation)}:host(:active) md-elevation{--md-elevation-level: var(--_pressed-container-elevation)}:host(:is([disabled],[soft-disabled])) md-elevation{--md-elevation-level: var(--_disabled-container-elevation)}
`;
Cr.styleSheet;
// node_modules/@material/web/button/internal/shared-styles.cssresult.js
var wr = u`:host{border-start-start-radius:var(--_container-shape-start-start);border-start-end-radius:var(--_container-shape-start-end);border-end-start-radius:var(--_container-shape-end-start);border-end-end-radius:var(--_container-shape-end-end);box-sizing:border-box;cursor:pointer;display:inline-flex;gap:8px;min-height:var(--_container-height);outline:none;padding-block:calc((var(--_container-height) - max(var(--_label-text-line-height),var(--_icon-size)))/2);padding-inline-start:var(--_leading-space);padding-inline-end:var(--_trailing-space);place-content:center;place-items:center;position:relative;font-family:var(--_label-text-font);font-size:var(--_label-text-size);line-height:var(--_label-text-line-height);font-weight:var(--_label-text-weight);text-overflow:ellipsis;text-wrap:nowrap;user-select:none;-webkit-tap-highlight-color:rgba(0,0,0,0);vertical-align:top;--md-ripple-hover-color: var(--_hover-state-layer-color);--md-ripple-pressed-color: var(--_pressed-state-layer-color);--md-ripple-hover-opacity: var(--_hover-state-layer-opacity);--md-ripple-pressed-opacity: var(--_pressed-state-layer-opacity)}md-focus-ring{--md-focus-ring-shape-start-start: var(--_container-shape-start-start);--md-focus-ring-shape-start-end: var(--_container-shape-start-end);--md-focus-ring-shape-end-end: var(--_container-shape-end-end);--md-focus-ring-shape-end-start: var(--_container-shape-end-start)}:host(:is([disabled],[soft-disabled])){cursor:default;pointer-events:none}.button{border-radius:inherit;cursor:inherit;display:inline-flex;align-items:center;justify-content:center;border:none;outline:none;-webkit-appearance:none;vertical-align:middle;background:rgba(0,0,0,0);text-decoration:none;min-width:calc(64px - var(--_leading-space) - var(--_trailing-space));width:100%;z-index:0;height:100%;font:inherit;color:var(--_label-text-color);padding:0;gap:inherit;text-transform:inherit}.button::-moz-focus-inner{padding:0;border:0}:host(:hover) .button{color:var(--_hover-label-text-color)}:host(:focus-within) .button{color:var(--_focus-label-text-color)}:host(:active) .button{color:var(--_pressed-label-text-color)}.background{background:var(--_container-color);border-radius:inherit;inset:0;position:absolute}.label{overflow:hidden}:is(.button,.label,.label slot),.label ::slotted(*){text-overflow:inherit}:host(:is([disabled],[soft-disabled])) .label{color:var(--_disabled-label-text-color);opacity:var(--_disabled-label-text-opacity)}:host(:is([disabled],[soft-disabled])) .background{background:var(--_disabled-container-color);opacity:var(--_disabled-container-opacity)}@media(forced-colors: active){.background{border:1px solid CanvasText}:host(:is([disabled],[soft-disabled])){--_disabled-icon-color: GrayText;--_disabled-icon-opacity: 1;--_disabled-container-opacity: 1;--_disabled-label-text-color: GrayText;--_disabled-label-text-opacity: 1}}:host([has-icon]:not([trailing-icon])){padding-inline-start:var(--_with-leading-icon-leading-space);padding-inline-end:var(--_with-leading-icon-trailing-space)}:host([has-icon][trailing-icon]){padding-inline-start:var(--_with-trailing-icon-leading-space);padding-inline-end:var(--_with-trailing-icon-trailing-space)}::slotted([slot=icon]){display:inline-flex;position:relative;writing-mode:horizontal-tb;fill:currentColor;flex-shrink:0;color:var(--_icon-color);font-size:var(--_icon-size);inline-size:var(--_icon-size);block-size:var(--_icon-size)}:host(:hover) ::slotted([slot=icon]){color:var(--_hover-icon-color)}:host(:focus-within) ::slotted([slot=icon]){color:var(--_focus-icon-color)}:host(:active) ::slotted([slot=icon]){color:var(--_pressed-icon-color)}:host(:is([disabled],[soft-disabled])) ::slotted([slot=icon]){color:var(--_disabled-icon-color);opacity:var(--_disabled-icon-opacity)}.touch{position:absolute;top:50%;height:max(48px,100%);left:0;right:0;transform:translateY(-50%)}:host([touch-target=wrapper]){margin:max(0px,(48px - var(--_container-height))/2) 0}:host([touch-target=none]) .touch{display:none}
`;
wr.styleSheet;
// node_modules/@material/web/button/filled-tonal-button.js
var Tr = class extends xr {};
Tr.styles = [
	wr,
	Cr,
	Sr
], Tr = N([P("md-filled-tonal-button")], Tr);
// node_modules/@material/web/button/internal/text-button.js
var Er = class extends $ {}, Dr = u`:host{--_container-height: var(--md-text-button-container-height, 40px);--_disabled-label-text-color: var(--md-text-button-disabled-label-text-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-label-text-opacity: var(--md-text-button-disabled-label-text-opacity, 0.38);--_focus-label-text-color: var(--md-text-button-focus-label-text-color, var(--md-sys-color-primary, #6750a4));--_hover-label-text-color: var(--md-text-button-hover-label-text-color, var(--md-sys-color-primary, #6750a4));--_hover-state-layer-color: var(--md-text-button-hover-state-layer-color, var(--md-sys-color-primary, #6750a4));--_hover-state-layer-opacity: var(--md-text-button-hover-state-layer-opacity, 0.08);--_label-text-color: var(--md-text-button-label-text-color, var(--md-sys-color-primary, #6750a4));--_label-text-font: var(--md-text-button-label-text-font, var(--md-sys-typescale-label-large-font, var(--md-ref-typeface-plain, Roboto)));--_label-text-line-height: var(--md-text-button-label-text-line-height, var(--md-sys-typescale-label-large-line-height, 1.25rem));--_label-text-size: var(--md-text-button-label-text-size, var(--md-sys-typescale-label-large-size, 0.875rem));--_label-text-weight: var(--md-text-button-label-text-weight, var(--md-sys-typescale-label-large-weight, var(--md-ref-typeface-weight-medium, 500)));--_pressed-label-text-color: var(--md-text-button-pressed-label-text-color, var(--md-sys-color-primary, #6750a4));--_pressed-state-layer-color: var(--md-text-button-pressed-state-layer-color, var(--md-sys-color-primary, #6750a4));--_pressed-state-layer-opacity: var(--md-text-button-pressed-state-layer-opacity, 0.12);--_disabled-icon-color: var(--md-text-button-disabled-icon-color, var(--md-sys-color-on-surface, #1d1b20));--_disabled-icon-opacity: var(--md-text-button-disabled-icon-opacity, 0.38);--_focus-icon-color: var(--md-text-button-focus-icon-color, var(--md-sys-color-primary, #6750a4));--_hover-icon-color: var(--md-text-button-hover-icon-color, var(--md-sys-color-primary, #6750a4));--_icon-color: var(--md-text-button-icon-color, var(--md-sys-color-primary, #6750a4));--_icon-size: var(--md-text-button-icon-size, 18px);--_pressed-icon-color: var(--md-text-button-pressed-icon-color, var(--md-sys-color-primary, #6750a4));--_container-shape-start-start: var(--md-text-button-container-shape-start-start, var(--md-text-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_container-shape-start-end: var(--md-text-button-container-shape-start-end, var(--md-text-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_container-shape-end-end: var(--md-text-button-container-shape-end-end, var(--md-text-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_container-shape-end-start: var(--md-text-button-container-shape-end-start, var(--md-text-button-container-shape, var(--md-sys-shape-corner-full, 9999px)));--_leading-space: var(--md-text-button-leading-space, 12px);--_trailing-space: var(--md-text-button-trailing-space, 12px);--_with-leading-icon-leading-space: var(--md-text-button-with-leading-icon-leading-space, 12px);--_with-leading-icon-trailing-space: var(--md-text-button-with-leading-icon-trailing-space, 16px);--_with-trailing-icon-leading-space: var(--md-text-button-with-trailing-icon-leading-space, 16px);--_with-trailing-icon-trailing-space: var(--md-text-button-with-trailing-icon-trailing-space, 12px);--_container-color: none;--_disabled-container-color: none;--_disabled-container-opacity: 0}
`;
Dr.styleSheet;
// node_modules/@material/web/button/text-button.js
var Or = class extends Er {};
Or.styles = [wr, Dr], Or = N([P("md-text-button")], Or);
// src/views/personas.ts
var kr = [
	"Profile",
	"Jobs and pains",
	"Journey",
	"Evidence"
], Ar = class extends Gn {
	constructor(...e) {
		super(...e), this.tab = 0;
	}
	static {
		this.properties = {
			...Gn.properties,
			tab: { state: !0 }
		};
	}
	list(e) {
		let t = J(), n = window.uxa;
		return D`<nav class="m3-card m3-list-pane" aria-label="Personas">
      ${e.groups.map((r) => D`<h3 class="m3-list-subheader" style="--gc:${t.gc(r)};--gshape:var(--md-shape-${t.gshape(r)})">
          <span class="m3-swatch sm">${X(r.icon)}</span>${r.label}<span class="m3-trailing">${t.pct(r.share)}</span></h3>
        <ul class="m3-list">${r.personas.map((r) => {
			let i = e.personas.find((e) => e.id === r), a = r === this.scope;
			return D`<li><button class="m3-list-item interactive ${a ? "selected" : ""}" aria-current=${a ? "true" : "false"}
              style="--gc:${t.gc(i.group)}" @click=${() => {
				this.tab = 0, this.go("personas", a ? "all" : i.id);
			}}>
            <span class="m3-lead">${Y(n.avatar(i, 40))}</span>
            <span class="m3-list-text"><span class="m3-list-headline">${i.alias}
              ${i.continuity && i.continuity.emerging ? D`<span class="m3-badge-new">New</span>` : k}</span>
              <span class="m3-list-supporting">${i.title}</span></span>
            <span class="m3-trailing">${t.pct(i.share)}</span></button></li>`;
		})}</ul>`)}
    </nav>`;
	}
	empty(e) {
		let t = J();
		return D`<div class="m3-detail-empty">
      <section class="m3-card m3-empty">${X("users", "lg")}
        <h3 class="m3-title-large">Choose a persona</h3>
        <p class="m3-supporting">Personas start as written hypotheses about who uses the site. Visitors are grouped by behaviour, and each group is
          matched to the hypothesis it fits best. The marker next to each name shows how sure that match is.</p></section>
      ${e.unsupported_hypotheses.length ? D`<section class="m3-card outlined">${Z("circle-x", "Hypotheses the data does not support")}
        <ul class="m3-list">${e.unsupported_hypotheses.map((e) => D`<li class="m3-list-item"><span class="m3-lead tone-neutral">${X("user")}</span>
          <div class="m3-list-text"><div class="m3-list-headline">${e.alias}, ${e.title} ${Y(t.ev({
			basis: "assumption",
			confidence: "low",
			why: e.rationale,
			validate: e.validate
		}))}</div>
          <div class="m3-list-supporting">${e.summary || ""} ${e.overlaps_with ? `Its expected behaviour overlaps with ${e.overlaps_with}, who explains that group better.` : "No behaviour group fits it."}</div></div></li>`)}</ul></section>` : k}
      ${Y(t.continuityCard(e))}
      <p class="m3-supporting">${X("id-card", "sm")} Upload your team's own persona sedcards in
        <a href="/connectors" data-tab-link="connectors" data-anchor="sedcards">Connectors</a>.</p>
    </div>`;
	}
	detail(e, t) {
		let n = J(), r = window.uxa, i = n.gc(t.group), a = t.trend && t.trend.change, o = t.identity_source === "team" ? ", named from your sedcard" : t.identity_source === "unexplained" ? ", not explained by any hypothesis" : "";
		return D`<article class="m3-detail" aria-label=${`Persona ${t.alias}`} style="--gc:${i};--gshape:var(--md-shape-${n.gshape(t.group)})">
      <div class="m3-detail-top">
        <md-icon-button class="m3-back" aria-label="All personas" @click=${() => this.go("personas", "all")}>${X("arrow-back")}</md-icon-button>
      </div>
      <section class="m3-card m3-hero">
        ${Y(r.avatar(t, 88))}
        <div class="m3-hero-text">
          <h3 class="m3-headline-small">${t.alias}, ${t.title} ${Y(n.ev(t.claims.identity))}</h3>
          <p class="m3-supporting">${X(t.group.icon, "sm")} ${t.group.label}, ${n.num(t.visitors)} visitors, ${n.pct(t.share)} of engaged visitors${o}</p>
          <p class="m3-body-large">${t.summary}</p>
          <div class="m3-actions">
            <md-filled-tonal-button @click=${() => this.go("journeys")}>Journey map</md-filled-tonal-button>
            <md-text-button @click=${() => this.go("personas", "all")}>Show all visitors</md-text-button></div>
        </div>
      </section>
      ${qn([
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
        ${kr.map((e) => D`<md-secondary-tab>${e}</md-secondary-tab>`)}
      </md-tabs>
      <div class="m3-tab-panel" role="tabpanel" aria-label=${kr[this.tab]}>${this.panel(e, t)}</div>
    </article>`;
	}
	panel(e, t) {
		let n = J(), r = n.gc(t.group);
		switch (this.tab) {
			case 0: return Y(n.whoCards(e, t));
			case 1: return D`<div class="m3-grid-2">
        <section class="m3-card">${Z("target", "Jobs to be done", Y(n.ev(t.claims.jobs)))}<ol class="m3-numbered">${t.jobs.map((e) => D`<li>${e}</li>`)}</ol></section>
        <section class="m3-card">${Z("list-checks", "Tasks and how well they go", t.tasks[0] ? Y(n.ev(t.tasks[0].claims.success)) : k)}
          ${Y(n.bars(t.goals, {
				label: "task",
				value: "success_rate",
				fmt: (e) => n.pct(e),
				max: 1,
				color: r,
				tip: (e) => `${e.task}: ${n.pct(e.success_rate)} success across ${n.num(e.visitors)} visitors`
			}))}<p class="m3-note">Bar = task success rate.</p></section>
        <section class="m3-card">${Z("triangle-alert", "Pains")}
          ${t.pains.length ? D`<ul class="m3-list">${t.pains.slice(0, 5).map((e) => D`<li class="m3-list-item"><span class="m3-lead tone-negative">${X(n.SIGNAL_ICON[e.signal] || "triangle-alert")}</span>
            <div class="m3-list-text"><div class="m3-list-headline wrap">${e.statement}</div><div class="m3-list-supporting">${n.pct(e.share)} of this persona ${Y(n.ev(e.claims.cause, { compact: !0 }))}</div></div></li>`)}</ul>` : D`<p class="m3-supporting">No pain clears the threshold.</p>`}</section>
        <section class="m3-card">${Z("book-open", "Needs", Y(n.ev(t.claims.needs)))}${Y(n.bars(t.needs.content_needs.slice(0, 6), {
				value: "share",
				fmt: (e) => n.pct(e),
				max: 1,
				color: r
			}))}
          ${t.needs.content_gaps.length ? D`<p class="m3-note">${X("search-x", "sm")} Searches that don't find anything: ${t.needs.content_gaps.slice(0, 4).map((e) => `“${e.query}”`).join(", ")}</p>` : k}</section>
      </div>`;
			case 2: return D`<section class="m3-card">${Z("route", "Journey at a glance")}
        <ol class="m3-stage-chain">${t.journey_map.stages.map((e) => D`<li class="m3-stage">
          <span class="m3-stage-icon">${X(n.STAGE_ICON[e.stage] || "flag")}</span>
          <span class="m3-list-headline">${n.cap(e.stage)}</span>
          <span class="m3-list-supporting">${n.pct(e.share)} reach it</span>
          <span class="feel ${e.feeling}">${X(n.FEEL_ICON[e.feeling], "sm")} ${n.cap(e.feeling)}</span></li>`)}</ol>
        <div class="m3-actions"><md-filled-tonal-button @click=${() => this.go("journeys")}>Open ${t.alias}'s journey map</md-filled-tonal-button></div></section>`;
			default: return D`<div class="m3-stack">
        ${t.hypothesis ? D`<section class="m3-card">${Z("lightbulb", t.identity_source === "team" ? `Original hypothesis: ${t.hypothesis.alias}, ${t.hypothesis.title}` : `Our hypothesis: ${t.hypothesis.alias}, ${t.hypothesis.title}`)}
          ${t.identity_source === "team" ? D`<p class="m3-supporting">Your sedcard's name is used instead.</p>` : k}
          <p>${t.hypothesis.summary || ""}</p>
          <dl class="m3-defs">
            <dt>Why we assumed it</dt><dd>${t.hypothesis.rationale || ""}</dd>
            <dt>How to check</dt><dd>${t.hypothesis.validate || ""}</dd>
            <dt>Fit with the data</dt><dd>${t.hypothesis.fit.score.toFixed(2)} (content mix ${t.hypothesis.fit.topic.toFixed(2)}, role ${n.pct(t.hypothesis.fit.role)}, tasks ${t.hypothesis.fit.tasks.toFixed(2)})</dd>
            <dt>Origin</dt><dd>${t.hypothesis.origin || ""}</dd></dl>
          ${String(t.hypothesis.id).startsWith("draft_") ? D`<div class="m3-actions"><md-text-button data-remove-hyp=${t.hypothesis.id}>Remove this accepted draft</md-text-button></div>` : k}
        </section>` : k}
        ${t.draft ? Y(n.draftPanel(t)) : k}
        ${Y(n.teamCardPanel(t))}
        <section class="m3-card">${Y(n.historyPanel(t))}</section>
      </div>`;
		}
	}
	render() {
		let e = this.data;
		if (!e) return k;
		if (!e.personas.length) return D`${Kn("Personas")}<p class="m3-supporting">Not enough data to form personas yet.</p>`;
		let t = e._persona;
		return D`
      ${Kn("Personas", `${e.personas.length} personas in ${e.groups.length} groups, from behaviour tested against our hypotheses`)}
      <div class="m3-list-detail ${t ? "has-detail" : ""}">
        ${this.list(e)}
        <div class="m3-detail-pane">${t ? this.detail(e, t) : this.empty(e)}</div>
      </div>`;
	}
};
customElements.define("uxa-personas", Ar);
// src/views/journeys.ts
var jr = class extends Gn {
	render() {
		let e = this.data;
		if (!e) return k;
		let t = J(), n = e.journey_map, r = e.journeys, i = (r.top_paths || [])[0];
		return D`
      ${Kn("Journeys", D`${Jn(e)} · each column is a stage, from first contact to using the product and getting support`)}
      ${qn([
			{
				icon: "target",
				label: "Visitors converting",
				value: t.pct(r.conversion_rate, 1)
			},
			{
				icon: "repeat",
				label: "Median visits to convert",
				value: r.median_sessions_to_convert || "–"
			},
			{
				icon: "clock",
				label: "Median days to convert",
				value: r.median_days_to_convert || "–"
			}
		])}
      <section class="m3-card m3-full-bleed">
        ${Z("route", "Journey map", D`<span class="m3-hint">Read a column top to bottom: how many get there, what they do, how it feels,
          the main problem, and where they go next. “Next” can point to an earlier stage.</span>`)}
        <div class="m3-jmap">${Y(t.journeyMap(n))}</div>
      </section>
      <section class="m3-card">${Z("workflow", "Most common stage sequences")}
        ${(r.top_paths || []).length ? D`<ul class="m3-list">${r.top_paths.map((e) => D`<li class="m3-list-item m3-path">
          <div class="m3-list-text"><div class="m3-chain">${e.path.replace(" ↺", "").split(" → ").map((e, n) => D`${n ? X("arrow-right", "sm") : k}
            <span class="m3-assist">${X(t.STAGE_ICON[e] || "circle", "sm")}${t.cap(e)}</span>`)}
            ${e.path.endsWith("↺") ? D`<span class="m3-assist plain" data-tip="These visitors went back and forth between the stages">${X("repeat", "sm")} back and forth</span>` : k}</div></div>
          <div class="m3-progress wide" role="img" aria-label=${t.pct(e.share)}><span style="width:${Math.min(100, 100 * e.share / (i.share || 1))}%"></span></div>
          <span class="m3-trailing">${t.pct(e.share)}</span></li>`)}</ul>` : D`<p class="m3-supporting">No sequence is shared by enough visitors.</p>`}
        <p class="m3-note">Stages each visitor reached across all their visits, in the order they first reached them. Only sequences shared by at least ${e.k_anonymity} visitors are shown.</p>
      </section>`;
	}
};
// src/views/index.ts
customElements.define("uxa-journeys", jr), window.uxaViews = {
	overview: "uxa-overview",
	personas: "uxa-personas",
	journeys: "uxa-journeys"
};
var Mr = window.uxa;
if (Mr && Mr.data()) {
	let e = Mr.state();
	Mr.navigate(e.tab, e.scope);
}
// src/main.ts
r();
