// ==UserScript==
// @name         A32x Pro
// @namespace    a32x-pro
// @version      3.0.0
// @description  Airbus A320neo for GeoFS: cold & dark startup / shutdown, a redrawn clickable 3D cockpit (overhead, pedestal, ECAM keys), working MCDU (INIT, PERF, F-PLN editing, DIR TO, FUEL PRED, PROG), ECAM warnings and cautions with chimes, T.O CONFIG test, FMA and V-speeds on the PFD, TRK mode, ISIS, clock and gear lights, and a potato mode for more fps. Needs no other add-on.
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
// Changelog 3.0.0: renamed to A32x Pro and brought up to date: MCDU (INIT, PERF, F-PLN editing, DIR TO, FUEL PRED, PROG), ECAM warnings and cautions with chimes, T.O CONFIG, FMA and V-speeds on the PFD, TRK mode, ISIS, clock, gear lights, parking brake direction; COM 122.800 / 122.950 and squawk 2000; needs and reads no other add-on; potato mode switch in the bottom bar.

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
            const btn = KX.barButton({ id: 'kxa-barbtn', order: 6, title: 'A32x Pro', icon: A320_ICON, onClick: () => {
                let ok = false; try { ok = !it.available || it.available(); } catch (e) { /* not ready */ }
                if (!ok) { btn.title = 'A32x Pro — ' + (it.missing ? it.missing() : 'loading…'); return; }
                it.toggle();
            } });
            btn.title = 'A32x Pro';
            setInterval(() => { try { btn.classList.toggle('kx-on', !!it.isOpen()); } catch (e) { /* ignore */ } }, 400);
        }
    };

    // ==================== A320neo systems: startup / shutdown (2D panel) ====================
    (function () {
        const OPT_KEY = 'a32xpro.opt.v1';
        const POS_KEY = 'a32xpro.pos';
        const opt = Object.assign({ enabled: true, allowE: false, coldDark: true, gemod: false, ecamSnd: true, potato: false, auto3d: true, binds: {}, pedTint: [1, 1, 1] }, (() => { try { return JSON.parse(localStorage.getItem(OPT_KEY)) || {}; } catch (e) { return {}; } })());
        const pedTint = () => (Array.isArray(opt.pedTint) && opt.pedTint.length === 3 && opt.pedTint.every(x => isFinite(x)) ? opt.pedTint : [1, 1, 1]);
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
                  beacon: false, nav: false, strobe: false, land: false, nose: 'OFF', rwyto: false, belts: false, nosmk: false,
                  // overhead pushbuttons: true = pushed in (normal), except the ones that only light ON when pressed
                  hyd1: true, hyd2: true, bluePump: true, ptu: true, yelPump: false, xfeed: false, ctrL: false, ctrR: false, fuelAuto: true,
                  gen1: true, gen2: true, apuGen: true, busTie: true, pack1: true, pack2: true, bleed1: true, bleed2: true, ramAir: false, hotAir: true,
                  ir: [true, true, true], adr: [true, true, true], wingAI: false, eng1AI: false, eng2AI: false, probe: false,
                  adirs: ['OFF', 'OFF', 'OFF'] },
            irs: [0, 0, 0],
            apu: { n: 0, egt: 15, flap: 0, avail: false, starting: false, startPress: false, cool: 0, availT: 0 },
            eng: [{ starting: false, fault: '', ph: 'off', t: 0 }, { starting: false, fault: '', ph: 'off', t: 0 }],
            memo: [], acId: null, initAt: 0, viaUs: false
        };
        const eOn = i => num(V()['engineOn' + (i + 1)], 0) > 0;
        const n2 = i => num(V()['N2Pct' + (i + 1)], 0);
        const egt = i => num(V()['EGT' + (i + 1)], 0);
        const onGround = () => { const i = inst(); return !!(i && i.groundContact); };
        const gs = () => num(V().groundSpeedKnt, num(V().kias, 0));
        // ADIRS: an IR set to NAV aligns in IR_ALIGN seconds (the real one takes 7 to 10 minutes); ATT gives attitude only
        const IR_ALIGN = 150, IR_ATT = 25;
        const irNav = k => S.sw.adirs[k] === 'NAV' && S.sw.ir[k] && S.irs[k] >= IR_ALIGN;
        const irAtt = k => irNav(k) || (S.sw.adirs[k] === 'ATT' && S.sw.ir[k] && S.irs[k] >= IR_ATT);
        const irLeft = () => Math.max(0, ...[0, 1, 2].filter(k => S.sw.adirs[k] === 'NAV' && S.irs[k] < IR_ALIGN).map(k => IR_ALIGN - S.irs[k]));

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
                mode: 'NORM', master1: running[0], master2: running[1], beacon: true, nav: true, strobe: !onGround(), belts: true, nosmk: true, ctrL: true, ctrR: true });
            s.adirs = ['NAV', 'NAV', 'NAV']; S.irs = [IR_ALIGN, IR_ALIGN, IR_ALIGN];
            Object.assign(S.apu, { n: 0, egt: 15, flap: 0, avail: false, starting: false, startPress: false, cool: 0 });
        }
        function setColdDark() {
            const s = S.sw;
            Object.assign(s, { bat1: false, bat2: false, ext: false, apuMaster: false, apuBleed: false, pumpsL: false, pumpsR: false,
                mode: 'NORM', master1: false, master2: false, beacon: false, nav: false, strobe: false, land: false, nose: 'OFF', rwyto: false, belts: false, nosmk: false, ctrL: false, ctrR: false, xfeed: false, yelPump: false, ramAir: false });
            s.adirs = ['OFF', 'OFF', 'OFF']; S.irs = [0, 0, 0];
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
        const PED = [['throttleLeverLeft', 'smoothThrottleLeft', 'kxThrL'], ['throttleLeverRight', 'smoothThrottleRight', 'kxThrR']];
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
        const ECOL = { g: '#00ff08', c: '#00fffc', a: '#ff9a00', r: '#ff2d1f' };
        const ECLS = { '#00fffc': 'c', '#ff9a00': 'a', '#ff2d1f': 'r' };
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
        // Each display unit stays dark for a moment, shows SELF TEST IN PROGRESS, then comes alive. PFD and ND first show
        // their pages without data for a while (red flags, MAP NOT AVAIL), as while the inertial references are still aligning.
        const BOOT = { '3d-ECAM-N1': [2.5, 14, 0], '3d-PFD': [3.5, 21, 18], '3d-ND': [4.0, 27, 16], '3d-PFD2': [3.0, 22, 19], '3d-ND2': [4.5, 28, 17] };
        const boot = { at: 0, dur: {} };
        function startBoot() {
            boot.at = performance.now();
            Object.keys(BOOT).forEach(n => { const d = BOOT[n][1] + Math.random() * 7; boot.dur[n] = [BOOT[n][0] + Math.random() * 1.5, d, BOOT[n][2] ? d + BOOT[n][2] + Math.random() * 6 : d]; });
        }
        // while the inertial references align: the PFD runs on air data (speed and altitude tapes live) with red ATT and HDG
        // flags over the attitude and heading, the ND has no map (red compass, MAP NOT AVAIL, GPS PRIMARY LOST)
        const RED = '#ff2a1a', GRY = '#8a8f96', WHT = '#e6e6e6', AMB = '#ff9a00', GRN = '#19e619', CYN = '#2ad4e0';
        function pfdAlignOverlay(g, w, h) {
            const font = (k, b) => (b ? 'bold ' : '') + Math.round(h * k) + 'px Arial, Helvetica, sans-serif';
            g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
            g.fillStyle = '#000';
            g.fillRect(w * 0.165, h * 0.135, w * 0.545, h * 0.71);                    // attitude sphere, bank scale, ILS dots
            g.fillRect(w * 0.17, h * 0.835, w * 0.53, h * 0.145);                     // heading tape and its lubber line
            g.textAlign = 'center'; g.textBaseline = 'middle';
            g.fillStyle = RED; g.font = font(0.065, true); g.fillText('ATT', w * 0.435, h * 0.47);
            g.strokeStyle = GRY; g.lineWidth = Math.max(1, h * 0.004); g.fillStyle = '#3a3d42';
            g.fillRect(w * 0.27, h * 0.875, w * 0.33, h * 0.07); g.strokeRect(w * 0.27, h * 0.875, w * 0.33, h * 0.07);
            g.fillStyle = RED; g.font = font(0.045, true); g.fillText('HDG', w * 0.435, h * 0.912);
            g.restore();
        }
        function ndAlignPage(g, w, h) {
            const font = (k, b) => (b ? 'bold ' : '') + Math.round(h * k) + 'px Arial, Helvetica, sans-serif';
            const cx = w * 0.5, cy = h * 0.74, R = h * 0.6, lw = Math.max(1, h * 0.004);
            g.lineWidth = lw; g.textBaseline = 'middle';
            g.strokeStyle = RED; g.beginPath(); g.arc(cx, cy, R, Math.PI * 1.17, Math.PI * 1.83); g.stroke();            // compass rose, no heading
            g.setLineDash([h * 0.022, h * 0.016]);
            [0.75, 0.5, 0.25].forEach(f => { g.beginPath(); g.arc(cx, cy, R * f, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); });
            g.setLineDash([]);
            g.fillStyle = CYN; g.font = font(0.036); g.textAlign = 'center';
            [[0.75, '7.5'], [0.5, '5'], [0.25, '2.5']].forEach(([f, t]) => { const a = Math.PI * 0.12; g.fillText(t, cx - R * f * Math.cos(a), cy - R * f * Math.sin(a) + h * 0.03); g.fillText(t, cx + R * f * Math.cos(a), cy - R * f * Math.sin(a) + h * 0.03); });
            g.fillStyle = RED; g.font = font(0.05, true); g.fillText('HDG', cx, cy - R * 0.83);
            g.font = font(0.05, true); g.fillText('MAP NOT AVAIL', cx, cy - R * 0.62);
            g.textAlign = 'left'; g.font = font(0.036); g.fillStyle = WHT; g.fillText('GS', w * 0.03, h * 0.035); g.fillText('TAS', w * 0.2, h * 0.035);
            g.fillStyle = GRN; g.fillText('---', w * 0.09, h * 0.035); g.fillText('---', w * 0.28, h * 0.035); g.fillText('---/---', w * 0.03, h * 0.08);
            g.textAlign = 'right'; g.fillStyle = WHT; g.fillText('PPOS', w * 0.97, h * 0.035);
            const bw = w * 0.34, bh = h * 0.05, bx = cx - bw / 2, by = h * 0.9;
            g.strokeStyle = WHT; g.strokeRect(bx, by, bw, bh);
            g.textAlign = 'center'; g.fillStyle = AMB; g.font = font(0.034, true); g.fillText('GPS PRIMARY LOST', cx, by + bh / 2);
        }
        function screenOf(cv) {
            const i = inst(); if (!i || !i.parts || !cv) return null;
            for (const n of Object.keys(BOOT)) { const ri = i.parts[n] && i.parts[n].rendererInstance; if (ri && ri.canvasAPI === cv) return n; }
            return null;
        }
        // 0 = normal page, 1 = drawn here instead, 2 = normal page with the PFD alignment flags on top
        function bootDraw(r) {
            if (!boot.at || !active() || !power.ac) return 0;
            const cv = r && r.canvasAPI, n = screenOf(cv);
            if (!n || !boot.dur[n]) return 0;
            const t = (performance.now() - boot.at) / 1000, [dark, done, align] = boot.dur[n];
            // PFD and ND come alive once their own IR (captain IR 1, first officer IR 2) is aligned
            const side = /2$/.test(n) ? 1 : 0, irOk = !BOOT[n][2] || (/PFD/.test(n) ? irAtt(side) : irNav(side));
            if (t > align && irOk) return 0;
            if (t > done && /PFD/.test(n)) return 2;
            const g = cv.context, w = cv.width, h = cv.height;
            g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
            g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
            if (t > done) ndAlignPage(g, w, h);
            else if (t > dark) {
                g.fillStyle = '#e6e6e6'; g.textAlign = 'center'; g.textBaseline = 'middle';
                g.font = Math.round(h * 0.05) + 'px monospace';
                g.fillText('SELF TEST IN PROGRESS', w / 2, h * 0.47);
                g.fillText('(MAX 40 SECONDS)', w / 2, h * 0.55);
            }
            g.restore();
            return 1;
        }
        // upper ECAM: GeoFS writes an amber "XX" after FOB. Find it once (amber pixels in the lower left part of the page)
        // and write the fuel on board there in green, as on the real E/WD.
        const FOB = { box: null, tries: 0 };
        function fobOverlay(r) {
            const cv = r && r.canvasAPI; if (!cv || screenOf(cv) !== '3d-ECAM-N1') return;
            const g = cv.context, w = cv.width, h = cv.height;
            if (!FOB.box || FOB.w !== w) {
                if (FOB.tries > 400) return;
                FOB.tries++;
                const x0 = Math.round(w * 0.12), y0 = Math.round(h * 0.5), x1 = Math.round(w * 0.6), y1 = Math.round(h * 0.82);
                const d = g.getImageData(x0, y0, x1 - x0, y1 - y0).data, W2 = x1 - x0;
                let bx0 = 1e9, by0 = 1e9, bx1 = -1, by1 = -1, n = 0;
                for (let y = 0; y < y1 - y0; y++) for (let x = 0; x < W2; x++) {
                    const j = (y * W2 + x) * 4, R = d[j], G2 = d[j + 1], B = d[j + 2];
                    if (R > 180 && G2 > 90 && G2 < 200 && B < 80 && R - G2 > 50) { n++; if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
                }
                const bw = bx1 - bx0, bh = by1 - by0;
                if (n < 12 || bw < 6 || bh < 5 || bw > w * 0.2 || bh > h * 0.08) return;
                FOB.box = [x0 + bx0, y0 + by0, bw + 1, bh + 1]; FOB.w = w;
            }
            const [bx, by, bw, bh] = FOB.box;
            const kg = Math.round(sdFob() / 10) * 10;
            g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
            g.fillStyle = '#000'; g.fillRect(bx - 2, by - 2, bw + 4, bh + 4);
            g.fillStyle = '#00ff00'; g.textAlign = 'right'; g.textBaseline = 'bottom';
            g.font = 'bold ' + Math.round(bh * 1.35) + 'px Arial';
            g.fillText(String(kg), bx + bw + 2, by + bh + 1);
            g.restore();
        }
        // PFD: V-speeds and retraction speeds from the MCDU on GeoFS's speed tape (3.2 px per kt, the current speed at
        // y 245, tape from y 110 to 380, its right edge near x 76), and LVR CLB in the first FMA column at the thrust
        // reduction altitude of PERF TAKE OFF
        const PFDK = {};
        function pfdSpeeds(r) {
            const cv = r && r.canvasAPI, n = screenOf(cv); if (n !== '3d-PFD' && n !== '3d-PFD2') return;
            const v = V(), kias = num(v.kias, 0);
            const sk = PFDK[n] = PFDK[n] == null ? kias : PFDK[n] + (kias - PFDK[n]) * 0.1;   // as smooth as GeoFS's tape
            const g = cv.context, yOf = sp => 245 - (sp - sk) * 3.2, inTape = y => y > 114 && y < 376;
            const gnd = onGround(), agl = num(v.haglFeet, 0);
            g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
            try { g.save(); pfdFma(g); g.restore(); } catch (e) { /* ignore */ }
            g.lineWidth = 2.5; g.textBaseline = 'middle';
            if (gnd || (FM.ph === 0 && agl < 100)) {
                if (FM.v1 != null) {
                    const y = yOf(FM.v1);
                    if (inTape(y)) { g.fillStyle = CYN; g.font = 'bold 21px Arial'; g.textAlign = 'left'; g.fillText('1', 80, y + 1); }
                    else if (y <= 114 && sk < FM.v1) { g.fillStyle = CYN; g.font = 'bold 18px Arial'; g.textAlign = 'center'; g.fillText(String(FM.v1), 44, 99); }
                }
                if (FM.vr != null) { const y = yOf(FM.vr); if (inTape(y)) { g.strokeStyle = CYN; g.beginPath(); g.arc(85, y, 5, 0, 2 * Math.PI); g.stroke(); } }
                if (FM.v2 != null) { const y = yOf(FM.v2); if (inTape(y)) { g.fillStyle = '#ff40ff'; g.beginPath(); g.moveTo(77, y); g.lineTo(93, y - 8); g.lineTo(93, y + 8); g.closePath(); g.fill(); } }
            } else {
                // by flap lever: green dot in CONF 0, S in CONF 1, F in CONF 2 and 3
                const conf = Math.round(num(v.flapsPositionRatio, 0) * 4), w = mcGw();
                const mk = conf === 0 ? ['O', mcO(w)] : conf === 1 ? ['S', mcS(w)] : conf <= 3 ? ['F', mcF(w)] : null;
                if (mk) {
                    const y = yOf(mk[1]);
                    if (inTape(y)) { g.fillStyle = g.strokeStyle = GRN; if (mk[0] === 'O') { g.beginPath(); g.arc(85, y, 5, 0, 2 * Math.PI); g.stroke(); } else { g.font = 'bold 19px Arial'; g.textAlign = 'left'; g.fillText(mk[0], 80, y + 1); } }
                }
                // thrust reduction: LVR CLB flashes until the thrust levers come back
                const thr = FM.thrRed != null ? FM.thrRed : 1500;
                if (FM.ph === 0 && agl >= thr && num(v.throttle, 0) > 0.85 && Math.floor(performance.now() / 500) % 2 === 0) {
                    g.fillStyle = '#000'; g.fillRect(3, 6, 108, 28); g.fillStyle = WHT; g.font = 'bold 18px Arial'; g.textAlign = 'center'; g.fillText('LVR CLB', 57, 21);
                }
            }
            g.restore();
        }
        // PFD flight mode annunciator: five columns over GeoFS's own FMA (thrust, vertical, lateral, approach, AP / FD /
        // A/THR). Read from the GeoFS autopilot, the throttle and the MCDU; a mode that just changed gets a white box
        // for 10 seconds. Columns measured on GeoFS's PFD canvas: separators at x 117, 224, 338, 437, rows at y 16 / 38 / 58.
        const FMA_X = [0, 117, 224, 338, 437, 512], FMA_Y = [17, 39, 59], FMA_MEM = { last: ['', '', '', '', ''], t: [0, 0, 0, 0, 0] };
        function fmaModes() {
            const v = V(), now = performance.now();
            let ap = null; try { ap = G().autopilot; } catch (e) { /* ignore */ }
            const on = !!(ap && ap.on), val = (ap && ap.values) || {};
            const gnd = onGround(), thr = num(v.throttle, 0), alt = num(v.altitude, 0), agl = num(v.haglFeet, 0);
            const tgtAlt = num(+val.altitude, NaN), vsSel = val.verticalSpeed != null && val.verticalSpeed !== '' && isFinite(+val.verticalSpeed) && Math.abs(+val.verticalSpeed) > 0;
            const mach = ap && ap.speedMode === 'mach';
            let ils = false; try { const u = G().nav.currentNAVUnit, n = u && u.navaid; ils = !!(n && /ILS|LOC/i.test(String(n.type || ''))); } catch (e) { /* ignore */ }
            const navMode = on && ap && /NAV/i.test(String(ap.mode || ''));
            // column 1: thrust
            let c1 = ['', 'G'], c1b = null;
            if (thr > 0.95 && (gnd || agl < (FM.acc != null ? FM.acc : 1500) + 500)) c1 = [FM.flex != null && thr < 0.99 ? 'MAN FLX' : 'MAN TOGA', 'W'];
            else if (on && isFinite(+val.speed) && +val.speed > 0) c1 = [mach ? 'MACH' : 'SPEED', 'G'];
            if (c1[0] === 'MAN FLX' && FM.flex != null) c1b = ['+' + FM.flex, 'C'];
            // column 2: vertical
            let c2 = ['', 'G'], c2b = null;
            if (!on && (gnd || FM.ph === 0) && FM.v2 != null) c2 = ['SRS', 'G'];
            else if (on) {
                const ils2 = navMode && ils && FM.ph >= 3;
                if (ils2 && agl < 4000) c2 = ['G/S', 'G'];
                else if (vsSel) c2 = ['V/S ' + (+val.verticalSpeed > 0 ? '+' : '') + Math.round(+val.verticalSpeed / 100) * 100, 'G'];
                else if (isFinite(tgtAlt) && Math.abs(tgtAlt - alt) < 250) c2 = [FM.crz != null && Math.abs(alt - FM.crz * 100) < 300 ? 'ALT CRZ' : 'ALT', 'G'];
                else if (isFinite(tgtAlt)) c2 = [tgtAlt > alt ? 'OP CLB' : 'OP DES', 'G'];
                if (isFinite(tgtAlt) && Math.abs(tgtAlt - alt) >= 250 && c2[0] !== 'G/S') c2b = ['ALT', 'C'];
                if (ils2 && agl >= 4000) c2b = ['G/S', 'C'];
            }
            // column 3: lateral
            let c3 = ['', 'G'], c3b = null;
            if (gnd && thr > 0.6) c3 = ['RWY', 'G'];
            else if (!on && FM.ph === 0 && !gnd && agl < 1500) c3 = ['RWY TRK', 'G'];
            else if (on) { c3 = navMode ? [ils ? 'LOC' : 'NAV', 'G'] : [TRK.on ? 'TRK' : 'HDG', 'G']; if (!navMode && mcFpl().length > 1) c3b = ['NAV', 'C']; }
            // column 4: approach capability and minimums
            let c4 = ['', 'W'], c4c = null;
            if (FM.ph >= 3 && ils) c4 = ['CAT 1', 'W'];
            if (FM.ph >= 3 && FM.baro != null) c4c = ['BARO ' + FM.baro, 'W']; else if (FM.ph >= 3 && FM.radio != null && FM.radio !== 'NO') c4c = ['RADIO ' + FM.radio, 'W'];
            // column 5: engagement status
            const c5 = [on ? ['AP1', 'W'] : null, ['1FD2', 'W'], on && isFinite(+val.speed) && +val.speed > 0 ? ['A/THR', 'W'] : (c1[0].startsWith('MAN') ? ['A/THR', 'C'] : null)];
            return { cols: [[c1, c1b, null], [c2, c2b, null], [c3, c3b, null], [c4, null, c4c], c5], now };
        }
        function pfdFma(g) {
            const M = fmaModes(), now = M.now;
            g.fillStyle = '#000'; g.fillRect(0, 0, 512, 68);
            g.strokeStyle = '#e8e8e8'; g.lineWidth = 2; [1, 2, 3, 4].forEach(i => { g.beginPath(); g.moveTo(FMA_X[i], 2); g.lineTo(FMA_X[i], 66); g.stroke(); });
            g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 17px Arial';
            M.cols.forEach((col, ci) => {
                const cx = (FMA_X[ci] + FMA_X[ci + 1]) / 2, top = col[0] ? col[0][0] : '';
                if (top !== FMA_MEM.last[ci]) { FMA_MEM.last[ci] = top; FMA_MEM.t[ci] = top ? now : 0; }
                col.forEach((it, ri) => {
                    if (!it || !it[0]) return;
                    g.fillStyle = it[1] === 'G' ? GRN : it[1] === 'C' ? CYN : it[1] === 'A' ? '#ffa31a' : WHT;
                    g.fillText(it[0], cx, FMA_Y[ri]);
                    if (ri === 0 && ci < 4 && FMA_MEM.t[ci] && now - FMA_MEM.t[ci] < 10000) {
                        const w = g.measureText(it[0]).width + 10; g.strokeStyle = WHT; g.lineWidth = 1.5; g.strokeRect(cx - w / 2, FMA_Y[0] - 11, w, 22);
                    }
                });
            });
        }
        function hookRenderers() {
            const R = W.instruments && W.instruments.renderers; if (!R) return;
            Object.keys(R).forEach(k => {
                const f = R[k];
                if (typeof f !== 'function') return;
                // the B777 part of this script wraps the same renderers: look through the whole chain for our own wrapper
                // (checking only the outer one made both wrap again and again, thousands deep, until the fps sank)
                let g = f, d = 0, mine = false; while (g && d < 1e5) { if (g.__kxBoot) mine = true; if (!g.__orig) break; g = g.__orig; d++; }
                if (d > 6) { R[k] = g; mine = false; return hookRenderers(); }   // a chain from an older version: back to GeoFS's own and wrap once
                if (mine) return;
                const w = function (r) {
                    const b = bootDraw(r); if (b === 1) return;
                    if (active()) writeSim();
                    const res = f.apply(this, arguments);
                    if (b === 2) { try { const cv = r.canvasAPI; pfdAlignOverlay(cv.context, cv.width, cv.height); } catch (e) { } }
                    if (b === 0 && active()) { try { fobOverlay(r); } catch (e) { } try { pfdSpeeds(r); } catch (e) { } }
                    return res;
                };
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
        // our values over GeoFS's, for the ECAM and the panel. Also when GeoFS runs the engine itself the shown values
        // follow at most the rate a real engine can change, so one-frame jumps (reverse, spool, other scripts) never reach the gauges.
        const disp = [{}, {}], RATE = { n1: 70, n2: 60, egt: 1000, ff: 12000 };     // per second: smooths GeoFS's jumps, still follows the throttle
        let dispT = 0;
        function writeSim() {
            const v = V(), now = performance.now(), dt = dispT ? Math.min(0.5, (now - dispT) / 1000) : 0; dispT = now;
            S.eng.forEach((e, k) => {
                const n = k + 1, d = disp[k];
                const src = e.sim && e.ph !== 'off' ? e.sim
                    : { n2: num(v['N2Pct' + n], 0), n1: num(v['N1Pct' + n], 0), egt: num(v['EGT' + n], 0), ff: num(v['FF' + n], 0) };
                ['n2', 'n1', 'egt', 'ff'].forEach(key => {
                    const x = num(src[key], d[key] || 0);
                    if (d[key] === undefined || !isFinite(d[key]) || dt <= 0) d[key] = x;
                    else { const mx = RATE[key] * dt; d[key] += clamp(x - d[key], -mx, mx); }
                });
                v['N2Pct' + n] = d.n2; v['N1Pct' + n] = d.n1; v['EGT' + n] = d.egt; v['FF' + n] = d.ff;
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
            // GeoFS idle N2 is about 45 %; once on line a generator stays on down to 30 % (reverse / spool dips)
            // a generator comes on line with the running engine and then stays on as long as its ENG MASTER is on: GeoFS's
            // engine values can dip for a few seconds (reverse thrust), that must not take AC power and the screens away.
            // Only when GeoFS's engine stays off for 8 s (flame-out, fuel empty) does the generator drop off line.
            power.gen = [0, 1].map(k => {
                const e = S.eng[k], m = k ? s.master2 : s.master1;
                e.offT = eOn(k) ? 0 : (e.offT || 0) + dt;
                if (!s['gen' + (k + 1)] || e.ph === 'start' || e.ph === 'stop') return false;
                if (eOn(k) && n2(k) > 40) return true;
                return !!power.gen[k] && m && e.offT < 8;
            });
            // IR alignment (the IRs run on the batteries too)
            [0, 1, 2].forEach(k => {
                if (s.adirs[k] === 'OFF' || !s.ir[k] || !power.dc) { if (s.adirs[k] === 'OFF') S.irs[k] = 0; return; }
                if (!onGround() && S.irs[k] < IR_ALIGN && s.adirs[k] === 'NAV') return;      // no NAV alignment in flight
                S.irs[k] = Math.min(IR_ALIGN, S.irs[k] + dt);
            });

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
            power.apuGen = a.avail && s.apuGen;
            // AC has to be gone for 1.5 s before the buses (and screens) drop: a short dip is bridged
            const acNow = power.gen[0] || power.gen[1] || power.apuGen || s.ext;
            if (acNow) { power.acLost = 0; power.ac = true; }
            else if (power.ac) { power.acLost = (power.acLost || 0) + dt; if (power.acLost > 1.5) power.ac = false; }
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
            // raw lever input (throttle1 / throttle2, -1 = not used), so the levers also move while an engine starts or stops
            const thr = k => { const c = W.controls || {}, raw = c[k ? 'throttle2' : 'throttle1'];
                const t = typeof raw === 'number' && raw >= 0 ? raw : typeof c.throttle === 'number' ? c.throttle : v[k ? 'throttleRight' : 'throttleLeft'];
                return Math.max(0, +t || 0); };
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
            try { ecTick(); } catch (e) { /* ignore */ }
            try { trkTick(); } catch (e) { /* ignore */ }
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
            let cockpitView = false; try { cockpitView = /cockpit/i.test(G().camera.currentModeName); } catch (e) { /* ignore */ }
            // with AC power and in the cockpit view the screens are on, also when something else hid them (reverse etc.)
            if (cockpitView && active()) for (const n of SCREENS) { try { const mm = screenModel(i, n); if (mm && !mm.show) mm.show = true; } catch (e) { /* ignore */ } }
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
            try { out.push(...ecLines()); } catch (e) { /* ignore */ }
            if (!power.dc) out.push(['ELEC: NO POWER', 'a']);
            else if (!power.ac) out.push(['ELEC: BATTERY ONLY', 'a']);
            if (a.starting) out.push(['APU START', 'c']);
            if (a.cool > 0 && !s.apuMaster && a.n > 1) out.push(['APU COOLING ' + Math.ceil(a.cool) + ' s', 'c']);
            S.eng.forEach((e, k) => {
                if (e.starting) out.push(['ENG ' + (k + 1) + ' START', 'c']);
                else if (e.fault) out.push(['ENG ' + (k + 1) + ' START FAULT: ' + e.fault, 'a']);
            });
            if (power.dc && irLeft() > 0) out.push(['IRS IN ALIGN ' + Math.ceil(irLeft() / 60) + ' MN', 'g']);
            if (power.dc && onGround() && [0, 1, 2].some(k => s.adirs[k] === 'OFF') && !eOn(0) && !eOn(1)) out.push(['ADIRS: SET IR 1 2 3 TO NAV', 'c']);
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
#kxs-panel .kxs-memo .g{color:#4dff6a}#kxs-panel .kxs-memo .a{color:#ffb000}#kxs-panel .kxs-memo .c{color:#5fc8ff}#kxs-panel .kxs-memo .r{color:#ff4b3a}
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
            if (o) { render(); drag.place(document.getElementById('kxc-barbtn')); if (KX.front) KX.front(panel); }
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
        g = sec(c1, 'ADIRS');
        [0, 1, 2].forEach(k => pb(g, 'IR ' + (k + 1), () => { const m = S.sw.adirs[k]; return m === 'OFF' ? ['OFF', 'off'] : (m === 'NAV' ? irNav(k) : irAtt(k)) ? [m, 'on'] : ['ALIGN', 'avail']; },
            () => { const o = ['OFF', 'NAV', 'ATT'], s = S.sw.adirs; s[k] = o[(o.indexOf(s[k]) + 1) % 3]; }));
        g = sec(c1, 'FCU');
        pb(g, 'HDG-V/S TRK-FPA', () => { try { return TRK.on ? ['TRK-FPA', 'on'] : ['HDG-V/S', '']; } catch (e) { return ['', '']; } }, () => trkToggle());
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
            '<button class="kx-btn kx-primary" data-a="load3d" style="width:100%;margin-bottom:6px">LOAD 3D COCKPIT</button>' +
            '<div class="kx-grid2"><button class="kx-btn" data-a="cd">COLD &amp; DARK</button><button class="kx-btn kx-primary" data-a="ready">QUICK READY</button></div>' +
            '<div class="kx-row"><label for="kxs-a3">Load the 3D cockpit at start</label><input type="checkbox" class="kx-sw" id="kxs-a3"></div>' +
            '<div class="kx-row"><label for="kxs-on">Systems on (A320neo)</label><input type="checkbox" class="kx-sw" id="kxs-on"></div>' +
            '<div class="kx-row"><label for="kxs-cd">Cold &amp; dark at the gate</label><input type="checkbox" class="kx-sw" id="kxs-cd"></div>' +
            '<div class="kx-row"><label for="kxs-e">Allow the E key on the ground</label><input type="checkbox" class="kx-sw" id="kxs-e"></div>' +
            '<div class="kx-row"><label for="kxs-es">ECAM chimes (warnings / cautions)</label><input type="checkbox" class="kx-sw" id="kxs-es"></div>' +
            '<div class="kx-row"><label for="kxs-fo">Potato mode (more fps)</label><input type="checkbox" class="kx-sw" id="kxs-fo"></div>' +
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
        og.querySelector('[data-a="load3d"]').addEventListener('click', e => { e.preventDefault(); e.currentTarget.blur(); load3dCockpit(); });
        [['kxs-on', 'enabled'], ['kxs-cd', 'coldDark'], ['kxs-e', 'allowE'], ['kxs-es', 'ecamSnd'], ['kxs-a3', 'auto3d']].forEach(([id, k]) => {
            const el = og.querySelector('#' + id); el.checked = !!opt[k];
            el.addEventListener('change', () => { opt[k] = el.checked; saveOpt(); el.blur(); if (k === 'enabled') S.acId = null; });
        });
        // potato mode: its own switch here and in the bottom bar
        {
            const el = og.querySelector('#kxs-fo');
            el.checked = !!opt.potato;
            el.addEventListener('change', () => { potatoSet(el.checked); el.blur(); });
            W.addEventListener('a32x-potato', () => { el.checked = !!opt.potato; });
        }

        // pedestal colour: a multiplier on the pedestal (and limits placard) paint, set with the sliders below
        g = sec(c2, 'PEDESTAL COLOUR');
        const ptBox = document.createElement('div'); g.appendChild(ptBox);
        const ptRows = [];
        ['R', 'G', 'B', '☀'].forEach((c, i) => {
            const r = document.createElement('div'); r.className = 'kx-row';
            r.innerHTML = '<span class="kx-l" style="width:14px">' + c + '</span><input type="range" min="0.5" max="1.6" step="0.01" style="flex:1"><span class="kx-num" style="width:36px;text-align:right"></span>';
            const inp = r.querySelector('input'), lab = r.querySelector('.kx-num');
            ['keydown', 'keyup', 'keypress'].forEach(t => inp.addEventListener(t, e => e.stopPropagation()));
            inp.addEventListener('input', () => {
                const t = pedTint().slice();
                if (i < 3) t[i] = +inp.value; else { const f = +inp.value / (ptRows.bright || 1); ptRows.bright = +inp.value; for (let k = 0; k < 3; k++) t[k] = Math.round(clamp(t[k] * f, 0.3, 2) * 100) / 100; }
                opt.pedTint = t; saveOpt(); ptSync();
            });
            ptRows.push({ inp, lab }); ptBox.appendChild(r);
        });
        const ptReset = document.createElement('button'); ptReset.className = 'kx-btn'; ptReset.textContent = 'RESET COLOUR'; ptReset.style.width = '100%';
        ptReset.addEventListener('click', e => { e.preventDefault(); opt.pedTint = [1, 1, 1]; ptRows.bright = 1; saveOpt(); ptSync(); ptReset.blur(); });
        ptBox.appendChild(ptReset);
        function ptSync() {
            const t = pedTint();
            ptRows.forEach(({ inp, lab }, i) => { const v = i < 3 ? t[i] : (ptRows.bright || 1); if (document.activeElement !== inp) inp.value = v; lab.textContent = v.toFixed(2); });
        }
        ptSync();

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
            const lb = og.querySelector('[data-a="load3d"]'), lt = !load3d ? 'LOAD 3D COCKPIT' : panelSheet.state === 'busy' ? 'LOADING 3D COCKPIT…' : panelSheet.state === 'failed' ? '3D COCKPIT FAILED - RETRY' : '3D COCKPIT LOADED';
            if (lb.textContent !== lt) lb.textContent = lt;
            lb.disabled = load3d && panelSheet.state !== 'failed';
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
        // Cesium computes the model's matrix while it renders, after our preRender: carry last frame's matrix over to this
        // frame's modelMatrix, or the overlays trail the cockpit by one frame while the aircraft moves
        const scrMM = {};
        const modelMat = () => {
            const m = cockpitModel(), c = m && m._sceneGraph && m._sceneGraph._computedModelMatrix; if (!c) return c;
            try {
                const Cz = CZ(), last = m._modelMatrix, now = m.modelMatrix;
                if (!last || !now || Cz.Matrix4.equals(last, now)) return c;
                const k = Cz.Matrix4.multiply(Cz.Matrix4.inverse(last, scrMM.a || (scrMM.a = new Cz.Matrix4())), c, scrMM.b || (scrMM.b = new Cz.Matrix4()));
                return Cz.Matrix4.multiply(now, k, scrMM.c || (scrMM.c = new Cz.Matrix4()));
            } catch (e) { return c; }
        };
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
        // a click only counts when the cockpit itself is under the pointer: not another model in front of the switch
        // (a GeoFS display, the yoke / sidestick of another part). One pick per click, not on every mouse move.
        function hiddenBehind(cx, cy) {
            try {
                const sc = G().api.viewer.scene, r = sc.canvas.getBoundingClientRect();
                const pk = sc.pick(new (CZ().Cartesian2)(cx - r.left, cy - r.top));
                const prim = pk && pk.primitive, ck = cockpitModel();
                if (!prim || !ck || prim === ck || prim === SD.prim || prim === PI.prim || MC.some(m => m.prim === prim)) return false;
                return prim.constructor === ck.constructor;         // another model in the way
            } catch (e) { return false; }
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
            if (MCK.kbd >= 0 && (!h || !/^mcdu/.test(h.id))) { const k = MCK.kbd; MCK.kbd = -1; MC[k].t = 0; }   // keyboard back to GeoFS
            if (!h || hiddenBehind(e.clientX, e.clientY)) return;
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
        // more clickable pushbuttons, taken from OTHER_CAPS by their index: [id, cap, legend row, label, lens lower, lens upper]
        const LEGENDS = [['FAULT', 'OFF'], ['AVAIL', 'ON'], ['FAULT', 'ON'], ['OPEN', 'ON'], ['FAULT', 'MAN'], ['', 'OFF'], ['', 'ON']];
        const sw = k => () => (S.sw[k] ? '' : 'off'), swOn = k => () => (S.sw[k] ? 'on' : ''), none = () => '';
        const swA = (k, i) => () => (S.sw[k][i] ? '' : 'off');
        const MORE = [
            ['hyd1', 0, 0, 'HYD ENG 1 PUMP', sw('hyd1'), none], ['bluePump', 11, 0, 'HYD BLUE ELEC PUMP', sw('bluePump'), none],
            ['ptu', 61, 0, 'HYD PTU', sw('ptu'), none], ['hyd2', 4, 0, 'HYD ENG 2 PUMP', sw('hyd2'), none],
            ['yelPump', 30, 2, 'HYD YELLOW ELEC PUMP', swOn('yelPump'), none],
            ['xfeed', 1, 3, 'FUEL X FEED', swOn('xfeed'), () => (S.sw.xfeed ? 'avail' : '')],
            ['ctrL', 43, 0, 'FUEL CTR TK L XFR', sw('ctrL'), none], ['ctrR', 42, 0, 'FUEL CTR TK R XFR', sw('ctrR'), none],
            ['fuelAuto', 7, 4, 'FUEL MODE SEL', () => (S.sw.fuelAuto ? '' : 'off'), none],
            ['gen1', 8, 0, 'GEN 1', sw('gen1'), none], ['apuGen', 41, 0, 'APU GEN', sw('apuGen'), none],
            ['busTie', 12, 5, 'BUS TIE', () => (S.sw.busTie ? '' : 'off'), none], ['gen2', 6, 0, 'GEN 2', sw('gen2'), none],
            ['pack1', 2, 0, 'PACK 1', sw('pack1'), none], ['pack2', 3, 0, 'PACK 2', sw('pack2'), none],
            ['bleed1', 29, 0, 'ENG 1 BLEED', sw('bleed1'), none], ['bleed2', 60, 0, 'ENG 2 BLEED', sw('bleed2'), none],
            ['ramAir', 10, 6, 'RAM AIR', swOn('ramAir'), none], ['hotAir', 49, 0, 'HOT AIR', sw('hotAir'), none],
            ['ir1', 35, 0, 'IR 1', swA('ir', 0), none], ['ir3', 17, 0, 'IR 3', swA('ir', 2), none], ['ir2', 16, 0, 'IR 2', swA('ir', 1), none],
            ['adr1', 32, 0, 'ADR 1', swA('adr', 0), none], ['adr3', 15, 0, 'ADR 3', swA('adr', 2), none], ['adr2', 19, 0, 'ADR 2', swA('adr', 1), none],
            ['wingAI', 55, 2, 'WING ANTI ICE', swOn('wingAI'), none], ['eng1AI', 48, 2, 'ENG 1 ANTI ICE', swOn('eng1AI'), none],
            ['eng2AI', 5, 2, 'ENG 2 ANTI ICE', swOn('eng2AI'), none], ['probe', 9, 6, 'PROBE/WINDOW HEAT', swOn('probe'), none]
        ];
        const fromPanel = c => [0, 1, 2].map(j => c.r * OVH_R[j] + c.u * OVH_U[j] + c.d * OVH_N[j]);
        const arrToggle = (k, i) => () => { S.sw[k][i] = !S.sw[k][i]; };
        MORE.forEach(([id, ci, leg, label, lo, up]) => {
            const m = /^(ir|adr)(\d)$/.exec(id);
            const act = m ? arrToggle(m[1], +m[2] - 1) : toggle(id);
            const state = id === 'fuelAuto' ? () => (S.sw.fuelAuto ? 'AUTO' : 'MAN') : id === 'xfeed' ? () => (S.sw.xfeed ? 'ON / OPEN' : 'OFF')
                : leg === 2 || leg === 6 ? () => (lo() === 'on' ? 'ON' : 'OFF') : () => (lo() === 'off' ? 'OFF' : 'ON (AUTO)');
            HOT.push({ id, p: fromPanel(OTHER_CAPS[ci]), label, act, lens: lensPb(lo, up), state });
            BTN.push({ id, c: fromPanel(OTHER_CAPS[ci]), leg });
        });
        // ADIRS mode selectors (OFF / NAV / ATT): between each IR and ADR pushbutton
        [[35, 32, 0], [16, 19, 1], [17, 15, 2]].forEach(([a, b, k]) => {
            const A = OTHER_CAPS[a], B = OTHER_CAPS[b];
            HOT.push({ id: 'adirs' + (k + 1), p: fromPanel({ r: A.r, u: (A.u + B.u) / 2, d: A.d + 0.003 }), label: 'IR ' + (k + 1) + ' MODE',
                act: () => { const o = ['OFF', 'NAV', 'ATT'], s = S.sw.adirs; s[k] = o[(o.indexOf(s[k]) + 1) % 3]; },
                state: () => S.sw.adirs[k] + (S.sw.adirs[k] === 'NAV' && S.irs[k] < IR_ALIGN ? ' (ALIGN ' + Math.ceil((IR_ALIGN - S.irs[k]) / 60) + ' MN)' : S.sw.adirs[k] === 'ATT' && !irAtt(k) ? ' (ALIGN)' : '') });
        });
        const MORE_CAPS = new Set(MORE.map(x => x[1]));
        const OTHER_DIM = OTHER_CAPS.filter((c, i) => !MORE_CAPS.has(i));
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
            .concat(OTHER_DIM.map(c => ({ r: c.r, u: c.u, d: c.d, h: c.h, leg: -1 })));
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
            key: 'ovh', N: OVH_N, U: OVH_U, R: OVH_R, minDens: 60,
            box: p => p[1] > 2.0 && p[0] > 13.2 && p[0] < 14.95 && Math.abs(p[2]) < 0.45,
            region: { r0: -0.3080, r1: 0.3110, u0: -13.0010, u1: -12.3000 },
            size: 2048, D0: -7.48, D1: -6.84,
            // green lines (bus bars, ducts, brackets), traced on GeoFS's texture and checked against the real panel:
            // orientation, centre, start, end in sheet pixels
            green: 'h 407.1 689 1012|h 423.1 1363 1478|h 433.8 895 1016|h 437.5 1416 1489|h 452.6 964 1075|h 464 626 741|h 464.2 1301 1416|h 623.2 691 984|h 623.1 1065 1360|h 648.1 1298 1415|h 648.5 594 779|h 649 1438 1459|h 886.9 1291 1321|h 887.9 725 971|h 888.4 1079 1210|h 959.3 1082 1356|h 960 683 981|h 969.8 1330 1400|h 969.9 641 674|h 970 697 720|h 1031.9 607 641|h 1032 922 1121|h 1032 1398 1433|h 1243 701 1363|h 1285.4 951 1183|h 1285.3 1213 1349|h 1285.4 703 940|h 1315.3 643 749|h 1315.8 1299 1409|v 679.5 802 968|v 682.3 366 462|v 685.9 599 652|v 694.6 1277 1320|v 791.7 1287 1311|v 867 1243 1311|v 873.1 601 622|v 944 1286 1315|v 996.4 1016 1037|v 1019.4 364 454|v 1021 1289 1315|v 1160.9 623.2 655.5|v 1270.8 1286 1310|v 1353.6 1274 1320|v 1358.5 801 974|v 1359 364 464|v 1364.7 599 655|v 1470.4 426 445|v 696.7 1243 1254|v 1353 1243 1254|h 407.1 1027 1367|v 891 623.2 655.5|h 655.5 859 958.6|h 655.3 1096.8 1196.4',
            greenExtra: { circles: [{ x: 1198, y: 1286.4, r: 13 }], arcs: [{ x: 864, y: 1285.4, r: 21 }, { x: 1019.4, y: 407.1, r: 7.5 }],
                arrows: [{ x: 679.5, y: 815, d: 'u' }, { x: 1358.5, y: 812, d: 'u' }, { x: 971, y: 887.9, d: 'r' }, { x: 1079, y: 888.4, d: 'l' }] },
            labels: '13 930 138 942 EMER GEN TEST|19 302 44 312 OFF|40 1101 79 1111 TERR|63 394 102 404 ADR 1|68 1451 114 1462 MECH|71 174 94 184 IR 1|71 276 99 284 NAV|112 1559 225 1575 RAIN RPLNT|123 791 207 803 COMMAND|123 963 212 974 GEN 1 LINE|126 1101 155 1111 SYS|127 289 144 298 ATT|132 1199 200 1210 GND CTL|140 669 192 680 ELAC 1|149 1452 179 1462 ALL|168 1066 224 1081 GPWS|180 906 330 921 EMER ELEC PWR|203 1429 264 1444 CALLS|206 66 263 81 ADIRS|207 1275 218 1286 O|208 1101 252 1111 MODE|209 1232 218 1242 A|209 1247 218 1256 U|209 1261 217 1271 T|209 1384 219 1394 U|210 1370 219 1379 A|210 1398 218 1408 T|212 813 327 824 HORN SHUTOFF|215 393 257 404 ADR 3|215 1086 244 1096 G/S|217 776 266 791 EVAC|218 275 247 284 NAV|220 1452 253 1462 FWD|221 174 246 184 IR 3|226 1211 313 1223 CVR ERASE|228 1313 322 1326 PASSENGER|229 642 300 656 FLT CTL|241 669 284 680 SEC 1|243 963 324 973 EMER GEN|267 929 297 939 RAT|276 289 292 298 ATT|278 945 286 957 &|286 1101 330 1111 MODE|287 1083 327 1095 FLAP|289 1452 318 1462 AFT|293 1559 353 1575 WIPER|298 1611 327 1621 OFF|321 302 347 312 OFF|337 813 434 824 CAPT & PURS|342 930 407 941 MAN ON|346 668 388 680 FAC 1|347 1211 423 1223 CVR TEST|354 1328 413 1339 SUPPLY|358 1710 396 1721 FAST|359 1101 413 1111 FLAP 3|361 1313 405 1323 CREW|365 1431 408 1441 EMER|367 391 409 402 ADR 2|370 1083 401 1095 LDG|370 1649 413 1659 SLOW|373 174 398 185 IR 2|373 275 402 284 NAV|419 996 428 1006 A|419 1011 429 1021 U|419 1039 429 1050 O|420 1024 427 1034 T|429 289 446 298 ATT|485 962 500 980 C|486 893 499 911 E|486 939 499 957 E|487 916 499 934 L|487 1168 505 1185 A|487 1305 504 1323 N|488 1213 503 1231 R|488 1259 503 1277 C|488 1282 504 1300 O|488 1328 503 1346 D|490 209 506 226 R|491 162 505 180 F|491 231 505 249 E|493 480 509 497 H|493 502 508 520 Y|493 525 508 543 D|493 608 509 626 U|493 1190 499 1208 I|494 585 508 603 F|494 631 508 649 E|495 186 500 203 I|495 654 508 672 L|514 776 624 786 COMMERCIAL|516 109 583 120 AGENT 1|522 866 617 877 GALY & CAB|530 209 569 220 TEST|539 1228 593 1238 PACK 1|547 1133 567 1143 LO|549 965 575 976 IDG|557 1579 620 1590 STROBE|567 1099 659 1110 PACK FLOW|567 1445 610 1455 WING|572 1675 602 1686 OFF|573 1820 603 1831 OFF|578 1594 600 1605 ON|578 1739 599 1749 ON|585 966 590 975 1|590 1112 637 1122 NORM|617 891 628 900 A|617 906 628 916 U|617 934 628 944 O|619 919 626 929 T|631 345 729 369 [GREEN]|631 669 639 679 L|632 472 733 482 ENG 1 PUMP|634 654 734 665 L TK PUMPS|635 578 733 601 [ENG 1]|643 786 715 796 DC BUS 1|643 882 716 893 AC BUS 1|643 1320 747 1331 ENG 1 BLEED|652 1579 718 1590 BEACON|654 1253 737 1277 [PACK 1]|655 103 724 128 ENG|656 976 702 987 GEN 1|661 1133 678 1143 HI|669 1675 698 1686 OFF|674 1594 696 1605 ON|681 1739 689 1749 L|699 1424 780 1439 ANTI ICE|699 1556 762 1571 EXT LT|721 1748 743 1760 ON|733 668 742 679 R|736 103 748 128 1|757 1445 803 1455 ENG 1|760 1579 801 1589 WING|763 1308 814 1318 START|765 1675 795 1686 OFF|770 1594 792 1604 ON|771 428 873 439 RAT MAN ON|775 1739 784 1749 R|812 1098 927 1121 [COCKPIT]|818 797 862 808 BAT 1|822 110 891 121 AGENT 2|823 578 922 601 [APU]|830 1579 929 1589 NAV & LOGO|832 1308 900 1318 RAM AIR|845 975 916 987 APU GEN|857 1739 900 1749 NOSE|866 1445 914 1455 ENG 2|876 1593 884 1604 2|898 668 943 679 L XFR|901 652 958 663 CTR TK|911 1320 1069 1331 GND HP APU BLEED|912 1800 940 1811 OFF|915 1757 938 1770 T.O|925 240 978 250 AGENT|947 1424 1102 1440 PROBE/WINDOW|971 345 1070 368 [BLUE]|973 451 1066 463 ELEC PUMP|973 1590 1071 1600 MASTER SW|979 1104 1070 1115 FWD CABIN|984 668 1063 679 MODE SEL|987 929 1049 939 BUS TIE|989 84 1058 109 APU|996 1731 1048 1742 START|997 565 1052 575 X FEED|999 1442 1049 1456 HEAT|1003 1556 1043 1571 APU|1067 952 1078 962 A|1067 967 1078 977 U|1067 996 1078 1006 O|1068 980 1077 991 T|1069 530 1079 541 O|1070 486 1079 496 A|1070 501 1079 510 U|1071 516 1078 525 T|1091 253 1130 265 TEST|1096 652 1154 663 CTR TK|1102 1724 1301 1734 SEAT BELTS  NO SMOKING|1107 668 1153 679 R XFR|1107 1329 1150 1339 SHUT|1112 797 1157 809 BAT 2|1113 1445 1306 1455 MAN V/S CTL   MODE SEL|1124 975 1195 987 EXT PWR|1134 1820 1162 1831 OFF|1139 1739 1160 1749 ON|1140 1582 1212 1592 INTEG LT|1141 1098 1257 1121 [AFT CABIN]|1152 110 1219 121 AGENT 1|1174 400 1206 412 PTU|1189 1460 1211 1471 UP|1190 1521 1213 1533 DN|1197 1424 1324 1439 CABIN PRESS|1202 818 1304 829 AC ESS FEED|1210 1592 1388 1605 STBY COMPASS   DOME|1214 1820 1243 1832 OFF|1218 1739 1242 1749 ON|1222 1577 1298 1588 ICE IND &|1236 1675 1265 1686 OFF|1237 477 1248 487 O|1238 434 1248 444 A|1238 449 1248 459 U|1239 462 1247 473 T|1242 1308 1293 1318 START|1245 1328 1287 1339 OPEN|1283 1757 1292 1767 A|1283 1772 1292 1782 U|1283 1801 1292 1811 O|1284 1786 1292 1796 T|1300 112 1368 137 ENG|1302 1320 1406 1331 ENG 2 BLEED|1309 470 1411 482 ENG 2 PUMP|1309 669 1316 679 L|1311 1468 1321 1479 A|1311 1512 1321 1523 O|1312 1253 1397 1277 [PACK 2]|1312 1484 1321 1494 U|1312 1498 1320 1509 T|1315 578 1415 601 [ENG 2]|1315 654 1414 665 R TK PUMPS|1315 1556 1373 1571 INT LT|1316 1700 1374 1716 SIGNS|1323 786 1397 797 DC BUS 2|1324 882 1396 892 AC BUS 2|1329 353 1393 363 YELLOW|1335 975 1382 987 GEN 2|1374 1726 1484 1737 EMER EXIT LT|1379 111 1399 137 2|1405 1610 1435 1620 BRT|1406 1633 1435 1644 DIM|1406 1658 1435 1669 OFF|1408 1120 1474 1131 HOT AIR|1410 668 1420 679 R|1426 449 1518 459 ELEC PUMP|1448 1228 1505 1239 PACK 2|1449 1594 1507 1605 ANN LT|1452 965 1493 975 IDG 2|1455 1434 1533 1444 DITCHING|1461 110 1528 121 AGENT 2|1471 209 1509 221 TEST|1492 1758 1514 1770 ON|1496 1778 1531 1789 ARM|1519 1633 1550 1644 BRT|1519 1658 1549 1669 DIM|1520 1610 1560 1620 TEST|1534 479 1551 497 H|1534 503 1551 521 Y|1534 527 1551 546 D|1536 608 1552 627 U|1537 583 1551 602 F|1537 632 1551 650 E|1537 656 1551 675 L|1543 962 1559 980 C|1545 892 1558 911 E|1545 916 1558 934 L|1545 939 1558 957 E|1545 1259 1561 1277 C|1545 1305 1562 1323 N|1546 1213 1561 1231 R|1546 1328 1561 1346 D|1551 1190 1556 1208 I|1606 1320 1672 1331 BLOWER|1622 1179 1670 1190 DISCH|1632 820 1686 832 ELAC 2|1636 1437 1640 1445 1|1701 1217 1734 1228 FWD|1704 1559 1763 1574 WIPER|1721 1611 1751 1622 OFF|1734 820 1779 832 SEC 2|1735 53 1773 62 VOICE|1740 1172 1878 1188 CARGO SMOKE|1747 941 1869 956 CARGO VENT|1776 799 1848 813 FLT CTL|1782 1711 1820 1722 FAST|1789 1224 1828 1235 TEST|1792 51 1830 61 RESET|1792 1410 1831 1425 ENG|1804 1651 1836 1662 SLOW|1831 1559 1945 1574 RAIN RPLNT|1843 820 1889 832 SEC 3|1885 1217 1920 1228 FWD|1891 1425 1962 1436 N1 MODE|1899 959 2009 971 AFT ISOL VALVE|1941 821 1984 832 FAC 2|1943 1320 2022 1331 CAB FANS|1946 1179 1995 1190 DISCH|167 301.6 194.8 311.6 OFF|949.3 796 1030.3 806 1  BAT  2|243.5 1195.3 296.6 1207.2 RCDR|114.8 1301.1 232.5 1312 MASK MAN ON|237.5 1295.7 313.5 1310.1 OXYGEN|210.7 1413.4 219.1 1422.4 O|972.7 880.9 1076 899.3 [AC ESS BUS]|1177.9 1304.1 1222.1 1315.5 AUTO|1546.8 1168.9 1560.7 1183.9 A|1545.8 1282.2 1561.2 1299.1 O|1347.1 1423.9 1424.6 1436.8 LDG ELEV|1364 1439.3 1408.7 1448.2 AUTO|1713.8 1320 1786.8 1331.4 EXTRACT|1648.7 1424.8 1740.1 1436.8 MAN START|1746.6 1437.3 1754.5 1445.7 2|1751.2 1304.6 1876.2 1320.2 VENTILATION|1868.8 1437.8 1875.3 1447 1|1978.2 1437.8 1985.1 1447 2|531.3 1723.1 648.1 1735 RWY TURNOFF|711.2 1721.6 753.9 1732.5 LAND|718.6 1779.8 750.9 1790.7 OFF|918.4 1778.3 953.7 1789.2 TAXI|1089.9 1582 1134.7 1593.4 OVHD|1487.5 1800.1 1518.3 1812 OFF'
        };
        // main instrument panel and glareshield (FCU, EFIS, side panels, centre panel): two sheets, left and right half,
        // same treatment as the overhead; labels measured on GeoFS's texture and typed in by hand
        const MAIN_N = [-0.97520, 0.22099, 0.0004], MAIN_U = [0.22099, 0.97527, 0], MAIN_R = [0, 0, 1];
        const mainBox = p => p[0] > 14.85 && p[1] > 1.1 && p[1] < 2.2 && Math.abs(p[2]) < 0.95;
        const MAIN_L = { key: 'mainL', N: MAIN_N, U: MAIN_U, R: MAIN_R, minDens: 30, box: mainBox, ring: true,
            region: { r0: -0.95, r1: -0.01, u0: 4.40, u1: 5.34 }, size: 2048,
            labels: '1382.6 766.2 1429.0 776.3 CHRONO|1353.2 830.9 1465.4 842.0 SIDE STICK PRIORITY|1514.9 804.6 1545.3 818.8 in Hg|1586.7 804.6 1609.9 818.8 hPa|1634.2 785.4 1660.5 795.5 ROSE|1679.7 784.4 1700.9 795.5 NAV|1644.3 802.6 1661.5 812.7 VOR|1718.1 801.6 1741.3 812.7 ARC|1638.2 827.9 1651.4 840.0 LS|1728.2 827.9 1757.5 840.0 PLAN|1759.5 827.9 1774.7 840.0 10|1685.7 863.3 1694.8 875.4 1|1814.1 863.3 1822.2 874.4 2|1772.7 794.5 1787.8 806.7 20|1810.1 780.4 1824.2 792.5 40|1845.4 794.5 1859.6 806.7 80|1858.6 827.9 1878.8 840.0 160|1846.4 860.2 1867.7 871.4 320|1637.2 888.5 1660.5 901.7 ADF|1721.1 888.5 1746.4 901.7 VOR|1767.6 890.6 1789.8 902.7 ADF|1849.5 890.6 1872.7 902.7 VOR|1681.7 921.9 1703.9 934.0 OFF|1809.0 921.9 1831.3 935.0 OFF|1903.0 830.9 1937.4 842.0 SPD|1903.0 842.0 1937.4 853.2 MACH|454.8 1165.5 473.0 1174.6 PFD|529.6 1162.5 573.0 1172.6 PFD/ND|538.7 1173.6 560.9 1183.7 XFR|627.6 1165.5 642.8 1174.6 ND|435.6 1230.2 454.8 1238.3 OFF|473.0 1231.2 490.2 1238.3 BRT|606.4 1230.2 625.6 1238.3 OFF|643.8 1230.2 662.0 1238.3 BRT|432.6 1249.4 493.2 1258.5 LOUD SPEAKER|434.6 1314.1 454.8 1323.2 OFF|474.0 1314.1 494.2 1323.2 MAX|511.4 1249.4 596.3 1260.5 CONSOLE/FLOOR|599.3 1249.4 679.1 1260.5 FOOT WARMER|572.0 1262.6 590.2 1270.6 BRT|580.1 1283.8 594.3 1291.9 DIM|571.0 1304.0 590.2 1313.1 OFF|661.0 1265.6 677.1 1274.7 ON|661.0 1301.0 680.2 1310.1 OFF|1808.0 1035.1 1882.8 1046.2 SELCAL CODE|1796.9 1118.0 1825.2 1128.1 LIMIT|1838.4 1118.0 1888.9 1128.1 SPD (IAS)|1791.9 1137.2 1813.1 1148.3 VLE|1791.9 1150.4 1814.1 1160.5 VLO|1825.2 1136.2 1887.9 1147.3 280KT / M.67|1826.2 1150.4 1846.4 1160.5 EXT|1826.2 1162.5 1846.4 1173.6 RET|1855.5 1150.4 1887.9 1160.5 250KT|1855.5 1162.5 1887.9 1173.6 220KT|1791.9 1191.8 1813.1 1201.9 VFE|1826.2 1186.7 1833.3 1196.9 1|1826.2 1197.9 1846.4 1209.0 1+F|1826.2 1210.0 1834.3 1221.1 2|1826.2 1222.1 1834.3 1233.2 3|1808.0 1234.3 1833.3 1245.4 FULL|1855.5 1186.7 1887.9 1196.9 230KT|1855.5 1197.9 1887.9 1209.0 215KT|1855.5 1210.0 1887.9 1221.1 200KT|1855.5 1222.1 1887.9 1233.2 185KT|1855.5 1234.3 1887.9 1245.4 177KT|1568.5 1362.6 1665.5 1375.8 TERR ON ND|1754.5 1397.0 1776.7 1409.1 ATT|1791.9 1397.0 1815.1 1409.1 RST|1884.8 1397.0 1916.2 1409.1 BARO|1786.8 1273.7 1817.1 1285.8 BUGS|1886.9 1273.7 1900.0 1285.8 LS' };
        const MAIN_R_SHEET = { key: 'mainR', N: MAIN_N, U: MAIN_U, R: MAIN_R, minDens: 30, box: mainBox, ring: true,
            region: { r0: -0.01, r1: 0.93, u0: 4.40, u1: 5.34 }, size: 2048,
            labels: '22.8 786.4 46.0 798.6 HDG|22.8 799.6 44.0 811.7 TRK|98.6 786.4 115.8 798.6 V/S|96.6 799.6 117.8 811.7 FPA|153.2 784.4 174.4 795.5 100|201.7 784.4 228.0 795.5 1000|237.1 829.9 277.5 839.0 METRIC|245.1 839.0 269.4 848.1 ALT|314.9 787.5 330.0 796.6 UP|363.4 809.7 392.7 821.8 PUSH|370.5 822.8 384.6 832.9 TO|363.4 836.0 394.7 848.1 LEVEL|367.4 849.1 387.6 861.3 OFF|314.9 873.4 332.1 885.5 DN|315.9 826.9 330.0 840.0 10|328.0 793.5 343.2 806.7 20|363.4 779.4 379.6 791.5 40|399.8 793.5 415.9 806.7 80|412.9 824.9 434.1 838.0 160|400.8 857.2 423.0 871.4 320|368.4 863.3 377.5 875.4 1|496.8 863.3 504.9 875.4 2|320.9 888.5 344.2 901.7 ADF|403.8 887.5 429.1 901.7 VOR|448.3 887.5 471.5 900.7 ADF|531.1 887.5 555.4 900.7 VOR|362.4 922.9 383.6 934.0 OFF|490.7 922.9 511.9 934.0 OFF|445.2 784.4 470.5 794.5 ROSE|489.7 783.4 511.9 794.5 NAV|451.3 800.6 473.5 811.7 VOR|530.1 799.6 553.4 812.7 ARC|449.3 826.9 462.4 839.0 LS|539.2 825.9 567.5 839.0 PLAN|574.6 805.7 603.9 818.8 in Hg|646.4 805.7 671.6 819.8 hPa|757.5 767.2 804.0 777.4 CHRONO|727.2 831.9 840.4 843.1 SIDE STICK PRIORITY|471.5 1153.4 545.3 1167.5 AUTO BRK|415.9 1167.5 430.1 1177.7 LO|480.6 1167.5 503.9 1177.7 MED|605.9 1154.4 671.6 1168.6 A/SKID &|601.9 1169.6 676.7 1183.7 N/W STRG|659.5 1186.7 674.7 1194.8 ON|659.5 1223.1 677.7 1232.2 OFF|365.4 1311.1 388.6 1322.2 RST|450.3 1312.1 463.4 1319.2 CHR|528.1 1313.1 554.4 1324.2 CHR|452.3 1364.7 464.4 1371.7 UTC|549.3 1384.9 566.5 1394.0 INT|602.9 1306.0 686.8 1319.2 TERR ON ND|354.3 1327.3 384.6 1339.4 DATE|532.2 1348.5 552.4 1357.6 RUN|549.3 1359.6 569.6 1369.7 STP|447.3 1440.5 473.5 1455.6 UP|434.1 1693.2 486.7 1706.3 DOWN|567.5 1590.1 594.8 1602.2 ACCU|622.1 1590.1 655.5 1602.2 PRESS|589.8 1679.0 628.2 1690.2 BRAKES|1579.2 1165.5 1595.4 1174.6 ND|1648.9 1162.5 1691.4 1172.6 PFD/ND|1660.0 1173.6 1682.3 1183.7 XFR|1748.0 1165.5 1766.1 1174.6 PFD|1560.0 1230.2 1579.2 1238.3 OFF|1597.4 1230.2 1615.6 1238.3 BRT|1729.8 1230.2 1749.0 1238.3 OFF|1767.2 1230.2 1785.4 1238.3 BRT|1541.8 1249.4 1621.6 1260.5 FOOT WARMER|1626.7 1249.4 1712.6 1260.5 CONSOLE/FLOOR|1727.7 1249.4 1788.4 1258.5 LOUD SPEAKER|1544.8 1265.6 1561.0 1274.7 ON|1544.8 1301.0 1564.0 1310.1 OFF|1635.8 1262.6 1654.0 1270.6 BRT|1628.7 1283.8 1644.9 1291.9 DIM|1635.8 1304.0 1654.0 1313.1 OFF|1726.7 1314.1 1745.9 1323.2 MAX|1766.1 1314.1 1786.4 1323.2 OFF|464.3 1053.2 538.1 1066.8 LDG GEAR|604.8 1051.7 668.0 1065.8 BRK FAN|547.1 1167.6 571.2 1177.7 MAX|532.0 1372.4 552.6 1382.4 GPS|552.1 1320.0 570.2 1330.0 SET|554.6 1373.2 572.7 1382.7 RST' };
        // the main panel sheets are switched off for now: a flat projection does not fit the main panel's faces well enough
        const PANELS = [PANEL];
        // Main panel and glareshield labels are set straight into the model's own texture (texture space): each label was
        // measured on a flat projection of the panel (x, y below); the triangle under it maps it onto the texture, so every
        // label lands exactly on its own face. The old text under it is painted over in the colour around it. The shader
        // finds these texture tiles through a small lookup grid.
        const UV_LABELS = { N: MAIN_N, U: MAIN_U, R: MAIN_R, box: mainBox, minDens: 30,
            xy: (r, u) => [(r + 0.95) * 4096 / 1.9, (5.34 - u) * 2026 / 0.94],
            labels: '1352.3 747.1 1390.9 755.5 CHRONO|1327.9 800.8 1421.1 810.0 SIDE STICK PRIORITY|1462.2 779.0 1487.4 790.7 in Hg|1521.8 779.0 1541.1 790.7 hPa|1561.3 763.0 1583.1 771.4 ROSE|1599.0 762.2 1616.7 771.4 NAV|1569.6 777.3 1583.9 785.7 VOR|1630.9 776.5 1650.2 785.7 ARC|1564.6 798.3 1575.5 808.3 LS|1639.3 798.3 1663.7 808.3 PLAN|1665.3 798.3 1677.9 808.3 10|1604.1 827.7 1611.6 837.7 1|1710.7 827.7 1717.4 836.9 2|1676.2 770.6 1688.8 780.6 20|1707.3 758.8 1719.1 768.9 40|1736.7 770.6 1748.4 780.6 80|1747.6 798.3 1764.4 808.3 160|1737.5 825.1 1755.1 834.4 320|1563.8 848.6 1583.1 859.5 ADF|1633.4 848.6 1654.4 859.5 VOR|1672.0 850.3 1690.5 860.4 ADF|1740.0 850.3 1759.3 860.4 VOR|1600.7 876.3 1619.2 886.4 OFF|1706.5 876.3 1724.9 887.2 OFF|1784.5 800.8 1813.1 810.0 SPD|1784.5 810.0 1813.1 819.3 MACH|2009.0 763.9 2028.3 773.9 HDG|2009.0 774.8 2026.6 784.8 TRK|2071.9 763.9 2086.2 773.9 V/S|2070.3 774.8 2087.9 784.8 FPA|2117.3 762.2 2134.9 771.4 100|2157.6 762.2 2179.4 771.4 1000|2186.9 800.0 2220.5 807.5 METRIC|2193.7 807.5 2213.8 815.1 ALT|2251.6 764.7 2264.2 772.3 UP|2291.9 783.2 2316.2 793.2 PUSH|2297.7 794.1 2309.5 802.5 TO|2291.9 805.0 2317.9 815.1 LEVEL|2295.2 815.9 2312.0 826.0 OFF|2251.6 836.0 2265.8 846.1 DN|2337.6 797.4 2349.3 808.3 10|2347.6 769.7 2360.2 780.6 20|2377.0 758.0 2390.4 768.1 40|2407.2 769.7 2420.6 780.6 80|2418.1 795.8 2435.8 806.7 160|2408.1 822.6 2426.5 834.4 320|2381.2 827.7 2388.8 837.7 1|2487.8 827.7 2494.5 837.7 2|2341.8 848.6 2361.1 859.5 ADF|2410.6 847.8 2431.6 859.5 VOR|2447.5 847.8 2466.8 858.7 ADF|2516.3 847.8 2536.5 858.7 VOR|2376.2 877.2 2393.8 886.4 OFF|2482.8 877.2 2500.4 886.4 OFF|2445.0 762.2 2466.0 770.6 ROSE|2481.9 761.3 2500.4 770.6 NAV|2450.0 775.6 2468.5 784.8 VOR|2515.5 774.8 2534.8 785.7 ARC|2448.3 797.4 2459.3 807.5 LS|2523.1 796.6 2546.6 807.5 PLAN|2552.4 779.8 2576.8 790.7 in Hg|2612.0 779.8 2633.0 791.6 hPa|2704.3 747.9 2743.0 756.3 CHRONO|2679.2 801.6 2773.2 810.9 SIDE STICK PRIORITY|424.1 1114.5 439.0 1121.9 PFD|485.3 1112.0 520.9 1120.3 PFD/ND|492.8 1121.1 511.0 1129.4 XFR|565.6 1114.5 578.0 1121.9 ND|408.4 1167.4 424.1 1174.1 OFF|439.0 1168.3 453.1 1174.1 BRT|548.2 1167.4 563.9 1174.1 OFF|578.8 1167.4 593.7 1174.1 BRT|405.9 1183.2 455.5 1190.6 LOUD SPEAKER|407.6 1236.1 424.1 1243.6 OFF|439.8 1236.1 456.4 1243.6 MAX|470.4 1183.2 539.9 1192.3 CONSOLE/FLOOR|542.4 1183.2 607.8 1192.3 FOOT WARMER|520.1 1193.9 535.0 1200.5 BRT|526.7 1211.3 538.3 1217.9 DIM|519.2 1227.8 535.0 1235.3 OFF|592.9 1196.4 606.1 1203.8 ON|592.9 1225.4 608.6 1232.8 OFF|1721.2 1011.6 1780.8 1020.4 SELCAL CODE|1712.3 1077.6 1734.9 1085.7 LIMIT|1745.4 1077.6 1785.7 1085.7 SPD (IAS)|1708.3 1092.9 1725.2 1101.8 VLE|1708.3 1103.4 1726.0 1111.5 VLO|1734.9 1092.1 1784.9 1101.0 280KT / M.67|1735.7 1103.4 1751.8 1111.5 EXT|1735.7 1113.1 1751.8 1122.0 RET|1759.1 1103.4 1784.9 1111.5 250KT|1759.1 1113.1 1784.9 1122.0 220KT|1708.3 1136.5 1725.2 1144.5 VFE|1735.7 1132.4 1741.3 1140.5 1|1735.7 1141.3 1751.8 1150.2 1+F|1735.7 1151.0 1742.2 1159.8 2|1735.7 1160.6 1742.2 1169.5 3|1721.2 1170.3 1741.3 1179.2 FULL|1759.1 1132.4 1784.9 1140.5 230KT|1759.1 1141.3 1784.9 1150.2 215KT|1759.1 1151.0 1784.9 1159.8 200KT|1759.1 1160.6 1784.9 1169.5 185KT|1759.1 1170.3 1784.9 1179.2 177KT|1530.2 1334.8 1607.6 1345.3 TERR ON ND|1678.5 1362.2 1696.2 1371.9 ATT|1708.3 1362.2 1726.8 1371.9 RST|1782.4 1362.2 1807.4 1371.9 BARO|1704.3 1201.7 1728.5 1211.4 BUGS|1784.0 1201.7 1794.5 1211.4 LS|2406.9 1105.8 2465.8 1117.1 AUTO BRK|2362.6 1117.1 2373.9 1125.2 LO|2414.2 1117.1 2432.7 1125.2 MED|2514.1 1106.6 2566.5 1117.9 A/SKID &|2510.9 1118.7 2570.5 1130.0 N/W STRG|2556.8 1132.4 2568.9 1138.9 ON|2556.8 1161.4 2571.3 1168.7 OFF|2322.3 1231.5 2340.9 1240.4 RST|2390.0 1232.3 2400.5 1238.0 CHR|2452.1 1233.1 2473.0 1242.0 CHR|2391.6 1274.2 2401.3 1279.9 UTC|2469.0 1290.4 2482.7 1297.6 INT|2511.7 1227.5 2578.6 1238.0 TERR ON ND|2313.5 1306.6 2337.6 1316.3 DATE|2455.3 1323.5 2471.4 1330.8 RUN|2469.0 1332.4 2485.1 1340.4 STP|2387.6 1396.8 2408.6 1408.9 UP|2377.1 1598.3 2419.0 1608.7 DOWN|2483.5 1516.1 2505.2 1525.7 ACCU|2527.0 1516.1 2553.6 1525.7 PRESS|2501.2 1587.0 2531.8 1595.8 BRAKES|3521.8 1114.5 3535.1 1121.9 ND|3578.9 1112.0 3613.7 1120.3 PFD/ND|3588.0 1121.1 3606.2 1129.4 XFR|3660.0 1114.5 3674.9 1121.9 PFD|3506.1 1167.4 3521.8 1174.1 OFF|3536.7 1167.4 3551.6 1174.1 BRT|3645.1 1167.4 3660.8 1174.1 OFF|3675.7 1167.4 3690.6 1174.1 BRT|3491.2 1183.2 3556.6 1192.3 FOOT WARMER|3560.7 1183.2 3631.0 1192.3 CONSOLE/FLOOR|3643.5 1183.2 3693.1 1190.6 LOUD SPEAKER|3493.7 1196.4 3506.9 1203.8 ON|3493.7 1225.4 3509.4 1232.8 OFF|3568.2 1193.9 3583.1 1200.5 BRT|3562.4 1211.3 3575.6 1217.9 DIM|3568.2 1227.8 3583.1 1235.3 OFF|3642.6 1236.1 3658.3 1243.6 MAX|3674.9 1236.1 3691.4 1243.6 OFF|2401.2 1026.0 2460.0 1036.8 LDG GEAR|2513.2 1024.8 2563.6 1036.0 BRK FAN|2467.2 1117.2 2486.4 1125.2 MAX|2455.2 1280.4 2471.6 1288.4 GPS|2471.2 1300.8 2485.6 1308.8 SET|2473.2 1343.2 2487.6 1350.8 RST' };
        // glareshield pushbuttons: the dark button faces in GeoFS's texture (texture pixels) and their legend; the whole face
        // is repainted in its own dark colour and the legend is drawn new on top
        const BUTTON_LABELS = '558 46 574 58 FD|577 46 593 57 LS|601 105 617 117 CSTR|620 106 636 117 WPT|639 106 655 117 VOR.D|658 105 674 117 NDB|677 105 693 117 ARPT|' +
            '1081 46 1097 57 FD|1063 46 1078 57 LS|1038 105 1054 117 CSTR|1019 105 1035 117 WPT|1000 105 1016 117 VOR.D|982 106 997 117 NDB|962 105 979 117 ARPT|' +
            '771 47 787 58 LOC|809 70 825 84 AP1|830 70 846 84 AP2|820 48 835 63 A/THR|864 47 880 58 EXPED|916 47 932 58 APPR';
        // pedestal: seen from above (x forward, z right); legends found on GeoFS's texture and typed in by hand.
        // '~' starts a second line, ' @f' shrinks the box to f around its centre (keys with a white frame)
        const PED_LABELS = { box: p => p[0] > 14.15 && p[0] < 15.08 && Math.abs(p[2]) < 0.30 && p[1] > 0.95 && p[1] < 1.35,
            xy: v => [(v[2] + 0.30) * 2400, (15.12 - v[0]) * 2400],
            labels: '158 519 170 526 DIR|194 519 217 525 PROG|239 519 259 525 PERF|284 519 300 525 INIT|324 519 344 525 DATA|151 546 175 552 F-PLN|198 543 214 556 RAD~NAV|238 543 259 556 FUEL~PRED|279 543 303 556 SEC~F-PLN|321 543 347 556 ATC~COMM|365 542 389 556 MCDU~MENU|152 571 173 585 AIR~PORT|404 521 422 528 BRT|404 543 422 550 DIM|257 581 265 590 A|293 580 300 590 B|329 580 337 591 C|364 580 371 590 D|393 577 414 595 E @k0.5|257 613 263 622 F|293 613 301 623 G|328 613 337 622 H|367 612 369 622 I|400 612 406 622 J|257 645 264 654 K|293 645 298 655 L|327 644 337 655 M|358 640 377 659 N @k0.5|400 644 407 655 O|257 676 264 686 P|293 676 301 687 Q|329 677 335 686 R|358 673 377 691 S @k0.5|400 676 407 686 T|257 710 264 719 U|293 710 300 719 V|323 705 341 723 W @k0.5|365 710 371 719 X|400 710 406 718 Y|257 743 264 752 Z|293 743 296 752 /|325 743 341 753 SP|396 743 412 750 CLR|155 659 159 668 1|189 658 195 668 2|223 658 228 668 3|154 687 161 696 4|189 686 195 697 5|222 687 228 697 6|156 716 161 725 7|189 716 194 725 8|223 716 228 725 9|188 743 195 754 0|217 743 226 753 +/-|1040 519 1052 525 DIR|1077 519 1100 525 PROG|1121 519 1141 525 PERF|1166 519 1182 525 INIT|1206 519 1226 525 DATA|1286 521 1305 528 BRT|1033 546 1057 552 F-PLN|1080 542 1096 556 RAD~NAV|1121 543 1142 556 FUEL~PRED|1161 543 1185 556 SEC~F-PLN|1203 543 1230 556 ATC~COMM|1247 542 1271 556 MCDU~MENU|1286 543 1304 550 DIM|1034 570 1056 585 AIR~PORT|1139 579 1147 590 A|1175 579 1183 591 B|1211 579 1219 591 C|1246 579 1254 590 D|1276 575 1296 595 E @k0.5|1139 613 1145 623 F|1176 613 1184 623 G|1211 612 1219 622 H|1250 612 1251 621 I|1283 613 1288 622 J|1140 644 1146 655 K|1175 645 1181 655 L|1209 645 1219 654 M|1241 640 1260 659 N @k0.5|1282 644 1290 655 O|1139 676 1146 684 P|1175 676 1183 685 Q|1211 676 1217 685 R|1241 673 1260 691 S @k0.5|1283 676 1289 686 T|1139 709 1146 718 U|1175 709 1182 718 V|1205 705 1223 722 W @k0.5|1247 709 1253 718 X|1282 710 1288 717 Y|1139 742 1145 751 Z|1175 743 1178 750 /|1207 742 1223 753 SP|1278 743 1294 750 CLR|1038 659 1041 668 1|1071 658 1077 668 2|1105 658 1111 668 3|1037 687 1043 696 4|1071 686 1077 697 5|1105 686 1110 697 6|1037 716 1042 725 7|1071 716 1076 724 8|1105 716 1110 724 9|1071 743 1077 754 0|1099 743 1109 754 +/-|150 872 172 878 VHF1|189 872 210 879 VHF2|229 873 252 879 VHF3|154 909 168 914 AM|232 910 248 915 HF1|273 910 289 916 HF2|193 959 211 965 NAV|234 958 251 965 VOR|278 958 289 964 LS|315 958 331 965 ADF|355 958 371 965 BFO|397 967 409 974 OFF|152 1031 170 1036 VHF1|190 1031 210 1036 VHF2|231 1029 249 1034 VHF3|273 1029 287 1034 HF1|313 1030 326 1036 HF2|353 1030 364 1035 INT|392 1030 407 1036 CAB|1029 873 1051 880 VHF1|1071 873 1092 880 VHF2|1111 873 1134 880 VHF3|1036 911 1050 917 AM|1116 911 1131 917 HF1|1155 910 1173 916 HF2|1077 962 1093 968 NAV|1117 959 1134 967 VOR|1162 959 1171 965 LS|1199 958 1215 965 ADF|1238 958 1256 965 BFO|1280 967 1293 974 OFF|1034 1031 1053 1036 VHF1|1074 1031 1093 1036 VHF2|1114 1029 1133 1034 VHF3|1157 1029 1169 1034 HF1|1195 1030 1209 1036 HF2|1236 1030 1248 1035 INT|1276 1030 1290 1036 CAB|174 1079 185 1085 INT|173 1115 188 1121 RAD|234 1103 253 1108 VOICE|152 1124 170 1130 VOR1|190 1123 210 1129 VOR2|231 1123 248 1129 MKR|275 1123 285 1130 ILS|311 1124 327 1129 MLS|352 1123 369 1129 ADF1|390 1123 410 1129 ADF2|152 1191 216 1202 FLOOD LT|251 1193 309 1202 INTEG LT|165 1206 201 1212 MAIN PNL|248 1206 309 1212 MAIN PNL & PED|158 1270 172 1276 OFF|255 1271 269 1276 OFF|1055 1116 1071 1120 RAD|1034 1123 1052 1130 VOR1|1074 1123 1093 1130 VOR2|1114 1123 1131 1129 MKR|1157 1123 1169 1129 ILS|1195 1123 1210 1129 MLS|1234 1123 1252 1129 ADF1|1274 1123 1292 1129 ADF2|1034 1191 1098 1202 FLOOD LT|1048 1206 1084 1212 MAIN PNL|1147 1190 1180 1202 AIDS|1151 1205 1172 1212 PRINT|1241 1190 1277 1202 DFDR|1246 1205 1269 1212 EVENT|1040 1271 1055 1276 OFF|256 1319 280 1327 AUTO|291 1319 308 1328 OFF|333 1319 359 1326 AUTO|136 1387 156 1395 MIN|204 1401 225 1410 OFF|362 1417 393 1427 AUTO|317 1418 338 1427 OFF|415 1350 427 1358 UP|414 1371 428 1379 DN|194 1417 199 1427 1|228 1416 236 1428 2|611 890 625 897 TO|611 900 626 908 GA|606 928 624 938 FLX|602 941 624 950 MCT|819 890 834 897 TO|819 900 834 907 GA|819 928 837 938 FLX|818 941 841 950 MCT|705 1281 737 1292 ENG|628 1288 681 1300 MASTER 1|752 1289 817 1301 MASTER 2|616 1307 631 1317 ON|613 1346 633 1357 OFF|807 1304 823 1315 ON|807 1344 828 1357 OFF|702 1336 726 1347 MODE|649 1363 694 1374 CRANK|769 1363 806 1374 START|467 1516 490 1526 RET|565 1515 586 1525 RET|468 1590 486 1600 1/2|565 1590 583 1600 1/2|463 1664 491 1675 FULL|565 1664 582 1675 FULL|728 1596 796 1608 RUD TRIM|720 1617 747 1625 NOSE|778 1616 807 1625 NOSE|731 1629 737 1638 L|790 1628 796 1638 R|656 1679 695 1689 RESET|473 1744 507 1754 VIDEO|645 1847 719 1857 PULL & TURN|884 1507 889 1514 0|885 1544 889 1550 1|884 1580 889 1586 2|884 1615 889 1622 3|943 1653 960 1661 FULL|912 2087 937 2095 SLEW|586.1 468.7 611.9 475.7 ENG|637.9 468.1 663.1 474.8 BLEED|689.9 468.1 715.1 474.8 PRESS|741.9 468.7 767.1 475.7 ELEC|794.1 468.1 819.9 474.8 HYD|845.9 468.1 871.1 474.8 FUEL|586.1 501.1 611.9 507.8 APU|638.8 501.5 663.2 508.0 COND|689.9 501.7 715.1 508.7 DOOR|741.9 501.1 767.1 507.8 WHEEL|793.9 501.7 819.1 508.7 F/CTL|845.9 502.1 871.1 508.8 ALL|586.9 545.3 612.1 551.3 CLR|690.8 545.9 715.2 552.2 STS|742.1 545.5 767.9 552.0 RCL|846.8 545.9 871.2 552.2 CLR|639.7 417.3 663.3 430.8 T.O~CONFIG|530 256 586 265 ATT HDG|637 257 697 265 AIR DATA|750 257 803 266 EIS DMC|538 267 576 276 NORM|648 267 686 276 NORM|758 268 796 276 NORM|503 279 536 288 CAPT|590 279 610 288 F/O|613 279 646 288 CAPT|699 280 719 289 F/O|723 280 756 289 CAPT|809 280 829 289 F/O|833 280 866 289 CAPT|919 279 940 288 F/O|332 783 400 795 STBY/CRS|1211 784 1279 796 STBY/CRS|182 783 214 795 ACTIVE|1061 784 1093 796 ACTIVE|507 400 537 410 ECAM|492 412 552 418 UPPER DISPLAY|496 475 511 481 OFF|495 558 510 563 OFF|357 740 380 758 OVFY~Δ @k0.75|1239 740 1261 758 OVFY~Δ @k0.75|685 237 778 250 SWITCHING|858 256 926 266 ECAM/ND|930 256 954 266 XFR|888 267 926 276 NORM|503 290 509 300 3|606 290 619 300 3 3|715 290 729 300 3 3|825 291 839 301 3 3|934 290 940 300 3|199 1303 279 1315 MULTISCAN|300 1303 329 1315 CCS|194 1435 225 1448 SYS|327 1433 362 1448 PWS|184 1319 230 1329 CAL MAN|263 1367 290 1375 TURB|228 1375 249 1385 WX+T|296 1375 316 1385 MAP|235 1406 250 1414 WX|205 1387 227 1395 MAX' };
        // ECAM control panel keys (pedestal top view): drawn entirely from the pedestal sheet
        const PED_REG = [570, 398, 890, 566];
        // pedestal displays drawn as amber 7-segment digits (pedestal top-view coordinates): box, cells, decimal point after
        // cell (-1 none), uniform and first index in it
        const DSP = [
            { k: 'rmp1a', box: [147, 807, 250, 842], n: 6, dp: 2, u: 'u_dA', i: 0 },
            { k: 'rmp1s', box: [300, 807, 405, 842], n: 6, dp: 2, u: 'u_dA', i: 6 },
            { k: 'atc',   box: [1195, 1318, 1280, 1370], n: 4, dp: -1, u: 'u_dA', i: 12 },
            { k: 'rmp2a', box: [1026, 807, 1128, 842], n: 6, dp: 2, u: 'u_dB', i: 0 },
            { k: 'rmp2s', box: [1186, 807, 1290, 841], n: 6, dp: 2, u: 'u_dB', i: 6 },
            { k: 'rud',   box: [642, 1621, 706, 1645], n: 3, dp: 1, u: 'u_dB', i: 12 },
        ];
        // main panel / glareshield displays (main panel plane coordinates, as UV_LABELS.xy): baro windows and the FCU
        const DSP_MAIN = [
            { k: 'baro1', box: [1469, 736, 1538, 769], n: 4, dp: -1, u: 'u_dC', i: 0 },
            { k: 'baro2', box: [2553, 739, 2622, 772], n: 4, dp: -1, u: 'u_dC', i: 4 },
            { k: 'spd',   box: [1812, 713, 1880, 748], n: 3, dp: -1, u: 'u_dC', i: 8 },
            { k: 'hdg',   box: [1902, 713, 1972, 748], n: 3, dp: -1, u: 'u_dC', i: 11 },
            { k: 'alt',   box: [2082, 713, 2192, 748], n: 5, dp: -1, u: 'u_dD', i: 0 },
            { k: 'vs',    box: [2200, 713, 2283, 748], n: 5, dp: -1, u: 'u_dD', i: 5 },
        ];
        // F/O EFIS pushbuttons: their faces share one blank texture spot, so the legends go by position
        const FO_EFIS = [['CSTR', 2340, 725, 2373, 748], ['WPT', 2381, 725, 2414, 748], ['VOR.D', 2421, 725, 2454, 748], ['NDB', 2460, 725, 2493, 748], ['ARPT', 2499, 725, 2533, 748]];
        const OVL = { C: 32, S: 6, PAD: 2 };
        // one even paint colour per panel piece: light-grey/blue paint, painted-in shadows and white ink that touch each other form one piece
        // (dark frames and gaps split them); every piece gets the median colour of its paint pixels
        // the pedestal rendered darker and bluer than the main panel (54/68/84 against 89/93/97 on screen): its paint is lifted by this
        const PED_LIFT = [1.65, 1.37, 1.155];
        // pedestal spots that kept GeoFS's grey (marked by hand on a top view of the pedestal, top-view coordinates)
        const PED_FIX = [[109, 240, 442, 330], [479, 376, 545, 445], [549, 447, 890, 583], [617, 376, 683, 447], [754, 377, 986, 447], [960, 514, 991, 583],
            [993, 238, 1335, 331], [831, 914, 858, 1105], [594, 914, 625, 1103], [588, 799, 593, 1103], [852, 798, 858, 836]];
        // the 16-tap neighbourhood the cockpit shader used to sample for every pixel (average, average of the panel-coloured
        // taps, brightest tap), worked out once per texel: u_flat = [flat paint | average + brightest | panel colour + count].
        // It runs in a Web Worker, so GeoFS keeps running meanwhile; until it is done the cockpit waits for its paint.
        function bakeCore(W, H, src, flat) {
            const out = new Uint8Array(W * H * 3 * 4);
            out.set(flat, 0);
            const T = 16, ox = new Int32Array(T), oy = new Int32Array(T), w = new Float32Array(T * 4);
            for (let i = 0; i < T; i++) {
                const an = i * 0.392699, r = i % 2 === 0 ? 2.5 : 4.5, dx = Math.cos(an) * r, dy = Math.sin(an) * r;
                const ix = Math.floor(dx), iy = Math.floor(dy), fx = dx - ix, fy = dy - iy;
                ox[i] = ix; oy[i] = iy; w[i * 4] = (1 - fx) * (1 - fy); w[i * 4 + 1] = fx * (1 - fy); w[i * 4 + 2] = (1 - fx) * fy; w[i * 4 + 3] = fx * fy;
            }
            const B = W * H * 4, P = 2 * W * H * 4, row = W * 4;
            for (let y = 0; y < H; y++) {
                const inY = y >= 5 && y < H - 6;
                for (let x = 0; x < W; x++) {
                    let br = 0, bg = 0, bb = 0, pr = 0, pg = 0, pb = 0, pn = 0, mx = 0;
                    const inner = inY && x >= 5 && x < W - 6;
                    for (let i = 0; i < T; i++) {
                        let a, b2, c, d;
                        if (inner) { a = ((y + oy[i]) * W + x + ox[i]) * 4; b2 = a + 4; c = a + row; d = c + 4; }
                        else {
                            const x0 = Math.min(W - 1, Math.max(0, x + ox[i])), x1 = Math.min(W - 1, x0 + 1), y0 = Math.min(H - 1, Math.max(0, y + oy[i])), y1 = Math.min(H - 1, y0 + 1);
                            a = (y0 * W + x0) * 4; b2 = (y0 * W + x1) * 4; c = (y1 * W + x0) * 4; d = (y1 * W + x1) * 4;
                        }
                        const w0 = w[i * 4], w1 = w[i * 4 + 1], w2 = w[i * 4 + 2], w3 = w[i * 4 + 3];
                        const r = src[a] * w0 + src[b2] * w1 + src[c] * w2 + src[d] * w3;
                        const g = src[a + 1] * w0 + src[b2 + 1] * w1 + src[c + 1] * w2 + src[d + 1] * w3;
                        const bl = src[a + 2] * w0 + src[b2 + 2] * w1 + src[c + 2] * w2 + src[d + 2] * w3;
                        br += r; bg += g; bb += bl;
                        const l = 0.299 * r + 0.587 * g + 0.114 * bl;
                        if (l > mx) mx = l;
                        if (l > 71.4 && l < 112.2) { pr += r; pg += g; pb += bl; pn++; }
                    }
                    const j = (y * W + x) * 4;
                    out[B + j] = br / 16; out[B + j + 1] = bg / 16; out[B + j + 2] = bb / 16; out[B + j + 3] = mx;
                    if (pn) { out[P + j] = pr / pn; out[P + j + 1] = pg / pn; out[P + j + 2] = pb / pn; }
                    out[P + j + 3] = Math.round(pn / 16 * 255);
                }
            }
            return out;
        }
        function bakeNeighbourhood(F) { return bakeCore(F.W, F.H, F.rgba, F.flat); }
        function startBake(F) {
            if (F.baking) return;
            F.baking = true;
            const t0 = performance.now();
            const done = out => { F.flatX = out; F.baking = false; console.log('[A320 Systems] cockpit paint prepared in ' + Math.round(performance.now() - t0) + ' ms'); };
            try {
                const code = 'const bakeCore = ' + bakeCore.toString() + ';\nonmessage = e => { const d = e.data; const o = bakeCore(d.W, d.H, d.src, d.flat); postMessage(o, [o.buffer]); };';
                const url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
                const wk = new Worker(url);
                wk.onmessage = e => { done(e.data); wk.terminate(); URL.revokeObjectURL(url); };
                wk.onerror = () => { wk.terminate(); URL.revokeObjectURL(url); setTimeout(() => done(bakeNeighbourhood(F)), 0); };
                wk.postMessage({ W: F.W, H: F.H, src: F.rgba.slice(), flat: F.flat.slice() });
            } catch (e) { setTimeout(() => done(bakeNeighbourhood(F)), 0); }   // no workers here: do it once on the page
        }
        function flatPanels(AD, faceCells, face, C, G, pedCells) {
            let cx0 = G, cy0 = G, cx1 = -1, cy1 = -1;
            for (const key of faceCells.keys()) { const cx = key % G, cy = Math.floor(key / G); cx0 = Math.min(cx0, cx); cy0 = Math.min(cy0, cy); cx1 = Math.max(cx1, cx); cy1 = Math.max(cy1, cy); }
            if (cx1 < 0) return new Uint8Array(face.W * face.H * 4);
            const BW = (cx1 - cx0 + 1) * C, BH = (cy1 - cy0 + 1) * C, ox = cx0 * C, oy = cy0 * C, NB = BW * BH;
            const cls = new Uint8Array(NB);
            for (const key of faceCells.keys()) { const bx = (key % G) * C - ox, by = Math.floor(key / G) * C - oy;
                for (let y = 0; y < C; y++) for (let x = 0; x < C; x++) { const j = ((by + y + oy) * 4096 + bx + x + ox) * 4, r = AD[j], g = AD[j + 1], b = AD[j + 2];
                    const l = (0.299 * r + 0.587 * g + 0.114 * b) / 255, sat = (Math.max(r, g, b) - Math.min(r, g, b)) / 255;
                    // 1 paint, 2 white ink, 3 painted-in shadow (joins the piece, left out of its colour)
                    if (sat < 0.2 && l >= 0.17) cls[(by + y) * BW + bx + x] = l > 0.56 ? 2 : (l >= 0.30 ? 1 : 3); } }
            const lab = new Int32Array(NB), stack = new Int32Array(NB), comps = [null];
            const hr = new Uint32Array(256), hg = new Uint32Array(256), hb = new Uint32Array(256), ar = new Uint32Array(256), ag2 = new Uint32Array(256), ab = new Uint32Array(256);
            for (let i = 0; i < NB; i++) {
                if (!cls[i] || lab[i]) continue;
                const id = comps.length; let sp = 0, cnt = 0, cntA = 0, nPed = 0, nAll = 0; stack[sp++] = i; lab[i] = id; hr.fill(0); hg.fill(0); hb.fill(0); ar.fill(0); ag2.fill(0); ab.fill(0);
                while (sp) { const p = stack[--sp], x = p % BW, y = Math.floor(p / BW);
                    nAll++; if (pedCells && pedCells.has(Math.floor((y + oy) / C) * G + Math.floor((x + ox) / C))) nPed++;
                    if (cls[p] !== 2) { const j = ((y + oy) * 4096 + x + ox) * 4; ar[AD[j]]++; ag2[AD[j + 1]]++; ab[AD[j + 2]]++; cntA++; }
                    if (cls[p] === 1) { const j = ((y + oy) * 4096 + x + ox) * 4; hr[AD[j]]++; hg[AD[j + 1]]++; hb[AD[j + 2]]++; cnt++; }
                    if (x > 0 && cls[p - 1] && !lab[p - 1]) { lab[p - 1] = id; stack[sp++] = p - 1; }
                    if (x < BW - 1 && cls[p + 1] && !lab[p + 1]) { lab[p + 1] = id; stack[sp++] = p + 1; }
                    if (p >= BW && cls[p - BW] && !lab[p - BW]) { lab[p - BW] = id; stack[sp++] = p - BW; }
                    if (p + BW < NB && cls[p + BW] && !lab[p + BW]) { lab[p + BW] = id; stack[sp++] = p + BW; } }
                const med = (h, n) => { let s = 0; for (let v = 0; v < 256; v++) { s += h[v]; if (s * 2 >= n) return v; } return 0; };
                // pedestal: its own paint (shadows included), lifted to the main panel's grey-blue (measured on screen)
                if (nPed * 2 > nAll) comps.push(cntA >= 300 ? [med(ar, cntA), med(ag2, cntA), med(ab, cntA)].map((c, j) => Math.min(255, Math.round(c * PED_LIFT[j]))) : null);
                // main panel: a touch darker and less blue than GeoFS's paint, to match the pedestal
                else comps.push(cnt >= 300 ? [Math.round(med(hr, cnt) * 0.85), Math.round(med(hg, cnt) * 0.84), Math.round(med(hb, cnt) * 0.81)] : null);
            }
            const { W, H, per, T, P } = face, out = new Uint8Array(W * H * 4);
            for (const [key, k] of faceCells) { const tx = (k % per) * T, ty = Math.floor(k / per) * T, bx = (key % G) * C - ox, by = Math.floor(key / G) * C - oy;
                for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) { const ax = bx + i - P, ay = by + j - P; if (ax < 0 || ay < 0 || ax >= BW || ay >= BH) continue;
                    const c = comps[lab[ay * BW + ax]]; if (!c) continue; const d = ((ty + j) * W + tx + i) * 4; out[d] = c[0]; out[d + 1] = c[1]; out[d + 2] = c[2]; out[d + 3] = 255; } }
            // spread the colour 3 px outward (alpha stays 0) so filtering keeps the right colour at the edges
            for (let pass = 0; pass < 3; pass++) { const src = out.slice();
                for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const d = (y * W + x) * 4; if (src[d] || src[d + 1] || src[d + 2]) continue;
                    for (const o of [-4, 4, -W * 4, W * 4]) { const e = d + o; if (src[e] || src[e + 1] || src[e + 2]) { out[d] = src[e]; out[d + 1] = src[e + 1]; out[d + 2] = src[e + 2]; break; } } } }
            return out;
        }
        function buildLabelOverlay(md) {
            const { C, S, PAD } = OVL, TS = C * S + PAD * 2 * S, G = 4096 / C, L = UV_LABELS;
            const { P, uv, idx } = md, T = [];
            for (let f = 0; f < idx.length; f += 3) {
                const ids = [idx[f], idx[f + 1], idx[f + 2]], V = ids.map(i => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]);
                if (!V.every(L.box)) continue;
                const e1 = [V[1][0] - V[0][0], V[1][1] - V[0][1], V[1][2] - V[0][2]], e2 = [V[2][0] - V[0][0], V[2][1] - V[0][1], V[2][2] - V[0][2]];
                const n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]], Ln = Math.hypot(n[0], n[1], n[2]);
                if (Ln < 1e-12 || Math.abs(dot3(n, L.N)) / Ln < 0.85) continue;
                const us = ids.map(i => uv[i * 2] * 4096), vs = ids.map(i => uv[i * 2 + 1] * 4096);
                const uvA = Math.abs((us[1] - us[0]) * (vs[2] - vs[0]) - (us[2] - us[0]) * (vs[1] - vs[0])) / 2;
                if (uvA / (Ln / 2) / 1e4 < L.minDens) continue;
                const xy = V.map(v => L.xy(dot3(v, L.R), dot3(v, L.U)));
                T.push({ X: xy.map(q => q[0]), Y: xy.map(q => q[1]), d: V.map(v => dot3(v, L.N)), us, vs });
            }
            const inTri = (t, x, y) => { const X = t.X, Y = t.Y, den = (Y[1] - Y[2]) * (X[0] - X[2]) + (X[2] - X[1]) * (Y[0] - Y[2]); if (Math.abs(den) < 1e-9) return null;
                const a = ((Y[1] - Y[2]) * (x - X[2]) + (X[2] - X[1]) * (y - Y[2])) / den, b = ((Y[2] - Y[0]) * (x - X[2]) + (X[0] - X[2]) * (y - Y[2])) / den, c = 1 - a - b;
                return a >= -1e-3 && b >= -1e-3 && c >= -1e-3 ? [a, b, c] : null; };
            const aff = t => { const X = t.X, Y = t.Y, den = X[0] * (Y[1] - Y[2]) + X[1] * (Y[2] - Y[0]) + X[2] * (Y[0] - Y[1]);
                const sol = Q => [(Q[0] * (Y[1] - Y[2]) + Q[1] * (Y[2] - Y[0]) + Q[2] * (Y[0] - Y[1])) / den, (Q[0] * (X[2] - X[1]) + Q[1] * (X[0] - X[2]) + Q[2] * (X[1] - X[0])) / den,
                    (Q[0] * (X[1] * Y[2] - X[2] * Y[1]) + Q[1] * (X[2] * Y[0] - X[0] * Y[2]) + Q[2] * (X[0] * Y[1] - X[1] * Y[0])) / den];
                const [a, c, e] = sol(t.us), [b, d, f] = sol(t.vs); return { a, b, c, d, e, f }; };
            const ap = (m, x, y) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f];
            const ac = document.createElement('canvas'); ac.width = ac.height = 4096;
            const ag = ac.getContext('2d', { willReadFrequently: true }); ag.drawImage(md.atlas, 0, 0);
            const AD = ag.getImageData(0, 0, 4096, 4096).data;
            // ---- pedestal, seen from above (x forward, z right): every upward face of the cockpit and the knobs mesh
            const PALL = []; let pedCol = null;
            for (const mm of [md, md.knobs]) {
                if (!mm) continue; const isK = mm !== md, Pp = mm.P, uvp = mm.uv, ixp = mm.idx;
                for (let f = 0; f < ixp.length; f += 3) {
                    const ids = [ixp[f], ixp[f + 1], ixp[f + 2]], V = ids.map(i => [Pp[i * 3], Pp[i * 3 + 1], Pp[i * 3 + 2]]);
                    if (!V.every(PED_LABELS.box)) continue;
                    const e1 = [V[1][0] - V[0][0], V[1][1] - V[0][1], V[1][2] - V[0][2]], e2 = [V[2][0] - V[0][0], V[2][1] - V[0][1], V[2][2] - V[0][2]];
                    const n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]], Ln = Math.hypot(n[0], n[1], n[2]);
                    if (Ln < 1e-12 || n[1] / Ln < 0.9) continue;
                    const us = ids.map(i => uvp[i * 2] * 4096), vs = ids.map(i => uvp[i * 2 + 1] * 4096);
                    const uvA = Math.abs((us[1] - us[0]) * (vs[2] - vs[0]) - (us[2] - us[0]) * (vs[1] - vs[0])) / 2;
                    const xy = V.map(PED_LABELS.xy);
                    PALL.push({ V, n: n.map(x => x / Ln), X: xy.map(q => q[0]), Y: xy.map(q => q[1]), d: V.map(v => v[1] + (isK ? 0.001 : 0)), us, vs, isK, dens: uvA / (Ln / 2) / 1e4 });
                }
            }
            // GeoFS's model has key tops and some panel quads whose two triangles take their texture from different places,
            // which shows as triangles on the keys. The poorer triangle of such a pair takes over its partner's mapping.
            (() => {
                const dl = PALL.map(t => t.dens).filter(x => x > 1).sort((a, b) => a - b), med = dl[dl.length >> 1] || 100;
                const varOf = t => { let s1 = 0, s2 = 0; for (let i = 0; i < 40; i++) { let a = (i * 0.618) % 1, b = (i * 0.414 + 0.3) % 1; if (a + b > 1) { a = 1 - a; b = 1 - b; } const c = 1 - a - b;
                    const u = t.us[0] * a + t.us[1] * b + t.us[2] * c, v = t.vs[0] * a + t.vs[1] * b + t.vs[2] * c, j = (Math.min(4095, Math.max(0, v | 0)) * 4096 + Math.min(4095, Math.max(0, u | 0))) * 4;
                    const l = 0.299 * AD[j] + 0.587 * AD[j + 1] + 0.114 * AD[j + 2]; s1 += l; s2 += l * l; } return s2 / 40 - (s1 / 40) ** 2; };
                const meanOf = (us, vs) => { let s1 = 0; for (let i = 0; i < 40; i++) { let a = (i * 0.618) % 1, b = (i * 0.414 + 0.3) % 1; if (a + b > 1) { a = 1 - a; b = 1 - b; } const c = 1 - a - b;
                    const u = us[0] * a + us[1] * b + us[2] * c, v = vs[0] * a + vs[1] * b + vs[2] * c, j = (Math.min(4095, Math.max(0, v | 0)) * 4096 + Math.min(4095, Math.max(0, u | 0))) * 4;
                    s1 += 0.299 * AD[j] + 0.587 * AD[j + 1] + 0.114 * AD[j + 2]; } return s1 / 40; };
                const rgbOf = (us, vs) => { const R = [[], [], []]; for (let i = 0; i < 40; i++) { let a = (i * 0.618) % 1, b = (i * 0.414 + 0.3) % 1; if (a + b > 1) { a = 1 - a; b = 1 - b; } const c = 1 - a - b;
                    const u = us[0] * a + us[1] * b + us[2] * c, v = vs[0] * a + vs[1] * b + vs[2] * c, j = (Math.min(4095, Math.max(0, v | 0)) * 4096 + Math.min(4095, Math.max(0, u | 0))) * 4;
                    for (let k = 0; k < 3; k++) R[k].push(AD[j + k]); } return R.map(a => a.sort((x, y) => x - y)[20]); };
                const key = v => Math.round(v[0] * 20000) + ',' + Math.round(v[1] * 20000) + ',' + Math.round(v[2] * 20000), edges = new Map();
                PALL.forEach((t, ti) => { for (let e = 0; e < 3; e++) { const a = key(t.V[e]), b = key(t.V[(e + 1) % 3]), k = a < b ? a + '|' + b : b + '|' + a; (edges.get(k) || edges.set(k, []).get(k)).push([ti, e]); } });
                const off = t => Math.abs(Math.log(Math.max(1e-3, t.dens) / med));
                const uvOf = (T, v) => { const kk = key(v); for (let j = 0; j < 3; j++) if (key(T.V[j]) === kk) return [T.us[j], T.vs[j]]; return null; };
                for (const list of edges.values()) {
                    if (list.length !== 2) continue;
                    const [[ia, ea], [ib]] = list, A = PALL[ia], B = PALL[ib];
                    if (A.isK !== B.isK || A.n[0] * B.n[0] + A.n[1] * B.n[1] + A.n[2] * B.n[2] < 0.995) continue;
                    let seam = false; for (const v of [A.V[ea], A.V[(ea + 1) % 3]]) { const p = uvOf(A, v), q = uvOf(B, v); if (p && q && Math.hypot(p[0] - q[0], p[1] - q[1]) > 1.5) seam = true; }
                    if (!seam) continue;
                    let bt, gt;
                    if (A.isK) {                    // a key top: the half with the legend (more detail) is the right one
                        if (A.vr === undefined) A.vr = varOf(A); if (B.vr === undefined) B.vr = varOf(B);
                        [bt, gt] = A.vr < B.vr ? [A, B] : [B, A]; if (gt.vr < 8) continue;
                    } else {                        // panel quads: only a clear texel-density mismatch
                        [bt, gt] = off(A) > off(B) ? [A, B] : [B, A];
                        if (Math.abs(Math.log(Math.max(bt.dens, 1e-3) / Math.max(gt.dens, 1e-3))) < 1.1) continue;
                    }
                    if (bt.bad || gt.bad) continue;
                    const m = aff(gt), q = bt.X.map((x, k) => ap(m, x, bt.Y[k])), nu = q.map(c => c[0]), nv = q.map(c => c[1]);
                    // the partner's mapping, carried over a large triangle, can run off its paint into another part of the atlas:
                    // only take it over when it lands in the atlas and on paint of the same brightness as the partner's own
                    const offAtlas = nu.some(u => u < 0 || u > 4095) || nv.some(v => v < 0 || v > 4095);
                    if (offAtlas || (!bt.isK && Math.abs(meanOf(nu, nv) - meanOf(gt.us, gt.vs)) > 18)) {
                        if (bt.isK) continue;
                        bt.bad = true; bt.partner = gt; bt.fill = rgbOf(gt.us, gt.vs);   // plain panel paint in the partner's colour
                        bt.us0 = bt.us; bt.vs0 = bt.vs; continue;
                    }
                    bt.bad = true; bt.partner = gt;
                    bt.us0 = bt.us; bt.vs0 = bt.vs; bt.us = nu; bt.vs = nv;   // its texture, as its partner maps it
                }
                // large cockpit-mesh faces that GeoFS maps onto a dark part of the atlas show as black triangles and squares
                // (FLOOD LT / ATC, ENG, ECAM panels): painted in the pedestal's own panel colour instead
                const areaOf = t => Math.abs((t.X[1] - t.X[0]) * (t.Y[2] - t.Y[0]) - (t.X[2] - t.X[0]) * (t.Y[1] - t.Y[0])) / 2;
                const lumOf = c => 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2];
                const pal = [[], [], []];
                PALL.forEach(t => { if (t.isK || areaOf(t) < 800) return; const c = t.fill || rgbOf(t.us, t.vs); t.rgb = c; const l = lumOf(c);
                    if (l > 45 && l < 150 && Math.max(...c) - Math.min(...c) < 40) for (let k = 0; k < 3; k++) pal[k].push(c[k]); });
                if (pal[0].length) {
                    const pcol = pal.map(a => a.sort((x, y) => x - y)[a.length >> 1]), pl = lumOf(pcol); pedCol = pcol;
                    const inThr = t => { const cx = (t.X[0] + t.X[1] + t.X[2]) / 3, cy = (t.Y[0] + t.Y[1] + t.Y[2]) / 3; return cx > 470 && cx < 890 && cy > 790 && cy < 1265; };
                    const inEcam = t => { const cx = (t.X[0] + t.X[1] + t.X[2]) / 3, cy = (t.Y[0] + t.Y[1] + t.Y[2]) / 3; return cx > PED_REG[0] && cx < PED_REG[2] && cy > PED_REG[1] && cy < PED_REG[3]; };
                    // a quad whose two halves take different texture spots, one near-black and one panel-grey, split along the
                    // diagonal (the shared edge is the longest of both): the black half is painted (ENG MASTER panel and the like)
                    const L2 = (t, e) => { const a = t.V[e], b = t.V[(e + 1) % 3]; return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2; };
                    const longest = (t, e) => L2(t, e) >= L2(t, (e + 1) % 3) - 1e-12 && L2(t, e) >= L2(t, (e + 2) % 3) - 1e-12;
                    for (const list of edges.values()) {
                        if (list.length !== 2) continue;
                        const [[ia, ea], [ib, eb]] = list, A = PALL[ia], B = PALL[ib];
                        if (A.isK || B.isK || A.fill || B.fill || A.n[0] * B.n[0] + A.n[1] * B.n[1] + A.n[2] * B.n[2] < 0.995) continue;
                        if (!longest(A, ea) || !longest(B, eb)) continue;
                        let seam = false; for (const v of [A.V[ea], A.V[(ea + 1) % 3]]) { const p = uvOf(A, v), q = uvOf(B, v); if (p && q && Math.hypot(p[0] - q[0], p[1] - q[1]) > 1.5) seam = true; }
                        if (!seam) continue;
                        const la = lumOf(A.rgb || A.rgbq || (A.rgbq = rgbOf(A.us, A.vs))), lb = lumOf(B.rgb || B.rgbq || (B.rgbq = rgbOf(B.us, B.vs)));
                        const [dk, lt, ld, ll] = la < lb ? [A, B, la, lb] : [B, A, lb, la];
                        if (ld > 15 || ll < 35 || inThr(dk) || areaOf(dk) < 300) continue;
                        if (!dk.us0) { dk.us0 = dk.us; dk.vs0 = dk.vs; }
                        dk.bad = true; dk.fill = pcol;
                    }
                    PALL.forEach(t => {
                        if (t.isK || !t.rgb || inThr(t) || Math.max(...t.Y) > 1480) return;
                        // only the near-black bare base plates (displays, keys and knobs are smaller or other meshes)
                        if (lumOf(t.rgb) > Math.min(15, pl * 0.6)) return;
                        if (areaOf(t) < 15000 && !inEcam(t)) return;
                        if (!t.us0) { t.us0 = t.us; t.vs0 = t.vs; }
                        t.bad = true; t.fill = pcol;
                    });
                }
            })();
            const PT = PALL.filter(t => t.bad || t.dens >= 30);
            const pedCells = new Set();
            // every texture cell that holds a main panel face: packed with a 3 px border, the shader smooths these
            const P1 = 3, T1 = C + 2 * P1, faceCells = new Map();
            for (const t of T) { const x0 = Math.floor(Math.min(...t.us) / C), x1 = Math.floor(Math.max(...t.us) / C), y0 = Math.floor(Math.min(...t.vs) / C), y1 = Math.floor(Math.max(...t.vs) / C);
                for (let gy = Math.max(0, y0); gy <= Math.min(G - 1, y1); gy++) for (let gx = Math.max(0, x0); gx <= Math.min(G - 1, x1); gx++) { const key = gy * G + gx; if (!faceCells.has(key)) faceCells.set(key, faceCells.size); } }
            const nMainFace = faceCells.size;
            // pedestal panel faces get the same smoothing and even paint
            for (const t of PT) { if (t.isK || t.bad) continue;
                const x0 = Math.floor(Math.min(...t.us) / C), x1 = Math.floor(Math.max(...t.us) / C), y0 = Math.floor(Math.min(...t.vs) / C), y1 = Math.floor(Math.max(...t.vs) / C);
                if ((x1 - x0 + 1) * (y1 - y0 + 1) > 400) continue;
                for (let gy = Math.max(0, y0); gy <= Math.min(G - 1, y1); gy++) for (let gx = Math.max(0, x0); gx <= Math.min(G - 1, x1); gx++) { const key = gy * G + gx; if (!faceCells.has(key)) { faceCells.set(key, faceCells.size); pedCells.add(key); } } }
            const per1 = Math.floor(2048 / T1), W1 = per1 * T1, H1 = Math.ceil(faceCells.size / per1) * T1;
            const fc = document.createElement('canvas'); fc.width = W1; fc.height = Math.max(1, H1);
            const fg = fc.getContext('2d', { willReadFrequently: true });
            for (const [key, i] of faceCells) fg.drawImage(ac, (key % G) * C - P1, Math.floor(key / G) * C - P1, T1, T1, (i % per1) * T1, Math.floor(i / per1) * T1, T1, T1);
            const face = { rgba: new Uint8Array(fg.getImageData(0, 0, W1, Math.max(1, H1)).data.buffer.slice(0)), W: W1, H: Math.max(1, H1), per: per1, T: T1, P: P1 };
            face.flat = flatPanels(AD, faceCells, face, C, G, pedCells);
            face.nMain = nMainFace;
            const cells = new Map(), labs = [];
            L.labels.split('|').forEach(s => {
                const p = s.split(' '), t = p.slice(4).join(' '), x0 = +p[0], y0 = +p[1], x1 = +p[2], y1 = +p[3], cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
                let tri = null, bd = -1e9;
                for (const tr of T) { const w = inTri(tr, cx, cy); if (!w) continue; const d = w[0] * tr.d[0] + w[1] * tr.d[1] + w[2] * tr.d[2]; if (d > bd) { bd = d; tri = tr; } }
                if (!tri) return;
                const m = aff(tri), q = [[x0 - 1.5, y0 - 1.5], [x1 + 1.5, y0 - 1.5], [x1 + 1.5, y1 + 1.5], [x0 - 1.5, y1 + 1.5]].map(c => ap(m, c[0], c[1]));
                const bb = [Math.min(...q.map(c => c[0])), Math.min(...q.map(c => c[1])), Math.max(...q.map(c => c[0])), Math.max(...q.map(c => c[1]))];
                // colour around the label (light pixels left out), to paint the old text over
                let sr = 0, sg = 0, sb = 0, n = 0;
                const ring = [[x0 - 4, y0 - 3], [x1 + 4, y0 - 3], [x1 + 4, y1 + 3], [x0 - 4, y1 + 3]];
                for (let k = 0; k < 4; k++) { const a = ring[k], b = ring[(k + 1) % 4];
                    for (let i = 0; i <= 20; i++) { const [u, v] = ap(m, a[0] + (b[0] - a[0]) * i / 20, a[1] + (b[1] - a[1]) * i / 20);
                        const j = (Math.max(0, Math.min(4095, Math.round(v))) * 4096 + Math.max(0, Math.min(4095, Math.round(u)))) * 4;
                        if ((AD[j] + AD[j + 1] + AD[j + 2]) / 3 > 150) continue; sr += AD[j]; sg += AD[j + 1]; sb += AD[j + 2]; n++; } }
                labs.push({ t, x0, y0, x1, y1, m, bb, fill: n ? [sr / n, sg / n, sb / n] : [90, 100, 110] });
                for (let gy = Math.floor((bb[1] - PAD) / C); gy <= Math.floor((bb[3] + PAD) / C); gy++) for (let gx = Math.floor((bb[0] - PAD) / C); gx <= Math.floor((bb[2] + PAD) / C); gx++) {
                    if (gx < 0 || gy < 0 || gx >= G || gy >= G) continue; const key = gy * G + gx; if (!cells.has(key)) cells.set(key, cells.size); }
            });
            const placePed = s => {
                const p = s.split(' '); let t = p.slice(4).join(' '), x0 = +p[0], y0 = +p[1], x1 = +p[2], y1 = +p[3], er = null, fixed = null;
                const at = t.lastIndexOf(' @');
                if (at > 0) {
                    let f = t.slice(at + 2); t = t.slice(0, at);
                    if (f[0] === 'k') {               // a key with a white frame: the whole key face is painted over in key colour
                        f = f.slice(1); er = [x0 - 1.5, y0 - 1.5, x1 + 1.5, y1 + 1.5]; fixed = [24, 25, 28];
                    }
                    f = +f; const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) * f / 2, hh = (y1 - y0) * f / 2; x0 = cx - hw; x1 = cx + hw; y0 = cy - hh; y1 = cy + hh;
                }
                const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
                let tri = null, bd = -1e9;
                for (const tr of PT) { const w = inTri(tr, cx, cy); if (!w) continue; const d = w[0] * tr.d[0] + w[1] * tr.d[1] + w[2] * tr.d[2]; if (d > bd) { bd = d; tri = tr; } }
                if (!tri) return;
                const m = aff(tri), E = er || [x0 - 1.5, y0 - 1.5, x1 + 1.5, y1 + 1.5];
                const q = [[E[0], E[1]], [E[2], E[1]], [E[2], E[3]], [E[0], E[3]]].map(c => ap(m, c[0], c[1]));
                const bb = [Math.min(...q.map(c => c[0])), Math.min(...q.map(c => c[1])), Math.max(...q.map(c => c[0])), Math.max(...q.map(c => c[1]))];
                let sr = 0, sg = 0, sb = 0, n = 0;
                const ring = [[x0 - 3, y0 - 2.5], [x1 + 3, y0 - 2.5], [x1 + 3, y1 + 2.5], [x0 - 3, y1 + 2.5]];
                for (let k = 0; k < 4; k++) { const a = ring[k], b = ring[(k + 1) % 4];
                    for (let i = 0; i <= 20; i++) { const [u, v] = ap(m, a[0] + (b[0] - a[0]) * i / 20, a[1] + (b[1] - a[1]) * i / 20);
                        const j = (Math.max(0, Math.min(4095, Math.round(v))) * 4096 + Math.max(0, Math.min(4095, Math.round(u)))) * 4;
                        if ((AD[j] + AD[j + 1] + AD[j + 2]) / 3 > 150) continue; sr += AD[j]; sg += AD[j + 1]; sb += AD[j + 2]; n++; } }
                const L = { t, x0, y0, x1, y1, m, bb, fill: fixed || (n ? [sr / n, sg / n, sb / n] : [40, 44, 48]), ped: true };
                if (er) L.er = er;
                labs.push(L); addCells(bb);
            };
            const addCells = bb => { for (let gy = Math.floor((bb[1] - PAD) / C); gy <= Math.floor((bb[3] + PAD) / C); gy++) for (let gx = Math.floor((bb[0] - PAD) / C); gx <= Math.floor((bb[2] + PAD) / C); gx++) {
                if (gx < 0 || gy < 0 || gx >= G || gy >= G) continue; const key = gy * G + gx; if (!cells.has(key)) cells.set(key, cells.size); } };
            BUTTON_LABELS.split('|').forEach(s => {
                // the buttons are in the 'knobs' mesh; their faces are upright in the texture but stored upside down (v runs down),
                // so the legend is drawn in a space that is the texture mirrored about the button's centre line
                const p = s.split(' '), t = p.slice(4).join(' '), ax0 = +p[0], ay0 = +p[1], ax1 = +p[2] + 1, ay1 = +p[3] + 1;
                const m = { a: 1, b: 0, c: 0, d: -1, e: 0, f: ay0 + ay1 };
                const ex0 = ax0 + 0.6, ex1 = ax1 - 0.6, ey0 = ay0 + 0.6, ey1 = ay1 - 0.6;
                const pw = ex1 - ex0, ph = ey1 - ey0, capH = ph * 0.34, tw = pw * 0.8, ty1 = ey0 + ph * 0.42 + capH / 2;
                // the button's own dark colour: median of its dark pixels
                const hr = [], hg = [], hb = [];
                for (let v = ay0; v < ay1; v++) for (let u = ax0; u < ax1; u++) { const j = (v * 4096 + u) * 4; if (AD[j] + AD[j + 1] + AD[j + 2] < 190) { hr.push(AD[j]); hg.push(AD[j + 1]); hb.push(AD[j + 2]); } }
                const med = a => a.length ? a.sort((x, y) => x - y)[a.length >> 1] : 30;
                const bb = [ax0 - 1, ay0 - 1, ax1 + 1, ay1 + 1];
                labs.push({ t, x0: ex0 + (pw - tw) / 2, y0: ty1 - capH - 1, x1: ex0 + (pw + tw) / 2, y1: ty1, cap: capH, m, bb, er: [ex0, ey0, ex1, ey1], fill: [med(hr), med(hg), med(hb)] });
                addCells(bb);
            });
            PED_LABELS.labels.split('|').forEach(s => placePed(s));
            const perRow = Math.floor(4096 / TS), OW = perRow * TS, OH = Math.max(1, Math.ceil(cells.size / perRow)) * TS;
            const mk = () => { const c = document.createElement('canvas'); c.width = OW; c.height = OH; return c.getContext('2d', { willReadFrequently: true }); };
            const cg = mk(), ig = mk(), mg = mk(); cg.imageSmoothingEnabled = true; cg.imageSmoothingQuality = 'high';
            const tileOf = i => [(i % perRow) * TS, Math.floor(i / perRow) * TS];
            for (const [key, i] of cells) { const [tx, ty] = tileOf(i); cg.drawImage(ac, (key % G) * C - PAD, Math.floor(key / G) * C - PAD, C + 2 * PAD, C + 2 * PAD, tx, ty, TS, TS); }
            const fontMain = px => 'bold ' + px + 'px "Arial Narrow", Arial, Helvetica, sans-serif';
            // a legend in white, in the label's own box (one line, or lines split at '~')
            const fontPed = px => px + 'px "Arial Narrow", Arial, Helvetica, sans-serif';     // pedestal: regular weight, a thin outline
            const drawLegend = (ig, Lb) => {
                const font = Lb.ped ? fontPed : fontMain, sw = Lb.ped ? 0.075 : 1;
                const w = Lb.x1 - Lb.x0 + 1, h = Lb.y1 - Lb.y0 + 1, lines = Lb.t.split('~');
                ig.fillStyle = ig.strokeStyle = '#fff'; ig.textBaseline = 'alphabetic'; ig.lineJoin = 'round';
                if (lines.length > 1) {
                    const lh = h / lines.length, capL = Math.max(2.5, lh * 0.74);
                    ig.font = font(capL / 0.716);
                    lines.forEach((ln, k) => { const mw = ig.measureText(ln).width, sx = Math.min(1.12, Math.max(0.6, (w - 0.8) / mw)), dw = mw * sx;
                        ig.save(); ig.translate(Lb.x0 + (w - dw) / 2, Lb.y0 - 0.5 + lh * k + (lh + capL) / 2); ig.scale(sx, 1); ig.fillText(ln, 0, 0);
                        ig.lineWidth = Lb.ped ? capL * sw : Math.max(0.2, capL * 0.05); ig.strokeText(ln, 0, 0); ig.restore(); });
                } else {
                    const capH = Lb.cap || Math.max(3, h - 1);
                    ig.font = font(capH / 0.716);
                    const mw = ig.measureText(Lb.t).width, sx = Lb.cap ? Math.min(1.0, (w - 0.8) / mw) : Math.min(1.12, Math.max(0.7, (w - 0.8) / mw)), dw = mw * sx;
                    ig.save(); ig.translate(Lb.x0 + (w - dw) / 2, Lb.y1 - 0.5); ig.scale(sx, 1); ig.fillText(Lb.t, 0, 0);
                    ig.lineWidth = Lb.ped ? capH * sw : Lb.cap ? capH * 0.03 : Math.max(0.2, capH * 0.05); ig.strokeText(Lb.t, 0, 0); ig.restore();
                }
            };
            for (const Lb of labs) {
                const { m, bb } = Lb;
                for (let gy = Math.floor((bb[1] - PAD) / C); gy <= Math.floor((bb[3] + PAD) / C); gy++) for (let gx = Math.floor((bb[0] - PAD) / C); gx <= Math.floor((bb[2] + PAD) / C); gx++) {
                    const i = cells.get(gy * G + gx); if (i === undefined) continue;
                    const [tx, ty] = tileOf(i), ox = tx - (gx * C - PAD) * S, oy = ty - (gy * C - PAD) * S;
                    for (const g of [cg, ig, mg]) { g.save(); g.beginPath(); g.rect(tx, ty, TS, TS); g.clip(); g.setTransform(S * m.a, S * m.b, S * m.c, S * m.d, S * m.e + ox, S * m.f + oy); }
                    const poly = g => { g.beginPath(); if (Lb.er) g.rect(Lb.er[0], Lb.er[1], Lb.er[2] - Lb.er[0], Lb.er[3] - Lb.er[1]);
                        else { g.moveTo(Lb.x0 - 1.5, Lb.y0 - 1.5); g.lineTo(Lb.x1 + 1.5, Lb.y0 - 1.5); g.lineTo(Lb.x1 + 1.5, Lb.y1 + 1.5); g.lineTo(Lb.x0 - 1.5, Lb.y1 + 1.5); } g.closePath(); };
                    cg.fillStyle = 'rgb(' + Lb.fill.map(Math.round).join(',') + ')'; poly(cg); cg.fill();
                    mg.fillStyle = '#fff'; poly(mg); mg.fill();
                    drawLegend(ig, Lb);
                    for (const g of [cg, ig, mg]) g.restore();
                }
            }
            const cd = cg.getImageData(0, 0, OW, OH).data, id = ig.getImageData(0, 0, OW, OH).data, mdd = mg.getImageData(0, 0, OW, OH).data;
            const rgba = new Uint8Array(OW * OH * 4);
            for (let i = 0; i < OW * OH; i++) { rgba[i * 4] = cd[i * 4]; rgba[i * 4 + 1] = cd[i * 4 + 1]; rgba[i * 4 + 2] = cd[i * 4 + 2];
                rgba[i * 4 + 3] = mdd[i * 4 + 3] > 2 ? Math.max(1, Math.round(1 + id[i * 4 + 3] / 255 * 254)) : 0; }   // 0 = leave the model as it is
            const lk = new Uint8Array(G * G * 4);
            for (const [key, i] of cells) { lk[key * 4] = (i + 1) & 255; lk[key * 4 + 1] = (i + 1) >> 8; }
            for (const [key, i] of faceCells) { lk[key * 4 + 2] = (i + 1) & 255; lk[key * 4 + 3] = (i + 1) >> 8; }
            // pedestal sheet: the pedestal from above as it should look (bad triangles with their partner's mapping, legends
            // drawn in), used by the shader only on the faces that sample the bad texture spots
            let ped = null;
            const BAD = PALL.filter(t => t.bad);
            if (BAD.length) {
                const bx0 = Math.max(0, Math.floor(Math.min(...BAD.map(t => Math.min(...t.X))) - 8)), by0 = Math.max(0, Math.floor(Math.min(...BAD.map(t => Math.min(...t.Y))) - 8));
                const bx1 = Math.ceil(Math.max(...BAD.map(t => Math.max(...t.X))) + 8), by1 = Math.ceil(Math.max(...BAD.map(t => Math.max(...t.Y))) + 8);
                const PW = bx1 - bx0, PH0 = by1 - by0, PH = PH0 + 72, sc = document.createElement('canvas'); sc.width = PW; sc.height = PH;   // 72 spare rows: F/O EFIS legends
                const sg = sc.getContext('2d', { willReadFrequently: true });
                // drawing order: by mean height, but very large sloping plates (the pedestal's base) by their lowest point,
                // so they never cover the panels above them
                const dkey = t => { const ar = Math.abs((t.X[1] - t.X[0]) * (t.Y[2] - t.Y[0]) - (t.X[2] - t.X[0]) * (t.Y[1] - t.Y[0])) / 2;
                    return ar > 50000 ? Math.min(...t.d) : (t.d[0] + t.d[1] + t.d[2]) / 3; };
                const inReg = t => { const cx = (t.X[0] + t.X[1] + t.X[2]) / 3, cy = (t.Y[0] + t.Y[1] + t.Y[2]) / 3; return cx > PED_REG[0] && cx < PED_REG[2] && cy > PED_REG[1] && cy < PED_REG[3]; };
                const dm = PALL.map(t => t.dens).filter(x => x > 1).sort((a, b) => a - b), dmed = dm[dm.length >> 1] || 100;
                [...PALL].sort((a, b) => dkey(a) - dkey(b)).forEach(t => {
                    // ECAM control panel: GeoFS's stray slivers between the keys are left out (the panel paint fills them)
                    if (!t.isK && !t.bad && inReg(t) && (t.dens < 30 || Math.abs(Math.log(t.dens / dmed)) > 1.1)) return;
                    const X = t.X.map(x => x - bx0), Y = t.Y.map(y => y - by0), us = t.us, vs = t.vs;
                    if (t.fill) { const mx = (X[0] + X[1] + X[2]) / 3, my = (Y[0] + Y[1] + Y[2]) / 3, gr = k => [X[k] + Math.sign(X[k] - mx) * 0.6, Y[k] + Math.sign(Y[k] - my) * 0.6];
                        sg.fillStyle = 'rgb(' + t.fill.join(',') + ')'; sg.beginPath(); sg.moveTo(...gr(0)); sg.lineTo(...gr(1)); sg.lineTo(...gr(2)); sg.closePath(); sg.fill(); return; }
                    const den = us[0] * (vs[1] - vs[2]) + us[1] * (vs[2] - vs[0]) + us[2] * (vs[0] - vs[1]); if (Math.abs(den) < 1e-6) return;
                    const so = Q => [(Q[0] * (vs[1] - vs[2]) + Q[1] * (vs[2] - vs[0]) + Q[2] * (vs[0] - vs[1])) / den, (Q[0] * (us[2] - us[1]) + Q[1] * (us[0] - us[2]) + Q[2] * (us[1] - us[0])) / den,
                        (Q[0] * (us[1] * vs[2] - us[2] * vs[1]) + Q[1] * (us[2] * vs[0] - us[0] * vs[2]) + Q[2] * (us[0] * vs[1] - us[1] * vs[0])) / den];
                    const [a, c, e] = so(X), [b, d, f] = so(Y), mx = (X[0] + X[1] + X[2]) / 3, my = (Y[0] + Y[1] + Y[2]) / 3, gr = k => [X[k] + Math.sign(X[k] - mx) * 0.6, Y[k] + Math.sign(Y[k] - my) * 0.6];
                    sg.save(); sg.beginPath(); sg.moveTo(...gr(0)); sg.lineTo(...gr(1)); sg.lineTo(...gr(2)); sg.closePath(); sg.clip(); sg.setTransform(a, b, c, d, e, f); sg.drawImage(ac, 0, 0); sg.restore();
                });
                sg.save(); sg.translate(-bx0, -by0);
                for (const Lb of labs) { if (!Lb.ped) continue;
                    const E = Lb.er || [Lb.x0 - 1.5, Lb.y0 - 1.5, Lb.x1 + 1.5, Lb.y1 + 1.5];
                    sg.fillStyle = 'rgb(' + Lb.fill.map(Math.round).join(',') + ')'; sg.fillRect(E[0], E[1], E[2] - E[0], E[3] - E[1]);
                    drawLegend(sg, Lb); }
                sg.restore();
                // ECAM control panel: even paint in its own colour, holes filled, keys, lights and legends kept
                (() => {
                    const rx0 = Math.max(0, PED_REG[0] - bx0), ry0 = Math.max(0, PED_REG[1] - by0), rw = Math.min(PW, PED_REG[2] - bx0) - rx0, rh = Math.min(PH, PED_REG[3] - by0) - ry0;
                    if (rw <= 0 || rh <= 0) return;
                    const im = sg.getImageData(rx0, ry0, rw, rh), d = im.data, hr = [], hg = [], hb = [];
                    const cl = i => { const r = d[i], g = d[i + 1], b = d[i + 2], l = (0.299 * r + 0.587 * g + 0.114 * b) / 255, s = (Math.max(r, g, b) - Math.min(r, g, b)) / 255; return d[i + 3] < 128 ? 0 : s < 0.2 && l >= 0.17 && l <= 0.56 ? 1 : 2; };
                    for (let i = 0; i < d.length; i += 4) if (cl(i) === 1) { hr.push(d[i]); hg.push(d[i + 1]); hb.push(d[i + 2]); }
                    if (!hr.length) return;
                    const md2 = a => a.sort((x, y) => x - y)[a.length >> 1], pc = [md2(hr), md2(hg), md2(hb)];
                    for (let i = 0; i < d.length; i += 4) if (cl(i) < 2) { d[i] = pc[0]; d[i + 1] = pc[1]; d[i + 2] = pc[2]; d[i + 3] = 255; }
                        else if (d[i + 1] > d[i] + 25 && d[i + 1] > d[i + 2] + 15) { d[i] = 24; d[i + 1] = 25; d[i + 2] = 28; }   // the keys' lights: off (GeoFS paints half of them lit)
                    sg.putImageData(im, rx0, ry0);
                })();
                // F/O EFIS legends below the pedestal picture: one 128 x 64 slot per button (the main panel samples them by position)
                sg.save(); sg.setTransform(1, 0, 0, 1, 0, 0); sg.clearRect(0, PH0, PW, PH - PH0); sg.fillStyle = '#fff'; sg.textAlign = 'center'; sg.textBaseline = 'middle';
                FO_EFIS.forEach((b, i) => { let px = 30; sg.font = 'bold ' + px + 'px "Arial Narrow", Arial, sans-serif';
                    while (sg.measureText(b[0]).width > 84 && px > 12) { px--; sg.font = 'bold ' + px + 'px "Arial Narrow", Arial, sans-serif'; }
                    sg.fillText(b[0], i * 128 + 64, PH0 + 4 + 34); });
                sg.restore();
                const bad = new Uint8Array(G * G * 4);
                for (const t of BAD) { const ux0 = Math.floor(Math.min(...t.us0) / C), ux1 = Math.floor(Math.max(...t.us0) / C), uy0 = Math.floor(Math.min(...t.vs0) / C), uy1 = Math.floor(Math.max(...t.vs0) / C);
                    if ((ux1 - ux0 + 1) * (uy1 - uy0 + 1) > 64) continue;
                    for (let gy = Math.max(0, uy0); gy <= Math.min(G - 1, uy1); gy++) for (let gx = Math.max(0, ux0); gx <= Math.min(G - 1, ux1); gx++) bad[(gy * G + gx) * 4] = 255; }
                // faces painted over (too large to flag by texture cell): marked by place, a quarter of the sheet's resolution
                const MW = Math.ceil(PW / 4), MH = Math.ceil(PH / 4);
                // each mask pixel holds the height of the painted face (0.1 mm steps from y = 0.95), so keys, knobs and screens
                // of other meshes above or below it keep their own look
                // b = 255: the painted face is the top one there (the sheet shows it); b = 128: something lies above it, plain paint
                const pmask = new Uint8Array(MW * MH * 4), hbest = new Float32Array(MW * MH).fill(-1), htop = new Float32Array(MW * MH).fill(-1);
                const ras = (t, cb) => { const X = t.X.map(x => (x - bx0) / 4), Y = t.Y.map(y => (y - by0) / 4), H = t.V.map(v => v[1]);
                    const den = (Y[1] - Y[2]) * (X[0] - X[2]) + (X[2] - X[1]) * (Y[0] - Y[2]); if (Math.abs(den) < 1e-9) return;
                    for (let my = Math.max(0, Math.floor(Math.min(...Y))); my <= Math.min(MH - 1, Math.ceil(Math.max(...Y))); my++)
                        for (let mx = Math.max(0, Math.floor(Math.min(...X))); mx <= Math.min(MW - 1, Math.ceil(Math.max(...X))); mx++) {
                            const px = mx + 0.5, py = my + 0.5, a = ((Y[1] - Y[2]) * (px - X[2]) + (X[2] - X[1]) * (py - Y[2])) / den, b = ((Y[2] - Y[0]) * (px - X[2]) + (X[0] - X[2]) * (py - Y[2])) / den, c = 1 - a - b;
                            if (a < -0.02 || b < -0.02 || c < -0.02) continue;
                            cb(my * MW + mx, a * H[0] + b * H[1] + c * H[2]); } };
                for (const t of PALL) ras(t, (i, h) => { if (h > htop[i]) htop[i] = h; });
                for (const t of BAD) { if (!t.fill) continue; ras(t, (i, h) => { if (h <= hbest[i]) return; hbest[i] = h;
                    const code = Math.max(0, Math.min(65535, Math.round((h - 0.95) * 10000)));
                    pmask[i * 4] = code >> 8; pmask[i * 4 + 1] = code & 255; pmask[i * 4 + 2] = htop[i] - h < 0.002 ? 255 : 128; pmask[i * 4 + 3] = 255; }); }
                ped = { rgba: new Uint8Array(sg.getImageData(0, 0, PW, PH).data.buffer.slice(0)), W: PW, H: PH, x0: bx0, y0: by0, bad, n: BAD.length, mask: pmask, MW, MH, col: pedCol || [85, 97, 108], legY: PH0 + 4 };
            }
            return { rgba, lk, OW, OH, perRow, TS, G, face, ped };

        }
        const panelSheet = { state: 'idle', data: {} };          // data: sheets by panel key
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
            const nodes = {}; const walk = (i, p) => { const n = j.nodes[i], m = mul(p, local(n)); if (n.mesh !== undefined) nodes[j.meshes[n.mesh].name] = { m, prim: j.meshes[n.mesh].primitives[0] }; (n.children || []).forEach(c => walk(c, m)); };
            j.scenes[j.scene || 0].nodes.forEach(r => walk(r, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]));
            if (!nodes.cockpit) throw new Error('no cockpit mesh');
            const D = await panelDraco();
            // one mesh, positions in model space
            const decode = node => {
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
                return { P, uv, idx };
            };
            const md = decode(nodes.cockpit);
            // the 'knobs' mesh holds the pushbuttons and keys (MCDU keys and the like)
            if (nodes.knobs) { try { md.knobs = decode(nodes.knobs); } catch (e) { console.warn('[A320 Systems] knobs mesh:', e && e.message); } }
            const img = j.images[1] || j.images[0], ibv = j.bufferViews[img.bufferView];
            md.atlas = await createImageBitmap(new Blob([new Uint8Array(buf, bin + (ibv.byteOffset || 0), ibv.byteLength)], { type: img.mimeType || 'image/jpeg' }));
            return md;
        }
        // panel faces of the overhead: triangles facing the pilot, with a normal texel density
        function panelTris(md, PN) {
            const { P, uv, idx } = md, out = [];
            for (let f = 0; f < idx.length; f += 3) {
                const ids = [idx[f], idx[f + 1], idx[f + 2]], V = ids.map(i => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]);
                if (!V.every(PN.box)) continue;
                const e1 = [V[1][0] - V[0][0], V[1][1] - V[0][1], V[1][2] - V[0][2]], e2 = [V[2][0] - V[0][0], V[2][1] - V[0][1], V[2][2] - V[0][2]];
                const n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]], L = Math.hypot(n[0], n[1], n[2]);
                if (L < 1e-12 || Math.abs(dot3(n, PN.N)) / L < 0.85) continue;
                const us = ids.map(i => uv[i * 2]), vs = ids.map(i => uv[i * 2 + 1]);
                const uvA = Math.abs((us[1] - us[0]) * (vs[2] - vs[0]) - (us[2] - us[0]) * (vs[1] - vs[0])) / 2;
                if (uvA * 4096 * 4096 / (L / 2) / 1e4 < PN.minDens) continue;
                out.push({ r: V.map(v => dot3(v, PN.R)), u: V.map(v => dot3(v, PN.U)), d: V.map(v => dot3(v, PN.N)), us, vs });
            }
            return out;
        }
        function panelBake(atlas, tris, PN) {
            const R = PN.region, N = PN.size, sx = N / (R.r1 - R.r0), sy = N / (R.u1 - R.u0);
            const cv = document.createElement('canvas'); cv.width = cv.height = N;
            const g = cv.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
            const dcv = document.createElement('canvas'); dcv.width = dcv.height = N >> 2;
            const dg = dcv.getContext('2d', { willReadFrequently: true });
            let D0 = PN.D0, D1 = PN.D1;
            if (D0 === undefined) { D0 = 1e9; D1 = -1e9; tris.forEach(t => t.d.forEach(d => { D0 = Math.min(D0, d); D1 = Math.max(D1, d); })); D0 -= 0.01; D1 += 0.01; }
            const AW = atlas.width, AH = atlas.height;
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
            return { cv, g, dcv, dg, D0, D1 };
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
        function drawGreen(g, labels, PN) {
            if (!PN.green) return;
            const T = 3.4; g.save(); g.fillStyle = g.strokeStyle = 'rgb(' + PANEL_GREEN.join(',') + ')'; g.lineWidth = T;
            const boxes = labels.map(L => [L.x0 - 2, L.y0 - 2, L.x1 + 2, L.y1 + 2]);
            PN.green.split('|').forEach(s => { const [o, c0, a0, a1] = s.split(' '), c = +c0;
                let parts = [[+a0 - T / 2, +a1 + T / 2]];
                for (const b of boxes) { const inC = o === 'h' ? (c > b[1] - T / 2 && c < b[3] + T / 2) : (c > b[0] - T / 2 && c < b[2] + T / 2); if (!inC) continue;
                    const [s0, e0] = o === 'h' ? [b[0], b[2]] : [b[1], b[3]], np = [];
                    for (const [p, q] of parts) { if (e0 <= p || s0 >= q) { np.push([p, q]); continue; } if (s0 > p) np.push([p, s0]); if (e0 < q) np.push([e0, q]); } parts = np; }
                for (const [p, q] of parts) { if (q - p < 2) continue; if (o === 'h') g.fillRect(p, c - T / 2, q - p, T); else g.fillRect(c - T / 2, p, T, q - p); } });
            const X = PN.greenExtra;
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
        async function buildPanelSheet(PN, md) {
            const t0 = performance.now();
            const tris = panelTris(md, PN), N = PN.size, n = N * N;
            const labels = PN.labels.split('|').map(s => { const p = s.split(' '); const t = p.slice(4).join(' '); const framed = /^\[.*\]$/.test(t);
                return { x0: +p[0], y0: +p[1], x1: +p[2], y1: +p[3], t: framed ? t.slice(1, -1) : t, framed }; });
            const b = panelBake(md.atlas, tris, PN);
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
            for (const L of labels) {
                const bx0 = Math.max(0, Math.floor(L.x0) - 2), bx1 = Math.min(N - 1, Math.ceil(L.x1) + 2), by0 = Math.max(0, Math.floor(L.y0) - 2), by1 = Math.min(N - 1, Math.ceil(L.y1) + 2);
                let fill = null;
                if (PN.ring) {      // labels on dark caps and plates: fill with the colour around the label, not the panel grey
                    let sr = 0, sg = 0, sb = 0, c = 0;
                    for (let y = by0 - 2; y <= by1 + 2; y++) for (let x = bx0 - 2; x <= bx1 + 2; x++) {
                        if (x < 0 || y < 0 || x >= N || y >= N || (x >= bx0 && x <= bx1 && y >= by0 && y <= by1)) continue;
                        const i = y * N + x; if (whiteness(src, bg, i) > 0.2) continue; sr += src[i * 4]; sg += src[i * 4 + 1]; sb += src[i * 4 + 2]; c++; }
                    if (c) fill = [sr / c, sg / c, sb / c];
                }
                for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
                    const i = y * N + x;
                    if (fill) { out[i * 4] = fill[0]; out[i * 4 + 1] = fill[1]; out[i * 4 + 2] = fill[2]; continue; }
                    if ((src[i * 4] + src[i * 4 + 1] + src[i * 4 + 2]) / 3 < 45 && !L.framed) continue; out[i * 4] = bg[i * 3]; out[i * 4 + 1] = bg[i * 3 + 1]; out[i * 4 + 2] = bg[i * 3 + 2]; }
            }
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
            drawGreen(g, labels, PN);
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
            panelSheet.data[PN.key] = { rgba: new Uint8Array(rgba.buffer.slice(0)), dep: new Uint8Array(dep.buffer.slice(0)), N, D0: b.D0, D1: b.D1, ms: Math.round(performance.now() - t0) };
        }
        async function buildPanelSheets() {
            const md = await panelLoadModel();
            try {
                try { panelSheet.ovl = buildLabelOverlay(md); } catch (e) { console.warn('[A320 Systems] label overlay:', e && e.message); }
                for (const PN of PANELS) {
                    try { await buildPanelSheet(PN, md); } catch (e) { console.warn('[A320 Systems] panel sheet ' + PN.key + ':', e && e.message); }
                    await new Promise(r => setTimeout(r, 30));          // let GeoFS draw a frame between the sheets
                }
            } finally { md.atlas.close && md.atlas.close(); }
            if (!Object.keys(panelSheet.data).length && !panelSheet.ovl) throw new Error('no sheets');
        }
        function ensurePanelSheet() {
            if (panelSheet.state !== 'idle') return;
            panelSheet.state = 'busy';
            buildPanelSheets().then(() => { panelSheet.state = 'ready'; shader = null; })      // rebuild the shader with the sheets
                .catch(e => { panelSheet.state = 'failed'; console.warn('[A320 Systems] panel sheets:', e && e.message); });
        }
        function buildShader() {
            {   // wait for the cockpit paint (prepared in a Web Worker) before building
                const ov = panelSheet.state === 'ready' && panelSheet.ovl;
                if (ov && ov.face && !ov.face.flatX) { startBake(ov.face); return null; }
            }
            const Cesium = CZ(), grid = capGrid();
            const uniforms = {
                u_e2r: { type: Cesium.UniformType.MAT4, value: new Cesium.Matrix4() },
                u_bs0: { type: Cesium.UniformType.MAT4, value: new Cesium.Matrix4() },
                u_bs1: { type: Cesium.UniformType.MAT4, value: new Cesium.Matrix4() },
                u_bs2: { type: Cesium.UniformType.MAT4, value: new Cesium.Matrix4() },
                u_leg: { type: Cesium.UniformType.SAMPLER_2D, value: new Cesium.TextureUniform({ url: legendAtlas().toDataURL('image/png') }) },
                u_map: { type: Cesium.UniformType.SAMPLER_2D, value: new Cesium.TextureUniform({ typedArray: grid.data, width: grid.W, height: grid.H,
                    minificationFilter: Cesium.TextureMinificationFilter.NEAREST, magnificationFilter: Cesium.TextureMagnificationFilter.NEAREST }) }
            };
            const sheets = panelSheet.state === 'ready' ? panelSheet.data : {};
            const texUni = (a, n, nearest) => ({ type: Cesium.UniformType.SAMPLER_2D, value: new Cesium.TextureUniform({ typedArray: a, width: n, height: n,
                minificationFilter: nearest ? Cesium.TextureMinificationFilter.NEAREST : Cesium.TextureMinificationFilter.LINEAR_MIPMAP_LINEAR,
                magnificationFilter: nearest ? Cesium.TextureMagnificationFilter.NEAREST : Cesium.TextureMagnificationFilter.LINEAR, maximumAnisotropy: nearest ? 1 : 16 }) });
            const WHITE = `vec3(${(PANEL_WHITE[0] / 255).toFixed(4)}, ${(PANEL_WHITE[1] / 255).toFixed(4)}, ${(PANEL_WHITE[2] / 255).toFixed(4)})`;
            // one sheet: r, u, d are GLSL expressions for the panel coordinates of this fragment
            const sheetGlsl = (PN, D, tex, dep, r, u, d) => {
                const PR = PN.region;
                return `
    {
        vec2 pt = vec2((${r} - (${glsl(PR.r0)})) / ${glsl(PR.r1 - PR.r0)}, ((${glsl(PR.u1)}) - ${u}) / ${glsl(PR.u1 - PR.u0)});
        if (pt.x >= 0.0 && pt.x < 1.0 && pt.y >= 0.0 && pt.y < 1.0) {
            float dv = texture(${dep}, pt).r;
            float dp = ${glsl(D.D0)} + (dv * 255.0 - 1.0) / 254.0 * ${glsl(D.D1 - D.D0)};
            if (dv > 0.0 && abs(${d} - dp) < 0.010) {
                vec4 sh = texture(${tex}, pt);
                // white ink: coverage turned into a sharp edge about one screen pixel wide
                float cv = sh.a;
                float aw = clamp(fwidth(cv) * 0.7, 0.03, 0.45);
                float ink = smoothstep(0.3 - aw, 0.3 + aw, cv);
                material.diffuse = mix(czm_srgbToLinear(sh.rgb), czm_srgbToLinear(${WHITE}), ink);
                // backlighting: one even level (the model's own emission map still holds the old, blurry letters)
                float gl = clamp((sh.g - max(sh.r, sh.b)) * 2.5, 0.0, 1.0) * (1.0 - ink);
                material.emissive = u_bl * (ink * vec3(1.0, 0.97, 0.9) + gl * czm_srgbToLinear(sh.rgb));
            }
        }
    }`;
            };
            let panelGlsl = '', mainGlsl = '';
            const ovl = panelSheet.state === 'ready' && panelSheet.ovl;
            if (Object.keys(sheets).length || ovl) uniforms.u_bl = { type: Cesium.UniformType.FLOAT, value: 0.12 };
            if (ovl) {
                uniforms.u_ovl = { type: Cesium.UniformType.SAMPLER_2D, value: new Cesium.TextureUniform({ typedArray: ovl.rgba, width: ovl.OW, height: ovl.OH,
                    minificationFilter: Cesium.TextureMinificationFilter.LINEAR, magnificationFilter: Cesium.TextureMagnificationFilter.LINEAR }) };
                uniforms.u_ovl_lk = { type: Cesium.UniformType.SAMPLER_2D, value: new Cesium.TextureUniform({ typedArray: ovl.lk, width: ovl.G, height: ovl.G,
                    minificationFilter: Cesium.TextureMinificationFilter.NEAREST, magnificationFilter: Cesium.TextureMagnificationFilter.NEAREST }) };
                const F = ovl.face;
                uniforms.u_face = { type: Cesium.UniformType.SAMPLER_2D, value: new Cesium.TextureUniform({ typedArray: F.rgba, width: F.W, height: F.H,
                    minificationFilter: Cesium.TextureMinificationFilter.LINEAR, magnificationFilter: Cesium.TextureMagnificationFilter.LINEAR }) };
                uniforms.u_flat = { type: Cesium.UniformType.SAMPLER_2D, value: new Cesium.TextureUniform({ typedArray: F.flatX, width: F.W, height: F.H * 3,
                    minificationFilter: Cesium.TextureMinificationFilter.LINEAR, magnificationFilter: Cesium.TextureMagnificationFilter.LINEAR }) };
                const f1 = n => n.toFixed(1);
                mainGlsl += `
    {
        vec2 tcg = fsInput.attributes.texCoord_0 * ${f1(ovl.G)};
        vec4 lk = texture(u_ovl_lk, (floor(tcg) + 0.5) / ${f1(ovl.G)});
        // main panel faces: the texture sampled with a smooth (cubic B-spline) filter, white ink and dark fields
        // cut out at a sharp edge about one screen pixel wide, so lines and fields are smooth instead of blocky
        vec3 kxPanel = vec3(-1.0);
        bool kxPlac = false;
        float fid = floor(lk.b * 255.0 + 0.5) + floor(lk.a * 255.0 + 0.5) * 256.0;
        if (fid > 0.5) {
            float k = fid - 1.0;
            vec2 q = vec2(mod(k, ${f1(F.per)}), floor(k / ${f1(F.per)})) * ${f1(F.T)} + ${f1(F.P)} + fract(tcg) * ${f1(OVL.C)} - 0.5;
            vec2 isz = vec2(1.0 / ${f1(F.W)}, 1.0 / ${f1(F.H)});
            vec2 ip = floor(q), fp = q - ip;
            vec2 w0 = (1.0 - fp) * (1.0 - fp) * (1.0 - fp) / 6.0, w1 = (4.0 - 6.0 * fp * fp + 3.0 * fp * fp * fp) / 6.0;
            vec2 w3 = fp * fp * fp / 6.0, w2 = 1.0 - w0 - w1 - w3;
            vec2 g0 = w0 + w1, g1 = w2 + w3, h0 = ip - 0.5 + w1 / g0, h1 = ip + 1.5 + w3 / g1;
            vec3 c = g0.y * (g0.x * texture(u_face, h0 * isz).rgb + g1.x * texture(u_face, vec2(h1.x, h0.y) * isz).rgb)
                   + g1.y * (g0.x * texture(u_face, vec2(h0.x, h1.y) * isz).rgb + g1.x * texture(u_face, h1 * isz).rgb);
            // neighbourhood: average (smooth paint), panel colour (taps that are neither ink nor dark) and nearby white
            vec2 qc = q + 0.5;
            const vec3 LW = vec3(0.299, 0.587, 0.114);
            // neighbourhood (average, panel colour, brightest tap) baked once into the 2nd and 3rd part of u_flat
            vec2 fz = vec2(isz.x, isz.y / 3.0);
            vec4 nb = texture(u_flat, (qc + vec2(0.0, ${f1(F.H)})) * fz), np = texture(u_flat, (qc + vec2(0.0, ${f1(2 * F.H)})) * fz);
            vec3 bl = nb.rgb, pa = np.rgb; float mxl = nb.a, pn = np.a * 16.0;
            float lum = dot(c, LW);
            float sat = max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b));
            float awl = clamp(fwidth(lum) * 0.4, 0.004, 0.12);
            // pedestal faces (darker paint): a higher white threshold keeps GeoFS's own letters from running together
            float wth = fid > ${f1((F.nMain || 0) + 0.5)} ? 0.68 : 0.58;
            float wht = smoothstep(wth - awl, wth + awl, lum) * (1.0 - smoothstep(0.12, 0.25, sat));
            float blk = 1.0 - smoothstep(0.17 - awl, 0.17 + awl, lum);
            float flatW = 1.0 - smoothstep(0.02, 0.07, abs(lum - dot(bl, LW)));
            vec3 col = mix(c, bl, flatW);
            if (pn > 2.5) {
                kxPanel = pa;
                // glow around white lines and letters in the old texture: back to the panel colour next to it
                float halo = smoothstep(0.42, 0.50, mxl) * clamp((lum - dot(pa, LW) - 0.01) / 0.03, 0.0, 1.0) * (1.0 - smoothstep(0.12, 0.25, sat));
                col = mix(col, pa, halo * (1.0 - wht));
            }
            vec4 fl = texture(u_flat, qc * fz);
            if (fl.a > 0.02) {
                // one even paint colour per panel piece
                float fll = dot(fl.rgb, LW);
                float pw = smoothstep(0.02, 0.6, fl.a) * (1.0 - smoothstep(0.17, 0.24, fll - lum)) * (1.0 - smoothstep(0.12, 0.25, sat));
                col = mix(col, fl.rgb, pw);
                if (fl.a > 0.5) kxPanel = fl.rgb;
            }
            {   // pedestal and the limits placard: panel paint in the user's pedestal colour (A320neo Systems > PEDESTAL COLOUR)
                vec2 mq = vec2((p.z + 0.95) * 2155.7895, (5.34 - dot(p, vec3(0.22099, 0.97527, 0.0))) * 2155.3191);
                // only faces that face up (the pedestal itself): main panel bezels that borrow a pedestal texture spot keep their colour
                vec3 nq = normalize(mat3(u_e2r) * fsInput.attributes.normalEC);
                kxPlac = p.x > 14.85 && ((mq.x > 1549.0 && mq.x < 1806.0 && mq.y > 997.0 && mq.y < 1064.0) || (mq.x > 1692.0 && mq.x < 1802.0 && mq.y > 1070.0 && mq.y < 1188.0));
                bool tq = fid > ${f1((F.nMain || 0) + 0.5)} && nq.y > 0.6 && !kxPlac;
                if (tq) {
                    float tl = dot(col, LW);
                    float tw = smoothstep(0.10, 0.16, tl) * (1.0 - smoothstep(0.62, 0.70, tl)) * (1.0 - smoothstep(0.15, 0.25, sat)) * (1.0 - wht);
                    col = mix(col, min(col * u_pedTint, vec3(1.0)), tw);
                    kxTinted = tw > 0.3;
                }
            }
            if (kxPlac) {
                // Airbus A320 Family / SELCAL and limits placards: the light placard paint in the main panel's blue, the white text
                // (lighter than its surroundings) and dark marks left as they are; no white-line clean-up (that made stripes)
                // (the placards borrow pedestal texture spots, which gave them the lifted pedestal paint): plain main panel paint
                // keep the placard's own shading, edges and letters; only its paint colour moves to the main panel's
                // letters and the divider (only on the Airbus A320 Family half: the other texts are drawn as labels, and further right
                // a light seam in the borrowed texture would show as a stripe)
                float bx = (p.z + 0.95) * 2155.7895;
                float tx = smoothstep(0.03, 0.09, dot(c, LW) - dot(bl, LW)) * (1.0 - smoothstep(1700.0, 1712.0, bx));
                col = mix(col * KX_BOARD_TO_MAIN, ${WHITE}, tx);
                kxTinted = true;
            } else {
                col = mix(col, vec3(0.03, 0.035, 0.04), blk * 0.85);
                col = mix(col, ${WHITE}, wht);
            }
            material.diffuse = czm_srgbToLinear(col);
        }
        float tid = floor(lk.r * 255.0 + 0.5) + floor(lk.g * 255.0 + 0.5) * 256.0;
        if (tid > 0.5) {
            float k = tid - 1.0;
            vec2 tile = vec2(mod(k, ${f1(ovl.perRow)}), floor(k / ${f1(ovl.perRow)})) * ${f1(ovl.TS)};
            vec2 o = (tile + ${f1(OVL.PAD * OVL.S)} + fract(tcg) * ${f1(OVL.C * OVL.S)}) / vec2(${f1(ovl.OW)}, ${f1(ovl.OH)});
            vec4 ov = texture(u_ovl, o);
            if (ov.a > 0.002) {
                float cv = clamp((ov.a * 255.0 - 1.0) / 254.0, 0.0, 1.0);
                float aw = clamp(fwidth(cv) * 0.7, 0.03, 0.45);
                float ink = smoothstep(0.3 - aw, 0.3 + aw, cv);
                // on the light panel the painted-over area takes the panel colour found above, so it does not show as a box
                vec3 lb = (kxPanel.r >= 0.0 && dot(ov.rgb, vec3(0.299, 0.587, 0.114)) > 0.27) ? kxPanel : ov.rgb;
                {
                    vec2 mq = vec2((p.z + 0.95) * 2155.7895, (5.34 - dot(p, vec3(0.22099, 0.97527, 0.0))) * 2155.3191);
                    vec3 nq = normalize(mat3(u_e2r) * fsInput.attributes.normalEC);
                    bool pedq = p.x > 14.15 && p.x < 15.08 && abs(p.z) < 0.30 && p.y > 0.95 && p.y < 1.35 && nq.y > 0.6;
                    bool plq = p.x > 14.85 && ((mq.x > 1549.0 && mq.x < 1806.0 && mq.y > 997.0 && mq.y < 1064.0) || (mq.x > 1692.0 && mq.x < 1802.0 && mq.y > 1070.0 && mq.y < 1188.0));
                    float ll = dot(lb, vec3(0.299, 0.587, 0.114));
                    if (plq) { if (ll > 0.4) lb *= KX_BOARD_TO_MAIN; kxTinted = true; }
                    else if (pedq && kxPanel.r < 0.0 && ll > 0.10 && ll < 0.70) { lb = min(lb * u_pedTint, vec3(1.0)); kxTinted = true; }
                }
                material.diffuse = mix(czm_srgbToLinear(lb), czm_srgbToLinear(${WHITE}), ink);
                material.emissive = u_bl * ink * vec3(1.0, 0.97, 0.9);
            }
        }
    }`;
                if (ovl.ped) {
                    // pedestal: faces that sample one of GeoFS's misplaced texture spots get the pedestal sheet instead
                    const P = ovl.ped;
                    uniforms.u_ped = { type: Cesium.UniformType.SAMPLER_2D, value: new Cesium.TextureUniform({ typedArray: P.rgba, width: P.W, height: P.H,
                        minificationFilter: Cesium.TextureMinificationFilter.LINEAR, magnificationFilter: Cesium.TextureMagnificationFilter.LINEAR }) };
                    uniforms.u_bad = { type: Cesium.UniformType.SAMPLER_2D, value: new Cesium.TextureUniform({ typedArray: P.bad, width: ovl.G, height: ovl.G,
                        minificationFilter: Cesium.TextureMinificationFilter.NEAREST, magnificationFilter: Cesium.TextureMagnificationFilter.NEAREST }) };
                    uniforms.u_pmask = { type: Cesium.UniformType.SAMPLER_2D, value: new Cesium.TextureUniform({ typedArray: P.mask, width: P.MW, height: P.MH,
                        minificationFilter: Cesium.TextureMinificationFilter.NEAREST, magnificationFilter: Cesium.TextureMagnificationFilter.NEAREST }) };
                    mainGlsl += `
    {
        vec2 kt = fsInput.attributes.texCoord_0 * ${f1(ovl.G)};
        vec2 pv = vec2((p.z + 0.30) * 2400.0, (15.12 - p.x) * 2400.0);
        bool inBox = p.x > 14.15 && p.x < 15.08 && abs(p.z) < 0.30 && p.y > 0.95 && p.y < 1.35;
        bool inReg = inBox && pv.x > ${f1(PED_REG[0])} && pv.x < ${f1(PED_REG[2])} && pv.y > ${f1(PED_REG[1])} && pv.y < ${f1(PED_REG[3])};
        vec2 sp = vec2((pv.x - ${f1(P.x0)}) / ${f1(P.W)}, (pv.y - ${f1(P.y0)}) / ${f1(P.H)});
        vec4 pm = texture(u_pmask, sp);
        bool inMask = inBox && sp.x > 0.0 && sp.x < 1.0 && sp.y > 0.0 && sp.y < 1.0 && pm.b > 0.3
            && abs(p.y - (0.95 + (floor(pm.r * 255.0 + 0.5) * 256.0 + floor(pm.g * 255.0 + 0.5)) / 10000.0)) < 0.0025;
        bool painted = false;
        if (inMask && pm.b < 0.75) {           // seen from the side under something else: plain panel paint
            kxTinted = true;
            material.diffuse = czm_srgbToLinear(min(u_pedTint * vec3(${P.col.map((v, j) => Math.min(1, v / 255 * PED_LIFT[j]).toFixed(4)).join(', ')}), vec3(1.0)));
            material.emissive = vec3(0.0); inMask = false; painted = true;
        }
        if (!painted && (inReg || inMask || (inBox && texture(u_bad, (floor(kt) + 0.5) / ${f1(ovl.G)}).r > 0.5))) {
            vec3 nm = normalize(mat3(u_e2r) * fsInput.attributes.normalEC);
            if (nm.y > 0.85) {
                vec4 sc = texture(u_ped, sp);
                if (sp.x > 0.0 && sp.x < 1.0 && sp.y > 0.0 && sp.y < 1.0 && sc.a > 0.9) {
                    // panel paint (mid grey, not the white letters or black keys) lifted to the main panel's colour
                    vec3 pc = sc.rgb; float pl = dot(pc, vec3(0.299, 0.587, 0.114)), ps = max(pc.r, max(pc.g, pc.b)) - min(pc.r, min(pc.g, pc.b));
                    float pw = smoothstep(0.10, 0.16, pl) * (1.0 - smoothstep(0.58, 0.66, pl)) * (1.0 - smoothstep(0.15, 0.25, ps));
                    pc = mix(pc, min(pc * vec3(${PED_LIFT.map(x => x.toFixed(3)).join(', ')}) * u_pedTint, vec3(1.0)), pw);
                    kxTinted = pw > 0.3;
                    material.diffuse = czm_srgbToLinear(pc);
                    material.emissive = vec3(0.0);
                }
            } else if (inReg) {                // sides of the ECAM keys: plain dark
                material.diffuse = vec3(0.012, 0.013, 0.015);
                material.emissive = vec3(0.0);
            }
        }
    }`;
                }
            }
            PANELS.forEach(PN => {
                const D = sheets[PN.key]; if (!D) return;
                if (PN.key === 'ovh') {
                    uniforms.u_pan = texUni(D.rgba, D.N, false); uniforms.u_pdep = texUni(D.dep, D.N >> 2, true);
                    panelGlsl = sheetGlsl(PN, D, 'u_pan', 'u_pdep', 'r', 'u', 'd');
                } else {
                    const t = 'u_pan_' + PN.key, dp = 'u_pdep_' + PN.key;
                    uniforms[t] = texUni(D.rgba, D.N, false); uniforms[dp] = texUni(D.dep, D.N >> 2, true);
                    mainGlsl += sheetGlsl(PN, D, t, dp, `dot(p, vec3(${PN.R.map(glsl).join(', ')}))`, `dot(p, vec3(${PN.U.map(glsl).join(', ')}))`, `dot(p, vec3(${PN.N.map(glsl).join(', ')}))`);
                }
            });
            // pedestal displays (RMPs, ATC, RUD TRIM): amber digits, lit while there is DC power
            uniforms.u_dA = { type: Cesium.UniformType.MAT4, value: Cesium.Matrix4.fromColumnMajorArray(new Array(16).fill(10)) };
            uniforms.u_dB = { type: Cesium.UniformType.MAT4, value: Cesium.Matrix4.fromColumnMajorArray(new Array(16).fill(10)) };
            uniforms.u_dOn = { type: Cesium.UniformType.FLOAT, value: 0 };
            uniforms.u_dC = { type: Cesium.UniformType.MAT4, value: Cesium.Matrix4.fromColumnMajorArray(new Array(16).fill(10)) };
            uniforms.u_dD = { type: Cesium.UniformType.MAT4, value: Cesium.Matrix4.fromColumnMajorArray(new Array(16).fill(10)) };
            if (!uniforms.u_bl) uniforms.u_bl = { type: Cesium.UniformType.FLOAT, value: 0.12 };
            mainGlsl += `
    {   // main panel / glareshield: FCU and baro digits, F/O EFIS legends
        vec3 mn = normalize(mat3(u_e2r) * fsInput.attributes.normalEC);
        if (dot(mn, vec3(${MAIN_N.map(v => v.toFixed(5)).join(', ')})) > 0.8 && p.x > 14.85 && p.y > 1.1 && p.y < 2.2 && abs(p.z) < 0.95) {
            vec2 mv = vec2((p.z + 0.95) * ${(4096 / 1.9).toFixed(4)}, (5.34 - dot(p, vec3(${MAIN_U.map(v => v.toFixed(5)).join(', ')}))) * ${(2026 / 0.94).toFixed(4)});
            float mc = -1.0;
            if (u_dOn > 0.5) {${DSP_MAIN.map(d => `
                if (mc < 0.0) mc = kxDsp(mv, vec4(${d.box.map(v => v.toFixed(1)).join(', ')}), ${d.n.toFixed(1)}, ${d.k === 'spd' ? 'u_dC[3][2] - 1.0' : d.dp.toFixed(1)}, ${d.u}, ${d.i.toFixed(1)});`).join('')}
            }
            if (mc >= 0.0) {
                vec3 amb = vec3(1.0, 0.5, 0.08);
                material.diffuse = mix(material.diffuse, amb, mc);
                material.emissive = mix(material.emissive, amb * 1.1, mc);
                material.specular = vec3(0.02);
            }${!(ovl && ovl.ped && ovl.ped.legY) ? '' : FO_EFIS.map((b, i) => `
            if (mv.x > ${b[1].toFixed(1)} && mv.x < ${b[3].toFixed(1)} && mv.y > ${b[2].toFixed(1)} && mv.y < ${b[4].toFixed(1)}) {
                vec2 lt = vec2((mv.x - ${b[1].toFixed(1)}) / ${(b[3] - b[1]).toFixed(1)}, (mv.y - ${b[2].toFixed(1)}) / ${(b[4] - b[2]).toFixed(1)});
                float la = texture(u_ped, vec2((${i}.0 + 0.1 + lt.x * 0.8) * 128.0 / ${ovl.ped.W.toFixed(1)}, (${ovl.ped.legY.toFixed(1)} + (0.15 + lt.y * 0.7) * 64.0) / ${ovl.ped.H.toFixed(1)})).a;
                material.diffuse = mix(vec3(0.03, 0.032, 0.035), vec3(0.85), la);
                material.emissive = vec3(1.0, 0.97, 0.9) * la * u_bl;
                material.specular = vec3(0.03);
            }`).join('')}
        }
    }`;
            mainGlsl += `
    if (u_dOn > 0.5 && p.x > 14.15 && p.x < 15.08 && abs(p.z) < 0.30 && p.y > 0.95 && p.y < 1.35) {
        vec2 dv = vec2((p.z + 0.30) * 2400.0, (15.12 - p.x) * 2400.0);
        vec3 dn = normalize(mat3(u_e2r) * fsInput.attributes.normalEC);
        if (dn.y > 0.85) {
            float dc = -1.0;${DSP.map(d => `
            if (dc < 0.0) dc = kxDsp(dv, vec4(${d.box.map(v => v.toFixed(1)).join(', ')}), ${d.n.toFixed(1)}, ${d.dp.toFixed(1)}, ${d.u}, ${d.i.toFixed(1)});`).join('')}
            if (dc >= 0.0) {
                vec3 amb = vec3(1.0, 0.5, 0.08);
                material.diffuse = mix(material.diffuse, amb, dc);
                material.emissive = mix(material.emissive, amb * 1.1, dc);
                material.specular = vec3(0.02);
            }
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
    int j = i - (i / 16) * 16;
    float bs = i < 16 ? u_bs0[j / 4][j - (j / 4) * 4] : i < 32 ? u_bs1[j / 4][j - (j / 4) * 4] : u_bs2[j / 4][j - (j / 4) * 4];
    float sl = floor(bs / 8.0 + 0.01), su = bs - sl * 8.0;
    material.diffuse = czm_srgbToLinear(kxLeg(0.0, row, st).rgb);
    material.specular = vec3(0.04);
    material.emissive = kxMask(kxLeg(1.0, row, st).r) * kxCol(su) * 0.9 + kxMask(kxLeg(2.0, row, st).r) * kxCol(sl) * 0.9;
}
float kxBit(float n, float i) { return mod(floor(n / exp2(i)), 2.0); }
float kxMask7(float d) {                              // 0-9, 10 blank, 11 dash, 12 L, 13 r
    return d < 0.5 ? 63.0 : d < 1.5 ? 6.0 : d < 2.5 ? 91.0 : d < 3.5 ? 79.0 : d < 4.5 ? 102.0 : d < 5.5 ? 109.0 : d < 6.5 ? 125.0
        : d < 7.5 ? 7.0 : d < 8.5 ? 127.0 : d < 9.5 ? 111.0 : d < 10.5 ? 0.0 : d < 11.5 ? 64.0 : d < 12.5 ? 56.0 : 80.0;
}
float kxSegH(vec2 q, float y) { return step(abs(q.y - y), 0.055) * step(0.2, q.x) * step(q.x, 0.8); }
float kxSegV(vec2 q, float x, float y0, float y1) { return step(abs(q.x - x), 0.075) * step(y0, q.y) * step(q.y, y1); }
float kxSeg7(vec2 q, float d) {
    float m = kxMask7(d), s = 0.0;
    s += kxBit(m, 0.0) * kxSegH(q, 0.06);
    s += kxBit(m, 1.0) * kxSegV(q, 0.86, 0.1, 0.47);
    s += kxBit(m, 2.0) * kxSegV(q, 0.86, 0.53, 0.9);
    s += kxBit(m, 3.0) * kxSegH(q, 0.94);
    s += kxBit(m, 4.0) * kxSegV(q, 0.14, 0.53, 0.9);
    s += kxBit(m, 5.0) * kxSegV(q, 0.14, 0.1, 0.47);
    s += kxBit(m, 6.0) * kxSegH(q, 0.5);
    return min(s, 1.0);
}
// one display: box in top-view coordinates, n cells, decimal point after cell dp, digits from D starting at i0
float kxDsp(vec2 pv, vec4 b, float n, float dp, mat4 D, float i0) {
    vec2 st = (pv - b.xy) / (b.zw - b.xy);
    if (st.x < 0.0 || st.x > 1.0 || st.y < 0.0 || st.y > 1.0) return -1.0;
    float W = b.z - b.x, H = b.w - b.y, ch = H * 0.68, cw = min(W * 0.88 / n, ch * 0.6);
    float x0 = b.x + (W - cw * n) * 0.5, y0 = b.y + (H - ch) * 0.5;
    float k = floor((pv.x - x0) / cw);
    if (k < 0.0 || k >= n) return 0.0;
    vec2 q = vec2((pv.x - x0) / cw - k, (pv.y - y0) / ch);
    if (q.y < 0.0 || q.y > 1.0) return 0.0;
    q.x += (0.5 - q.y) * 0.12;                       // a slight forward slant, like the real displays
    float d = 10.0;
    for (int j = 0; j < 16; j++) { if (float(j) == i0 + k) d = D[j / 4][j - (j / 4) * 4]; }
    float c = kxSeg7(vec2((q.x - 0.08) / 0.84, q.y), d);
    if (k == dp) c = max(c, step(length((q - vec2(1.0, 0.92)) * vec2(1.0, 0.7)), 0.1));
    return c;
}
void fragmentMain(FragmentInput fsInput, inout czm_modelMaterial material) {
    vec3 p = (u_e2r * vec4(fsInput.attributes.positionEC, 1.0)).xyz;
    bool kxTinted = false;
    const vec3 KX_BOARD_TO_MAIN = vec3(0.514, 0.612, 0.706);    // placard paint (142/134/126) to the main panel's paint (73/82/89)
    {   // GeoFS's baked flood light is a coarse, blotchy orange map: drop its warm part, keep the white legends
        vec3 e0 = material.emissive; float warm = (e0.r - e0.b) / max(e0.r, 0.001);
        material.emissive *= 1.0 - smoothstep(0.2, 0.5, warm);
    }${mainGlsl}
    if (!kxTinted && p.x > 14.15 && p.x < 15.10 && abs(p.z) < 0.32 && p.y > 0.95 && p.y < 1.45) {
        // spots of pedestal paint (marked by the user) that none of the paths above reached: same colour as the rest, only the
        // grey panel paint, never black or white parts, knob sides or anything coloured
        vec2 fv = vec2((p.z + 0.30) * 2400.0, (15.12 - p.x) * 2400.0);
        bool inFix = false;
        ${PED_FIX.map(r => `if (fv.x > ${(r[0] - 3).toFixed(1)} && fv.x < ${(r[2] + 3).toFixed(1)} && fv.y > ${(r[1] - 3).toFixed(1)} && fv.y < ${(r[3] + 3).toFixed(1)}) inFix = true;`).join('\n        ')}
        vec3 fn = normalize(mat3(u_e2r) * fsInput.attributes.normalEC);
        if (inFix && fn.y > 0.25) {
            vec3 sc = pow(max(material.diffuse, vec3(0.0)), vec3(1.0 / 2.2));
            float fl = dot(sc, vec3(0.299, 0.587, 0.114)), fs = max(sc.r, max(sc.g, sc.b)) - min(sc.r, min(sc.g, sc.b));
            float fw = smoothstep(0.16, 0.22, fl) * (1.0 - smoothstep(0.66, 0.74, fl)) * (1.0 - smoothstep(0.10, 0.18, fs));
            sc = mix(sc, min(sc * u_pedTint * vec3(0.958, 0.988, 0.973), vec3(1.0)), fw);
            material.diffuse = pow(sc, vec3(2.2));
        }
    }
    float d = dot(p, vec3(${OVH_N.map(glsl).join(', ')}));
    float r = dot(p, vec3(${OVH_R.map(glsl).join(', ')}));
    float u = dot(p, vec3(${OVH_U.map(glsl).join(', ')}));${panelGlsl}
    if (abs(d - (${glsl(ALL_CAPS[0].d)})) <= 0.035) {
        vec2 g = vec2((r - (${glsl(grid.r0)})) / ${glsl(GRID * grid.W)}, (u - (${glsl(grid.u0)})) / ${glsl(GRID * grid.H)});
        if (g.x >= 0.0 && g.x < 1.0 && g.y >= 0.0 && g.y < 1.0) {
            vec4 t = texture(u_map, g);
            kxCap(int(t.r * 255.0 + 0.5) - 1, r, u, d, material);
            kxCap(int(t.g * 255.0 + 0.5) - 1, r, u, d, material);
        }
    }
}`;
            uniforms.u_ms = { type: Cesium.UniformType.FLOAT, value: 0 };
            uniforms.u_pedTint = { type: Cesium.UniformType.VEC3, value: new Cesium.Cartesian3(...pedTint()) };
            uniforms.u_adk = { type: Cesium.UniformType.VEC3, value: new Cesium.Cartesian3(0, 0, 0) };
            return new Cesium.CustomShader({ uniforms, vertexShaderText: MODE_SEL_VS, fragmentShaderText: fs });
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
        // ---------------------------------------------------------------- 3D pedestal
        // The ENG MASTER levers are their own nodes in the model (leftEngineCutoff / rightEngineCutoff); GeoFS's
        // aircraft definition points at nodes that do not exist, so we turn the nodes ourselves. Up = ON (the model's pose).
        // MODE SEL is part of the "knobs" mesh: its vertices are turned in the vertex shader around the knob axis
        // (knobs-node coordinates, measured on the GeoFS model).
        const MODE_SEL_VS = `void kxKnob(vec3 piv, vec3 ax, float a, inout vec3 P) {
    vec3 d = P - piv; float h = dot(d, ax); vec3 rr = d - h * ax;
    if (a != 0.0 && h > -0.0012 && h < 0.0045 && length(rr) < 0.0040) { float c = cos(a), s = sin(a); P = piv + h * ax + rr * c + cross(ax, rr) * s; }
}
void vertexMain(VertexInput vsInput, inout czm_modelVertexOutput vsOutput) {
    vec3 piv = vec3(-0.068249, -0.348767, -0.215318);
    vec3 ax = vec3(0.0249, 0.9941, -0.1056);
    vec3 d = vsOutput.positionMC - piv;
    float h = dot(d, ax);
    vec3 rr = d - h * ax;
    if (u_ms != 0.0 && h > -0.0006 && h < 0.0047 && length(rr) < 0.0039) {
        float c = cos(u_ms), s = sin(u_ms);
        vsOutput.positionMC = piv + h * ax + rr * c + cross(ax, rr) * s;
    }
    // ADIRS mode selectors IR 1, IR 2, IR 3 (OFF in the model's pose)
    vec3 aax = vec3(0.0, -0.9297, 0.3684);
    kxKnob(vec3(-0.136709, -0.060580, -0.150798), aax, u_adk.x, vsOutput.positionMC);
    kxKnob(vec3(-0.114202, -0.058051, -0.151930), aax, u_adk.y, vsOutput.positionMC);
    kxKnob(vec3(-0.125290, -0.059325, -0.151355), aax, u_adk.z, vsOutput.positionMC);
}`;
        const MODE_ANGLE = { CRANK: 0.75, NORM: 0, IGN: -0.75 };
        const MASTER_OFF = 30 * Math.PI / 180;               // lever down = OFF
        const MASTER_PIVOT = [0, -0.001, 0.0004];            // lever base, node coordinates
        const ped = { m: [0, 0], ms: 0, t: 0, mats: {} };
        function pedestal3d(m) {
            const Cesium = CZ(), now = performance.now(), dt = Math.min(0.1, ped.t ? (now - ped.t) / 1000 : 0); ped.t = now;
            if (ped.model !== m) { ped.model = m; ped.mats = {}; }
            const ease = (cur, target, speed) => { const d = target - cur, st = speed * dt; return Math.abs(d) <= st ? target : cur + Math.sign(d) * st; };
            [['leftEngineCutoff', S.sw.master1], ['rightEngineCutoff', S.sw.master2]].forEach(([name, on], k) => {
                const target = on ? 0 : MASTER_OFF;
                if (ped.m[k] === target && ped.mats[name]) return;
                ped.m[k] = ease(ped.m[k], target, 4);
                let n = null; try { n = m.getNode(name); } catch (e) { /* model not ready */ }
                if (!n) return;
                const p = MASTER_PIVOT, c = Math.cos(ped.m[k]), sn = Math.sin(ped.m[k]);
                // T(p) * Rx * T(-p)
                const R = Cesium.Matrix4.fromColumnMajorArray([1, 0, 0, 0, 0, c, sn, 0, 0, -sn, c, 0,
                    0, p[1] - (c * p[1] - sn * p[2]), p[2] - (sn * p[1] + c * p[2]), 1]);
                n.matrix = Cesium.Matrix4.multiply(n.originalMatrix, R, ped.mats[name] || (ped.mats[name] = new Cesium.Matrix4()));
            });
            ped.ms = ease(ped.ms, MODE_ANGLE[S.sw.mode] || 0, 5);
            if (shader && shader.uniforms.u_ms) shader.setUniform('u_ms', ped.ms);
            // ADIRS selectors: OFF, NAV and ATT, turned clockwise from the model pose
            const Q = Math.PI * 0.5, ADK = { OFF: Q, NAV: Q - 1.4, ATT: Q - 2.44 };   // NAV points straight up
            ped.adk = ped.adk || [0, 0, 0];
            const was = ped.adk.join();
            [0, 1, 2].forEach(k => { ped.adk[k] = ease(ped.adk[k], ADK[S.sw.adirs[k]] || 0, 8); });
            if (shader && shader.uniforms.u_adk && (was !== ped.adk.join() || !ped.adkSet || ped.adkSh !== shader)) {
                shader.setUniform('u_adk', new Cesium.Cartesian3(ped.adk[0], ped.adk[1], ped.adk[2])); ped.adkSet = true; ped.adkSh = shader;
            }
        }

        let shader = null, shaderModel = null;
        const scratchE2R = {};
        // The 3D cockpit (redrawn panels, lit buttons, labels) is built only on request: LOAD 3D COCKPIT in the panel,
        // or at start with the option. While it builds the sim is paused and a notice covers the screen.
        let load3d = !!opt.auto3d;
        async function load3dCockpit() {
            if (load3d && panelSheet.state !== 'failed') return;
            if (panelSheet.state === 'failed') panelSheet.state = 'idle';
            load3d = true;
            const ov = document.createElement('div');
            ov.style.cssText = 'position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,0.55);' +
                'color:#fff;font:600 18px/1.5 Arial,Helvetica,sans-serif;text-align:center;pointer-events:all';
            ov.innerHTML = '<div>Loading the A320neo cockpit…<br><span style="font-weight:400;font-size:14px;opacity:.8">simulation paused, this takes a few seconds</span></div>';
            document.body.appendChild(ov);
            let paused = false;
            try { const g = G(); if (g && !g.pause && typeof g.togglePause === 'function') { g.togglePause(); paused = true; } } catch (e) { /* ignore */ }
            const t0 = performance.now();
            try {
                await new Promise(r => setTimeout(r, 150));                  // let the notice appear first
                ensurePanelSheet();
                while (panelSheet.state === 'busy') await new Promise(r => setTimeout(r, 100));
                shader = null;
            } finally {
                await new Promise(r => setTimeout(r, 200));
                try { const g = G(); if (paused && g && g.pause && typeof g.togglePause === 'function') g.togglePause(); } catch (e) { /* ignore */ }
                ov.remove();
                flash(panelSheet.state === 'ready' ? '3D COCKPIT LOADED (' + ((performance.now() - t0) / 1000).toFixed(1) + ' S)' : '3D COCKPIT: LOADING FAILED');
                if (panel.classList.contains('kx-open')) render();
            }
        }
        // digits for the pedestal and FCU displays
        const dsp = { key: '', stby1: '122.950', act2: '122.800', stby2: '122.950' };
        function freqStr(f) {
            if (!(f > 0)) return '';
            while (f >= 1000) f /= 1000;                  // Hz or kHz to MHz
            return f.toFixed(3);
        }
        function digitsOf(str, n) {                       // '118.700' -> [1,1,8,7,0,0]; blanks for missing cells
            const out = []; for (const ch of String(str)) { if (ch >= '0' && ch <= '9') out.push(+ch); else if (ch === '-') out.push(11); else if (ch === 'L') out.push(12); else if (ch === 'R') out.push(13); else if (ch === ' ') out.push(10); }
            while (out.length < n) out.unshift(10); return out.slice(0, n);
        }
        // what the pilot set: COM1 active / stand-by in the AI ATC panel, the squawk typed in the Flightradar panel
        // (read from their panels at most twice a second)
        const pilotSet = { t: 0, act: '', stby: '', sq: '' };
        function readPilotSet() {
            const now = Date.now(); if (now - pilotSet.t < 500) return pilotSet; pilotSet.t = now;
            const mhz = v => { const m = String(v || '').match(/1[1-3]\d\.\d{1,3}/); return m ? (+m[0]).toFixed(3) : ''; };
            try { const c = document.querySelector('#aiatc .com'); pilotSet.act = c ? mhz((c.querySelector('.act') || {}).textContent) : ''; pilotSet.stby = c ? mhz((c.querySelector('input') || {}).value) : ''; } catch (e) { pilotSet.act = pilotSet.stby = ''; }
            try { const q = String((document.getElementById('sqkInput') || {}).value || '').trim(); pilotSet.sq = /^[0-7]{4}$/.test(q) ? q : ''; } catch (e) { pilotSet.sq = ''; }
            return pilotSet;
        }
        function updateDisplays() {
            const on = power.dc ? 1 : 0;
            let act1 = '122.800', sq = '2000';
            try { const c = G().radio && G().radio.units && G().radio.units.COM1; const f = c && freqStr(c.frequency || c.rawFrequency); if (f && +f >= 118 && +f < 137) act1 = f; } catch (e) { }
            const ps = { act: '', stby: '', sq: '' };   // stand-alone: no other add-on panels are read
            if (ps.act) act1 = ps.act;
            const stby1 = ps.stby || dsp.stby1;
            if (ps.sq) sq = ps.sq;
            const rud = ' 00';
            let mach = false, qnh = '1013', spd = '---', hdg = '---', alt = '-----', vs = '-----';
            try { const v = G().animation.values; if (v.QNH > 800) qnh = String(Math.round(v.QNH)).padStart(4, '0'); } catch (e) { }
            try { const a = G().autopilot && G().autopilot.values;
                if (a) { mach = G().autopilot.speedMode === 'mach' && a.speed > 0 && a.speed < 5; if (mach) spd = a.speed.toFixed(2); else if (a.speed > 0) spd = String(Math.round(a.speed)).padStart(3, '0'); hdg = String(Math.round((((a.course || 0) % 360) + 360) % 360)).padStart(3, '0');
                    alt = String(Math.max(0, Math.round((a.altitude || 0) / 100) * 100)).padStart(5, '0');
                    if (a.verticalSpeed) { const n = Math.round(Math.abs(a.verticalSpeed) / 100) * 100; vs = (a.verticalSpeed < 0 ? '-' : ' ') + String(Math.min(9900, n)).padStart(4, '0'); } } } catch (e) { }
            const act2 = ps.act ? act1 : dsp.act2, stby2 = ps.act ? stby1 : dsp.stby2;    // both RMPs follow the AI ATC panel
            const key = [on, act1, stby1, sq, act2, stby2, rud, qnh, spd, mach, hdg, alt, vs].join('|');
            if (key === dsp.key && dsp.sh === shader) return; dsp.key = key; dsp.sh = shader;   // a rebuilt shader starts blank
            const Cesium = CZ();
            const A = [...digitsOf(act1, 6), ...digitsOf(stby1, 6), ...digitsOf(sq, 4)];
            const B = [...digitsOf(act2, 6), ...digitsOf(stby2, 6), ...digitsOf(rud, 3), 10];
            shader.setUniform('u_dA', Cesium.Matrix4.fromColumnMajorArray(A));
            shader.setUniform('u_dB', Cesium.Matrix4.fromColumnMajorArray(B));
            if (shader.uniforms.u_dC) {
                shader.setUniform('u_dC', Cesium.Matrix4.fromColumnMajorArray([...digitsOf(qnh, 4), ...digitsOf(qnh, 4), ...digitsOf(spd, 3), ...digitsOf(hdg, 3), mach ? 1 : 0, 10]));   // slot 14: Mach (decimal point after the first digit)
                shader.setUniform('u_dD', Cesium.Matrix4.fromColumnMajorArray([...digitsOf(alt, 5), ...digitsOf(vs, 5), 10, 10, 10, 10, 10, 10]));
            }
            shader.setUniform('u_dOn', on);
        }
        function updateShader() {
            const m = cockpitModel();
            const want = can3d();
            if (want && !load3d) { pedestal3d(m); }                          // levers still move without the 3D cockpit
            if (!want || !load3d) { if (m && shader && m.customShader === shader) m.customShader = undefined; return; }
            ensurePanelSheet();
            if (!shader) { try { shader = buildShader(); if (!shader) return; BTN.forEach(b => { b.su = b.sl = undefined; }); } catch (e) { shader = null; console.warn('[A320 Systems] shader:', e && e.message); return; } }
            if (m.customShader !== shader) { m.customShader = shader; if (shaderModel !== m) { shaderModel = m; sharpenCockpit(); } }
            const Cesium = CZ(), cam = G().api.viewer.scene.camera;
            const inv = scratchE2R.inv || (scratchE2R.inv = new Cesium.Matrix4()), e2r = scratchE2R.e2r || (scratchE2R.e2r = new Cesium.Matrix4());
            Cesium.Matrix4.inverse(modelMat(), inv);
            Cesium.Matrix4.multiply(inv, cam.inverseViewMatrix, e2r);
            shader.setUniform('u_e2r', e2r);
            if (shader.uniforms.u_bl) shader.setUniform('u_bl', panelGlow(m));
            if (shader.uniforms.u_pedTint) { const t = pedTint(), key = t.join(); if (shader.__pt !== key) { shader.__pt = key; shader.setUniform('u_pedTint', new Cesium.Cartesian3(...t)); } }

            if (shader.uniforms.u_dA) updateDisplays();
            pedestal3d(m);
            const lit = power.dc;
            let changed = false;
            BTN.forEach(b => {
                const up = lit && b.h ? KIND[b.h.lens.upper()] || 0 : 0, lo = lit && b.h ? KIND[b.h.lens.lower()] || 0 : 0;
                if (b.su !== up || b.sl !== lo) { b.su = up; b.sl = lo; changed = true; }
            });
            if (changed) {
                // GLSL reads mat4 as m[column][row]; Cesium matrices are filled column-major from an array
                const bs = new Array(48).fill(0);
                BTN.forEach((b, i) => { if (i < 48) bs[i] = b.su + 8 * b.sl; });
                [0, 1, 2].forEach(k => shader.setUniform('u_bs' + k, Cesium.Matrix4.fromColumnMajorArray(bs.slice(k * 16, k * 16 + 16))));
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
        // ---------------------------------------------------------------- engine fans
        // GeoFS turns both fans from one shared value and switches blades / blur at a fixed engine rpm, so they stand
        // still during our start and stop dead at shutdown. Here each fan follows its own engine's N1 (also during
        // the start and the run-down), coasts down with some inertia, windmills in the air, and turns into the blur disc
        // once the blades would only strobe.
        const FAN = { L: { a: 0, r: 0 }, R: { a: 0, r: 0 }, t: 0, patched: null };
        // Blades stay visible up to 50 % N1, then the blur disc. With blades the shown speed stays below the point where
        // they start to strobe (7 deg/s per % N1, 350 deg/s at 50 %). The blur disc and spinner turn far faster (40 deg/s
        // per % N1, 4000 deg/s at 100 %), and from 80 % N1 the spinner's swirl lands at a random angle every frame, so at
        // take-off power it reads as a blur, as in real life.
        const FAN_DEG_PER_N1 = 7, FAN_DEG_PER_N1_BLUR = 40, FAN_BLUR_ON = 50, FAN_BLUR_OFF = 47, FAN_SMEAR = 80;
        function fanPatch(i) {
            if (FAN.patched === i) return true;
            const P = i.parts || {}, set = (n, fn) => { const pt = P[n]; if (pt && pt.animations) pt.animations.forEach(fn); return !!(pt && pt.animations); };
            let ok = true;
            FAN.orig = []; ['fanHubLeft', 'fanLeft', 'fanBlurLeft', 'fanHubRight', 'fanRight', 'fanBlurRight', 'parkingBrake', 'pedalLeftLeft', 'pedalLeftRight'].forEach(n => { const pt = P[n]; if (pt && pt.animations) pt.animations.forEach(a => FAN.orig.push([a, { value: a.value, ratio: a.ratio, gt: a.gt, lt: a.lt }])); });
            [['Left', 'L'], ['Right', 'R']].forEach(([side, k]) => {
                ok = set('fanHub' + side, a => { if (a.type === 'rotate') { a.value = 'kxFanAng' + k; a.ratio = -1; } }) && ok;
                ok = set('fan' + side, a => { if (a.type === 'hide') { a.value = 'kxFanBlur' + k; delete a.lt; a.gt = 0.5; } }) && ok;
                ok = set('fanBlur' + side, a => { if (a.type === 'hide') { a.value = 'kxFanBlur' + k; delete a.gt; a.lt = 0.5; } }) && ok;
            });
            // the PARK BRK handle turned to the left when set; on the A320 it turns clockwise (to the right)
            set('parkingBrake', a => { if (a.type === 'rotate' && a.value === 'parkingBrake') a.ratio = Math.abs(a.ratio || 90); });   // checked in the cockpit: +90 turns it clockwise seen from above
            // rudder pedals moved the wrong way in GeoFS's model (right rudder pushed the left pedal forward)
            set('pedalLeftLeft', a => { if (a.type === 'translate' && a.value === 'yaw') a.ratio = Math.abs(a.ratio || 0.1); });
            set('pedalLeftRight', a => { if (a.type === 'translate' && a.value === 'yaw') a.ratio = -Math.abs(a.ratio || 0.1); });
            if (ok) FAN.patched = i;
            return ok;
        }
        function fanUnpatch() {                           // systems switched off: give GeoFS its own fan animation back
            (FAN.orig || []).forEach(([a, o]) => { a.value = o.value; a.ratio = o.ratio; if (o.gt === undefined) delete a.gt; else a.gt = o.gt; if (o.lt === undefined) delete a.lt; else a.lt = o.lt; });
            FAN.orig = []; FAN.patched = null;
        }
        function fanTick() {
            const i = inst(); if (!i) return;
            if (!active()) { if (FAN.patched === i) fanUnpatch(); return; }
            if (!fanPatch(i)) return;
            const now = performance.now(), dt = FAN.t ? Math.min(0.1, (now - FAN.t) / 1000) : 0; FAN.t = now;
            const v = V(), ias = num(v.kias, 0), wind = Math.max(0, Math.min(8, (ias - 20) / 25));       // windmilling N1 %
            [['L', 1], ['R', 2]].forEach(([k, n]) => {
                // our own start / run-down N1 straight from the engine simulation: GeoFS's N1 value only carries it while
                // the ECAM is drawn (cockpit view); outside, GeoFS writes its own N1, which is 0 until its engine runs
                const e = S.eng[n - 1], simN1 = e && e.sim && e.ph !== 'off' ? num(e.sim.n1, null) : null;
                const f = FAN[k], tgt = Math.max(simN1 != null ? simN1 : num(v['N1Pct' + n], 0), wind);
                const tau = tgt > f.r ? 1.2 : 6.0;                                                    // spools up quicker than it coasts down
                f.r += (tgt - f.r) * Math.min(1, dt / tau);
                if (f.r < 0.05 && tgt < 0.05) f.r = 0;
                if (f.r > FAN_BLUR_ON) f.b = 1; else if (f.r < FAN_BLUR_OFF) f.b = 0;
                const rate = f.r * (f.b ? FAN_DEG_PER_N1_BLUR : FAN_DEG_PER_N1);
                f.a = (f.a + rate * dt + (f.r > FAN_SMEAR ? Math.random() * 360 * Math.min(1, (f.r - FAN_SMEAR) / 10) : 0)) % 360;
                v['kxFanAng' + k] = f.a; v['kxFanN1' + k] = f.r; v['kxFanBlur' + k] = f.b || 0;
            });
        }
        // ---------------------------------------------------------------- lower ECAM: system display (SD)
        // An own display surface over the lower ECAM glass (GeoFS has no lower ECAM): a canvas drawn twice a second on a
        // quad that follows the cockpit. Pages from the ECAM control panel keys; without a selection the page follows the
        // flight phase (APU start: APU, engine start: ENG, on the ground: DOOR / WHEEL, airborne: CRUISE).
        const SD_RECT = [1876, 1448, 2274, 1806], SD_D = -14.3925;      // fills the display opening as seen from the captain's seat
        const SD_W = 598, SD_H = 538, SD_X = (SD_W - 512) / 2;           // canvas: pages laid out on 512 px, centred
        const SD_PAGES = ['ENG', 'BLEED', 'PRESS', 'ELEC', 'HYD', 'FUEL', 'APU', 'COND', 'DOOR', 'WHEEL', 'F/CTL'];
        const SD = { page: null, cv: [], flip: 0, prim: null, mat: null, t: 0, model: null, fu: [0, 0], fuT: 0, fob0: 12610, cab: 0 };
        const SDK = [['ENG', 472, -0.0504], ['BLEED', 471, -0.0292], ['PRESS', 471, -0.0075], ['ELEC', 472, 0.0142], ['HYD', 471, 0.0363], ['FUEL', 471, 0.0575],
            ['APU', 504, -0.0504], ['COND', 505, -0.0287], ['DOOR', 505, -0.0075], ['WHEEL', 504, 0.0142], ['F/CTL', 505, 0.0358], ['ALL', 505, 0.0575],
            ['CLR', 548, -0.0504], ['STS', 549, -0.0071], ['RCL', 549, 0.0146], ['CLR', 549, 0.0579]];
        function sdKey(k) {
            if (k === 'CLR') { if (ecClr()) return; SD.page = null; SD.rclUntil = 0; return; }   // first acknowledges warnings / cautions
            if (k === 'RCL') { SD.rclUntil = performance.now() + 5000; EC.rclUntil = performance.now() + 5000; return; }      // the status and acknowledged alerts for 5 seconds
            if (k === 'ALL') { const i = SD_PAGES.indexOf(SD.page || sdAuto()); SD.page = SD_PAGES[(i + 1) % SD_PAGES.length]; return; }
            SD.page = SD.page === k ? null : k;
            SD.t = 0;
        }
        SDK.forEach(([k, Y, z]) => HOT.push({ id: 'ecam' + k + z, p: [15.12 - Y / 2400, Y < 520 ? (Y < 490 ? 1.1745 : 1.1733) : 1.1722, z], label: 'ECAM ' + k,
            act: () => { sdKey(k); SD.t = 0; }, state: () => (k === 'CLR' ? (SD.page ? 'manual: ' + SD.page : 'auto') : (SD.page === k ? 'SHOWN' : '')) }));

        // ---------------------------------------------------------------- ECAM warnings and cautions
        // Red warnings and amber cautions from our own systems, Airbus style: title in red / amber, what to do in cyan.
        // A new warning gives the repetitive chime, a new caution a single chime. ECAM CLR acknowledges (stops the
        // chime and takes the lines off the E/WD until the fault clears and comes back), RCL shows them again.
        // T.O CONFIG (ECAM panel) tests the take-off configuration: T.O CONFIG NORMAL or CONFIG warnings.
        const EC = { seen: new Set(), acked: new Set(), toTest: 0, toBad: [], apWas: false, apOffT: 0, rclUntil: 0, crc: null, list: [] };
        function ecConf() { return Math.round(num(V().flapsPositionRatio, 0) * 4); }       // 0, 1, 2, 3, 4 (FULL)
        function ecToProblems() {
            const v = V(), bad = [], c = ecConf();
            if (c < 1 || c > 3) bad.push(['CONFIG', 'FLAPS NOT IN T.O CONFIG', 'FLAPS..............SET']);
            if (num(v.airbrakesPosition, 0) > 0.05) bad.push(['CONFIG', 'SPD BRK NOT RETRACTED', 'SPD BRK.........RETRACT']);
            if (num(v.parkingBrake, 0) > 0.5) bad.push(['CONFIG', 'PARK BRK ON', 'PARK BRK...........OFF']);
            return bad;
        }
        function ecAlerts() {
            const v = V(), s = S.sw, out = [], gnd = onGround(), run = [eOn(0), eOn(1)], anyRun = run[0] || run[1];
            const thr = num(v.throttle, 0), agl = num(v.haglFeet, 0);
            const W2 = (c, id, title, lines, page) => { if (c) out.push({ id, lvl: 2, title, lines: lines || [], page }); };
            const W1 = (c, id, title, lines, page) => { if (c) out.push({ id, lvl: 1, title, lines: lines || [], page }); };
            if (!power.dc) return out;
            // ---- warnings
            if (gnd && anyRun && thr > 0.6) ecToProblems().forEach((b, i) => W2(true, 'cfg' + i + b[1], b[0] + ' ' + b[1], [b[2]], 'F/CTL'));
            if (EC.toTest && performance.now() - EC.toTest < 15000) EC.toBad.forEach((b, i) => W2(true, 'toc' + i + b[1], b[0] + ' ' + b[1], [b[2]], 'F/CTL'));
            W2(!gnd && agl < 750 && num(v.gearPosition, 0) > 0.5 && (ecConf() >= 3 || (thr < 0.15 && agl < 500)), 'gear', 'L/G GEAR NOT DOWN', ['L/G LEVER..........DOWN'], 'WHEEL');
            W2(EC.apOffT && performance.now() - EC.apOffT < 6000, 'apoff', 'AUTO FLT AP OFF', [], null);
            // ---- cautions
            [0, 1].forEach(k => {
                const n = k + 1;
                W1(!gnd && !run[k], 'engoff' + n, 'ENG ' + n + ' SHUT DOWN', ['LAND ASAP'], 'ENG');
                if (!run[k]) return;
                W1(!(k ? s.gen2 : s.gen1), 'gen' + n, 'ELEC GEN ' + n + ' OFF', ['GEN ' + n + '........OFF THEN ON'], 'ELEC');
                W1(!(k ? s.bleed2 : s.bleed1), 'bleed' + n, 'AIR ENG ' + n + ' BLEED OFF', ['ENG ' + n + ' BLEED........ON'], 'BLEED');
                W1(!(k ? s.pack2 : s.pack1), 'pack' + n, 'AIR PACK ' + n + ' OFF', ['PACK ' + n + '..............ON'], 'BLEED');
                W1(!(k ? s.pumpsR : s.pumpsL), 'pumps' + n, 'FUEL ' + (k ? 'R' : 'L') + ' TK PUMPS LO PR', [(k ? 'R' : 'L') + ' TK PUMPS........ON'], 'FUEL');
                W1(!(k ? s.hyd2 : s.hyd1), 'hydp' + n, 'HYD ' + (k ? 'Y' : 'G') + ' ENG ' + n + ' PUMP LO PR', ['ENG ' + n + ' PUMP..........ON'], 'HYD');
            });
            if (anyRun) {
                let h = null; try { h = hydState(); } catch (e) { /* ignore */ }
                if (h) { W1(!h.g, 'hydg', 'HYD G SYS LO PR', [], 'HYD'); W1(!h.y, 'hydy', 'HYD Y SYS LO PR', [], 'HYD'); W1(power.ac && !h.b, 'hydb', 'HYD B SYS LO PR', ['BLUE ELEC PUMP......ON'], 'HYD'); }
                [0, 1, 2].forEach(k => W1(!s.adr[k], 'adr' + k, 'NAV ADR ' + (k + 1) + ' FAULT', ['ADR ' + (k + 1) + '..............OFF'], null));
                W1(!s.bat1 || !s.bat2, 'bat', 'ELEC BAT ' + (!s.bat1 ? '1' : '2') + ' OFF', ['BAT ' + (!s.bat1 ? '1' : '2') + '...............AUTO'], 'ELEC');
            }
            W1(!power.ac && !gnd, 'emer', 'ELEC EMER CONFIG', ['LAND ASAP', 'GEN 1+2....OFF THEN ON'], 'ELEC');
            W1(!gnd && [0, 1, 2].some(k => s.adirs[k] === 'OFF'), 'irs', 'NAV IR NOT ALIGNED', [], null);
            W1(!gnd && num(v.airbrakesPosition, 0) > 0.5 && thr > 0.5, 'spdbrk', 'F/CTL SPD BRK STILL OUT', ['SPD BRK.........RETRACT'], 'F/CTL');
            let fob = 99999; try { fob = sdFob(); } catch (e) { /* ignore */ }
            W1(fob < 1500, 'lofuel', 'FUEL L+R WING TK LO LVL', ['FUEL X FEED..........ON'], 'FUEL');
            return out;
        }
        // memos that only we know about (GeoFS's ECAM has its own for seat belts, lights, ...)
        function ecMemos() {
            const v = V(), out = [], gnd = onGround(), now = performance.now();
            if (EC.toTest && now - EC.toTest < 15000 && !EC.toBad.length) out.push(['T.O CONFIG NORMAL', 'g']);
            if (num(v.airbrakesArmed, 0) > 0.5) out.push(['GND SPLRS ARMED', 'g']);
            if (!gnd && num(v.airbrakesPosition, 0) > 0.05) out.push(['SPEED BRK', num(v.throttle, 0) > 0.5 ? 'a' : 'g']);
            if (!gnd && !S.sw.strobe) out.push(['STROBE LT OFF', 'g']);
            if (num(v.parkingBrake, 0) > 0.5) out.push(['PARK BRK', gnd ? 'g' : 'a']);
            if (S.sw.yelPump) out.push(['HYD Y ELEC PUMP', 'g']);
            if (S.sw.xfeed) out.push(['FUEL X FEED', 'g']);
            if (S.sw.ramAir) out.push(['RAM AIR ON', 'g']);
            if (S.sw.wingAI) out.push(['WING A.ICE', 'g']);
            if (S.sw.eng1AI || S.sw.eng2AI) out.push(['ENG A.ICE', 'g']);
            return out;
        }
        // ---- chimes, made with WebAudio (no sound files)
        let ecAc = null;
        function ecAudio() { if (!ecAc) { try { ecAc = new (W.AudioContext || W.webkitAudioContext)(); } catch (e) { ecAc = null; } } if (ecAc && ecAc.state === 'suspended') ecAc.resume().catch(() => {}); return ecAc; }
        function ecTone(f, t0, dur, vol) {
            const ac = ecAudio(); if (!ac) return;
            const o = ac.createOscillator(), g = ac.createGain(), o2 = ac.createOscillator(), g2 = ac.createGain();
            o.type = 'sine'; o.frequency.value = f; o2.type = 'sine'; o2.frequency.value = f * 2.01;
            const t = ac.currentTime + t0;
            g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
            g2.gain.setValueAtTime(0.0001, t); g2.gain.exponentialRampToValueAtTime(vol * 0.25, t + 0.01); g2.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.6);
            o.connect(g).connect(ac.destination); o2.connect(g2).connect(ac.destination);
            o.start(t); o2.start(t); o.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
        }
        const ecChime = () => { if (opt.ecamSnd) ecTone(880, 0, 1.1, 0.18); };
        function ecCrc(on) {          // repetitive chime for warnings, until acknowledged or gone
            if (on && !EC.crc && opt.ecamSnd) { const beat = () => { ecTone(1046, 0, 0.32, 0.16); ecTone(784, 0.18, 0.32, 0.13); }; beat(); EC.crc = setInterval(beat, 600); }
            if (!on && EC.crc) { clearInterval(EC.crc); EC.crc = null; }
        }
        function ecCavalry() { if (!opt.ecamSnd) return; for (let i = 0; i < 8; i++) ecTone(i % 2 ? 1320 : 1660, i * 0.16, 0.14, 0.12); }
        function ecTick() {
            if (!active()) { ecCrc(false); EC.list = []; return; }
            // autopilot disconnect: red AP OFF and the cavalry charge
            let ap = false; try { ap = !!G().autopilot.on; } catch (e) { /* ignore */ }
            if (EC.apWas && !ap) { EC.apOffT = performance.now(); EC.acked.delete('apoff'); EC.seen.delete('apoff'); ecCavalry(); }
            EC.apWas = ap;
            const al = ecAlerts(), ids = new Set(al.map(a => a.id));
            [...EC.seen].forEach(id => { if (!ids.has(id)) { EC.seen.delete(id); EC.acked.delete(id); } });   // cleared faults can come back
            let newWarn = false, newCaut = false;
            al.forEach(a => { if (!EC.seen.has(a.id)) { EC.seen.add(a.id); if (a.id !== 'apoff') { if (a.lvl === 2) newWarn = true; else newCaut = true; } } });
            if (newCaut && !newWarn) ecChime();
            const warnOpen = al.some(a => a.lvl === 2 && a.id !== 'apoff' && !EC.acked.has(a.id));
            ecCrc(warnOpen);
            EC.list = al;
        }
        function ecLines() {          // lines for the E/WD memo area: warnings first, then cautions, then our memos
            const rcl = performance.now() < EC.rclUntil, out = [];
            const shown = EC.list.filter(a => rcl || !EC.acked.has(a.id)).sort((a, b) => b.lvl - a.lvl);
            shown.forEach((a, i) => { out.push([a.title, a.lvl === 2 ? 'r' : 'a']); if (i < 2) a.lines.forEach(l => out.push(['  ' + l, 'c'])); });
            if (rcl && !EC.list.length) out.push(['NORMAL', 'g']);
            const M = ecamMemo(), own = new Set();
            if (M) [...(M.left || []), ...(M.right || [])].forEach(it => { if (!it.__kxDyn) own.add(String(it.text).trim().toUpperCase()); });
            return out.concat(ecMemos().filter(([t]) => !own.has(t.toUpperCase())));
        }
        function ecClr() {            // ECAM CLR: acknowledge what is shown; returns true when it did something
            const open = EC.list.filter(a => !EC.acked.has(a.id));
            if (!open.length) return false;
            const top = open.some(a => a.lvl === 2) ? open.filter(a => a.lvl === 2) : open;
            top.forEach(a => EC.acked.add(a.id));
            if (!EC.list.some(a => a.lvl === 2 && a.id !== 'apoff' && !EC.acked.has(a.id))) ecCrc(false);
            return true;
        }
        function ecToConfig() {
            if (!power.dc) return;
            EC.toTest = performance.now(); EC.toBad = onGround() ? ecToProblems() : [];
            [...EC.seen].forEach(id => { if (/^toc/.test(id)) { EC.seen.delete(id); EC.acked.delete(id); } });
        }
        // T.O CONFIG key on the ECAM control panel (pedestal top view 651, 424)
        HOT.push({ id: 'ecamToConfig', p: [15.12 - 424 / 2400, 1.1747, 651 / 2400 - 0.30], label: 'ECAM T.O CONFIG', act: ecToConfig,
            state: () => (EC.toTest && performance.now() - EC.toTest < 15000 ? (EC.toBad.length ? EC.toBad.length + ' CONFIG' : 'NORMAL') : '') });
        function sdAuto() {
            const now = performance.now(), v = V();
            { const al = EC.list.find(a => a.page && !EC.acked.has(a.id)); if (al) return al.page; }   // the page of an open warning / caution
            if (S.apu.starting || (S.apu.avail && now - (S.apu.availT || 0) < 10000)) return 'APU';
            if (S.eng.some(e => e.ph === 'start' || e.starting)) return 'ENG';
            const run = eOn(0) || eOn(1), ground = onGround(), agl = num(v.haglFeet, 0);
            // take-off: from take-off thrust on the runway until 1500 ft, the ENG page
            if (run && ground && num(v.throttle, 0) > 0.7) SD.toUntil = now + 1e9;
            if (!ground && agl > 1500) SD.toUntil = 0;
            if (SD.toUntil && now < SD.toUntil) return 'ENG';
            // flight control check on the ground after engine start: F/CTL for 20 s once a control moves beyond a quarter
            if (run && ground) {
                try { const c = W.controls || controls; if (Math.abs(c.roll) > 0.25 || Math.abs(c.pitch) > 0.25 || Math.abs(c.yaw) > 0.25) SD.fctlUntil = now + 20000; } catch (e) { /* ignore */ }
                if (SD.fctlUntil && now < SD.fctlUntil) return 'F/CTL';
            }
            if (!ground) {
                // approach: with the landing gear down (below 16 000 ft) the WHEEL page comes up and stays through touchdown
                const v = V(), gearDn = num(v.gearPosition, 1) < 0.5 || num(v.gearTarget, 1) < 0.5;
                return gearDn && num(v.altitude, 0) < 16000 ? 'WHEEL' : 'CRUISE';
            }
            return (eOn(0) || eOn(1)) ? 'WHEEL' : 'DOOR';
        }
        function sdCorner(x, y) {
            const r = x * 1.9 / 4096 - 0.95, u = 5.34 - y * 0.94 / 2026;
            return [0, 1, 2].map(j => [0, 0, 1][j] * r + MAIN_U[j] * u + MAIN_N[j] * SD_D);
        }
        function sdBuild() {
            const C = CZ(), sc = G().api.viewer.scene;
            const [x0, y0, x1, y1] = SD_RECT, P = [sdCorner(x0, y0), sdCorner(x1, y0), sdCorner(x1, y1), sdCorner(x0, y1)];
            const flat = [].concat(...P);
            for (let k = 0; k < 2; k++) { const c = document.createElement('canvas'); c.width = SD_W; c.height = SD_H; SD.cv[k] = c; }
            sdDraw(SD.cv[0]);
            const geom = new C.Geometry({
                attributes: {
                    position: new C.GeometryAttribute({ componentDatatype: C.ComponentDatatype.DOUBLE, componentsPerAttribute: 3, values: new Float64Array(flat) }),
                    st: new C.GeometryAttribute({ componentDatatype: C.ComponentDatatype.FLOAT, componentsPerAttribute: 2, values: new Float32Array([0, 1, 1, 1, 1, 0, 0, 0]) })
                },
                indices: new Uint16Array([0, 1, 2, 0, 2, 3]), primitiveType: C.PrimitiveType.TRIANGLES,
                boundingSphere: C.BoundingSphere.fromVertices(flat)
            });
            SD.mat = C.Material.fromType('Image', { image: SD.cv[0] });
            SD.prim = sc.primitives.add(new C.Primitive({
                geometryInstances: new C.GeometryInstance({ geometry: geom }),
                appearance: new C.MaterialAppearance({ material: SD.mat, flat: true, faceForward: true, translucent: false, closed: false }),
                asynchronous: false, modelMatrix: C.Matrix4.clone(modelMat())
            }));
            SD.model = cockpitModel();
        }
        function sdTick() {
            const ok = active() && inCockpit() && power.ac && !!modelMat();
            if (!ok) { if (SD.prim) SD.prim.show = false; return; }
            if (!SD.prim || SD.model !== cockpitModel()) {
                if (SD.prim) { try { G().api.viewer.scene.primitives.remove(SD.prim); } catch (e) { /* ignore */ } SD.prim = null; }
                sdBuild();
            }
            const C = CZ(); C.Matrix4.clone(modelMat(), SD.prim.modelMatrix); SD.prim.show = true;
            const now = performance.now();
            // about 30 times a second: redraw the canvas and copy it into the texture the material already has (a new
            // texture per frame would be slow); until that texture exists, fall back to swapping canvases
            if (now - SD.t > (FOCUS.on ? 66 : 33)) {
                SD.t = now;
                const tex = SD.mat && SD.mat._textures && SD.mat._textures.image;
                if (tex && tex.copyFrom && tex.width === SD.cv[0].width && tex.height === SD.cv[0].height) {
                    sdDraw(SD.cv[0]);
                    try { tex.copyFrom({ source: SD.cv[0] }); } catch (e) { SD.mat.uniforms.image = SD.cv[0]; }
                } else if (now - (SD.tSwap || 0) > 250) { SD.tSwap = now; SD.flip ^= 1; sdDraw(SD.cv[SD.flip]); SD.mat.uniforms.image = SD.cv[SD.flip]; }
            }
        }

        // ---------------------------------------------------------------- MCDU (pedestal)
        // Both MCDU screens get an own display, like the lower ECAM: a canvas on a quad over the screen glass, drawn in
        // Airbus style (24 columns, 14 lines: title, six label / data pairs next to the line select keys, scratchpad).
        // Every MCDU key in the 3D cockpit is a click point. After a click that MCDU also takes the keyboard (letters,
        // digits, / . - +, space, Backspace = CLR, arrows = slew keys) until you click elsewhere or press Esc.
        // Measured on the model (pedestal top view): screen 164..398 x 269..490, MCDU 2 lies 882 further right.
        const MC_SCR = [164, 269, 398, 490], MC_DX = 882, MC_W = 480, MC_H = 454;
        const mcH = Y => 1.1809 - 6.88e-5 * (Y - 280) + 0.0006;           // height of the screen glass
        const mcK = Y => 1.1680 - 6.9e-5 * (Y - 520) + 0.003;             // height of the key tops
        const mcP = (X, Y, h) => [15.12 - Y / 2400, h, X / 2400 - 0.30];
        // pedestal Y of each of the 14 lines: title, label / data for LSK 1..6 (keys at 316 + 30 k), scratchpad
        const MC_ROWY = [283].concat(...[0, 1, 2, 3, 4, 5].map(k => [303 + 30 * k, 316 + 30 * k]), [482]);
        const MC_SPECIAL = { 'RAD~NAV': 'RADNAV', 'FUEL~PRED': 'FUEL', 'SEC~F-PLN': 'SEC', 'ATC~COMM': 'ATC', 'MCDU~MENU': 'MENU', 'AIR~PORT': 'AIRPORT', 'OVFY~Δ': 'OVFY', 'F-PLN': 'FPLN' };
        const FM = {
            from: '', to: '', altn: '', flt: '', ci: null, crz: null, crzT: null, tropo: null,
            zfw: null, zfwcg: null, block: null, taxi: null,
            v1: null, vr: null, v2: null, flaps: null, ths: '', flex: null, transAlt: null, thrRed: null, acc: null, eoAcc: null,
            qnh: null, appT: null, wind: '', vapp: null, baro: null, radio: null, ldgConf: 'FULL', transFL: null, ph: 0, wasAir: false
        };
        const MC = [0, 1].map(i => ({ i, page: 'STATUS', sub: 0, sp: '', msg: '', brt: 1, cv: null, mat: null, prim: null, model: null, t: 0, ver: 0 }));
        const MCK = { kbd: -1 };
        W.__kxFM = FM;                                                     // the FM data, for other parts of the cockpit later

        // ---- values from GeoFS and the other addons
        function mcGw() {               // gross weight in tonnes: zero fuel weight (INIT B, else GeoFS Physics weight factor) + fuel on board
            if (FM.zfw != null) return FM.zfw + sdFob() / 1000;
            let wm = 1; try { const X = null; if (X && isFinite(X.mult) && X.mult > 0) wm = X.mult; } catch (e) { /* ignore */ }
            return (48700 * wm + sdFob()) / 1000;
        }
        function mcZfwSug() { let wm = 1; try { const X = null; if (X && isFinite(X.mult) && X.mult > 0) wm = X.mult; } catch (e) { /* ignore */ } return 48.7 * wm; }
        const mcTaxi = () => (FM.taxi != null ? FM.taxi : 0.2);
        function mcTow() { return FM.zfw != null && FM.block != null ? FM.zfw + FM.block - mcTaxi() : mcGw(); }
        // speeds (kt) from a weight in tonnes: rules of thumb for the A320, not the real FM tables
        const mcF = t => Math.round(t + 76), mcS = t => Math.round(t + 117), mcO = t => Math.round(2 * t + 85);
        function mcVsug(t) { const c = FM.flaps || 1, v2 = Math.round(135 + (t - 60) * 1.6 - [0, 0, 4, 7][c]); return { v2, vr: v2 - 4, v1: v2 - 6 }; }
        const mcVls = t => Math.round(0.75 * t + 80 + (FM.ldgConf === 'FULL' ? 0 : 4));
        const mcIsa = fl => Math.max(-56.5, 15 - 1.98 * fl / 10);
        const mcTrans = () => (FM.transAlt != null ? FM.transAlt : /^EH/.test(FM.from) ? 3000 : 5000);
        function mcFpl() { try { return (G().flightPlan && G().flightPlan.waypointArray) || []; } catch (e) { return []; } }
        // waypoint altitudes in GeoFS's plan can be numbers or text such as "FL120"
        function altFt(a) { if (a == null || a === '') return 0; if (typeof a === 'number') return a > 0 ? a : 0; const t = String(a).trim().toUpperCase(); const r = /^FL\s*(\d+)$/.exec(t); return r ? +r[1] * 100 : (parseFloat(t) > 0 ? parseFloat(t) : 0); }
        // ---- editing GeoFS's flight plan from the MCDU: points from GeoFS's own fixes, navaids and airports
        let NAVX = null, wpSeq = 0;
        function navByIdent(id) {
            if (!NAVX) {
                const mp = new Map();
                try { const n = G().nav.navaids; for (const k in n) { const a = n[k]; if (!a || !a.ident) continue; const key = String(a.ident).toUpperCase(); if (!mp.has(key)) mp.set(key, []); mp.get(key).push(a); } } catch (e) { /* ignore */ }
                if (mp.size) NAVX = mp; else return [];
            }
            return NAVX.get(id) || [];
        }
        function findPoint(id, near) {
            const c = [];
            try { const f = G().nav.fixes; if (!f) G().nav.loadFixes(); else (f[id] || []).forEach(q => c.push({ ident: id, p: [+q[0], +q[1]] })); } catch (e) { /* ignore */ }
            navByIdent(id).forEach(a => c.push({ ident: id, p: [+a.lat, +a.lon] }));
            const ap = apt(id); if (ap) c.push({ ident: id, p: ap });
            const ok = c.filter(x => isFinite(x.p[0]) && isFinite(x.p[1])); if (!ok.length) return null;
            const ref = near || [num(V().latitude, 0), num(V().longitude, 0)];
            ok.sort((a, b) => gcNm(ref, a.p) - gcNm(ref, b.p)); return ok[0];
        }
        function fpEdit(fn) { try { const fp = G().flightPlan; const r = fn(fp, fp.waypointArray); fp.refreshWaypoints(); return r === undefined ? true : r; } catch (e) { console.warn('[A320 Systems] F-PLN edit:', e && e.message); return false; } }
        const newWp = (pt, type) => ({ id: 'kx' + Date.now().toString(36) + (wpSeq++), ident: pt.ident, lat: pt.p[0], lon: pt.p[1], type: type || 'FIX', distance: '', track: '', alt: '', spd: '' });
        // FROM / TO of INIT as departure and destination of GeoFS's plan
        function fpSetEnds() {
            const a = apt(FM.from), b = apt(FM.to); if (!a || !b) return;
            fpEdit((fp, arr) => {
                const d = arr.length && arr[0].type === 'DPT' ? arr[0] : null;
                if (d) Object.assign(d, { ident: FM.from, lat: a[0], lon: a[1] }); else arr.unshift(Object.assign(newWp({ ident: FM.from, p: a }, 'DPT'), { alt: 0 }));
                const e = arr.length > 1 && arr[arr.length - 1].type === 'DST' ? arr[arr.length - 1] : null;
                if (e) Object.assign(e, { ident: FM.to, lat: b[0], lon: b[1] }); else arr.push(Object.assign(newWp({ ident: FM.to, p: b }, 'DST'), { alt: 0 }));
            });
        }
        // airports from GeoFS's own list (ICAO -> [lat, lon]); null when GeoFS doesn't know it
        function apt(id) { try { const a = G().mainAirportList; const p = a && a[id]; return p && isFinite(+p[0]) ? [+p[0], +p[1]] : null; } catch (e) { return null; } }
        const aptKnown = id => { try { return !G().mainAirportList || !!apt(id); } catch (e) { return true; } };
        const RAD = Math.PI / 180;
        function gcNm(a, b) { const f1 = a[0] * RAD, f2 = b[0] * RAD, dl = (b[1] - a[1]) * RAD; const h = Math.sin((f2 - f1) / 2) ** 2 + Math.cos(f1) * Math.cos(f2) * Math.sin(dl / 2) ** 2; return 2 * 3440.065 * Math.asin(Math.min(1, Math.sqrt(h))); }
        function gcCrs(a, b) { const f1 = a[0] * RAD, f2 = b[0] * RAD, dl = (b[1] - a[1]) * RAD; return (Math.atan2(Math.sin(dl) * Math.cos(f2), Math.cos(f1) * Math.sin(f2) - Math.sin(f1) * Math.cos(f2) * Math.cos(dl)) / RAD + 360) % 360; }
        // the route: GeoFS's flight plan, with the FROM / TO airports of INIT added at the ends when they are missing
        function mcRoute() {
            let fp = null; try { fp = G().flightPlan; } catch (e) { /* ignore */ }
            const arr = mcFpl(), list = [];
            arr.forEach(w => { if (w && isFinite(+w.lat) && isFinite(+w.lon)) list.push({ ident: String(w.ident || w.id || 'WPT').toUpperCase().slice(0, 7), p: [+w.lat, +w.lon], alt: altFt(w.alt), spd: +w.spd || 0, src: w }); });
            const A = id => { const q = apt(id); return q ? { ident: id, p: q, alt: 0, spd: 0, apt: true } : null; };
            let act = list.findIndex(x => fp && x.src === fp.trackedWaypoint);
            if (FM.from) { const a = A(FM.from); if (a && (!list.length || list[0].ident !== FM.from)) { list.unshift(a); if (act >= 0) act++; } }
            if (FM.to) { const a = A(FM.to); if (a && (!list.length || list[list.length - 1].ident !== FM.to)) list.push(a); }
            for (let i = 1; i < list.length; i++) { list[i].dist = gcNm(list[i - 1].p, list[i].p); list[i].crs = gcCrs(list[i - 1].p, list[i].p); }
            if (act < 0) act = list.length > 1 ? 1 : 0;
            const v = V(), me = [num(v.latitude, NaN), num(v.longitude, NaN)], air = !onGround() && isFinite(me[0]);
            // distance to go to every point: on the ground the whole route, in the air from the aircraft via the active point
            let d = 0;
            list.forEach((x, i) => {
                if (air) { if (i < act) { x.togo = null; return; } d += i === act ? gcNm(me, x.p) : x.dist; }
                else d += i ? x.dist : 0;
                x.togo = d;
            });
            return { list, act, air, total: d };
        }
        // trip fuel (t) and time (h) for a distance: from the actual fuel flow and ground speed in cruise, otherwise
        // planning values for the A320neo (about 5.3 kg/nm at 430 kt, plus 0.4 t for climb and approach on the ground)
        function mcTrip(nm, air) {
            const v = V(), gs = num(v.groundSpeedKnt, 0), ff = num(v.FF1, 0) + num(v.FF2, 0);
            const cruise = air && gs > 250 && ff > 500;
            const kgnm = cruise ? ff / gs : 5.3, spd = air && gs > 150 ? gs : 430;
            return { t: (nm * kgnm + (air ? 0 : 400)) / 1000, h: nm / spd + (air ? 0 : 0.25) };
        }
        const hhmm = h => { const mm = Math.max(0, Math.round(h * 60)); return String(Math.floor(mm / 60) % 100).padStart(2, '0') + String(mm % 60).padStart(2, '0'); };
        const utcAt = h => { const d = new Date(Date.now() + h * 3600e3); return String(d.getUTCHours()).padStart(2, '0') + String(d.getUTCMinutes()).padStart(2, '0'); };
        function mcFuel() {         // the fuel picture for FUEL PRED and INIT B
            const r = mcRoute(), dest = FM.to && r.list.length && r.list[r.list.length - 1].ident === FM.to ? r.list[r.list.length - 1] : null;
            const fob = sdFob() / 1000;
            if (!dest) return { r, fob, dest: null };
            const trip = mcTrip(dest.togo, r.air), rsv = trip.t * 0.05, fin = 1.1;
            let alt = null; const ap = FM.altn && apt(FM.altn);
            if (ap) { const nm = gcNm(dest.p, ap), t = (nm * 5.5 + 300) / 1000; alt = { nm, t, h: nm / 320 + 0.1 }; }
            const efob = fob - trip.t, extra = efob - rsv - fin - (alt ? alt.t : 0);
            return { r, fob, dest, trip, rsv, fin, alt, efob, extra };
        }
        const altTxt = a => (a >= mcTrans() ? 'FL' + String(Math.round(a / 100)).padStart(3, '0') : String(Math.round(a)).padStart(5, ' '));
        // flight phase (index into MC_PH): sticky, follows take-off, climb, cruise, descent and approach
        const MC_PH = ['TAKE OFF', 'CLB', 'CRZ', 'DES', 'APPR', 'GO AROUND'];
        function mcPhaseTick() {
            const v = V(), gnd = onGround(), agl = num(v.haglFeet, 0), alt = num(v.altitude, 0), vs = num(v.verticalSpeed, 0);
            if (gnd) { if (FM.wasAir && num(v.groundSpeedKnt, 0) < 40) { FM.ph = 0; FM.wasAir = false; } else if (!FM.wasAir) FM.ph = 0; return; }
            FM.wasAir = true;
            const gearDn = num(v.gearPosition, 1) < 0.5 || num(v.gearTarget, 1) < 0.5;
            const accAgl = FM.acc != null ? FM.acc : 1500;
            if (FM.ph === 0 && agl < accAgl && vs > -200) return;
            if (FM.ph === 4 && vs > 1200 && num(v.throttle, 0) > 0.8) { FM.ph = 5; return; }
            if (FM.ph === 5 && agl < accAgl + 1000) return;
            if (gearDn && agl < 6000 && vs < 300) { FM.ph = 4; return; }
            if (FM.crz != null && Math.abs(alt - FM.crz * 100) < 600) { FM.ph = 2; return; }
            if (vs > 400) FM.ph = 1; else if (vs < -400 && FM.ph !== 4) FM.ph = 3; else if (FM.ph === 0) FM.ph = 1;
        }

        // ---- input
        const MSG = { fmt: 'FORMAT ERROR', na: 'NOT ALLOWED', rng: 'ENTRY OUT OF RANGE' };
        const isClr = sp => sp === 'CLR';
        function mcType(m, ch) { if (m.msg) m.msg = ''; if (m.sp === 'CLR') m.sp = ''; if (m.sp.length < 22) m.sp += ch; }
        function mcClr(m, all) {
            if (m.msg) { m.msg = ''; return; }
            if (all) { m.sp = ''; return; }
            if (m.sp === '') { m.sp = 'CLR'; return; }
            m.sp = m.sp === 'CLR' ? '' : m.sp.slice(0, -1);
        }
        function mcKey(i, k) {
            const m = MC[i]; m.t = 0; MCK.kbd = i; MCK.kbdT = performance.now();
            if (!power.ac) return;
            if (/^[A-Z0-9]$/.test(k) || k === '/' || k === '.') return mcType(m, k);
            if (k === 'SP') return mcType(m, ' ');
            if (k === 'OVFY') return mcType(m, 'Δ');
            if (k === '+/-') { const l = m.sp.slice(-1); if (l === '-') m.sp = m.sp.slice(0, -1) + '+'; else if (l === '+') m.sp = m.sp.slice(0, -1) + '-'; else mcType(m, '-'); return; }
            if (k === 'CLR') return mcClr(m, false);
            if (k === 'BRT') { m.brt = Math.min(1, m.brt + 0.15); return; }
            if (k === 'DIM') { m.brt = Math.max(0.25, m.brt - 0.15); return; }
            if (k === 'LEFT' || k === 'RIGHT') { const pg = mcPage(m); if (pg.next) pg.next(m, k === 'RIGHT' ? 1 : -1); return; }
            if (k === 'UP' || k === 'DOWN') { const pg = mcPage(m); if (pg.scroll) pg.scroll(m, k === 'UP' ? 1 : -1); return; }
            if (/^[LR][1-6]$/.test(k)) {
                const pg = mcPage(m), f = pg.act && pg.act[k];
                if (!f) { if (m.sp) m.msg = MSG.na; return; }
                const r = f(m, m.sp.trim());
                if (r === true) m.sp = '';
                else if (r && typeof r === 'object' && r.sp != null) { m.sp = String(r.sp); }
                else if (typeof r === 'string') m.msg = r;
                return;
            }
            const go = { DATA: 'STATUS', INIT: 'INIT', PERF: 'PERF', MENU: 'MENU', DIR: 'DIR', PROG: 'PROG', FPLN: 'FPLN', RADNAV: 'RADNAV', FUEL: 'FUEL', SEC: 'SEC', ATC: 'ATC', AIRPORT: 'AIRPORT' }[k];
            if (go) { m.page = go; m.sub = go === 'PERF' ? FM.ph : 0; }
        }
        // parse helpers: a number in a range, or an error message
        function pNum(s, lo, hi, dec) {
            if (!(dec ? /^\d{1,3}(\.\d)?$/ : /^\d+$/).test(s)) return MSG.fmt;
            const x = +s; return x < lo || x > hi ? MSG.rng : x;
        }
        const ERRS = new Set([MSG.fmt, MSG.na, MSG.rng, 'NOT IN DATA BASE']);
        const isErr = x => typeof x === 'string' && ERRS.has(x);
        // a plain field: CLR resets it (when allowed), an empty scratchpad copies the value or a suggestion into it
        function field(key, parse, opt2) {
            const o = opt2 || {};
            return (m, sp) => {
                if (!sp) { const s = o.sug ? o.sug() : FM[key]; return s != null && s !== '' ? { sp: o.show ? o.show(s) : s } : true; }
                if (isClr(sp)) { if (o.noClr) return MSG.na; FM[key] = null; if (o.after) o.after(); return true; }
                const x = parse(sp); if (isErr(x)) return x;
                FM[key] = x; if (o.after) o.after(); return true;
            };
        }

        // ---- pages: { title, tc, L:[[label, data]...6], R:[...], C:[...], act:{L1:fn...}, next:fn }
        // data: a string, or a list of [text, colour, small] pieces; '□' draws an amber box
        const BX = n => ['□'.repeat(n), 'A'];
        const cy = (x, s) => [String(x), 'C', !!s];
        const gr = (x, s) => [String(x), 'G', !!s];
        const wh = (x, s) => [String(x), 'W', !!s];
        const f1 = x => (x == null ? null : x.toFixed(1));
        function mcPage(m) {
            const v = V();
            switch (m.page) {
                case 'STATUS': {
                    const d = new Date(), mo = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
                    const d2 = new Date(d.getTime() + 27 * 864e5), dd = x => String(x.getUTCDate()).padStart(2, '0') + mo[x.getUTCMonth()];
                    return {
                        title: 'A320-251N', tc: 'G',
                        L: [['ENG', [gr('LEAP-1A26')]], ['ACTIVE NAV DATA BASE', [cy(dd(d) + '-' + dd(d2))]], ['SECOND NAV DATA BASE', [cy('NONE', true)]], null, ['CHG CODE', [cy('[  ]')]], ['IDLE/PERF', [gr('+0.0/+0.0')]]],
                        R: [null, [null, [gr('GEOFS01')]], null, null, null, ['SOFTWARE', [wh('STATUS/XLOAD>')]]],
                        act: {}
                    };
                }
                case 'MENU':
                    return {
                        title: 'MCDU MENU',
                        L: [[null, [gr('<FMGC')]], [null, [wh('<ATSU')]], [null, [wh('<AIDS')]], [null, [wh('<CFDS')]], null, null],
                        R: [null, null, null, null, null, ['SELECT', [wh('NAV B/UP>')]]],
                        act: { L1: () => { m.page = 'INIT'; m.sub = 0; return true; } }
                    };
                case 'INIT': return m.sub ? pageInitB(m) : pageInitA(m, v);
                case 'PERF': return pagePerf(m);
                case 'FPLN': case 'AIRPORT': return pageFpln(m);
                case 'DIR': return pageDir(m);
                case 'FUEL': return pageFuel(m);
                case 'PROG': return pageProg(m);
                default: {
                    const t = { DIR: 'DIR TO', PROG: 'PROG', FPLN: 'F-PLN', RADNAV: 'RADIO NAV', FUEL: 'FUEL PRED', SEC: 'SEC INDEX', ATC: 'ATC MENU', AIRPORT: 'F-PLN' }[m.page] || m.page;
                    return { title: t, L: [null, null, null, null, null, null], R: [null, null, null, null, null, null], C: [null, null, [null, [wh('NOT YET AVAILABLE', true)]], [null, [wh('IN THIS COCKPIT', true)]], null, null], act: {} };
                }
            }
        }
        function pageInitA(m, v) {
            const ft = FM.from ? [cy(FM.from + '/' + FM.to)] : [BX(4), wh('/'), BX(4)];
            const fa = FM.from && apt(FM.from), lat = fa ? fa[0] : num(v.latitude, NaN), lon = fa ? fa[1] : num(v.longitude, NaN);
            let ll = null;
            if (FM.from && isFinite(lat)) {
                const dm = (x, w, p, n) => { const a = Math.abs(x), d = Math.floor(a), mn = (a - d) * 60; return String(d).padStart(w, '0') + mn.toFixed(1).padStart(4, '0') + (x >= 0 ? p : n); };
                ll = [dm(lat, 2, 'N', 'S'), dm(lon, 3, 'E', 'W')];
            }
            const crz = FM.crz != null ? [cy('FL' + String(FM.crz).padStart(3, '0')), cy('/' + Math.round(FM.crzT != null ? FM.crzT : mcIsa(FM.crz)) + '°', FM.crzT == null)] : [BX(5), wh('/'), BX(3), wh('°')];
            return {
                title: 'INIT', arrows: true,
                L: [['CO RTE', [wh('----------')]], ['ALTN/CO RTE', [FM.altn ? cy(FM.altn) : wh('----'), wh('/---------')]], ['FLT NBR', FM.flt ? [cy(FM.flt)] : [BX(8)]],
                    ['LAT', [ll ? cy(ll[0]) : wh('----.-')]], ['COST INDEX', FM.ci != null ? [cy(FM.ci)] : [BX(3)]], ['CRZ FL/TEMP', crz]],
                R: [['FROM/TO', ft], ['INIT', [wh('REQUEST*', false)]], null, ['LONG', [ll ? cy(ll[1]) : wh('-----.--')]], null, ['TROPO', [cy(FM.tropo != null ? FM.tropo : 36090, FM.tropo == null)]]],
                act: {
                    R1: (m2, sp) => {
                        if (!sp) return FM.from ? { sp: FM.from + '/' + FM.to } : true;
                        if (isClr(sp)) return MSG.na;
                        const r = /^([A-Z]{4})\/([A-Z]{4})$/.exec(sp); if (!r) return MSG.fmt;
                        if (!aptKnown(r[1]) || !aptKnown(r[2])) return 'NOT IN DATA BASE';
                        FM.from = r[1]; FM.to = r[2]; fpSetEnds(); return true;
                    },
                    R2: (m2, sp) => {
                        if (sp) return MSG.na;
                        const ids = mcFpl().map(w => String((w && (w.ident || w.id || w.name)) || '').toUpperCase()).filter(s => /^[A-Z]{4}$/.test(s));
                        if (ids.length < 2) return 'NO F-PLN IN GEOFS';
                        FM.from = ids[0]; FM.to = ids[ids.length - 1]; return true;
                    },
                    L2: field('altn', s => (s === 'NONE' ? '' : !/^[A-Z]{4}$/.test(s) ? MSG.fmt : aptKnown(s) ? s : 'NOT IN DATA BASE')),
                    L3: field('flt', s => (/^[A-Z0-9]{1,8}$/.test(s) ? s : MSG.fmt)),
                    L5: field('ci', s => pNum(s, 0, 999)),
                    L6: (m2, sp) => {
                        if (!sp) return FM.crz != null ? { sp: 'FL' + FM.crz } : true;
                        if (isClr(sp)) { FM.crz = FM.crzT = null; return true; }
                        const r = /^(?:FL)?(\d{1,3})?(?:\/([+-]?\d{1,2}))?$/.exec(sp); if (!r || (r[1] == null && r[2] == null)) return MSG.fmt;
                        if (r[1] != null) { const fl = +r[1]; if (fl < 10 || fl > 398) return MSG.rng; FM.crz = fl; FM.crzT = null; }
                        if (r[2] != null) { if (FM.crz == null) return MSG.na; const t = +r[2]; if (t < -99 || t > 99) return MSG.rng; FM.crzT = t; }
                        return true;
                    },
                    R6: field('tropo', s => pNum(s, 1000, 60000)),
                    L4: (m2, sp) => (sp ? MSG.na : true), R4: (m2, sp) => (sp ? MSG.na : true), L1: (m2, sp) => (sp ? MSG.na : true)
                },
                next: m2 => { m2.sub = 1; }
            };
        }
        function pageInitB(m) {
            const tow = FM.zfw != null && FM.block != null ? FM.zfw + FM.block - mcTaxi() : null;
            const fu = mcFuel(), fx = fu.dest ? fu : null;
            const tripTxt = fx ? [gr(f1(fx.trip.t) + '/' + hhmm(fx.trip.h))] : [wh('---.-/----')];
            const altnTxt = fx && fx.alt ? [gr(f1(fx.alt.t) + '/' + hhmm(fx.alt.h))] : [wh('---.-/----')];
            const exTxt = fx && FM.block != null ? (() => { const ex = FM.block - mcTaxi() - fx.trip.t - fx.rsv - fx.fin - (fx.alt ? fx.alt.t : 0); return [[f1(ex) + '/' + hhmm(Math.max(0, ex) / 2.4), ex < 0 ? 'A' : 'G']]; })() : [wh('---.-/----')];
            const lwTxt = fx && tow != null ? [gr(f1(tow - fx.trip.t))] : [wh('---.-')];
            return {
                title: 'INIT', arrows: true,
                L: [['TAXI', [cy(mcTaxi().toFixed(1), FM.taxi == null)]], ['TRIP/TIME', tripTxt], ['RTE RSV/%', [fx ? gr(f1(fx.rsv)) : wh('---.-'), cy('/5.0', true)]],
                    ['ALTN/TIME', altnTxt], ['FINAL/TIME', [cy('1.1', true), cy('/0030', true)]], ['EXTRA/TIME', exTxt]],
                R: [['ZFW/ZFWCG', FM.zfw != null ? [cy(f1(FM.zfw)), cy('/' + f1(FM.zfwcg != null ? FM.zfwcg : 27.0), FM.zfwcg == null)] : [BX(2), wh('.'), BX(1), wh('/'), BX(2), wh('.'), BX(1)]],
                    ['BLOCK', FM.block != null ? [cy(f1(FM.block))] : [BX(2), wh('.'), BX(1)]], null,
                    ['TOW', tow != null ? [gr(f1(tow))] : [wh('---.-')]], ['LW', lwTxt], ['TRIP WIND', [cy('HD000', true)]]],
                act: {
                    L1: field('taxi', s => pNum(s, 0, 9.9, true), { sug: () => mcTaxi().toFixed(1) }),
                    R1: (m2, sp) => {
                        // empty scratchpad: the zero fuel weight from GeoFS (Physics weight) into the scratchpad
                        if (!sp) return { sp: (FM.zfw != null ? FM.zfw : mcZfwSug()).toFixed(1) + '/' + (FM.zfwcg != null ? FM.zfwcg : 27.0).toFixed(1) };
                        if (isClr(sp)) return MSG.na;
                        const r = /^(\d{1,3}(?:\.\d)?)?(?:\/(\d{1,2}(?:\.\d)?))?$/.exec(sp); if (!r || (r[1] == null && r[2] == null)) return MSG.fmt;
                        if (r[1] != null) { const z = +r[1]; if (z < 35 || z > 64.3) return MSG.rng; FM.zfw = z; }
                        if (r[2] != null) { if (FM.zfw == null) return MSG.na; const c = +r[2]; if (c < 8 || c > 50) return MSG.rng; FM.zfwcg = c; }
                        return true;
                    },
                    // empty scratchpad: the fuel on board (GeoFS Flights fuel system) into the scratchpad
                    R2: field('block', s => pNum(s, 0.1, 40, true), { sug: () => (FM.block != null ? FM.block : sdFob() / 1000).toFixed(1), noClr: true }),
                    R6: (m2, sp) => (sp ? MSG.na : true)
                },
                next: m2 => { m2.sub = 0; }
            };
        }
        function pagePerf(m) {
            const ph = Math.max(0, Math.min(5, m.sub)), act = ph === FM.ph, tc = act ? 'G' : 'W';
            const prev = ph > 0 ? ['PREV', [wh('<PHASE')]] : null, next = ph < 5 ? ['NEXT', [wh('PHASE>')]] : null;
            const base = { title: MC_PH[ph], tc, act: {}, next: (m2, d) => { m2.sub = Math.max(0, Math.min(5, m2.sub + d)); } };
            base.act.L6 = (m2, sp) => { if (sp) return MSG.na; if (ph > 0) m2.sub = ph - 1; return true; };
            base.act.R6 = (m2, sp) => { if (sp) return MSG.na; if (ph < 5) m2.sub = ph + 1; return true; };
            const thr = ['THR RED/ACC', [cy(FM.thrRed != null ? FM.thrRed : 1500, FM.thrRed == null), cy('/' + (FM.acc != null ? FM.acc : 1500), FM.acc == null)]];
            const thrAct = (m2, sp) => {
                if (!sp) return { sp: (FM.thrRed != null ? FM.thrRed : 1500) + '/' + (FM.acc != null ? FM.acc : 1500) };
                if (isClr(sp)) { FM.thrRed = FM.acc = null; return true; }
                const r = /^(\d{3,5})?(?:\/(\d{3,5}))?$/.exec(sp); if (!r || (r[1] == null && r[2] == null)) return MSG.fmt;
                const a = r[1] != null ? +r[1] : (FM.thrRed != null ? FM.thrRed : 1500), b = r[2] != null ? +r[2] : (FM.acc != null ? FM.acc : 1500);
                if (a < 400 || b < 400 || a > 9990 || b > 9990 || b < a) return MSG.rng;
                FM.thrRed = a; FM.acc = b; return true;
            };
            const eo = ['ENG OUT ACC', [cy(FM.eoAcc != null ? FM.eoAcc : 1500, FM.eoAcc == null)]];
            const tow = mcTow(), gw = mcGw();
            if (ph === 0) {
                const sg = mcVsug(tow);
                const vf = (k, lab) => [lab, FM[k] != null ? [cy(FM[k])] : [BX(3)]];
                const vAct = k => (m2, sp) => {
                    if (!sp) return { sp: FM[k] != null ? FM[k] : sg[k] };       // empty: the value, or the estimate for this weight
                    if (isClr(sp)) { FM[k] = null; return true; }
                    const x = pNum(sp, 90, 200); if (isErr(x)) return x;
                    const t = Object.assign({ v1: FM.v1, vr: FM.vr, v2: FM.v2 }, { [k]: x });
                    if ((t.v1 != null && t.vr != null && t.v1 > t.vr) || (t.vr != null && t.v2 != null && t.vr > t.v2) || (t.v1 != null && t.v2 != null && t.v1 > t.v2)) { FM[k] = x; return 'V1/VR/V2 DISAGREE'; }
                    FM[k] = x; return true;
                };
                const fl = FM.flaps != null ? [cy(FM.flaps), cy('/' + (FM.ths || '    '))] : [cy('[ ]'), cy('/[   ]')];
                return Object.assign(base, {
                    L: [vf('v1', 'V1'), vf('vr', 'VR'), vf('v2', 'V2'), ['TRANS ALT', [cy(mcTrans(), FM.transAlt == null)]], thr, null],
                    C: [['FLP RETR', [wh('F='), gr(mcF(tow))]], ['SLT RETR', [wh('S='), gr(mcS(tow))]], ['CLEAN', [wh('O='), gr(mcO(tow))]], null, null, null],
                    R: [['RWY', [gr('--')]], ['TO SHIFT', [cy('[M][   ]', true)]], ['FLAPS/THS', fl], ['FLEX TO TEMP', FM.flex != null ? [cy(FM.flex + '°')] : [cy('[  ]°')]], eo, next],
                    act: Object.assign(base.act, {
                        L1: vAct('v1'), L2: vAct('vr'), L3: vAct('v2'),
                        L4: field('transAlt', s => pNum(s, 1000, 39000), { sug: () => mcTrans() }),
                        L5: thrAct,
                        R3: (m2, sp) => {
                            if (!sp) return FM.flaps != null ? { sp: FM.flaps + (FM.ths ? '/' + FM.ths : '') } : true;
                            if (isClr(sp)) { FM.flaps = null; FM.ths = ''; return true; }
                            const r = /^([123])?(?:\/((?:UP|DN)\d(?:\.\d)?|\d(?:\.\d)?(?:UP|DN)))?$/.exec(sp); if (!r || (r[1] == null && r[2] == null)) return MSG.fmt;
                            if (r[1] != null) FM.flaps = +r[1];
                            if (r[2] != null) { if (FM.flaps == null) return MSG.na; const t = r[2].replace(/^(\d(?:\.\d)?)(UP|DN)$/, '$2$1'); FM.ths = t; }
                            return true;
                        },
                        R4: field('flex', s => { const x = pNum(s.replace(/^\+/, ''), 0, 80); return x; }),
                        R5: field('eoAcc', s => pNum(s, 400, 9990), { sug: () => (FM.eoAcc != null ? FM.eoAcc : 1500) }),
                        R1: (m2, sp) => (sp ? MSG.na : true), R2: (m2, sp) => (sp ? MSG.na : true)
                    })
                });
            }
            const ci = ['CI', FM.ci != null ? [cy(FM.ci)] : [wh('---')]];
            const mode = ['ACT MODE', [gr('MANAGED')]];
            if (ph === 1) return Object.assign(base, { L: [mode, ci, ['MANAGED', [gr('250/.78', false)]], ['PRESEL', [cy('*[ ]')]], null, prev], R: [null, null, ['DIST', [wh('----')]], ['EXPECT', [gr('FL' + (FM.crz != null ? String(FM.crz).padStart(3, '0') : '---'))]], null, next] });
            if (ph === 2) return Object.assign(base, { L: [mode, ci, ['MANAGED', [gr('.78')]], ['PRESEL', [cy('*[ ]')]], null, prev], R: [null, null, ['DES CABIN RATE', [cy('-350'), wh('FT/MN', true)]], null, null, next] });
            if (ph === 3) return Object.assign(base, { L: [mode, ci, ['MANAGED', [gr('.78/300')]], ['SELECTED', [cy('[ ]')]], null, prev], R: [null, null, ['TIME', [wh('----')]], ['DIST', [wh('----')]], null, next] });
            if (ph === 4) {
                const lw = gw, vls = mcVls(lw), vapp = FM.vapp != null ? FM.vapp : vls + 5;
                return Object.assign(base, {
                    L: [['QNH', FM.qnh != null ? [cy(FM.qnh)] : [BX(4)]], ['TEMP', FM.appT != null ? [cy(FM.appT + '°')] : [cy('[ ]°')]], ['MAG WIND', FM.wind ? [cy(FM.wind)] : [cy('[ ]°/[ ]')]],
                        ['TRANS FL', [cy('FL' + String(FM.transFL != null ? FM.transFL : 60).padStart(3, '0'), FM.transFL == null)]], ['VAPP', [cy(vapp, FM.vapp == null)]], prev],
                    C: [['FLP RETR', [wh('F='), gr(mcF(lw))]], ['SLT RETR', [wh('S='), gr(mcS(lw))]], ['CLEAN', [wh('O='), gr(mcO(lw))]], ['VLS', [gr(vls)]], null, null],
                    R: [['FINAL', [gr('---')]], ['BARO', FM.baro != null ? [cy(FM.baro)] : [cy('[    ]')]], ['RADIO', FM.radio != null ? [cy(FM.radio)] : [cy('[   ]')]], null,
                        ['LDG CONF', FM.ldgConf === 'FULL' ? [wh('CONF3', true), cy(' FULL')] : [cy('CONF3 '), wh('FULL', true)]], next],
                    act: Object.assign(base.act, {
                        L1: field('qnh', s => (/^\d{4}$/.test(s) && +s >= 745 && +s <= 1100 ? +s : /^\d{2}\.\d{2}$/.test(s) && +s >= 22 && +s <= 32.5 ? s : MSG.fmt)),
                        L2: field('appT', s => (/^[+-]?\d{1,2}$/.test(s) ? +s : MSG.fmt)),
                        L3: field('wind', s => { const r = /^(\d{1,3})\/(\d{1,3})$/.exec(s); return r && +r[1] <= 360 ? String(+r[1]).padStart(3, '0') + '°/' + String(+r[2]).padStart(3, '0') : MSG.fmt; }),
                        L4: field('transFL', s => pNum(s.replace(/^FL/, ''), 10, 600), { sug: () => 'FL' + (FM.transFL != null ? FM.transFL : 60) }),
                        L5: field('vapp', s => pNum(s, 90, 350), { sug: () => vapp }),
                        R2: field('baro', s => pNum(s, 0, 5000)), R3: field('radio', s => (s === 'NO' ? 'NO' : pNum(s, 0, 700))),
                        R5: (m2, sp) => { if (sp) return MSG.na; FM.ldgConf = FM.ldgConf === 'FULL' ? 'CONF3' : 'FULL'; return true; }
                    })
                });
            }
            return Object.assign(base, {
                L: [null, null, null, null, thr, prev], C: [['FLP RETR', [wh('F='), gr(mcF(gw))]], ['SLT RETR', [wh('S='), gr(mcS(gw))]], ['CLEAN', [wh('O='), gr(mcO(gw))]], null, null, null],
                R: [null, null, null, null, eo, null],
                act: Object.assign(base.act, { L5: thrAct, R5: field('eoAcc', s => pNum(s, 400, 9990), { sug: () => (FM.eoAcc != null ? FM.eoAcc : 1500) }) })
            });
        }

        // F-PLN: GeoFS's flight plan as an Airbus list (read only: edit the plan in GeoFS's NAV panel), slew keys scroll
        function pageFpln(m) {
            const r = mcRoute(), L = r.list, n = L.length, top = Math.max(0, Math.min(m.sub, Math.max(0, n - 1)));
            const rows = [null, null, null, null, null, null], Ls = rows.slice(), Rs = rows.slice();
            const fu = mcFuel();
            for (let k = 0; k < 5; k++) {
                const i = top + k;
                if (i === n) { Ls[k] = [null, [wh('------END OF F-PLN------')]]; continue; }
                if (i === n + 1) { Ls[k] = [null, [wh('-----NO ALTN F-PLN-----')]]; continue; }
                if (i > n + 1) continue;
                const w = L[i], isTo = r.air && i === r.act;
                const lab = i === 0 ? 'FROM' : 'C' + String(Math.round(w.crs) % 360 || 360).padStart(3, '0') + '°';
                const time = w.togo == null ? '----' : r.air ? utcAt(w.togo / Math.max(150, num(V().groundSpeedKnt, 0))) : hhmm(mcTrip(w.togo, false).h - (i ? 0 : 0.25));
                const sa = w.spd || w.alt ? [[(w.spd ? String(Math.round(w.spd)) : ' ---') + '/' + (w.alt ? altTxt(w.alt) : '-----'), 'M']] : [wh(' ---/-----')];
                Ls[k] = [lab, [[w.ident.padEnd(7, ' '), isTo ? 'W' : 'G'], gr(' ' + time)]];
                Rs[k] = [i === 0 ? 'SPD/ALT' : (w.dist != null ? Math.round(w.dist) + 'NM ' : ''), sa];
                if (i === 0) Ls[k][0] = 'FROM    TIME';
            }
            Ls[5] = ['DEST    TIME', fu.dest ? [gr(fu.dest.ident.padEnd(7, ' ')), gr(' ' + (r.air ? utcAt(fu.trip.h) : hhmm(fu.trip.h)))] : [wh('----    ----')]];
            Rs[5] = ['DIST EFOB', fu.dest ? [gr(String(Math.round(fu.dest.togo)).padStart(4, ' ') + ' ' + f1(fu.efob).padStart(4, ' '))] : [wh('---- --.-')]];
            // left key: a point name inserts that point before this line, CLR deletes the point, empty: DIR TO it
            // right key: SPD/ALT constraint (250/5000, /FL120, 250, CLR)
            const lsk = {};
            const idxOf = i => { const w = L[i]; if (!w) return -1; if (w.src) return mcFpl().indexOf(w.src); return -1; };
            for (let k = 0; k < 5; k++) {
                const i = top + k;
                lsk['L' + (k + 1)] = (m2, sp) => {
                    if (i > n) return sp ? MSG.na : true;
                    if (!sp) { if (i < n && L[i].src && r.air) { m2.page = 'DIR'; m2.sub = 0; m2.dirPick = L[i].ident; } return true; }
                    if (isClr(sp)) {
                        const gi = idxOf(i); if (gi < 0 || L[i].src.type === 'DPT' || L[i].src.type === 'DST') return MSG.na;
                        return fpEdit(fp => { fp.deleteWaypoint(gi); }) ? true : MSG.na;
                    }
                    if (!/^[A-Z0-9]{2,7}$/.test(sp)) return MSG.fmt;
                    if (i === 0) return MSG.na;
                    const near = (L[i - 1] && L[i - 1].p) || null, pt = findPoint(sp, near);
                    if (!pt) return 'NOT IN DATA BASE';
                    const arr = mcFpl(); let gi = i < n ? idxOf(i) : -1;
                    if (gi < 0) gi = arr.length && arr[arr.length - 1].type === 'DST' ? arr.length - 1 : arr.length;   // end of the plan (before the destination)
                    return fpEdit((fp, a) => { a.splice(gi, 0, newWp(pt)); }) ? true : MSG.na;
                };
                lsk['R' + (k + 1)] = (m2, sp) => {
                    if (i >= n || !L[i].src) return sp ? MSG.na : true;
                    const w = L[i].src;
                    if (!sp) return w.spd || w.alt ? { sp: (w.spd ? Math.round(+w.spd) : '') + '/' + (altFt(w.alt) ? altTxt(altFt(w.alt)).trim() : '') } : true;
                    if (isClr(sp)) { fpEdit(() => { w.spd = ''; w.alt = ''; }); return true; }
                    const q = /^(\d{3})?(?:\/(FL\d{2,3}|\d{3,5}))?$/.exec(sp); if (!q || (q[1] == null && q[2] == null)) return MSG.fmt;
                    const spd = q[1] != null ? +q[1] : null, alt = q[2] != null ? (/^FL/.test(q[2]) ? +q[2].slice(2) * 100 : +q[2]) : null;
                    if ((spd != null && (spd < 100 || spd > 350)) || (alt != null && (alt < 0 || alt > 39800))) return MSG.rng;
                    fpEdit(() => { if (spd != null) w.spd = spd; if (alt != null) w.alt = alt; });
                    return true;
                };
            }
            lsk.L6 = (m2, sp) => (sp ? MSG.na : true); lsk.R6 = (m2, sp) => (sp ? MSG.na : true);
            return {
                title: n ? (FM.flt ? 'FROM' + ' '.repeat(Math.max(1, 20 - 4 - FM.flt.length)) + FM.flt : 'F-PLN') : 'F-PLN', L: Ls, R: Rs,
                C: n ? rows : [null, null, [null, [wh('NO F-PLN', true)]], [null, [wh('MAKE A FLIGHT PLAN IN', true)]], [null, [wh('THE GEOFS NAV PANEL', true)]], null],
                act: lsk, scroll: (m2, d) => { m2.sub = Math.max(0, Math.min(n, m2.sub - d)); }
            };
        }
        // DIR TO: a point of the plan (keys 2..6) or a name typed into WAYPOINT; GeoFS then flies to that point
        function pageDir(m) {
            const r = mcRoute(), L = r.list, cand = [];
            L.forEach((w, i) => { if (w.src && i >= r.act && w.src.type !== 'DPT') cand.push(w); });
            const top = Math.max(0, Math.min(m.sub, Math.max(0, cand.length - 5)));
            const go = w => {
                const gi = mcFpl().indexOf(w.src); if (gi < 0) return MSG.na;
                try { G().flightPlan.selectWaypoint(gi); } catch (e) { return MSG.na; }
                m.page = 'FPLN'; m.sub = Math.max(0, L.indexOf(w) - 1); m.dirPick = null; return true;
            };
            const Ls = [['WAYPOINT', m.dirPick ? [cy(m.dirPick)] : [cy('[       ]')]]], act = {};
            for (let k = 0; k < 5; k++) {
                const w = cand[top + k];
                Ls.push(w ? [k === 0 ? 'DIR TO' : null, [wh('←'), w.ident === m.dirPick ? cy(w.ident) : gr(w.ident)]] : null);
                act['L' + (k + 2)] = (m2, sp) => (sp ? MSG.na : w ? go(w) : true);
            }
            act.L1 = (m2, sp) => {
                if (!sp) { const w = m.dirPick && cand.find(x => x.ident === m.dirPick); return w ? go(w) : true; }
                if (!/^[A-Z0-9]{2,7}$/.test(sp)) return MSG.fmt;
                const inPlan = cand.find(x => x.ident === sp); if (inPlan) return go(inPlan);
                const pt = findPoint(sp); if (!pt) return 'NOT IN DATA BASE';
                // not in the plan: put it in front of the active point and fly there
                const arr = mcFpl(), at = Math.max(0, L[r.act] && L[r.act].src ? arr.indexOf(L[r.act].src) : arr.length);
                const wp = newWp(pt);
                if (!fpEdit((fp, a) => { a.splice(at, 0, wp); })) return MSG.na;
                try { G().flightPlan.selectWaypoint(mcFpl().indexOf(wp)); } catch (e) { /* ignore */ }
                m.page = 'FPLN'; m.sub = 0; return true;
            };
            return {
                title: 'DIR TO', L: Ls, R: [['UTC   DIST', [gr('----  ----')]], null, null, null, null, null],
                C: cand.length ? null : [null, null, [null, [wh('NO F-PLN POINTS AHEAD', true)]], null, null, null],
                act, scroll: (m2, d) => { m2.sub = Math.max(0, Math.min(Math.max(0, cand.length - 5), m2.sub - d)); }
            };
        }
        function pageFuel(m) {
            const f = mcFuel(), gw = mcGw();
            const zf = FM.zfw != null ? [cy(f1(FM.zfw)), cy('/' + f1(FM.zfwcg != null ? FM.zfwcg : 27.0), FM.zfwcg == null)] : [BX(2), wh('.'), BX(1), wh('/'), BX(2), wh('.'), BX(1)];
            const at = f.dest ? [gr(f.dest.ident.padEnd(6, ' ')), gr(' ' + (f.r.air ? utcAt(f.trip.h) : hhmm(f.trip.h)))] : [wh('----    ----')];
            const al = f.alt ? [gr(FM.altn.padEnd(6, ' ')), gr(' ' + (f.r.air ? utcAt(f.trip.h + f.alt.h) : hhmm(f.trip.h + f.alt.h)))] : [wh('----    ----')];
            return {
                title: 'FUEL PRED',
                L: [['AT      UTC', at], [null, al], ['RTE RSV/%', [f.dest ? gr(f1(f.rsv)) : wh('-.-'), cy('/5.0', true)]], ['ALTN/TIME', f.alt ? [gr(f1(f.alt.t) + '/' + hhmm(f.alt.h))] : [wh('---.-/----')]],
                    ['FINAL/TIME', [cy('1.1', true), cy('/0030', true)]], ['MIN DEST FOB', [cy(f1(1.1 + (f.alt ? f.alt.t : 0)), true)]]],
                R: [['EFOB', [f.dest ? (f.efob < 1.1 + (f.alt ? f.alt.t : 0) ? ['' + f1(f.efob), 'A'] : gr(f1(f.efob))) : wh('--.-')]], [null, [f.alt ? gr(f1(f.efob - f.alt.t)) : wh('--.-')]],
                    ['ZFW/ZFWCG', zf], ['FOB', [gr(f1(f.fob)), wh(' FF+FQ', true)]], ['GW/CG', [gr(f1(gw)), gr('/27.0', true)]], ['EXTRA/TIME', f.dest ? [[f1(f.extra) + '/' + hhmm(Math.max(0, f.extra) / 2.4), f.extra < 0 ? 'A' : 'G']] : [wh('---.-/----')]]],
                act: {
                    R3: (m2, sp) => mcPage(Object.assign({}, m2, { page: 'INIT', sub: 1 })).act.R1(m2, sp),
                    L1: (m2, sp) => (sp ? MSG.na : true), R4: (m2, sp) => (sp ? MSG.na : true)
                }
            };
        }
        function pageProg(m) {
            const v = V(), r = mcRoute(), gw = mcGw(), rec = Math.max(250, Math.min(398, Math.round((398 - Math.max(0, gw - 60) * 3.5) / 10) * 10));
            const w = r.list[r.act], me = [num(v.latitude, NaN), num(v.longitude, NaN)];
            const bd = w && r.air && isFinite(me[0]) ? [gr(String(Math.round(gcCrs(me, w.p))).padStart(3, '0') + '°/' + gcNm(me, w.p).toFixed(1)), wh(' TO ', true), gr(w.ident)] : [wh('---°/----.-')];
            return {
                title: MC_PH[FM.ph] === 'TAKE OFF' ? 'TAKE OFF' : MC_PH[FM.ph], tc: 'G',
                L: [['CRZ', FM.crz != null ? [cy('FL' + String(FM.crz).padStart(3, '0'))] : [wh('-----')]], [null, [wh('<REPORT')]], ['POSITION UPDATE AT', [cy('*[      ]')]],
                    ['BRG / DIST', bd], ['PREDICTIVE', [wh('<GPS')]], ['REQUIRED', [cy('3.0NM', true)]]],
                C: [['OPT', [gr('FL' + (rec - 20))]], null, null, null, null, ['ACCUR', [gr('HIGH')]]],
                R: [['REC MAX', [['FL' + rec, 'M']]], null, null, null, null, ['ESTIMATED', [gr('0.05NM')]]],
                act: { L1: (m2, sp) => mcPage(Object.assign({}, m2, { page: 'INIT', sub: 0 })).act.L6(m2, sp) }
            };
        }

        // ---- drawing: a 24 x 14 character grid
        function mcDraw(m) {
            const c = m.cv, g = c.getContext('2d'), CW = MC_W / 24;
            g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = '#000'; g.fillRect(0, 0, MC_W, MC_H);
            if (!power.ac) return;
            const grid = []; for (let r = 0; r < 14; r++) grid.push(new Array(24).fill(null));
            const put = (row, col, pieces) => {
                let x = col;
                for (const p of pieces) { if (!p) continue; const [t, cl, sm] = p; for (const ch of String(t)) { if (x >= 0 && x < 24) grid[row][x] = { ch, cl: cl || 'W', sm: !!sm }; x++; } }
            };
            const len = pieces => pieces.reduce((a, p) => a + (p ? String(p[0]).length : 0), 0);
            let pg; try { pg = mcPage(m); } catch (e) { pg = { title: 'PAGE ERROR', L: [], R: [] }; }
            const title = pg.title || '';
            put(0, Math.max(0, Math.floor((24 - title.length) / 2)), [[title, pg.tc || 'W']]);
            if (pg.arrows) put(0, 22, [['←→', 'W', true]]);
            for (let k = 0; k < 6; k++) {
                const L = pg.L && pg.L[k], R = pg.R && pg.R[k], C = pg.C && pg.C[k];
                if (L) { if (L[0]) put(2 * k + 1, 0, [[L[0], 'W', true]]); if (L[1]) put(2 * k + 2, 0, L[1]); }
                if (R) { if (R[0]) put(2 * k + 1, 24 - R[0].length, [[R[0], 'W', true]]); if (R[1]) put(2 * k + 2, 24 - len(R[1]), R[1]); }
                if (C) { if (C[0]) put(2 * k + 1, Math.floor((24 - C[0].length) / 2), [[C[0], 'W', true]]); if (C[1]) put(2 * k + 2, Math.floor((24 - len(C[1])) / 2), C[1]); }
            }
            if (m.msg) put(13, 0, [[m.msg, m.msg === 'NOT ALLOWED' || /ERROR|RANGE|DISAGREE/.test(m.msg) ? 'W' : 'A']]);
            else if (m.sp) put(13, 0, [[m.sp, 'W']]);
            if (MCK.kbd === m.i) put(0, 0, [['KBD', 'D', true]]);
            g.globalAlpha = m.brt; g.textAlign = 'center'; g.textBaseline = 'middle';
            for (let r = 0; r < 14; r++) {
                const y = (MC_ROWY[r] - MC_SCR[1]) / (MC_SCR[3] - MC_SCR[1]) * MC_H;
                for (let col = 0; col < 24; col++) {
                    const cell = grid[r][col]; if (!cell || cell.ch === ' ') continue;
                    const x = col * CW + CW / 2, col_ = SC[cell.cl] || cell.cl;
                    if (cell.ch === '□') { g.strokeStyle = SC.A; g.lineWidth = 2; const s = cell.sm ? 12 : 15; g.strokeRect(x - s / 2 + 0.5, y - s / 2 - 1, s - 1, s + 2); continue; }
                    g.fillStyle = col_;
                    g.font = 'bold ' + (cell.sm ? 21 : 27) + 'px "Courier New", Courier, monospace';
                    g.fillText(cell.ch, x, y + 1);
                }
            }
            g.globalAlpha = 1;
        }
        function mcBuild(m) {
            const C = CZ(), sc = G().api.viewer.scene, dx = m.i * MC_DX;
            const [x0, y0, x1, y1] = MC_SCR;
            const P = [mcP(x0 + dx, y0, mcH(y0)), mcP(x1 + dx, y0, mcH(y0)), mcP(x1 + dx, y1, mcH(y1)), mcP(x0 + dx, y1, mcH(y1))], flat = [].concat(...P);
            m.cv = document.createElement('canvas'); m.cv.width = MC_W; m.cv.height = MC_H; mcDraw(m);
            const geom = new C.Geometry({
                attributes: {
                    position: new C.GeometryAttribute({ componentDatatype: C.ComponentDatatype.DOUBLE, componentsPerAttribute: 3, values: new Float64Array(flat) }),
                    st: new C.GeometryAttribute({ componentDatatype: C.ComponentDatatype.FLOAT, componentsPerAttribute: 2, values: new Float32Array([0, 1, 1, 1, 1, 0, 0, 0]) })
                },
                indices: new Uint16Array([0, 1, 2, 0, 2, 3]), primitiveType: C.PrimitiveType.TRIANGLES, boundingSphere: C.BoundingSphere.fromVertices(flat)
            });
            m.mat = C.Material.fromType('Image', { image: m.cv });
            m.prim = sc.primitives.add(new C.Primitive({
                geometryInstances: new C.GeometryInstance({ geometry: geom }),
                appearance: new C.MaterialAppearance({ material: m.mat, flat: true, faceForward: true, translucent: false, closed: false }),
                asynchronous: false, modelMatrix: C.Matrix4.clone(modelMat())
            }));
            m.model = cockpitModel();
        }
        function mcTick() {
            try { mcPhaseTick(); } catch (e) { /* ignore */ }
            if (!MCK.fixes && power.ac) { MCK.fixes = true; try { if (!G().nav.fixes) G().nav.loadFixes(); } catch (e) { /* ignore */ } }
            const ok = active() && inCockpit() && !!modelMat();
            MC.forEach(m => {
                if (!ok) { if (m.prim) m.prim.show = false; return; }
                if (!m.prim || m.model !== cockpitModel()) {
                    if (m.prim) { try { G().api.viewer.scene.primitives.remove(m.prim); } catch (e) { /* ignore */ } m.prim = null; }
                    mcBuild(m);
                }
                CZ().Matrix4.clone(modelMat(), m.prim.modelMatrix); m.prim.show = true;
                const now = performance.now();
                if (now - m.t > 500) {
                    m.t = now; mcDraw(m);
                    const tex = m.mat && m.mat._textures && m.mat._textures.image;
                    if (tex && tex.copyFrom && tex.width === MC_W && tex.height === MC_H) { try { tex.copyFrom({ source: m.cv }); } catch (e) { m.mat.uniforms.image = m.cv; } }
                    else m.mat.uniforms.image = m.cv;
                }
            });
            if (MCK.kbd >= 0 && (!ok || performance.now() - MCK.kbdT > 120000)) { const k = MCK.kbd; MCK.kbd = -1; if (MC[k]) MC[k].t = 0; }
        }
        // click points: the keys from the pedestal legends, the line select keys and the slew keys
        (function mcHot() {
            const keys = [];
            PED_LABELS.labels.split('|').forEach(s => {
                const p = s.split(' '), x = (+p[0] + +p[2]) / 2, y = (+p[1] + +p[3]) / 2;
                const txt = p.slice(4).filter(w => w[0] !== '@').join(' ');
                if (!(y > 510 && y < 760)) return;
                const side = x < 460 ? 0 : x > 1000 && x < 1340 ? 1 : -1; if (side < 0) return;
                keys.push([side, x - side * MC_DX, y, MC_SPECIAL[txt] || txt]);
            });
            for (const side of [0, 1]) {
                keys.push([side, 157, 748, '.'], [side, 162, 605, 'LEFT'], [side, 204, 605, 'UP'], [side, 162, 634, 'RIGHT'], [side, 204, 634, 'DOWN']);
                for (let k = 0; k < 6; k++) keys.push([side, 126, 316 + 30 * k, 'L' + (k + 1)], [side, 437, 316 + 30 * k, 'R' + (k + 1)]);
            }
            const NAME = { LEFT: '←', RIGHT: '→', UP: '↑', DOWN: '↓', FPLN: 'F-PLN', RADNAV: 'RAD NAV', FUEL: 'FUEL PRED', SEC: 'SEC F-PLN', ATC: 'ATC COMM', MENU: 'MCDU MENU', SP: 'SPACE' };
            keys.forEach(([side, x, y, k]) => {
                const lsk = /^[LR][1-6]$/.test(k);
                HOT.push({ id: 'mcdu' + side + '-' + k + '-' + Math.round(x), p: mcP(x + side * MC_DX, y, lsk ? mcK(y) - 0.001 : mcK(y)), label: 'MCDU ' + (side + 1) + ' ' + (lsk ? 'LSK ' + k : NAME[k] || k),
                    act: () => mcKey(side, k), state: () => (MCK.kbd === side ? 'keyboard → MCDU ' + (side + 1) : '') });
            });
        })();
        // keyboard into the MCDU that was clicked last
        function mcKeyboard(e) {
            if (MCK.kbd < 0 || !can3d()) return;
            if (e.ctrlKey || e.metaKey || e.altKey) return;
            const t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
            const k = e.key; let key = null;
            if (/^[a-zA-Z0-9]$/.test(k)) key = k.toUpperCase();
            else if (k === '/' || k === '.') key = k;
            else if (k === '-' || k === '+') key = '+/-';
            else if (k === ' ') key = 'SP';
            else if (k === 'Backspace' || k === 'Delete') key = e.shiftKey ? 'CLRALL' : 'CLR';
            else if (k === 'ArrowLeft') key = 'LEFT'; else if (k === 'ArrowRight') key = 'RIGHT'; else if (k === 'ArrowUp') key = 'UP'; else if (k === 'ArrowDown') key = 'DOWN';
            else if (k === 'Escape') { if (e.type === 'keydown') { const i = MCK.kbd; MCK.kbd = -1; MC[i].t = 0; } }
            else return;
            e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
            if (e.type !== 'keydown' || !key) return;
            const i = MCK.kbd;
            if (key === 'CLRALL') { mcClr(MC[i], true); MC[i].t = 0; MCK.kbdT = performance.now(); return; }
            if (key === '+/-' && k === '+') { mcType(MC[i], '+'); MC[i].t = 0; return; }
            mcKey(i, key);
        }
        W.addEventListener('keydown', mcKeyboard, true);
        W.addEventListener('keyup', mcKeyboard, true);

        // ---------------------------------------------------------------- standby instrument (ISIS), clock, gear indicator
        // The main panel's ISIS left of the upper ECAM, the clock right of it and the LDG GEAR indicator above the clock
        // were dead texture. They get one shared canvas on a few quads just in front of their glass (measured on a flat
        // projection of the main panel: plane x / y as UV_LABELS.xy, depth along MAIN_N, larger = nearer the pilot).
        const PI_W = 512, PI_H = 384;
        const PI_Q = [   // plane rect, depth top / bottom, canvas rect
            { k: 'isis', r: [1683, 1218, 1823, 1356], d: [-14.4070, -14.4025], c: [0, 0, 256, 256] },
            { k: 'chr', r: [2363, 1242, 2434, 1269], d: [-14.4085, -14.4085], c: [256, 0, 256, 64] },
            { k: 'utc', r: [2345, 1287, 2453, 1314], d: [-14.4070, -14.4070], c: [256, 64, 256, 64] },
            { k: 'et', r: [2363, 1328, 2434, 1356], d: [-14.4058, -14.4058], c: [256, 128, 256, 64] },
            { k: 'gear', r: [2358, 1046, 2488, 1088], d: [-14.4130, -14.4130], c: [256, 192, 256, 84] }
        ];
        const PI = { cv: null, mat: null, prim: null, model: null, t: 0 };
        const CLK = { chr0: 0, chrAcc: 0, chrRun: false, et0: 0 };
        function piPt(x, y, d) {
            const r = x * 1.9 / 4096 - 0.95, u = 5.34 - y * 0.94 / 2026;
            return [0, 1, 2].map(j => MAIN_R[j] * r + MAIN_U[j] * u + MAIN_N[j] * d);
        }
        function piBuild() {
            const C = CZ(), sc = G().api.viewer.scene, pos = [], st = [], ix = [];
            PI_Q.forEach((q, n) => {
                const [x0, y0, x1, y1] = q.r, [dt, db] = q.d, [cx, cy, cw, ch] = q.c;
                [piPt(x0, y0, dt), piPt(x1, y0, dt), piPt(x1, y1, db), piPt(x0, y1, db)].forEach(p => pos.push(...p));
                const s0 = cx / PI_W, s1 = (cx + cw) / PI_W, t0 = 1 - cy / PI_H, t1 = 1 - (cy + ch) / PI_H;
                st.push(s0, t0, s1, t0, s1, t1, s0, t1);
                const b = n * 4; ix.push(b, b + 1, b + 2, b, b + 2, b + 3);
            });
            PI.cv = document.createElement('canvas'); PI.cv.width = PI_W; PI.cv.height = PI_H; piDraw();
            const geom = new C.Geometry({
                attributes: {
                    position: new C.GeometryAttribute({ componentDatatype: C.ComponentDatatype.DOUBLE, componentsPerAttribute: 3, values: new Float64Array(pos) }),
                    st: new C.GeometryAttribute({ componentDatatype: C.ComponentDatatype.FLOAT, componentsPerAttribute: 2, values: new Float32Array(st) })
                },
                indices: new Uint16Array(ix), primitiveType: C.PrimitiveType.TRIANGLES, boundingSphere: C.BoundingSphere.fromVertices(pos)
            });
            PI.mat = C.Material.fromType('Image', { image: PI.cv });
            PI.prim = sc.primitives.add(new C.Primitive({
                geometryInstances: new C.GeometryInstance({ geometry: geom }),
                appearance: new C.MaterialAppearance({ material: PI.mat, flat: true, faceForward: true, translucent: false, closed: false }),
                asynchronous: false, modelMatrix: C.Matrix4.clone(modelMat())
            }));
            PI.model = cockpitModel();
        }
        const p2 = x => String(Math.floor(x)).padStart(2, '0');
        function piDraw() {
            const g = PI.cv.getContext('2d'), v = V(), dc = power.dc;
            g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, PI_W, PI_H);
            // clock windows: dark LCD, light digits (the clock runs on the hot battery bus, so always)
            const lcd = (q, txt, small) => {
                const [cx, cy, cw, ch] = PI_Q.find(o => o.k === q).c;
                g.fillStyle = '#0c0f0d'; g.fillRect(cx, cy, cw, ch);
                if (!txt) return;
                g.fillStyle = '#e4ecd8'; g.textAlign = 'center'; g.textBaseline = 'middle';
                g.font = 'bold ' + (small ? 40 : 46) + 'px "Courier New", Courier, monospace';
                g.fillText(txt, cx + cw / 2, cy + ch / 2 + 2);
            };
            const now = new Date();
            const chrS = (CLK.chrAcc + (CLK.chrRun ? (Date.now() - CLK.chr0) : 0)) / 1000;
            lcd('chr', CLK.chrRun || CLK.chrAcc ? p2(chrS / 60 % 100) + ':' + p2(chrS % 60) : '');
            lcd('utc', p2(now.getUTCHours()) + ':' + p2(now.getUTCMinutes()) + ':' + p2(now.getUTCSeconds()), true);
            const etH = CLK.et0 ? (Date.now() - CLK.et0) / 3600e3 : 0;
            lcd('et', CLK.et0 ? p2(etH % 100) + ':' + p2(etH * 60 % 60) : '');
            // landing gear: green triangle = down and locked, red UNLK = in transit or not where the lever is
            {
                const [cx, cy, cw, ch] = PI_Q.find(o => o.k === 'gear').c;
                const pos = num(v.gearPosition, 0), tgt = num(v.gearTarget, pos);
                if (dc) [0, 1, 2].forEach(n => {
                    const x = cx + cw * (0.17 + n * 0.33), dn = pos < 0.02 && tgt < 0.5, trans = (pos > 0.02 && pos < 0.98) || (pos < 0.5) !== (tgt < 0.5);
                    if (trans) { g.fillStyle = '#ff3020'; g.font = 'bold 22px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('UNLK', x, cy + 20); }
                    if (dn) {
                        g.strokeStyle = '#20f040'; g.fillStyle = 'rgba(32,240,64,0.35)'; g.lineWidth = 4;
                        g.beginPath(); g.moveTo(x - 22, cy + 42); g.lineTo(x + 22, cy + 42); g.lineTo(x, cy + 76); g.closePath(); g.fill(); g.stroke();
                    }
                });
            }
            // ISIS: attitude with speed and altitude tapes
            if (!dc) return;
            g.save();
            g.beginPath(); g.rect(0, 0, 256, 256); g.clip();
            const roll = num(v.aroll, 0) * RAD, pitch = num(v.atilt, 0);
            g.save(); g.translate(128, 128); g.rotate(roll); g.translate(0, pitch * 4);
            g.fillStyle = '#2f73c9'; g.fillRect(-400, -800, 800, 800);
            g.fillStyle = '#7a4a1e'; g.fillRect(-400, 0, 800, 800);
            g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(-400, 0); g.lineTo(400, 0); g.stroke();
            g.fillStyle = '#fff'; g.font = 'bold 13px Arial'; g.textBaseline = 'middle';
            for (let a = -30; a <= 30; a += 5) {
                if (!a) continue; const y = -a * 4, wd = a % 10 ? 12 : 26;
                g.beginPath(); g.moveTo(-wd, y); g.lineTo(wd, y); g.stroke();
                if (!(a % 10)) { g.textAlign = 'right'; g.fillText(String(Math.abs(a)), -wd - 4, y); g.textAlign = 'left'; g.fillText(String(Math.abs(a)), wd + 4, y); }
            }
            g.restore();
            // aircraft symbol
            g.fillStyle = '#000'; g.strokeStyle = '#ffd400'; g.lineWidth = 4;
            g.beginPath(); g.moveTo(78, 128); g.lineTo(108, 128); g.lineTo(108, 138); g.stroke();
            g.beginPath(); g.moveTo(178, 128); g.lineTo(148, 128); g.lineTo(148, 138); g.stroke();
            g.fillStyle = '#ffd400'; g.fillRect(124, 124, 8, 8);
            // speed tape (left) and altitude tape (right)
            const kias = num(v.kias, 0), alt = num(v.altitude, 0);
            g.fillStyle = 'rgba(70,70,70,0.92)'; g.fillRect(0, 0, 48, 256); g.fillRect(208, 0, 48, 256);
            g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.font = 'bold 14px Arial'; g.textBaseline = 'middle';
            for (let sp = Math.floor((kias - 50) / 10) * 10; sp <= kias + 50; sp += 10) {
                if (sp < 0) continue; const y = 128 - (sp - kias) * 2.6;
                g.beginPath(); g.moveTo(40, y); g.lineTo(48, y); g.stroke();
                if (!(sp % 20)) { g.textAlign = 'right'; g.fillText(String(sp), 37, y); }
            }
            for (let a = Math.floor((alt - 700) / 100) * 100; a <= alt + 700; a += 100) {
                const y = 128 - (a - alt) * 0.19;
                g.beginPath(); g.moveTo(208, y); g.lineTo(a % 500 ? 213 : 218, y); g.stroke();
                if (!(a % 500)) { g.textAlign = 'left'; g.fillText(String(Math.round(a / 100)).padStart(3, '0'), 221, y); }
            }
            g.fillStyle = '#000'; g.fillRect(2, 114, 46, 28); g.fillRect(208, 114, 48, 28);
            g.strokeStyle = '#ffd400'; g.lineWidth = 2; g.strokeRect(2, 114, 46, 28); g.strokeRect(208, 114, 47, 28);
            g.fillStyle = '#fff'; g.font = 'bold 17px Arial'; g.textAlign = 'center';
            g.fillText(String(Math.round(kias)), 25, 129); g.fillText(String(Math.round(alt / 10) * 10), 232, 129);
            g.restore();
        }
        function piTick() {
            const v = V(), gnd = onGround();
            if (!gnd && !CLK.et0) CLK.et0 = Date.now();                                      // ET runs from lift-off
            if (gnd && CLK.et0 && !eOn(0) && !eOn(1)) CLK.et0 = 0;                          // and resets after shutdown
            const ok = active() && inCockpit() && !!modelMat();
            if (!ok) { if (PI.prim) PI.prim.show = false; return; }
            if (!PI.prim || PI.model !== cockpitModel()) {
                if (PI.prim) { try { G().api.viewer.scene.primitives.remove(PI.prim); } catch (e) { /* ignore */ } PI.prim = null; }
                piBuild();
            }
            CZ().Matrix4.clone(modelMat(), PI.prim.modelMatrix); PI.prim.show = true;
            const now = performance.now();
            if (now - PI.t > (FOCUS.on ? 100 : 50)) {
                PI.t = now; piDraw();
                const tex = PI.mat && PI.mat._textures && PI.mat._textures.image;
                if (tex && tex.copyFrom && tex.width === PI_W && tex.height === PI_H) { try { tex.copyFrom({ source: PI.cv }); } catch (e) { PI.mat.uniforms.image = PI.cv; } }
                else PI.mat.uniforms.image = PI.cv;
            }
        }
        // clock buttons: CHR starts and stops the chrono, RST sets it back to zero
        HOT.push({ id: 'clkChr', p: piPt(2464, 1247, -14.4058 + 0.007), label: 'CLOCK CHR', act: () => { if (CLK.chrRun) { CLK.chrAcc += Date.now() - CLK.chr0; CLK.chrRun = false; } else { CLK.chr0 = Date.now(); CLK.chrRun = true; } PI.t = 0; },
            state: () => (CLK.chrRun ? 'RUNNING' : CLK.chrAcc ? 'STOPPED' : '') });
        HOT.push({ id: 'clkRst', p: piPt(2332, 1236, -14.4058 + 0.007), label: 'CLOCK RST', act: () => { CLK.chrAcc = 0; CLK.chrRun = false; PI.t = 0; }, state: () => '' });

        // ---------------------------------------------------------------- FCU HDG-V/S / TRK-FPA: track mode
        // With TRK selected, the number in the heading box is a ground track and NAV flies over the line instead of
        // drifting beside it. The wind is what GeoFS's physics applies: ground velocity minus air velocity. From it the
        // wind correction angle for the selected course; while the autopilot runs its own update, the heading it reads
        // is offset by that angle, so it holds the nose into the wind by itself. Engaging the AP in TRK takes over the
        // present track. (FPA is not simulated: V/S stays V/S.)
        const TRK = { on: !!opt.trk, wca: 0, fresh: true, info: null, apWas: false };
        const wrap360 = a => ((a % 360) + 360) % 360, wrap180 = a => wrap360(a + 180) - 180;
        function trkData() {
            const i = inst(); if (!i) return null;
            const gv = i.velocity || (i.rigidBody && i.rigidBody.v_linearVelocity), ad = i.airVelocityDirection, tas = +i.trueAirSpeed;
            if (!gv || !ad || !isFinite(tas)) return null;
            const d = { ae: ad[0] * tas, an: ad[1] * tas, ge: +gv[0], gn: +gv[1], hdg: i.htr ? +i.htr[0] : num(V().heading, NaN) };
            return [d.ae, d.an, d.ge, d.gn, d.hdg].every(isFinite) ? d : null;
        }
        const trackOf = d => wrap360(Math.atan2(d.ge, d.gn) / RAD);
        function trkAngle(course, dt) {          // the correction to fly now (deg, + = nose right of the course)
            const d = trkData(), ok = TRK.on && d && !onGround() && Math.hypot(d.ae, d.an) > 25 && Math.hypot(d.ge, d.gn) > 25;
            let want = 0;
            if (ok) {
                const c = course * RAD, we = d.ge - d.ae, wn = d.gn - d.an, tas = Math.hypot(d.ae, d.an);
                const push = we * Math.cos(c) - wn * Math.sin(c);                 // crosswind towards the right of the course
                want = Math.asin(Math.max(-0.85, Math.min(0.85, -push / tas))) / RAD;
                TRK.info = { track: trackOf(d), windFrom: wrap360(Math.atan2(we, wn) / RAD + 180), windKt: Math.hypot(we, wn) * 1.9438, wca: want };
            } else TRK.info = null;
            const step = 5 * dt;
            TRK.wca = TRK.fresh ? want : TRK.wca + Math.max(-step, Math.min(step, want - TRK.wca));
            TRK.fresh = false;
            return TRK.wca;
        }
        function trkHook() {
            let ap = null; try { ap = G().autopilot; } catch (e) { return; }
            if (!ap || typeof ap.update !== 'function') return;
            for (let f = ap.update, d = 0; f && d < 50; d++) { if (f.__kxTrk) return; f = f.__orig; }   // already in the chain
            const orig = ap.update;
            const w = function (dt) {
                if (!ap.on || !TRK.on) { TRK.fresh = true; TRK.wca = 0; return orig.apply(this, arguments); }
                let undo = null;
                try {
                    const a = trkAngle(num(+ap.values.course, 0), Math.max(0, Math.min(0.1, num(+dt, 0.016))));
                    if (Math.abs(a) > 0.01) {
                        const v = V(), i = inst(), h = v.heading, h3 = v.heading360, h0 = i && i.htr ? i.htr[0] : null;
                        if (isFinite(h)) v.heading = h - a;
                        if (isFinite(h3)) v.heading360 = wrap360(h3 - a);
                        if (isFinite(h0)) i.htr[0] = h0 - a;
                        undo = () => { v.heading = h; v.heading360 = h3; if (isFinite(h0)) i.htr[0] = h0; };
                    }
                } catch (e) { /* ignore */ }
                try { return orig.apply(this, arguments); } finally { if (undo) undo(); }
            };
            w.__kxTrk = true; w.__orig = orig;
            ap.update = w;
        }
        function trkTick() {
            trkHook();
            let ap = null; try { ap = G().autopilot; } catch (e) { /* ignore */ }
            const on = !!(ap && ap.on);
            if (on && !TRK.apWas && TRK.on && !onGround()) {           // engaged in TRK: hold the present track
                const d = trkData();
                if (d && Math.hypot(d.ge, d.gn) > 25 && typeof ap.setCourse === 'function') { try { ap.setCourse(Math.round(trackOf(d)) % 360 || 360, true); } catch (e) { /* ignore */ } }
            }
            TRK.apWas = on;
        }
        function trkToggle() { TRK.on = !TRK.on; opt.trk = TRK.on; saveOpt(); TRK.fresh = true; flash(TRK.on ? 'FCU: TRK-FPA' : 'FCU: HDG-V/S'); }

        // drawing ---------------------------------------------------------------------------------------------------
        const SC = { W: '#f2f2f2', G: '#1be41b', C: '#28c8ec', A: '#ffa31a', R: '#ff3b30', M: '#ff4dff', D: '#7d8590' };
        function sdDraw(c) {
            const g = c.getContext('2d'), w = 512, h = c.height, v = V();
            g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, h);
            g.setTransform(1, 0, 0, 1, SD_X, 0);                          // the 512 px page in the middle of the wider display
            const T = (x, y, s, col, px, al, bold) => { g.fillStyle = SC[col] || col; g.font = (bold === false ? '' : 'bold ') + (px || 20) + 'px "Arial Narrow", Arial, sans-serif'; g.textAlign = al || 'left'; g.textBaseline = 'middle'; g.fillText(s, x, y); };
            const L = (pts, col, lw) => { g.strokeStyle = SC[col] || col; g.lineWidth = lw || 2.5; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); };
            const box = (x, y, bw, bh, col, lw) => { g.strokeStyle = SC[col] || col; g.lineWidth = lw || 2.5; g.strokeRect(x, y, bw, bh); };
            const title = (s) => { T(14, 22, s, 'W', 26); const tw = g.measureText(s).width; L([[14, 36], [14 + tw, 36]], 'W', 2); };
            const valve = (x, y, open, col) => { g.strokeStyle = SC[col || (open ? 'G' : 'A')]; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, 13, 0, Math.PI * 2); g.stroke(); L(open ? [[x, y - 13], [x, y + 13]] : [[x - 13, y], [x + 13, y]], col || (open ? 'G' : 'A')); };
            const ctx = { g, w, h, v, T, L, box, title, valve };
            const page = SD.rclUntil && performance.now() < SD.rclUntil ? 'STS' : (SD.page || sdAuto());
            try { (SD_DRAW[page] || SD_DRAW.STS)(ctx); } catch (e) { T(w / 2, 240, 'PAGE ERROR', 'A', 22, 'center'); }
            sdFooter(ctx);
        }
        function sdFooter({ g, w, h, v, T, L }) {
            const y0 = h - 72; L([[-SD_X, y0], [w + SD_X, y0]], 'W', 2); L([[170, y0], [170, h]], 'W', 2); L([[340, y0], [340, h]], 'W', 2);
            const oat = Math.round(num(v.oat, num(v.airTemp, 15))), tat = Math.round(oat + Math.pow(num(v.kias, 0) / 100, 2) * 4.8);
            const sgn = x => (x >= 0 ? '+' : '') + x;
            T(12, y0 + 22, 'TAT', 'W', 18); T(70, y0 + 22, sgn(tat), 'G', 20); T(118, y0 + 22, '°C', 'C', 16);
            T(12, y0 + 50, 'SAT', 'W', 18); T(70, y0 + 50, sgn(oat), 'G', 20); T(118, y0 + 50, '°C', 'C', 16);
            const d = new Date(); T(255, y0 + 36, String(d.getUTCHours()).padStart(2, '0'), 'G', 26, 'right'); T(262, y0 + 38, 'H', 'C', 16); T(282, y0 + 36, String(d.getUTCMinutes()).padStart(2, '0'), 'G', 22);
            // zero fuel weight 48.7 t, scaled by the weight factor of GeoFS Physics (its Weight slider), plus the fuel on board
            let wm = 1; try { const X = null; if (X && isFinite(X.mult) && X.mult > 0) wm = X.mult; } catch (e) { /* ignore */ }
            const gw = FM.zfw != null ? FM.zfw * 1000 + sdFob() : sdFob() + 48700 * wm;      // ZFW from the MCDU when entered
            T(352, y0 + 36, 'GW', 'W', 18); T(490, y0 + 36, String(Math.round(gw / 100) * 100), 'G', 22, 'right'); T(495, y0 + 38, 'KG', 'C', 14);
        }
        function sdFob() {
            const now = performance.now(), dt = SD.fuT ? Math.min(2, (now - SD.fuT) / 1000) : 0; SD.fuT = now;
            const v = V();
            [0, 1].forEach(k => { const ff = num(v['FF' + (k + 1)], 0); if (eOn(k) && ff > 0) SD.fu[k] += ff / 3600 * dt; });
            // the Fuel System of GeoFS Flights, when it runs and fuel is switched on there: its fuel on board
            try { const F = null; if (F && F.enabled && F.kg != null && isFinite(F.kg)) return F.kg; } catch (e) { /* ignore */ }
            return Math.max(0, SD.fob0 - SD.fu[0] - SD.fu[1]);
        }
        const sdEngRun = k => eOn(k) || (S.eng[k].ph === 'start' && n2(k) > 50);
        // hydraulics: green = ENG 1 pump, yellow = ENG 2 pump or the yellow electric pump, blue = electric pump (AUTO with an
        // engine running); the PTU gives one of green / yellow pressure from the other when that one lost its pump
        function hydState() {
            const gp = sdEngRun(0) && S.sw.hyd1, yp = (sdEngRun(1) && S.sw.hyd2) || (S.sw.yelPump && power.ac);
            const b = S.sw.bluePump && (sdEngRun(0) || sdEngRun(1)) && power.ac;
            const ptu = S.sw.ptu && gp !== yp && (sdEngRun(0) || sdEngRun(1) || yp);
            return { gp, yp, b, g: gp || (ptu && yp), y: yp || (ptu && gp), ptu };
        }
        const SD_DRAW = {
            ENG({ T, L, title, w, v }) {
                title('ENG');
                [0, 1].forEach(k => {
                    const x = k ? 380 : 132, run = sdEngRun(k), nn = n2(k);
                    T(x, 80, 'F.USED', 'W', 16, 'center'); T(x, 104, String(Math.round(SD.fu[k] / 10) * 10), 'G', 24, 'center');
                    T(x, 150, (run ? 14.5 : 15.0).toFixed(1), 'G', 24, 'center');
                    const psi = Math.round(nn < 10 ? 0 : 20 + nn * 0.55); T(x, 214, String(psi), psi < 13 && run ? 'R' : 'G', 26, 'center');
                    const ot = Math.round(15 + Math.min(1, nn / 60) * 75); T(x, 278, String(ot), 'G', 24, 'center');
                    T(x, 340, (run ? (0.3 + nn / 400).toFixed(1) : '0.0'), 'G', 22, 'center'); T(x, 368, (run ? (0.4 + nn / 300).toFixed(1) : '0.0'), 'G', 22, 'center');
                    if (S.eng[k].ph === 'start') { T(x, 410, 'IGN ' + (k ? 'B' : 'A'), 'G', 20, 'center'); T(x, 436, 'START VLV', nn < 50 ? 'G' : 'W', 16, 'center'); }
                });
                T(w / 2, 80, 'KG', 'C', 16, 'center'); T(w / 2, 150, 'OIL', 'W', 18, 'center'); T(w / 2, 172, 'QT', 'C', 14, 'center');
                T(w / 2, 214, 'PSI', 'C', 16, 'center'); T(w / 2, 278, '°C', 'C', 16, 'center');
                T(w / 2, 330, 'VIB', 'W', 16, 'center'); T(w / 2, 340 + 12, 'N1', 'W', 14, 'center'); T(w / 2, 368 + 10, 'N2', 'W', 14, 'center');
                L([[200, 130], [200, 300]], 'D', 1.5); L([[312, 130], [312, 300]], 'D', 1.5);
            },
            BLEED({ T, L, title, valve, box }) {
                title('BLEED');
                const run = [sdEngRun(0), sdEngRun(1)], bl = [S.sw.bleed1, S.sw.bleed2], e = [run[0] && bl[0], run[1] && bl[1]];
                const apu = S.sw.apuBleed && S.apu.avail, xb = apu, air = e[0] || e[1] || apu, pk = [S.sw.pack1, S.sw.pack2];
                // packs
                [0, 1].forEach(k => {
                    const x = k ? 380 : 132, flow = pk[k] && air;
                    T(x, 70, 'PACK ' + (k + 1), pk[k] ? 'W' : 'A', 18, 'center'); T(x, 98, flow ? '15' : '--', flow ? 'G' : 'A', 20, 'center'); T(x + 34, 98, '°C', 'C', 14);
                    T(x, 130, flow ? (S.sw.ramAir ? 'LO' : 'HI') : '', 'G', 16, 'center');
                    valve(x, 168, flow, pk[k] && !air ? 'A' : 'G'); L([[x, 181], [x, 236]], flow ? 'G' : 'A');
                    T(x - 46, 270, 'HP', 'W', 16, 'center'); valve(x - 46, 300, e[k] && v_hp(k), e[k] ? 'G' : 'W');
                    valve(x, 340, e[k], run[k] && !bl[k] ? 'A' : 'G'); T(x, 384, String(run[k] ? 42 : 0), run[k] ? 'G' : 'A', 22, 'center'); T(x + 30, 386, 'PSI', 'C', 14);
                    T(x, 412, String(e[k] ? 160 : 15), 'G', 20, 'center'); T(x + 30, 414, '°C', 'C', 14);
                    L([[x, 236], [x, 327]], e[k] ? 'G' : 'D'); T(x, 450, String(k + 1), 'W', 22, 'center');
                });
                L([[132, 236], [380, 236]], air ? 'G' : 'D');
                if (S.sw.ramAir) { L([[256, 62], [256, 110]], 'G', 2); }
                T(256, 214, 'X BLEED', 'W', 14, 'center'); valve(256, 236, xb, xb ? 'G' : 'W');
                T(256, 330, 'APU', 'W', 18, 'center'); valve(256, 290, apu, S.apu.avail ? (apu ? 'G' : 'A') : 'W'); L([[256, 249], [256, 277]], apu ? 'G' : 'D');
                box(222, 36, 68, 26, 'D', 1.5); T(256, 49, 'RAM', 'W', 14, 'center');
                function v_hp(k) { return n2(k) < 75; }
            },
            PRESS({ T, L, title, box, v }) {
                title('CAB PRESS');
                const alt = Math.max(0, num(v.altitude, 0)), tgt = Math.min(8000, alt * 0.2);
                SD.cab += (tgt - SD.cab) * 0.02;
                const dp = Math.max(0, (alt - SD.cab) / 5000).toFixed(1), vs = Math.round(num(v.verticalSpeed, 0) * 0.25 / 50) * 50;
                T(110, 84, 'ΔP', 'W', 18, 'center'); T(110, 118, dp, 'G', 30, 'center'); T(150, 120, 'PSI', 'C', 14);
                T(256, 84, 'V/S', 'W', 18, 'center'); T(256, 118, String(vs), 'G', 30, 'center'); T(256, 146, 'FT/MIN', 'C', 14, 'center');
                T(400, 84, 'CAB ALT', 'W', 18, 'center'); T(400, 118, String(Math.round(SD.cab / 50) * 50), 'G', 30, 'center'); T(400, 146, 'FT', 'C', 14, 'center');
                T(256, 190, 'LDG ELEV', 'W', 16, 'right'); T(268, 190, 'AUTO', 'G', 16); T(330, 190, '0', 'G', 18); T(352, 192, 'FT', 'C', 14);
                L([[60, 300], [450, 300]], 'W', 2); box(90, 300, 330, 130, 'W', 2);
                T(140, 340, 'VENT', 'W', 16, 'center'); T(140, 370, 'INLET', 'W', 14, 'center'); T(372, 340, 'EXTRACT', 'W', 14, 'center');
                T(256, 400, 'OUTFLOW', 'W', 14, 'center'); const of = onGround() ? 100 : Math.max(5, 100 - alt / 400);
                L([[256, 380], [256 + Math.cos(Math.PI * (1 - of / 100)) * 40, 380 - Math.sin(Math.PI * (1 - of / 100)) * 40]], 'G', 3);
                T(256, 450, 'SAFETY', 'W', 14, 'center'); T(330, 450, 'CLOSED', 'G', 14);
            },
            ELEC({ T, L, title, box }) {
                title('ELEC');
                const bat = [S.sw.bat1, S.sw.bat2], g1 = power.gen && power.gen[0], g2 = power.gen && power.gen[1], apuG = power.apuGen, ext = S.sw.ext && power.extAvail;
                const tie = S.sw.busTie, ac1 = g1 || (tie && (apuG || ext || g2)), ac2 = g2 || (tie && (apuG || ext || g1)), dc = power.dc;
                const bus = (x, y, bw, label, on) => { box(x, y, bw, 28, on ? 'G' : 'A', 2); T(x + bw / 2, y + 14, label, on ? 'G' : 'A', 18, 'center'); };
                [0, 1].forEach(k => {
                    const x = k ? 316 : 40;
                    box(x, 52, 120, 70, 'W', 2); T(x + 60, 68, 'BAT ' + (k + 1), 'W', 16, 'center');
                    T(x + 60, 92, bat[k] ? '28' : '--', bat[k] ? 'G' : 'A', 20, 'center'); T(x + 92, 92, 'V', 'C', 14);
                    T(x + 60, 112, bat[k] ? (dc && !ac1 ? '-12' : '0') : '--', 'G', 18, 'center'); T(x + 92, 112, 'A', 'C', 14);
                    bus(x, 150, 120, 'DC ' + (k + 1), dc && (ac1 || ac2));
                    bus(x, 250, 120, 'AC ' + (k + 1), k ? ac2 : ac1);
                    const gon = k ? g2 : g1; box(x, 340, 120, 92, gon ? 'W' : 'A', 2); T(x + 60, 356, 'GEN ' + (k + 1), gon ? 'W' : 'A', 16, 'center');
                    if (!S.sw['gen' + (k + 1)]) { T(x + 60, 400, 'OFF', 'W', 18, 'center'); return; }
                    T(x + 50, 380, gon ? '24' : '0', 'G', 18, 'right'); T(x + 56, 380, '%', 'C', 14);
                    T(x + 50, 402, gon ? '115' : '0', 'G', 18, 'right'); T(x + 56, 402, 'V', 'C', 14);
                    T(x + 50, 424, gon ? '400' : '0', 'G', 18, 'right'); T(x + 56, 424, 'HZ', 'C', 14);
                });
                bus(188, 150, 136, 'DC BAT', dc); bus(188, 200, 136, 'DC ESS', dc); bus(188, 250, 136, 'AC ESS', ac1 || ac2);
                box(196, 340, 120, 92, apuG ? 'W' : 'D', 2); T(256, 356, 'APU GEN', apuG ? 'W' : 'D', 15, 'center');
                if (S.apu.avail && !S.sw.apuGen) T(256, 400, 'OFF', 'W', 18, 'center');
                if (!tie) T(256, 316, 'BUS TIE OFF', 'A', 13, 'center');
                if (apuG) { T(256, 380, '20 %', 'G', 16, 'center'); T(256, 402, '115 V', 'G', 16, 'center'); T(256, 424, '400 HZ', 'G', 16, 'center'); }
                T(256, 300, 'EXT PWR', ext ? 'G' : (power.extAvail ? 'W' : 'D'), 15, 'center');
            },
            HYD({ g, T, L, title, box }) {
                title('HYD');
                const h = hydState(), sys = [['GREEN', 0, h.g, h.gp], ['BLUE', 1, h.b, h.b], ['YELLOW', 2, h.y, h.yp]];
                sys.forEach(([n, i, on, pump]) => {
                    const x = 96 + i * 160;
                    T(x, 70, n, 'W', 18, 'center'); T(x, 104, on ? '3000' : '0', on ? 'G' : 'A', 26, 'center');
                    L([[x, 122], [x, 250]], on ? 'G' : 'A', 3);
                    const pbOn = i === 0 ? S.sw.hyd1 : i === 1 ? S.sw.bluePump : S.sw.hyd2;
                    box(x - 26, 250, 52, 44, pump ? 'G' : 'A', 2.5); T(x, 272, pbOn ? (i === 1 ? 'ELEC' : String(i ? 2 : 1)) : 'OFF', pump ? 'G' : 'A', 16, 'center');
                    L([[x, 294], [x, 380]], on ? 'G' : 'A', 3); box(x - 14, 380, 28, 70, 'W', 2);
                    g.fillStyle = SC.G; g.fillRect(x - 12, on ? 400 : 392, 24, on ? 48 : 56);              // reservoir level
                });
                T(176, 200, 'PTU', S.sw.ptu ? 'W' : 'A', 14, 'center'); L([[96, 214], [256 - 40, 214]], h.ptu ? 'G' : 'D', 1.5); L([[256 + 40, 214], [416, 214]], h.ptu ? 'G' : 'D', 1.5);
                if (S.sw.yelPump) { T(470, 200, 'ELEC', h.y ? 'G' : 'A', 14, 'center'); L([[440, 214], [416, 214]], h.y ? 'G' : 'A', 2); }
            },
            FUEL({ T, L, title, box }) {
                title('FUEL');
                const fob = sdFob(), c = Math.max(0, fob - 2 * 5450), wing = (fob - c) / 2;
                T(256, 64, 'F.USED', 'W', 16, 'center'); T(256, 88, String(Math.round((SD.fu[0] + SD.fu[1]) / 10) * 10), 'G', 22, 'center'); T(300, 90, 'KG', 'C', 14);
                T(110, 88, String(Math.round(SD.fu[0] / 10) * 10), 'G', 20, 'center'); T(402, 88, String(Math.round(SD.fu[1] / 10) * 10), 'G', 20, 'center');
                L([[20, 300], [130, 220], [382, 220], [492, 300], [20, 300]], 'W', 2);
                L([[180, 220], [180, 300]], 'W', 1.5); L([[332, 220], [332, 300]], 'W', 1.5);
                T(100, 270, String(Math.round(wing / 10) * 10), 'G', 24, 'center'); T(412, 270, String(Math.round(wing / 10) * 10), 'G', 24, 'center'); T(256, 270, String(Math.round(c / 10) * 10), 'G', 24, 'center');
                [[90, 'L'], [226, 'CL'], [286, 'CR'], [422, 'R']].forEach(([x, k]) => { const on = (k === 'L' ? S.sw.pumpsL : k === 'R' ? S.sw.pumpsR : k === 'CL' ? S.sw.ctrL : S.sw.ctrR) && power.ac; box(x - 16, 312, 32, 28, on ? 'G' : 'A', 2); L(on ? [[x, 314], [x, 338]] : [[x - 12, 326], [x + 12, 326]], on ? 'G' : 'A'); });
                const xf = S.sw.xfeed && power.dc; T(256, 140, 'X FEED', 'W', 13, 'center');
                L([[110, 170], [236, 170]], 'G', 2); L([[276, 170], [402, 170]], 'G', 2); box(236, 158, 40, 24, xf ? 'G' : 'G', 2);
                L(xf ? [[240, 170], [272, 170]] : [[256, 160], [256, 180]], 'G', 2.5);
                if (!S.sw.fuelAuto) T(470, 140, 'MAN', 'W', 14, 'right');
                T(256, 400, 'FOB', 'W', 20, 'right'); T(380, 400, String(Math.round(fob / 10) * 10), 'G', 28, 'right'); T(388, 402, 'KG', 'C', 14);
                T(64, 430, 'APU', S.apu.avail ? 'G' : 'W', 16, 'center');
            },
            APU({ T, L, title, box }) {
                title('APU');
                const a = S.apu, avail = a.avail;
                if (avail) T(256, 62, 'AVAIL', 'G', 24, 'center');
                box(50, 90, 130, 92, power.apuGen ? 'W' : 'D', 2); T(115, 106, 'APU GEN', power.apuGen ? 'W' : 'D', 15, 'center');
                if (power.apuGen) { T(115, 130, '20 %', 'G', 16, 'center'); T(115, 152, '115 V', 'G', 16, 'center'); T(115, 172, '400 HZ', 'G', 16, 'center'); }
                T(400, 110, 'APU BLEED', 'W', 16, 'center'); T(400, 140, avail && S.sw.apuBleed ? '35' : (avail ? '35' : 'XX'), avail ? 'G' : 'A', 22, 'center'); T(436, 142, 'PSI', 'C', 14);
                T(150, 260, 'N', 'W', 20, 'center'); T(150, 300, String(Math.round(a.n)), 'G', 34, 'center'); T(190, 302, '%', 'C', 16);
                T(360, 260, 'EGT', 'W', 20, 'center'); T(360, 300, String(Math.round(a.egt / 5) * 5), 'G', 34, 'center'); T(410, 302, '°C', 'C', 16);
                T(256, 390, 'FLAP', 'W', 16, 'center'); T(256, 416, a.flap > 0.5 ? 'OPEN' : 'CLOSED', a.flap > 0.5 ? 'G' : 'W', 18, 'center');
            },
            COND({ T, L, title }) {
                title('COND');
                T(470, 22, 'TEMP :', 'W', 16, 'right'); T(474, 22, '°C', 'C', 14);
                L([[60, 150], [120, 90], [440, 90], [470, 150]], 'W', 2);
                [['CKPT', 110], ['FWD', 256], ['AFT', 400]].forEach(([n, x]) => { T(x, 120, n, 'W', 18, 'center'); T(x, 160, '24', 'G', 26, 'center'); T(x, 196, '22', 'G', 18, 'center'); });
                const air = (sdEngRun(0) && S.sw.bleed1) || (sdEngRun(1) && S.sw.bleed2) || (S.sw.apuBleed && S.apu.avail);
                const on = air && S.sw.hotAir && (S.sw.pack1 || S.sw.pack2);
                T(256, 300, 'HOT AIR', S.sw.hotAir ? 'W' : 'A', 16, 'center');
                T(256, 340, on ? 'OPEN' : 'CLOSED', on ? 'G' : 'W', 18, 'center');
            },
            DOOR({ T, L, title, box }) {
                title('DOOR/OXY');
                L([[256, 60], [290, 110], [296, 430], [256, 470], [216, 430], [222, 110], [256, 60]], 'W', 2);
                const d = (x, y, label, al) => { box(x - 8, y - 12, 16, 24, 'G', 2); T(al === 'right' ? x - 18 : x + 18, y, label, 'W', 14, al); };
                d(216, 130, 'CABIN', 'right'); d(296, 130, 'CABIN', 'left'); d(216, 420, 'CABIN', 'right'); d(296, 420, 'CABIN', 'left');
                d(296, 190, 'CARGO', 'left'); d(296, 360, 'CARGO', 'left'); d(256, 96, '', 'left');
                T(256, 250, 'EMER EXIT', 'W', 12, 'center');
                T(470, 70, 'OXY', 'W', 18, 'right'); T(470, 98, '1850', 'G', 22, 'right'); T(470, 120, 'PSI', 'C', 14, 'right');
                T(40, 70, 'SLIDE', 'W', 14);
            },
            WHEEL({ T, L, title, box, v }) {
                title('WHEEL');
                const gearDn = num(v.gearPosition, 0) < 0.5, pb = num(v.parkingBrake, 0) > 0.5, gsK = gs();
                T(256, 62, 'NORM BRK', 'W', 14, 'center'); T(256, 84, pb ? 'PARK BRK' : '', 'G', 16, 'center');
                // spoilers / ground spoilers, as on the real WHEEL page: so "spoilers" can be checked at touchdown
                const spl = num(v.airbrakesPosition, 0), armed = num(v.airbrakesArmed, 0) > 0.5;
                for (let i = 0; i < 5; i++) {
                    [[60 + i * 26, 1], [452 - i * 26, -1]].forEach(([x]) => {
                        L([[x - 9, 110], [x + 9, 110]], 'G', 3);                                      // retracted: a flat line
                        if (spl > 0.05) { const hh = 8 + spl * 22; L([[x, 108], [x, 108 - hh]], 'G', 3); L([[x - 6, 114 - hh], [x, 106 - hh], [x + 6, 114 - hh]], 'G', 3); }
                    });
                }
                T(256, 112, armed && spl < 0.05 ? 'GND SPLR ARMED' : '', 'G', 13, 'center');
                const temp = Math.round(60 + Math.min(240, gsK * 0.5)) ;
                [[110, 'L'], [402, 'R']].forEach(([x]) => {
                    box(x - 70, 180, 64, 90, 'W', 2); box(x + 6, 180, 64, 90, 'W', 2);
                    T(x - 38, 290, String(temp), 'G', 20, 'center'); T(x + 38, 290, String(temp), 'G', 20, 'center');
                    T(x, 150, gearDn ? '▼▼' : '', 'G', 26, 'center');
                });
                T(256, 150, gearDn ? '▼▼' : '', 'G', 26, 'center'); T(256, 120, 'NOSE', 'W', 14, 'center');
                T(256, 330, '°C', 'C', 16, 'center'); T(256, 380, 'A/SKID', 'W', 14, 'center'); T(256, 404, 'N/W STRG', 'W', 14, 'center');
            },
            'F/CTL'({ T, L, title, box, v }) {
                title('F/CTL');
                const ail = num((typeof controls !== 'undefined' && controls.roll), 0), elv = num((typeof controls !== 'undefined' && controls.pitch), 0), rud = num((typeof controls !== 'undefined' && controls.yaw), 0);
                const spl = num(v.airbrakesPosition, 0);
                const scale = (x, y, val, label) => { L([[x, y - 60], [x, y + 60]], 'W', 2); L([[x - 8, y], [x + 8, y]], 'W', 2); const yy = y - val * 55; L([[x - 14, yy], [x, yy - 6], [x, yy + 6], [x - 14, yy]], 'G', 3); T(x, y + 82, label, 'W', 14, 'center'); };
                scale(60, 170, ail, 'L AIL'); scale(452, 170, -ail, 'R AIL'); scale(140, 340, elv, 'L ELEV'); scale(372, 340, elv, 'R ELEV');
                for (let i = 0; i < 5; i++) { const x = 150 + i * 22, x2 = 362 - i * 22, hh = 6 + spl * 30; L([[x, 110], [x, 110 - hh]], 'G', 4); L([[x2, 110], [x2, 110 - hh]], 'G', 4); }
                T(256, 72, 'SPD BRK', 'W', 14, 'center');
                L([[180, 450], [256, 470], [332, 450]], 'W', 2); L([[256, 410], [256 + rud * 60, 460]], 'G', 3); T(256, 400, 'RUD', 'W', 14, 'center');
                T(256, 240, 'PITCH TRIM', 'W', 14, 'center'); T(256, 266, (num(v.trim, 0) * 10).toFixed(1) + '°', 'G', 18, 'center');
                T(256, 160, 'ELAC 1 2', 'G', 14, 'center'); T(256, 184, 'SEC 1 2 3', 'G', 14, 'center');
            },
            CRUISE({ T, L, title, v }) {
                T(256, 22, 'CRUISE', 'W', 24, 'center');
                T(40, 64, 'ENG', 'W', 20); T(256, 70, 'F.USED', 'W', 16, 'center'); T(256, 92, 'KG', 'C', 14, 'center');
                T(150, 94, String(Math.round(SD.fu[0] / 10) * 10), 'G', 22, 'center'); T(362, 94, String(Math.round(SD.fu[1] / 10) * 10), 'G', 22, 'center');
                T(256, 130, 'OIL', 'W', 16, 'center'); T(150, 130, '14.5', 'G', 22, 'center'); T(362, 130, '14.5', 'G', 22, 'center');
                T(256, 170, 'VIB N1', 'W', 14, 'center'); T(150, 170, '0.8', 'G', 20, 'center'); T(362, 170, '0.8', 'G', 20, 'center');
                L([[20, 210], [492, 210]], 'W', 1.5);
                T(40, 240, 'AIR', 'W', 20); const alt = Math.max(0, num(v.altitude, 0)); SD.cab += (Math.min(8000, alt * 0.2) - SD.cab) * 0.02;
                T(150, 290, 'LDG ELEV AUTO', 'W', 14, 'center'); T(400, 270, 'ΔP', 'W', 16, 'right'); T(470, 270, Math.max(0, (alt - SD.cab) / 5000).toFixed(1), 'G', 22, 'right');
                T(400, 310, 'CAB V/S', 'W', 16, 'right'); T(470, 310, '0', 'G', 22, 'right'); T(400, 350, 'CAB ALT', 'W', 16, 'right'); T(470, 350, String(Math.round(SD.cab / 50) * 50), 'G', 22, 'right');
                [['CKPT', 110], ['FWD', 256], ['AFT', 400]].forEach(([n, x]) => { T(x, 400, n, 'W', 14, 'center'); T(x, 428, '23', 'G', 20, 'center'); });
            },
            STS({ T }) { T(256, 22, 'STATUS', 'W', 26, 'center'); T(256, 120, 'NORMAL', 'G', 26, 'center'); }
        };
        // ---------------------------------------------------------------- performance mode for takeoff and landing
        // Potato mode, switched by hand: shadows only nearby, no anti-aliasing, coarser terrain, 80 % render resolution
        // and a slower lower ECAM. Nothing shared with other add-ons.
        const FOCUS = { on: false, saved: null };
        function focusTick() {
            const want = !!opt.potato && active();
            const doScene = want;
            if (want === FOCUS.on && doScene === !!FOCUS.saved) return;
            const sc = G().api.viewer.scene;
            if (doScene && !FOCUS.saved) {
                FOCUS.saved = { md: sc.shadowMap ? sc.shadowMap.maximumDistance : null, ms: sc.msaaSamples, sse: sc.globe ? sc.globe.maximumScreenSpaceError : null, res: G().api.viewer.resolutionScale };
                try { G().api.viewer.resolutionScale = Math.max(0.5, FOCUS.saved.res * 0.8); } catch (e) { /* ignore */ }
                if (sc.shadowMap && !(sc.shadowMap.maximumDistance <= 300)) sc.shadowMap.maximumDistance = 300;   // shadows stay, only nearby
                if (sc.msaaSamples > 1) sc.msaaSamples = 1;
                if (sc.globe && FOCUS.saved.sse != null) sc.globe.maximumScreenSpaceError = FOCUS.saved.sse * 1.5;
            } else if (!doScene && FOCUS.saved) {
                const sv = FOCUS.saved;
                if (sc.shadowMap && sv.md != null) sc.shadowMap.maximumDistance = sv.md;
                if (sv.ms > 1) sc.msaaSamples = sv.ms;
                if (sc.globe && sv.sse != null) sc.globe.maximumScreenSpaceError = sv.sse;
                try { if (sv.res) G().api.viewer.resolutionScale = sv.res; } catch (e) { /* ignore */ }
                FOCUS.saved = null;
            }
            FOCUS.on = want;
        }
        function updateLenses() { try { fanTick(); } catch (e) { /* ignore */ } try { focusTick(); } catch (e) { /* ignore */ } try { sdTick(); } catch (e) { /* ignore */ } try { mcTick(); } catch (e) { /* ignore */ } try { piTick(); } catch (e) { /* ignore */ } updateShader(); }
        try { G().api.viewer.scene.preRender.addEventListener(() => { try { updateLenses(); } catch (e) { /* ignore */ } }); } catch (e) {
            const iv = setInterval(() => { try { G().api.viewer.scene.preRender.addEventListener(() => { try { updateLenses(); } catch (x) { /* ignore */ } }); clearInterval(iv); } catch (x) { /* not ready */ } }, 1000);
        }
        // ---------------------------------------------------------------- potato mode switch (bottom bar)
        function potatoSet(on) { opt.potato = !!on; saveOpt(); try { W.dispatchEvent(new CustomEvent('a32x-potato')); } catch (e) { /* ignore */ } }
        (function potatoSwitch() {
            const css = document.createElement('style');
            css.textContent = '#a32x-potato.kx-barbtn{width:auto!important;min-width:0!important;max-width:none!important;padding:0 6px!important;background:transparent!important}' +
                '#a32x-potato .p-t{position:relative;display:block;width:34px;height:20px;border-radius:10px;background:#c7c7cc;transition:background .2s}' +
                '#a32x-potato .p-k{position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.35);transition:left .2s}' +
                '#a32x-potato.p-on .p-t{background:#34c759}#a32x-potato.p-on .p-k{left:16px}';
            document.head.appendChild(css);
            const sw = KX.barButton({ id: 'a32x-potato', order: 6.5, title: 'Potato mode', icon: '<span class="p-t"><span class="p-k"></span></span>', onClick: () => potatoSet(!opt.potato) });
            const paint = () => { sw.classList.toggle('p-on', !!opt.potato); sw.title = 'Potato mode: ' + (opt.potato ? 'ON' : 'OFF'); };
            W.addEventListener('a32x-potato', paint); paint();
        })();
        W.__kxA320Sys = { S, power, opt };
    })();





    }

    // start once GeoFS has loaded the aircraft and the 3D view
    (function wait(t0) {
        const g = W.geofs;
        if (g && g.aircraft && g.aircraft.instance && g.api && g.api.viewer) { setTimeout(start, 1500); return; }
        if (Date.now() - t0 > 120000) { console.warn('[A32x Pro] GeoFS not found'); return; }
        setTimeout(() => wait(t0), 250);
    })(Date.now());
})();
