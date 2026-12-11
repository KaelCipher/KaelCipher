(function (Scratch) {
  'use strict';

  const VERSION = '3.3';

  const state = {
    overlay: null, dialog: null, titleEl: null, iconEl: null,
    bodyEl: null, controlWrap: null, buttonsEl: null, closeBtn: null,
    progressFill: null, progressWrap: null,
    visible: false, stageLocked: true, blurBackground: true,
    theme: 'dark', colorKey: 'default', blurStrength: 24, radius: 16,
    width: 380, position: 'center',
    lastResult: null, lastCancelled: false,
    resolveFn: null, countdownTimer: null, progressTimer: null,
    closeEventSeq: 0, closeEventLastSeen: 0,
    prevFocus: null
  };

  let keyBound = false;
  let mqBound = false;

  const ICONS = {
    success: '<svg width="44" height="44" viewBox="0 0 44 44" fill="none"><circle cx="22" cy="22" r="20" fill="rgba(34,197,94,0.18)" stroke="#22c55e" stroke-width="2"/><path d="M14 22.5 L19.5 28 L30 17" stroke="#22c55e" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    error: '<svg width="44" height="44" viewBox="0 0 44 44" fill="none"><circle cx="22" cy="22" r="20" fill="rgba(255,69,58,0.18)" stroke="#ff453a" stroke-width="2"/><path d="M16 16 L28 28 M28 16 L16 28" stroke="#ff453a" stroke-width="2.8" stroke-linecap="round"/></svg>',
    warning: '<svg width="44" height="44" viewBox="0 0 44 44" fill="none"><path d="M22 6 L40 38 L4 38 Z" fill="rgba(255,210,63,0.18)" stroke="#ffd23f" stroke-width="2" stroke-linejoin="round"/><line x1="22" y1="18" x2="22" y2="27" stroke="#ffd23f" stroke-width="2.8" stroke-linecap="round"/><circle cx="22" cy="32" r="1.8" fill="#ffd23f"/></svg>',
    info: '<svg width="44" height="44" viewBox="0 0 44 44" fill="none"><circle cx="22" cy="22" r="20" fill="rgba(10,132,255,0.18)" stroke="#0a84ff" stroke-width="2"/><text x="22" y="30" text-anchor="middle" font-size="22" font-weight="700" fill="#0a84ff" font-family="Arial,sans-serif">i</text></svg>'
  };

  function svgURI(svg) { return 'data:image/svg+xml;base64,' + btoa(svg); }

  const BLOCK_ICONS = {
    alert: svgURI('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="20" cy="20" r="13"/><path d="M20 13.5v7.5"/><circle cx="20" cy="25.8" r="1.7" fill="#fff" stroke="none"/></svg>'),
    yesno: svgURI('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="20" cy="20" r="13"/><path d="M14.5 16.5a5.5 5.5 0 0 1 10.5 2c0 2.8-3 3.5-3 5.2"/><circle cx="20" cy="27.5" r="1.7" fill="#fff" stroke="none"/></svg>'),
    input: svgURI('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="15" width="28" height="11" rx="3"/><path d="M24 18.5v4"/></svg>'),
    multibtn: svgURI('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="8.5" width="28" height="8" rx="4"/><rect x="6" y="16" width="28" height="8" rx="4"/><rect x="6" y="23.5" width="28" height="8" rx="4"/></svg>'),
    iconalert: svgURI('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="20" cy="20" r="13"/><path d="M14.5 22.5c1.8 2.2 9.2 2.2 11 0"/><circle cx="15.5" cy="17.2" r="1.5" fill="#fff" stroke="none"/><circle cx="24.5" cy="17.2" r="1.5" fill="#fff" stroke="none"/></svg>'),
    password: svgURI('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="17.5" width="22" height="14" rx="3.5"/><path d="M14 17.5v-4.5a6 6 0 0 1 12 0v4.5"/><circle cx="20" cy="23.8" r="1.8" fill="#fff" stroke="none"/></svg>'),
    number: svgURI('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14 8.5l-2.5 23M28.5 8.5L26 31.5M10.5 15.5h19M10 24.5h19"/></svg>'),
    textarea: svgURI('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="6.5" width="22" height="27" rx="3.5"/><path d="M14.5 14h11M14.5 20h11M14.5 26h7"/></svg>'),
    dropdown: svgURI('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="12" width="28" height="16" rx="3.5"/><path d="M13.5 17.5l6.5 6.5 6.5-6.5"/></svg>'),
    radio: svgURI('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="20" cy="20" r="13"/><circle cx="20" cy="20" r="4.8" fill="#fff" stroke="none"/></svg>'),
    slider: svgURI('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h10.5M25.5 20H36"/><circle cx="20" cy="20" r="6.5" fill="#fff" stroke="none"/></svg>'),
    countdown: svgURI('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="20" cy="20" r="13"/><path d="M20 13.5V20l5.5 3"/></svg>'),
    progress: svgURI('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="16.5" width="30" height="7" rx="3.5"/><rect x="5" y="16.5" width="15" height="7" rx="3.5" fill="#fff" stroke="none"/></svg>'),
    setprogress: svgURI('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="21.5" width="30" height="7" rx="3.5"/><path d="M20 15v-6.5M16.5 11.5L20 8l3.5 3.5"/></svg>'),
    close: svgURI('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M13 13l14 14M27 13L13 27"/></svg>'),
    isopen: svgURI('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 20c4.5-6.5 26.5-6.5 31 0-4.5 6.5-26.5 6.5-31 0z"/><circle cx="20" cy="20" r="4.5"/></svg>'),
    lastresult: svgURI('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M27 11v6.5H10"/><path d="M16.5 11L10 17.5l6.5 6.5"/></svg>'),
    theme: svgURI('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="20" cy="20" r="7"/><path d="M20 4.5v4M20 31.5v4M4.5 20h4M31.5 20h4M9.3 9.3l2.8 2.8M27.9 27.9l2.8 2.8M30.7 9.3l-2.8 2.8M12.1 27.9l-2.8 2.8"/></svg>'),
    palette: svgURI('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="20" cy="20" r="13"/><circle cx="20" cy="20" r="6"/><circle cx="27.5" cy="27.5" r="3" fill="#fff" stroke="none"/></svg>'),
    backdrop: svgURI('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="6" width="28" height="28" rx="5"/><rect x="11" y="13" width="18" height="16" rx="4" fill="#fff" stroke="none"/></svg>'),
    radius: svgURI('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="24" height="24" rx="8"/></svg>'),
    closeevent: svgURI('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="20" cy="20" r="13"/><path d="M14.5 14.5l11 11M25.5 14.5l-11 11"/></svg>'),
    stagelock: svgURI('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="13.5" width="22" height="15" rx="3.5"/><path d="M14 13.5V10a6 6 0 0 1 12 0v3.5"/><circle cx="20" cy="19.8" r="1.8" fill="#fff" stroke="none"/><path d="M5 34h30"/></svg>'),
    blur: svgURI('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6c5.5 7 10.5 11.5 10.5 16.5a10.5 10.5 0 1 1-21 0C9.5 17.5 14.5 13 20 6z"/></svg>'),
    width: svgURI('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 20h28"/><path d="M13 13.5L6.5 20l6.5 6.5M27 13.5l6.5 6.5-6.5 6.5"/></svg>'),
    position: svgURI('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="20" cy="20" r="6.5"/><path d="M20 4.5v8M20 27.5v8M4.5 20h8M27.5 20h8"/></svg>'),
    sound: svgURI('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 16.5v7h4.5l7.5 6V10.5l-7.5 6z"/><path d="M25.5 14.5a8 8 0 0 1 0 11M29.5 11.5a12.5 12.5 0 0 1 0 17"/></svg>'),
    getter: svgURI('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="6" width="28" height="28" rx="6"/><path d="M13 20h14M20 13v14"/></svg>'),
    cancelled: svgURI('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="20" cy="20" r="13"/><path d="M14 14l12 12M26 14L14 26"/></svg>')
  };

  function injectCSS() {
    if (document.getElementById('mcp-style')) return;
    const css = `
    .mcp-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.22);
      backdrop-filter: blur(2px); -webkit-backdrop-filter: blur(2px);
      display: flex; align-items: center; justify-content: center;
      z-index: 99999;
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
      opacity: 0; transition: opacity 0.2s ease; pointer-events: auto; }
    .mcp-overlay.mcp-show { opacity: 1; }
    .mcp-overlay-noblur { backdrop-filter: none; -webkit-backdrop-filter: none; }
    .mcp-dialog { border-radius: var(--mcp-radius, 16px);
      position: relative; box-sizing: border-box;
      background: var(--lgd-bg);
      backdrop-filter: blur(var(--lgd-blur)) saturate(180%);
      -webkit-backdrop-filter: blur(var(--lgd-blur)) saturate(180%);
      border: 1px solid var(--lgd-border);
      box-shadow: 0 24px 64px rgba(0,0,0,0.35), 0 0 0 0.5px rgba(255,255,255,0.08) inset, 0 1px 0 rgba(255,255,255,0.10) inset;
      transform: translateY(8px) scale(0.98);
      transition: transform 0.2s ease-out, opacity 0.2s ease-out;
      opacity: 0; user-select: none; pointer-events: auto;
      display: flex; flex-direction: column;
      max-width: calc(100vw - 32px);
      max-height: calc(100vh - 32px); }
    .mcp-overlay.mcp-show .mcp-dialog { transform: translateY(0) scale(1); opacity: 1; }
    .mcp-header, .mcp-buttons, .mcp-progress-wrap, .mcp-control { flex-shrink: 0; }
    .mcp-body { flex-shrink: 1; overflow-y: auto; }
    .mcp-close { position: absolute; top: 10px; right: 12px; width: 20px; height: 20px;
      border-radius: 50%; border: none; background: transparent;
      color: var(--lgd-close-color); font-size: 16px; line-height: 1; cursor: pointer;
      display: flex; align-items: center; justify-content: center; opacity: 0.5;
      transition: opacity 0.15s, background 0.15s; z-index: 5; }
    .mcp-close:hover { opacity: 1; background: var(--lgd-close-hover); }
    .mcp-header { padding: 20px 24px 4px 24px; display: flex; flex-direction: column; align-items: center; gap: 10px; }
    .mcp-icon { display: flex; align-items: center; justify-content: center; }
    .mcp-title { font-size: 15px; font-weight: 700; color: var(--lgd-text); text-align: center; letter-spacing: 0.1px; line-height: 1.35; }
    .mcp-body { padding: 6px 24px 4px 24px; color: var(--lgd-text-secondary); font-size: 12.5px; line-height: 1.5; text-align: center; user-select: text; }
    .mcp-control { padding: 12px 24px 4px 24px; }
    .mcp-input, .mcp-textarea, .mcp-select { width: 100%; box-sizing: border-box; padding: 8px 10px;
      border-radius: 8px; border: 1px solid var(--lgd-input-border);
      background: var(--lgd-input-bg); color: var(--lgd-text); font-size: 13px; outline: none;
      transition: border-color 0.18s, box-shadow 0.18s; font-family: inherit; }
    .mcp-textarea { resize: vertical; min-height: 70px; max-height: 50vh; }
    .mcp-input:focus, .mcp-textarea:focus, .mcp-select:focus { border-color: var(--lgd-btn-primary); box-shadow: 0 0 0 3px var(--lgd-btn-primary-shadow); }
    .mcp-input::placeholder, .mcp-textarea::placeholder { color: var(--lgd-placeholder); }
    .mcp-radio-group, .mcp-check-group { display: flex; flex-direction: column; gap: 6px; text-align: left;
      max-height: 40vh; overflow-y: auto; }
    .mcp-radio-item, .mcp-check-item { display: flex; align-items: center; gap: 8px; padding: 6px 10px;
      border-radius: 7px; cursor: pointer; color: var(--lgd-text); font-size: 13px; transition: background 0.12s; }
    .mcp-radio-item:hover, .mcp-check-item:hover { background: var(--lgd-row-hover); }
    .mcp-radio-item input, .mcp-check-item input { accent-color: var(--lgd-btn-primary); width: 15px; height: 15px; }
    .mcp-slider-wrap { display: flex; flex-direction: column; gap: 6px; }
    .mcp-slider-row { display: flex; align-items: center; gap: 10px; }
    .mcp-slider { flex: 1; -webkit-appearance: none; appearance: none; height: 4px; border-radius: 2px;
      background: var(--lgd-track); outline: none; }
    .mcp-slider::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; width: 18px; height: 18px;
      border-radius: 50%; background: #fff; box-shadow: 0 1px 4px rgba(0,0,0,0.3); cursor: pointer; }
    .mcp-slider::-moz-range-thumb { width: 18px; height: 18px; border-radius: 50%; background: #fff; border: none;
      box-shadow: 0 1px 4px rgba(0,0,0,0.3); cursor: pointer; }
    .mcp-slider-val { min-width: 42px; text-align: center; font-size: 13px; font-weight: 600;
      color: var(--lgd-text); background: var(--lgd-input-bg); padding: 3px 8px; border-radius: 6px;
      border: 1px solid var(--lgd-input-border); }
    .mcp-dropdown { position: relative; }
    .mcp-dropdown-trigger { width: 100%; box-sizing: border-box; display: flex; align-items: center;
      justify-content: space-between; gap: 8px; padding: 8px 10px; border-radius: 8px;
      border: 1px solid var(--lgd-input-border); background: var(--lgd-input-bg);
      color: var(--lgd-text); font-size: 13px; cursor: pointer; font-family: inherit;
      transition: border-color 0.18s, box-shadow 0.18s; }
    .mcp-dropdown-trigger:hover { border-color: var(--lgd-btn-primary); }
    .mcp-dropdown-trigger:focus { border-color: var(--lgd-btn-primary); box-shadow: 0 0 0 3px var(--lgd-btn-primary-shadow); outline: none; }
    .mcp-dropdown-arrow { font-size: 10px; color: var(--lgd-text-secondary); transition: transform 0.15s; }
    .mcp-dropdown.open .mcp-dropdown-arrow { transform: rotate(180deg); }
    .mcp-dropdown-panel { position: absolute; top: calc(100% + 6px); left: 0; right: 0;
      background: var(--lgd-dropdown-bg); backdrop-filter: blur(18px) saturate(160%);
      -webkit-backdrop-filter: blur(18px) saturate(160%);
      border: 1px solid var(--lgd-dropdown-border); border-radius: 10px;
      box-shadow: 0 12px 32px rgba(0,0,0,0.30); max-height: 180px; overflow-y: auto;
      z-index: 10; display: none; }
    .mcp-dropdown.open .mcp-dropdown-panel { display: block; }
    .mcp-dropdown-item { padding: 8px 12px; font-size: 13px; color: var(--lgd-text); cursor: pointer; transition: background 0.1s; }
    .mcp-dropdown-item:hover { background: var(--lgd-row-hover); }
    .mcp-dropdown-item.selected { color: var(--lgd-btn-primary); font-weight: 600; background: var(--lgd-row-hover); }
    .mcp-progress-wrap { padding: 12px 24px 4px 24px; }
    .mcp-progress-bar { width: 100%; height: 6px; border-radius: 3px; background: var(--lgd-track); overflow: hidden; }
    .mcp-progress-fill { height: 100%; width: 0%; border-radius: 3px;
      background: linear-gradient(90deg, var(--lgd-btn-primary), var(--lgd-btn-primary-2));
      transition: width 0.3s ease; }
    .mcp-countdown { font-size: 11px; color: var(--lgd-text-secondary); text-align: center; padding-top: 4px; }
    .mcp-buttons { display: flex; gap: 8px; padding: 16px 24px 18px 24px; justify-content: center;
      flex-wrap: wrap; max-height: 45vh; overflow-y: auto; }
    .mcp-btn { padding: 6px 16px; border-radius: 8px; border: 1px solid var(--lgd-btn-border);
      background: var(--lgd-btn-bg); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);
      color: var(--lgd-text); font-size: 13px; font-weight: 500; cursor: pointer;
      transition: transform 0.08s, background 0.12s, box-shadow 0.12s; font-family: inherit; min-width: 64px; }
    .mcp-btn:hover { background: var(--lgd-btn-hover); }
    .mcp-btn:active { transform: scale(0.96); }
    .mcp-btn.primary { background: linear-gradient(145deg, var(--lgd-btn-primary), var(--lgd-btn-primary-2));
      border-color: var(--lgd-btn-primary-border); color: #fff; font-weight: 600;
      box-shadow: 0 1px 4px var(--lgd-btn-primary-shadow); }
    .mcp-btn.primary:hover { background: linear-gradient(145deg, var(--lgd-btn-primary-hover), var(--lgd-btn-primary-2-hover)); }
    .mcp-btn.danger { background: linear-gradient(145deg, #ff453a, #d70015); border-color: rgba(255,255,255,0.15); color: #fff; font-weight: 600; }
    .mcp-dialog[data-theme="dark"] { --lgd-bg: linear-gradient(160deg, rgba(44,44,52,0.75), rgba(30,30,36,0.80)); --lgd-border: rgba(255,255,255,0.10); --lgd-text: rgba(255,255,255,0.94); --lgd-text-secondary: rgba(255,255,255,0.60); --lgd-close-color: rgba(255,255,255,0.7); --lgd-close-hover: rgba(255,255,255,0.12); --lgd-input-bg: rgba(0,0,0,0.28); --lgd-input-border: rgba(255,255,255,0.12); --lgd-placeholder: rgba(255,255,255,0.32); --lgd-btn-bg: rgba(255,255,255,0.08); --lgd-btn-hover: rgba(255,255,255,0.14); --lgd-btn-border: rgba(255,255,255,0.10); --lgd-row-hover: rgba(255,255,255,0.07); --lgd-track: rgba(255,255,255,0.15); --lgd-dropdown-bg: rgba(38,38,46,0.82); --lgd-dropdown-border: rgba(255,255,255,0.14); --lgd-btn-primary: #0a84ff; --lgd-btn-primary-2: #0066cc; --lgd-btn-primary-hover: #1a94ff; --lgd-btn-primary-2-hover: #0a74dd; --lgd-btn-primary-border: rgba(255,255,255,0.15); --lgd-btn-primary-shadow: rgba(10,132,255,0.3); }
    .mcp-dialog[data-theme="light"] { --lgd-bg: linear-gradient(160deg, rgba(255,255,255,0.72), rgba(242,242,248,0.78)); --lgd-border: rgba(0,0,0,0.08); --lgd-text: rgba(0,0,0,0.88); --lgd-text-secondary: rgba(0,0,0,0.55); --lgd-close-color: rgba(0,0,0,0.5); --lgd-close-hover: rgba(0,0,0,0.08); --lgd-input-bg: rgba(255,255,255,0.65); --lgd-input-border: rgba(0,0,0,0.12); --lgd-placeholder: rgba(0,0,0,0.30); --lgd-btn-bg: rgba(255,255,255,0.55); --lgd-btn-hover: rgba(255,255,255,0.85); --lgd-btn-border: rgba(0,0,0,0.08); --lgd-row-hover: rgba(0,0,0,0.05); --lgd-track: rgba(0,0,0,0.12); --lgd-dropdown-bg: rgba(255,255,255,0.82); --lgd-dropdown-border: rgba(0,0,0,0.10); --lgd-btn-primary: #0a84ff; --lgd-btn-primary-2: #0066cc; --lgd-btn-primary-hover: #1a94ff; --lgd-btn-primary-2-hover: #0a74dd; --lgd-btn-primary-border: rgba(255,255,255,0.35); --lgd-btn-primary-shadow: rgba(10,132,255,0.3); }
    .mcp-dialog[data-color="pink"] { --lgd-bg: linear-gradient(160deg, rgba(244,167,185,0.92), rgba(252,228,236,0.95)); --lgd-border: rgba(180,80,120,0.28); --lgd-text: #5c3a46; --lgd-text-secondary: rgba(92,58,70,0.62); --lgd-close-color: rgba(92,58,70,0.7); --lgd-close-hover: rgba(92,58,70,0.12); --lgd-input-bg: rgba(255,255,255,0.6); --lgd-input-border: rgba(180,80,120,0.22); --lgd-placeholder: rgba(92,58,70,0.38); --lgd-btn-bg: rgba(255,255,255,0.55); --lgd-btn-hover: rgba(255,255,255,0.85); --lgd-btn-border: rgba(180,80,120,0.18); --lgd-row-hover: rgba(92,58,70,0.06); --lgd-track: rgba(92,58,70,0.16); --lgd-dropdown-bg: rgba(252,228,236,0.85); --lgd-dropdown-border: rgba(180,80,120,0.25); --lgd-btn-primary: #e06a8a; --lgd-btn-primary-2: #c94f73; --lgd-btn-primary-hover: #ef7f9d; --lgd-btn-primary-2-hover: #d95f83; --lgd-btn-primary-border: rgba(255,255,255,0.35); --lgd-btn-primary-shadow: rgba(224,106,138,0.35); }
    .mcp-dialog[data-color="mint"] { --lgd-bg: linear-gradient(160deg, rgba(163,230,207,0.92), rgba(224,247,238,0.95)); --lgd-border: rgba(50,130,95,0.28); --lgd-text: #2f5d4d; --lgd-text-secondary: rgba(47,93,77,0.62); --lgd-close-color: rgba(47,93,77,0.7); --lgd-close-hover: rgba(47,93,77,0.12); --lgd-input-bg: rgba(255,255,255,0.6); --lgd-input-border: rgba(50,130,95,0.22); --lgd-placeholder: rgba(47,93,77,0.38); --lgd-btn-bg: rgba(255,255,255,0.55); --lgd-btn-hover: rgba(255,255,255,0.85); --lgd-btn-border: rgba(50,130,95,0.18); --lgd-row-hover: rgba(47,93,77,0.06); --lgd-track: rgba(47,93,77,0.16); --lgd-dropdown-bg: rgba(224,247,238,0.85); --lgd-dropdown-border: rgba(50,130,95,0.25); --lgd-btn-primary: #2fa377; --lgd-btn-primary-2: #238e63; --lgd-btn-primary-hover: #3fb788; --lgd-btn-primary-2-hover: #2a9a6e; --lgd-btn-primary-border: rgba(255,255,255,0.35); --lgd-btn-primary-shadow: rgba(47,163,119,0.35); }
    .mcp-dialog[data-color="butter"] { --lgd-bg: linear-gradient(160deg, rgba(255,232,163,0.92), rgba(255,248,222,0.95)); --lgd-border: rgba(160,125,40,0.28); --lgd-text: #6b5a20; --lgd-text-secondary: rgba(107,90,32,0.62); --lgd-close-color: rgba(107,90,32,0.7); --lgd-close-hover: rgba(107,90,32,0.12); --lgd-input-bg: rgba(255,255,255,0.6); --lgd-input-border: rgba(160,125,40,0.22); --lgd-placeholder: rgba(107,90,32,0.38); --lgd-btn-bg: rgba(255,255,255,0.55); --lgd-btn-hover: rgba(255,255,255,0.85); --lgd-btn-border: rgba(160,125,40,0.18); --lgd-row-hover: rgba(107,90,32,0.06); --lgd-track: rgba(107,90,32,0.16); --lgd-dropdown-bg: rgba(255,248,222,0.85); --lgd-dropdown-border: rgba(160,125,40,0.25); --lgd-btn-primary: #d9a520; --lgd-btn-primary-2: #bd8f18; --lgd-btn-primary-hover: #e7b73a; --lgd-btn-primary-2-hover: #cb9d26; --lgd-btn-primary-border: rgba(255,255,255,0.35); --lgd-btn-primary-shadow: rgba(217,165,32,0.35); }
    .mcp-dialog[data-color="lavender"] { --lgd-bg: linear-gradient(160deg, rgba(201,192,240,0.92), rgba(235,231,252,0.95)); --lgd-border: rgba(120,105,190,0.28); --lgd-text: #4a4370; --lgd-text-secondary: rgba(74,67,112,0.62); --lgd-close-color: rgba(74,67,112,0.7); --lgd-close-hover: rgba(74,67,112,0.12); --lgd-input-bg: rgba(255,255,255,0.6); --lgd-input-border: rgba(120,105,190,0.22); --lgd-placeholder: rgba(74,67,112,0.38); --lgd-btn-bg: rgba(255,255,255,0.55); --lgd-btn-hover: rgba(255,255,255,0.85); --lgd-btn-border: rgba(120,105,190,0.18); --lgd-row-hover: rgba(74,67,112,0.06); --lgd-track: rgba(74,67,112,0.16); --lgd-dropdown-bg: rgba(235,231,252,0.85); --lgd-dropdown-border: rgba(120,105,190,0.25); --lgd-btn-primary: #7b6cd6; --lgd-btn-primary-2: #6657c2; --lgd-btn-primary-hover: #8d7fe0; --lgd-btn-primary-2-hover: #7869cd; --lgd-btn-primary-border: rgba(255,255,255,0.35); --lgd-btn-primary-shadow: rgba(123,108,214,0.35); }
    .mcp-dialog[data-color="sky"] { --lgd-bg: linear-gradient(160deg, rgba(168,216,240,0.92), rgba(226,242,252,0.95)); --lgd-border: rgba(60,140,190,0.28); --lgd-text: #2f5570; --lgd-text-secondary: rgba(47,85,112,0.62); --lgd-close-color: rgba(47,85,112,0.7); --lgd-close-hover: rgba(47,85,112,0.12); --lgd-input-bg: rgba(255,255,255,0.6); --lgd-input-border: rgba(60,140,190,0.22); --lgd-placeholder: rgba(47,85,112,0.38); --lgd-btn-bg: rgba(255,255,255,0.55); --lgd-btn-hover: rgba(255,255,255,0.85); --lgd-btn-border: rgba(60,140,190,0.18); --lgd-row-hover: rgba(47,85,112,0.06); --lgd-track: rgba(47,85,112,0.16); --lgd-dropdown-bg: rgba(226,242,252,0.85); --lgd-dropdown-border: rgba(60,140,190,0.25); --lgd-btn-primary: #2f9de0; --lgd-btn-primary-2: #2383c4; --lgd-btn-primary-hover: #46b0ec; --lgd-btn-primary-2-hover: #2f92d2; --lgd-btn-primary-border: rgba(255,255,255,0.35); --lgd-btn-primary-shadow: rgba(47,157,224,0.35); }
    .mcp-dialog[data-color="peach"] { --lgd-bg: linear-gradient(160deg, rgba(255,216,181,0.92), rgba(255,242,230,0.95)); --lgd-border: rgba(180,110,55,0.28); --lgd-text: #6b4526; --lgd-text-secondary: rgba(107,69,38,0.62); --lgd-close-color: rgba(107,69,38,0.7); --lgd-close-hover: rgba(107,69,38,0.12); --lgd-input-bg: rgba(255,255,255,0.6); --lgd-input-border: rgba(180,110,55,0.22); --lgd-placeholder: rgba(107,69,38,0.38); --lgd-btn-bg: rgba(255,255,255,0.55); --lgd-btn-hover: rgba(255,255,255,0.85); --lgd-btn-border: rgba(180,110,55,0.18); --lgd-row-hover: rgba(107,69,38,0.06); --lgd-track: rgba(107,69,38,0.16); --lgd-dropdown-bg: rgba(255,242,230,0.85); --lgd-dropdown-border: rgba(180,110,55,0.25); --lgd-btn-primary: #e08a45; --lgd-btn-primary-2: #c67330; --lgd-btn-primary-hover: #ef9d5b; --lgd-btn-primary-2-hover: #d6863d; --lgd-btn-primary-border: rgba(255,255,255,0.35); --lgd-btn-primary-shadow: rgba(224,138,69,0.35); }
    .mcp-dialog[data-color="matcha"] { --lgd-bg: linear-gradient(160deg, rgba(197,225,165,0.92), rgba(233,244,220,0.95)); --lgd-border: rgba(120,150,70,0.28); --lgd-text: #4a5c33; --lgd-text-secondary: rgba(74,92,51,0.62); --lgd-close-color: rgba(74,92,51,0.7); --lgd-close-hover: rgba(74,92,51,0.12); --lgd-input-bg: rgba(255,255,255,0.6); --lgd-input-border: rgba(120,150,70,0.22); --lgd-placeholder: rgba(74,92,51,0.38); --lgd-btn-bg: rgba(255,255,255,0.55); --lgd-btn-hover: rgba(255,255,255,0.85); --lgd-btn-border: rgba(120,150,70,0.18); --lgd-row-hover: rgba(74,92,51,0.06); --lgd-track: rgba(74,92,51,0.16); --lgd-dropdown-bg: rgba(233,244,220,0.85); --lgd-dropdown-border: rgba(120,150,70,0.25); --lgd-btn-primary: #86a93e; --lgd-btn-primary-2: #71912f; --lgd-btn-primary-hover: #9abf50; --lgd-btn-primary-2-hover: #7fa33a; --lgd-btn-primary-border: rgba(255,255,255,0.35); --lgd-btn-primary-shadow: rgba(134,169,62,0.35); }
    .mcp-dialog[data-color="coral"] { --lgd-bg: linear-gradient(160deg, rgba(251,193,184,0.92), rgba(254,232,228,0.95)); --lgd-border: rgba(190,90,80,0.28); --lgd-text: #6b3f39; --lgd-text-secondary: rgba(107,63,57,0.62); --lgd-close-color: rgba(107,63,57,0.7); --lgd-close-hover: rgba(107,63,57,0.12); --lgd-input-bg: rgba(255,255,255,0.6); --lgd-input-border: rgba(190,90,80,0.22); --lgd-placeholder: rgba(107,63,57,0.38); --lgd-btn-bg: rgba(255,255,255,0.55); --lgd-btn-hover: rgba(255,255,255,0.85); --lgd-btn-border: rgba(190,90,80,0.18); --lgd-row-hover: rgba(107,63,57,0.06); --lgd-track: rgba(107,63,57,0.16); --lgd-dropdown-bg: rgba(254,232,228,0.85); --lgd-dropdown-border: rgba(190,90,80,0.25); --lgd-btn-primary: #e0655a; --lgd-btn-primary-2: #c74c43; --lgd-btn-primary-hover: #ef7d72; --lgd-btn-primary-2-hover: #d86055; --lgd-btn-primary-border: rgba(255,255,255,0.35); --lgd-btn-primary-shadow: rgba(224,101,90,0.35); }
    @media (max-width: 480px) {
      .mcp-header { padding: 16px 18px 4px 18px; }
      .mcp-body, .mcp-control, .mcp-progress-wrap { padding-left: 18px; padding-right: 18px; }
      .mcp-buttons { padding: 12px 18px 14px 18px; }
    }
    `;
    const style = document.createElement('style');
    style.id = 'mcp-style';
    style.textContent = css;
    document.head.appendChild(style);
  }

  function getFocusable() {
    if (!state.dialog) return [];
    return Array.from(state.dialog.querySelectorAll(
      'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )).filter((el) => el.getClientRects().length > 0);
  }

  function onGlobalKey(e) {
    if (!state.visible) return;
    if (e.isComposing) return;
    const ae = document.activeElement;
    const inDialog = !!(ae && state.dialog && state.dialog.contains(ae));

    if (e.key === 'Escape') {
      e.preventDefault();
      closeDialog(null, true);
      return;
    }

    if (e.key === 'Tab') {
      const f = getFocusable();
      if (f.length === 0) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey) {
        if (ae === first || !inDialog) { e.preventDefault(); last.focus(); }
      } else {
        if (ae === last || !inDialog) { e.preventDefault(); first.focus(); }
      }
      return;
    }

    if (e.key === 'Enter' && !inDialog) {
      const primary = state.buttonsEl ? state.buttonsEl.querySelector('.mcp-btn.primary') : null;
      if (primary) { e.preventDefault(); primary.click(); }
    }
  }

  function bindGlobalKey() {
    if (keyBound) return;
    document.addEventListener('keydown', onGlobalKey);
    keyBound = true;
  }

  function guardKeydown(el, onEnter) {
    el.addEventListener('keydown', (e) => {
      if (e.isComposing) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closeDialog(null, true);
        return;
      }
      if (e.key === 'Enter' && onEnter) {
        e.preventDefault();
        e.stopPropagation();
        onEnter();
        return;
      }
      if (e.key !== 'Tab') e.stopPropagation();
    });
  }

  let audioCtx = null;

  function ensureAudio() {
    try {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        audioCtx = new AC();
      }
      if (audioCtx.state === 'suspended') {
        const p = audioCtx.resume();
        if (p && p.catch) p.catch(() => {});
      }
    } catch (e) {}
    return audioCtx;
  }

  function bindAudioWarmup() {
    const handler = () => { ensureAudio(); };
    const opts = { capture: true, passive: true };
    document.addEventListener('pointerdown', handler, opts);
    document.addEventListener('keydown', handler, opts);
  }

  function playTone(ctx, type) {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    if (type === 'success') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.setValueAtTime(880, now + 0.08);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.start(now); osc.stop(now + 0.25);
    } else if (type === 'error') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.setValueAtTime(160, now + 0.12);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.start(now); osc.stop(now + 0.3);
    } else if (type === 'warning') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(440, now);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.start(now); osc.stop(now + 0.15);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.start(now); osc.stop(now + 0.18);
    }
  }

  function playSound(type) {
    try {
      const ctx = ensureAudio();
      if (!ctx) return;
      if (ctx.state !== 'running') {
        const p = ctx.resume();
        if (p && p.then) {
          p.then(() => { if (ctx.state === 'running') playTone(ctx, type); }).catch(() => {});
        }
        return;
      }
      playTone(ctx, type);
    } catch (e) {}
  }

  function resolveTheme() {
    let t = state.theme;
    if (t === 'auto') {
      t = (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
    }
    return t;
  }

  function buildDialog() {
    if (state.dialog) return;

    const overlay = document.createElement('div');
    overlay.className = 'mcp-overlay';
    if (!state.blurBackground) overlay.classList.add('mcp-overlay-noblur');

    const dialog = document.createElement('div');
    dialog.className = 'mcp-dialog';
    dialog.dataset.theme = resolveTheme();
    dialog.dataset.color = state.colorKey;
    dialog.style.setProperty('--lgd-blur', state.blurStrength + 'px');
    dialog.style.setProperty('--mcp-radius', state.radius + 'px');
    dialog.style.width = state.width + 'px';

    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');

    const closeBtn = document.createElement('button');
    closeBtn.className = 'mcp-close';
    closeBtn.type = 'button';
    closeBtn.innerHTML = '&times;';
    closeBtn.title = '关闭';
    closeBtn.setAttribute('aria-label', '关闭');

    const header = document.createElement('div');
    header.className = 'mcp-header';

    const iconEl = document.createElement('div');
    iconEl.className = 'mcp-icon';
    iconEl.style.display = 'none';

    const titleEl = document.createElement('div');
    titleEl.className = 'mcp-title';
    titleEl.textContent = '提示';
    titleEl.id = 'mcp-title-' + Math.random().toString(36).slice(2, 8);
    dialog.setAttribute('aria-labelledby', titleEl.id);

    header.appendChild(iconEl);
    header.appendChild(titleEl);

    const bodyEl = document.createElement('div');
    bodyEl.className = 'mcp-body';

    const controlWrap = document.createElement('div');
    controlWrap.className = 'mcp-control';
    controlWrap.style.display = 'none';

    const progressWrap = document.createElement('div');
    progressWrap.className = 'mcp-progress-wrap';
    progressWrap.style.display = 'none';

    const progressBar = document.createElement('div');
    progressBar.className = 'mcp-progress-bar';
    const progressFill = document.createElement('div');
    progressFill.className = 'mcp-progress-fill';
    progressBar.appendChild(progressFill);
    progressWrap.appendChild(progressBar);

    const buttonsEl = document.createElement('div');
    buttonsEl.className = 'mcp-buttons';

    dialog.appendChild(closeBtn);
    dialog.appendChild(header);
    dialog.appendChild(bodyEl);
    dialog.appendChild(controlWrap);
    dialog.appendChild(progressWrap);
    dialog.appendChild(buttonsEl);
    overlay.appendChild(dialog);
    document.body.appendChild(overlay);

    state.overlay = overlay;
    state.dialog = dialog;
    state.titleEl = titleEl;
    state.iconEl = iconEl;
    state.bodyEl = bodyEl;
    state.controlWrap = controlWrap;
    state.buttonsEl = buttonsEl;
    state.closeBtn = closeBtn;
    state.progressFill = progressFill;
    state.progressWrap = progressWrap;
    state.prevFocus = document.activeElement;

    closeBtn.addEventListener('click', () => closeDialog(null, true));
    bindGlobalKey();
  }

  function applyStageLock() {
    if (!state.overlay || !state.dialog) return;
    state.overlay.style.pointerEvents = state.stageLocked ? 'auto' : 'none';
    state.dialog.style.pointerEvents = 'auto';
  }

  function applyPosition() {
    if (!state.overlay || !state.dialog) return;
    state.overlay.style.alignItems = 'center';
    state.overlay.style.justifyContent = 'center';
    if (state.position !== 'center') {
      state.overlay.style.alignItems = state.position.startsWith('t') ? 'flex-start' : 'flex-end';
      state.overlay.style.justifyContent = state.position.endsWith('l') ? 'flex-start' : 'flex-end';
      state.dialog.style.margin = '24px';
    } else {
      state.dialog.style.margin = '';
    }
  }

  function abandonCurrentDialog() {
    if (state.countdownTimer) { clearInterval(state.countdownTimer); state.countdownTimer = null; }
    if (state.progressTimer) { clearTimeout(state.progressTimer); state.progressTimer = null; }
    if (!state.dialog && !state.overlay) return;

    const resolve = state.resolveFn;
    state.resolveFn = null;

    const prev = state.prevFocus;
    state.prevFocus = null;

    if (state.overlay) {
      try { state.overlay.remove(); } catch (e) {}
    }
    state.overlay = null;
    state.dialog = null;
    state.titleEl = null;
    state.iconEl = null;
    state.bodyEl = null;
    state.controlWrap = null;
    state.buttonsEl = null;
    state.closeBtn = null;
    state.progressFill = null;
    state.progressWrap = null;

    if (state.visible) {
      state.visible = false;
      state.closeEventSeq++;
      state.lastResult = null;
      state.lastCancelled = true;
    }

    if (prev && prev !== document.body && typeof prev.focus === 'function') {
      try { prev.focus(); } catch (e) {}
    }

    if (resolve) resolve(null);
  }

  function showDialog(setupFn) {
    abandonCurrentDialog();
    buildDialog();
    applyPosition();

    if (setupFn) setupFn();

    state.visible = true;
    applyStageLock();

    void state.overlay.offsetWidth;
    state.overlay.classList.add('mcp-show');
  }

  function closeDialog(result, cancelled) {
    if (!state.visible) return;
    const overlay = state.overlay;

    state.lastResult = result;
    state.lastCancelled = !!cancelled;
    state.visible = false;
    state.closeEventSeq++;

    if (state.countdownTimer) { clearInterval(state.countdownTimer); state.countdownTimer = null; }
    if (state.progressTimer) { clearTimeout(state.progressTimer); state.progressTimer = null; }

    if (overlay) {
      overlay.classList.remove('mcp-show');
      overlay.style.pointerEvents = 'none';
    }

    const resolve = state.resolveFn;
    state.resolveFn = null;

    const prev = state.prevFocus;
    state.prevFocus = null;

    setTimeout(() => {
      if (overlay && state.overlay === overlay) {
        try { overlay.remove(); } catch (e) {}
        state.overlay = null;
        state.dialog = null;
      }
    }, 220);

    if (prev && prev !== document.body && typeof prev.focus === 'function') {
      try { prev.focus(); } catch (e) {}
    }

    if (resolve) resolve(result);
  }

  function makeButton(text, primary, danger, onClick) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mcp-btn' + (primary ? ' primary' : '') + (danger ? ' danger' : '');
    btn.textContent = text;
    btn.addEventListener('click', onClick);
    return btn;
  }

  function clearButtons() { state.buttonsEl.innerHTML = ''; }

  function resetControl() {
    state.controlWrap.innerHTML = '';
    state.controlWrap.style.display = 'none';
    state.progressWrap.style.display = 'none';
    state.iconEl.style.display = 'none';
    state.iconEl.innerHTML = '';
    state.bodyEl.style.display = '';
  }

  function applyTheme() {
    if (!state.dialog) return;
    state.dialog.dataset.theme = resolveTheme();
    state.dialog.dataset.color = state.colorKey;
  }

  function bindThemeAuto() {
    if (mqBound || !window.matchMedia) return;
    mqBound = true;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => { if (state.theme === 'auto') applyTheme(); };
    if (mq.addEventListener) mq.addEventListener('change', handler);
    else if (mq.addListener) mq.addListener(handler);
  }

  class MacPopup {
    constructor() {
      injectCSS();
      bindThemeAuto();
      bindAudioWarmup();

      if (Scratch.vm && typeof Scratch.vm.on === 'function') {
        Scratch.vm.on('PROJECT_STOP_ALL', abandonCurrentDialog);
        Scratch.vm.on('PROJECT_START', abandonCurrentDialog);
      }
    }

    getInfo() {
      return {
        id: 'macpopup',
        name: 'MacPopup',
        color1: '#2f54d6',
        color2: '#1d3aa8',
        version: VERSION,
        blocks: [
          { opcode: 'whenDialogClosed', blockType: Scratch.BlockType.EVENT, blockIconURI: BLOCK_ICONS.closeevent, text: '当弹窗被关闭' },

          { opcode: 'showAlert', blockType: Scratch.BlockType.COMMAND, blockIconURI: BLOCK_ICONS.alert,
            text: '提示弹窗 标题[title] 内容[content]',
            arguments: { title: { type: Scratch.ArgumentType.STRING, defaultValue: '提示' }, content: { type: Scratch.ArgumentType.STRING, defaultValue: '操作完成。' } } },

          { opcode: 'askYesNo', blockType: Scratch.BlockType.COMMAND, blockIconURI: BLOCK_ICONS.yesno,
            text: '问答弹窗 标题[title] 内容[content]',
            arguments: { title: { type: Scratch.ArgumentType.STRING, defaultValue: '确认' }, content: { type: Scratch.ArgumentType.STRING, defaultValue: '确定要继续吗？' } } },

          { opcode: 'askInput', blockType: Scratch.BlockType.COMMAND, blockIconURI: BLOCK_ICONS.input,
            text: '输入弹窗 标题[title] 提示[placeholder]',
            arguments: { title: { type: Scratch.ArgumentType.STRING, defaultValue: '请输入' }, placeholder: { type: Scratch.ArgumentType.STRING, defaultValue: '在这里输入...' } } },

          { opcode: 'showMultiButton', blockType: Scratch.BlockType.COMMAND, blockIconURI: BLOCK_ICONS.multibtn,
            text: '多按钮弹窗 标题[title] 内容[content] 按钮[buttons]',
            arguments: { title: { type: Scratch.ArgumentType.STRING, defaultValue: '选择' }, content: { type: Scratch.ArgumentType.STRING, defaultValue: '请选择一个选项：' }, buttons: { type: Scratch.ArgumentType.STRING, defaultValue: '选项A|选项B|选项C' } } },

          '---',

          { opcode: 'showIconAlert', blockType: Scratch.BlockType.COMMAND, blockIconURI: BLOCK_ICONS.iconalert,
            text: '图标弹窗 类型[icon] 标题[title] 内容[content]',
            arguments: { icon: { type: Scratch.ArgumentType.STRING, menu: 'icons', defaultValue: 'info' }, title: { type: Scratch.ArgumentType.STRING, defaultValue: '提示' }, content: { type: Scratch.ArgumentType.STRING, defaultValue: '这是一条消息。' } } },

          { opcode: 'askPassword', blockType: Scratch.BlockType.COMMAND, blockIconURI: BLOCK_ICONS.password,
            text: '密码输入弹窗 标题[title] 提示[placeholder]',
            arguments: { title: { type: Scratch.ArgumentType.STRING, defaultValue: '验证身份' }, placeholder: { type: Scratch.ArgumentType.STRING, defaultValue: '请输入密码...' } } },

          { opcode: 'askNumber', blockType: Scratch.BlockType.COMMAND, blockIconURI: BLOCK_ICONS.number,
            text: '数字输入弹窗 标题[title] 最小[min] 最大[max]',
            arguments: { title: { type: Scratch.ArgumentType.STRING, defaultValue: '输入数字' }, min: { type: Scratch.ArgumentType.NUMBER, defaultValue: 0 }, max: { type: Scratch.ArgumentType.NUMBER, defaultValue: 100 } } },

          { opcode: 'askTextarea', blockType: Scratch.BlockType.COMMAND, blockIconURI: BLOCK_ICONS.textarea,
            text: '多行输入弹窗 标题[title] 提示[placeholder]',
            arguments: { title: { type: Scratch.ArgumentType.STRING, defaultValue: '详细描述' }, placeholder: { type: Scratch.ArgumentType.STRING, defaultValue: '输入多行文本...' } } },

          '---',

          { opcode: 'askDropdown', blockType: Scratch.BlockType.COMMAND, blockIconURI: BLOCK_ICONS.dropdown,
            text: '下拉选择弹窗 标题[title] 内容[content] 选项[options]',
            arguments: { title: { type: Scratch.ArgumentType.STRING, defaultValue: '选择' }, content: { type: Scratch.ArgumentType.STRING, defaultValue: '请从列表中选择：' }, options: { type: Scratch.ArgumentType.STRING, defaultValue: '苹果|香蕉|橙子|葡萄' } } },

          { opcode: 'askRadio', blockType: Scratch.BlockType.COMMAND, blockIconURI: BLOCK_ICONS.radio,
            text: '单选弹窗 标题[title] 内容[content] 选项[options]',
            arguments: { title: { type: Scratch.ArgumentType.STRING, defaultValue: '选择一项' }, content: { type: Scratch.ArgumentType.STRING, defaultValue: '请选择：' }, options: { type: Scratch.ArgumentType.STRING, defaultValue: '简单|普通|困难' } } },

          { opcode: 'askSlider', blockType: Scratch.BlockType.COMMAND, blockIconURI: BLOCK_ICONS.slider,
            text: '滑块弹窗 标题[title] 最小[min] 最大[max] 初始[init]',
            arguments: { title: { type: Scratch.ArgumentType.STRING, defaultValue: '调节数值' }, min: { type: Scratch.ArgumentType.NUMBER, defaultValue: 0 }, max: { type: Scratch.ArgumentType.NUMBER, defaultValue: 100 }, init: { type: Scratch.ArgumentType.NUMBER, defaultValue: 50 } } },

          '---',

          { opcode: 'showCountdown', blockType: Scratch.BlockType.COMMAND, blockIconURI: BLOCK_ICONS.countdown,
            text: '倒计时弹窗 标题[title] 内容[content] 秒数[seconds]',
            arguments: { title: { type: Scratch.ArgumentType.STRING, defaultValue: '倒计时' }, content: { type: Scratch.ArgumentType.STRING, defaultValue: '请稍候...' }, seconds: { type: Scratch.ArgumentType.NUMBER, defaultValue: 5 } } },

          { opcode: 'showProgress', blockType: Scratch.BlockType.COMMAND, blockIconURI: BLOCK_ICONS.progress,
            text: '进度条弹窗 标题[title] 内容[content]',
            arguments: { title: { type: Scratch.ArgumentType.STRING, defaultValue: '加载中' }, content: { type: Scratch.ArgumentType.STRING, defaultValue: '正在处理，请稍候...' } } },

          { opcode: 'setProgress', blockType: Scratch.BlockType.COMMAND, blockIconURI: BLOCK_ICONS.setprogress,
            text: '设置进度条 百分比[percent]',
            arguments: { percent: { type: Scratch.ArgumentType.NUMBER, defaultValue: 50 } } },

          '---',

          { opcode: 'closeDialogBlock', blockType: Scratch.BlockType.COMMAND, blockIconURI: BLOCK_ICONS.close, text: '关闭弹窗' },
          { opcode: 'isDialogOpen', blockType: Scratch.BlockType.BOOLEAN, blockIconURI: BLOCK_ICONS.isopen, text: '弹窗正在显示？' },
          { opcode: 'getLastResult', blockType: Scratch.BlockType.REPORTER, blockIconURI: BLOCK_ICONS.lastresult, text: '最后一次结果' },
          { opcode: 'wasCancelled', blockType: Scratch.BlockType.BOOLEAN, blockIconURI: BLOCK_ICONS.cancelled, text: '上一次是被取消的？' },

          '---',

          { opcode: 'setTheme', blockType: Scratch.BlockType.COMMAND, blockIconURI: BLOCK_ICONS.theme,
            text: '设置主题为[theme]',
            arguments: { theme: { type: Scratch.ArgumentType.STRING, menu: 'themes', defaultValue: 'dark' } } },

          { opcode: 'setDialogColor', blockType: Scratch.BlockType.COMMAND, blockIconURI: BLOCK_ICONS.palette,
            text: '设置弹窗颜色[color]',
            arguments: { color: { type: Scratch.ArgumentType.STRING, menu: 'macaron', defaultValue: 'default' } } },

          { opcode: 'setBlurBackground', blockType: Scratch.BlockType.COMMAND, blockIconURI: BLOCK_ICONS.backdrop,
            text: '设置背景模糊[blurred]',
            arguments: { blurred: { type: Scratch.ArgumentType.STRING, menu: 'yesno', defaultValue: 'true' } } },

          { opcode: 'setRadius', blockType: Scratch.BlockType.COMMAND, blockIconURI: BLOCK_ICONS.radius,
            text: '设置弹窗圆角[radius]px',
            arguments: { radius: { type: Scratch.ArgumentType.NUMBER, defaultValue: 16 } } },

          { opcode: 'setStageLock', blockType: Scratch.BlockType.COMMAND, blockIconURI: BLOCK_ICONS.stagelock,
            text: '设置弹窗时锁定舞台[locked]',
            arguments: { locked: { type: Scratch.ArgumentType.STRING, menu: 'yesno', defaultValue: 'true' } } },

          { opcode: 'setBlur', blockType: Scratch.BlockType.COMMAND, blockIconURI: BLOCK_ICONS.blur,
            text: '设置毛玻璃强度[blur]px',
            arguments: { blur: { type: Scratch.ArgumentType.NUMBER, defaultValue: 24 } } },

          { opcode: 'setWidth', blockType: Scratch.BlockType.COMMAND, blockIconURI: BLOCK_ICONS.width,
            text: '设置弹窗宽度[width]px',
            arguments: { width: { type: Scratch.ArgumentType.NUMBER, defaultValue: 380 } } },

          { opcode: 'setPosition', blockType: Scratch.BlockType.COMMAND, blockIconURI: BLOCK_ICONS.position,
            text: '设置弹窗位置[position]',
            arguments: { position: { type: Scratch.ArgumentType.STRING, menu: 'positions', defaultValue: 'center' } } },

          { opcode: 'playSoundBlock', blockType: Scratch.BlockType.COMMAND, blockIconURI: BLOCK_ICONS.sound,
            text: '播放系统音效[type]',
            arguments: { type: { type: Scratch.ArgumentType.STRING, menu: 'sounds', defaultValue: 'info' } } },

          '---',

          { opcode: 'getTheme', blockType: Scratch.BlockType.REPORTER, blockIconURI: BLOCK_ICONS.getter, text: '当前主题' },
          { opcode: 'getDialogColor', blockType: Scratch.BlockType.REPORTER, blockIconURI: BLOCK_ICONS.getter, text: '当前弹窗颜色' },
          { opcode: 'getBlurBackground', blockType: Scratch.BlockType.BOOLEAN, blockIconURI: BLOCK_ICONS.getter, text: '背景模糊已开启？' },
          { opcode: 'getRadius', blockType: Scratch.BlockType.REPORTER, blockIconURI: BLOCK_ICONS.getter, text: '弹窗圆角' },
          { opcode: 'getBlurStrength', blockType: Scratch.BlockType.REPORTER, blockIconURI: BLOCK_ICONS.getter, text: '毛玻璃强度' },
          { opcode: 'getDialogWidth', blockType: Scratch.BlockType.REPORTER, blockIconURI: BLOCK_ICONS.getter, text: '弹窗宽度' },
          { opcode: 'getDialogPosition', blockType: Scratch.BlockType.REPORTER, blockIconURI: BLOCK_ICONS.getter, text: '弹窗位置' },
          { opcode: 'getStageLock', blockType: Scratch.BlockType.BOOLEAN, blockIconURI: BLOCK_ICONS.getter, text: '舞台已锁定？' }
        ],
        menus: {
          themes: { acceptReporters: true, items: [
            { text: '深色', value: 'dark' }, { text: '浅色', value: 'light' }, { text: '跟随系统', value: 'auto' }
          ] },
          macaron: { acceptReporters: true, items: [
            { text: '默认', value: 'default' }, { text: '樱花粉', value: 'pink' }, { text: '薄荷绿', value: 'mint' },
            { text: '奶油黄', value: 'butter' }, { text: '薰衣草紫', value: 'lavender' }, { text: '天空蓝', value: 'sky' },
            { text: '蜜桃橙', value: 'peach' }, { text: '抹茶绿', value: 'matcha' }, { text: '珊瑚橙', value: 'coral' }
          ] },
          yesno: { acceptReporters: true, items: [{ text: '是', value: 'true' }, { text: '否', value: 'false' }] },
          icons: { acceptReporters: true, items: [
            { text: '成功', value: 'success' }, { text: '错误', value: 'error' },
            { text: '警告', value: 'warning' }, { text: '信息', value: 'info' }
          ] },
          positions: { acceptReporters: true, items: [
            { text: '居中', value: 'center' }, { text: '左上角', value: 'tl' }, { text: '右上角', value: 'tr' },
            { text: '左下角', value: 'bl' }, { text: '右下角', value: 'br' }
          ] },
          sounds: { acceptReporters: true, items: [
            { text: '成功', value: 'success' }, { text: '错误', value: 'error' },
            { text: '警告', value: 'warning' }, { text: '信息', value: 'info' }
          ] }
        }
      };
    }

    showAlert(args) {
      return new Promise((resolve) => {
        showDialog(() => {
          resetControl();
          state.titleEl.textContent = String(args.title);
          state.bodyEl.textContent = String(args.content);
          clearButtons();
          state.resolveFn = () => resolve();
          const btn = makeButton('确定', true, false, () => closeDialog(null, false));
          state.buttonsEl.appendChild(btn);
          applyTheme();
          setTimeout(() => btn.focus(), 50);
        });
      });
    }

    askYesNo(args) {
      return new Promise((resolve) => {
        showDialog(() => {
          resetControl();
          state.titleEl.textContent = String(args.title);
          state.bodyEl.textContent = String(args.content);
          clearButtons();
          state.resolveFn = resolve;
          const btnNo = makeButton('否', false, false, () => closeDialog(false, false));
          const btnYes = makeButton('是', true, false, () => closeDialog(true, false));
          state.buttonsEl.appendChild(btnNo);
          state.buttonsEl.appendChild(btnYes);
          applyTheme();
          setTimeout(() => btnYes.focus(), 50);
        });
      });
    }

    askInput(args) {
      return new Promise((resolve) => {
        showDialog(() => {
          resetControl();
          state.titleEl.textContent = String(args.title);
          state.bodyEl.style.display = 'none';
          state.controlWrap.style.display = '';
          const input = document.createElement('input');
          input.className = 'mcp-input';
          input.type = 'text';
          input.placeholder = String(args.placeholder);
          state.controlWrap.appendChild(input);
          clearButtons();
          state.resolveFn = (v) => resolve(v === null ? '' : v);
          const btnCancel = makeButton('取消', false, false, () => closeDialog('', true));
          const btnOk = makeButton('确定', true, false, () => closeDialog(input.value, false));
          state.buttonsEl.appendChild(btnCancel);
          state.buttonsEl.appendChild(btnOk);
          applyTheme();
          guardKeydown(input, () => btnOk.click());
          setTimeout(() => input.focus(), 50);
        });
      });
    }

    showMultiButton(args) {
      return new Promise((resolve) => {
        showDialog(() => {
          resetControl();
          state.titleEl.textContent = String(args.title);
          state.bodyEl.textContent = String(args.content);
          clearButtons();
          state.resolveFn = (v) => resolve(v === null ? '' : v);
          const items = String(args.buttons).split('|').map((s) => s.trim()).filter(Boolean);
          if (items.length === 0) items.push('确定');
          items.forEach((label, idx) => {
            const isPrimary = idx === items.length - 1;
            const btn = makeButton(label, isPrimary, false, () => closeDialog(label, false));
            state.buttonsEl.appendChild(btn);
          });
          applyTheme();
        });
      });
    }

    showIconAlert(args) {
      return new Promise((resolve) => {
        const icon = String(args.icon);
        playSound(icon);
        showDialog(() => {
          resetControl();
          state.iconEl.innerHTML = ICONS[icon] || ICONS.info;
          state.iconEl.style.display = '';
          state.titleEl.textContent = String(args.title);
          state.bodyEl.textContent = String(args.content);
          clearButtons();
          state.resolveFn = () => resolve();
          const btn = makeButton('确定', true, false, () => closeDialog(null, false));
          state.buttonsEl.appendChild(btn);
          applyTheme();
          setTimeout(() => btn.focus(), 50);
        });
      });
    }

    askPassword(args) {
      return new Promise((resolve) => {
        showDialog(() => {
          resetControl();
          state.titleEl.textContent = String(args.title);
          state.bodyEl.style.display = 'none';
          state.controlWrap.style.display = '';
          const input = document.createElement('input');
          input.className = 'mcp-input';
          input.type = 'password';
          input.placeholder = String(args.placeholder);
          state.controlWrap.appendChild(input);
          clearButtons();
          state.resolveFn = (v) => resolve(v === null ? '' : v);
          const btnCancel = makeButton('取消', false, false, () => closeDialog('', true));
          const btnOk = makeButton('确定', true, false, () => closeDialog(input.value, false));
          state.buttonsEl.appendChild(btnCancel);
          state.buttonsEl.appendChild(btnOk);
          applyTheme();
          guardKeydown(input, () => btnOk.click());
          setTimeout(() => input.focus(), 50);
        });
      });
    }

    askNumber(args) {
      return new Promise((resolve) => {
        showDialog(() => {
          resetControl();
          state.titleEl.textContent = String(args.title);
          state.bodyEl.style.display = 'none';
          state.controlWrap.style.display = '';

          const min = Number(args.min);
          const max = Number(args.max);
          const hasMin = !isNaN(min);
          const hasMax = !isNaN(max);

          const input = document.createElement('input');
          input.className = 'mcp-input';
          input.type = 'number';
          if (hasMin) input.min = String(min);
          if (hasMax) input.max = String(max);
          input.placeholder = `${hasMin ? min : '-∞'} ~ ${hasMax ? max : '+∞'}`;
          state.controlWrap.appendChild(input);

          clearButtons();
          state.resolveFn = (v) => resolve(v === null ? '' : v);

          const btnCancel = makeButton('取消', false, false, () => closeDialog('', true));
          const btnOk = makeButton('确定', true, false, () => {
            const raw = input.value.trim();
            if (raw === '') { closeDialog('', false); return; }
            let val = Number(raw);
            if (!isFinite(val)) { closeDialog('', false); return; }
            if (hasMin && val < min) val = min;
            if (hasMax && val > max) val = max;
            closeDialog(String(val), false);
          });

          state.buttonsEl.appendChild(btnCancel);
          state.buttonsEl.appendChild(btnOk);
          applyTheme();
          guardKeydown(input, () => btnOk.click());
          setTimeout(() => input.focus(), 50);
        });
      });
    }

    askTextarea(args) {
      return new Promise((resolve) => {
        showDialog(() => {
          resetControl();
          state.titleEl.textContent = String(args.title);
          state.bodyEl.style.display = 'none';
          state.controlWrap.style.display = '';
          const ta = document.createElement('textarea');
          ta.className = 'mcp-textarea';
          ta.placeholder = String(args.placeholder);
          state.controlWrap.appendChild(ta);
          clearButtons();
          state.resolveFn = (v) => resolve(v === null ? '' : v);
          const btnCancel = makeButton('取消', false, false, () => closeDialog('', true));
          const btnOk = makeButton('确定', true, false, () => closeDialog(ta.value, false));
          state.buttonsEl.appendChild(btnCancel);
          state.buttonsEl.appendChild(btnOk);
          applyTheme();
          guardKeydown(ta, null);
          setTimeout(() => ta.focus(), 50);
        });
      });
    }

    askDropdown(args) {
      return new Promise((resolve) => {
        showDialog(() => {
          resetControl();
          state.titleEl.textContent = String(args.title);
          state.bodyEl.textContent = String(args.content);
          state.controlWrap.style.display = '';
          const items = String(args.options).split('|').map((s) => s.trim()).filter(Boolean);
          let selected = items[0] || '';

          const wrap = document.createElement('div');
          wrap.className = 'mcp-dropdown';

          const trigger = document.createElement('button');
          trigger.type = 'button';
          trigger.className = 'mcp-dropdown-trigger';
          trigger.setAttribute('aria-haspopup', 'listbox');
          trigger.setAttribute('aria-expanded', 'false');

          const labelSpan = document.createElement('span');
          labelSpan.className = 'mcp-dropdown-label';
          labelSpan.textContent = selected;

          const arrow = document.createElement('span');
          arrow.className = 'mcp-dropdown-arrow';
          arrow.innerHTML = '&#9662;';

          trigger.appendChild(labelSpan);
          trigger.appendChild(arrow);

          const panel = document.createElement('div');
          panel.className = 'mcp-dropdown-panel';
          panel.setAttribute('role', 'listbox');

          const closePanel = () => {
            wrap.classList.remove('open');
            trigger.setAttribute('aria-expanded', 'false');
          };
          const openPanel = () => {
            wrap.classList.add('open');
            trigger.setAttribute('aria-expanded', 'true');
          };

          const options = items.map((label) => {
            const opt = document.createElement('div');
            opt.className = 'mcp-dropdown-item' + (label === selected ? ' selected' : '');
            opt.setAttribute('role', 'option');
            opt.setAttribute('aria-selected', label === selected ? 'true' : 'false');
            opt.tabIndex = -1;
            opt.textContent = label;
            opt.addEventListener('click', () => {
              selected = label;
              labelSpan.textContent = label;
              panel.querySelectorAll('.mcp-dropdown-item').forEach((el) => {
                el.classList.remove('selected');
                el.setAttribute('aria-selected', 'false');
              });
              opt.classList.add('selected');
              opt.setAttribute('aria-selected', 'true');
              closePanel();
              trigger.focus();
            });
            panel.appendChild(opt);
            return opt;
          });

          trigger.addEventListener('click', (e) => {
            if (e && e.stopPropagation) e.stopPropagation();
            if (wrap.classList.contains('open')) closePanel();
            else {
              openPanel();
              if (options[0]) options[0].focus();
            }
          });

          trigger.addEventListener('keydown', (e) => {
            if (e.isComposing) return;
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault();
              e.stopPropagation();
              if (!wrap.classList.contains('open')) openPanel();
              if (options[0]) options[0].focus();
            } else if (e.key !== 'Tab') {
              e.stopPropagation();
            }
          });

          options.forEach((opt, i) => {
            opt.addEventListener('keydown', (e) => {
              if (e.isComposing) return;
              if (e.key === 'Escape') {
                e.preventDefault(); e.stopPropagation();
                closePanel(); trigger.focus();
              } else if (e.key === 'ArrowDown') {
                e.preventDefault(); e.stopPropagation();
                if (options[i + 1]) options[i + 1].focus();
              } else if (e.key === 'ArrowUp') {
                e.preventDefault(); e.stopPropagation();
                if (options[i - 1]) options[i - 1].focus();
                else trigger.focus();
              } else if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault(); e.stopPropagation();
                opt.click();
              } else if (e.key !== 'Tab') {
                e.stopPropagation();
              }
            });
          });

          state.overlay.addEventListener('mousedown', (e) => {
            if (e && e.target && !wrap.contains(e.target)) closePanel();
          }, true);

          wrap.appendChild(trigger);
          wrap.appendChild(panel);
          state.controlWrap.appendChild(wrap);

          clearButtons();
          state.resolveFn = (v) => resolve(v === null ? '' : v);
          const btnCancel = makeButton('取消', false, false, () => closeDialog('', true));
          const btnOk = makeButton('确定', true, false, () => closeDialog(selected, false));
          state.buttonsEl.appendChild(btnCancel);
          state.buttonsEl.appendChild(btnOk);
          applyTheme();
          setTimeout(() => btnOk.focus(), 50);
        });
      });
    }

    askRadio(args) {
      return new Promise((resolve) => {
        showDialog(() => {
          resetControl();
          state.titleEl.textContent = String(args.title);
          state.bodyEl.textContent = String(args.content);
          state.controlWrap.style.display = '';
          const group = document.createElement('div');
          group.className = 'mcp-radio-group';
          group.setAttribute('role', 'radiogroup');
          const items = String(args.options).split('|').map((s) => s.trim()).filter(Boolean);
          let selected = items[0] || '';
          items.forEach((label, idx) => {
            const wrap = document.createElement('label');
            wrap.className = 'mcp-radio-item';
            const radio = document.createElement('input');
            radio.type = 'radio';
            radio.name = 'mcp-radio';
            radio.value = label;
            if (idx === 0) radio.checked = true;
            radio.addEventListener('change', () => { selected = label; });
            const span = document.createElement('span');
            span.textContent = label;
            wrap.appendChild(radio);
            wrap.appendChild(span);
            group.appendChild(wrap);
          });
          state.controlWrap.appendChild(group);
          clearButtons();
          state.resolveFn = (v) => resolve(v === null ? '' : v);
          const btnCancel = makeButton('取消', false, false, () => closeDialog('', true));
          const btnOk = makeButton('确定', true, false, () => closeDialog(selected, false));
          state.buttonsEl.appendChild(btnCancel);
          state.buttonsEl.appendChild(btnOk);
          applyTheme();
          setTimeout(() => btnOk.focus(), 50);
        });
      });
    }

    askSlider(args) {
      return new Promise((resolve) => {
        showDialog(() => {
          resetControl();
          state.titleEl.textContent = String(args.title);
          state.bodyEl.style.display = 'none';
          state.controlWrap.style.display = '';
          let min = Number(args.min);
          let max = Number(args.max);
          if (!isFinite(min)) min = 0;
          if (!isFinite(max)) max = 100;
          if (min > max) { const t = min; min = max; max = t; }
          let init = Number(args.init);
          if (!isFinite(init) || init < min) init = min;
          if (init > max) init = max;

          const wrap = document.createElement('div');
          wrap.className = 'mcp-slider-wrap';
          const row = document.createElement('div');
          row.className = 'mcp-slider-row';
          const slider = document.createElement('input');
          slider.className = 'mcp-slider';
          slider.type = 'range';
          slider.min = String(min);
          slider.max = String(max);
          slider.value = String(init);
          const valLabel = document.createElement('div');
          valLabel.className = 'mcp-slider-val';
          valLabel.textContent = String(init);
          slider.addEventListener('input', () => { valLabel.textContent = slider.value; });
          row.appendChild(slider);
          row.appendChild(valLabel);
          wrap.appendChild(row);
          state.controlWrap.appendChild(wrap);

          clearButtons();
          state.resolveFn = (v) => resolve(v === null ? '' : v);
          const btnCancel = makeButton('取消', false, false, () => closeDialog('', true));
          const btnOk = makeButton('确定', true, false, () => closeDialog(slider.value, false));
          state.buttonsEl.appendChild(btnCancel);
          state.buttonsEl.appendChild(btnOk);
          applyTheme();
          guardKeydown(slider, () => btnOk.click());
          setTimeout(() => btnOk.focus(), 50);
        });
      });
    }

    showCountdown(args) {
      return new Promise((resolve) => {
        showDialog(() => {
          resetControl();
          state.titleEl.textContent = String(args.title);
          state.bodyEl.textContent = String(args.content);
          clearButtons();
          state.resolveFn = () => resolve();

          let seconds = Math.max(1, Math.floor(Number(args.seconds) || 1));
          const cd = document.createElement('div');
          cd.className = 'mcp-countdown';
          cd.textContent = `${seconds} 秒后自动关闭`;
          state.bodyEl.appendChild(document.createElement('br'));
          state.bodyEl.appendChild(cd);

          const btn = makeButton('确定', true, false, () => closeDialog(null, false));
          state.buttonsEl.appendChild(btn);

          state.countdownTimer = setInterval(() => {
            seconds--;
            if (seconds <= 0) {
              clearInterval(state.countdownTimer);
              state.countdownTimer = null;
              closeDialog(null, true);
            } else {
              cd.textContent = `${seconds} 秒后自动关闭`;
            }
          }, 1000);

          applyTheme();
          setTimeout(() => btn.focus(), 50);
        });
      });
    }

    showProgress(args) {
      showDialog(() => {
        resetControl();
        state.titleEl.textContent = String(args.title);
        state.bodyEl.textContent = String(args.content);
        state.progressWrap.style.display = '';
        state.progressFill.style.width = '0%';
        clearButtons();
        state.resolveFn = null;
        applyTheme();
      });
    }

    setProgress(args) {
      if (!state.visible || !state.progressFill) return;
      if (!state.progressWrap || state.progressWrap.style.display === 'none') return;
      let p = Number(args.percent);
      if (!isFinite(p)) p = 0;
      if (p < 0) p = 0;
      if (p > 100) p = 100;
      state.progressFill.style.width = p + '%';

      if (p >= 100) {
        if (state.progressTimer) clearTimeout(state.progressTimer);
        const target = state.dialog;
        state.progressTimer = setTimeout(() => {
          state.progressTimer = null;
          if (state.visible && state.dialog === target) closeDialog(null, true);
        }, 400);
      }
    }

    closeDialogBlock() { closeDialog(null, true); }
    isDialogOpen() { return state.visible; }
    getLastResult() { return state.lastResult === null ? '' : String(state.lastResult); }
    wasCancelled() { return state.lastCancelled; }

    whenDialogClosed() {
      if (state.closeEventSeq !== state.closeEventLastSeen) {
        state.closeEventLastSeen = state.closeEventSeq;
        return true;
      }
      return false;
    }

    setTheme(args) { state.theme = String(args.theme); applyTheme(); }
    setDialogColor(args) { state.colorKey = String(args.color); applyTheme(); }

    setBlurBackground(args) {
      state.blurBackground = String(args.blurred) === 'true';
      if (state.overlay) state.overlay.classList.toggle('mcp-overlay-noblur', !state.blurBackground);
    }

    setRadius(args) {
      let v = Number(args.radius);
      if (!isFinite(v)) v = 16;
      if (v < 0) v = 0;
      if (v > 40) v = 40;
      state.radius = v;
      if (state.dialog) state.dialog.style.setProperty('--mcp-radius', v + 'px');
    }

    setStageLock(args) {
      state.stageLocked = String(args.locked) === 'true';
      applyStageLock();
    }

    setBlur(args) {
      let v = Number(args.blur);
      if (!isFinite(v) || v < 0) v = 24;
      if (v > 60) v = 60;
      state.blurStrength = v;
      if (state.dialog) state.dialog.style.setProperty('--lgd-blur', v + 'px');
    }

    setWidth(args) {
      let w = Number(args.width);
      if (!isFinite(w) || w < 240) w = 240;
      if (w > 720) w = 720;
      state.width = w;
      if (state.dialog) state.dialog.style.width = w + 'px';
    }

    setPosition(args) {
      const p = String(args.position);
      if (['center', 'tl', 'tr', 'bl', 'br'].includes(p)) {
        state.position = p;
        applyPosition();
      }
    }

    playSoundBlock(args) { playSound(String(args.type)); }

    getTheme() { return state.theme; }
    getDialogColor() { return state.colorKey; }
    getBlurBackground() { return state.blurBackground; }
    getRadius() { return state.radius; }
    getBlurStrength() { return state.blurStrength; }
    getDialogWidth() { return state.width; }
    getDialogPosition() { return state.position; }
    getStageLock() { return state.stageLocked; }
  }

  Scratch.extensions.register(new MacPopup());
})(Scratch);
