// ==UserScript==
// @name         A320n Cockpit
// @namespace    kb-geofs-suite
// @version      1.0.0
// @description  Airbus A320neo for GeoFS: cold & dark startup / shutdown with a 2D systems panel (button in the bottom bar), and a clickable, redrawn 3D overhead panel with lit pushbuttons.
// @match        https://www.geo-fs.com/geofs.php*
// @match        https://geo-fs.com/geofs.php*
// @match        https://beta.geo-fs.com/geofs.php*
// @match        https://*.geo-fs.com/geofs.php*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=geo-fs.com
// @require      https://www.gstatic.com/draco/versioned/decoders/1.5.7/draco_decoder.js
// @grant        unsafeWindow
// @run-at       document-idle
// @noframes
// ==/UserScript==
// Changelog 1.0.0: the A320neo part of GeoFS Cockpit 1.9.3 as a separate script (2D startup panel with its own bar button, 3D overhead panel).

(function () {
    'use strict';
    const W = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
    if (W.__kxA320n) return;
    W.__kxA320n = true;          // GeoFS Cockpit skips its own A320neo module when this script is installed

    function start() {
    let geofs = W.geofs, controls = W.controls, Cesium = W.Cesium, instruments = W.instruments;
    setInterval(() => { geofs = W.geofs; controls = W.controls; Cesium = W.Cesium; instruments = W.instruments; }, 200);

    const KX = (() => {
        const STYLE_ID = 'kx-base-style-v1';
        const CSS = `
.kx-barbtn,.kx-barbtn:hover,.kx-barbtn:focus,.kx-barbtn:focus-visible,.kx-barbtn:active{
  display:inline-flex!important;align-items:center;justify-content:center;vertical-align:middle;
  width:34px!important;min-width:34px!important;max-width:34px!important;height:34px!important;
  padding:3px!important;margin:0 0 0 6px!important;box-sizing:border-box!important;
  background:#fff;border:0!important;outline:0!important;box-shadow:none!important;border-radius:6px!important;
  cursor:pointer;pointer-events:auto;-webkit-appearance:none!important;appearance:none!important;flex:none!important}
.kx-barbtn.kx-on{background:#d9d9d9}
.kx-barbtn::-moz-focus-inner{border:0!important}
.kx-barbtn svg{display:block;width:28px;height:28px;pointer-events:none}
.kx-barbtn.kx-float{position:fixed;bottom:8px;z-index:2147483646}
.kx-panel{position:fixed;z-index:2147483645;display:none;box-sizing:border-box;background:rgba(16,18,22,.99);color:#ddd;
  border:1px solid rgba(255,255,255,.20);border-radius:9px;box-shadow:0 7px 24px rgba(0,0,0,.55);
  font:11px/1.35 Arial,Helvetica,sans-serif;user-select:none;text-align:left}
.kx-panel.kx-open{display:block}
.kx-panel *{box-sizing:border-box}
.kx-head{display:flex;align-items:center;gap:8px;padding:7px 9px;background:rgba(45,49,56,.99);
  border-bottom:1px solid rgba(255,255,255,.11);border-radius:9px 9px 0 0;color:#f2f2f2;
  font-weight:800;font-size:12px;letter-spacing:.7px;cursor:grab;touch-action:none}
.kx-head:active{cursor:grabbing}
.kx-head .kx-sub{margin-left:auto;color:#9ba2ab;font:9px monospace;letter-spacing:0;font-weight:400}
.kx-x{all:unset;cursor:pointer;color:#cfd3d8;font-size:16px;line-height:1;padding:0 3px}
.kx-x:hover{color:#fff}
.kx-body{padding:7px;display:flex;gap:6px;align-items:flex-start}
.kx-col{display:flex;flex-direction:column;gap:6px;width:236px}
.kx-sec{padding:6px 7px;border:1px solid rgba(255,255,255,.09);border-radius:5px;background:rgba(255,255,255,.02)}
.kx-sec h4{margin:0 0 4px;display:flex;align-items:center;justify-content:space-between;gap:6px;
  color:#aeb5bd;font-size:9px;font-weight:800;letter-spacing:.6px;text-transform:uppercase}
.kx-sec.kx-off>:not(h4):not(.kx-keep){opacity:.45;pointer-events:none}
.kx-panel textarea{display:block;width:100%;height:58px;resize:none;margin:3px 0 0;padding:4px 6px;border:1px solid #575e68;border-radius:4px;
  background:#111318;color:#d9e6ee;font:11px/1.35 monospace;user-select:text;outline:0}
.kx-panel textarea:focus{border-color:#5d9ac2}
.kx-panel textarea:disabled{opacity:.5}
.kx-row{display:flex;align-items:center;justify-content:space-between;gap:6px;margin:2px 0;min-height:20px}
.kx-row>label{flex:1;color:#cfd3d8;cursor:pointer}
.kx-row>span.kx-l{flex:1;color:#cfd3d8}
.kx-val{color:#72e4a0;font:11px monospace;text-align:right;min-width:42px;white-space:nowrap}
.kx-mut{color:#8d949d;font-size:10px;line-height:1.3}
.kx-readout{color:#72e4a0;font:10px/1.4 monospace;margin-top:3px}
.kx-warn{color:#ffb24c}.kx-bad{color:#ff6b6b}.kx-good{color:#72e4a0}
.kx-panel input[type=range]{flex:1;min-width:60px;accent-color:#5d9ac2;height:14px;margin:0;cursor:pointer}
.kx-panel input[type=number],.kx-panel input[type=text]{width:62px;height:22px;padding:2px 5px;border:1px solid #575e68;
  border-radius:4px;background:#111318;color:#ffb24c;font:11px monospace;user-select:text;margin:0}
.kx-panel input[type=checkbox]{accent-color:#5d9ac2;width:13px;height:13px;margin:0;cursor:pointer}
.kx-panel input.kx-sw{-webkit-appearance:none;appearance:none;width:28px;height:15px;flex:none;border-radius:8px;
  background:#3a3f47;border:1px solid #575e68;position:relative;cursor:pointer;margin:0;transition:background .15s}
.kx-panel input.kx-sw::after{content:'';position:absolute;top:1px;left:1px;width:11px;height:11px;border-radius:50%;
  background:#aeb5bd;transition:left .15s,background .15s}
.kx-panel input.kx-sw:checked{background:#23445a;border-color:#5d9ac2}
.kx-panel input.kx-sw:checked::after{left:14px;background:#72e4a0}
.kx-btn{min-height:22px;padding:2px 8px;border:1px solid #575e68;border-radius:4px;background:#30343b;color:#e7e7e7;
  cursor:pointer;font:700 9px Arial,Helvetica,sans-serif;letter-spacing:.3px;white-space:nowrap;margin:0}
.kx-btn:hover{background:#3a3f47}
.kx-btn.kx-primary{background:#23445a;border-color:#477b9c;color:#fff}
.kx-btn.kx-primary:hover{background:#2b5470}
.kx-btn.kx-engaged{background:#6a3a12;border-color:#ffb24c;color:#fff}
.kx-btn.kx-wide{width:100%}
.kx-btn.kx-big{min-height:28px;font-size:10px}
.kx-btn:disabled{opacity:.5;cursor:default}
.kx-grid2{display:grid;grid-template-columns:1fr 1fr;gap:4px}
.kx-sep{border-top:1px solid rgba(255,255,255,.07);margin:5px 0 4px}
.kx-sec#kxp-sl input[type=number]{width:78px}
.kx-key{min-width:44px;text-align:center;font:10px monospace;padding:1px 5px;min-height:18px}
.kx-key.kx-listen{background:#6a3a12;border-color:#ffb24c;color:#fff}
.kx-panel select{height:22px;padding:1px 4px;border:1px solid #575e68;border-radius:4px;background:#111318;color:#d9e6ee;
  font:11px Arial,Helvetica,sans-serif;max-width:150px;margin:0}
`;
        function injectStyle() {
            if (document.getElementById(STYLE_ID)) return;
            const s = document.createElement('style');
            s.id = STYLE_ID;
            s.textContent = CSS;
            (document.head || document.documentElement).appendChild(s);
        }

        function findBar() {
            return document.querySelector('.geofs-ui-bottom .geofs-ui-right') ||
                   document.querySelector('.geofs-ui-bottom');
        }

        // Bar button, kept in order 1 = Physics, 2 = Flights, 3 = Weather.
        function barButton(opt) {
            injectStyle();
            const btn = document.createElement('button');
            btn.id = opt.id;
            btn.type = 'button';
            btn.className = 'kx-barbtn';
            btn.dataset.kxOrder = String(opt.order);
            btn.title = opt.title;
            btn.innerHTML = opt.icon;
            btn.addEventListener('click', e => {
                e.preventDefault();
                e.stopPropagation();
                opt.onClick();
                btn.blur();
            });
            const t0 = Date.now();
            function mount() {
                const bar = findBar();
                if (!bar) {
                    if (!btn.isConnected && Date.now() - t0 > 10000) {
                        btn.classList.add('kx-float');
                        btn.style.right = (8 + (5 - opt.order) * 40) + 'px';
                        document.body.appendChild(btn);
                    }
                    return;
                }
                btn.classList.remove('kx-float');
                btn.style.right = '';
                if (btn.parentElement === bar && orderOk(bar)) return;
                const next = [...bar.querySelectorAll(':scope > .kx-barbtn')]
                    .find(b => b !== btn && Number(b.dataset.kxOrder) > opt.order);
                if (next) bar.insertBefore(btn, next); else bar.appendChild(btn);
            }
            function orderOk(bar) {
                const list = [...bar.querySelectorAll(':scope > .kx-barbtn')].map(b => Number(b.dataset.kxOrder));
                return list.every((v, i) => i === 0 || list[i - 1] <= v);
            }
            mount();
            setInterval(mount, 1000);
            return btn;
        }

        // Alt+<code> hotkey, captured before GeoFS sees it.
        function hotkey(code, fn) {
            window.addEventListener('keydown', e => {
                if (!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.code !== code) return;
                e.preventDefault();
                e.stopImmediatePropagation();
                if (!e.repeat) fn();
            }, true);
        }

        const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

        // Last used panel on top (BTV and Fuel use the highest z-index too).
        function front(panel) {
            document.querySelectorAll('.kx-panel').forEach(p => { if (p !== panel) p.style.zIndex = ''; });
            panel.style.zIndex = '2147483647';
        }

        // Header drag; position saved in localStorage. Returns {place(anchorBtn)}.
        function draggable(panel, handle, storeKey) {
            panel.addEventListener('pointerdown', () => front(panel), true);
            let sx = 0, sy = 0, ox = 0, oy = 0, drag = false;
            function keepOnScreen() {
                const r = panel.getBoundingClientRect();
                panel.style.left = clamp(r.left, 0, Math.max(0, window.innerWidth - 80)) + 'px';
                panel.style.top = clamp(r.top, 0, Math.max(0, window.innerHeight - 40)) + 'px';
            }
            handle.addEventListener('pointerdown', e => {
                if (e.button !== 0 || e.target.closest('button,input,select')) return;
                drag = true;
                sx = e.clientX; sy = e.clientY;
                const r = panel.getBoundingClientRect();
                ox = r.left; oy = r.top;
                panel.style.bottom = 'auto'; panel.style.right = 'auto';
                handle.setPointerCapture(e.pointerId);
                e.preventDefault();
            });
            handle.addEventListener('pointermove', e => {
                if (!drag) return;
                panel.style.left = (ox + e.clientX - sx) + 'px';
                panel.style.top = (oy + e.clientY - sy) + 'px';
            });
            const end = e => {
                if (!drag) return;
                drag = false;
                try { handle.releasePointerCapture(e.pointerId); } catch (_) {}
                keepOnScreen();
                try { localStorage.setItem(storeKey, JSON.stringify([panel.style.left, panel.style.top])); } catch (_) {}
            };
            handle.addEventListener('pointerup', end);
            handle.addEventListener('pointercancel', end);
            // double-click on the header: back to the default spot above the bar button
            handle.addEventListener('dblclick', e => {
                if (e.target.closest('button,input,select')) return;
                try { localStorage.removeItem(storeKey); } catch (_) {}
                api.place(lastAnchor);
            });
            window.addEventListener('resize', () => { if (panel.classList.contains('kx-open')) keepOnScreen(); });
            // content can grow (e.g. extra options appear): keep the whole panel above the bottom edge
            try {
                new ResizeObserver(() => {
                    if (!panel.classList.contains('kx-open') || drag) return;
                    const r = panel.getBoundingClientRect();
                    const maxTop = Math.max(0, window.innerHeight - r.height - 50);
                    if (r.top > maxTop) panel.style.top = maxTop + 'px';
                }).observe(panel);
            } catch (_) {}
            let lastAnchor = null;
            const api = {
                place(anchor) {
                    front(panel);
                    lastAnchor = anchor || lastAnchor;
                    let saved = null;
                    try { saved = JSON.parse(localStorage.getItem(storeKey)); } catch (_) {}
                    if (Array.isArray(saved) && saved.length === 2) {
                        panel.style.left = saved[0]; panel.style.top = saved[1];
                        panel.style.bottom = 'auto';
                        keepOnScreen();
                        return;
                    }
                    const w = panel.offsetWidth || 300, h = panel.offsetHeight || 200;
                    const a = lastAnchor && lastAnchor.isConnected ? lastAnchor.getBoundingClientRect() : null;
                    const cx = a ? a.left + a.width / 2 : window.innerWidth / 2;
                    const top = a ? a.top - h - 10 : window.innerHeight - h - 60;
                    panel.style.left = clamp(cx - w / 2, 8, Math.max(8, window.innerWidth - w - 8)) + 'px';
                    panel.style.top = clamp(top, 8, Math.max(8, window.innerHeight - h - 8)) + 'px';
                    panel.style.bottom = 'auto';
                }
            };
            return api;
        }

        // Keys typed inside our UI must not fly the aircraft.
        function shield(el) {
            ['keydown', 'keyup', 'keypress'].forEach(t => el.addEventListener(t, e => {
                if (e.altKey && /^Key[GFWVC]$/.test(e.code)) return; // let our own Alt hotkeys through
                e.stopPropagation();
            }));
        }

        function blurOnChange(root) {
            root.addEventListener('change', e => {
                const t = e.target;
                if (t && (t.type === 'range' || t.type === 'checkbox' || t.tagName === 'SELECT')) t.blur();
            });
        }

        const ICONS = {
            // turbofan seen from the front: nacelle lip, fan blades, spinner
            physics: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#000"/><circle cx="32" cy="32" r="24.6" fill="#fff"/><g fill="#000">${
                Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30} 32 32)" d="M30.6 25.4C30 19.5 30 13.8 31 8.3C33.6 8.1 35.9 8.6 38 9.5C36.1 14.3 34.6 19.7 33.9 25.6Z"/>`).join('')
            }</g><circle cx="32" cy="32" r="7.2" fill="#000"/><path d="M32 27.4a4.6 4.6 0 0 1 4.6 4.6h-2.2a2.4 2.4 0 0 0-2.4-2.4z" fill="#fff"/></svg>`,
            // Boeing 747 seen from above
            flights: `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="#000"><path d="M32 2.5c2.5 0 3.5 4 3.5 9.5v38.5c0 4.2-1.4 7.9-3.5 11-2.1-3.1-3.5-6.8-3.5-11V12c0-5.5 1-9.5 3.5-9.5z"/><path d="M35 23l25.5 15.3v3.6L35 35.2z"/><path d="M29 23L3.5 38.3v3.6L29 35.2z"/><rect x="42" y="28.2" width="3.4" height="7" rx="1.4"/><rect x="51.2" y="33.6" width="3.4" height="7" rx="1.4"/><rect x="18.6" y="28.2" width="3.4" height="7" rx="1.4"/><rect x="9.4" y="33.6" width="3.4" height="7" rx="1.4"/><path d="M34.8 50.5l11.5 6.2v2.6l-11.5-2.6z"/><path d="M29.2 50.5L17.7 56.7v2.6l11.5-2.6z"/></g></svg>`,
            // magnifying glass
            // joystick: ball grip, stick and base
            cockpit: `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="#000"><circle cx="32" cy="15" r="9.5"/><rect x="29" y="21" width="6" height="23" rx="2"/><rect x="10" y="43" width="44" height="13" rx="6.5"/></g><circle cx="44" cy="49.5" r="2.6" fill="#fff"/></svg>`,
            visuals: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="25" cy="25" r="17.6" fill="none" stroke="#000" stroke-width="5"/><path d="M36.5 36.5L44 44" stroke="#000" stroke-width="3"/><path d="M45.5 45.5L64 64" stroke="#000" stroke-width="9" stroke-linecap="round"/></svg>`,
            // cloud
            weather: `<svg viewBox="0 0 64 64" aria-hidden="true"><path fill="#000" d="M17.5 50C9.5 50 4 44.4 4 37.6c0-6.3 4.7-11.3 10.8-11.9C16.9 17.2 24 11 32.4 11c8.6 0 15.6 6.1 17.3 14.3C55.6 26 60 31.3 60 37.6 60 44.5 54.4 50 47.5 50z"/></svg>`,
        };

        return { injectStyle, barButton, hotkey, draggable, front, shield, blurOnChange, ICONS, clamp };
    })();

    // Bar button: opens / closes the A320neo systems panel
    const A320_ICON = `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="#000"><path d="M32 3c2.3 0 3.3 3.6 3.3 8.4v13.9l23.2 13.3v5.6l-23.2-6.6v13.3l6.5 4.6v4.3L32 57.1 22.2 59.8v-4.3l6.5-4.6V37.6L5.5 44.2v-5.6l23.2-13.3V11.4C28.7 6.6 29.7 3 32 3z"/></g></svg>`;
    const KXC = {
        register(it) {
            const btn = KX.barButton({ id: 'kxa-barbtn', order: 6, title: 'A320neo systems', icon: A320_ICON, onClick: () => {
                let ok = false; try { ok = !it.available || it.available(); } catch (e) { /* not ready */ }
                if (!ok) { btn.title = 'A320neo systems — ' + (it.missing ? it.missing() : 'loading…'); return; }
                it.toggle();
            } });
            btn.title = 'A320neo systems';
            setInterval(() => { try { btn.classList.toggle('kx-on', !!it.isOpen()); } catch (e) { /* ignore */ } }, 400);
        }
    };

    // ==================== A320neo systems: startup / shutdown (2D panel) ====================
    (function () {
        const OPT_KEY = 'kxc.a320sys.opt.v1';
        const POS_KEY = 'kxc.a320sys.pos';
        const opt = Object.assign({ enabled: true, allowE: false, coldDark: true, gemod: true, binds: {} }, (() => { try { return JSON.parse(localStorage.getItem(OPT_KEY)) || {}; } catch (e) { return {}; } })());
        const saveOpt = () => { try { localStorage.setItem(OPT_KEY, JSON.stringify(opt)); } catch (e) { /* ignore */ } };

        const G = () => W.geofs;
        const inst = () => { try { return G().aircraft.instance; } catch (e) { return null; } };
        const V = () => { try { return G().animation.values || {}; } catch (e) { return {}; } };
        const is320 = () => { const i = inst(); try { return !!i && (String(i.id) === '33' || /a320\s*neo/i.test(i.aircraftRecord.name)); } catch (e) { return false; } };
        const active = () => opt.enabled && is320();
        const num = (x, d) => (typeof x === 'number' && isFinite(x) ? x : d);
        const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

        // ---------------------------------------------------------------- state
        const S = {
            sw: { bat1: false, bat2: false, ext: false, apuMaster: false, apuBleed: false, pumpsL: false, pumpsR: false,
                  mode: 'NORM', master1: false, master2: false,
                  beacon: false, nav: false, strobe: false, land: false, nose: 'OFF', rwyto: false, belts: false, nosmk: false },
            apu: { n: 0, egt: 15, flap: 0, avail: false, starting: false, startPress: false, cool: 0, availT: 0 },
            eng: [{ starting: false, fault: '', ph: 'off', t: 0 }, { starting: false, fault: '', ph: 'off', t: 0 }],
            memo: [], acId: null, initAt: 0, viaUs: false
        };
        const eOn = i => num(V()['engineOn' + (i + 1)], 0) > 0;
        const n2 = i => num(V()['N2Pct' + (i + 1)], 0);
        const egt = i => num(V()['EGT' + (i + 1)], 0);
        const onGround = () => { const i = inst(); return !!(i && i.groundContact); };
        const gs = () => num(V().groundSpeedKnt, num(V().kias, 0));

        // ---------------------------------------------------------------- engine start gate
        // GeoFS's own engine toggle (E key) is blocked on the ground: use the ENG MASTER switches.
        function hookEngines() {
            const i = inst(); if (!i) return;
            const P = Object.getPrototypeOf(i);
            if (P.__kxSys) return;
            const os = P.startEngines, ot = P.stopEngines;
            // a call with an engine list comes from a joystick bind (setEngineLeft / Right): it moves our ENG MASTER switch
            // GeoFS calls startEngines(null, 'Left' / 'Right') for those binds, or with a list of engine numbers
            const asMasters = (list, on, side) => {
                if (side === 'Left' || side === 'Right') list = [side === 'Left' ? 0 : 1];
                if (!Array.isArray(list) || !list.length) return false;
                list.forEach(k => { if (k === 0 || k === 1) S.sw[k ? 'master2' : 'master1'] = on; });
                if (panel.classList.contains('kx-open')) render();
                return true;
            };
            P.startEngines = function (list, side) {
                if (!S.viaUs && active() && performance.now() - S.initAt > 3000) {
                    if (asMasters(list, true, side)) return;
                    if (!opt.allowE && this.groundContact) { flash('USE ENG MASTER SWITCHES'); return; }
                }
                return os.apply(this, arguments);
            };
            P.stopEngines = function (list, side) {
                if (!S.viaUs && active() && performance.now() - S.initAt > 3000 && asMasters(list, false, side)) return;
                return ot.apply(this, arguments);
            };
            P.__kxSys = true;
        }
        function startEng(idx) { const i = inst(); S.viaUs = true; try { i.startEngines(null, idx ? 'Right' : 'Left'); } catch (e) { /* ignore */ } finally { S.viaUs = false; } }
        function stopEng(idx) { const i = inst(); S.viaUs = true; try { i.stopEngines(null, idx ? 'Right' : 'Left'); } catch (e) { /* ignore */ } finally { S.viaUs = false; } }

        // ---------------------------------------------------------------- lights (through Lights Lite / Visuals)
        const LL = () => W.geofsLightsLite;
        function lightWant() {
            const s = S.sw;
            return { beacon: s.beacon, nav: s.nav, strobe: s.strobe, landing: s.land, taxi: s.nose === 'TAXI', takeoff: s.nose === 'T.O.', turnoff: s.rwyto };
        }
        let lastLL = '';
        function pushLights(power) {
            const ll = LL(); if (!ll || !ll.settings || !ll.settings.switches) return;
            const sw = ll.settings.switches, want = lightWant();
            for (const k of Object.keys(want)) { const v = !!(want[k] && power); if (sw[k] !== v) sw[k] = v; }
            lastLL = JSON.stringify(sw);
        }
        function pullLights() {           // the user switched a light in the Lights Lite panel / with a bind
            const ll = LL(); if (!ll || !ll.settings || !ll.settings.switches) return;
            const sw = ll.settings.switches, now = JSON.stringify(sw);
            if (!lastLL || now === lastLL) return;
            S.sw.beacon = !!sw.beacon; S.sw.nav = !!sw.nav; S.sw.strobe = !!sw.strobe; S.sw.land = !!sw.landing; S.sw.rwyto = !!sw.turnoff;
            S.sw.nose = sw.takeoff ? 'T.O.' : sw.taxi ? 'TAXI' : 'OFF';
            lastLL = now;
        }

        // ---------------------------------------------------------------- aircraft load: cold & dark or ready
        function setReady(running) {
            const s = S.sw;
            Object.assign(s, { bat1: true, bat2: true, ext: false, apuMaster: false, apuBleed: false, pumpsL: true, pumpsR: true,
                mode: 'NORM', master1: running[0], master2: running[1], beacon: true, nav: true, strobe: !onGround(), belts: true, nosmk: true });
            Object.assign(S.apu, { n: 0, egt: 15, flap: 0, avail: false, starting: false, startPress: false, cool: 0 });
        }
        function setColdDark() {
            const s = S.sw;
            Object.assign(s, { bat1: false, bat2: false, ext: false, apuMaster: false, apuBleed: false, pumpsL: false, pumpsR: false,
                mode: 'NORM', master1: false, master2: false, beacon: false, nav: false, strobe: false, land: false, nose: 'OFF', rwyto: false, belts: false, nosmk: false });
            Object.assign(S.apu, { n: 0, egt: 15, flap: 0, avail: false, starting: false, startPress: false, cool: 0 });
            S.eng.forEach(e => { e.starting = false; e.fault = ''; if (e.ph === 'start') { e.ph = 'off'; e.sim = null; } });
        }
        function onAircraft() {
            S.initAt = performance.now();
            const run = [eOn(0), eOn(1)];
            if (run[0] || run[1] || !onGround() || !opt.coldDark) setReady(run);
            else setColdDark();
            pedestalAnims();
            lastLL = '';
            modeInit = false;          // MODE SEL hardware position is read again
        }

        let pedTick = 0;
        // 3D pedestal: ENG MASTER switches follow our switches (one per engine), thrust levers follow the
        // throttle also with the engines off (GeoFS's smoothThrottle stays at idle while an engine is off)
        const PED = [['engineSwitchLeft', 'enginesOn', 'kxEngMaster1'], ['engineSwitchRight', 'enginesOn', 'kxEngMaster2'],
            ['throttleLeverLeft', 'smoothThrottleLeft', 'kxThrL'], ['throttleLeverRight', 'smoothThrottleRight', 'kxThrR']];
        function pedestalAnims() {
            try {
                const P = inst().parts;
                PED.forEach(([n, from, to]) => {
                    const a = P[n] && (P[n].animations || []).find(x => x.type === 'rotate');
                    if (a && a.value === from) a.value = to;
                });
            } catch (e) { /* model without these parts */ }
        }

        // ---------------------------------------------------------------- GeoFS's own ECAM memo (cockpit screen)
        // Its memo lines read animation values: we point them at our switches and add APU / IGNITION memos.
        const MEMO_MAP = { landingLightsOn: 'kxLdgLt', seatBelts: 'kxSeatBelts', noSmoking: 'kxNoSmoking' };
        const MEMO_ADD = [{ text: 'APU AVAIL', value: 'kxApuAvail' }, { text: 'APU BLEED', value: 'kxApuBleed' }, { text: 'IGNITION', value: 'kxIgn' }];
        function ecamMemo() { try { return W.instruments.ECAM.defaultMemo; } catch (e) { return null; } }
        function patchMemo(on) {
            const M = ecamMemo(); if (!M || !M.left || !M.right) return;
            if (on && !M.__kx) {
                [...M.left, ...M.right].forEach(it => { if (MEMO_MAP[it.value]) { it.__kxOrig = it.value; it.value = MEMO_MAP[it.value]; } });
                MEMO_ADD.forEach(it => M.right.push(Object.assign({ __kx: 1 }, it)));
                M.__kx = true;
            } else if (!on && M.__kx) {
                M.left = M.left.filter(it => !it.__kxDyn);
                [...M.left, ...M.right].forEach(it => { if (it.__kxOrig) { it.value = it.__kxOrig; delete it.__kxOrig; } });
                M.right = M.right.filter(it => !it.__kx);
                M.__kx = false;
            }
        }
        const ECOL = { g: '#00ff08', c: '#00fffc', a: '#ff9a00' };
        const ECLS = { '#00fffc': 'c', '#ff9a00': 'a' };
        function memoLines() {           // the same lines (and colours) the cockpit ECAM shows
            const M = ecamMemo(), v = V(), out = [];
            if (!M) return out;
            [...(M.left || []), ...(M.right || [])].forEach(it => {
                const x = v[it.value];
                const on = it.gt !== undefined ? num(x, 0) > it.gt : !!x && x !== 0;
                if (on && !(it.notOnGround && onGround())) out.push([it.text, ECLS[it.color] || 'g']);
            });
            return out;
        }
        // our status lines (APU START, ENG 1 START, faults, ...) go onto the cockpit ECAM too, in their own colour
        function pushStatus() {
            const M = ecamMemo(); if (!M || !M.__kx) return;
            M.left = M.left.filter(it => !it.__kxDyn);
            statusLines().forEach(([t, c]) => M.left.push({ text: t, value: 'kxOne', color: ECOL[c], __kxDyn: 1 }));
            V().kxOne = 1;
        }

        // ---------------------------------------------------------------- display self test after power-up
        // Each display unit stays dark for a moment, shows SELF TEST IN PROGRESS, then comes alive.
        const BOOT = { '3d-ECAM-N1': [2.5, 14], '3d-PFD': [3.5, 21], '3d-ND': [4.0, 27], '3d-PFD2': [3.0, 22], '3d-ND2': [4.5, 28] };
        const boot = { at: 0, dur: {} };
        function startBoot() {
            boot.at = performance.now();
            Object.keys(BOOT).forEach(n => { boot.dur[n] = [BOOT[n][0] + Math.random() * 1.5, BOOT[n][1] + Math.random() * 7]; });
        }
        function screenOf(cv) {
            const i = inst(); if (!i || !i.parts || !cv) return null;
            for (const n of Object.keys(BOOT)) { const ri = i.parts[n] && i.parts[n].rendererInstance; if (ri && ri.canvasAPI === cv) return n; }
            return null;
        }
        function bootDraw(r) {
            if (!boot.at || !active() || !power.ac) return false;
            const cv = r && r.canvasAPI, n = screenOf(cv);
            if (!n || !boot.dur[n]) return false;
            const t = (performance.now() - boot.at) / 1000, [dark, done] = boot.dur[n];
            if (t > done) return false;
            const g = cv.context, w = cv.width, h = cv.height;
            g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
            g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
            if (t > dark) {
                g.fillStyle = '#e6e6e6'; g.textAlign = 'center'; g.textBaseline = 'middle';
                g.font = Math.round(h * 0.05) + 'px monospace';
                g.fillText('SELF TEST IN PROGRESS', w / 2, h * 0.47);
                g.fillText('(MAX 40 SECONDS)', w / 2, h * 0.55);
            }
            g.restore();
            return true;
        }
        function hookRenderers() {
            const R = W.instruments && W.instruments.renderers; if (!R) return;
            Object.keys(R).forEach(k => {
                const f = R[k];
                if (typeof f !== 'function' || f.__kxBoot) return;
                const w = function (r) { if (bootDraw(r)) return; if (active()) writeSim(); return f.apply(this, arguments); };
                w.__kxBoot = true; w.__orig = f;
                R[k] = w;
            });
        }

        // ---------------------------------------------------------------- engine start / shutdown simulation
        // GeoFS spools an engine to idle in about 2 s and down in 4 s. We run the real-world sequence ourselves and
        // show it on the ECAM: starter and dry motoring, light-off at about 20 % N2, EGT peak, idle after about a minute.
        // GeoFS's own engine is switched on near the end of the start; on shutdown it goes off at once and we show the run-down.
        const IDLE = { n2: 45.5, n1: 20, egt: 395, ff: 1100 };
        const live = k => ({ n2: n2(k), n1: num(V()['N1Pct' + (k + 1)], 0), egt: egt(k), ff: num(V()['FF' + (k + 1)], 0) });
        function beginStart(k, e) {
            const c = e.sim || { n2: 0, n1: 0, egt: 15, ff: 0 };
            e.ph = 'start'; e.t = 0; e.geo = false; e.sim = { n2: c.n2, n1: c.n1, egt: Math.max(15, c.egt), ff: 0 };
        }
        function beginStop(k, e) {
            const c = e.sim && e.ph !== 'off' ? e.sim : live(k);
            if (eOn(k)) stopEng(k);
            e.ph = 'stop'; e.t = 0; e.sim = { n2: c.n2, n1: c.n1, egt: c.egt, ff: 0 };
        }
        function simEngine(k, e, dt) {
            const x = e.sim; if (!x || e.ph === 'off') return;
            const ss = q => q <= 0 ? 0 : q >= 1 ? 1 : q * q * (3 - 2 * q);
            const app = (key, target, rate) => { x[key] += (target - x[key]) * Math.min(1, dt * rate); };
            e.t += dt;
            if (e.ph === 'start') {
                const t = e.t, tgt = eOn(k) ? live(k) : IDLE;
                if (t < 26) {                         // start valve open: N2 up to about 20 % (incl. dry motoring)
                    app('n2', 20 * ss(t / 22), 3); app('egt', 25, 0.2); x.ff = 0; app('n1', 2.5 * ss(t / 26), 1);
                } else if (t < 55) {                  // fuel + ignition: light-off, EGT peak, acceleration to idle
                    const q = (t - 26) / 29;
                    app('n2', 20 + (tgt.n2 - 20) * ss(q), 2);
                    app('n1', 2.5 + (tgt.n1 - 2.5) * ss((t - 30) / 25), 2);
                    const peak = t < 38 ? 25 + 590 * ss((t - 27) / 11) : 615 - (615 - tgt.egt) * ss((t - 38) / 17);
                    app('egt', peak, 1.5);
                    app('ff', t < 27 ? 0 : tgt.ff * (0.45 + 0.55 * ss(q)), 2);
                    if (!e.geo && t > 50) { e.geo = true; startEng(k); }   // GeoFS's engine (thrust, sounds) from here
                } else {                              // blend into GeoFS's own values, then hand over
                    ['n2', 'n1', 'egt', 'ff'].forEach(key => app(key, tgt[key], 1.5));
                    if (!e.geo) { e.geo = true; startEng(k); }
                    if (t > 60) { e.ph = 'off'; e.sim = null; e.starting = false; }
                }
            } else if (e.ph === 'stop') {             // run-down: N2 over about 50 s, EGT cools slower
                x.n2 *= Math.exp(-dt / 14); x.n1 *= Math.exp(-dt / 9); x.ff = 0;
                x.egt += (15 - x.egt) * Math.min(1, dt / 45);
                if (x.n2 < 0.3 && x.egt < 60) { e.ph = 'off'; e.sim = null; }
            }
        }
        function writeSim() {                     // our values over GeoFS's, for the ECAM and the panel
            const v = V();
            S.eng.forEach((e, k) => {
                if (!e.sim || e.ph === 'off') return;
                const n = k + 1;
                v['N2Pct' + n] = e.sim.n2; v['N1Pct' + n] = e.sim.n1; v['EGT' + n] = e.sim.egt; v['FF' + n] = e.sim.ff;
            });
        }

        // ---------------------------------------------------------------- GEMOD sounds: APU and seat belt sign follow our switches
        let geT = 0, geBelt = null;
        function syncGemod() {
            if (!opt.gemod) return;
            const now = performance.now(); if (now - geT < 600) return;
            const s = S.sw, a = S.apu;
            const apuB = document.getElementById('gemod-apu'), beltB = document.getElementById('gemod-seatbelt');
            if (apuB) {
                const want = a.starting || a.avail || (a.cool > 0 && a.n > 1), st = W._GE_apuState;
                if ((want && st === 'off') || (!want && st === 'on')) { apuB.click(); geT = now; }
            }
            if (beltB && typeof W._GE_seatbeltOn === 'boolean') {
                if (geBelt !== null && W._GE_seatbeltOn !== geBelt) s.belts = W._GE_seatbeltOn;   // switched in the GEMOD panel
                const want = s.belts && power.dc;
                if (W._GE_seatbeltOn !== want) { beltB.click(); geT = now; }
                geBelt = W._GE_seatbeltOn;
            }
        }

        // ---------------------------------------------------------------- hardware: ENG MASTER switches bound in GeoFS
        // GeoFS button binds setEngineLeft / Right (and 1 / 2) move our ENG MASTER switches instead of starting the engine.
        function hookSetters() {
            const st = W.controls && W.controls.setters; if (!st || st.__kxSys) return;
            const map = { setEngineLeft: [0], setEngine1: [0], setEngineRight: [1], setEngine2: [1], setEngines: [0, 1] };
            Object.keys(map).forEach(n => {
                const o = st[n]; if (!o) return;
                ['set', 'unset'].forEach(fn => {
                    const f = o[fn]; if (typeof f !== 'function') return;
                    o[fn] = function () {
                        if (!active()) return f.apply(this, arguments);
                        map[n].forEach(k => { S.sw[k ? 'master2' : 'master1'] = fn === 'set'; });
                        if (panel.classList.contains('kx-open')) render();
                    };
                });
            });
            const t = st.toggleEngines;
            if (t && typeof t.set === 'function') {
                const f = t.set;
                t.set = function () {
                    if (active() && !opt.allowE && onGround()) { flash('USE ENG MASTER SWITCHES'); return; }
                    return f.apply(this, arguments);
                };
            }
            st.__kxSys = true;
        }

        // ---------------------------------------------------------------- hardware: ENG MODE SEL (CRANK / IGN buttons, NORM = neither)
        let listen = null;              // 'crank' | 'ign' while waiting for a button
        const prevBtn = {};
        const pads = () => [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(Boolean);
        const held = b => { if (!b) return false; const p = pads().find(x => x.id === b.gp); return !!(p && p.buttons[b.b] && p.buttons[b.b].pressed); };
        let modeInit = false;
        function pollPads() {
            const list = pads();
            if (listen) {
                for (const p of list) p.buttons.forEach((btn, i) => {
                    const key = p.id + '#' + i, was = prevBtn[key];
                    prevBtn[key] = btn.pressed;
                    if (listen && btn.pressed && was === false) { opt.binds[listen] = { gp: p.id, b: i }; saveOpt(); listen = null; modeInit = false; render(); }
                });
                return;
            }
            for (const p of list) p.buttons.forEach((btn, i) => { prevBtn[p.id + '#' + i] = btn.pressed; });
            if (!active()) return;
            const B = opt.binds;
            // ENG MASTER 1 / 2: switch up = button held = ON
            ['master1', 'master2'].forEach(k => {
                if (!B[k]) return;
                const h = held(B[k]);
                if (!modeInit || h !== pollPads[k]) { S.sw[k] = h; if (panel.classList.contains('kx-open')) render(); }
                pollPads[k] = h;
            });
            if (B.crank || B.ign) {
                const c = held(B.crank), g = held(B.ign);
                const st = c ? 'CRANK' : g ? 'IGN' : 'NORM';
                if (!modeInit || st !== pollPads.last) { S.sw.mode = st; if (panel.classList.contains('kx-open')) render(); }
                pollPads.last = st;
            }
            modeInit = true;
        }
        setInterval(pollPads, 50);

        // ---------------------------------------------------------------- memos
        let flashMsg = '', flashUntil = 0;
        function flash(t) { flashMsg = t; flashUntil = performance.now() + 4000; }

        // ---------------------------------------------------------------- systems, 10x per second
        let lastT = performance.now();
        const power = { dc: false, ac: false, extAvail: false, gen: [false, false], apuGen: false, bleed: false };
        function tick() {
            const now = performance.now(), dt = Math.min(0.5, (now - lastT) / 1000); lastT = now;
            const i = inst();
            if (!i || !active()) {
                if (S.acInst) {             // systems off / other aircraft: GeoFS drives the ENG MASTER switches again
                    try { const P = S.acInst.parts; ['engineSwitchLeft', 'engineSwitchRight'].forEach(n => { const x = P[n] && (P[n].animations || []).find(y => /^kxEngMaster/.test(y.value)); if (x) x.value = 'enginesOn'; }); } catch (e) { /* ignore */ }
                    S.acInst = null;
                }
                patchMemo(false);
                S.acId = null; return;
            }
            if (i !== S.acInst || String(i.id) !== S.acId) { S.acInst = i; S.acId = String(i.id); hookEngines(); onAircraft(); S.prevAc = null; }
            patchMemo(true);
            hookRenderers();
            pullLights();
            const s = S.sw, a = S.apu;

            power.extAvail = onGround() && gs() < 2;
            if (s.ext && !power.extAvail) s.ext = false;
            power.dc = s.bat1 || s.bat2 || s.ext;
            power.gen = [0, 1].map(k => eOn(k) && S.eng[k].ph !== 'start' && n2(k) > 40);   // GeoFS idle N2 is about 45 %

            // APU
            if (s.apuMaster && power.dc) a.flap = Math.min(1, a.flap + dt / 3);
            else if (!s.apuMaster) a.flap = Math.max(0, a.flap - dt / 3);
            if (a.startPress && s.apuMaster && power.dc && a.flap >= 1 && a.n < 5 && !a.starting) { a.starting = true; a.startPress = false; a.t = 0; }
            if (!s.apuMaster || !power.dc) { a.startPress = false; a.starting = false; }
            const amb = 15;
            const ss = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
            if (a.starting) {
                // starter 0-8 s (N to 10 %), light-off, acceleration to 95 % at about 43 s, AVAIL 2 s later
                a.t += dt;
                a.n = a.t < 8 ? 10 * ss(a.t / 8) : a.t < 36 ? 10 + 75 * ss((a.t - 8) / 28) : Math.min(100, 85 + 15 * ss((a.t - 36) / 8));
                const peak = a.t < 9 ? amb : a.t < 24 ? amb + 745 * ss((a.t - 9) / 15) : 760 - 340 * ss((a.t - 24) / 20);
                a.egt += (peak - a.egt) * Math.min(1, dt * 2);
                if (a.n >= 95) { a.availT += dt; if (a.availT > 2) { a.avail = true; a.starting = false; } }
            } else if (a.avail && s.apuMaster && power.dc) {
                a.n += (100 - a.n) * Math.min(1, dt); a.egt += (420 - a.egt) * Math.min(1, dt * 0.3);
            } else {
                if (a.avail && !s.apuMaster) { a.avail = false; a.cool = s.apuBleed ? 60 : 10; }   // shutdown: cool-down first
                if (a.cool > 0 && power.dc) a.cool -= dt;
                else { a.n *= Math.exp(-dt / 11); if (a.n < 0.3) a.n = 0; a.availT = 0; a.avail = false; }   // about 45 s spool-down
                a.egt += (amb + a.n * 3.5 - a.egt) * Math.min(1, dt * 0.08);
            }
            power.apuGen = a.avail;
            power.ac = power.gen[0] || power.gen[1] || power.apuGen || s.ext;
            power.bleed = (s.apuBleed && a.avail) || power.gen[0] || power.gen[1];

            // engines
            [0, 1].forEach(k => {
                const m = k ? s.master2 : s.master1, e = S.eng[k], pumps = (k ? s.pumpsR : s.pumpsL) && power.ac;
                simEngine(k, e, dt);
                if (!m) {
                    e.fault = '';
                    if (e.ph === 'start' || eOn(k)) beginStop(k, e);
                    e.starting = false;
                    return;
                }
                if (e.ph === 'start') { e.starting = true; return; }
                if (eOn(k)) { e.starting = false; e.fault = ''; return; }
                if (s.mode !== 'IGN') { e.fault = s.mode === 'CRANK' ? '' : 'MODE NORM'; return; }
                if (!power.dc) { e.fault = 'NO POWER'; return; }
                if (!power.bleed) { e.fault = 'NO BLEED AIR'; return; }
                if (!pumps) { e.fault = 'NO FUEL PRESS'; return; }
                e.fault = ''; e.starting = true; beginStart(k, e);
            });

            // 3D ENG MASTER switches, ECAM memo values
            const v = V();
            v.kxEngMaster1 = s.master1 ? 1 : 0;
            v.kxEngMaster2 = s.master2 ? 1 : 0;
            const thr = k => { const t = v[k ? 'throttleRight' : 'throttleLeft']; return Math.max(0, typeof t === 'number' ? t : (W.controls && W.controls.throttle) || 0); };
            v.kxThrL = thr(0); v.kxThrR = thr(1);
            if (!(++pedTick % 60)) pedestalAnims();          // parts can be rebuilt after the aircraft loads
            v.kxLdgLt = s.land && power.dc ? 1 : 0;
            v.kxSeatBelts = s.belts && power.dc ? 1 : 0;
            v.kxNoSmoking = s.nosmk && power.dc ? 1 : 0;
            v.kxApuAvail = a.avail ? 1 : 0;
            v.kxApuBleed = a.avail && s.apuBleed ? 1 : 0;
            v.kxIgn = s.mode === 'IGN' && (S.eng[0].starting || S.eng[1].starting || eOn(0) || eOn(1)) ? 1 : 0;

            // displays: self test when AC power comes on (not when the aircraft loads with power already on)
            pushStatus();
            syncGemod();
            hookSetters();

            if (S.prevAc === false && power.ac) startBoot();
            if (!power.ac) boot.at = 0;
            S.prevAc = power.ac;

            writeSim();
            pushLights(power.dc);
        }

        // cockpit screens go dark without AC power (after GeoFS has set them up for this frame)
        // GeoFS only sets the screens visible again when the camera view changes, so the ones we hid are switched
        // back on by us as soon as there is AC power (in the cockpit view; outside, GeoFS takes care of it).
        const SCREENS = ['3d-PFD', '3d-ND', '3d-ECAM-N1', '3d-PFD2', '3d-ND2'];
        const hiddenScreens = new Set();
        const screenModel = (i, n) => { const m = i.parts[n] && i.parts[n]['3dmodel']; return m && (m._model || m); };
        function preRender() {
            const i = inst(); if (!i || !i.parts) return;
            if (active() && !power.ac) {
                for (const n of SCREENS) { try { const mm = screenModel(i, n); if (mm && mm.show) { mm.show = false; hiddenScreens.add(mm); } } catch (e) { /* ignore */ } }
                return;
            }
            if (!hiddenScreens.size) return;
            let cockpitView = false; try { cockpitView = /cockpit/i.test(G().camera.currentModeName); } catch (e) { /* ignore */ }
            if (cockpitView) for (const n of SCREENS) { try { const mm = screenModel(i, n); if (mm && hiddenScreens.has(mm)) mm.show = true; } catch (e) { /* ignore */ } }
            hiddenScreens.clear();
        }
        let hooked = false;
        setInterval(() => {
            tick();
            if (!hooked) { try { G().api.viewer.scene.preRender.addEventListener(preRender); hooked = true; } catch (e) { /* not ready */ } }
            if (panel.classList.contains('kx-open')) render();
        }, 100);

        // ---------------------------------------------------------------- memos for the panel (ECAM style)
        function memos() { return power.ac ? memoLines() : statusLines(); }
        function statusLines() {
            const s = S.sw, a = S.apu, out = [];
            if (!power.dc) out.push(['ELEC: NO POWER', 'a']);
            else if (!power.ac) out.push(['ELEC: BATTERY ONLY', 'a']);
            if (a.starting) out.push(['APU START', 'c']);
            if (a.cool > 0 && !s.apuMaster && a.n > 1) out.push(['APU COOLING ' + Math.ceil(a.cool) + ' s', 'c']);
            S.eng.forEach((e, k) => {
                if (e.starting) out.push(['ENG ' + (k + 1) + ' START', 'c']);
                else if (e.fault) out.push(['ENG ' + (k + 1) + ' START FAULT: ' + e.fault, 'a']);
            });
            if (s.mode === 'IGN' && eOn(0) && eOn(1) && !S.eng[0].starting && !S.eng[1].starting) out.push(['ENG MODE SEL: SET NORM', 'c']);
            if (flashMsg && performance.now() < flashUntil) out.unshift([flashMsg, 'a']);
            return out;
        }

        // ---------------------------------------------------------------- panel
        const css = document.createElement('style');
        css.textContent = `
#kxs-panel .kxs-grid{display:flex;flex-wrap:wrap;gap:5px}
#kxs-panel .kxs-pb{all:unset;box-sizing:border-box;width:64px;height:44px;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:2px;
  background:linear-gradient(#2b3036,#16191d);border:1px solid #050607;border-radius:4px;cursor:pointer;box-shadow:inset 0 1px 0 rgba(255,255,255,.10)}
#kxs-panel .kxs-pb:hover{filter:brightness(1.2)}
#kxs-panel .kxs-pb b{font:800 8.5px Arial,Helvetica,sans-serif;color:#c9ced4;letter-spacing:.3px;text-align:center;line-height:1.05}
#kxs-panel .kxs-pb span{font:700 8px monospace;min-width:40px;text-align:center;border-radius:2px;padding:1px 2px;color:#3a4047;background:#0d0f12}
#kxs-panel .kxs-pb span.on{color:#5fc8ff;background:#0d1a24}
#kxs-panel .kxs-pb span.off{color:#e9eef2}
#kxs-panel .kxs-pb span.avail{color:#4dff6a;background:#0d1f12}
#kxs-panel .kxs-pb span.fault{color:#ffb000;background:#241a0d}
#kxs-panel .kxs-seg{display:flex;border:1px solid #575e68;border-radius:4px;overflow:hidden}
#kxs-panel .kxs-seg button{all:unset;cursor:pointer;padding:3px 8px;font:700 9px Arial,Helvetica,sans-serif;color:#c9ced4;background:#20242a}
#kxs-panel .kxs-seg button.sel{background:#23445a;color:#fff}
#kxs-panel .kxs-memo{background:#03070a;border:1px solid #2a3138;border-radius:4px;padding:5px 7px;min-height:76px;font:10.5px/1.45 monospace}
#kxs-panel .kxs-memo .g{color:#4dff6a}#kxs-panel .kxs-memo .a{color:#ffb000}#kxs-panel .kxs-memo .c{color:#5fc8ff}
#kxs-panel .kxs-num{font:10px/1.5 monospace;color:#9fe8b8}
#kxs-panel .kxs-num i{font-style:normal;color:#8d949d}
`;
        document.head.appendChild(css);
        const panel = document.createElement('div');
        panel.id = 'kxs-panel';
        panel.className = 'kx-panel';
        panel.innerHTML = '<div class="kx-head">A320neo SYSTEMS<span class="kx-sub">startup / shutdown</span><button class="kx-x" data-x>×</button></div>' +
            '<div class="kx-body"><div class="kx-col" id="kxs-c1"></div><div class="kx-col" id="kxs-c2"></div></div>';
        document.body.appendChild(panel);
        KX.shield(panel);
        const drag = KX.draggable(panel, panel.querySelector('.kx-head'), POS_KEY);
        panel.querySelector('[data-x]').addEventListener('click', () => setOpen(false));
        function setOpen(o) {
            panel.classList.toggle('kx-open', o);
            if (o) { render(); drag.place(document.getElementById('kxa-barbtn')); if (KX.front) KX.front(panel); }
        }

        const c1 = panel.querySelector('#kxs-c1'), c2 = panel.querySelector('#kxs-c2');
        const sec = (parent, title) => { const d = document.createElement('div'); d.className = 'kx-sec'; d.innerHTML = '<h4>' + title + '</h4><div class="kxs-grid"></div>'; parent.appendChild(d); return d.querySelector('.kxs-grid'); };
        const btns = [];
        // a pushbutton: label, lens function -> [text, class], click
        function pb(parent, label, lens, click) {
            const b = document.createElement('button');
            b.type = 'button'; b.className = 'kxs-pb';
            b.innerHTML = '<b></b><span></span>';
            b.querySelector('b').textContent = label;
            b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); click(); b.blur(); render(); });
            parent.appendChild(b);
            btns.push({ b, lens });
        }
        const toggle = k => () => { S.sw[k] = !S.sw[k]; };
        const onOff = k => () => (S.sw[k] ? ['ON', 'on'] : ['OFF', 'off']);
        const lit = k => () => (S.sw[k] ? ['ON', 'on'] : ['', '']);

        let g = sec(c1, 'ELEC');
        pb(g, 'BAT 1', () => (S.sw.bat1 ? ['', ''] : ['OFF', 'off']), toggle('bat1'));
        pb(g, 'BAT 2', () => (S.sw.bat2 ? ['', ''] : ['OFF', 'off']), toggle('bat2'));
        pb(g, 'EXT PWR', () => (S.sw.ext ? ['ON', 'on'] : power.extAvail ? ['AVAIL', 'avail'] : ['', '']), () => { if (power.extAvail || S.sw.ext) S.sw.ext = !S.sw.ext; else flash('EXT PWR: ONLY PARKED ON THE GROUND'); });
        g = sec(c1, 'APU');
        pb(g, 'MASTER SW', () => (S.sw.apuMaster ? ['ON', 'on'] : ['', '']), toggle('apuMaster'));
        pb(g, 'START', () => (S.apu.avail ? ['AVAIL', 'avail'] : S.apu.starting || S.apu.startPress ? ['ON', 'on'] : ['', '']), () => { if (S.sw.apuMaster) S.apu.startPress = true; else flash('APU: MASTER SW FIRST'); });
        pb(g, 'APU BLEED', onOff('apuBleed'), toggle('apuBleed'));
        const apuNum = document.createElement('div'); apuNum.className = 'kxs-num'; g.parentNode.appendChild(apuNum);
        g = sec(c1, 'FUEL');
        pb(g, 'L TK PUMPS', () => (S.sw.pumpsL ? ['', ''] : ['OFF', 'off']), toggle('pumpsL'));
        pb(g, 'R TK PUMPS', () => (S.sw.pumpsR ? ['', ''] : ['OFF', 'off']), toggle('pumpsR'));
        g = sec(c1, 'EXT LT / SIGNS');
        pb(g, 'BEACON', lit('beacon'), toggle('beacon'));
        pb(g, 'NAV & LOGO', lit('nav'), toggle('nav'));
        pb(g, 'STROBE', lit('strobe'), toggle('strobe'));
        pb(g, 'LAND', lit('land'), toggle('land'));
        pb(g, 'NOSE', () => (S.sw.nose === 'OFF' ? ['OFF', 'off'] : [S.sw.nose, 'on']), () => { S.sw.nose = S.sw.nose === 'OFF' ? 'TAXI' : S.sw.nose === 'TAXI' ? 'T.O.' : 'OFF'; });
        pb(g, 'RWY TURN OFF', lit('rwyto'), toggle('rwyto'));
        pb(g, 'SEAT BELTS', lit('belts'), toggle('belts'));
        pb(g, 'NO SMOKING', lit('nosmk'), toggle('nosmk'));

        g = sec(c2, 'ENG');
        const seg = document.createElement('div');
        seg.className = 'kx-row';
        seg.innerHTML = '<span class="kx-l">MODE</span><div class="kxs-seg"><button data-m="CRANK">CRANK</button><button data-m="NORM">NORM</button><button data-m="IGN">IGN / START</button></div>';
        g.parentNode.insertBefore(seg, g);
        seg.querySelectorAll('button').forEach(b => b.addEventListener('click', e => { e.preventDefault(); S.sw.mode = b.dataset.m; b.blur(); render(); }));
        pb(g, 'ENG 1 MASTER', () => (S.sw.master1 ? ['ON', 'on'] : ['OFF', 'off']), toggle('master1'));
        pb(g, 'ENG 2 MASTER', () => (S.sw.master2 ? ['ON', 'on'] : ['OFF', 'off']), toggle('master2'));
        pb(g, 'PARK BRK', () => (num(V().parkingBrake, 0) > 0.5 ? ['ON', 'on'] : ['OFF', 'off']), () => { try { W.controls.setters.toggleParkingBrake.set(); } catch (e) { /* ignore */ } });
        const engNum = document.createElement('div'); engNum.className = 'kxs-num'; g.parentNode.appendChild(engNum);
        const mg = document.createElement('div'); mg.className = 'kx-sec'; mg.innerHTML = '<h4>ECAM MEMO <span class="kx-mut">as in the cockpit</span></h4><div class="kxs-memo"></div>'; c2.appendChild(mg);
        const memoBox = mg.querySelector('.kxs-memo');
        const og = document.createElement('div'); og.className = 'kx-sec';
        og.innerHTML = '<h4>OPTIONS</h4>' +
            '<div class="kx-grid2"><button class="kx-btn" data-a="cd">COLD &amp; DARK</button><button class="kx-btn kx-primary" data-a="ready">QUICK READY</button></div>' +
            '<div class="kx-row"><label for="kxs-on">Systems on (A320neo)</label><input type="checkbox" class="kx-sw" id="kxs-on"></div>' +
            '<div class="kx-row"><label for="kxs-cd">Cold &amp; dark at the gate</label><input type="checkbox" class="kx-sw" id="kxs-cd"></div>' +
            '<div class="kx-row"><label for="kxs-e">Allow the E key on the ground</label><input type="checkbox" class="kx-sw" id="kxs-e"></div>' +
            '<div class="kx-row"><label for="kxs-ge">GEMOD sounds (APU, seat belts)</label><input type="checkbox" class="kx-sw" id="kxs-ge"></div>' +
            '<div class="kx-row"><span class="kx-l">ENG MASTER 1</span><button class="kx-btn kx-key" data-bind="master1"></button></div>' +
            '<div class="kx-row"><span class="kx-l">ENG MASTER 2</span><button class="kx-btn kx-key" data-bind="master2"></button></div>' +
            '<div class="kx-row"><span class="kx-l">MODE SEL CRANK</span><button class="kx-btn kx-key" data-bind="crank"></button></div>' +
            '<div class="kx-row"><span class="kx-l">MODE SEL IGN / START</span><button class="kx-btn kx-key" data-bind="ign"></button></div>' +
            '<div class="kx-mut">Click bind, then flip the switch / turn the knob to that position. ENG MASTER: up = ON. MODE SEL: NORM = neither button.</div>';
        c2.appendChild(og);
        og.querySelector('[data-a="cd"]').addEventListener('click', () => { [0, 1].forEach(k => { if (eOn(k)) beginStop(k, S.eng[k]); }); setColdDark(); render(); });
        og.querySelector('[data-a="ready"]').addEventListener('click', () => { setReady([true, true]); S.eng.forEach(e => { e.ph = 'off'; e.sim = null; e.starting = false; }); [0, 1].forEach(k => { if (!eOn(k)) startEng(k); }); render(); });
        og.querySelectorAll('[data-bind]').forEach(b => b.addEventListener('click', e => {
            e.preventDefault(); b.blur();
            const k = b.dataset.bind;
            if (listen === k) listen = null;
            else if (e.shiftKey) { delete opt.binds[k]; saveOpt(); }
            else listen = k;
            render();
        }));
        [['kxs-on', 'enabled'], ['kxs-cd', 'coldDark'], ['kxs-e', 'allowE'], ['kxs-ge', 'gemod']].forEach(([id, k]) => {
            const el = og.querySelector('#' + id); el.checked = !!opt[k];
            el.addEventListener('change', () => { opt[k] = el.checked; saveOpt(); el.blur(); if (k === 'enabled') S.acId = null; });
        });

        function render() {
            btns.forEach(({ b, lens }) => { const [t, c] = lens(); const sp = b.querySelector('span'); if (sp.textContent !== t) sp.textContent = t; sp.className = c; });
            seg.querySelectorAll('button').forEach(b => b.classList.toggle('sel', b.dataset.m === S.sw.mode));
            const a = S.apu;
            apuNum.innerHTML = '<i>APU</i> N ' + Math.round(a.n) + '%  <i>EGT</i> ' + Math.round(a.egt) + '°C  <i>FLAP</i> ' + (a.flap >= 1 ? 'OPEN' : a.flap > 0 ? 'MOVING' : 'CLOSED');
            engNum.innerHTML = [0, 1].map(k => '<i>ENG ' + (k + 1) + '</i> N2 ' + n2(k).toFixed(1) + '%  <i>EGT</i> ' + Math.round(egt(k)) + '°C').join('<br>') +
                '<br><i>AC</i> ' + (power.ac ? 'ON' : 'OFF') + '  <i>DC</i> ' + (power.dc ? 'ON' : 'OFF') + '  <i>BLEED</i> ' + (power.bleed ? 'PRESS' : '--');
            const m = memos();
            memoBox.innerHTML = m.length ? m.map(([t, c]) => '<div class="' + c + '">' + t + '</div>').join('') : '<div class="c">—</div>';
            og.querySelector('#kxs-on').checked = !!opt.enabled;
            og.querySelectorAll('[data-bind]').forEach(b => {
                const k = b.dataset.bind, x = opt.binds[k];
                const t = listen === k ? 'press…' : x ? 'btn ' + x.b : 'bind';
                if (b.textContent !== t) b.textContent = t;
                b.classList.toggle('kx-listen', listen === k);
                b.title = x ? x.gp + ', button ' + x.b + ' (Shift+click = remove)' : 'Click, then press the button on your quadrant';
            });
        }

        KXC.register({ id: 'a320sys', name: 'A320neo Systems', order: 0.5,
            available: () => is320(), missing: () => 'A320neo only',
            isOpen: () => panel.classList.contains('kx-open'), toggle: () => setOpen(!panel.classList.contains('kx-open')) });
        // ---------------------------------------------------------------- 3D cockpit: click the switches on the model
        // Hotspots are points on the A320neo cockpit model (glTF space, metres), measured on the GeoFS model.
        // A click casts a ray from the camera; the hotspot closest to that ray (within its radius) is pressed.
        // Pushbuttons get their own caps with lit legends (OFF white, ON blue, AVAIL green, FAULT amber).
        const OVH_N = [-0.3684, -0.9297, 0];          // overhead panel normal (towards the pilot)
        const OVH_U = [-0.9297, 0.3684, 0];           // "up" on the panel as the pilot sees it
        const OVH_R = [0, 0, 1];                      // "right"
        const lensPb = (lower, upper) => ({ lower, upper });
        const HOT = [
            { id: 'bat1', p: [14.4306, 2.2496, -0.0210], label: 'BAT 1', act: toggle('bat1'), lens: lensPb(() => (S.sw.bat1 ? '' : 'off'), () => '') },
            { id: 'bat2', p: [14.4310, 2.2494, 0.0014], label: 'BAT 2', act: toggle('bat2'), lens: lensPb(() => (S.sw.bat2 ? '' : 'off'), () => '') },
            { id: 'ext', p: [14.4886, 2.2268, 0.0430], label: 'EXT PWR', act: () => extClick(), lens: lensPb(() => (S.sw.ext ? 'on' : ''), () => (!S.sw.ext && power.extAvail ? 'avail' : '')) },
            { id: 'pumpL1', p: [14.3884, 2.2661, -0.1182], label: 'L TK PUMP 1', act: toggle('pumpsL'), lens: lensPb(() => (S.sw.pumpsL ? '' : 'off'), () => '') },
            { id: 'pumpL2', p: [14.3891, 2.2658, -0.0859], label: 'L TK PUMP 2', act: toggle('pumpsL'), lens: lensPb(() => (S.sw.pumpsL ? '' : 'off'), () => '') },
            { id: 'pumpR1', p: [14.3909, 2.2651, 0.0873], label: 'R TK PUMP 1', act: toggle('pumpsR'), lens: lensPb(() => (S.sw.pumpsR ? '' : 'off'), () => '') },
            { id: 'pumpR2', p: [14.3915, 2.2649, 0.1176], label: 'R TK PUMP 2', act: toggle('pumpsR'), lens: lensPb(() => (S.sw.pumpsR ? '' : 'off'), () => '') },
            { id: 'apuBleed', p: [14.5965, 2.1844, 0.0000], label: 'APU BLEED', act: toggle('apuBleed'), lens: lensPb(() => (S.sw.apuBleed ? 'on' : ''), () => '') },
            { id: 'apuMaster', p: [14.6832, 2.1504, -0.0007], label: 'APU MASTER SW', act: toggle('apuMaster'), lens: lensPb(() => (S.sw.apuMaster ? 'on' : ''), () => '') },
            { id: 'apuStart', p: [14.7305, 2.1319, -0.0011], label: 'APU START', act: () => apuStartClick(), lens: lensPb(() => (S.apu.starting || S.apu.startPress ? 'on' : ''), () => (S.apu.avail ? 'avail' : '')) },
            { id: 'strobe', p: [14.6855, 2.1483, -0.1316], label: 'STROBE', act: toggle('strobe'), state: () => (S.sw.strobe ? 'ON' : 'OFF') },
            { id: 'beacon', p: [14.6927, 2.1504, -0.1051], label: 'BEACON', act: toggle('beacon'), state: () => (S.sw.beacon ? 'ON' : 'OFF') },
            { id: 'nav', p: [14.6877, 2.1484, -0.0438], label: 'NAV & LOGO', act: toggle('nav'), state: () => (S.sw.nav ? 'ON' : 'OFF') },
            { id: 'rwyto', p: [14.7315, 2.1301, -0.1313], label: 'RWY TURN OFF', act: toggle('rwyto'), state: () => (S.sw.rwyto ? 'ON' : 'OFF') },
            { id: 'landL', p: [14.7374, 2.1314, -0.1062], label: 'LAND L', act: toggle('land'), state: () => (S.sw.land ? 'ON' : 'RETRACT') },
            { id: 'landR', p: [14.7389, 2.1316, -0.0758], label: 'LAND R', act: toggle('land'), state: () => (S.sw.land ? 'ON' : 'RETRACT') },
            { id: 'nose', p: [14.7354, 2.1305, -0.0445], label: 'NOSE', act: () => { S.sw.nose = S.sw.nose === 'OFF' ? 'TAXI' : S.sw.nose === 'TAXI' ? 'T.O.' : 'OFF'; }, state: () => S.sw.nose },
            { id: 'belts', p: [14.7317, 2.1320, 0.0371], label: 'SEAT BELTS', act: toggle('belts'), state: () => (S.sw.belts ? 'ON' : 'OFF') },
            { id: 'nosmk', p: [14.7309, 2.1317, 0.0632], label: 'NO SMOKING', act: toggle('nosmk'), state: () => (S.sw.nosmk ? 'ON' : 'OFF') }
        ];
        const RADIUS = 0.013;

        const CZ = () => W.Cesium || Cesium;
        const cockpitModel = () => { try { const p = inst().parts.cockpit; const m = p && p['3dmodel']; return (m && (m._model || m)) || null; } catch (e) { return null; } };
        const modelMat = () => { const m = cockpitModel(); return m && m._sceneGraph && m._sceneGraph._computedModelMatrix; };
        const inCockpit = () => { try { return /cockpit/i.test(G().camera.currentModeName); } catch (e) { return false; } };
        const can3d = () => active() && inCockpit() && !!modelMat();

        // ray from a mouse position into the model's glTF space
        let scratchInv = null;
        function rayAt(cx, cy) {
            const C3 = CZ().Cartesian3, M4 = CZ().Matrix4; if (!scratchInv) scratchInv = new M4();
            const sc = G().api.viewer.scene, r = sc.canvas.getBoundingClientRect();
            const ray = sc.camera.getPickRay(new (CZ().Cartesian2)(cx - r.left, cy - r.top));
            if (!ray) return null;
            M4.inverse(modelMat(), scratchInv);
            const o = M4.multiplyByPoint(scratchInv, ray.origin, new C3());
            const d = C3.normalize(M4.multiplyByPointAsVector(scratchInv, ray.direction, new C3()), new C3());
            return { o, d };
        }
        function hotAt(cx, cy) {
            const r = rayAt(cx, cy); if (!r) return null;
            let best = null, bestD = Infinity;
            for (const h of HOT) {
                const vx = h.p[0] - r.o.x, vy = h.p[1] - r.o.y, vz = h.p[2] - r.o.z;
                const t = vx * r.d.x + vy * r.d.y + vz * r.d.z;
                if (t <= 0.05 || t > 3) continue;
                const px = vx - r.d.x * t, py = vy - r.d.y * t, pz = vz - r.d.z * t;
                const dist = Math.sqrt(px * px + py * py + pz * pz);
                if (dist < RADIUS && dist < bestD) { bestD = dist; best = h; }
            }
            return best;
        }
        function extClick() { if (power.extAvail || S.sw.ext) S.sw.ext = !S.sw.ext; else flash('EXT PWR: ONLY PARKED ON THE GROUND'); }
        function apuStartClick() { if (S.sw.apuMaster) S.apu.startPress = true; else flash('APU: MASTER SW FIRST'); }

        // tooltip
        const tip = document.createElement('div');
        tip.style.cssText = 'position:fixed;z-index:100002;display:none;pointer-events:none;padding:3px 7px;border-radius:4px;background:rgba(10,12,15,.92);border:1px solid rgba(255,255,255,.25);color:#e8eaed;font:11px/1.3 monospace;white-space:nowrap';
        document.body.appendChild(tip);
        function stateText(h) {
            if (h.state) return h.state();
            const lo = h.lens.lower(), up = h.lens.upper();
            return [up && up.toUpperCase(), lo === 'off' ? 'OFF' : lo === 'on' ? 'ON' : ''].filter(Boolean).join(' / ') || '—';
        }
        let hover = null;
        function onMove(e) {
            if (!can3d()) { if (hover) { hover = null; tip.style.display = 'none'; setCursor(false); } return; }
            if (e.buttons) return;                     // dragging the view
            const h = hotAt(e.clientX, e.clientY);
            hover = h;
            setCursor(!!h);
            if (!h) { tip.style.display = 'none'; return; }
            tip.textContent = h.label + '  ' + stateText(h);
            tip.style.left = (e.clientX + 14) + 'px'; tip.style.top = (e.clientY + 12) + 'px';
            tip.style.display = 'block';
        }
        function setCursor(on) { try { G().api.viewer.canvas.style.cursor = on ? 'pointer' : ''; } catch (e) { /* ignore */ } }
        let swallowUntil = 0;
        function onDown(e) {
            if (e.button !== 0 || !can3d()) return;
            if (e.target && e.target.closest && e.target.closest('button,input,select,textarea,.kx-panel,#kxc-list,.geofs-ui-bottom')) return;
            const h = hotAt(e.clientX, e.clientY);
            if (!h) return;
            e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
            if (e.type === 'pointerdown') {
                h.act();
                swallowUntil = performance.now() + 300;
                tip.textContent = h.label + '  ' + stateText(h);
                if (panel.classList.contains('kx-open')) render();
            }
        }
        function onUp(e) { if (performance.now() < swallowUntil) { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); } }
        window.addEventListener('pointermove', onMove, true);
        window.addEventListener('pointerdown', onDown, true);
        window.addEventListener('mousedown', onDown, true);
        ['pointerup', 'mouseup', 'click'].forEach(t => window.addEventListener(t, onUp, true));

        // pushbuttons: instead of an overlay, the cockpit model's own buttons are repainted with a custom shader.
        // Every fragment of the model is moved into glTF space; fragments on the front face of a clickable button get
        // the real Airbus cap (dark glass, legends you can only just see) and the legends that burn light up.
        // Button centres and sizes are measured on the model (front face 19.6 mm, 10 mm in front of the panel).
        const BTN = [
            { id: 'bat1', c: [14.43266, 2.24915, -0.01891], leg: 0 },
            { id: 'bat2', c: [14.43266, 2.24915, 0.00082], leg: 0 },
            { id: 'ext', c: [14.49147, 2.22610, 0.04360], leg: 1 },
            { id: 'pumpL1', c: [14.39345, 2.26451, -0.11666], leg: 0 },
            { id: 'pumpL2', c: [14.39345, 2.26451, -0.08554], leg: 0 },
            { id: 'pumpR1', c: [14.39345, 2.26451, 0.08771], leg: 0 },
            { id: 'pumpR2', c: [14.39345, 2.26451, 0.11883], leg: 0 },
            { id: 'apuBleed', c: [14.60029, 2.18331, 0.00109], leg: 2 },
            { id: 'apuMaster', c: [14.68601, 2.14972, 0.00109], leg: 2 },
            { id: 'apuStart', c: [14.73174, 2.13179, 0.00109], leg: 1 }
        ];
        const BTN_SIZE = 0.0197;
        // every other pushbutton on the overhead (measured on the model, in panel coordinates r, u+12.8, d+7.4 and
        // height, units of 0.1 mm): their baked legends look lit all the time, so they are dimmed to look unlit
        const OTHER_CAPS = '-1006 3210 -72 200,11 2892 -73 199,-1364 614 -81 197,1386 614 -81 197,1036 3215 -71 196,-389 -121 -83 196,1039 1481 -78 196,11 2534 -74 196,-1017 1481 -78 196,11 -121 -84 196,-461 312 -83 196,11 3237 -72 196,11 1647 -78 196,-1347 1480 -78 199,-2573 1533 59 199,-2367 3476 42 199,-1908 4230 -14 198,-2367 4230 44 198,-1908 4947 -13 198,-1908 3476 -15 198,-2139 1056 5 198,-2247 279 16 198,2852 2021 94 198,2836 9560 115 198,-2369 1056 33 198,-2568 2534 61 198,-2573 2072 63 197,2235 2021 16 197,-2181 1533 10 197,-979 309 -82 197,1371 3289 -72 197,-1976 2534 -12 200,-2820 3475 98 197,-2520 4947 66 197,-2279 2534 27 197,-2820 4229 101 197,2558 2021 55 197,-1349 2174 -76 196,1048 -1100 -87 196,2576 -120 50 196,1379 1481 -78 196,-414 1481 -78 196,327 2534 -74 196,-306 2534 -74 196,704 2023 -76 196,2507 1534 48 196,746 -121 -84 196,1435 -121 -84 196,-719 -121 -83 196,1278 993 -79 196,1448 4449 -68 196,-1426 4449 -68 196,-486 4449 -68 196,508 4449 -68 196,-833 6490 -61 196,-1299 -121 -83 196,2836 10605 119 196,-1349 1857 -77 196,-194 4009 -69 196,1941 2021 -21 196,1013 312 -81 196,521 3419 -71 196,-1915 1057 -24 198,2106 673 -3 198,-1915 -121 -27 198,-2575 724 58 198,-2659 1056 70 198,-2892 1056 98 198,2522 9561 76 198,1878 313 -33 198,2911 313 94 198,2662 672 65 198,2872 1533 93 197,-1915 279 -26 197,2559 10048 83 197,2231 10605 44 197,2212 314 7 197,2824 10049 117 196,2212 -121 4 196,1878 -121 -36 196,1929 10049 5 196,1929 9561 3 196,2284 10048 49 196,2909 -121 92 196,1929 10605 7 196,-3846 -88 -230 109,3866 -88 -230 109'.split(',').map(t => t.split(' ').map(Number)).map(([r, u, d, h]) => ({ r: r / 1e4, u: u / 1e4 - 12.8, d: d / 1e4 - 7.4, h: h / 1e4 }));
        const LEGENDS = [['FAULT', 'OFF'], ['AVAIL', 'ON'], ['FAULT', 'ON']];
        const KIND = { '': 0, off: 1, on: 2, avail: 3, fault: 4 };
        BTN.forEach(b => { const h = HOT.find(x => x.id === b.id); if (h) { h.p = b.c; b.h = h; } });
        // legend atlas: one row per legend pair; columns = cap (unlit), upper legend lit, lower legend lit (white, tinted in the shader)
        function legendAtlas() {
            const C = 512, cv = document.createElement('canvas'); cv.width = C * 3; cv.height = C * LEGENDS.length;
            const g = cv.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, cv.width, cv.height);
            g.textAlign = 'center'; g.textBaseline = 'middle';
            const font = s => 'bold ' + (s ? 100 : 116) + 'px "Arial Narrow", Arial, sans-serif';
            LEGENDS.forEach(([up, lo], row) => {
                const y0 = row * C;
                // unlit cap
                g.fillStyle = '#3b4046'; g.fillRect(0, y0, C, C);                        // rim
                g.fillStyle = '#17191c'; g.fillRect(28, y0 + 28, C - 56, C - 56);       // glass
                g.fillStyle = '#0f1113'; g.fillRect(28, y0 + C / 2 - 4, C - 56, 8);     // split between the two windows
                g.fillStyle = 'rgba(205,210,215,0.20)';                                 // legends: only just visible
                g.font = font(up.length > 4); g.fillText(up, C / 2, y0 + 168);
                g.font = font(false); g.fillText(lo, C / 2, y0 + 352);
                // lit legends (white masks)
                const lit = (txt, x0, y, box) => {                                  // hard-edged white masks, no glow
                    g.fillStyle = '#fff'; g.font = font(txt.length > 4); g.fillText(txt, x0 + C / 2, y0 + y);
                    if (box) { const w = g.measureText(txt).width + 52; g.strokeStyle = '#fff'; g.lineWidth = 10; g.strokeRect(x0 + C / 2 - w / 2, y0 + y - 68, w, 136); }
                };
                lit(up, C, 168, false);
                lit(lo, 2 * C, 352, true);
            });
            return cv;
        }
        const glsl = n => n.toFixed(6);
        // all caps in panel coordinates: the 10 clickable ones first, then the ones that are only dimmed
        const ALL_CAPS = BTN.map(b => ({ r: dot3(b.c, OVH_R), u: dot3(b.c, OVH_U), d: dot3(b.c, OVH_N), h: BTN_SIZE, leg: b.leg }))
            .concat(OTHER_CAPS.map(c => ({ r: c.r, u: c.u, d: c.d, h: c.h, leg: -1 })));
        // lookup grid (2 mm cells) over the overhead: each cell holds up to two cap numbers, so a fragment only tests those
        const GRID = 0.002;
        function capGrid() {
            const r0 = Math.min(...ALL_CAPS.map(c => c.r)) - 0.012, r1 = Math.max(...ALL_CAPS.map(c => c.r)) + 0.012;
            const u0 = Math.min(...ALL_CAPS.map(c => c.u)) - 0.012, u1 = Math.max(...ALL_CAPS.map(c => c.u)) + 0.012;
            const W = Math.ceil((r1 - r0) / GRID), H = Math.ceil((u1 - u0) / GRID);
            const data = new Uint8Array(W * H * 4);
            ALL_CAPS.forEach((c, i) => {
                const hw = 0.0099, hh = c.h / 2;
                const x0 = Math.max(0, Math.floor((c.r - hw - r0) / GRID)), x1 = Math.min(W - 1, Math.floor((c.r + hw - r0) / GRID));
                const y0 = Math.max(0, Math.floor((c.u - hh - u0) / GRID)), y1 = Math.min(H - 1, Math.floor((c.u + hh - u0) / GRID));
                for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
                    const k = (y * W + x) * 4;
                    if (!data[k]) data[k] = i + 1; else if (!data[k + 1]) data[k + 1] = i + 1;
                }
            });
            return { r0, u0, W, H, data };
        }
        // ---------------------------------------------------------------- overhead panel, redrawn sharp
        // GeoFS's overhead texture has only about 1 pixel per mm, so its labels are unreadable. At load we bake the
        // panel faces from the cockpit atlas into one flat sheet in panel space (r = right, u = up), at about 3 px/mm,
        // erase all the ink and draw it again as vectors: straight white lines and frames, real circular arcs around the
        // knobs, the green bus bars and ducts (traced by hand), and every label in a real font at the same place and size
        // (labels measured and typed in by hand; the circuit breaker panel is left as it is).
        // The shader shows this sheet on the panel faces (a depth map makes sure knobs and caps keep their own look).
        const PANEL = {
            region: { r0: -0.3080, r1: 0.3110, u0: -13.0010, u1: -12.3000 },
            size: 2048, D0: -7.48, D1: -6.84,
            // green lines (bus bars, ducts, brackets), traced on GeoFS's texture and checked against the real panel:
            // orientation, centre, start, end in sheet pixels
            green: 'h 407.1 689 1012|h 423.1 1363 1478|h 433.8 895 1016|h 437.5 1416 1489|h 452.6 964 1075|h 464 626 741|h 464.2 1301 1416|h 623.2 691 984|h 623.1 1065 1360|h 648.1 1298 1415|h 648.5 594 779|h 649 1438 1459|h 886.9 1291 1321|h 887.9 725 971|h 888.4 1079 1210|h 959.3 1082 1356|h 960 683 981|h 969.8 1330 1400|h 969.9 641 674|h 970 697 720|h 1031.9 607 641|h 1032 922 1121|h 1032 1398 1433|h 1243 701 1363|h 1285.4 951 1183|h 1285.3 1213 1349|h 1285.4 703 940|h 1315.3 643 749|h 1315.8 1299 1409|v 679.5 802 968|v 682.3 366 462|v 685.9 599 652|v 694.6 1277 1320|v 791.7 1287 1311|v 867 1243 1311|v 873.1 601 622|v 944 1286 1315|v 996.4 1016 1037|v 1019.4 364 454|v 1021 1289 1315|v 1160.9 623.2 655.5|v 1270.8 1286 1310|v 1353.6 1274 1320|v 1358.5 801 974|v 1359 364 464|v 1364.7 599 655|v 1470.4 426 445|v 696.7 1243 1254|v 1353 1243 1254|h 407.1 1027 1367|v 891 623.2 655.5|h 655.5 859 958.6|h 655.3 1096.8 1196.4',
            greenExtra: { circles: [{ x: 1198, y: 1286.4, r: 13 }], arcs: [{ x: 864, y: 1285.4, r: 21 }, { x: 1019.4, y: 407.1, r: 7.5 }],
                arrows: [{ x: 679.5, y: 815, d: 'u' }, { x: 1358.5, y: 812, d: 'u' }, { x: 971, y: 887.9, d: 'r' }, { x: 1079, y: 888.4, d: 'l' }] },
            labels: '13 930 138 942 EMER GEN TEST|19 302 44 312 OFF|40 1101 79 1111 TERR|63 394 102 404 ADR 1|68 1451 114 1462 MECH|71 174 94 184 IR 1|71 276 99 284 NAV|112 1559 225 1575 RAIN RPLNT|123 791 207 803 COMMAND|123 963 212 974 GEN 1 LINE|126 1101 155 1111 SYS|127 289 144 298 ATT|132 1199 200 1210 GND CTL|140 669 192 680 ELAC 1|149 1452 179 1462 ALL|168 1066 224 1081 GPWS|180 906 330 921 EMER ELEC PWR|203 1429 264 1444 CALLS|206 66 263 81 ADIRS|207 1275 218 1286 O|208 1101 252 1111 MODE|209 1232 218 1242 A|209 1247 218 1256 U|209 1261 217 1271 T|209 1384 219 1394 U|210 1370 219 1379 A|210 1398 218 1408 T|212 813 327 824 HORN SHUTOFF|215 393 257 404 ADR 3|215 1086 244 1096 G/S|217 776 266 791 EVAC|218 275 247 284 NAV|220 1452 253 1462 FWD|221 174 246 184 IR 3|226 1211 313 1223 CVR ERASE|228 1313 322 1326 PASSENGER|229 642 300 656 FLT CTL|241 669 284 680 SEC 1|243 963 324 973 EMER GEN|267 929 297 939 RAT|276 289 292 298 ATT|278 945 286 957 &|286 1101 330 1111 MODE|287 1083 327 1095 FLAP|289 1452 318 1462 AFT|293 1559 353 1575 WIPER|298 1611 327 1621 OFF|321 302 347 312 OFF|337 813 434 824 CAPT & PURS|342 930 407 941 MAN ON|346 668 388 680 FAC 1|347 1211 423 1223 CVR TEST|354 1328 413 1339 SUPPLY|358 1710 396 1721 FAST|359 1101 413 1111 FLAP 3|361 1313 405 1323 CREW|365 1431 408 1441 EMER|367 391 409 402 ADR 2|370 1083 401 1095 LDG|370 1649 413 1659 SLOW|373 174 398 185 IR 2|373 275 402 284 NAV|419 996 428 1006 A|419 1011 429 1021 U|419 1039 429 1050 O|420 1024 427 1034 T|429 289 446 298 ATT|485 962 500 980 C|486 893 499 911 E|486 939 499 957 E|487 916 499 934 L|487 1168 505 1185 A|487 1305 504 1323 N|488 1213 503 1231 R|488 1259 503 1277 C|488 1282 504 1300 O|488 1328 503 1346 D|490 209 506 226 R|491 162 505 180 F|491 231 505 249 E|493 480 509 497 H|493 502 508 520 Y|493 525 508 543 D|493 608 509 626 U|493 1190 499 1208 I|494 585 508 603 F|494 631 508 649 E|495 186 500 203 I|495 654 508 672 L|514 776 624 786 COMMERCIAL|516 109 583 120 AGENT 1|522 866 617 877 GALY & CAB|530 209 569 220 TEST|539 1228 593 1238 PACK 1|547 1133 567 1143 LO|549 965 575 976 IDG|557 1579 620 1590 STROBE|567 1099 659 1110 PACK FLOW|567 1445 610 1455 WING|572 1675 602 1686 OFF|573 1820 603 1831 OFF|578 1594 600 1605 ON|578 1739 599 1749 ON|585 966 590 975 1|590 1112 637 1122 NORM|617 891 628 900 A|617 906 628 916 U|617 934 628 944 O|619 919 626 929 T|631 345 729 369 [GREEN]|631 669 639 679 L|632 472 733 482 ENG 1 PUMP|634 654 734 665 L TK PUMPS|635 578 733 601 [ENG 1]|643 786 715 796 DC BUS 1|643 882 716 893 AC BUS 1|643 1320 747 1331 ENG 1 BLEED|652 1579 718 1590 BEACON|654 1253 737 1277 [PACK 1]|655 103 724 128 ENG|656 976 702 987 GEN 1|661 1133 678 1143 HI|669 1675 698 1686 OFF|674 1594 696 1605 ON|681 1739 689 1749 L|699 1424 780 1439 ANTI ICE|699 1556 762 1571 EXT LT|721 1748 743 1760 ON|733 668 742 679 R|736 103 748 128 1|757 1445 803 1455 ENG 1|760 1579 801 1589 WING|763 1308 814 1318 START|765 1675 795 1686 OFF|770 1594 792 1604 ON|771 428 873 439 RAT MAN ON|775 1739 784 1749 R|812 1098 927 1121 [COCKPIT]|818 797 862 808 BAT 1|822 110 891 121 AGENT 2|823 578 922 601 [APU]|830 1579 929 1589 NAV & LOGO|832 1308 900 1318 RAM AIR|845 975 916 987 APU GEN|857 1739 900 1749 NOSE|866 1445 914 1455 ENG 2|876 1593 884 1604 2|898 668 943 679 L XFR|901 652 958 663 CTR TK|911 1320 1069 1331 GND HP APU BLEED|912 1800 940 1811 OFF|915 1757 938 1770 T.O|925 240 978 250 AGENT|947 1424 1102 1440 PROBE/WINDOW|971 345 1070 368 [BLUE]|973 451 1066 463 ELEC PUMP|973 1590 1071 1600 MASTER SW|979 1104 1070 1115 FWD CABIN|984 668 1063 679 MODE SEL|987 929 1049 939 BUS TIE|989 84 1058 109 APU|996 1731 1048 1742 START|997 565 1052 575 X FEED|999 1442 1049 1456 HEAT|1003 1556 1043 1571 APU|1067 952 1078 962 A|1067 967 1078 977 U|1067 996 1078 1006 O|1068 980 1077 991 T|1069 530 1079 541 O|1070 486 1079 496 A|1070 501 1079 510 U|1071 516 1078 525 T|1091 253 1130 265 TEST|1096 652 1154 663 CTR TK|1102 1724 1301 1734 SEAT BELTS  NO SMOKING|1107 668 1153 679 R XFR|1107 1329 1150 1339 SHUT|1112 797 1157 809 BAT 2|1113 1445 1306 1455 MAN V/S CTL   MODE SEL|1124 975 1195 987 EXT PWR|1134 1820 1162 1831 OFF|1139 1739 1160 1749 ON|1140 1582 1212 1592 INTEG LT|1141 1098 1257 1121 [AFT CABIN]|1152 110 1219 121 AGENT 1|1174 400 1206 412 PTU|1189 1460 1211 1471 UP|1190 1521 1213 1533 DN|1197 1424 1324 1439 CABIN PRESS|1202 818 1304 829 AC ESS FEED|1210 1592 1388 1605 STBY COMPASS   DOME|1214 1820 1243 1832 OFF|1218 1739 1242 1749 ON|1222 1577 1298 1588 ICE IND &|1236 1675 1265 1686 OFF|1237 477 1248 487 O|1238 434 1248 444 A|1238 449 1248 459 U|1239 462 1247 473 T|1242 1308 1293 1318 START|1245 1328 1287 1339 OPEN|1283 1757 1292 1767 A|1283 1772 1292 1782 U|1283 1801 1292 1811 O|1284 1786 1292 1796 T|1300 112 1368 137 ENG|1302 1320 1406 1331 ENG 2 BLEED|1309 470 1411 482 ENG 2 PUMP|1309 669 1316 679 L|1311 1468 1321 1479 A|1311 1512 1321 1523 O|1312 1253 1397 1277 [PACK 2]|1312 1484 1321 1494 U|1312 1498 1320 1509 T|1315 578 1415 601 [ENG 2]|1315 654 1414 665 R TK PUMPS|1315 1556 1373 1571 INT LT|1316 1700 1374 1716 SIGNS|1323 786 1397 797 DC BUS 2|1324 882 1396 892 AC BUS 2|1329 353 1393 363 YELLOW|1335 975 1382 987 GEN 2|1374 1726 1484 1737 EMER EXIT LT|1379 111 1399 137 2|1405 1610 1435 1620 BRT|1406 1633 1435 1644 DIM|1406 1658 1435 1669 OFF|1408 1120 1474 1131 HOT AIR|1410 668 1420 679 R|1426 449 1518 459 ELEC PUMP|1448 1228 1505 1239 PACK 2|1449 1594 1507 1605 ANN LT|1452 965 1493 975 IDG 2|1455 1434 1533 1444 DITCHING|1461 110 1528 121 AGENT 2|1471 209 1509 221 TEST|1492 1758 1514 1770 ON|1496 1778 1531 1789 ARM|1519 1633 1550 1644 BRT|1519 1658 1549 1669 DIM|1520 1610 1560 1620 TEST|1534 479 1551 497 H|1534 503 1551 521 Y|1534 527 1551 546 D|1536 608 1552 627 U|1537 583 1551 602 F|1537 632 1551 650 E|1537 656 1551 675 L|1543 962 1559 980 C|1545 892 1558 911 E|1545 916 1558 934 L|1545 939 1558 957 E|1545 1259 1561 1277 C|1545 1305 1562 1323 N|1546 1213 1561 1231 R|1546 1328 1561 1346 D|1551 1190 1556 1208 I|1606 1320 1672 1331 BLOWER|1622 1179 1670 1190 DISCH|1632 820 1686 832 ELAC 2|1636 1437 1640 1445 1|1701 1217 1734 1228 FWD|1704 1559 1763 1574 WIPER|1721 1611 1751 1622 OFF|1734 820 1779 832 SEC 2|1735 53 1773 62 VOICE|1740 1172 1878 1188 CARGO SMOKE|1747 941 1869 956 CARGO VENT|1776 799 1848 813 FLT CTL|1782 1711 1820 1722 FAST|1789 1224 1828 1235 TEST|1792 51 1830 61 RESET|1792 1410 1831 1425 ENG|1804 1651 1836 1662 SLOW|1831 1559 1945 1574 RAIN RPLNT|1843 820 1889 832 SEC 3|1885 1217 1920 1228 FWD|1891 1425 1962 1436 N1 MODE|1899 959 2009 971 AFT ISOL VALVE|1941 821 1984 832 FAC 2|1943 1320 2022 1331 CAB FANS|1946 1179 1995 1190 DISCH|167 301.6 194.8 311.6 OFF|949.3 796 1030.3 806 1  BAT  2|243.5 1195.3 296.6 1207.2 RCDR|114.8 1301.1 232.5 1312 MASK MAN ON|237.5 1295.7 313.5 1310.1 OXYGEN|210.7 1413.4 219.1 1422.4 O|972.7 880.9 1076 899.3 [AC ESS BUS]|1177.9 1304.1 1222.1 1315.5 AUTO|1546.8 1168.9 1560.7 1183.9 A|1545.8 1282.2 1561.2 1299.1 O|1347.1 1423.9 1424.6 1436.8 LDG ELEV|1364 1439.3 1408.7 1448.2 AUTO|1713.8 1320 1786.8 1331.4 EXTRACT|1648.7 1424.8 1740.1 1436.8 MAN START|1746.6 1437.3 1754.5 1445.7 2|1751.2 1304.6 1876.2 1320.2 VENTILATION|1868.8 1437.8 1875.3 1447 1|1978.2 1437.8 1985.1 1447 2|531.3 1723.1 648.1 1735 RWY TURNOFF|711.2 1721.6 753.9 1732.5 LAND|718.6 1779.8 750.9 1790.7 OFF|918.4 1778.3 953.7 1789.2 TAXI|1089.9 1582 1134.7 1593.4 OVHD|1487.5 1800.1 1518.3 1812 OFF'
        };
        const panelSheet = { state: 'idle', data: null };
        function panelDraco() {
            const f = (typeof DracoDecoderModule === 'function') ? DracoDecoderModule : (typeof W.DracoDecoderModule === 'function' ? W.DracoDecoderModule : null);
            if (!f) return Promise.reject(new Error('no draco decoder'));
            return new Promise((res, rej) => { try { const m = f({}); if (m && typeof m.then === 'function') m.then(res, rej); else res(m); } catch (e) { rej(e); } });
        }
        async function panelLoadModel() {
            const buf = await (await fetch('/models/aircraft/premium/a320/cockpit/cockpit.glb')).arrayBuffer();
            const dv = new DataView(buf), jl = dv.getUint32(12, true);
            const j = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 20, jl))), bin = 20 + jl + 8;
            const mul = (a, b) => { const r = new Array(16).fill(0); for (let c = 0; c < 4; c++) for (let rr = 0; rr < 4; rr++) for (let k = 0; k < 4; k++) r[c * 4 + rr] += a[k * 4 + rr] * b[c * 4 + k]; return r; };
            const local = n => { if (n.matrix) return n.matrix; const t = n.translation || [0, 0, 0], q = n.rotation || [0, 0, 0, 1], s = n.scale || [1, 1, 1]; const [x, y, z, w] = q;
                return [(1 - 2 * (y * y + z * z)) * s[0], 2 * (x * y + z * w) * s[0], 2 * (x * z - y * w) * s[0], 0, 2 * (x * y - z * w) * s[1], (1 - 2 * (x * x + z * z)) * s[1], 2 * (y * z + x * w) * s[1], 0,
                    2 * (x * z + y * w) * s[2], 2 * (y * z - x * w) * s[2], (1 - 2 * (x * x + y * y)) * s[2], 0, t[0], t[1], t[2], 1]; };
            let node = null; const walk = (i, p) => { const n = j.nodes[i], m = mul(p, local(n)); if (n.mesh !== undefined && j.meshes[n.mesh].name === 'cockpit') node = { m, prim: j.meshes[n.mesh].primitives[0] }; (n.children || []).forEach(c => walk(c, m)); };
            j.scenes[j.scene || 0].nodes.forEach(r => walk(r, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]));
            if (!node) throw new Error('no cockpit mesh');
            const D = await panelDraco();
            const ext = node.prim.extensions.KHR_draco_mesh_compression, bv = j.bufferViews[ext.bufferView];
            const data = new Int8Array(buf, bin + (bv.byteOffset || 0), bv.byteLength);
            const dec = new D.Decoder(), db = new D.DecoderBuffer(); db.Init(data, data.length);
            const mesh = new D.Mesh(); dec.DecodeBufferToMesh(db, mesh);
            const nv = mesh.num_points(), nf = mesh.num_faces();
            const attr = (id, n) => { const a = dec.GetAttributeByUniqueId(mesh, id), arr = new D.DracoFloat32Array(); dec.GetAttributeFloatForAllPoints(mesh, a, arr); const o = new Float32Array(nv * n); for (let i = 0; i < nv * n; i++) o[i] = arr.GetValue(i); D.destroy(arr); return o; };
            const pos = attr(ext.attributes.POSITION, 3), uv = attr(ext.attributes.TEXCOORD_0, 2), m = node.m;
            const P = new Float32Array(nv * 3);
            for (let i = 0; i < nv; i++) { const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2]; P[i * 3] = m[0] * x + m[4] * y + m[8] * z + m[12]; P[i * 3 + 1] = m[1] * x + m[5] * y + m[9] * z + m[13]; P[i * 3 + 2] = m[2] * x + m[6] * y + m[10] * z + m[14]; }
            const ia = new D.DracoInt32Array(), idx = new Uint32Array(nf * 3);
            for (let f = 0; f < nf; f++) { dec.GetFaceFromMesh(mesh, f, ia); idx[f * 3] = ia.GetValue(0); idx[f * 3 + 1] = ia.GetValue(1); idx[f * 3 + 2] = ia.GetValue(2); }
            D.destroy(ia); D.destroy(mesh); D.destroy(db); D.destroy(dec);
            const img = j.images[1] || j.images[0], ibv = j.bufferViews[img.bufferView];
            const atlas = await createImageBitmap(new Blob([new Uint8Array(buf, bin + (ibv.byteOffset || 0), ibv.byteLength)], { type: img.mimeType || 'image/jpeg' }));
            return { P, uv, idx, atlas };
        }
        // panel faces of the overhead: triangles facing the pilot, with a normal texel density
        function panelTris(md) {
            const { P, uv, idx } = md, out = [];
            for (let f = 0; f < idx.length; f += 3) {
                const ids = [idx[f], idx[f + 1], idx[f + 2]], V = ids.map(i => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]);
                if (!V.every(p => p[1] > 2.0 && p[0] > 13.2 && p[0] < 14.95 && Math.abs(p[2]) < 0.45)) continue;
                const e1 = [V[1][0] - V[0][0], V[1][1] - V[0][1], V[1][2] - V[0][2]], e2 = [V[2][0] - V[0][0], V[2][1] - V[0][1], V[2][2] - V[0][2]];
                const n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]], L = Math.hypot(n[0], n[1], n[2]);
                if (L < 1e-12 || Math.abs(dot3(n, OVH_N)) / L < 0.85) continue;
                const us = ids.map(i => uv[i * 2]), vs = ids.map(i => uv[i * 2 + 1]);
                const uvA = Math.abs((us[1] - us[0]) * (vs[2] - vs[0]) - (us[2] - us[0]) * (vs[1] - vs[0])) / 2;
                if (uvA * 4096 * 4096 / (L / 2) / 1e4 < 60) continue;
                out.push({ r: V.map(v => dot3(v, OVH_R)), u: V.map(v => dot3(v, OVH_U)), d: V.map(v => dot3(v, OVH_N)), us, vs });
            }
            return out;
        }
        function panelBake(atlas, tris) {
            const R = PANEL.region, N = PANEL.size, sx = N / (R.r1 - R.r0), sy = N / (R.u1 - R.u0);
            const cv = document.createElement('canvas'); cv.width = cv.height = N;
            const g = cv.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
            const dcv = document.createElement('canvas'); dcv.width = dcv.height = N >> 2;
            const dg = dcv.getContext('2d', { willReadFrequently: true });
            const AW = atlas.width, AH = atlas.height, D0 = PANEL.D0, D1 = PANEL.D1;
            tris.slice().sort((a, b) => (a.d[0] + a.d[1] + a.d[2]) - (b.d[0] + b.d[1] + b.d[2])).forEach(t => {
                const X = t.r.map(r => (r - R.r0) * sx), Y = t.u.map(u => (R.u1 - u) * sy);
                if (Math.max(...X) < 0 || Math.min(...X) > N || Math.max(...Y) < 0 || Math.min(...Y) > N) return;
                const ax = t.us.map(u => u * AW), ay = t.vs.map(v => v * AH);
                const den = ax[0] * (ay[1] - ay[2]) + ax[1] * (ay[2] - ay[0]) + ax[2] * (ay[0] - ay[1]); if (Math.abs(den) < 1e-9) return;
                const m = Q => [(Q[0] * (ay[1] - ay[2]) + Q[1] * (ay[2] - ay[0]) + Q[2] * (ay[0] - ay[1])) / den, (Q[0] * (ax[2] - ax[1]) + Q[1] * (ax[0] - ax[2]) + Q[2] * (ax[1] - ax[0])) / den,
                    (Q[0] * (ax[1] * ay[2] - ax[2] * ay[1]) + Q[1] * (ax[2] * ay[0] - ax[0] * ay[2]) + Q[2] * (ax[0] * ay[1] - ax[1] * ay[0])) / den];
                const [a, c, e] = m(X), [b, d, f] = m(Y);
                const cx = (X[0] + X[1] + X[2]) / 3, cy = (Y[0] + Y[1] + Y[2]) / 3;
                const grow = i => { const dx = X[i] - cx, dy = Y[i] - cy, l = Math.hypot(dx, dy) || 1; return [X[i] + dx / l * 1.2, Y[i] + dy / l * 1.2]; };
                const p0 = grow(0), p1 = grow(1), p2 = grow(2);
                g.save(); g.beginPath(); g.moveTo(p0[0], p0[1]); g.lineTo(p1[0], p1[1]); g.lineTo(p2[0], p2[1]); g.closePath(); g.clip();
                g.setTransform(a, b, c, d, e, f); g.drawImage(atlas, 0, 0); g.restore();
                const v = Math.max(1, Math.min(255, Math.round(((t.d[0] + t.d[1] + t.d[2]) / 3 - D0) / (D1 - D0) * 254) + 1));
                dg.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')';
                dg.beginPath(); dg.moveTo(p0[0] / 4, p0[1] / 4); dg.lineTo(p1[0] / 4, p1[1] / 4); dg.lineTo(p2[0] / 4, p2[1] / 4); dg.closePath(); dg.fill();
            });
            return { cv, g, dcv, dg };
        }
        const PANEL_WHITE = [218, 224, 230], PANEL_GREEN = [62, 190, 80];
        // local panel colour without ink: a blur of the pixels that are not ink
        function panelBackground(src, N) {
            const n = N * N, ink = new Uint8Array(n);
            for (let i = 0; i < n; i++) { const r = src[i * 4], g = src[i * 4 + 1], b = src[i * 4 + 2], l = (r + g + b) / 3, mx = Math.max(r, g, b), mn = Math.min(r, g, b);
                if ((l > 112 && mx - mn < 70) || g - Math.max(r, b) > 22 || l < 45) ink[i] = 1; }
            const S = N + 1, sr = new Float64Array(S * S), sg = new Float64Array(S * S), sb = new Float64Array(S * S), sc = new Float64Array(S * S);
            for (let y = 0; y < N; y++) { let ar = 0, ag = 0, ab = 0, ac = 0; for (let x = 0; x < N; x++) { const i = y * N + x; if (!ink[i]) { ar += src[i * 4]; ag += src[i * 4 + 1]; ab += src[i * 4 + 2]; ac++; }
                const k = (y + 1) * S + x + 1, ku = y * S + x + 1; sr[k] = sr[ku] + ar; sg[k] = sg[ku] + ag; sb[k] = sb[ku] + ab; sc[k] = sc[ku] + ac; } }
            const box = (A, x0, y0, x1, y1) => A[(y1 + 1) * S + x1 + 1] - A[y0 * S + x1 + 1] - A[(y1 + 1) * S + x0] + A[y0 * S + x0];
            const bg = new Uint8ClampedArray(n * 3);
            for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x; let rad = 7, c = 0, x0 = 0, y0 = 0, x1 = 0, y1 = 0;
                for (let t = 0; t < 4; t++) { x0 = Math.max(0, x - rad); y0 = Math.max(0, y - rad); x1 = Math.min(N - 1, x + rad); y1 = Math.min(N - 1, y + rad); c = box(sc, x0, y0, x1, y1); if (c >= 8) break; rad *= 2; }
                if (c > 0) { bg[i * 3] = box(sr, x0, y0, x1, y1) / c; bg[i * 3 + 1] = box(sg, x0, y0, x1, y1) / c; bg[i * 3 + 2] = box(sb, x0, y0, x1, y1) / c; } else { bg[i * 3] = 84; bg[i * 3 + 1] = 98; bg[i * 3 + 2] = 108; } }
            return bg;
        }
        const whiteness = (src, bg, i) => { const r = src[i * 4], g = src[i * 4 + 1], b = src[i * 4 + 2], l = (r + g + b) / 3, bl = (bg[i * 3] + bg[i * 3 + 1] + bg[i * 3 + 2]) / 3;
            return Math.max(r, g, b) - Math.min(r, g, b) < 70 ? (l - bl) / (212 - bl) : 0; };
        function whiteMask(src, N, bg, labels) {
            const n = N * N, M = new Uint8Array(n);
            for (let i = 0; i < n; i++) if (whiteness(src, bg, i) > 0.45) M[i] = 1;
            for (const L of labels) for (let y = Math.max(0, Math.floor(L.y0) - 2); y <= Math.min(N - 1, Math.ceil(L.y1) + 2); y++) for (let x = Math.max(0, Math.floor(L.x0) - 2); x <= Math.min(N - 1, Math.ceil(L.x1) + 2); x++) M[y * N + x] = 0;
            return M;
        }
        function components(M, N, skip, cb) {
            const n = N * N, lab = new Uint8Array(n), st = new Int32Array(n);
            for (let i = 0; i < n; i++) { if (!M[i] || lab[i] || (skip && skip[i])) continue; let sp = 0; st[sp++] = i; lab[i] = 1; const px = [];
                while (sp) { const k = st[--sp]; px.push(k); const x = k % N, y = (k / N) | 0;
                    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= N || yy >= N) continue; const kk = yy * N + xx; if (M[kk] && !lab[kk] && !(skip && skip[kk])) { lab[kk] = 1; st[sp++] = kk; } } }
                cb(px); }
        }
        function fitCircle(pts) {
            let sx = 0, sy = 0; pts.forEach(p => { sx += p[0]; sy += p[1]; }); const mx = sx / pts.length, my = sy / pts.length;
            let suu = 0, svv = 0, suv = 0, suuu = 0, svvv = 0, suvv = 0, svuu = 0;
            pts.forEach(p => { const u = p[0] - mx, v = p[1] - my; suu += u * u; svv += v * v; suv += u * v; suuu += u * u * u; svvv += v * v * v; suvv += u * v * v; svuu += v * u * u; });
            const det = suu * svv - suv * suv; if (Math.abs(det) < 1e-6) return null;
            const A = 0.5 * (suuu + suvv), B = 0.5 * (svvv + svuu), uc = (A * svv - B * suv) / det, vc = (B * suu - A * suv) / det;
            return { x: uc + mx, y: vc + my, r: Math.sqrt(uc * uc + vc * vc + (suu + svv) / pts.length) };
        }
        // white arcs around knobs and toggle rings: robust circle fit, drawn as real arcs
        function whiteArcs(M, N) {
            const arcs = [], mask = new Uint8Array(N * N);
            components(M, N, null, px => {
                if (px.length < 40 || px.length > 6000) return;
                const xs = px.map(k => k % N), ys = px.map(k => (k / N) | 0);
                if (Math.max(...xs) - Math.min(...xs) < 16 || Math.max(...ys) - Math.min(...ys) < 8) return;
                let pts = px.map(k => [k % N, (k / N) | 0]), c = null;
                for (let it = 0; it < 4; it++) { c = fitCircle(pts); if (!c) return; const tol = it < 2 ? 4 : 2; const kp = pts.filter(p => Math.abs(Math.hypot(p[0] - c.x, p[1] - c.y) - c.r) < tol); if (kp.length < 30) return; pts = kp; }
                if (!(c.r > 10 && c.r < 70) || pts.length < px.length * 0.55) return;
                let e = 0; pts.forEach(p => { const d = Math.hypot(p[0] - c.x, p[1] - c.y) - c.r; e += d * d; }); const t = Math.sqrt(e / pts.length) * 3.4;
                const ang = pts.map(p => Math.atan2(p[1] - c.y, p[0] - c.x)).sort((a, b) => a - b); let gap = 0, gi = 0;
                for (let j = 0; j < ang.length; j++) { const a = ang[j], b = j + 1 < ang.length ? ang[j + 1] : ang[0] + Math.PI * 2; if (b - a > gap) { gap = b - a; gi = j; } }
                if (Math.PI * 2 - gap < 0.6 || t > 6) return;
                arcs.push({ x: c.x, y: c.y, r: c.r, s: gi + 1 < ang.length ? ang[gi + 1] : ang[0], e: ang[gi], t: Math.max(1.8, Math.min(3.2, t)), full: gap < 0.3 });
                pts.forEach(p => { mask[p[1] * N + p[0]] = 1; });
            });
            return { arcs, mask };
        }
        // straight white lines and frames: runs of ink grouped into axis-aligned bars
        function whiteBars(M, N) {
            const scan = horiz => { const out = []; let open = [];
                for (let a = 0; a <= N; a++) { const runs = [];
                    if (a < N) { let b = 0; while (b < N) { if (!M[horiz ? a * N + b : b * N + a]) { b++; continue; } let e = b; while (e < N && M[horiz ? a * N + e : e * N + a]) e++; if (e - b >= 9) runs.push([b, e - 1]); b = e; } }
                    const next = [];
                    for (const r of runs) { const o = open.find(q => !q.used && Math.abs(q.s0 - r[0]) <= 3 && Math.abs(q.s1 - r[1]) <= 3); if (o) { o.used = true; o.rows.push([a, r[0], r[1]]); o.s0 = r[0]; o.s1 = r[1]; next.push(o); } else next.push({ rows: [[a, r[0], r[1]]], s0: r[0], s1: r[1] }); }
                    for (const q of open) if (!q.used) out.push(q); next.forEach(q => { q.used = false; }); open = next; }
                return out.filter(q => q.rows.length <= 9).map(q => { const s0 = q.rows.map(r => r[1]).sort((x, y) => x - y), s1 = q.rows.map(r => r[2]).sort((x, y) => x - y);
                    return { o: horiz ? 'h' : 'v', a0: s0[s0.length >> 1], a1: s1[s1.length >> 1] + 1, c0: q.rows[0][0], c1: q.rows[q.rows.length - 1][0] + 1 }; }); };
            const bars = scan(true).concat(scan(false));
            const cover = new Uint8Array(N * N);
            bars.forEach(b => { const [x0, x1, y0, y1] = b.o === 'h' ? [b.a0, b.a1, b.c0, b.c1] : [b.c0, b.c1, b.a0, b.a1];
                for (let y = Math.max(0, y0 - 2); y < Math.min(N, y1 + 2); y++) for (let x = Math.max(0, x0 - 2); x < Math.min(N, x1 + 2); x++) cover[y * N + x] = 1; });
            return { bars, cover };
        }
        function drawGreen(g, labels) {
            const T = 3.4; g.save(); g.fillStyle = g.strokeStyle = 'rgb(' + PANEL_GREEN.join(',') + ')'; g.lineWidth = T;
            const boxes = labels.map(L => [L.x0 - 2, L.y0 - 2, L.x1 + 2, L.y1 + 2]);
            PANEL.green.split('|').forEach(s => { const [o, c0, a0, a1] = s.split(' '), c = +c0;
                let parts = [[+a0 - T / 2, +a1 + T / 2]];
                for (const b of boxes) { const inC = o === 'h' ? (c > b[1] - T / 2 && c < b[3] + T / 2) : (c > b[0] - T / 2 && c < b[2] + T / 2); if (!inC) continue;
                    const [s0, e0] = o === 'h' ? [b[0], b[2]] : [b[1], b[3]], np = [];
                    for (const [p, q] of parts) { if (e0 <= p || s0 >= q) { np.push([p, q]); continue; } if (s0 > p) np.push([p, s0]); if (e0 < q) np.push([e0, q]); } parts = np; }
                for (const [p, q] of parts) { if (q - p < 2) continue; if (o === 'h') g.fillRect(p, c - T / 2, q - p, T); else g.fillRect(c - T / 2, p, T, q - p); } });
            const X = PANEL.greenExtra;
            for (const c of X.circles) { g.beginPath(); g.arc(c.x, c.y, c.r, 0, Math.PI * 2); g.stroke(); }
            for (const a of X.arcs) { g.beginPath(); g.arc(a.x, a.y, a.r, Math.PI, 0); g.stroke(); }
            for (const a of X.arrows) { const L = T * 3.2, W2 = T * 1.9; g.beginPath();
                if (a.d === 'u') { g.moveTo(a.x, a.y); g.lineTo(a.x - W2, a.y + L); g.lineTo(a.x + W2, a.y + L); }
                else if (a.d === 'd') { g.moveTo(a.x, a.y); g.lineTo(a.x - W2, a.y - L); g.lineTo(a.x + W2, a.y - L); }
                else if (a.d === 'r') { g.moveTo(a.x, a.y); g.lineTo(a.x - L, a.y - W2); g.lineTo(a.x - L, a.y + W2); }
                else { g.moveTo(a.x, a.y); g.lineTo(a.x + L, a.y - W2); g.lineTo(a.x + L, a.y + W2); }
                g.closePath(); g.fill(); }
            g.restore();
        }
        function panelText(g, labels, colour) {
            const col = colour || 'rgb(' + PANEL_WHITE.join(',') + ')'; g.save(); g.fillStyle = col; g.strokeStyle = col; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
            const font = px => 'bold ' + px + 'px "Arial Narrow", Arial, Helvetica, sans-serif';
            for (const L of labels) {
                const { x0, y0, x1, y1, t } = L, w = x1 - x0 + 1, h = y1 - y0 + 1;
                if (L.framed) {
                    g.lineWidth = Math.max(1.4, h * 0.08); const lw = g.lineWidth; g.strokeRect(x0 + lw / 2 + 0.3, y0 + lw / 2 + 0.3, w - lw - 0.6, h - lw - 0.6);
                    const capH = Math.round(h * 0.42 * 2) / 2; g.font = font(capH / 0.716);
                    const mw = g.measureText(t).width, sx = Math.min(1.08, (w * 0.84) / mw), dw = mw * sx;
                    g.save(); g.translate(x0 + (w - dw) / 2, y0 + h / 2 + capH / 2); g.scale(sx, 1); g.fillText(t, 0, 0); g.restore(); continue;
                }
                // cap height in half pixels so neighbouring labels match; the width is only gently fitted
                const capH = Math.max(3, Math.round((h - 1.6) * 2) / 2); g.font = font(capH / 0.716);
                const mw = g.measureText(t).width, sx = Math.min(1.12, Math.max(0.78, (w - 1.2) / mw)), dw = mw * sx;
                g.save(); g.translate(x0 + (w - dw) / 2, y1 - 0.7); g.scale(sx, 1); g.fillText(t, 0, 0);
                g.lineWidth = Math.max(0.35, capH * 0.05); g.lineJoin = 'round'; g.strokeText(t, 0, 0); g.restore();
            }
            g.restore();
        }
        async function buildPanelSheet() {
            const t0 = performance.now();
            const md = await panelLoadModel();
            const tris = panelTris(md), N = PANEL.size, n = N * N;
            const labels = PANEL.labels.split('|').map(s => { const p = s.split(' '); const t = p.slice(4).join(' '); const framed = /^\[.*\]$/.test(t);
                return { x0: +p[0], y0: +p[1], x1: +p[2], y1: +p[3], t: framed ? t.slice(1, -1) : t, framed }; });
            const b = panelBake(md.atlas, tris);
            const src = b.g.getImageData(0, 0, N, N).data;
            const bg = panelBackground(src, N);
            const M = whiteMask(src, N, bg, labels);
            const A = whiteArcs(M, N);
            for (let i = 0; i < n; i++) if (A.mask[i]) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const k = i + dy * N + dx; if (k >= 0 && k < n) M[k] = 0; }
            const Bw = whiteBars(M, N);
            // 1. all ink (and its blur) back to the panel colour
            const out = new Uint8ClampedArray(src);
            for (let i = 0; i < n; i++) { const r = src[i * 4], g = src[i * 4 + 1], bb = src[i * 4 + 2]; if ((r + g + bb) / 3 < 45) continue;
                if ((g - Math.max(r, bb) - 8) / 110 > 0.08 || whiteness(src, bg, i) > 0.2) { out[i * 4] = bg[i * 3]; out[i * 4 + 1] = bg[i * 3 + 1]; out[i * 4 + 2] = bg[i * 3 + 2]; } }
            for (const L of labels) for (let y = Math.max(0, Math.floor(L.y0) - 2); y <= Math.min(N - 1, Math.ceil(L.y1) + 2); y++) for (let x = Math.max(0, Math.floor(L.x0) - 2); x <= Math.min(N - 1, Math.ceil(L.x1) + 2); x++) {
                const i = y * N + x; if ((src[i * 4] + src[i * 4 + 1] + src[i * 4 + 2]) / 3 < 45 && !L.framed) continue; out[i * 4] = bg[i * 3]; out[i * 4 + 1] = bg[i * 3 + 1]; out[i * 4 + 2] = bg[i * 3 + 2]; }
            // 2. small white details that are neither lines nor arcs (ticks, arrows): kept as coverage
            const ss = (a, c, v) => { const t = Math.min(1, Math.max(0, (v - a) / (c - a))); return t * t * (3 - 2 * t); };
            const cov = new Uint8ClampedArray(n * 4);
            for (let i = 0; i < n; i++) cov[i * 4 + 3] = 255;
            const nearLabel = px => { let sx = 0, sy = 0; for (const k of px) { sx += k % N; sy += (k / N) | 0; } const cx = sx / px.length, cy = sy / px.length;
                return labels.some(L => cx > L.x0 - 7 && cx < L.x1 + 7 && cy > L.y0 - 6 && cy < L.y1 + 6); };
            components(M, N, Bw.cover, px => { if (px.length < 16 || (px.length < 120 && nearLabel(px))) return;
                for (const k of px) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const i = k + dy * N + dx; if (i < N || i >= n - N) continue;
                    let v = 0; for (let yy = -1; yy <= 1; yy++) for (let xx = -1; xx <= 1; xx++) v += whiteness(src, bg, i + yy * N + xx) * ((yy || xx) ? 1 : 2); v /= 10;
                    const s2 = Math.round(ss(0.3, 0.5, v) * 255); if (s2 > cov[i * 4]) cov[i * 4] = cov[i * 4 + 1] = cov[i * 4 + 2] = s2; } });
            // 3. colour sheet: the panel without white ink, plus the green lines
            const g = b.g; g.putImageData(new ImageData(out, N, N), 0, 0);
            drawGreen(g, labels);
            // 4. white ink as a separate coverage mask (lines, frames, arcs, labels); the shader turns it into
            //    crisp white per screen pixel, so text stays sharp and white also when the panel is seen small
            const icv = document.createElement('canvas'); icv.width = icv.height = N;
            const ig = icv.getContext('2d', { willReadFrequently: true }); ig.putImageData(new ImageData(cov, N, N), 0, 0);
            ig.fillStyle = ig.strokeStyle = '#fff';
            for (const w of Bw.bars) { if (w.o === 'h') ig.fillRect(w.a0, w.c0, w.a1 - w.a0, w.c1 - w.c0); else ig.fillRect(w.c0, w.a0, w.c1 - w.c0, w.a1 - w.a0); }
            for (const a of A.arcs) { ig.lineWidth = a.t; ig.beginPath(); if (a.full) ig.arc(a.x, a.y, a.r, 0, Math.PI * 2); else ig.arc(a.x, a.y, a.r, a.s, a.e); ig.stroke(); }
            panelText(ig, labels, '#fff');
            const rgba = g.getImageData(0, 0, N, N).data, inkA = ig.getImageData(0, 0, N, N).data;
            for (let i = 0; i < n; i++) rgba[i * 4 + 3] = inkA[i * 4];
            const dep = b.dg.getImageData(0, 0, N >> 2, N >> 2).data;
            md.atlas.close && md.atlas.close();
            panelSheet.data = { rgba: new Uint8Array(rgba.buffer.slice(0)), dep: new Uint8Array(dep.buffer.slice(0)), N, ms: Math.round(performance.now() - t0) };
        }
        function ensurePanelSheet() {
            if (panelSheet.state !== 'idle') return;
            panelSheet.state = 'busy';
            buildPanelSheet().then(() => { panelSheet.state = 'ready'; shader = null; })      // rebuild the shader with the sheet
                .catch(e => { panelSheet.state = 'failed'; console.warn('[A320 Systems] overhead panel sheet:', e && e.message); });
        }
        function buildShader() {
            const Cesium = CZ(), grid = capGrid();
            const uniforms = {
                u_e2r: { type: Cesium.UniformType.MAT4, value: new Cesium.Matrix4() },
                u_up: { type: Cesium.UniformType.MAT4, value: new Cesium.Matrix4() },
                u_lo: { type: Cesium.UniformType.MAT4, value: new Cesium.Matrix4() },
                u_leg: { type: Cesium.UniformType.SAMPLER_2D, value: new Cesium.TextureUniform({ url: legendAtlas().toDataURL('image/png') }) },
                u_map: { type: Cesium.UniformType.SAMPLER_2D, value: new Cesium.TextureUniform({ typedArray: grid.data, width: grid.W, height: grid.H,
                    minificationFilter: Cesium.TextureMinificationFilter.NEAREST, magnificationFilter: Cesium.TextureMagnificationFilter.NEAREST }) }
            };
            const sheet = panelSheet.state === 'ready' && panelSheet.data;
            if (sheet) {
                uniforms.u_pan = { type: Cesium.UniformType.SAMPLER_2D, value: new Cesium.TextureUniform({ typedArray: sheet.rgba, width: sheet.N, height: sheet.N,
                    minificationFilter: Cesium.TextureMinificationFilter.LINEAR_MIPMAP_LINEAR, magnificationFilter: Cesium.TextureMagnificationFilter.LINEAR, maximumAnisotropy: 16 }) };
                uniforms.u_bl = { type: Cesium.UniformType.FLOAT, value: 0.12 };
                uniforms.u_pdep = { type: Cesium.UniformType.SAMPLER_2D, value: new Cesium.TextureUniform({ typedArray: sheet.dep, width: sheet.N >> 2, height: sheet.N >> 2,
                    minificationFilter: Cesium.TextureMinificationFilter.NEAREST, magnificationFilter: Cesium.TextureMagnificationFilter.NEAREST }) };
            }
            const PR = PANEL.region;
            const panelGlsl = !sheet ? '' : `
    vec2 pt = vec2((r - (${glsl(PR.r0)})) / ${glsl(PR.r1 - PR.r0)}, ((${glsl(PR.u1)}) - u) / ${glsl(PR.u1 - PR.u0)});
    if (pt.x >= 0.0 && pt.x < 1.0 && pt.y >= 0.0 && pt.y < 1.0) {
        float dp = ${glsl(PANEL.D0)} + (texture(u_pdep, pt).r * 255.0 - 1.0) / 254.0 * ${glsl(PANEL.D1 - PANEL.D0)};
        if (abs(d - dp) < 0.010) {
            vec4 sh = texture(u_pan, pt);
            // white ink: coverage turned into a sharp edge about one screen pixel wide
            float cv = sh.a;
            float aw = clamp(fwidth(cv) * 0.7, 0.03, 0.45);
            float ink = smoothstep(0.3 - aw, 0.3 + aw, cv);
            material.diffuse = mix(czm_srgbToLinear(sh.rgb), czm_srgbToLinear(vec3(${(PANEL_WHITE[0] / 255).toFixed(4)}, ${(PANEL_WHITE[1] / 255).toFixed(4)}, ${(PANEL_WHITE[2] / 255).toFixed(4)})), ink);
            // backlighting: one even level (the model's own emission map still holds the old, blurry letters)
            float gl = clamp((sh.g - max(sh.r, sh.b)) * 2.5, 0.0, 1.0) * (1.0 - ink);
            material.emissive = u_bl * (ink * vec3(1.0, 0.97, 0.9) + gl * czm_srgbToLinear(sh.rgb));
        }
    }`;
            const NC = ALL_CAPS.length;
            const capArr = ALL_CAPS.map(c => `vec4(${glsl(c.r)}, ${glsl(c.u)}, ${glsl(c.d)}, ${glsl(c.h / 2)})`).join(',\n    ');
            const legArr = BTN.map(b => b.leg.toFixed(1)).join(', ');
            const fs = `
const vec4 KX_CAPS[${NC}] = vec4[${NC}](
    ${capArr});
const float KX_LEG[${BTN.length}] = float[${BTN.length}](${legArr});
vec3 kxCol(float k) {
    if (k < 0.5) return vec3(0.0);
    if (k < 1.5) return vec3(1.0, 1.0, 1.0);          // OFF  white
    if (k < 2.5) return vec3(0.10, 0.55, 1.0);        // ON   blue
    if (k < 3.5) return vec3(0.10, 1.0, 0.25);        // AVAIL green
    return vec3(1.0, 0.42, 0.02);                     // FAULT amber
}
float kxMask(float v) {                               // sharp edge, about one screen pixel wide
    float w = clamp(fwidth(v) * 0.7, 0.02, 0.5);
    return smoothstep(0.5 - w, 0.5 + w, v);
}
vec4 kxLeg(float col, float row, vec2 st) {
    return texture(u_leg, vec2((col + st.x) / 3.0, 1.0 - (row + 1.0 - st.y) / ${LEGENDS.length}.0));
}
void kxCap(int i, float r, float u, float d, inout czm_modelMaterial material) {
    if (i < 0) return;
    vec4 c = KX_CAPS[i];
    if (abs(r - c.x) > 0.0099 || abs(u - c.y) > c.w || d < c.z - 0.0012) return;
    if (i >= ${BTN.length}) {                         // not clickable: the baked legends look lit, dim them
        material.diffuse *= 0.28;
        material.emissive *= 0.2;
        return;
    }
    vec2 st = vec2((r - c.x) / ${glsl(BTN_SIZE)} + 0.5, (u - c.y) / ${glsl(BTN_SIZE)} + 0.5);
    float row = KX_LEG[i];
    float su = u_up[i / 4][i - (i / 4) * 4], sl = u_lo[i / 4][i - (i / 4) * 4];
    material.diffuse = czm_srgbToLinear(kxLeg(0.0, row, st).rgb);
    material.specular = vec3(0.04);
    material.emissive = kxMask(kxLeg(1.0, row, st).r) * kxCol(su) * 0.9 + kxMask(kxLeg(2.0, row, st).r) * kxCol(sl) * 0.9;
}
void fragmentMain(FragmentInput fsInput, inout czm_modelMaterial material) {
    vec3 p = (u_e2r * vec4(fsInput.attributes.positionEC, 1.0)).xyz;
    float d = dot(p, vec3(${OVH_N.map(glsl).join(', ')}));
    float r = dot(p, vec3(${OVH_R.map(glsl).join(', ')}));
    float u = dot(p, vec3(${OVH_U.map(glsl).join(', ')}));${panelGlsl}
    if (abs(d - (${glsl(ALL_CAPS[0].d)})) > 0.035) return;
    vec2 g = vec2((r - (${glsl(grid.r0)})) / ${glsl(GRID * grid.W)}, (u - (${glsl(grid.u0)})) / ${glsl(GRID * grid.H)});
    if (g.x < 0.0 || g.x >= 1.0 || g.y < 0.0 || g.y >= 1.0) return;
    vec4 t = texture(u_map, g);
    kxCap(int(t.r * 255.0 + 0.5) - 1, r, u, d, material);
    kxCap(int(t.g * 255.0 + 0.5) - 1, r, u, d, material);
}`;
            return new Cesium.CustomShader({ uniforms, fragmentShaderText: fs });
        }
        function dot3(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
        // panel text backlight: GeoFS swaps the cockpit emission map (embedded "off" map by day, cockpit-emission.jpg at night)
        const glow = { t: 0, v: 0.12 };
        function panelGlow(m) {
            const now = performance.now(); if (now - glow.t < 1000) return glow.v; glow.t = now;
            try {
                const nodes = m._sceneGraph.components.nodes;
                for (const nd of nodes) for (const p of (nd.primitives || [])) { const mt = p.material, et = mt && mt.emissiveTexture;
                    if (!et || !et.texture) continue;
                    const night = !/buffer-id/.test(String(et.texture._id || ''));
                    const f = mt.emissiveFactor ? Math.max(mt.emissiveFactor.x, mt.emissiveFactor.y, mt.emissiveFactor.z) : 1;
                    glow.v = (night ? 0.5 : 0.12) * f; return glow.v; }
            } catch (e) {}
            return glow.v;
        }
        let shader = null, shaderModel = null;
        const scratchE2R = {};
        function updateShader() {
            const m = cockpitModel();
            const want = can3d();
            if (!want) { if (m && shader && m.customShader === shader) m.customShader = undefined; return; }
            ensurePanelSheet();
            if (!shader) { try { shader = buildShader(); BTN.forEach(b => { b.su = b.sl = undefined; }); } catch (e) { shader = null; console.warn('[A320 Systems] shader:', e && e.message); return; } }
            if (m.customShader !== shader) { m.customShader = shader; if (shaderModel !== m) { shaderModel = m; sharpenCockpit(); } }
            const Cesium = CZ(), cam = G().api.viewer.scene.camera;
            const inv = scratchE2R.inv || (scratchE2R.inv = new Cesium.Matrix4()), e2r = scratchE2R.e2r || (scratchE2R.e2r = new Cesium.Matrix4());
            Cesium.Matrix4.inverse(modelMat(), inv);
            Cesium.Matrix4.multiply(inv, cam.inverseViewMatrix, e2r);
            shader.setUniform('u_e2r', e2r);
            if (shader.uniforms.u_bl) shader.setUniform('u_bl', panelGlow(m));
            const lit = power.dc;
            let changed = false;
            BTN.forEach(b => {
                const up = lit && b.h ? KIND[b.h.lens.upper()] || 0 : 0, lo = lit && b.h ? KIND[b.h.lens.lower()] || 0 : 0;
                if (b.su !== up || b.sl !== lo) { b.su = up; b.sl = lo; changed = true; }
            });
            if (changed) {
                // GLSL reads mat4 as m[column][row]; Cesium matrices are filled column-major from an array
                const up = new Array(16).fill(0), lo = new Array(16).fill(0);
                BTN.forEach((b, i) => { up[i] = b.su; lo[i] = b.sl; });
                shader.setUniform('u_up', Cesium.Matrix4.fromColumnMajorArray(up));
                shader.setUniform('u_lo', Cesium.Matrix4.fromColumnMajorArray(lo));
            }
        }
        // GeoFS samples the cockpit texture without anisotropic filtering, which blurs the overhead (seen at a steep angle)
        function sharpenCockpit() {
            try {
                const Cesium = CZ(), ctx = G().api.viewer.scene.context;
                const maxA = ctx._maximumTextureFilterAnisotropy || 16;
                const m = cockpitModel(), seen = new Set();
                ((m && m._loader && m._loader._textureLoaders) || []).forEach(t => {
                    const tx = t && t._texture; if (!tx || seen.has(tx)) return; seen.add(tx);
                    const s = tx.sampler; if (s.maximumAnisotropy >= maxA) return;
                    tx.sampler = new Cesium.Sampler({ wrapS: s.wrapS, wrapT: s.wrapT, minificationFilter: s.minificationFilter, magnificationFilter: s.magnificationFilter, maximumAnisotropy: maxA });
                });
            } catch (e) { /* ignore */ }
        }
        function updateLenses() { updateShader(); }
        try { G().api.viewer.scene.preRender.addEventListener(() => { try { updateLenses(); } catch (e) { /* ignore */ } }); } catch (e) {
            const iv = setInterval(() => { try { G().api.viewer.scene.preRender.addEventListener(() => { try { updateLenses(); } catch (x) { /* ignore */ } }); clearInterval(iv); } catch (x) { /* not ready */ } }, 1000);
        }
        W.__kxA320Sys = { S, power, opt };
    })();


    }

    // start once GeoFS has loaded the aircraft and the 3D view
    (function wait(t0) {
        const g = W.geofs;
        if (g && g.aircraft && g.aircraft.instance && g.api && g.api.viewer) { setTimeout(start, 1500); return; }
        if (Date.now() - t0 > 120000) { console.warn('[A320n Cockpit] GeoFS not found'); return; }
        setTimeout(() => wait(t0), 250);
    })(Date.now());
})();
