// @ds-adherence-ignore -- placeholder scaffold (raw elements/hex/px by design)
/* BEGIN USAGE */
/**
 * <video-slot> — user-fillable VIDEO placeholder, sibling to <image-slot>.
 *
 * Unlike <image-slot>, a dropped clip is NOT persisted to a sidecar (video
 * is far too large to inline as a data-URL). The slot adopts a dropped /
 * browsed clip for the current SESSION only and plays it muted + looping —
 * perfect for demoing the interaction before real footage exists, or for
 * the user to preview their own clip. On reload it returns to the
 * placeholder state. When real hosted clips exist, set `src` and they play
 * straight away.
 *
 * Attributes:
 *   id           Identity key (used so swapping projects can reset cleanly).
 *   src          Optional hosted video URL (mp4/webm). Autoplays muted+loop.
 *   poster       Optional poster image URL shown before play.
 *   placeholder  Empty-state caption. (default 'Drop a clip')
 *
 * Size/shape come from ordinary CSS (width/height/aspect-ratio on a parent).
 */
/* END USAGE */

(() => {
  const ACCEPT = ['video/mp4', 'video/webm', 'video/quicktime', 'video/ogg'];

  const css =
    ':host{display:block;position:relative;overflow:hidden;background:' +
    '  repeating-linear-gradient(135deg,rgba(244,242,238,.05) 0 1px,transparent 1px 13px),#101013;' +
    '  color:rgba(244,242,238,.55);font:13px/1.35 system-ui,-apple-system,sans-serif}' +
    '.ring{position:absolute;inset:0;pointer-events:none;border:1.5px dashed rgba(244,242,238,.18);z-index:3}' +
    ':host([data-over]) .ring{border-color:#e4151b}' +
    ':host([data-over]){outline:2px solid #e4151b;outline-offset:-2px}' +
    ':host([data-filled]) .ring{display:none}' +
    'video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:none;background:#000}' +
    ':host([data-filled]) video{display:block}' +
    '.empty{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;' +
    '  justify-content:center;gap:14px;text-align:center;padding:18px;box-sizing:border-box;cursor:pointer;user-select:none}' +
    ':host([data-filled]) .empty{display:none}' +
    '.play{width:64px;height:64px;border-radius:50%;border:1.5px solid rgba(244,242,238,.3);' +
    '  display:flex;align-items:center;justify-content:center;transition:background .25s,border-color .25s,transform .25s}' +
    '.empty:hover .play{background:#e4151b;border-color:#e4151b;color:#fff;transform:scale(1.04)}' +
    '.play svg{width:22px;height:22px;margin-left:3px}' +
    '.cap{font-family:"JetBrains Mono",ui-monospace,monospace;font-size:11px;letter-spacing:.18em;' +
    '  text-transform:uppercase;max-width:90%}' +
    '.sub{font-size:11px;opacity:.7}.sub u{text-underline-offset:2px}' +
    '.empty:hover .sub u{color:rgba(244,242,238,.95)}' +
    // session-only badge + sound toggle, shown when a user clip is adopted
    '.live{position:absolute;left:12px;top:12px;z-index:4;display:none;align-items:center;gap:7px;' +
    '  font-family:"JetBrains Mono",ui-monospace,monospace;font-size:10px;letter-spacing:.16em;text-transform:uppercase;' +
    '  background:rgba(10,10,11,.6);backdrop-filter:blur(4px);padding:6px 10px;color:#f4f2ee}' +
    '.live::before{content:"";width:7px;height:7px;border-radius:50%;background:#e4151b;animation:lp 1.6s ease-in-out infinite}' +
    '@keyframes lp{0%,100%{opacity:1}50%{opacity:.3}}' +
    ':host([data-session]) .live{display:flex}' +
    '.snd{position:absolute;right:12px;bottom:12px;z-index:4;display:none;width:42px;height:42px;border-radius:50%;' +
    '  border:0;cursor:pointer;background:rgba(10,10,11,.6);backdrop-filter:blur(4px);color:#f4f2ee;align-items:center;justify-content:center}' +
    ':host([data-filled]) .snd{display:flex}.snd:hover{background:#e4151b}.snd svg{width:18px;height:18px}';

  const playIcon =
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
  const soundOff =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H2v6h4l5 4z"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';
  const soundOn =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a9 9 0 0 1 0 14"/></svg>';

  class VideoSlot extends HTMLElement {
    static get observedAttributes() { return ['placeholder', 'src', 'poster', 'id']; }

    constructor() {
      super();
      const root = this.attachShadow({ mode: 'open' });
      root.innerHTML =
        '<style>' + css + '</style>' +
        '<video part="video" muted loop playsinline preload="metadata"></video>' +
        '<div class="empty" part="empty">' +
        '  <div class="play">' + playIcon + '</div>' +
        '  <div class="cap"></div>' +
        '  <div class="sub">or <u>browse files</u></div>' +
        '</div>' +
        '<div class="live">Your clip · preview</div>' +
        '<button class="snd" aria-label="Toggle sound">' + soundOff + '</button>' +
        '<div class="ring" part="ring"></div>' +
        '<input type="file" accept="' + ACCEPT.join(',') + '" hidden>';
      this._video = root.querySelector('video');
      this._empty = root.querySelector('.empty');
      this._cap = root.querySelector('.cap');
      this._snd = root.querySelector('.snd');
      this._input = root.querySelector('input');
      this._depth = 0;
      this._objUrl = null;

      this._empty.addEventListener('click', () => this._input.click());
      this._input.addEventListener('change', () => {
        const f = this._input.files && this._input.files[0];
        if (f) this._ingest(f);
        this._input.value = '';
      });
      // click the video toggles play/pause
      this._video.addEventListener('click', () => {
        if (this._video.paused) this._video.play(); else this._video.pause();
      });
      this._snd.addEventListener('click', (e) => {
        e.stopPropagation();
        this._video.muted = !this._video.muted;
        this._snd.innerHTML = this._video.muted ? soundOff : soundOn;
        if (!this._video.paused) this._video.play().catch(() => {});
      });
    }

    connectedCallback() {
      ['dragenter', 'dragover', 'dragleave', 'drop'].forEach((t) => this.addEventListener(t, this));
      this._render();
    }
    disconnectedCallback() {
      ['dragenter', 'dragover', 'dragleave', 'drop'].forEach((t) => this.removeEventListener(t, this));
      this._revoke();
    }
    attributeChangedCallback() { if (this.shadowRoot) this._render(); }

    _revoke() { if (this._objUrl) { URL.revokeObjectURL(this._objUrl); this._objUrl = null; } }

    handleEvent(e) {
      if (e.type === 'dragenter' || e.type === 'dragover') {
        e.preventDefault(); e.stopPropagation();
        if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
        if (e.type === 'dragenter') this._depth++;
        this.setAttribute('data-over', '');
      } else if (e.type === 'dragleave') {
        if (--this._depth <= 0) { this._depth = 0; this.removeAttribute('data-over'); }
      } else if (e.type === 'drop') {
        e.preventDefault(); e.stopPropagation();
        this._depth = 0; this.removeAttribute('data-over');
        const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (f) this._ingest(f);
      }
    }

    _ingest(file) {
      if (!file || ACCEPT.indexOf(file.type) < 0) return;
      this._revoke();
      this._objUrl = URL.createObjectURL(file);
      this.setAttribute('data-session', '');
      this._video.src = this._objUrl;
      this._video.muted = true;
      this._snd.innerHTML = soundOff;
      this.setAttribute('data-filled', '');
      this._video.play().catch(() => {});
    }

    // Reset to placeholder (called when the lightbox swaps projects)
    reset() {
      this._revoke();
      this._video.pause();
      this._video.removeAttribute('src');
      this._video.load();
      this.removeAttribute('data-filled');
      this.removeAttribute('data-session');
    }

    _render() {
      this._cap.textContent = this.getAttribute('placeholder') || 'Drop a clip';
      const src = this.getAttribute('src');
      const poster = this.getAttribute('poster');
      if (poster) this._video.setAttribute('poster', poster);
      if (src && !this._objUrl) {
        this._video.src = src;
        this.setAttribute('data-filled', '');
        this.removeAttribute('data-session');
        this._video.play().catch(() => {});
      }
    }
  }

  if (!customElements.get('video-slot')) customElements.define('video-slot', VideoSlot);
})();
