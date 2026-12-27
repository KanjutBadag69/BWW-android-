//=============================================================================
// ForceLandscape.js
//=============================================================================
/*:
 * @plugindesc Keeps the game in landscape on phones: asks for landscape lock on
 * first touch and shows a "rotate your phone" screen in portrait.
 * @author Claude
 * @help
 * The lock needs fullscreen on most Android browsers, so it is requested on the
 * first tap. If the browser refuses, the rotate message stays until the phone
 * is turned sideways.
 */

(() => {
    'use strict';

    const STYLE = `
        #fl-rotate { position: fixed; inset: 0; z-index: 2000; display: none;
            flex-direction: column; align-items: center; justify-content: center;
            background: #000; color: #fff; font-family: GameFont, sans-serif;
            text-align: center; padding: 24px; box-sizing: border-box; }
        #fl-rotate .fl-icon { width: 64px; height: 64px; border: 3px solid #fff;
            border-radius: 8px; margin-bottom: 20px; transform: rotate(90deg); }
        #fl-rotate .fl-text { font-size: 18px; line-height: 1.6; }
        @media (orientation: portrait) { #fl-rotate { display: flex; } }
    `;

    function tryLock() {
        const orient = screen.orientation;
        if (!orient || !orient.lock) return;
        const go = () => orient.lock('landscape').catch(() => {});
        if (document.fullscreenElement || !document.documentElement.requestFullscreen) {
            go();
        } else {
            document.documentElement.requestFullscreen().then(go).catch(() => {});
        }
    }

    function build() {
        if (document.getElementById('fl-rotate')) return;

        const style = document.createElement('style');
        style.textContent = STYLE;
        document.head.appendChild(style);

        const overlay = document.createElement('div');
        overlay.id = 'fl-rotate';
        overlay.innerHTML = '<div class="fl-icon"></div>' +
            '<div class="fl-text">Putar HP Anda ke mode landscape<br>untuk bermain</div>';
        document.body.appendChild(overlay);

        // Browsers only allow orientation lock after a user gesture.
        document.addEventListener('pointerdown', tryLock, { once: true, capture: true });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', build);
    } else {
        build();
    }
})();
