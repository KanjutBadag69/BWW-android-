//=============================================================================
// TouchControls.js
//=============================================================================
/*:
 * @plugindesc On-screen touch controls: cross D-pad (left), run, menu and OK (right).
 * @author Claude
 * @help
 * Shows buttons only on touch devices. Each button sends the same key code
 * as the keyboard (arrows, Z = OK, Shift = run, Esc = menu), so no other game
 * code needs to change.
 */

(() => {
    'use strict';

    const KEYS = { left: 37, up: 38, right: 39, down: 40, ok: 90, menu: 27, run: 16 };

    const isTouchDevice = () =>
        (typeof Utils !== 'undefined' && Utils.isMobileDevice()) || navigator.maxTouchPoints > 0;

    // Input in RPG Maker MV listens on document for keydown/keyup and reads event.keyCode.
    function fireKey(type, keyCode) {
        const ev = new KeyboardEvent(type, { bubbles: true, cancelable: true });
        Object.defineProperty(ev, 'keyCode', { get: () => keyCode });
        Object.defineProperty(ev, 'which', { get: () => keyCode });
        document.dispatchEvent(ev);
    }

    // Colors sampled from the reference screenshot: body #363C4C, icons and edges #9DA1AE.
    const STYLE = `
        #tc-root { --s: clamp(52px, 15vh, 78px); --g: 4px;
            position: fixed; left: 0; right: 0; bottom: 0; z-index: 1000;
            display: flex; justify-content: space-between; align-items: flex-end;
            padding: 0 calc(14px + env(safe-area-inset-right, 0px)) calc(10px + env(safe-area-inset-bottom, 0px)) calc(14px + env(safe-area-inset-left, 0px));
            pointer-events: none; user-select: none; -webkit-user-select: none;
            -webkit-tap-highlight-color: transparent; font-family: GameFont, sans-serif; }
        #tc-root button { position: relative; pointer-events: auto; touch-action: none; cursor: pointer;
            background: rgba(54,60,76,0.88); color: #E6E8EE; padding: 0; margin: 0;
            border: 2px solid rgba(157,161,174,0.85); border-radius: 10px; outline: none;
            display: flex; align-items: center; justify-content: center; }
        #tc-root button::before { content: ""; position: absolute; inset: -10px; }
        #tc-root button.tc-on { background: rgba(157,161,174,0.45); transform: scale(0.97); }
        #tc-root button svg { width: 42%; height: 42%; fill: #9DA1AE; stroke: #9DA1AE; pointer-events: none; }
        #tc-root .tc-label { font-size: 18px; letter-spacing: 1px; pointer-events: none; }

        /* D-pad: a plus shape, arms touching, empty corners. */
        #tc-pad { display: grid; grid-template-columns: repeat(3, var(--s)); grid-template-rows: repeat(3, var(--s)); gap: 0; }
        #tc-pad button { border-radius: 8px; }
        #tc-pad .tc-center { border-radius: 0; pointer-events: none; background: rgba(54,60,76,0.88); border-color: transparent; }
        #tc-pad .tc-center::before { display: none; }

        /* Right cluster: run above, menu and a big OK at the thumb's rest position. */
        #tc-right { display: grid; grid-template-columns: calc(var(--s) * 1.05) calc(var(--s) * 1.55);
            grid-template-rows: calc(var(--s) * 0.8) calc(var(--s) * 1.45); gap: var(--g); align-items: end; }
        #tc-right .tc-run { grid-column: 2; grid-row: 1; width: 100%; height: 100%; border-radius: 22px; }
        #tc-right .tc-menu { grid-column: 1; grid-row: 2; height: calc(var(--s) * 1.05); align-self: end; }
        #tc-right .tc-ok { grid-column: 2; grid-row: 2; border-radius: 50%; width: 100%; height: 100%; }
        #tc-right .tc-ok .tc-label { font-size: 22px; }
    `;

    // Icons: arrow triangles, a running figure, and three menu bars.
    const ICONS = {
        up:    '<svg viewBox="0 0 24 24"><path d="M12 5 L20 17 L4 17 Z"/></svg>',
        down:  '<svg viewBox="0 0 24 24"><path d="M12 19 L4 7 L20 7 Z"/></svg>',
        left:  '<svg viewBox="0 0 24 24"><path d="M5 12 L17 4 L17 20 Z"/></svg>',
        right: '<svg viewBox="0 0 24 24"><path d="M19 12 L7 4 L7 20 Z"/></svg>',
        run:   '<svg viewBox="0 0 24 24" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">' +
               '<circle cx="15" cy="5" r="2" fill="#9DA1AE" stroke="none"/>' +
               '<path d="M13 8 L10 13 L14 15 L12 21"/><path d="M10 13 L6 11"/><path d="M14 15 L18 17"/><path d="M8 9 L12 10 L13 8"/></svg>',
        menu:  '<svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="3" rx="1.5"/><rect x="4" y="10.5" width="16" height="3" rx="1.5"/><rect x="4" y="16" width="16" height="3" rx="1.5"/></svg>',
    };

    function makeButton(content, keyCode, cls, isLabel) {
        const btn = document.createElement('button');
        btn.innerHTML = isLabel ? `<span class="tc-label">${content}</span>` : content;
        btn.className = cls || '';
        const vibrate = () => { if (navigator.vibrate) navigator.vibrate(8); };
        btn.addEventListener('pointerdown', e => {
            e.preventDefault();
            e.stopPropagation();
            btn.setPointerCapture(e.pointerId);
            btn.classList.add('tc-on');
            vibrate();
            fireKey('keydown', keyCode);
        });
        const release = e => {
            e.stopPropagation();
            if (!btn.classList.contains('tc-on')) return;
            btn.classList.remove('tc-on');
            fireKey('keyup', keyCode);
        };
        btn.addEventListener('pointerup', release);
        btn.addEventListener('pointercancel', release);
        btn.addEventListener('lostpointercapture', release);
        btn.addEventListener('contextmenu', e => e.preventDefault());
        return btn;
    }

    function build() {
        if (!isTouchDevice() || document.getElementById('tc-root')) return;

        const style = document.createElement('style');
        style.textContent = STYLE;
        document.head.appendChild(style);

        const root = document.createElement('div');
        root.id = 'tc-root';

        // Plus-shaped D-pad on the left. Cells: [row, col]; the center is a non-touch filler.
        const pad = document.createElement('div');
        pad.id = 'tc-pad';
        const arms = [
            ['up', 1, 2, KEYS.up], ['left', 2, 1, KEYS.left], ['right', 2, 3, KEYS.right], ['down', 3, 2, KEYS.down],
        ];
        const cells = [];
        for (let r = 1; r <= 3; r++) for (let c = 1; c <= 3; c++) cells.push([r, c]);
        for (const [r, c] of cells) {
            const arm = arms.find(a => a[1] === r && a[2] === c);
            if (arm) {
                const btn = makeButton(ICONS[arm[0]], arm[3], 'tc-arm', false);
                btn.style.gridRow = r; btn.style.gridColumn = c;
                pad.appendChild(btn);
            } else if (r === 2 && c === 2) {
                const center = document.createElement('div');
                center.className = 'tc-center';
                center.style.gridRow = r; center.style.gridColumn = c;
                pad.appendChild(center);
            } else {
                const empty = document.createElement('div');
                empty.style.gridRow = r; empty.style.gridColumn = c;
                pad.appendChild(empty);
            }
        }

        // Right cluster: run (top), menu (left, middle), OK (large, bottom-right).
        const right = document.createElement('div');
        right.id = 'tc-right';
        right.appendChild(makeButton(ICONS.run, KEYS.run, 'tc-run', false));
        right.appendChild(makeButton(ICONS.menu, KEYS.menu, 'tc-menu', false));
        right.appendChild(makeButton('OK', KEYS.ok, 'tc-ok', true));

        root.appendChild(pad);
        root.appendChild(right);
        document.body.appendChild(root);

        // Release everything if the page is hidden, so no key stays stuck down.
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                root.querySelectorAll('button.tc-on').forEach(b => b.dispatchEvent(new PointerEvent('pointerup')));
            }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', build);
    } else {
        build();
    }
})();
