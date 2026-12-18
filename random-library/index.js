// @ts-check
// NAME: Random Library
// AUTHOR: daviidpaark
// DESCRIPTION: Displays your saved albums & followed artists in a fast, shuffled, filterable grid.

const { React } = Spicetify;
const { useState, useEffect, useCallback, useMemo, useRef } = React;

// ---------------------------------------------------------------------------
// Shared design: identical in Random Library and Release List. Both apps can be loaded at once and use the same class
// names, so a change to anything in this section goes into both files.
// ---------------------------------------------------------------------------
const h = React.createElement;

const SHARED_STYLE = `
  @keyframes rl-spin { to { transform: rotate(360deg); } }
  @keyframes rl-pulse { 50% { opacity: 0.5; } }

  .rl-page, .rl-window-backdrop, .rl-menu {
    --rl-text: var(--spice-text, #ffffff);
    --rl-sub: var(--spice-subtext, #b3b3b3);
    --rl-accent: var(--spice-button, #1ed760);
    --rl-on-accent: var(--spice-main, #121212);
    --rl-tint: rgba(var(--spice-rgb-text, 255, 255, 255), 0.08);
    --rl-tint-strong: rgba(var(--spice-rgb-text, 255, 255, 255), 0.16);
    --rl-line: rgba(var(--spice-rgb-text, 255, 255, 255), 0.14);
    color: var(--rl-text);
    font-family: var(--encore-body-font-stack, sans-serif);
  }
  .rl-page { padding: 32px 32px 64px; box-sizing: border-box; min-height: 100vh; font-size: 13px; }
  .rl-page *, .rl-window-backdrop *, .rl-menu * { box-sizing: border-box; }
  .rl-page button, .rl-window button, .rl-menu button { font-family: inherit; }
  .rl-page :focus-visible, .rl-window :focus-visible, .rl-menu :focus-visible { outline: 2px solid var(--rl-text); outline-offset: 2px; }

  .rl-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; min-width: 0; }
  .rl-row.between { justify-content: space-between; }
  .rl-header { margin-bottom: 16px; gap: 16px; }
  .rl-filters { margin-bottom: 24px; }
  .rl-title { margin: 0; font-size: 26px; font-weight: 800; letter-spacing: -0.5px; color: var(--rl-text); }
  .rl-sub { color: var(--rl-sub); font-size: 13px; }

  .rl-btn { display: inline-flex; align-items: center; gap: 6px; min-height: 36px; padding: 0 16px; border-radius: 500px; border: 1px solid var(--rl-line); background: var(--rl-tint);
    color: var(--rl-text); font-size: 13px; font-weight: 700; white-space: nowrap; cursor: pointer; }
  .rl-btn:hover:not(:disabled) { background: var(--rl-tint-strong); }
  .rl-btn.primary { background: var(--rl-accent); border-color: transparent; color: var(--rl-on-accent); }
  .rl-btn.primary:hover:not(:disabled) { background: var(--rl-accent); filter: brightness(1.1); }
  .rl-btn.danger { border-color: rgba(239, 68, 68, 0.5); color: #f87171; }
  .rl-btn.small { min-height: 30px; padding: 0 12px; font-size: 12px; }
  .rl-btn:disabled { opacity: 0.5; cursor: default; }
  .rl-icon-btn { display: inline-flex; align-items: center; justify-content: center; width: 36px; height: 36px; padding: 0; border: none; border-radius: 50%; background: transparent; color: var(--rl-sub); cursor: pointer; }
  .rl-icon-btn:hover:not(:disabled) { background: var(--rl-tint); color: var(--rl-text); }
  .rl-icon-btn:disabled { opacity: 0.4; cursor: default; }
  .rl-icon-btn.busy { opacity: 1; color: var(--rl-accent); }
  .rl-icon-btn.busy svg { animation: rl-spin 0.8s linear infinite; }

  .rl-seg { display: inline-flex; align-items: center; padding: 3px; gap: 2px; border-radius: 500px; background: var(--rl-tint); border: 1px solid var(--rl-line); }
  .rl-seg button { min-height: 28px; padding: 0 13px; border: none; border-radius: 500px; background: transparent; color: var(--rl-sub); font-size: 13px; font-weight: 700; white-space: nowrap; cursor: pointer; }
  .rl-seg button:hover:not(:disabled) { color: var(--rl-text); }
  .rl-seg button[aria-pressed="true"] { background: var(--rl-text); color: var(--spice-main, #121212); }
  .rl-seg button:disabled { opacity: 0.35; cursor: default; }
  .rl-seg .label { padding: 0 2px; color: var(--rl-sub); font-size: 12px; font-weight: 600; white-space: nowrap; }
  .rl-seg .icon { display: inline-flex; align-items: center; padding: 0 6px; }
  .rl-count { margin-left: 5px; font-size: 11px; opacity: 0.65; }
  .rl-chip { display: inline-flex; align-items: center; gap: 6px; min-height: 34px; padding: 0 14px; border-radius: 500px; border: 1px solid var(--rl-line); background: transparent;
    color: var(--rl-text); font-size: 12px; font-weight: 700; white-space: nowrap; cursor: pointer; }
  .rl-chip:hover { background: var(--rl-tint); }
  .rl-chip[aria-pressed="true"] { background: var(--rl-text); border-color: transparent; color: var(--spice-main, #121212); }

  .rl-search { position: relative; display: flex; align-items: center; flex: 1 1 220px; min-width: 160px; max-width: 420px; color: var(--rl-sub); }
  .rl-search svg { position: absolute; left: 12px; pointer-events: none; }
  .rl-search input { width: 100%; height: 36px; padding: 0 34px; border-radius: 500px; border: 1px solid var(--rl-line); background: var(--rl-tint); color: var(--rl-text); font: inherit; font-size: 13px; text-overflow: ellipsis; }
  .rl-search input::placeholder { color: var(--rl-sub); }
  .rl-search button { position: absolute; right: 4px; width: 28px; height: 28px; padding: 0; border: none; border-radius: 50%; background: transparent; color: var(--rl-sub); font-size: 13px; cursor: pointer; }
  .rl-search button:hover { color: var(--rl-text); }
  .rl-select, .rl-input { height: 36px; border: 1px solid var(--rl-line); background: var(--spice-card, #282828); color: var(--rl-text); font: inherit; font-size: 13px; color-scheme: dark; }
  .rl-select { padding: 0 10px; border-radius: 500px; cursor: pointer; }
  .rl-input { width: 100%; padding: 0 12px; border-radius: 6px; }
  .rl-select.wide { width: 100%; border-radius: 6px; }
  .rl-hidden-list { display: flex; flex-direction: column; gap: 4px; margin: 0; padding: 0; list-style: none; }
  .rl-hidden-list li { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 6px 0; border-bottom: 1px solid var(--rl-line); }
  .rl-hidden-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 600; }
  .rl-hidden-name small { color: var(--rl-sub); font-weight: 400; }
  .rl-hidden-list .rl-btn { min-height: 28px; padding: 0 12px; font-size: 12px; flex: none; }
  .rl-input.date { width: auto; border-radius: 500px; }
  .rl-range { position: relative; }
  .rl-range-button span { font-size: 11px; opacity: 0.7; }
  .rl-range-panel { position: absolute; top: calc(100% + 6px); left: 0; z-index: 50; width: 380px; max-width: calc(100vw - 32px); border-radius: 10px; overflow: hidden;
    background: var(--spice-card, #282828); border: 1px solid var(--rl-line); box-shadow: 0 16px 40px rgba(0, 0, 0, 0.7); }
  .rl-range-modes button { display: flex; align-items: center; gap: 14px; width: 100%; padding: 10px 16px; border: none; border-bottom: 1px solid var(--rl-line); background: transparent;
    color: var(--rl-text); text-align: left; cursor: pointer; }
  .rl-range-modes button:hover { background: var(--rl-tint); }
  .rl-range-modes strong { display: block; font-size: 14px; font-weight: 600; }
  .rl-range-modes small { display: block; margin-top: 2px; color: var(--rl-sub); font-size: 11px; }
  .rl-range-dot { flex: none; width: 16px; height: 16px; border-radius: 50%; border: 2px solid var(--rl-sub); }
  .rl-range-modes [aria-checked="true"] .rl-range-dot { border: 5px solid var(--rl-text); }
  .rl-range-presets, .rl-range-dates { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 14px 16px; }
  .rl-range-hint { margin: 0; padding: 12px 16px 8px; color: var(--rl-sub); font-size: 12px; }
  .rl-range-grid { max-height: 232px; margin: 0 8px; overflow-y: auto; border: 1px solid var(--rl-line); border-radius: 6px; }
  .rl-range-row { display: grid; grid-template-columns: 52px repeat(10, 1fr); }
  .rl-range-row + .rl-range-row { border-top: 1px solid var(--rl-line); }
  .rl-range-row > * { min-height: 28px; padding: 0; border: none; border-left: 1px solid var(--rl-line); background: transparent; color: var(--rl-text); font-size: 12px; }
  .rl-range-row > :first-child { border-left: none; }
  .rl-range-row button { cursor: pointer; }
  .rl-range-row button:hover:not(:disabled) { background: var(--rl-tint-strong); }
  .rl-range-row button.none { color: var(--rl-sub); opacity: 0.45; }
  .rl-range-row button.on, .rl-range-row button.on:hover { background: var(--rl-text); color: var(--spice-main, #121212); opacity: 1; }
  .rl-range-decade:not(.on) { color: var(--rl-sub) !important; font-weight: 700; }
  .rl-range-foot { display: flex; justify-content: center; padding: 12px; }

  .rl-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 20px; }
  @media (min-width: 2200px) { .rl-grid { grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 28px; } }
  @media (min-width: 1700px) and (max-width: 2199px) { .rl-grid { grid-template-columns: repeat(auto-fill, minmax(195px, 1fr)); gap: 24px; } }
  @media (min-width: 800px) and (max-width: 1199px) { .rl-grid { grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 16px; } }
  @media (max-width: 799px) {
    .rl-grid { grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: 12px; }
    .rl-page { padding: 16px 16px 48px; }
  }

  .rl-card { position: relative; display: flex; flex-direction: column; min-width: 0; padding: 0 0 8px; border-radius: 8px; cursor: pointer; user-select: none; transition: transform 0.18s ease; }
  .rl-card:not(.rl-single):hover { transform: translateY(-3px); }
  .rl-card-artwork-wrapper, .rl-card-avatar-wrapper { position: relative; width: 100%; padding-bottom: 100%; margin-bottom: 12px; border-radius: 6px; overflow: hidden;
    background: var(--spice-card, #181818); box-shadow: 0 4px 14px rgba(0, 0, 0, 0.3); }
  .rl-card-avatar-wrapper { border-radius: 50%; }
  .rl-card-artwork { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transition: transform 0.25s ease; }
  .rl-card:not(.rl-single):hover .rl-card-artwork { transform: scale(1.03); }
  .rl-card-text { position: relative; display: flex; flex-direction: column; gap: 4px; min-width: 0; }
  .rl-card-byline { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-width: 0; }
  .rl-card-title, .rl-card-artist { max-width: 100%; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; cursor: pointer; }
  .rl-card-title { width: fit-content; font-size: 14px; font-weight: 700; color: var(--rl-text); }
  .rl-card-artist { display: inline-block; width: fit-content; font-size: 13px; color: var(--rl-sub); }
  .rl-card-title:hover, .rl-card-artist:hover { text-decoration: underline; }
  .rl-card-artist:hover { color: var(--rl-text); }
  .rl-card-meta { display: flex; align-items: center; gap: 6px; min-width: 0; font-size: 12px; color: var(--rl-sub); white-space: nowrap; }
  .rl-card-meta > span:last-child { overflow: hidden; text-overflow: ellipsis; }
  .rl-dot { width: 8px; height: 8px; flex: none; border-radius: 50%; }

  .rl-play-btn { position: absolute; right: 10px; bottom: 10px; z-index: 5; display: flex; align-items: center; justify-content: center; width: 44px; height: 44px; padding: 0; border: none; border-radius: 50%;
    background: var(--rl-accent); color: var(--rl-on-accent); box-shadow: 0 8px 18px rgba(0, 0, 0, 0.5); opacity: 0; transform: translateY(8px); transition: opacity 0.2s, transform 0.2s; cursor: pointer; }
  .rl-card:hover .rl-play-btn, .rl-card:focus-within .rl-play-btn { opacity: 1; transform: none; }
  .rl-play-btn:hover { filter: brightness(1.1); }
  .rl-in-library-badge { position: absolute; top: 8px; right: 8px; z-index: 4; display: flex; align-items: center; justify-content: center; min-width: 28px; height: 28px; padding: 0; border: none; border-radius: 500px;
    background: var(--rl-accent); color: var(--rl-on-accent); box-shadow: 0 2px 8px rgba(0, 0, 0, 0.6); font-size: 12px; font-weight: 700; }
  button.rl-in-library-badge { cursor: pointer; }
  button.rl-in-library-badge:hover { filter: brightness(1.1); }
  .rl-in-library-badge.add { background: rgba(0, 0, 0, 0.7); color: #ffffff; border: 1px solid rgba(255, 255, 255, 0.6); font-size: 18px; line-height: 1; opacity: 0; transition: opacity 0.15s; }
  .rl-card:hover .rl-in-library-badge.add, .rl-card:focus-within .rl-in-library-badge.add { opacity: 1; }
  .rl-in-library-badge.confirm { padding: 0 10px; background: #f87171; color: #121212; }

  .rl-singles { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 8px; }
  .rl-grid + .rl-singles { margin-top: 12px; }
  .rl-single { flex-direction: row; align-items: center; gap: 10px; padding: 6px 8px 6px 6px; border-radius: 6px; background: rgba(var(--spice-rgb-text, 255, 255, 255), 0.04); }
  .rl-single:hover { background: var(--rl-tint); }
  .rl-single .rl-card-artwork-wrapper { width: 48px; height: 48px; flex: none; padding: 0; margin: 0; border-radius: 4px; box-shadow: none; }
  .rl-single .rl-card-text { flex: 1; gap: 2px; }
  .rl-single .rl-play-btn { position: static; flex: none; width: 32px; height: 32px; box-shadow: none; transform: none; }
  .rl-single .rl-in-library-badge { position: static; flex: none; box-shadow: none; }
  .rl-single:not(:hover):not(:focus-within) :is(.rl-play-btn, .rl-in-library-badge.add) { display: none; }

  .rl-edition-badge { flex: none; padding: 2px 8px; border: none; border-radius: 500px; background: var(--rl-tint-strong); color: var(--rl-text); font-size: 11px; font-weight: 600; white-space: nowrap; cursor: pointer; }
  .rl-menu { position: fixed; z-index: 9999; width: 300px; max-width: calc(100vw - 16px); max-height: min(360px, calc(100vh - 16px)); overflow-y: auto; padding: 6px; border-radius: 8px; background: var(--spice-card, #282828);
    border: 1px solid var(--rl-line); box-shadow: 0 12px 32px rgba(0, 0, 0, 0.7); }
  .rl-menu-item { display: flex; align-items: center; gap: 8px; border-radius: 6px; }
  .rl-menu-item:hover, .rl-menu-item.current { background: var(--rl-tint); }
  .rl-menu-item > button:first-child { flex: 1; min-width: 0; padding: 7px 10px; border: none; background: transparent; color: var(--rl-text); text-align: left; font-size: 13px; font-weight: 600; cursor: pointer; }
  .rl-menu-item .rl-sub { display: block; margin-top: 2px; font-size: 12px; font-weight: 400; }
  .rl-menu-item > svg { flex: none; color: var(--rl-accent); }
  .rl-menu .rl-icon-btn { flex: none; width: 32px; height: 32px; margin-right: 4px; }

  .rl-progress { height: 3px; margin: -6px 0 16px; border-radius: 2px; background: var(--rl-tint); overflow: hidden; }
  .rl-progress > div { height: 100%; border-radius: 2px; background: var(--rl-accent); transition: width 0.2s; }
  .rl-skeleton > div:not(:first-child) { height: 12px; border-radius: 4px; background: var(--rl-tint); margin-top: 10px; }
  .rl-skeleton > div:last-child { width: 60%; }
  .rl-skeleton .rl-card-artwork-wrapper { margin: 0; background: var(--rl-tint); box-shadow: none; }
  .rl-skeleton { animation: rl-pulse 1.6s ease-in-out infinite; }
  .rl-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; min-height: 40vh; text-align: center; color: var(--rl-sub); font-size: 15px; }
  .rl-end { padding: 28px 0 0; text-align: center; color: var(--rl-sub); }

  .rl-window-backdrop { position: fixed; inset: 0; z-index: 9999; display: flex; align-items: center; justify-content: center; background: rgba(0, 0, 0, 0.7); font-size: 13px; }
  .rl-window { display: flex; flex-direction: column; width: min(720px, calc(100vw - 32px)); height: min(560px, calc(100vh - 32px)); border-radius: 12px; overflow: hidden; background: var(--spice-main, #181818); border: 1px solid var(--rl-line); box-shadow: 0 24px 56px rgba(0, 0, 0, 0.8); }
  .rl-window-head { display: flex; align-items: center; justify-content: space-between; padding: 10px 12px 10px 20px; border-bottom: 1px solid var(--rl-line); }
  .rl-window-head h2 { margin: 0; font-size: 17px; font-weight: 700; }
  .rl-window-main { flex: 1; min-height: 0; display: grid; grid-template-columns: 160px minmax(0, 1fr); }
  .rl-window-nav { display: flex; flex-direction: column; gap: 2px; padding: 8px; border-right: 1px solid var(--rl-line); overflow: auto; }
  .rl-window-nav button { min-height: 34px; padding: 0 12px; border: none; border-radius: 6px; background: transparent; color: var(--rl-sub); font-size: 13px; font-weight: 600; text-align: left; white-space: nowrap; cursor: pointer; }
  .rl-window-nav button:hover { color: var(--rl-text); }
  .rl-window-nav button[aria-current="true"] { background: var(--rl-tint); color: var(--rl-text); }
  .rl-window-body { display: flex; flex-direction: column; gap: 16px; padding: 18px 22px; overflow-y: auto; user-select: text; }
  .rl-window-body > * { flex: none; }
  .rl-field { display: flex; flex-direction: column; gap: 6px; font-weight: 600; }
  .rl-hint { margin: 0; color: var(--rl-sub); font-size: 12px; font-weight: 400; line-height: 1.45; }
  .rl-color-picker { appearance: none; -webkit-appearance: none; width: 36px; height: 32px; flex: none; padding: 0; border: 1px solid var(--rl-line); border-radius: 6px; background: transparent; cursor: pointer; }
  .rl-color-picker::-webkit-color-swatch-wrapper { padding: 2px; }
  .rl-color-picker::-webkit-color-swatch { border: none; border-radius: 4px; }
  .rl-color-picker:disabled, .rl-input:disabled { opacity: 0.5; cursor: default; }
  .rl-input.hex { width: 92px; height: 32px; font-family: monospace; }
  .rl-input.hex[aria-invalid="true"] { border-color: #f87171; }
  .rl-window details summary { cursor: pointer; font-weight: 600; }
  .rl-window details > div { margin-top: 8px; line-height: 1.6; }
  @media (max-width: 640px) {
    .rl-window-main { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr); }
    .rl-window-nav { flex-direction: row; border-right: none; border-bottom: 1px solid var(--rl-line); }
  }
  @media (prefers-reduced-motion: reduce) { .rl-skeleton, .rl-card, .rl-card-artwork { animation: none; transition: none; } }
`;

if (typeof document !== "undefined") {
  const styleEl = document.getElementById("rl-shared-styles") || document.createElement("style");
  styleEl.id = "rl-shared-styles";
  styleEl.textContent = SHARED_STYLE;
  document.head.appendChild(styleEl);
}

// Material Icons (Apache 2.0) and Spotify's own check and shuffle glyphs
const ICONS = {
  back: "M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z",
  check: "M15.53 2.47a.75.75 0 0 1 0 1.06L4.907 14.153.47 9.716a.75.75 0 0 1 1.06-1.06l3.377 3.376L14.47 2.47a.75.75 0 0 1 1.06 0z",
  disc: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 14.5c-2.49 0-4.5-2.01-4.5-4.5S9.51 7.5 12 7.5s4.5 2.01 4.5 4.5-2.01 4.5-4.5 4.5zm0-5.5c-.55 0-1 .45-1 1s.45 1 1 1 1-.45 1-1-.45-1-1-1z",
  external: "M19 19H5V5h7V3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z",
  next: "M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z",
  person: "M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z",
  previous: "M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z",
  refresh: "M17.65 6.35C16.2 4.9 14.21 4 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z",
  search: "M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z",
  settings: "M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z",
  shuffle: "M4.5 6.8l.7-.8C4.1 4.7 2.5 4 .9 4v1c1.3 0 2.6.6 3.5 1.6l.1.2zm7.5 4.7c-1.2 0-2.3-.5-3.2-1.3l-.6.8c1 1 2.4 1.5 3.8 1.5V14l3.5-2-3.5-2v1.5zm0-6V7l3.5-2L12 3v1.5c-1.6 0-3.2.7-4.2 2l-3.4 3.9c-.9 1-2.2 1.6-3.5 1.6v1c1.6 0 3.2-.7 4.2-2l3.4-3.9c.9-1 2.2-1.6 3.5-1.6z",
};

function Icon({ name, size = 16 }) {
  const small = name === "check" || name === "shuffle";
  return h(
    "svg",
    { width: size, height: size, viewBox: small ? "0 0 16 16" : "0 0 24 24", fill: "currentColor", "aria-hidden": true },
    name === "play" ? h("polygon", { points: "5,3 19,12 5,21" }) : h("path", { d: ICONS[name] })
  );
}

function IconButton({ icon, label, busy = false, size = 18, ...props }) {
  return h("button", { type: "button", className: `rl-icon-btn${busy ? " busy" : ""}`, title: label, "aria-label": label, ...props }, h(Icon, { name: icon, size }));
}

function SearchBox({ value, onChange, placeholder }) {
  const inputRef = useRef(null);
  return h(
    "div",
    { className: "rl-search" },
    h(Icon, { name: "search", size: 14 }),
    h("input", { ref: inputRef, type: "text", value, placeholder, "aria-label": placeholder, onChange: (e) => onChange(e.target.value) }),
    value &&
      h(
        "button",
        {
          type: "button",
          title: "Clear search",
          "aria-label": "Clear search",
          onClick: () => {
            onChange("");
            inputRef.current?.focus();
          },
        },
        "✕"
      )
  );
}

// options: [value, text] pairs
function Select({ value, onChange, options, label, wide = false }) {
  return h(
    "select",
    { className: `rl-select${wide ? " wide" : ""}`, value, "aria-label": label, title: label, onChange: (e) => onChange(e.target.value) },
    options.map(([key, text]) => h("option", { key, value: key }, text))
  );
}

// options: [key, text, count] entries; several can be on
function Segments({ options, isOn, onToggle }) {
  return h(
    "div",
    { className: "rl-seg" },
    options.map(([key, text, count]) =>
      h(
        "button",
        { key, type: "button", "aria-pressed": isOn(key), onClick: () => onToggle(key) },
        text,
        count !== undefined && h("span", { className: "rl-count" }, count)
      )
    )
  );
}

function Chip({ on, onClick, title, children }) {
  return h("button", { type: "button", className: "rl-chip", "aria-pressed": on, onClick, title }, children);
}

// Opens on click and on Enter, for cards and names that can't be buttons because they hold buttons
function linkProps(open) {
  return {
    role: "link",
    tabIndex: 0,
    onClick: (e) => {
      e.stopPropagation();
      open();
    },
    onKeyDown: (e) => {
      if (e.key !== "Enter" || e.target !== e.currentTarget) return;
      e.stopPropagation();
      open();
    },
  };
}

// Saves an unsaved album; a saved one asks for a second click before it's removed. Without onToggle it only shows.
function SaveBadge({ saved, name, onToggle }) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!confirming) return;
    const timer = setTimeout(() => setConfirming(false), 3000);
    return () => clearTimeout(timer);
  }, [confirming]);

  if (!onToggle) return saved ? h("div", { className: "rl-in-library-badge", title: "In Your Library" }, h(Icon, { name: "check", size: 13 })) : null;
  const label = !saved ? `Save ${name} to Your Library` : confirming ? `Remove ${name} from Your Library` : `${name} is in Your Library. Click to remove it.`;
  return h(
    "button",
    {
      type: "button",
      className: `rl-in-library-badge${saved ? (confirming ? " confirm" : "") : " add"}`,
      title: label,
      "aria-label": label,
      disabled: busy,
      onClick: async (e) => {
        e.stopPropagation();
        if (saved && !confirming) return setConfirming(true);
        setConfirming(false);
        setBusy(true);
        try {
          await onToggle(saved);
        } finally {
          setBusy(false);
        }
      },
    },
    !saved ? "+" : confirming ? "Remove?" : h(Icon, { name: "check", size: 13 })
  );
}

async function toggleSaveAlbum(uri, currentlySaved) {
  try {
    const { LibraryAPI } = Spicetify.Platform;
    if (currentlySaved) await LibraryAPI.remove({ uris: [uri] });
    else await LibraryAPI.add({ uris: [uri] });
    Spicetify.showNotification?.(currentlySaved ? "Removed from Your Library" : "Saved to Your Library");
    return true;
  } catch (err) {
    console.warn("[Random Library / Release List] Changing the library failed:", err);
    Spicetify.showNotification?.("Couldn't change Your Library.", true);
    return false;
  }
}

const TYPE_NAMES = { album: "Album", ep: "EP", single: "Single" };
const CARD_DAY_FORMAT = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const CARD_DATE_FORMAT = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const CARD_MONTH_FORMAT = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

// "2026-11-28" reads "Nov 28" this year and "Nov 28, 2025" otherwise; a year or month alone stays one
function formatCardDate(date) {
  const [, year, month, day] = String(date || "").match(/^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?/) || [];
  if (!month) return year || "";
  const time = Date.UTC(Number(year), Number(month) - 1, Number(day || 1));
  const format = !day ? CARD_MONTH_FORMAT : Number(year) === new Date().getFullYear() ? CARD_DAY_FORMAT : CARD_DATE_FORMAT;
  return format.format(time);
}

function CardMeta({ type, color, parts }) {
  const text = [TYPE_NAMES[type] || TYPE_NAMES.album, ...parts].filter(Boolean).join(" · ");
  return h("div", { className: "rl-card-meta", title: text }, h("span", { className: "rl-dot", style: { background: color } }), h("span", null, text));
}

function PlayButton({ uri, name }) {
  return h(
    "button",
    {
      type: "button",
      className: "rl-play-btn",
      title: `Play ${name}`,
      "aria-label": `Play ${name}`,
      onClick: (e) => {
        e.stopPropagation();
        Spicetify.Player.playUri(uri);
      },
    },
    h(Icon, { name: "play", size: 18 })
  );
}

function Artwork({ src, alt }) {
  return src ? h("img", { className: "rl-card-artwork", src, alt, loading: "lazy", decoding: "async" }) : null;
}

function SkeletonGrid({ count = 18 }) {
  return h(
    "div",
    { className: "rl-grid", "aria-label": "Loading", role: "status" },
    Array.from({ length: count }, (_, i) => h("div", { key: i, className: "rl-skeleton" }, h("div", { className: "rl-card-artwork-wrapper" }), h("div"), h("div")))
  );
}

function EmptyState({ text, action, onAction }) {
  return h("div", { className: "rl-empty" }, h("div", null, text), action && h("button", { type: "button", className: "rl-btn", onClick: onAction }, action));
}

function ConfirmButton({ label, confirmLabel, onConfirm }) {
  const [confirming, setConfirming] = useState(false);
  useEffect(() => {
    if (!confirming) return;
    const timer = setTimeout(() => setConfirming(false), 4000);
    return () => clearTimeout(timer);
  }, [confirming]);
  return h(
    "button",
    {
      type: "button",
      className: "rl-btn danger",
      onClick: () => {
        setConfirming(!confirming);
        if (confirming) onConfirm();
      },
    },
    confirming ? confirmLabel : label
  );
}

// A color is only applied once the whole hex code is there
function ColorRow({ label, color, defaultColor, disabled = false, onChange }) {
  const [text, setText] = useState(color);
  useEffect(() => setText(color), [color]);
  const valid = /^#[0-9a-f]{6}$/i.test(text);
  return h(
    "div",
    { className: "rl-row", style: { flexWrap: "nowrap" } },
    h("input", { type: "color", className: "rl-color-picker", value: valid ? text : color, disabled, "aria-label": `${label} color`, onChange: (e) => onChange(e.target.value) }),
    h("input", {
      type: "text",
      className: "rl-input hex",
      value: text,
      disabled,
      maxLength: 7,
      spellCheck: false,
      "aria-label": `${label} color code`,
      "aria-invalid": !valid,
      onChange: (e) => {
        const value = e.target.value.trim();
        setText(value);
        if (/^#[0-9a-f]{6}$/i.test(value)) onChange(value.toLowerCase());
      },
      onBlur: () => setText(color),
    }),
    h("span", { className: "rl-row", style: { gap: 6, flex: 1 } }, h("span", { className: "rl-dot", style: { background: color } }), label),
    h("button", { type: "button", className: "rl-btn small", disabled: disabled || color === defaultColor, onClick: () => onChange(defaultColor) }, "Reset")
  );
}

function renderInBody(node) {
  const reactDOM = Spicetify.ReactDOM || (typeof ReactDOM !== "undefined" ? ReactDOM : null);
  return typeof reactDOM?.createPortal === "function" && document.body ? reactDOM.createPortal(node, document.body) : node;
}

// sections: { id, name, content } entries, shown one at a time
function SettingsWindow({ title, sections, onClose }) {
  const [current, setCurrent] = useState(sections[0].id);
  const windowRef = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const opener = document.activeElement;
    windowRef.current?.querySelector(".rl-window-nav button")?.focus();
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        closeRef.current();
        return;
      }
      if (e.key !== "Tab" || !windowRef.current) return;
      // Tab stays inside the window
      const stops = [...windowRef.current.querySelectorAll("button, input, select, summary")].filter((el) => !el.disabled && el.offsetParent);
      const edge = e.shiftKey ? stops[0] : stops[stops.length - 1];
      if (document.activeElement !== edge && windowRef.current.contains(document.activeElement)) return;
      e.preventDefault();
      (e.shiftKey ? stops[stops.length - 1] : stops[0])?.focus();
    };
    document.addEventListener("keydown", handleKeyDown, true);
    return () => {
      document.removeEventListener("keydown", handleKeyDown, true);
      opener?.focus?.();
    };
  }, []);

  return renderInBody(
    h(
      "div",
      {
        className: "rl-window-backdrop",
        onMouseDown: (e) => {
          if (e.target === e.currentTarget) onClose();
        },
      },
      h(
        "div",
        { className: "rl-window", ref: windowRef, role: "dialog", "aria-modal": true, "aria-label": `${title} settings` },
        h("div", { className: "rl-window-head" }, h("h2", null, title), h("button", { type: "button", className: "rl-icon-btn", onClick: onClose, title: "Close", "aria-label": "Close" }, "✕")),
        h(
          "div",
          { className: "rl-window-main" },
          h(
            "nav",
            { className: "rl-window-nav", "aria-label": "Sections" },
            sections.map(({ id, name }) => h("button", { key: id, type: "button", "aria-current": id === current, onClick: () => setCurrent(id) }, name))
          ),
          h("div", { className: "rl-window-body", key: current }, sections.find(({ id }) => id === current)?.content)
        )
      )
    )
  );
}

// The nearest scrolling ancestor, so the next batch loads ahead of it
function scrollParent(el) {
  for (let parent = el?.parentElement; parent; parent = parent.parentElement) {
    if (parent.scrollHeight > parent.clientHeight && /auto|scroll|overlay/.test(getComputedStyle(parent).overflowY)) return parent;
  }
  return null;
}

// Grows the rendered part of a list as its end comes near. Watching starts over after each batch, because a batch too
// short to push the end away would otherwise never trigger the next one.
function useLoadMore(visibleCount, total, loadMore) {
  const sentinelRef = useRef(null);
  const rootRef = useRef(null);
  const observerRef = useRef(null);
  const loadMoreRef = useRef(loadMore);
  loadMoreRef.current = loadMore;
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    if (!rootRef.current?.isConnected) rootRef.current = scrollParent(el);
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) loadMoreRef.current();
      },
      { root: rootRef.current, rootMargin: "2000px" }
    );
    observerRef.current = observer;
    return () => {
      observer.disconnect();
      observerRef.current = null;
    };
  }, [total === 0]);
  useEffect(() => {
    const el = sentinelRef.current;
    const observer = observerRef.current;
    if (!el || !observer || visibleCount >= total) return;
    observer.unobserve(el);
    observer.observe(el);
    return () => observer.unobserve(el);
  }, [visibleCount, total]);
  return sentinelRef;
}
// Release date ranges: a number is the last N days (0 is all time, -1 is custom dates), a name is a calendar period,
// and "y:2019", "y:2010s" or "y:1984-2016" is a year, a decade or a span of years
const DATE_RANGES = [
  [0, "All time"],
  [7, "Last 7 days"],
  [14, "Last 14 days"],
  [30, "Last 30 days"],
  [60, "Last 60 days"],
  [90, "Last 90 days"],
  ["this-month", "This month"],
  ["last-month", "Last month"],
  ["this-year", "This year"],
  ["last-year", "Last year"],
  [-1, "Custom dates"],
];
const YEAR_RANGE = /^y:(\d{4})(?:(s)|-(\d{4}))?$/;

// Start and end year of a "y:" range and whether it is a year, a decade or a span; null otherwise
function yearSpan(range) {
  const match = typeof range === "string" ? YEAR_RANGE.exec(range) : null;
  if (!match) return null;
  const start = Number(match[1]);
  if (start <= 0) return null;
  if (match[2]) return start % 10 === 0 ? { start, end: start + 9, kind: "decade" } : null;
  if (match[3]) return Number(match[3]) > start ? { start, end: Number(match[3]), kind: "span" } : null;
  return { start, end: start, kind: "year" };
}

// The range for two clicked years, in either order
const yearsRange = (a, b) => (a === b ? `y:${a}` : `y:${Math.min(a, b)}-${Math.max(a, b)}`);

// A clicked year or decade on the picker grid, both clicked blocks and everything between, and its name ("1984", "1980s")
const yearBlock = (year) => ({ start: year, end: year });
const decadeBlock = (decade) => ({ start: decade, end: decade + 9 });
const joinBlocks = (a, b) => ({ start: Math.min(a.start, b.start), end: Math.max(a.end, b.end) });
const blockName = ({ start, end }) => (start === end ? String(start) : `${start}s`);

// Select values and stored values arrive as text; anything unknown is null
function parseDateRange(value) {
  const number = typeof value === "number" ? value : value === "" || value == null ? NaN : Number(value);
  const range = isNaN(number) ? value : number;
  if (yearSpan(range)) return range;
  return DATE_RANGES.some(([key]) => key === range) ? range : null;
}

const localDay = (date) => [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((part) => String(part).padStart(2, "0")).join("-");

// First and last day, both included; "" leaves that end open
function dateRangeBounds(range, custom = {}, now = new Date()) {
  const year = now.getFullYear();
  const month = now.getMonth();
  const span = (start, end) => ({ from: localDay(start), to: localDay(end) });
  const years = yearSpan(range);
  if (years) return { from: `${String(years.start).padStart(4, "0")}-01-01`, to: `${String(years.end).padStart(4, "0")}-12-31` };
  if (range === "this-month") return span(new Date(year, month, 1), new Date(year, month + 1, 0));
  if (range === "last-month") return span(new Date(year, month - 1, 1), new Date(year, month, 0));
  if (range === "this-year") return span(new Date(year, 0, 1), new Date(year, 11, 31));
  if (range === "last-year") return span(new Date(year - 1, 0, 1), new Date(year - 1, 11, 31));
  if (range === -1) return { from: custom.from || "", to: custom.to || "" };
  if (typeof range === "number" && range > 0) return { from: localDay(new Date(year, month, now.getDate() - range)), to: "" };
  return { from: "", to: "" };
}

// Year- and month-only release dates count from their first day
function releaseDay(date) {
  const day = String(date || "").split("T")[0];
  if (/^\d{4}$/.test(day)) return `${day}-01-01`;
  if (/^\d{4}-\d{2}$/.test(day)) return `${day}-01`;
  return day;
}

function inDateRange(date, { from, to }) {
  if (!from && !to) return true;
  const day = releaseDay(date);
  return day !== "" && (!from || day >= from) && (!to || day <= to);
}

// Years that have releases, newest first
function releaseYears(dates) {
  const years = new Set();
  for (const date of dates) {
    const year = Number(String(date || "").slice(0, 4));
    if (year > 0) years.add(year);
  }
  return [...years].sort((a, b) => b - a);
}

// "in the last 30 days", "this month", "in the 2010s", "from 1984 to 2016", "between those dates"
function dateRangePhrase(range) {
  const years = yearSpan(range);
  if (years) return years.kind === "decade" ? `in the ${years.start}s` : years.kind === "span" ? `from ${years.start} to ${years.end}` : `in ${years.start}`;
  if (range === -1) return "between those dates";
  if (range === 0) return "in all";
  if (typeof range === "number") return `in the last ${range} days`;
  return (DATE_RANGES.find(([key]) => key === range)?.[1] || "").toLowerCase();
}

// What the picker button says: "All time", "Last 30 days", "2010s", "1984–2016", "2024-03-01 – now"
function dateRangeTitle(range, custom = {}) {
  const years = yearSpan(range);
  if (years) return years.kind === "decade" ? `${years.start}s` : years.kind === "span" ? `${years.start}–${years.end}` : String(years.start);
  if (range === -1) return custom.from || custom.to ? `${custom.from || "start"} – ${custom.to || "now"}` : "Custom dates";
  return DATE_RANGES.find(([key]) => key === range)?.[1] || "All time";
}

const DATE_MODES = [
  ["all", "All time", "Every release"],
  ["recent", "Recent", "Last 30 days, this month, last year…"],
  ["year", "Year or decade", "Ex. \u201c1984\u201d, \u201c2010s\u201d"],
  ["span", "Year range", "Ex. \u201c1984\u20132016\u201d"],
  ["dates", "Dates", "Ex. 2024-03-01 to 2024-05-31"],
];

function dateRangeMode(range) {
  if (range === 0) return "all";
  if (range === -1) return "dates";
  const years = yearSpan(range);
  if (years) return years.kind === "span" ? "span" : "year";
  return "recent";
}

// Decades from this one back to the oldest with releases (at least the 1950s), each with its ten years
function decadeRows(years, now = new Date()) {
  const newest = now.getFullYear();
  const oldest = Math.min(1950, ...years.map((year) => year - (year % 10)));
  const rows = [];
  for (let decade = newest - (newest % 10); decade >= oldest; decade -= 10) rows.push({ decade, years: Array.from({ length: 10 }, (_, i) => decade + i) });
  return rows;
}

// A button showing the range that opens a panel, which stays open until closed: pick a mode, then a preset, a year or decade, two years, or two dates
function DateRangePicker({ range, custom, years = [], onRange, onCustom }) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState(() => dateRangeMode(range));
  const [spanStart, setSpanStart] = useState(null);
  const [hovered, setHovered] = useState(null);
  const boxRef = useRef(null);
  const has = useMemo(() => new Set(years), [years]);
  const rows = useMemo(() => decadeRows(years), [years]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => boxRef.current && !boxRef.current.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const toggle = () => {
    setMode(dateRangeMode(range));
    setSpanStart(null);
    setOpen((prev) => !prev);
  };
  const pickMode = (next) => {
    setMode(next);
    setSpanStart(null);
    if (next === "all") onRange(0);
    if (next === "dates") onRange(-1);
  };
  const pick = (block, single) => {
    if (mode === "year") return onRange(single);
    if (spanStart === null) return setSpanStart(block);
    setSpanStart(null);
    const { start, end } = joinBlocks(spanStart, block);
    onRange(yearsRange(start, end));
  };

  const picked = yearSpan(range);
  const shown = mode === "span" && spanStart !== null ? joinBlocks(spanStart, hovered ?? spanStart) : picked && dateRangeMode(range) === mode ? picked : null;
  const thisYear = new Date().getFullYear();
  const lit = (year) => Boolean(shown) && year >= shown.start && year <= shown.end;
  const decadeLit = (decade) => Boolean(shown) && decade >= shown.start && Math.min(decade + 9, thisYear) <= shown.end;
  const hint =
    mode === "year"
      ? "Click a year, or a decade on the left."
      : spanStart === null
      ? "Click the first year or decade, then the last."
      : `From ${blockName(spanStart)}: click the last year or decade.`;

  return h(
    "div",
    { className: "rl-range", ref: boxRef },
    h("button", { type: "button", className: "rl-btn rl-range-button", "aria-haspopup": "dialog", "aria-expanded": open, title: "Release date", onClick: toggle }, dateRangeTitle(range, custom), h("span", { "aria-hidden": true }, "\u25BE")),
    open &&
      h(
        "div",
        { className: "rl-range-panel", role: "dialog", "aria-label": "Release date" },
        h(
          "div",
          { className: "rl-range-modes", role: "radiogroup" },
          DATE_MODES.map(([key, name, example]) =>
            h(
              "button",
              { key, type: "button", role: "radio", "aria-checked": mode === key, onClick: () => pickMode(key) },
              h("span", { className: "rl-range-dot" }),
              h("span", null, h("strong", null, name), h("small", null, example))
            )
          )
        ),
        mode === "recent" &&
          h(
            "div",
            { className: "rl-range-presets" },
            DATE_RANGES.filter(([key]) => key !== 0 && key !== -1).map(([key, name]) =>
              h(Chip, { key, on: range === key, onClick: () => onRange(key) }, name)
            )
          ),
        (mode === "year" || mode === "span") && h("p", { className: "rl-range-hint" }, hint),
        (mode === "year" || mode === "span") &&
          h(
            "div",
            { className: "rl-range-grid", onMouseLeave: () => setHovered(null) },
            rows.map(({ decade, years: row }) =>
              h(
                "div",
                { key: decade, className: "rl-range-row" },
                h(
                  "button",
                  {
                    type: "button",
                    className: `rl-range-decade${decadeLit(decade) ? " on" : ""}`,
                    onMouseEnter: () => setHovered(decadeBlock(decade)),
                    onClick: () => pick(decadeBlock(decade), `y:${decade}s`),
                  },
                  `${decade}s`
                ),
                row.map((year) =>
                  year > thisYear
                    ? h("span", { key: year })
                    : h(
                        "button",
                        {
                          key: year,
                          type: "button",
                          title: has.has(year) ? String(year) : `${year}: no releases`,
                          className: `${has.has(year) ? "" : "none"}${lit(year) ? " on" : ""}`,
                          onMouseEnter: () => setHovered(yearBlock(year)),
                          onClick: () => pick(yearBlock(year), `y:${year}`),
                        },
                        String(year).slice(-2)
                      )
                )
              )
            )
          ),
        mode === "dates" &&
          h(
            "div",
            { className: "rl-range-dates" },
            h("input", { type: "date", className: "rl-input date", "aria-label": "From", value: custom.from || "", max: custom.to || undefined, onChange: (e) => onCustom({ ...custom, from: e.target.value }) }),
            "to",
            h("input", { type: "date", className: "rl-input date", "aria-label": "To", value: custom.to || "", min: custom.from || undefined, onChange: (e) => onCustom({ ...custom, to: e.target.value }) })
          ),
        h("div", { className: "rl-range-foot" }, h("button", { type: "button", className: "rl-btn small", onClick: () => setOpen(false) }, "Close"))
      )
  );
}
// Artists hidden from Discover and Release List, shared through Streaming Library with the TIDAL app and other
// computers. Changes made while it can't be reached, or on its read-only address, wait here and go out with the next sync.
const STORAGE_HIDDEN_ARTISTS = "random-library:hidden-artists";
const STORAGE_HIDDEN_PENDING = "random-library:hidden-pending";
const MAX_HIDDEN_RELEASES = 200;

// Material Icons (Apache 2.0)
ICONS.hide =
  "M12 7c2.76 0 5 2.24 5 5 0 .65-.13 1.26-.36 1.83l2.92 2.92c1.51-1.26 2.7-2.89 3.43-4.75-1.73-4.39-6-7.5-11-7.5-1.4 0-2.74.25-3.98.7l2.16 2.16C10.74 7.13 11.35 7 12 7zM2 4.27l2.28 2.28.46.46C3.08 8.3 1.78 10.02 1 12c1.73 4.39 6 7.5 11 7.5 1.55 0 3.03-.3 4.38-.84l.42.42L19.73 22 21 20.73 3.27 3 2 4.27zM7.53 9.8l1.55 1.55c-.05.21-.08.43-.08.65 0 1.66 1.34 3 3 3 .22 0 .44-.03.65-.08l1.55 1.55c-.67.33-1.41.53-2.2.53-2.76 0-5-2.24-5-5 0-.79.2-1.53.53-2.2zm4.31-.78l3.15 3.15.02-.16c0-1.66-1.34-3-3-3l-.17.01z";

// Normalized album title for fuzzy deduplication & cross-edition saved matching
function normalizeAlbumTitle(title) {
  if (!title) return "";
  return String(title)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // remove accents (e.g. é -> e)
    .toLowerCase()
    .replace(/['"’“”`]/g, "") // remove smart quotes & apostrophes
    // Strip parenthetical/bracketed edition variations (including years/numbers before edition keywords)
    .replace(/\s*[\(\[\{][^\)\]\}]*(deluxe|expanded|anniversary|remaster|special|bonus|clean|explicit|edition|re-?issue|reissue|mono|stereo|version|cut|box set|collector|live)[^\)\]\}]*[\)\]\}]/gi, "")
    // Strip trailing dashes with edition descriptions e.g. " - 2017 Remaster", " - Deluxe Edition"
    .replace(/\s*-\s*.*(deluxe|expanded|anniversary|remaster|special|bonus|clean|explicit|edition|re-?issue|reissue|mono|stereo|version|cut|box set|collector).*/gi, "")
    // Strip standalone year tag at end like (2017) or [2021]
    .replace(/\s*[\(\[\{]\d{4}[\)\]\}]/g, "")
    // Preserve Unicode letters and numbers across languages (e.g. Chinese/Japanese "猫猫", Cyrillic, etc.)
    .replace(/[^\p{L}\p{N}\s]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

// A release as the hidden list records it, the same on every service: title without edition words and track count
const hiddenReleaseKey = (name, trackCount) => `${normalizeAlbumTitle(name) || String(name || "").toLowerCase().trim()}|${Number(trackCount) || 0}`;
// An artist's key in the hidden list: its URI, or its name when the catalog has none
const hiddenArtistKey = (uri, name) => uri || "name:" + normalizeAlbumTitle(name);

function readStoredJson(key, fallback) {
  try {
    return JSON.parse(Spicetify.LocalStorage.get(key) || "null") ?? fallback;
  } catch {
    return fallback;
  }
}

const loadHiddenArtists = () => {
  const list = readStoredJson(STORAGE_HIDDEN_ARTISTS, []);
  return Array.isArray(list) ? list.filter((a) => a && typeof a.uri === "string") : [];
};
const loadHiddenPending = () => {
  const pending = readStoredJson(STORAGE_HIDDEN_PENDING, {});
  return { add: Array.isArray(pending.add) ? pending.add : [], remove: Array.isArray(pending.remove) ? pending.remove : [] };
};

function applyHiddenChanges(list, { add, remove }) {
  const drop = new Set([...remove, ...add.map((a) => a.uri)]);
  return [...list.filter((a) => !drop.has(a.uri)), ...add];
}

function changeHiddenArtists(change) {
  const pending = loadHiddenPending();
  const touched = new Set([...change.add.map((a) => a.uri), ...change.remove]);
  const next = {
    add: [...pending.add.filter((a) => !touched.has(a.uri)), ...change.add],
    remove: [...pending.remove.filter((uri) => !touched.has(uri)), ...change.remove],
  };
  Spicetify.LocalStorage.set(STORAGE_HIDDEN_PENDING, JSON.stringify(next));
  const list = applyHiddenChanges(loadHiddenArtists(), change);
  Spicetify.LocalStorage.set(STORAGE_HIDDEN_ARTISTS, JSON.stringify(list));
  return list;
}

// Sends waiting changes, then takes the combined list from Streaming Library; resolves to the list to apply
async function syncHiddenArtists() {
  const base = getWebSyncUrl();
  const pending = loadHiddenPending();
  if (!base) return loadHiddenArtists();
  try {
    let artists = null;
    if (pending.add.length || pending.remove.length) {
      const res = await fetch(`${base}/api/hidden`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(pending) }).catch(() => null);
      if (res?.ok) {
        artists = (await res.json()).artists;
        // Keep anything changed while the request was out
        const now = loadHiddenPending();
        Spicetify.LocalStorage.set(STORAGE_HIDDEN_PENDING, JSON.stringify(JSON.stringify(now) === JSON.stringify(pending) ? { add: [], remove: [] } : now));
      }
    }
    if (!artists) {
      const res = await fetch(`${base}/api/sync/hidden`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      artists = (await res.json()).artists;
    }
    if (Array.isArray(artists)) Spicetify.LocalStorage.set(STORAGE_HIDDEN_ARTISTS, JSON.stringify(applyHiddenChanges(artists, loadHiddenPending())));
  } catch (e) {
    console.warn("[Spicetify Library] hidden artists sync failed:", e);
  }
  return loadHiddenArtists();
}

// Keys of the hidden artists among `releases` ({ key, artist, titles: [[name, trackCount]] }): Spotify artists by URI,
// another service's by the same name and at least one shared release
function hiddenArtistKeys(hidden, releases) {
  const keys = new Set();
  const foreign = new Map();
  for (const artist of hidden) {
    if (artist.uri.startsWith("spotify:artist:")) keys.add(artist.uri);
    else if (Array.isArray(artist.releases) && artist.releases.length) {
      const name = normalizeAlbumTitle(artist.name);
      if (!name) continue;
      if (!foreign.has(name)) foreign.set(name, []);
      foreign.get(name).push(new Set(artist.releases));
    }
  }
  if (foreign.size === 0) return keys;
  for (const release of releases) {
    if (keys.has(release.key)) continue;
    const candidates = foreign.get(normalizeAlbumTitle(release.artist));
    if (!candidates) continue;
    const titles = release.titles.map(([name, trackCount]) => hiddenReleaseKey(name, trackCount));
    if (candidates.some((set) => titles.some((title) => set.has(title)))) keys.add(release.key);
  }
  return keys;
}

// The hidden list, pulled from Streaming Library whenever `active` turns on
function useHiddenArtists(active) {
  const [hiddenArtists, setHiddenArtists] = useState(loadHiddenArtists);
  useEffect(() => {
    if (!active) return;
    let cancelled = false;
    syncHiddenArtists().then((list) => !cancelled && setHiddenArtists(list));
    return () => {
      cancelled = true;
    };
  }, [active]);
  const changeHidden = useCallback((change) => {
    setHiddenArtists(changeHiddenArtists(change));
    syncHiddenArtists().then(setHiddenArtists);
  }, []);
  return { hiddenArtists, changeHidden };
}

// Toggles showing hidden artists' releases; the count is how many are left out
function HiddenChip({ on, count, onToggle }) {
  return h(
    Chip,
    { on, onClick: onToggle, title: on ? "Leave out hidden artists" : "Show releases by hidden artists" },
    h(Icon, { name: "hide", size: 12 }),
    "Hidden",
    h("span", { className: "rl-count" }, count)
  );
}
// The Hidden section of both apps' Settings: every hidden artist, with a button to show them again
function hiddenSettingsSection(hiddenArtists, onRestore) {
  return {
    id: "hidden",
    name: `Hidden (${hiddenArtists.length})`,
    content: [
      h(
        "p",
        { key: "hint", className: "rl-hint" },
        "Artists left out of Discover and Release List; the Hidden button on either shows them for a while. Random Library and Release List share this list, and Streaming Library shares it with TIDAL."
      ),
      hiddenArtists.length === 0
        ? h("p", { key: "none", className: "rl-hint" }, "No hidden artists. Hide one with the eye button on a cover in Random Library's Discover.")
        : h(
            "ul",
            { key: "list", className: "rl-hidden-list" },
            [...hiddenArtists]
              .sort((a, b) => (a.name || "").localeCompare(b.name || "", undefined, { sensitivity: "base" }))
              .map((artist) =>
                h(
                  "li",
                  { key: artist.uri },
                  h("span", { className: "rl-hidden-name" }, artist.name || artist.uri, !artist.uri.startsWith("spotify:artist:") && h("small", null, " · TIDAL")),
                  h("button", { type: "button", className: "rl-btn", onClick: () => onRestore(artist.uri) }, "+ Restore")
                )
              )
          ),
    ],
  };
}
// ---------------------------------------------------------------------------
// End of the shared design
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// 2. Fisher-Yates shuffle
// ---------------------------------------------------------------------------
function fisherYatesShuffle(array) {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

// ---------------------------------------------------------------------------
// 1b. Shared Release List Integration & Design Helpers (ReleaseListDB)
// ---------------------------------------------------------------------------
const RELEASE_TYPES = ["album", "ep", "single"];

// Release List's defaults
const DEFAULT_GROUP_COLORS = {
  album: "#e0b766",
  ep: "#6ec6d8",
  single: "#bc8edd",
};

function withDefaultColors(colors) {
  return {
    album: colors.album || DEFAULT_GROUP_COLORS.album,
    ep: colors.ep || DEFAULT_GROUP_COLORS.ep,
    single: colors.single || DEFAULT_GROUP_COLORS.single,
  };
}

// Spotify files EPs under singles; a "single" with this many tracks is treated as an EP
const EP_MIN_TRACKS = 4;

function splitEpType(type, trackCount) {
  return type === "single" && trackCount >= EP_MIN_TRACKS ? "ep" : type;
}

const STORAGE_SETTINGS = "random-library:settings";

function getStoredSettings() {
  try {
    const raw = Spicetify.LocalStorage.get(STORAGE_SETTINGS);
    if (raw) return JSON.parse(raw) || {};
  } catch {}
  return {};
}

function saveStoredSettings(settings) {
  try {
    Spicetify.LocalStorage.set(STORAGE_SETTINGS, JSON.stringify(settings));
  } catch {}
}

function getGroupColors() {
  try {
    const local = getStoredSettings();
    if (local?.syncWithReleaseList === false && local?.groupColors) {
      return withDefaultColors(local.groupColors);
    }
    const raw = Spicetify.LocalStorage?.get?.("release-list:settings");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.groupColors) return withDefaultColors(parsed.groupColors);
    }
    if (local?.groupColors) return withDefaultColors(local.groupColors);
  } catch {}
  return DEFAULT_GROUP_COLORS;
}

function extractReleaseDateStr(item) {
  if (!item) return "";
  const d =
    item.release_date ||
    item.releaseDate ||
    item.publishDate ||
    item.date ||
    item.album?.release_date ||
    item.album?.releaseDate ||
    item.album?.publishDate ||
    item.album?.date;
  if (typeof d === "string") return d.split("T")[0];
  if (typeof d === "number") {
    if (d > 1000 && d < 3000) return String(d);
    try {
      const ms = d > 1e11 ? d : d * 1000;
      const dt = new Date(ms);
      if (!isNaN(dt.getTime())) return dt.toISOString().split("T")[0];
    } catch {}
  }
  if (d && typeof d === "object") {
    if (d.isoString) return String(d.isoString).split("T")[0];
    if (d.year) {
      const y = String(d.year);
      const m = d.month ? String(d.month).padStart(2, "0") : "";
      const day = d.day ? String(d.day).padStart(2, "0") : "";
      if (m && day) return `${y}-${m}-${day}`;
      if (m) return `${y}-${m}`;
      return y;
    }
  }
  const y = item.year || item.publishedYear || item.releaseYear || item.album?.year;
  if (y) return String(y);
  return "";
}


// ---------------------------------------------------------------------------
// 2. Release Classification Logic (Albums, EPs & Singles Only)
// ---------------------------------------------------------------------------
function classifyRelease(item, fallbackGroup = "") {
  const groupHint = String(item.album_group || fallbackGroup || "").toLowerCase();
  if (groupHint.includes("single") || groupHint.includes("ep")) return "single";
  if (groupHint.includes("album")) return "album";

  const rawGroup = String(
    item.album_type ||
    item.albumType ||
    item.type ||
    item.__typename ||
    "album"
  ).toLowerCase();

  if (rawGroup.includes("single") || rawGroup.includes("ep")) return "single";
  return "album";
}

// Normalized artist keys for a saved album: the joined credit plus each credited artist,
// so a collaboration counts as saved under any of its artists
function savedArtistKeys(album) {
  const names = new Set([album.artist, ...(album.artistNames || [])]);
  return [...names].map(normalizeAlbumTitle).filter(Boolean);
}

// Normalize text for resilient search matching (strips accents & diacritics, lowercases)
function normalizeSearchString(str) {
  if (!str) return "";
  return String(str)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\$/g, "s") // handle $ as 's' (e.g. $uicideboy$ -> suicideboys, Ke$ha -> kesha, A$AP -> asap)
    .trim();
}

// Fast search matcher that compiles query once for high-performance batch filtering
function createSearchMatcher(rawQuery) {
  if (!rawQuery || !rawQuery.trim()) return () => true;
  const q = rawQuery.trim();
  const normQuery = normalizeSearchString(q);
  if (!normQuery) return () => true;

  const strippedQuery = normQuery.replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim();
  const compactQuery = normQuery.replace(/[^\p{L}\p{N}]/gu, "");

  return function matches(text) {
    if (!text) return false;
    const normText = normalizeSearchString(text);
    if (normText.includes(normQuery)) return true;

    if (strippedQuery) {
      const strippedText = normText.replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim();
      if (strippedText.includes(strippedQuery)) return true;
    }

    if (compactQuery) {
      const compactText = normText.replace(/[^\p{L}\p{N}]/gu, "");
      if (compactText.includes(compactQuery)) return true;
    }

    return false;
  };
}

// Resilient search matcher supporting special characters, punctuation, and diacritics
function matchesSearchQuery(text, query) {
  if (!query) return true;
  return createSearchMatcher(query)(text);
}

// Extract edition metadata for alternative edition detection & badge tags
function getEditionInfo(name) {
  const lower = String(name || "").toLowerCase();
  const isDeluxe = /deluxe|director'?s cut|expanded|complete|special edition|bonus/.test(lower);
  const isRemaster = /remaster|anniversary|re-?issue|mix/.test(lower);

  let label = "Standard";
  if (/director'?s cut/i.test(name)) label = "Director's Cut";
  else if (/deluxe/i.test(name)) label = "Deluxe";
  else if (/expanded/i.test(name)) label = "Expanded";
  else if (/anniversary/i.test(name)) label = "Anniversary";
  else if (/remaster/i.test(name)) label = "Remaster";
  else if (/collector/i.test(name)) label = "Collector's";
  else if (/special edition/i.test(name)) label = "Special Edition";
  else if (/\blive\b/i.test(name)) label = "Live";
  else if (/clean/i.test(name)) label = "Clean";
  else if (/explicit/i.test(name)) label = "Explicit";

  return { isDeluxe, isRemaster, label };
}

// ---------------------------------------------------------------------------
// 3. Saved Albums Fetcher (Instant Local Database)
// ---------------------------------------------------------------------------
async function fetchAllSavedAlbums(onProgress) {
  const albums = [];
  const limit = 50;
  let offset = 0;
  let total = Infinity;
  const seenUris = new Set();

  while (offset < total) {
    const response = await Spicetify.Platform.LibraryAPI.getContents({
      filters: ["0"], // Library filter
      sortOrder: "1",
      limit,
      offset,
    });

    if (!response || !response.items) break;

    for (const item of response.items) {
      // Exclude playlists, shows, episodes, artists - ONLY accept saved albums/singles (spotify:album: URIs)
      if (!item.uri || !item.uri.startsWith("spotify:album:")) continue;
      if (seenUris.has(item.uri)) continue;
      seenUris.add(item.uri);

      const firstArtist = item.artists?.[0];
      const artistUri = firstArtist?.uri || item.artistUri || (firstArtist?.id ? `spotify:artist:${firstArtist.id}` : "");
      const rawDate = extractReleaseDateStr(item);
      const releaseYear = rawDate ? rawDate.slice(0, 4) : "";

      albums.push({
        uri: item.uri,
        name: item.name,
        artist: item.artists?.map((a) => a.name).join(", ") ?? "Unknown Artist",
        artistNames: item.artists?.map((a) => a.name).filter(Boolean) ?? [],
        artistUri: artistUri,
        artistUris: item.artists?.map((a) => a.uri || (a.id ? `spotify:artist:${a.id}` : "")).filter(Boolean) ?? [],
        imageUrl: item.images?.[0]?.url ?? item.imgUrl ?? "",
        type: classifyRelease(item),
        year: releaseYear,
        releaseDate: rawDate,
      });
    }

    total = response.totalLength ?? response.total ?? albums.length;
    offset += limit;
    onProgress?.(albums.length, total);
  }



  return albums;
}

// ---------------------------------------------------------------------------
// 3b. Export Saved Albums Helper & Spicetify Global/Profile Menu Integration
// ---------------------------------------------------------------------------
async function exportSavedAlbums(format = "json") {
  try {
    let albums = savedAlbumCache;
    if (!albums || albums.length === 0) {
      Spicetify.showNotification?.("Fetching saved albums for export\u2026");
      albums = await fetchAllSavedAlbums();
      savedAlbumCache = albums;
    }

    if (!albums || albums.length === 0) {
      Spicetify.showNotification?.("No saved albums found to export.");
      return;
    }

    const cleanAlbums = albums.map((a) => ({
      uri: a.uri,
      name: a.name,
      artist: a.artist,
      year: a.year || "",
      type: splitEpType(a.type || "album", loadAlbumMeta().get(a.uri)?.trackCount || 0),
      imageUrl: a.imageUrl || "",
    }));

    let content, filename, mimeType;
    if (format === "csv") {
      let csv = "\uFEFFArtist,Album,Year,Type,URI,ImageURL\n";
      for (const a of cleanAlbums) {
        const artist = `"${String(a.artist || "").replace(/"/g, '""')}"`;
        const name = `"${String(a.name || "").replace(/"/g, '""')}"`;
        const year = `"${String(a.year || "").replace(/"/g, '""')}"`;
        const type = `"${String(a.type || "").replace(/"/g, '""')}"`;
        const uri = `"${String(a.uri || "").replace(/"/g, '""')}"`;
        const img = `"${String(a.imageUrl || "").replace(/"/g, '""')}"`;
        csv += `${artist},${name},${year},${type},${uri},${img}\n`;
      }
      content = csv;
      filename = "spotify_saved_albums.csv";
      mimeType = "text/csv;charset=utf-8;";
    } else {
      content = JSON.stringify(cleanAlbums, null, 2);
      filename = "spotify_saved_albums.json";
      mimeType = "application/json";
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.style.display = "none";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1500);

    Spicetify.showNotification?.(`Exported ${cleanAlbums.length} saved albums to ${filename}!`);
  } catch (err) {
    console.error("[Random Library] Failed to export saved albums:", err);
    Spicetify.showNotification?.(`Export failed: ${err.message || err}`);
  }
}

let exportMenuRegistered = false;

function registerExportMenu() {
  if (exportMenuRegistered) return;
  if (typeof Spicetify === "undefined" || !Spicetify.Menu) return;

  try {
    const jsonItem = new Spicetify.Menu.Item(
      "Export as JSON (.json)",
      false,
      () => exportSavedAlbums("json")
    );
    const csvItem = new Spicetify.Menu.Item(
      "Export as CSV (.csv)",
      false,
      () => exportSavedAlbums("csv")
    );

    if (Spicetify.Menu.SubMenu) {
      const subMenu = new Spicetify.Menu.SubMenu("Export Saved Albums", [jsonItem, csvItem]);
      subMenu.register();
    } else {
      jsonItem.register();
      csvItem.register();
    }
    exportMenuRegistered = true;
  } catch (e) {
    console.warn("[Random Library] Could not register export menu:", e);
  }
}

// Initialize export menu in Spicetify Profile Menu
(function initExportMenu(attempt = 0) {
  if (typeof Spicetify !== "undefined" && Spicetify.Menu && (Spicetify.Menu.SubMenu || Spicetify.Menu.Item)) {
    registerExportMenu();
  } else if (attempt < 20) {
    setTimeout(() => initExportMenu(attempt + 1), 500);
  } else {
    console.warn("[Random Library] Spicetify.Menu unavailable; export menu not registered.");
  }
})();

// ---------------------------------------------------------------------------
// 3c. Web Sync (optional push of the library to a Spicetify Library container)
// The URL is shared with Release List, which pushes its own catalog.
// ---------------------------------------------------------------------------
const STORAGE_WEB_SYNC_URL = "spicetify-library:url";

function getWebSyncUrl() {
  try {
    return (Spicetify.LocalStorage.get(STORAGE_WEB_SYNC_URL) || "").trim().replace(/\/+$/, "");
  } catch {
    return "";
  }
}

// notify: report the outcome even on success (manual sync)
// The payload is built in sync.js, which also pushes in the background while the app is closed
async function pushLibraryToWeb(albums, artists, notify = false) {
  if (window.RandomLibrarySync) return window.RandomLibrarySync.push(albums, artists, notify);
  if (notify) Spicetify.showNotification?.("Web Sync needs the background sync. Run spicetify apply and restart Spotify.", true);
}

// Discover groups releases by artist URI, or by name when the catalog has none
const discoverArtistKey = (release) => hiddenArtistKey(release.artistUri, release.artist);
const describeDiscover = (release) => ({
  key: discoverArtistKey(release),
  artist: release.artist,
  titles: [release, ...(release.editions || [])].map((e) => [e.name, e.trackCount]),
});

// ---------------------------------------------------------------------------
// 4. Followed Artists Fetcher (Instant Local Database)
// ---------------------------------------------------------------------------
async function fetchAllFollowedArtists(onProgress) {
  const artists = [];
  const limit = 50;
  let offset = 0;
  let total = Infinity;
  const seenIds = new Set();

  while (offset < total) {
    const response = await Spicetify.Platform.LibraryAPI.getContents({
      filters: ["1"], // "1" = Artists in library
      sortOrder: "1",
      limit,
      offset,
    });

    if (!response || !response.items || response.items.length === 0) break;

    for (const item of response.items) {
      const id = item.uri ? item.uri.split(":").pop() : item.id;
      if (id && !seenIds.has(id)) {
        seenIds.add(id);
        artists.push({
          id,
          uri: item.uri || `spotify:artist:${id}`,
          name: item.name,
          imageUrl: item.images?.[0]?.url ?? item.imgUrl ?? "",
        });
      }
    }

    total = response.totalLength ?? response.total ?? artists.length;
    offset += limit;
    onProgress?.(artists.length, total);
  }

  return artists;
}

// ---------------------------------------------------------------------------
// 4b. Saved Album Metadata (release date + track count)
// LibraryAPI.getContents omits both. Seed from Release List's IndexedDB cache when
// present, look up the rest once via GraphQL getAlbum, and persist the results.
// ---------------------------------------------------------------------------
const STORAGE_ALBUM_META = "random-library:album-meta";
const ALBUM_META_CONCURRENCY = 4;
const ALBUM_META_FLUSH_MS = 1000;
let albumMetaCache = null; // Map uri -> { releaseDate, trackCount }
let albumMetaRunning = false;
let albumMetaListener = null;

function loadAlbumMeta() {
  if (albumMetaCache) return albumMetaCache;
  albumMetaCache = new Map();
  try {
    const raw = JSON.parse(Spicetify.LocalStorage.get(STORAGE_ALBUM_META) || "{}");
    for (const [uri, [releaseDate, trackCount]] of Object.entries(raw)) {
      albumMetaCache.set(uri, { releaseDate, trackCount });
    }
  } catch {}
  return albumMetaCache;
}

function saveAlbumMeta() {
  try {
    const raw = {};
    for (const [uri, m] of albumMetaCache) raw[uri] = [m.releaseDate, m.trackCount];
    Spicetify.LocalStorage.set(STORAGE_ALBUM_META, JSON.stringify(raw));
  } catch {}
}

// Saved albums another device already pushed, with their release dates and track counts
async function pullLibraryFromWeb() {
  const baseUrl = getWebSyncUrl();
  if (!baseUrl) return [];
  try {
    const res = await fetch(`${baseUrl}/api/sync/library`);
    if (!res.ok) return [];
    const snapshot = await res.json();
    return Array.isArray(snapshot?.albums) ? snapshot.albums : [];
  } catch (err) {
    console.warn("[Random Library] Could not load the library from the web:", err);
    return [];
  }
}

// Read-only access to Release List's catalog; never creates or upgrades its database
function readReleaseListCatalog() {
  return new Promise((resolve) => {
    try {
      const request = indexedDB.open("ReleaseListDB");
      request.onupgradeneeded = () => request.transaction.abort();
      request.onerror = () => resolve([]);
      request.onsuccess = () => {
        const db = request.result;
        try {
          if (!db.objectStoreNames.contains("cache")) {
            db.close();
            return resolve([]);
          }
          const get = db.transaction("cache", "readonly").objectStore("cache").get("releases_catalog");
          get.onsuccess = () => {
            db.close();
            resolve(Array.isArray(get.result?.items) ? get.result.items : []);
          };
          get.onerror = () => {
            db.close();
            resolve([]);
          };
        } catch {
          db.close();
          resolve([]);
        }
      };
    } catch {
      resolve([]);
    }
  });
}

function formatAlbumDate(date) {
  const iso = date?.isoString?.split("T")[0] || "";
  if (!iso) return date?.year ? String(date.year) : "";
  if (date.precision === "YEAR") return iso.slice(0, 4);
  if (date.precision === "MONTH") return iso.slice(0, 7);
  return iso;
}

async function fetchAlbumMeta(uri) {
  try {
    const { data } = await Spicetify.GraphQL.Request(Spicetify.GraphQL.Definitions.getAlbum, {
      uri,
      locale: Spicetify.Locale?.getLocale?.() || "en",
      offset: 0,
      limit: 1,
    });
    const album = data?.albumUnion;
    if (!album) return null;
    return { releaseDate: formatAlbumDate(album.date), trackCount: album.tracksV2?.totalCount || 0 };
  } catch {
    return null;
  }
}

// Fill in metadata for saved albums that lack it; albumMetaListener is notified as results arrive
async function enrichSavedAlbums(albums) {
  const meta = loadAlbumMeta();
  const savedUris = new Set(albums.map((a) => a.uri));
  for (const uri of [...meta.keys()]) {
    if (!savedUris.has(uri)) meta.delete(uri);
  }
  if (albumMetaRunning) return;
  albumMetaRunning = true;

  try {
    let missing = albums.filter((a) => !meta.has(a.uri)).map((a) => a.uri);
    if (missing.length === 0) return;

    const catalog = await readReleaseListCatalog();
    for (const item of catalog) {
      if (item?.uri && item.dateStr && savedUris.has(item.uri) && !meta.has(item.uri)) {
        meta.set(item.uri, { releaseDate: item.dateStr, trackCount: item.trackCount || 0 });
      }
    }
    missing = missing.filter((uri) => !meta.has(uri));
    if (missing.length) {
      for (const album of await pullLibraryFromWeb()) {
        if (album?.releaseDate && savedUris.has(album.uri) && !meta.has(album.uri)) {
          meta.set(album.uri, { releaseDate: album.releaseDate, trackCount: album.trackCount || 0 });
        }
      }
      missing = missing.filter((uri) => !meta.has(uri));
    }
    saveAlbumMeta();
    albumMetaListener?.();

    if (missing.length === 0 || !Spicetify.GraphQL?.Definitions?.getAlbum) return;

    let next = 0;
    let lastFlush = Date.now();
    const worker = async () => {
      while (next < missing.length) {
        const uri = missing[next++];
        const result = await fetchAlbumMeta(uri);
        if (result) meta.set(uri, result);
        if (Date.now() - lastFlush >= ALBUM_META_FLUSH_MS) {
          lastFlush = Date.now();
          saveAlbumMeta();
          albumMetaListener?.();
        }
      }
    };
    await Promise.all(Array.from({ length: ALBUM_META_CONCURRENCY }, worker));
    saveAlbumMeta();
    albumMetaListener?.();
  } finally {
    albumMetaRunning = false;
  }
}

// ---------------------------------------------------------------------------
// 4b2. Library Health (saved albums Spotify pulled or replaced with a re-release)
// Spotify relinks a pulled album's tracks to the re-release, so the old album keeps
// playing under a stale id. Only albums missing from Release List's catalog or by
// artists you don't follow are checked, each at most once a week.
// ---------------------------------------------------------------------------
const STORAGE_HEALTH = "random-library:health";
const HEALTH_RECHECK_MS = 7 * 24 * 60 * 60 * 1000;
const HEALTH_ERROR_RECHECK_MS = 24 * 60 * 60 * 1000;
const HEALTH_JITTER_MS = 3 * 24 * 60 * 60 * 1000;
const HEALTH_PACE_MS = 250;
const HEALTH_SLOW_PACE_MS = 1000;
const HEALTH_SUCCESSOR_TRIES = 3;
const HEALTH_MAX_FAILURES = 3;
const HEALTH_COOLDOWN_MS = 30 * 60 * 1000;
const HEALTH_RATE_LIMITED = Symbol("rate-limited");
let healthCache = null; // Map uri -> { status, checkedAt, trackCount, successor }
let healthRunning = false;
let healthAbort = false;
let healthPausedUntil = 0;
let healthCooldownMs = HEALTH_COOLDOWN_MS;
let healthListener = null;
let healthProgress = { checked: 0, total: 0 };

function loadHealth() {
  if (healthCache) return healthCache;
  healthCache = new Map();
  try {
    for (const [uri, entry] of Object.entries(JSON.parse(Spicetify.LocalStorage.get(STORAGE_HEALTH) || "{}"))) healthCache.set(uri, entry);
  } catch {}
  return healthCache;
}

function saveHealth() {
  try {
    Spicetify.LocalStorage.set(STORAGE_HEALTH, JSON.stringify(Object.fromEntries(loadHealth())));
  } catch {}
}

// "outdated" when at least half the fetched tracks are relinked to other tracks; "error" when Spotify returned no album
function classifyAlbumHealth(album) {
  if (!album) return { status: "error", linkedTrackUris: [] };
  if (album.__typename !== "Album") return { status: "unplayable", linkedTrackUris: [] };
  if (album.isPreRelease) return { status: "skip", linkedTrackUris: [] };
  const tracks = (album.tracksV2?.items || []).map((item) => item?.track).filter(Boolean);
  const linkedTrackUris = [];
  for (const track of tracks) {
    const linked = track.relinkingInformation?.linkedTrack?.uri;
    if (linked && linked !== track.uri) linkedTrackUris.push(linked);
  }
  if (linkedTrackUris.length > 0 && linkedTrackUris.length * 2 >= tracks.length) return { status: "outdated", linkedTrackUris };
  const playable = album.playability?.playable !== false && (tracks.length === 0 || tracks.some((t) => t.playability?.playable !== false));
  return { status: playable ? "ok" : "unplayable", linkedTrackUris: [] };
}

// Share of the relinked tracks that sit on this album
function successorCoverage(albumOfTrack, linkedTrackUris) {
  if (!albumOfTrack || !linkedTrackUris.length) return 0;
  const uris = new Set((albumOfTrack.tracks?.items || []).map((item) => item?.track?.uri));
  return linkedTrackUris.filter((uri) => uris.has(uri)).length / linkedTrackUris.length;
}

// The re-release must hold every relinked track and never be shorter, so an edition is never cut.
// "longer" (over 2 tracks or 25% more) is only taken when the covers match, so a single relinked into
// an album or box set isn't taken for its re-release.
function successorVerdict(albumOfTrack, linkedTrackUris, trackCount, selfUri) {
  if (!albumOfTrack?.uri || albumOfTrack.uri === selfUri || !(trackCount > 0)) return "reject";
  const total = albumOfTrack.tracks?.totalCount || 0;
  if (total < trackCount || successorCoverage(albumOfTrack, linkedTrackUris) !== 1) return "reject";
  return total > trackCount + Math.max(2, Math.ceil(trackCount * 0.25)) ? "longer" : "accept";
}

// Covers are compared by a 64-bit difference hash of an 8x9 grayscale thumbnail; Spotify's image CDN allows reading pixels
const COVER_MATCH_MAX_BITS = 12;

function coverThumbnailUrl(url) {
  return String(url || "").replace(/^(https:\/\/i\.scdn\.co\/image\/ab67616d0000)(1e02|b273)/, "$14851");
}

function coverHash(gray) {
  if (!gray || gray.length < 72) return null;
  let hex = "";
  for (let nibble = 0; nibble < 16; nibble++) {
    let value = 0;
    for (let bit = 0; bit < 4; bit++) {
      const i = nibble * 4 + bit;
      const y = Math.floor(i / 8);
      const x = i % 8;
      value = (value << 1) | (gray[y * 9 + x] > gray[y * 9 + x + 1] ? 1 : 0);
    }
    hex += value.toString(16);
  }
  return hex;
}

function coverDistance(a, b) {
  if (!a || !b) return null;
  let bits = 0;
  for (let i = 0; i < a.length; i++) {
    let v = parseInt(a[i], 16) ^ parseInt(b[i], 16);
    for (; v; v >>= 1) bits += v & 1;
  }
  return bits;
}

function loadCoverHash(url) {
  const src = coverThumbnailUrl(url);
  if (!src) return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = 9;
        canvas.height = 8;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, 9, 8);
        const data = ctx.getImageData(0, 0, 9, 8).data;
        const gray = [];
        for (let i = 0; i < data.length; i += 4) gray.push(data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114);
        resolve(coverHash(gray));
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

// true / false, or null when either cover couldn't be read
async function coversMatch(urlA, urlB) {
  const [a, b] = await Promise.all([loadCoverHash(urlA), loadCoverHash(urlB)]);
  const distance = coverDistance(a, b);
  return distance === null ? null : distance <= COVER_MATCH_MAX_BITS;
}

function coverUrl(coverArt) {
  return coverArt?.sources?.find((s) => s.width === 300)?.url || coverArt?.sources?.[0]?.url || "";
}

// About a week, spread over three days per album so rechecks don't all fall due at once; failed checks retry daily
function healthRecheckMs(uri, status) {
  let hash = 0;
  for (let i = 0; i < uri.length; i++) hash = (hash * 31 + uri.charCodeAt(i)) >>> 0;
  return (status === "error" ? HEALTH_ERROR_RECHECK_MS : HEALTH_RECHECK_MS) + (hash % 1000) / 1000 * (status === "error" ? HEALTH_ERROR_RECHECK_MS : HEALTH_JITTER_MS);
}

// With Release List's catalog: albums missing from it, or by artists you don't follow (when the followed list is known).
// Without it: albums never checked.
function selectHealthCandidates(savedAlbums, catalogUris, followedUris, cache, now) {
  return savedAlbums
    .filter((album) => {
      const entry = cache.get(album.uri);
      if (catalogUris.size === 0) return !entry;
      if (entry && now - entry.checkedAt < healthRecheckMs(album.uri, entry.status)) return false;
      if (!catalogUris.has(album.uri)) return true;
      return followedUris.size > 0 && !(album.artistUris || []).some((uri) => followedUris.has(uri));
    })
    .map((album) => album.uri);
}

async function healthRequest(definition, variables) {
  try {
    const { data, errors } = await Spicetify.GraphQL.Request(definition, variables);
    const text = (errors || []).map((e) => `${e?.message} ${e?.extensions?.code}`).join(" ");
    if (/429|rate limit|too many requests/i.test(text)) return HEALTH_RATE_LIMITED;
    if (errors?.length && !data?.albumUnion && !data?.trackUnion) return null;
    return data || null;
  } catch (e) {
    const text = [e?.name, e?.status ?? e?.code ?? e?.response?.status, e?.message].filter(Boolean).join(" ");
    return /429|rate limit|too many requests/i.test(text) ? HEALTH_RATE_LIMITED : null;
  }
}

// Returns an entry, null when the check failed, or HEALTH_RATE_LIMITED
async function checkAlbumHealth(uri) {
  const { getAlbum, getTrack } = Spicetify.GraphQL.Definitions;
  const data = await healthRequest(getAlbum, { uri, locale: Spicetify.Locale?.getLocale?.() || "en", offset: 0, limit: 50 });
  if (data === HEALTH_RATE_LIMITED || !data) return data;
  const album = data.albumUnion;
  const { status, linkedTrackUris } = classifyAlbumHealth(album);
  const entry = { status, trackCount: album?.tracksV2?.totalCount || 0 };
  if (status !== "outdated") return entry;
  const oldCover = coverUrl(album.coverArt);

  const tried = new Set();
  let tries = 0;
  for (const trackUri of linkedTrackUris) {
    if (tried.has(trackUri) || !getTrack || tries++ >= HEALTH_SUCCESSOR_TRIES) continue;
    await new Promise((r) => setTimeout(r, HEALTH_PACE_MS));
    if (healthAbort) return null;
    const trackData = await healthRequest(getTrack, { uri: trackUri });
    if (trackData === HEALTH_RATE_LIMITED) return trackData;
    const next = trackData?.trackUnion?.albumOfTrack;
    for (const item of next?.tracks?.items || []) tried.add(item?.track?.uri);
    const verdict = successorVerdict(next, linkedTrackUris, entry.trackCount, uri);
    if (verdict === "reject") continue;
    const imageUrl = coverUrl(next.coverArt);
    const sameCover = await coversMatch(oldCover, imageUrl);
    if (verdict === "longer" && sameCover !== true) continue;
    entry.successor = {
      uri: next.uri,
      name: next.name || "",
      imageUrl,
      releaseDate: formatAlbumDate(next.date),
      trackCount: next.tracks?.totalCount || 0,
      sameCover,
    };
    return entry;
  }
  // Relinked without a clear re-release: it still plays, and there's nothing to replace it with
  return { ...entry, status: "ok" };
}

// Stops when the app closes (healthAbort), and pauses for half an hour, doubling, after a rate limit or repeated failures
async function runHealthCheck(albums, followedArtists) {
  if (healthRunning || !albums.length || !Spicetify.GraphQL?.Definitions?.getAlbum || Date.now() < healthPausedUntil) return;
  healthRunning = true;
  healthAbort = false;
  try {
    while (albumMetaRunning && !healthAbort) await new Promise((r) => setTimeout(r, 2000));
    const cache = loadHealth();
    const savedUris = new Set(albums.map((a) => a.uri));
    for (const uri of [...cache.keys()]) if (!savedUris.has(uri)) cache.delete(uri);

    const catalogUris = new Set((await readReleaseListCatalog()).map((item) => item?.uri).filter(Boolean));
    const followedUris = new Set((followedArtists || []).map((a) => a.uri));
    const candidates = selectHealthCandidates(albums, catalogUris, followedUris, cache, Date.now());
    const pace = catalogUris.size ? HEALTH_PACE_MS : HEALTH_SLOW_PACE_MS;
    healthProgress = { checked: 0, total: candidates.length };
    healthListener?.();

    let lastFlush = Date.now();
    let failures = 0;
    for (const uri of candidates) {
      if (healthAbort) break;
      const entry = await checkAlbumHealth(uri);
      if (healthAbort) break;
      failures = entry && entry !== HEALTH_RATE_LIMITED && entry.status !== "error" ? 0 : failures + 1;
      if (entry === HEALTH_RATE_LIMITED || failures >= HEALTH_MAX_FAILURES) {
        healthPausedUntil = Date.now() + healthCooldownMs;
        healthCooldownMs *= 2;
        console.warn(`[Random Library] Library health check paused for ${Math.round((healthPausedUntil - Date.now()) / 60000)} minutes: ${entry === HEALTH_RATE_LIMITED ? "Spotify is rate limiting" : "requests keep failing"}.`);
        break;
      }
      if (failures === 0) healthCooldownMs = HEALTH_COOLDOWN_MS;
      cache.set(uri, { ...(entry || { status: "error" }), checkedAt: Date.now() });
      healthProgress.checked++;
      if (Date.now() - lastFlush >= 1000) {
        lastFlush = Date.now();
        saveHealth();
        healthListener?.();
      }
      await new Promise((r) => setTimeout(r, pace));
    }
    // Entries found before covers were compared; image downloads only
    const imageByUri = new Map(albums.map((a) => [a.uri, a.imageUrl]));
    for (const [uri, entry] of cache) {
      if (healthAbort) break;
      if (!entry.successor || entry.successor.sameCover !== undefined || !imageByUri.get(uri)) continue;
      entry.successor.sameCover = await coversMatch(imageByUri.get(uri), entry.successor.imageUrl);
    }
  } catch (err) {
    console.warn("[Random Library] Library health check failed:", err);
  } finally {
    healthRunning = false;
    healthProgress = { checked: 0, total: 0 };
    saveHealth();
    healthListener?.();
  }
}

// ---------------------------------------------------------------------------
// 4c. Discover Pool (followed-artist releases that are not in the library)
// Reuses the catalog Release List already synced, so it costs no Spotify requests.
// ---------------------------------------------------------------------------
const STORAGE_DISCOVER_TYPES = "random-library:discover-types";
const DEFAULT_DISCOVER_TYPES = ["album", "ep"];
const STORAGE_DISCOVER_SAVED = "random-library:discover-include-saved";
const STORAGE_DATE_RANGE = "random-library:date-range";
const STORAGE_DISCOVER_SHOW_HIDDEN = "random-library:discover-show-hidden";
const STORAGE_DATE_CUSTOM = "random-library:date-custom";
let discoverCache = null;
let discoverShuffledCache = null;

async function fetchDiscoverReleases() {
  const catalog = await readReleaseListCatalog();
  const groups = new Map();
  const artistKeys = new Map();

  for (const item of catalog) {
    if (!item?.uri || !item.title) continue;
    const artist = item.artist?.name || "";
    let artistKey = artistKeys.get(artist);
    if (artistKey === undefined) {
      artistKey = normalizeAlbumTitle(artist);
      artistKeys.set(artist, artistKey);
    }
    // Same shape as the saved-album name keys; editions of one title share a key
    const savedKey = `${artistKey}:${normalizeAlbumTitle(item.title) || item.title.toLowerCase().trim()}`;

    const trackCount = item.trackCount || 0;
    const releaseDate = item.dateStr || "";
    const release = {
      uri: item.uri,
      name: item.title,
      artist,
      artistUri: item.artist?.uri || "",
      imageUrl: item.imageURL || "",
      type: splitEpType(item.type === "album" || item.type === "ep" ? item.type : "single", trackCount),
      year: releaseDate.slice(0, 4),
      releaseDate,
      trackCount,
      savedKey,
    };

    const group = groups.get(savedKey);
    if (group) group.push(release);
    else groups.set(savedKey, [release]);
  }

  const releases = [];
  for (const editions of groups.values()) {
    if (editions.length === 1) {
      releases.push(editions[0]);
      continue;
    }
    // Same preference as the artist view: deluxe, then remaster, then newest
    const ranked = editions
      .map((release) => ({ release, info: getEditionInfo(release.name) }))
      .sort((a, b) => {
        if (a.info.isDeluxe !== b.info.isDeluxe) return a.info.isDeluxe ? -1 : 1;
        if (a.info.isRemaster !== b.info.isRemaster) return a.info.isRemaster ? -1 : 1;
        return b.release.releaseDate.localeCompare(a.release.releaseDate);
      });
    releases.push({
      ...ranked[0].release,
      type: editions.some((e) => e.type === "album") ? "album" : ranked[0].release.type,
      editions: ranked.map(({ release }) => ({ uri: release.uri, name: release.name, releaseDate: release.releaseDate, trackCount: release.trackCount, isSaved: false })),
    });
  }

  return releases;
}

// Shuffle that gives every artist equal weight: each artist's Nth album, EP and single
// land in round N, so a large discography does not crowd the top of the grid
function shuffleByArtist(releases) {
  const nextRound = new Map();
  const keyed = fisherYatesShuffle(releases).map((release) => {
    const key = `${release.artistUri || release.artist}|${release.type}`;
    const round = nextRound.get(key) || 0;
    nextRound.set(key, round + 1);
    return { release, round };
  });
  // Stable sort keeps the shuffled order inside each round
  keyed.sort((a, b) => a.round - b.round);
  return keyed.map((k) => k.release);
}

const COLLATOR = new Intl.Collator(undefined, { sensitivity: "base", numeric: true });

// Sorts in place; "shuffle" keeps the incoming order
function sortAlbumList(list, sortBy) {
  if (sortBy === "date-desc" || sortBy === "date-asc") {
    // Undated albums go last in both directions
    const dir = sortBy === "date-desc" ? -1 : 1;
    list.sort((a, b) => {
      if (!a.releaseDate) return b.releaseDate ? 1 : 0;
      if (!b.releaseDate) return -1;
      return a.releaseDate === b.releaseDate ? 0 : a.releaseDate < b.releaseDate ? -dir : dir;
    });
  } else if (sortBy === "name-asc") list.sort((a, b) => COLLATOR.compare(a.name, b.name));
  else if (sortBy === "name-desc") list.sort((a, b) => COLLATOR.compare(b.name, a.name));
  else if (sortBy === "artist-asc") list.sort((a, b) => COLLATOR.compare(a.artist, b.artist));
  else if (sortBy === "artist-desc") list.sort((a, b) => COLLATOR.compare(b.artist, a.artist));
  return list;
}

// ---------------------------------------------------------------------------
// 5. On-Demand Artist Discography Fetcher (Web API + Search + Cosmos + GraphQL)
// ---------------------------------------------------------------------------
const artistDiscographyCache = new Map();

// Helper to obtain Spotify access token across various desktop CEF / Spicetify versions
async function getSpotifyAccessToken() {
  try {
    const authState = Spicetify.Platform?.AuthorizationAPI?.getState?.();
    if (authState?.token?.accessToken) return authState.token.accessToken;
    if (authState?.accessToken) return authState.accessToken;
    if (Spicetify.Platform?.AuthorizationAPI?._tokenProvider?._lastToken) {
      return Spicetify.Platform.AuthorizationAPI._tokenProvider._lastToken;
    }
    if (Spicetify.Platform?.Session?.accessToken) {
      return Spicetify.Platform.Session.accessToken;
    }
    if (typeof Spicetify.Platform?.AuthorizationAPI?.getAccessToken === "function") {
      const res = await Spicetify.Platform.AuthorizationAPI.getAccessToken();
      if (res) return typeof res === "string" ? res : res.accessToken || res.token || "";
    }
    if (typeof Spicetify.Platform?.Session?.getAccessToken === "function") {
      const res = await Spicetify.Platform.Session.getAccessToken();
      if (res) return typeof res === "string" ? res : res.accessToken || res.token || "";
    }
    if (typeof Spicetify.Platform?.UserAPI?.getAccessToken === "function") {
      const res = await Spicetify.Platform.UserAPI.getAccessToken();
      if (res) return typeof res === "string" ? res : res.accessToken || res.token || "";
    }
  } catch (err) {
    console.warn("[Random Library] Access token fetch error:", err);
  }
  return "";
}

// Resilient Web API requester: tries Bearer fetch, with automatic fallback to CosmosAsync
async function fetchWebApiJson(url, token) {
  let lastErr = null;
  if (token) {
    try {
      const res = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      if (res.ok) {
        return await res.json();
      }
      if (res.status === 429) {
        const retryAfter = parseInt(res.headers.get("Retry-After") || "2", 10);
        await new Promise((r) => setTimeout(r, retryAfter * 1000));
        const retryRes = await fetch(url, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
        if (retryRes.ok) return await retryRes.json();
        throw new Error(`HTTP 429: Rate limited by Spotify Web API (Retry-After: ${retryAfter}s)`);
      }
      lastErr = new Error(`HTTP ${res.status}: ${res.statusText || "Web API request failed"}`);
    } catch (e) {
      lastErr = e;
    }
  }
  if (Spicetify.CosmosAsync?.get) {
    try {
      return await Spicetify.CosmosAsync.get(url);
    } catch (e) {
      if (!lastErr) lastErr = e;
    }
  }
  if (lastErr) throw lastErr;
  return null;
}



async function fetchArtistReleases(artistUri, artistName = "") {
  if (!artistUri) return [];
  if (artistDiscographyCache.has(artistUri)) {
    return artistDiscographyCache.get(artistUri);
  }

  const releases = [];
  const artistId = artistUri.split(":").pop();
  const seenUris = new Set();

  const addRelease = (rel) => {
    if (rel?.uri && !seenUris.has(rel.uri)) {
      seenUris.add(rel.uri);
      releases.push(rel);
    }
  };

  // Layer 1: Native Desktop GraphQL - queryArtistDiscographyAll (Spotify Native, instant & reliable)
  if (Spicetify.GraphQL?.Request) {
    try {
      const discographyDef =
        Spicetify.GraphQL.Definitions?.queryArtistDiscographyAll || {
          name: "queryArtistDiscographyAll",
          operation: "query",
          sha256Hash: "9380995a9d4663cbcb5113fef3c6aabf70ae6d407ba61793fd01e2a1dd6929b0",
          value: null,
        };

      let offset = 0;
      const limit = 100;
      let total = Infinity;

      while (offset < total && offset < 500) {
        const { data, errors } = await Spicetify.GraphQL.Request(discographyDef, {
          uri: artistUri,
          offset,
          limit,
        });

        if (errors && (!data || !data.artistUnion)) {
          console.warn("[Random Library] GraphQL discography query errors:", errors);
          break;
        }

        const discogAll = data?.artistUnion?.discography?.all;
        const groups = discogAll?.items || [];
        if (groups.length === 0) break;

        total = discogAll?.totalCount ?? groups.length;

        for (const group of groups) {
          const releaseList = group.releases?.items || (group.uri ? [group] : []);
          for (const item of releaseList) {
            if (!item?.uri) continue;
            const rawType = item.type || item.albumType || group.type || group.albumType || "album";
            const t = String(rawType).toUpperCase();
            if (t.includes("COMPILATION") || t.includes("APPEARS_ON")) continue;
            const trackCount = item.tracks?.totalCount || 0;
            const normType =
              t === "EP" ? "ep" : t.includes("SINGLE") || t.includes("EP") ? splitEpType("single", trackCount) : "album";

            const artistsList = item.artists?.items
              ? item.artists.items.map((a) => a.profile?.name || a.name).filter(Boolean).join(", ")
              : (Array.isArray(item.artists) ? item.artists.map((a) => a.name).filter(Boolean).join(", ") : "");

            const coverUrl =
              item.coverArt?.sources?.reduce((max, src) => (src.width > max.width ? src : max), { width: 0, url: "" })?.url ||
              item.images?.[0]?.url ||
              item.imgUrl ||
              "";

            const dateStr =
              item.date?.isoString?.split("T")?.[0] ||
              (item.date?.year ? String(item.date.year) : "") ||
              extractReleaseDateStr(item) ||
              "";

            addRelease({
              uri: item.uri,
              name: item.name,
              artist: artistsList || artistName,
              imageUrl: coverUrl,
              type: normType,
              releaseDate: dateStr,
              trackCount,
            });
          }
        }

        if (groups.length < limit || offset + groups.length >= total) break;
        offset += limit;
      }
    } catch (gqlErr) {
      console.warn("[Random Library] GraphQL discography fetch failed, trying fallbacks:", gqlErr);
    }
  }

  // Layer 2: Spicetify GraphQL Overview Fallback
  if (releases.length === 0 && Spicetify.GraphQL?.Request) {
    try {
      const overviewDef =
        Spicetify.GraphQL.Definitions?.queryArtistOverview || {
          name: "queryArtistOverview",
          operation: "query",
          sha256Hash: "ae0e2958a4ab645b35ca19ac04d0495ae12d9c5d7b7286217674801a9aab281a",
          value: null,
        };

      const { data } = await Spicetify.GraphQL.Request(overviewDef, {
        uri: artistUri,
        locale: Spicetify.Locale?.getLocale?.() || "en",
      });

      const discog = data?.artistUnion?.discography;
      if (discog) {
        const groups = [
          ...(discog.albums?.items || []),
          ...(discog.singles?.items || []),
          ...(discog.all?.items || []),
          ...(discog.popularReleasesAlbums?.items || []),
        ];

        for (const group of groups) {
          const releaseList = group.releases?.items || (group.uri ? [group] : []);
          for (const item of releaseList) {
            if (!item?.uri) continue;
            const rawType = item.type || item.albumType || group.type || group.albumType || "album";
            const t = String(rawType).toUpperCase();
            if (t.includes("COMPILATION") || t.includes("APPEARS_ON")) continue;
            const trackCount = item.tracks?.totalCount || 0;
            const normType =
              t === "EP" ? "ep" : t.includes("SINGLE") || t.includes("EP") ? splitEpType("single", trackCount) : "album";

            const artistsList = item.artists?.items
              ? item.artists.items.map((a) => a.profile?.name || a.name).filter(Boolean).join(", ")
              : (Array.isArray(item.artists) ? item.artists.map((a) => a.name).filter(Boolean).join(", ") : "");

            const coverUrl =
              item.coverArt?.sources?.reduce((max, src) => (src.width > max.width ? src : max), { width: 0, url: "" })?.url ||
              item.images?.[0]?.url ||
              item.imgUrl ||
              "";

            const dateStr =
              item.date?.isoString?.split("T")?.[0] ||
              (item.date?.year ? String(item.date.year) : "") ||
              extractReleaseDateStr(item) ||
              "";

            addRelease({
              uri: item.uri,
              name: item.name,
              artist: artistsList || artistName,
              imageUrl: coverUrl,
              type: normType,
              releaseDate: dateStr,
              trackCount,
            });
          }
        }
      }
    } catch (err) {
      console.warn("[Random Library] GraphQL overview fallback error:", err);
    }
  }

  // Layer 3: Cosmos hm:// protocol Fallback (Spotify Desktop Native)
  if (releases.length === 0 && Spicetify.CosmosAsync?.get) {
    try {
      const res = await Spicetify.CosmosAsync.get(`hm://artist/v1/${artistId}/desktop?format=json`);
      if (res?.releases) {
        const addCosmosReleases = (list, groupType) => {
          if (!list) return;
          for (const item of list) {
            const imageHash = item.cover?.uri ? item.cover.uri.split(":").pop() : null;
            addRelease({
              uri: item.uri,
              name: item.name,
              artist: item.artists?.map((a) => a.name).join(", ") || artistName || res.name || "",
              imageUrl: imageHash ? `https://i.scdn.co/image/${imageHash}` : "",
              type: classifyRelease({ ...item, album_group: groupType }, groupType),
              releaseDate: extractReleaseDateStr(item),
            });
          }
        };

        addCosmosReleases(res.releases.albums?.releases, "album");
        addCosmosReleases(res.releases.singles?.releases, "single");
      }
    } catch (err) {
      console.warn("[Random Library] Cosmos discography fallback error:", err);
    }
  }

  // Layer 4: Spotify Web API Fallback (last resort)
  if (releases.length === 0) {
    try {
      const token = await getSpotifyAccessToken();
      if (token) {
        for (const group of ["album", "single"]) {
          try {
            const nextUrl = `https://api.spotify.com/v1/artists/${artistId}/albums?include_groups=${group}&limit=50`;
            const data = await fetchWebApiJson(nextUrl, token);
            if (data?.items) {
              for (const item of data.items) {
                addRelease({
                  uri: item.uri,
                  name: item.name,
                  artist: item.artists?.map((a) => a.name).join(", ") || artistName,
                  imageUrl: item.images?.[0]?.url || item.images?.[1]?.url || "",
                  type: splitEpType(classifyRelease(item, group), item.total_tracks || 0),
                  releaseDate: item.release_date || item.releaseDate || "",
                  trackCount: item.total_tracks || 0,
                });
              }
            }
          } catch {}
        }
      }
    } catch (err) {
      console.warn("[Random Library] Web API catalog fetch fallback error:", err);
    }
  }

  artistDiscographyCache.set(artistUri, releases);
  return releases;
}

function onLibraryAlbumsChanged(callback) {
  const events = Spicetify.Platform?.LibraryAPI?.getEvents?.();
  if (typeof events?.addListener !== "function") return () => {};
  let timer = null;
  const handler = (event) => {
    if (event?.data?.list && event.data.list !== "albums") return;
    clearTimeout(timer);
    timer = setTimeout(callback, 500);
  };
  events.addListener("update", handler);
  return () => {
    clearTimeout(timer);
    events.removeListener("update", handler);
  };
}

// Module-level caches
let savedAlbumCache = null;
let savedShuffledCache = null;
let followedArtistCache = null;
let followedArtistShuffledCache = null;

const STORAGE_ACTIVE_MODE = "random-library:active-mode";
const STORAGE_SELECTED_ARTIST = "random-library:selected-artist";
const STORAGE_RELEASE_FILTER = "random-library:release-filter";
const STORAGE_HISTORY_STACK = "random-library:history-stack";
const STORAGE_HISTORY_INDEX = "random-library:history-index";

// ---------------------------------------------------------------------------
// 6. Styles & Design Tokens (Spotify Native Aesthetic)
// ---------------------------------------------------------------------------
// ---------------------------------------------------------------------------
// 7. Components
// ---------------------------------------------------------------------------

function openUri(uri) {
  const [, kind, id] = String(uri || "").split(":");
  if (id) Spicetify.Platform.History.push(`/${kind}/${id}`);
}

function EditionsMenu({ album, anchor, onClose }) {
  const menuRef = useRef(null);
  const [place, setPlace] = useState({ top: 0, left: 0, visibility: "hidden" });

  useEffect(() => {
    const menu = menuRef.current;
    const at = anchor.getBoundingClientRect();
    const { offsetWidth: width, offsetHeight: height } = menu;
    const below = at.bottom + 6 + height <= window.innerHeight - 8 || at.top < height + 6;
    setPlace({
      top: Math.max(8, Math.min(below ? at.bottom + 6 : at.top - height - 6, window.innerHeight - height - 8)),
      left: Math.max(8, Math.min(at.left, window.innerWidth - width - 8)),
    });
    menu.querySelector("button")?.focus({ preventScroll: true });

    const closeOutside = (e) => {
      if (!menu.contains(e.target) && !anchor.contains(e.target)) onClose();
    };
    const closeOnScroll = (e) => {
      if (!menu.contains(e.target)) onClose();
    };
    const closeOnEscape = (e) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      onClose();
      anchor.focus({ preventScroll: true });
    };
    document.addEventListener("pointerdown", closeOutside, true);
    document.addEventListener("keydown", closeOnEscape, true);
    window.addEventListener("scroll", closeOnScroll, true);
    window.addEventListener("resize", onClose);
    return () => {
      document.removeEventListener("pointerdown", closeOutside, true);
      document.removeEventListener("keydown", closeOnEscape, true);
      window.removeEventListener("scroll", closeOnScroll, true);
      window.removeEventListener("resize", onClose);
    };
  }, []);

  return renderInBody(
    h(
      "div",
      {
        ref: menuRef,
        className: "rl-menu",
        style: place,
        role: "dialog",
        "aria-label": `Editions of ${album.name}`,
        // A portal's events still reach the card
        onClick: (e) => e.stopPropagation(),
        onKeyDown: (e) => e.stopPropagation(),
      },
      album.editions.map((ed) =>
        h(
          "div",
          { key: ed.uri, className: `rl-menu-item${ed.uri === album.uri ? " current" : ""}` },
          h(
            "button",
            {
              type: "button",
              onClick: () => {
                onClose();
                openUri(ed.uri);
              },
            },
            ed.name,
            h("span", { className: "rl-sub" }, [ed.trackCount > 0 && `${ed.trackCount} ${ed.trackCount === 1 ? "track" : "tracks"}`, String(ed.releaseDate || "").slice(0, 4)].filter(Boolean).join(" · "))
          ),
          ed.isSaved && h(Icon, { name: "check", size: 13 }),
          h(IconButton, { icon: "play", size: 16, label: `Play ${ed.name}`, onClick: () => Spicetify.Player.playUri(ed.uri) })
        )
      )
    )
  );
}

// showSaved: off in Albums, where every card is saved. Only the exact saved album can be removed, not another edition of it.
const AlbumCard = React.memo(function AlbumCard({ album, isSaved = false, canRemove = false, showSaved = true, groupColors = null, onHideArtist = null }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const chipRef = useRef(null);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  const openArtist = () => {
    let artistUri = album.artistUri;
    if (!artistUri && followedArtistCache?.length) {
      artistUri = followedArtistCache.find((a) => a.name && a.name.toLowerCase() === (album.artist || "").toLowerCase())?.uri;
    }
    if (artistUri) openUri(artistUri);
    else if (album.artist) Spicetify.Platform.History.push("/search/" + encodeURIComponent(album.artist));
  };

  const hasEditions = Boolean(album.editions && album.editions.length > 1);
  const colors = groupColors || getGroupColors();
  const type = TYPE_NAMES[album.type] ? album.type : "album";

  return h(
    "div",
    { className: "rl-card", "data-uri": album.uri, ...linkProps(() => openUri(album.uri)) },
    h(
      "div",
      { className: "rl-card-artwork-wrapper" },
      h(Artwork, { src: album.imageUrl, alt: album.name }),
      showSaved && h(SaveBadge, { saved: isSaved, name: album.name, onToggle: !isSaved || canRemove ? (saved) => toggleSaveAlbum(album.uri, saved) : null }),
      onHideArtist &&
        album.artistUri &&
        h(
          "button",
          {
            type: "button",
            className: "rl-hide-btn",
            title: `Hide ${album.artist} from Discover and Release List`,
            "aria-label": `Hide ${album.artist}`,
            onClick: (e) => {
              e.stopPropagation();
              onHideArtist(album);
            },
          },
          h(Icon, { name: "hide", size: 16 })
        ),
      h(PlayButton, { uri: album.uri, name: album.name })
    ),
    h(
      "div",
      { className: "rl-card-text" },
      h("div", { className: "rl-card-title", title: album.name }, album.name),
      h(
        "div",
        { className: "rl-card-byline" },
        h("div", { className: "rl-card-artist", title: `Go to ${album.artist || "the artist"}`, ...linkProps(openArtist) }, album.artist),
        hasEditions &&
          h(
            "button",
            {
              ref: chipRef,
              type: "button",
              className: "rl-edition-badge",
              "aria-expanded": menuOpen,
              title: album.hasUpgradeAvailable ? "There's a fuller edition than the one you saved" : "Show the editions",
              onClick: (e) => {
                e.stopPropagation();
                setMenuOpen(!menuOpen);
              },
            },
            `${album.editions.length} editions`
          )
      ),
      h(CardMeta, {
        type,
        color: colors[type] || DEFAULT_GROUP_COLORS[type],
        parts: [formatCardDate(album.releaseDate || album.year), album.trackCount > 1 && `${album.trackCount} tracks`],
      })
    ),
    menuOpen && chipRef.current && h(EditionsMenu, { album, anchor: chipRef.current, onClose: closeMenu })
  );
});

const HEALTH_STYLE = `
  .rl-hide-btn { position: absolute; bottom: 10px; left: 10px; z-index: 5; display: flex; align-items: center; justify-content: center; width: 28px; height: 28px; padding: 0; border: none; border-radius: 50%;
    background: rgba(0, 0, 0, 0.7); color: #ffffff; opacity: 0; transition: opacity 0.2s; cursor: pointer; }
  .rl-card:hover .rl-hide-btn, .rl-card:focus-within .rl-hide-btn { opacity: 1; }
  .rl-hide-btn:hover { background: rgba(0, 0, 0, 0.9); }
  .rl-single .rl-hide-btn { display: none; }
  .rl-card.rl-outdated .rl-card-artwork { filter: grayscale(1); opacity: 0.55; }
  .rl-successor-art { position: absolute; right: 8px; top: 8px; z-index: 3; width: 38%; aspect-ratio: 1; border-radius: 4px; object-fit: cover; box-shadow: 0 4px 14px rgba(0, 0, 0, 0.7); cursor: pointer; transition: transform 0.15s; }
  .rl-successor-art:hover { transform: scale(1.05); }
  .rl-fix-actions { position: absolute; left: 8px; bottom: 8px; right: 8px; align-items: flex-end; z-index: 5; display: flex; flex-wrap: wrap; gap: 6px; opacity: 0; transition: opacity 0.2s; }
  .rl-card:hover .rl-fix-actions, .rl-card:focus-within .rl-fix-actions { opacity: 1; }
  .rl-fix-actions .rl-btn { box-shadow: 0 8px 18px rgba(0, 0, 0, 0.5); }
  .rl-fix-actions .rl-btn:not(.primary) { background: rgba(0, 0, 0, 0.75); color: #ffffff; }
  .rl-fix-actions .rl-btn.confirm { background: #f87171; color: #121212; border-color: transparent; }
`;

if (typeof document !== "undefined") {
  const healthStyleEl = document.getElementById("rl-health-styles") || document.createElement("style");
  healthStyleEl.id = "rl-health-styles";
  healthStyleEl.textContent = HEALTH_STYLE;
  document.head.appendChild(healthStyleEl);
}

const HEALTH_COLORS = { outdated: "#f59e0b", unplayable: "#f87171" };
const HEALTH_KINDS = ["outdated", "unplayable"];
const STORAGE_OUTDATED_TYPES = "random-library:outdated-types";
const STORAGE_OUTDATED_KINDS = "random-library:outdated-kinds";
const STORAGE_OUTDATED_COUNT_CHANGED = "random-library:outdated-count-changed";

function trackCountChanged(entry) {
  return Boolean(entry?.successor?.trackCount && entry.trackCount && entry.successor.trackCount !== entry.trackCount);
}

function getStoredList(key, allowed) {
  try {
    const parsed = JSON.parse(Spicetify.LocalStorage.get(key) || "null");
    const valid = Array.isArray(parsed) ? parsed.filter((v) => allowed.includes(v)) : [];
    if (valid.length > 0) return valid;
  } catch {}
  return allowed;
}

// Saves the current release (unless it's already saved), then removes the outdated album
async function replaceOutdatedAlbum(oldUri, successorUri) {
  try {
    const { LibraryAPI } = Spicetify.Platform;
    if (successorUri) await LibraryAPI.add({ uris: [successorUri] });
    await LibraryAPI.remove({ uris: [oldUri] });
    Spicetify.showNotification?.(successorUri ? "Replaced with the current release" : "Removed from Your Library");
  } catch (err) {
    console.warn("[Random Library] Replacing an outdated album failed:", err);
    Spicetify.showNotification?.("Couldn't change Your Library.", true);
  }
}

const HealthCard = React.memo(function HealthCard({ album, entry, successorSaved }) {
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  useEffect(() => {
    if (!confirming) return;
    const timer = setTimeout(() => setConfirming(false), 3000);
    return () => clearTimeout(timer);
  }, [confirming]);

  const successor = entry.successor;
  const canReplace = Boolean(successor && !successorSaved);
  const status = entry.status === "outdated" ? "Outdated" : "Unplayable";
  const counts = successor && successor.trackCount && entry.trackCount !== successor.trackCount ? `${entry.trackCount} → ${successor.trackCount} tracks` : entry.trackCount ? `${entry.trackCount} tracks` : "";
  const metaText = [status, TYPE_NAMES[album.type] || TYPE_NAMES.album, counts, successor?.sameCover === false && "new cover", successor && successorSaved && "new release saved"].filter(Boolean).join(" · ");
  const successorDetail = successor && `${successor.name}${successor.releaseDate ? ` (${formatCardDate(successor.releaseDate)})` : ""}${successorSaved ? ", already in Your Library" : ""}`;

  const run = async (successorUri) => {
    setConfirming(false);
    setBusy(true);
    try {
      await replaceOutdatedAlbum(album.uri, successorUri);
    } finally {
      setBusy(false);
    }
  };
  const removeLabel = `Remove ${album.name} from Your Library without saving anything else`;

  return h(
    "div",
    { className: "rl-card rl-outdated", "data-uri": album.uri, title: successor ? `Current release: ${successorDetail}` : "Spotify no longer plays this album and lists no re-release.", ...linkProps(() => openUri(album.uri)) },
    h(
      "div",
      { className: "rl-card-artwork-wrapper" },
      h(Artwork, { src: album.imageUrl, alt: album.name }),
      successor?.imageUrl &&
        h("img", { className: "rl-successor-art", src: successor.imageUrl, alt: successor.name, title: `Open the current release: ${successorDetail}`, loading: "lazy", decoding: "async", ...linkProps(() => openUri(successor.uri)) }),
      h(
        "div",
        { className: "rl-fix-actions" },
        canReplace &&
          h(
            "button",
            {
              type: "button",
              className: "rl-btn small primary",
              title: `Save ${successor.name} and remove this outdated copy`,
              disabled: busy,
              onClick: (e) => {
                e.stopPropagation();
                run(successor.uri);
              },
            },
            "Replace"
          ),
        h(
          "button",
          {
            type: "button",
            className: `rl-btn small${confirming ? " confirm" : ""}`,
            title: removeLabel,
            "aria-label": removeLabel,
            disabled: busy,
            onClick: (e) => {
              e.stopPropagation();
              if (!confirming) return setConfirming(true);
              run(null);
            },
          },
          confirming ? "Remove?" : "Remove"
        )
      )
    ),
    h(
      "div",
      { className: "rl-card-text" },
      h("div", { className: "rl-card-title", title: album.name }, album.name),
      h(
        "div",
        { className: "rl-card-byline" },
        h("div", { className: "rl-card-artist", title: `Go to ${album.artist || "the artist"}`, ...linkProps(() => album.artistUri && openUri(album.artistUri)) }, album.artist)
      ),
      h("div", { className: "rl-card-meta", title: metaText }, h("span", { className: "rl-dot", style: { background: HEALTH_COLORS[entry.status] } }), h("span", null, metaText))
    )
  );
});

const ArtistCard = React.memo(function ArtistCard({ artist, onClick }) {
  return h(
    "div",
    { className: "rl-card", ...linkProps(() => onClick(artist)) },
    h(
      "div",
      { className: "rl-card-avatar-wrapper" },
      h(Artwork, { src: artist.imageUrl, alt: artist.name }),
      h(PlayButton, { uri: artist.uri, name: artist.name })
    ),
    h(
      "div",
      { className: "rl-card-text", style: { alignItems: "center" } },
      h("div", { className: "rl-card-title", title: artist.name }, artist.name),
      h("div", { className: "rl-card-artist", style: { fontSize: 12 }, title: `Open ${artist.name}'s Spotify page`, ...linkProps(() => openUri(artist.uri || `spotify:artist:${artist.id}`)) }, "Artist")
    )
  );
});

function RandomLibrarySettings({ onClose, groupColors, onGroupColorsChange, onClearCache, hiddenArtists, onRestoreArtist }) {
  const [followReleaseList, setFollowReleaseList] = useState(() => getStoredSettings().syncWithReleaseList !== false);
  const [isWebSyncing, setIsWebSyncing] = useState(false);
  const [webSyncUrl, setWebSyncUrl] = useState(getWebSyncUrl);
  const [webSyncMode, setWebSyncMode] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setWebSyncMode(null);
    const timer = setTimeout(async () => {
      const mode = await window.RandomLibrarySync?.webSyncMode(webSyncUrl);
      if (!cancelled) setWebSyncMode(mode ?? null);
    }, 500);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [webSyncUrl]);

  const handleColorChange = (key, color) => {
    const updated = { ...groupColors, [key]: color };
    saveStoredSettings({ syncWithReleaseList: false, groupColors: updated });
    onGroupColorsChange(updated);
  };

  const handleFollow = (follow) => {
    setFollowReleaseList(follow);
    saveStoredSettings({ syncWithReleaseList: follow, groupColors });
    if (follow) onGroupColorsChange(getGroupColors());
  };

  // Pushes the library already loaded in the app; no Spotify requests unless nothing is loaded yet
  const handleWebSync = async () => {
    setIsWebSyncing(true);
    try {
      if (!savedAlbumCache?.length) savedAlbumCache = await fetchAllSavedAlbums();
      if (!followedArtistCache?.length) followedArtistCache = await fetchAllFollowedArtists();
      await pushLibraryToWeb(savedAlbumCache, followedArtistCache, true);
    } finally {
      setIsWebSyncing(false);
    }
  };

  return h(SettingsWindow, {
    title: "Random Library",
    onClose,
    sections: [
      {
        id: "colors",
        name: "Colors",
        content: [
          h("p", { key: "hint", className: "rl-hint" }, "The dots on cards."),
          h(
            "label",
            { key: "follow", className: "rl-row", style: { cursor: "pointer" } },
            h("input", { type: "checkbox", checked: followReleaseList, onChange: (e) => handleFollow(e.target.checked) }),
            "Same colors as Release List"
          ),
          ...RELEASE_TYPES.map((type) =>
            h(ColorRow, {
              key: type,
              label: `${TYPE_NAMES[type]}s`,
              color: groupColors[type] || DEFAULT_GROUP_COLORS[type],
              defaultColor: DEFAULT_GROUP_COLORS[type],
              disabled: followReleaseList,
              onChange: (color) => handleColorChange(type, color),
            })
          ),
        ],
      },
      hiddenSettingsSection(hiddenArtists, onRestoreArtist),
      {
        id: "web",
        name: "Web Sync",
        content: [
          h(
            "label",
            { key: "url", className: "rl-field" },
            "Spicetify Library address (optional)",
            h("input", {
              type: "url",
              className: "rl-input",
              placeholder: "http://192.168.1.100:8081",
              autoCapitalize: "off",
              autoCorrect: "off",
              spellCheck: false,
              defaultValue: getWebSyncUrl(),
              onChange: (e) => {
                Spicetify.LocalStorage.set(STORAGE_WEB_SYNC_URL, e.target.value.trim());
                setWebSyncUrl(getWebSyncUrl());
              },
            }),
            h(
              "p",
              { className: "rl-hint" },
              webSyncMode === "read-only"
                ? "Read-only address: this device loads saved albums from it and never pushes. Use the sync port address to push from here. Shared with Release List."
                : webSyncMode === "unreachable"
                ? "Can't reach this address. Check that Spicetify Library is running. Shared with Release List."
                : "Address of a Spicetify Library sync endpoint; Refresh and Sync now push your saved albums and followed artists to it. Shared with Release List."
            )
          ),
          webSyncMode !== "read-only" &&
            h("div", { key: "push" }, h("button", { type: "button", className: "rl-btn", disabled: isWebSyncing, onClick: handleWebSync }, isWebSyncing ? "Syncing…" : "Sync now")),
        ],
      },
      {
        id: "storage",
        name: "Storage",
        content: h(
          "div",
          null,
          h(ConfirmButton, {
            label: "Clear cache",
            confirmLabel: "Click again to clear the cache",
            onConfirm: () => {
              onClearCache();
              Spicetify.showNotification?.("Cache cleared.");
            },
          }),
          h(
            "p",
            { className: "rl-hint", style: { marginTop: 8 } },
            "Forgets stored release dates and track counts and the Random Artist history. Dates are looked up again, from Release List and Web Sync first and then from Spotify, one request for each album left."
          )
        ),
      },
    ],
  });
}

// Module-level caches for search, sort, and navigation history persistence
let cachedMainSearchQuery = "";
let cachedArtistSearchQuery = "";
let cachedSortBy = "shuffle";
let cachedHistoryStack = null;
let cachedHistoryIndex = null;

const INITIAL_BATCH_SIZE = 60;
const LOAD_MORE_STEP = 60;

// ---------------------------------------------------------------------------
// 8. Main Application Component
// ---------------------------------------------------------------------------
function RandomLibraryApp() {
  const [showSettings, setShowSettings] = useState(false);
  const [groupColors, setGroupColors] = useState(() => getGroupColors());

  const [visibleCount, setVisibleCount] = useState(INITIAL_BATCH_SIZE);

  const [mode, setMode] = useState(() => {
    return Spicetify.LocalStorage.get(STORAGE_ACTIVE_MODE) || "albums";
  });

  const [savedAlbums, setSavedAlbums] = useState(savedAlbumCache || []);
  const [savedShuffled, setSavedShuffled] = useState(savedShuffledCache || []);

  const [followedArtists, setFollowedArtists] = useState(followedArtistCache || []);
  const [followedArtistsShuffled, setFollowedArtistsShuffled] = useState(followedArtistShuffledCache || []);

  // Persisted selected artist (restores exact artist when navigating back!)
  const [selectedArtist, setSelectedArtist] = useState(() => {
    try {
      const stored = Spicetify.LocalStorage.get(STORAGE_SELECTED_ARTIST);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  // In-app History Stack (persisted across app navigation and restarts!)
  const [historyStack, setHistoryStack] = useState(() => {
    if (cachedHistoryStack !== null) return cachedHistoryStack;
    try {
      const stored = Spicetify.LocalStorage.get(STORAGE_HISTORY_STACK);
      const parsed = stored ? JSON.parse(stored) : null;
      if (Array.isArray(parsed) && parsed.length > 0) {
        cachedHistoryStack = parsed;
        return parsed;
      }
    } catch {}
    try {
      const stored = Spicetify.LocalStorage.get(STORAGE_SELECTED_ARTIST);
      const parsed = stored ? JSON.parse(stored) : null;
      const initial = parsed ? [parsed] : [];
      cachedHistoryStack = initial;
      return initial;
    } catch {
      return [];
    }
  });

  const [historyIndex, setHistoryIndex] = useState(() => {
    if (cachedHistoryIndex !== null) return cachedHistoryIndex;
    try {
      const stored = Spicetify.LocalStorage.get(STORAGE_HISTORY_INDEX);
      if (stored !== null && stored !== undefined && stored !== "") {
        const parsed = parseInt(stored, 10);
        if (!isNaN(parsed)) {
          cachedHistoryIndex = parsed;
          return parsed;
        }
      }
    } catch {}
    try {
      const stored = Spicetify.LocalStorage.get(STORAGE_SELECTED_ARTIST);
      const idx = stored ? 0 : -1;
      cachedHistoryIndex = idx;
      return idx;
    } catch {
      return -1;
    }
  });

  const [artistReleases, setArtistReleases] = useState([]);
  const [artistReleasesLoading, setArtistReleasesLoading] = useState(false);

  const [discoverReleases, setDiscoverReleases] = useState(discoverCache || []);
  const [discoverShuffled, setDiscoverShuffled] = useState(discoverShuffledCache || []);
  const [discoverLoading, setDiscoverLoading] = useState(false);
  const [discoverTypes, setDiscoverTypes] = useState(() => {
    try {
      const parsed = JSON.parse(Spicetify.LocalStorage.get(STORAGE_DISCOVER_TYPES) || "null");
      const valid = Array.isArray(parsed) ? parsed.filter((t) => RELEASE_TYPES.includes(t)) : [];
      if (valid.length > 0) return valid;
    } catch {}
    return DEFAULT_DISCOVER_TYPES;
  });
  const [outdatedTypes, setOutdatedTypes] = useState(() => getStoredList(STORAGE_OUTDATED_TYPES, RELEASE_TYPES));
  const [outdatedKinds, setOutdatedKinds] = useState(() => getStoredList(STORAGE_OUTDATED_KINDS, HEALTH_KINDS));
  const [outdatedCountChanged, setOutdatedCountChanged] = useState(() => Spicetify.LocalStorage.get(STORAGE_OUTDATED_COUNT_CHANGED) === "true");
  const [discoverIncludeSaved, setDiscoverIncludeSaved] = useState(
    () => Spicetify.LocalStorage.get(STORAGE_DISCOVER_SAVED) === "true"
  );
  // Release date range for Albums and Discover
  const [dateRange, setDateRange] = useState(() => parseDateRange(Spicetify.LocalStorage.get(STORAGE_DATE_RANGE)) ?? 0);
  const [customDates, setCustomDates] = useState(() => {
    try {
      const parsed = JSON.parse(Spicetify.LocalStorage.get(STORAGE_DATE_CUSTOM) || "null");
      if (parsed && typeof parsed === "object") return { from: String(parsed.from || ""), to: String(parsed.to || "") };
    } catch {}
    return { from: "", to: "" };
  });
  const dateBounds = useMemo(() => dateRangeBounds(dateRange, customDates), [dateRange, customDates]);
  const { hiddenArtists, changeHidden } = useHiddenArtists(mode === "discover");
  const [showHidden, setShowHidden] = useState(() => Spicetify.LocalStorage.get(STORAGE_DISCOVER_SHOW_HIDDEN) === "true");
  const toggleShowHidden = useCallback(
    () =>
      setShowHidden((prev) => {
        Spicetify.LocalStorage.set(STORAGE_DISCOVER_SHOW_HIDDEN, String(!prev));
        return !prev;
      }),
    []
  );
  const hiddenKeys = useMemo(() => hiddenArtistKeys(hiddenArtists, discoverReleases.map(describeDiscover)), [hiddenArtists, discoverReleases]);
  const hideArtist = useCallback(
    (album) => {
      const releases = new Set();
      for (const r of discoverReleases) {
        if (r.artistUri !== album.artistUri) continue;
        for (const e of [r, ...(r.editions || [])]) releases.add(hiddenReleaseKey(e.name, e.trackCount));
      }
      const entry = { uri: album.artistUri, name: album.artist, releases: [...releases].slice(0, MAX_HIDDEN_RELEASES), hiddenAt: Date.now() };
      changeHidden({ add: [entry], remove: [] });
      Spicetify.showNotification?.(`Hid ${album.artist}. Restore in Settings → Hidden.`);
    },
    [discoverReleases, changeHidden]
  );
  const restoreArtist = useCallback((uri) => changeHidden({ add: [], remove: [uri] }), [changeHidden]);
  const discoverYears = useMemo(() => releaseYears(discoverReleases.map((r) => r.releaseDate)), [discoverReleases]);

  const [loading, setLoading] = useState(() => !(savedAlbumCache?.length && followedArtistCache?.length));
  const [error, setError] = useState(null);

  // Persisted release filter (persists across random artist rolls!)
  const [releaseFilter, setReleaseFilter] = useState(() => {
    return Spicetify.LocalStorage.get(STORAGE_RELEASE_FILTER) || "all";
  });

  // Separate search states for main page vs. inside artist discography (persisted)
  const [mainSearchQuery, setMainSearchQuery] = useState(() => cachedMainSearchQuery);
  const [debouncedMainQuery, setDebouncedMainQuery] = useState(() => cachedMainSearchQuery);
  const [artistSearchQuery, setArtistSearchQuery] = useState(() => cachedArtistSearchQuery);
  const [debouncedArtistQuery, setDebouncedArtistQuery] = useState(() => cachedArtistSearchQuery);
  const [sortBy, setSortBy] = useState(() => cachedSortBy);
  const [albumMetaVersion, setAlbumMetaVersion] = useState(0);
  const [healthVersion, setHealthVersion] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  // Reset visibleCount whenever user navigates or filters change
  useEffect(() => {
    setVisibleCount(INITIAL_BATCH_SIZE);
  }, [mode, selectedArtist, sortBy, debouncedMainQuery, debouncedArtistQuery, releaseFilter, discoverTypes, discoverIncludeSaved, dateBounds]);

  useEffect(() => {
    cachedMainSearchQuery = mainSearchQuery;
    const timer = setTimeout(() => setDebouncedMainQuery(mainSearchQuery), 150);
    return () => clearTimeout(timer);
  }, [mainSearchQuery]);

  useEffect(() => {
    cachedArtistSearchQuery = artistSearchQuery;
    const timer = setTimeout(() => setDebouncedArtistQuery(artistSearchQuery), 150);
    return () => clearTimeout(timer);
  }, [artistSearchQuery]);

  const handleFilterChange = useCallback((newFilter) => {
    setReleaseFilter(newFilter);
    Spicetify.LocalStorage.set(STORAGE_RELEASE_FILTER, newFilter);
  }, []);

  const handleModeChange = (newMode) => {
    setMode(newMode);
    setSelectedArtist(null);
    Spicetify.LocalStorage.remove(STORAGE_SELECTED_ARTIST);
    setArtistSearchQuery("");
    cachedArtistSearchQuery = "";
    Spicetify.LocalStorage.set(STORAGE_ACTIVE_MODE, newMode);
  };

  // Discover pool: read Release List's catalog (an empty result is retried on the next visit)
  const loadDiscover = useCallback(async (force = false) => {
    if (!force && discoverCache?.length) return;
    setDiscoverLoading(true);
    try {
      const data = await fetchDiscoverReleases();
      discoverCache = data;
      discoverShuffledCache = shuffleByArtist(data);
      setDiscoverReleases(data);
      setDiscoverShuffled(discoverShuffledCache);
    } finally {
      setDiscoverLoading(false);
    }
  }, []);

  useEffect(() => {
    if (mode === "discover") loadDiscover();
  }, [mode, loadDiscover]);

  const toggleDiscoverType = useCallback((type) => {
    setDiscoverTypes((prev) => {
      const active = prev.includes(type);
      if (active && prev.length === 1) return prev;
      const next = active ? prev.filter((t) => t !== type) : [...prev, type];
      Spicetify.LocalStorage.set(STORAGE_DISCOVER_TYPES, JSON.stringify(next));
      return next;
    });
  }, []);

  // Outdated filters keep at least one option on, like Discover's types
  const toggleInList = (setter, storageKey) => (value) =>
    setter((prev) => {
      const active = prev.includes(value);
      if (active && prev.length === 1) return prev;
      const next = active ? prev.filter((v) => v !== value) : [...prev, value];
      Spicetify.LocalStorage.set(storageKey, JSON.stringify(next));
      return next;
    });
  const toggleOutdatedType = useCallback(toggleInList(setOutdatedTypes, STORAGE_OUTDATED_TYPES), []);
  const toggleOutdatedKind = useCallback(toggleInList(setOutdatedKinds, STORAGE_OUTDATED_KINDS), []);

  const toggleDiscoverSaved = useCallback(() => {
    setDiscoverIncludeSaved((prev) => {
      Spicetify.LocalStorage.set(STORAGE_DISCOVER_SAVED, String(!prev));
      return !prev;
    });
  }, []);

  // Manual Refresh / Sync Button Handler
  const handleRefresh = useCallback(async () => {
    if (refreshing) return;
    setRefreshing(true);

    // Clear caches & in-app history stack
    savedAlbumCache = null;
    savedShuffledCache = null;
    followedArtistCache = null;
    followedArtistShuffledCache = null;
    artistDiscographyCache.clear();

    if (selectedArtist) {
      setHistoryStack([selectedArtist]);
      setHistoryIndex(0);
      cachedHistoryStack = [selectedArtist];
      cachedHistoryIndex = 0;
      try {
        Spicetify.LocalStorage.set(STORAGE_HISTORY_STACK, JSON.stringify([selectedArtist]));
        Spicetify.LocalStorage.set(STORAGE_HISTORY_INDEX, "0");
      } catch {}
    } else {
      setHistoryStack([]);
      setHistoryIndex(-1);
      cachedHistoryStack = [];
      cachedHistoryIndex = -1;
      try {
        Spicetify.LocalStorage.remove(STORAGE_HISTORY_STACK);
        Spicetify.LocalStorage.remove(STORAGE_HISTORY_INDEX);
      } catch {}
    }

    try {
      const [albums, artists] = await Promise.all([
        fetchAllSavedAlbums(),
        fetchAllFollowedArtists(),
      ]);

      savedAlbumCache = albums;
      const shufAlbums = fisherYatesShuffle(albums);
      savedShuffledCache = shufAlbums;
      setSavedAlbums(albums);
      setSavedShuffled(shufAlbums);
      // Release dates and track counts for newly saved albums arrive with the metadata lookup
      enrichSavedAlbums(albums).finally(() => pushLibraryToWeb(albums, artists));

      followedArtistCache = artists;
      const shufArtists = fisherYatesShuffle(artists);
      followedArtistShuffledCache = shufArtists;
      setFollowedArtists(artists);
      setFollowedArtistsShuffled(shufArtists);

      discoverCache = null;
      discoverShuffledCache = null;
      if (mode === "discover") await loadDiscover(true);

      if (selectedArtist) {
        setArtistReleasesLoading(true);
        try {
          const freshReleases = await fetchArtistReleases(selectedArtist.uri, selectedArtist.name);
          setArtistReleases(freshReleases);
        } catch (err) {
          console.error("[Random Library] Error fetching artist releases on refresh:", err);
        } finally {
          setArtistReleasesLoading(false);
        }
      }
    } catch (err) {
      console.error("[Random Library] Error during refresh:", err);
    } finally {
      setTimeout(() => setRefreshing(false), 350);
    }
  }, [refreshing, selectedArtist, mode, loadDiscover]);

  // Open Artist Discography View (tracks in-app history stack for instant back/forward navigation)
  const handleOpenArtist = useCallback(async (artist, recordHistory = true, preserveQuery = false) => {
    setSelectedArtist(artist);
    if (!preserveQuery) {
      setArtistSearchQuery("");
      cachedArtistSearchQuery = "";
    }
    setArtistReleasesLoading(true);
    Spicetify.LocalStorage.set(STORAGE_SELECTED_ARTIST, JSON.stringify(artist));

    if (recordHistory) {
      setHistoryStack((prev) => {
        const upToCurrent = prev.slice(0, historyIndex + 1);
        if (upToCurrent.length > 0 && upToCurrent[upToCurrent.length - 1].uri === artist.uri) {
          return upToCurrent;
        }
        const next = [...upToCurrent, artist];
        const nextIdx = next.length - 1;
        setHistoryIndex(nextIdx);
        cachedHistoryStack = next;
        cachedHistoryIndex = nextIdx;
        try {
          Spicetify.LocalStorage.set(STORAGE_HISTORY_STACK, JSON.stringify(next));
          Spicetify.LocalStorage.set(STORAGE_HISTORY_INDEX, String(nextIdx));
        } catch {}
        return next;
      });
    }

    try {
      const releases = await fetchArtistReleases(artist.uri, artist.name);
      setArtistReleases(releases);
    } catch (err) {
      console.error("[Random Library] Error opening artist discography:", err);
    } finally {
      setArtistReleasesLoading(false);
    }
  }, [historyIndex]);

  const handleCloseArtist = useCallback(() => {
    setSelectedArtist(null);
    setArtistSearchQuery("");
    cachedArtistSearchQuery = "";
    Spicetify.LocalStorage.remove(STORAGE_SELECTED_ARTIST);
  }, []);

  // In-App History Back & Forward Navigation Controls
  const canGoBack = historyIndex > 0;
  const canGoForward = historyIndex >= 0 && historyIndex < historyStack.length - 1;

  const handleHistoryBack = useCallback(() => {
    if (historyIndex > 0) {
      const prevIdx = historyIndex - 1;
      const target = historyStack[prevIdx];
      setHistoryIndex(prevIdx);
      cachedHistoryIndex = prevIdx;
      try {
        Spicetify.LocalStorage.set(STORAGE_HISTORY_INDEX, String(prevIdx));
      } catch {}
      handleOpenArtist(target, false);
    }
  }, [historyIndex, historyStack, handleOpenArtist]);

  const handleHistoryForward = useCallback(() => {
    if (historyIndex < historyStack.length - 1) {
      const nextIdx = historyIndex + 1;
      const target = historyStack[nextIdx];
      setHistoryIndex(nextIdx);
      cachedHistoryIndex = nextIdx;
      try {
        Spicetify.LocalStorage.set(STORAGE_HISTORY_INDEX, String(nextIdx));
      } catch {}
      handleOpenArtist(target, false);
    }
  }, [historyIndex, historyStack, handleOpenArtist]);

  // Restore active artist on boot if present without clearing search query
  useEffect(() => {
    if (selectedArtist) {
      handleOpenArtist(selectedArtist, false, true);
    }
  }, []);

  // Load Saved Library
  const loadSavedLibrary = useCallback(async () => {
    try {
      if (savedAlbumCache && savedAlbumCache.length > 0) {
        setSavedAlbums(savedAlbumCache);
        if (!savedShuffledCache) {
          savedShuffledCache = fisherYatesShuffle(savedAlbumCache);
        }
        setSavedShuffled(savedShuffledCache);
        return;
      }
      const data = await fetchAllSavedAlbums();
      savedAlbumCache = data;
      setSavedAlbums(data);

      const restored = fisherYatesShuffle(data);
      savedShuffledCache = restored;
      setSavedShuffled(restored);
    } catch (err) {
      console.error("[Random Library] Failed to load saved library:", err);
    }
  }, []);

  // Load Followed Artists
  const loadFollowedArtists = useCallback(async () => {
    try {
      if (followedArtistCache && followedArtistCache.length > 0) {
        setFollowedArtists(followedArtistCache);
        if (!followedArtistShuffledCache) {
          followedArtistShuffledCache = fisherYatesShuffle(followedArtistCache);
        }
        setFollowedArtistsShuffled(followedArtistShuffledCache);
        return;
      }
      const data = await fetchAllFollowedArtists();
      followedArtistCache = data;
      setFollowedArtists(data);

      const restored = fisherYatesShuffle(data);
      followedArtistShuffledCache = restored;
      setFollowedArtistsShuffled(restored);
    } catch (err) {
      console.error("[Random Library] Failed to load followed artists:", err);
    }
  }, []);

  useEffect(() => {
    registerExportMenu();
    Promise.all([loadSavedLibrary(), loadFollowedArtists()])
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [loadSavedLibrary, loadFollowedArtists]);

  // Follow saves and removals made anywhere in Spotify; also catches changes made while the app was closed
  useEffect(() => {
    let active = true;
    let running = false;
    let rerun = false;
    const sync = async () => {
      if (running) {
        rerun = true;
        return;
      }
      running = true;
      try {
        do {
          rerun = false;
          const albums = await fetchAllSavedAlbums();
          if (!active || !albums.length) return;
          const prev = savedAlbumCache || [];
          if (prev.length === albums.length && albums.every((a, i) => a.uri === prev[i].uri)) continue;

          const byUri = new Map(albums.map((a) => [a.uri, a]));
          const prevUris = new Set(prev.map((a) => a.uri));
          const shuffled = (savedShuffledCache || []).filter((a) => byUri.has(a.uri)).map((a) => byUri.get(a.uri));
          for (const a of albums) {
            if (!prevUris.has(a.uri)) shuffled.splice(Math.floor(Math.random() * (shuffled.length + 1)), 0, a);
          }
          savedAlbumCache = albums;
          savedShuffledCache = shuffled;
          setSavedAlbums(albums);
          setSavedShuffled(shuffled);
          enrichSavedAlbums(albums).finally(() => pushLibraryToWeb(albums, followedArtistCache));
        } while (rerun && active);
      } catch (err) {
        console.warn("[Random Library] Library sync failed:", err);
      } finally {
        running = false;
      }
    };
    if (savedAlbumCache) sync();
    const unsubscribe = onLibraryAlbumsChanged(sync);
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  // Random Artist Pick (from the artists shown, or all of them while one is open; keeps the release filter)
  const handlePickRandomArtist = () => {
    const pool = selectedArtist ? followedArtists : displayedArtists;
    if (pool.length > 0) handleOpenArtist(pool[Math.floor(Math.random() * pool.length)], true);
  };

  // Random Album Pick (from the albums shown)
  const handlePickRandomAlbum = () => {
    const pick = displayedSavedAlbums[Math.floor(Math.random() * displayedSavedAlbums.length)];
    if (pick) openUri(pick.uri);
  };

  // Reshuffle (and back to the shuffled order when another sort is chosen)
  const handleReshuffle = () => {
    if (mode === "albums") {
      const fresh = fisherYatesShuffle(savedAlbums);
      savedShuffledCache = fresh;
      setSavedShuffled(fresh);
    } else if (mode === "discover") {
      const fresh = shuffleByArtist(discoverReleases);
      discoverShuffledCache = fresh;
      setDiscoverShuffled(fresh);
    } else {
      const fresh = fisherYatesShuffle(followedArtists);
      followedArtistShuffledCache = fresh;
      setFollowedArtistsShuffled(fresh);
    }
    handleSort("shuffle");
  };

  const handleSort = (value) => {
    setSortBy(value);
    cachedSortBy = value;
  };

  const handleDateRange = (range) => {
    setDateRange(range);
    Spicetify.LocalStorage.set(STORAGE_DATE_RANGE, String(range));
  };

  const handleCustomDates = (dates) => {
    setCustomDates(dates);
    Spicetify.LocalStorage.set(STORAGE_DATE_CUSTOM, JSON.stringify(dates));
  };

  const handleClearCache = () => {
    loadAlbumMeta().clear();
    loadHealth().clear();
    for (const key of [STORAGE_ALBUM_META, STORAGE_HEALTH, STORAGE_HISTORY_STACK, STORAGE_HISTORY_INDEX]) Spicetify.LocalStorage.remove(key);
    artistDiscographyCache.clear();
    const stack = selectedArtist ? [selectedArtist] : [];
    setHistoryStack(stack);
    setHistoryIndex(stack.length - 1);
    cachedHistoryStack = stack;
    cachedHistoryIndex = stack.length - 1;
    setAlbumMetaVersion((v) => v + 1);
    setHealthVersion((v) => v + 1);
    enrichSavedAlbums(savedAlbums);
    runHealthCheck(savedAlbums, followedArtistCache || followedArtists);
  };

  // Saved album release dates & track counts (filled in the background)
  useEffect(() => {
    albumMetaListener = () => setAlbumMetaVersion((v) => v + 1);
    return () => {
      albumMetaListener = null;
    };
  }, []);

  useEffect(() => {
    if (savedAlbums.length > 0) enrichSavedAlbums(savedAlbums);
  }, [savedAlbums]);

  // Library health (outdated and unplayable saved albums, checked in the background)
  useEffect(() => {
    const listener = () => setHealthVersion((v) => v + 1);
    healthListener = listener;
    return () => {
      if (healthListener === listener) healthListener = null;
      healthAbort = true;
    };
  }, []);

  useEffect(() => {
    if (!loading && savedAlbums.length > 0) runHealthCheck(savedAlbums, followedArtistCache || followedArtists);
  }, [loading, savedAlbums, followedArtists]);

  const outdatedAlbums = useMemo(() => {
    const health = loadHealth();
    return savedAlbums.filter((a) => ["outdated", "unplayable"].includes(health.get(a.uri)?.status));
  }, [savedAlbums, healthVersion]);

  const outdatedWithMeta = useMemo(() => {
    const meta = loadAlbumMeta();
    const health = loadHealth();
    return outdatedAlbums.map((a) => {
      const m = meta.get(a.uri);
      const trackCount = m?.trackCount || a.trackCount;
      const type = splitEpType(a.type, trackCount);
      const entry = health.get(a.uri);
      return { ...a, releaseDate: m?.releaseDate || a.releaseDate, trackCount, type: TYPE_NAMES[type] ? type : "album", healthStatus: entry?.status, countChanged: trackCountChanged(entry) };
    });
  }, [outdatedAlbums, albumMetaVersion]);

  const outdatedCounts = useMemo(() => {
    const counts = {};
    for (const a of outdatedWithMeta) {
      if (outdatedKinds.includes(a.healthStatus)) counts[a.type] = (counts[a.type] || 0) + 1;
      if (outdatedTypes.includes(a.type)) counts[a.healthStatus] = (counts[a.healthStatus] || 0) + 1;
      if (a.countChanged && outdatedKinds.includes(a.healthStatus) && outdatedTypes.includes(a.type)) counts.countChanged = (counts.countChanged || 0) + 1;
    }
    return counts;
  }, [outdatedWithMeta, outdatedTypes, outdatedKinds]);

  const displayedOutdated = useMemo(() => {
    if (selectedArtist || mode !== "outdated") return [];
    let list = outdatedWithMeta.filter((a) => outdatedTypes.includes(a.type) && outdatedKinds.includes(a.healthStatus) && (!outdatedCountChanged || a.countChanged));
    if (debouncedMainQuery.trim()) {
      const matcher = createSearchMatcher(debouncedMainQuery);
      list = list.filter((a) => matcher(a.name) || matcher(a.artist));
    }
    return sortAlbumList(list, sortBy);
  }, [selectedArtist, mode, outdatedWithMeta, outdatedTypes, outdatedKinds, outdatedCountChanged, sortBy, debouncedMainQuery]);

  const albumMetaProgress = useMemo(() => {
    const meta = loadAlbumMeta();
    return { known: savedAlbums.filter((a) => meta.has(a.uri)).length, total: savedAlbums.length };
  }, [savedAlbums, albumMetaVersion]);

  // Filter & Sort: Albums Mode
  const displayedSavedAlbums = useMemo(() => {
    if (selectedArtist || mode !== "albums") return [];
    const meta = loadAlbumMeta();
    const withMeta = (a) => {
      const m = meta.get(a.uri);
      if (!m) return a;
      const trackCount = m.trackCount || a.trackCount;
      return { ...a, releaseDate: m.releaseDate || a.releaseDate, trackCount, type: splitEpType(a.type, trackCount) };
    };
    let list = (sortBy === "shuffle" ? savedShuffled : savedAlbums).map(withMeta).filter((a) => inDateRange(a.releaseDate || a.year, dateBounds));

    if (debouncedMainQuery.trim()) {
      const matcher = createSearchMatcher(debouncedMainQuery);
      list = list.filter((a) => matcher(a.name) || matcher(a.artist));
    }

    return sortAlbumList(list, sortBy);
  }, [selectedArtist, mode, savedShuffled, savedAlbums, sortBy, debouncedMainQuery, albumMetaVersion, dateBounds]);

  const albumYears = useMemo(() => {
    const meta = loadAlbumMeta();
    return releaseYears(savedAlbums.map((a) => meta.get(a.uri)?.releaseDate || a.releaseDate || a.year));
  }, [savedAlbums, albumMetaVersion]);

  // Filter & Sort: Artists Mode
  const displayedArtists = useMemo(() => {
    if (selectedArtist || mode !== "artists") return [];
    let list = sortBy === "shuffle" || sortBy.startsWith("date-") ? [...followedArtistsShuffled] : [...followedArtists];

    if (debouncedMainQuery.trim()) {
      const matcher = createSearchMatcher(debouncedMainQuery);
      list = list.filter((a) => matcher(a.name));
    }

    if (sortBy === "artist-asc" || sortBy === "name-asc") list.sort((a, b) => COLLATOR.compare(a.name, b.name));
    else if (sortBy === "artist-desc" || sortBy === "name-desc") list.sort((a, b) => COLLATOR.compare(b.name, a.name));

    return list;
  }, [selectedArtist, mode, followedArtistsShuffled, followedArtists, sortBy, debouncedMainQuery]);

  // Fast lookup set of saved album URIs and normalized titles for fuzzy cross-edition saved matching
  const savedUriSet = useMemo(() => {
    return new Set(savedAlbums.map((a) => a.uri));
  }, [savedAlbums]);

  const savedNameSet = useMemo(() => {
    const set = new Set();
    for (const a of savedAlbums) {
      const norm = normalizeAlbumTitle(a.name);
      if (!norm) continue;
      for (const normArtist of savedArtistKeys(a)) set.add(`${normArtist}:${norm}`);
    }
    return set;
  }, [savedAlbums]);

  // Discover: catalog releases flagged by whether any edition is saved in the library
  const isDiscoverActive = !selectedArtist && mode === "discover";
  const isShuffleSort = sortBy === "shuffle";
  const flaggedDiscover = useMemo(() => {
    if (!isDiscoverActive) return [];
    const source = isShuffleSort ? discoverShuffled : discoverReleases;
    return source.map((r) => ({
      ...r,
      editions: r.editions?.map((e) => ({ ...e, isSaved: savedUriSet.has(e.uri) })),
      isSaved:
        savedNameSet.has(r.savedKey) ||
        (r.editions ? r.editions.some((e) => savedUriSet.has(e.uri)) : savedUriSet.has(r.uri)),
      isHidden: hiddenKeys.has(discoverArtistKey(r)),
    }));
  }, [isDiscoverActive, discoverShuffled, discoverReleases, isShuffleSort, savedUriSet, savedNameSet, hiddenKeys]);

  const discoverPool = useMemo(
    () => flaggedDiscover.filter((r) => (showHidden || !r.isHidden) && (discoverIncludeSaved || !r.isSaved) && inDateRange(r.releaseDate, dateBounds)),
    [flaggedDiscover, showHidden, discoverIncludeSaved, dateBounds]
  );

  const discoverTypeCounts = useMemo(() => {
    const counts = { saved: 0, hidden: 0 };
    for (const r of discoverPool) counts[r.type] = (counts[r.type] || 0) + 1;
    for (const r of flaggedDiscover) {
      if (!discoverTypes.includes(r.type) || !inDateRange(r.releaseDate, dateBounds)) continue;
      if (r.isSaved && (showHidden || !r.isHidden)) counts.saved++;
      if (r.isHidden && (discoverIncludeSaved || !r.isSaved)) counts.hidden++;
    }
    return counts;
  }, [discoverPool, flaggedDiscover, discoverTypes, dateBounds, showHidden, discoverIncludeSaved]);

  const displayedDiscover = useMemo(() => {
    if (!isDiscoverActive) return [];
    let list = discoverPool.filter((r) => discoverTypes.includes(r.type));

    if (debouncedMainQuery.trim()) {
      const matcher = createSearchMatcher(debouncedMainQuery);
      list = list.filter((a) => matcher(a.name) || matcher(a.artist));
    }

    return sortAlbumList(list, sortBy);
  }, [isDiscoverActive, discoverPool, discoverTypes, sortBy, debouncedMainQuery]);

  // Exact unmodified saved album names scoped to artist
  const savedExactNameSet = useMemo(() => {
    const set = new Set();
    for (const a of savedAlbums) {
      if (!a.name) continue;
      const exact = a.name.toLowerCase().trim();
      for (const normArtist of savedArtistKeys(a)) set.add(`${normArtist}:${exact}`);
    }
    return set;
  }, [savedAlbums]);

  const isAlbumSaved = useCallback(
    (album) => {
      if (!album) return false;
      if (savedUriSet.has(album.uri)) return true;
      const norm = normalizeAlbumTitle(album.name);
      const normArtist = normalizeAlbumTitle(album.artist || (selectedArtist ? selectedArtist.name : ""));
      if (norm && normArtist) {
        return savedNameSet.has(`${normArtist}:${norm}`);
      }
      return false;
    },
    [savedUriSet, savedNameSet, selectedArtist]
  );

  // Deduplicate releases in artist discography, prioritize saved version, or newest/expanded edition
  const deduplicatedArtistReleases = useMemo(() => {
    const map = new Map();

    for (const album of artistReleases) {
      const norm = normalizeAlbumTitle(album.name) || album.name.toLowerCase().trim();
      const key = norm;
      const normArtist = normalizeAlbumTitle(album.artist || (selectedArtist ? selectedArtist.name : ""));
      const isExactEditionSaved = savedUriSet.has(album.uri) || (
        normArtist ? savedExactNameSet.has(`${normArtist}:${album.name.toLowerCase().trim()}`) : false
      );
      const edition = getEditionInfo(album.name);

      const entry = {
        uri: album.uri,
        name: album.name,
        imageUrl: album.imageUrl,
        type: album.type || "album",
        releaseDate: album.releaseDate || "",
        trackCount: album.trackCount || 0,
        editionLabel: edition.label,
        isDeluxe: edition.isDeluxe,
        isRemaster: edition.isRemaster,
        isSaved: isExactEditionSaved,
      };

      const existing = map.get(key);
      if (!existing) {
        map.set(key, {
          ...album,
          baseTitle: norm,
          editions: [entry],
        });
      } else {
        if (!existing.editions.some((e) => e.uri === album.uri)) {
          existing.editions.push(entry);
        }
        if (existing.type !== "album" && album.type === "album") {
          existing.type = "album";
        }
      }
    }

    return Array.from(map.values()).map((album) => {
      const editions = album.editions || [];
      const hasEditions = editions.length > 1;

      // 1. Check if user has an edition saved in their library
      const savedEdition = editions.find((e) => e.isSaved);

      // 2. Select primary edition:
      // - If in library: use the saved edition
      // - If not in library: prefer Deluxe/Expanded > Remaster > Newest Release Date
      let selectedEdition;
      if (savedEdition) {
        selectedEdition = savedEdition;
      } else {
        const sorted = [...editions].sort((a, b) => {
          if (a.isDeluxe !== b.isDeluxe) return a.isDeluxe ? -1 : 1;
          if (a.isRemaster !== b.isRemaster) return a.isRemaster ? -1 : 1;
          const dateA = String(a.releaseDate || "");
          const dateB = String(b.releaseDate || "");
          return dateB.localeCompare(dateA);
        });
        selectedEdition = sorted[0] || album;
      }

      const hasDeluxeEdition = editions.some((e) => e.isDeluxe || e.isRemaster);
      const savedIsDeluxe = savedEdition && (savedEdition.isDeluxe || savedEdition.isRemaster);
      // Upgrade is true when multiple editions exist, you have an edition saved, but it's not the deluxe version
      const hasUpgrade = hasEditions && Boolean(savedEdition) && !savedIsDeluxe && hasDeluxeEdition;

      return {
        ...album,
        uri: selectedEdition.uri,
        name: selectedEdition.name,
        imageUrl: selectedEdition.imageUrl || album.imageUrl,
        isSaved: Boolean(savedEdition),
        hasAlternativeEditions: hasEditions,
        hasUpgradeAvailable: hasUpgrade,
        editions,
      };
    }).sort((a, b) => {
      const dateA = String(a.releaseDate || a.year || "");
      const dateB = String(b.releaseDate || b.year || "");
      return dateB.localeCompare(dateA);
    });
  }, [artistReleases, savedUriSet, savedExactNameSet]);

  // Filter & Sort: Discography View
  const typeCounts = useMemo(() => {
    const counts = { all: deduplicatedArtistReleases.length, saved: 0, has_editions: 0 };
    for (const a of deduplicatedArtistReleases) {
      const t = a.type || "album";
      counts[t] = (counts[t] || 0) + 1;
      if (a.isSaved) {
        counts.saved = (counts.saved || 0) + 1;
      }
      if (a.hasAlternativeEditions) {
        counts.has_editions = (counts.has_editions || 0) + 1;
      }
    }
    return counts;
  }, [deduplicatedArtistReleases]);

  const displayedArtistReleases = useMemo(() => {
    let list = [...deduplicatedArtistReleases];

    if (releaseFilter === "saved") {
      list = list.filter((a) => a.isSaved);
    } else if (releaseFilter === "has_editions") {
      list = list.filter((a) => a.hasAlternativeEditions);
    } else if (releaseFilter !== "all") {
      list = list.filter((a) => a.type === releaseFilter);
    }

    if (debouncedArtistQuery.trim()) {
      const matcher = createSearchMatcher(debouncedArtistQuery);
      list = list.filter((a) => matcher(a.name));
    }

    return list;
  }, [deduplicatedArtistReleases, releaseFilter, debouncedArtistQuery]);

  // Sliced visible items for high-performance rendering (60 at a time)
  const visibleSavedAlbums = useMemo(() => {
    return displayedSavedAlbums.slice(0, visibleCount);
  }, [displayedSavedAlbums, visibleCount]);

  const visibleOutdated = useMemo(() => {
    return displayedOutdated.slice(0, visibleCount);
  }, [displayedOutdated, visibleCount]);

  const visibleArtists = useMemo(() => {
    return displayedArtists.slice(0, visibleCount);
  }, [displayedArtists, visibleCount]);

  const visibleArtistReleases = useMemo(() => {
    return displayedArtistReleases.slice(0, visibleCount);
  }, [displayedArtistReleases, visibleCount]);

  const visibleDiscover = useMemo(() => {
    return displayedDiscover.slice(0, visibleCount);
  }, [displayedDiscover, visibleCount]);

  const currentTotalCount = selectedArtist
    ? displayedArtistReleases.length
    : mode === "albums"
    ? displayedSavedAlbums.length
    : mode === "discover"
    ? displayedDiscover.length
    : mode === "outdated"
    ? displayedOutdated.length
    : displayedArtists.length;

  const sentinelRef = useLoadMore(visibleCount, currentTotalCount, () => setVisibleCount((prev) => Math.min(prev + LOAD_MORE_STEP, currentTotalCount)));

  const renderEnd = () =>
    currentTotalCount > 0 &&
    h("div", { ref: sentinelRef, className: "rl-end" }, visibleCount < currentTotalCount ? `Showing ${visibleCount} of ${currentTotalCount}` : "");

  const hasArtistFilters = artistSearchQuery.trim() !== "" || releaseFilter !== "all";

  function handleClearArtistFilters() {
    setArtistSearchQuery("");
    cachedArtistSearchQuery = "";
    handleFilterChange("all");
  }

  // Opens a random release from the current Discover selection: random artist first, then one of their releases
  function handlePickRandomDiscover() {
    if (displayedDiscover.length === 0) return;
    const byArtist = new Map();
    for (const r of displayedDiscover) {
      const key = r.artistUri || r.artist;
      const list = byArtist.get(key);
      if (list) list.push(r);
      else byArtist.set(key, [r]);
    }
    const artists = [...byArtist.values()];
    const releases = artists[Math.floor(Math.random() * artists.length)];
    const pick = releases[Math.floor(Math.random() * releases.length)];
    openUri(pick.uri);
  }

  function showAllDiscoverTypes() {
    setDiscoverTypes(RELEASE_TYPES);
    Spicetify.LocalStorage.set(STORAGE_DISCOVER_TYPES, JSON.stringify(RELEASE_TYPES));
  }

  const settingsButton = h(IconButton, { icon: "settings", label: "Settings", onClick: () => setShowSettings(true) });
  const settingsWindow =
    showSettings &&
    h(RandomLibrarySettings, {
      onClose: () => setShowSettings(false),
      groupColors,
      onGroupColorsChange: setGroupColors,
      onClearCache: handleClearCache,
      hiddenArtists,
      onRestoreArtist: restoreArtist,
    });

  const randomArtistButton = h("button", { type: "button", className: "rl-btn", onClick: handlePickRandomArtist }, h(Icon, { name: "person" }), "Random Artist");
  const historyNav =
    historyStack.length > 1 &&
    h(
      "div",
      { className: "rl-seg" },
      h(
        "button",
        { type: "button", className: "icon", disabled: !canGoBack, onClick: handleHistoryBack, "aria-label": "Previous artist", title: canGoBack ? `Previous: ${historyStack[historyIndex - 1]?.name}` : "No previous artist" },
        h(Icon, { name: "previous" })
      ),
      h("span", { className: "label" }, `${historyIndex + 1} of ${historyStack.length}`),
      h(
        "button",
        { type: "button", className: "icon", disabled: !canGoForward, onClick: handleHistoryForward, "aria-label": "Next artist", title: canGoForward ? `Next: ${historyStack[historyIndex + 1]?.name}` : "No next artist" },
        h(Icon, { name: "next" })
      )
    );

  if (error) return h("div", { className: "rl-page" }, h(EmptyState, { text: `Error: ${error}` }));

  const renderAlbums = (albums, props) =>
    h(
      "div",
      { className: "rl-grid" },
      albums.map((album) => h(AlbumCard, { key: album.uri, album, groupColors, canRemove: savedUriSet.has(album.uri), ...props(album) }))
    );

  // An artist's discography
  if (selectedArtist) {
    const openArtistPage = () => openUri(selectedArtist.uri || `spotify:artist:${selectedArtist.id}`);
    const filters = [
      ["all", "All"],
      ["album", "Albums"],
      ["ep", "EPs"],
      ["single", "Singles"],
      ["saved", "In Library"],
      ["has_editions", "Editions"],
    ];
    const total = deduplicatedArtistReleases.length;
    return h(
      "div",
      { className: "rl-page" },
      h(
        "div",
        { className: "rl-row between rl-header" },
        h(
          "div",
          { className: "rl-row", style: { gap: 12, flexWrap: "nowrap" } },
          h(IconButton, { icon: "back", label: "Back to artists", size: 20, onClick: handleCloseArtist }),
          selectedArtist.imageUrl && h("img", { src: selectedArtist.imageUrl, alt: "", style: { width: 56, height: 56, flex: "none", borderRadius: "50%", objectFit: "cover" } }),
          h(
            "div",
            { style: { minWidth: 0 } },
            h(
              "h1",
              { className: "rl-title", style: { fontSize: 22 } },
              h(
                "span",
                { style: { display: "inline-flex", alignItems: "center", gap: 8, cursor: "pointer" }, title: `Open ${selectedArtist.name}'s Spotify page`, ...linkProps(openArtistPage) },
                selectedArtist.name,
                h(Icon, { name: "external", size: 14 })
              )
            ),
            h("div", { className: "rl-sub", role: "status" }, artistReleasesLoading ? "Loading…" : `${total} ${total === 1 ? "release" : "releases"}`)
          )
        ),
        h(
          "div",
          { className: "rl-row", style: { gap: 8 } },
          h("button", { type: "button", className: "rl-btn primary", onClick: () => Spicetify.Player.playUri(selectedArtist.uri) }, h(Icon, { name: "play", size: 14 }), "Play"),
          randomArtistButton,
          historyNav,
          settingsButton
        )
      ),
      h(
        "div",
        { className: "rl-row rl-filters", style: { gap: 8 } },
        filters.map(([key, text]) =>
          h(Chip, { key, on: releaseFilter === key, onClick: () => handleFilterChange(key) }, text, h("span", { className: "rl-count" }, typeCounts[key] ?? 0))
        ),
        h(SearchBox, { value: artistSearchQuery, onChange: setArtistSearchQuery, placeholder: `Search ${selectedArtist.name}…` })
      ),
      artistReleasesLoading
        ? h(SkeletonGrid)
        : displayedArtistReleases.length > 0
        ? renderAlbums(visibleArtistReleases, (album) => ({ isSaved: Boolean(album.isSaved || isAlbumSaved(album)) }))
        : h(EmptyState, hasArtistFilters ? { text: "No releases match your filters.", action: "Clear filters", onAction: handleClearArtistFilters } : { text: "No releases found." }),
      !artistReleasesLoading && renderEnd(),
      settingsWindow
    );
  }

  const modes = [
    ["albums", "Albums"],
    ["artists", "Artists"],
    ["discover", "Discover"],
  ];
  if (outdatedAlbums.length > 0 || mode === "outdated") modes.push(["outdated", "Outdated", outdatedAlbums.length]);
  const sorts =
    mode === "artists"
      ? [["shuffle", "Shuffled"], ["artist-asc", "Artist A–Z"], ["artist-desc", "Artist Z–A"]]
      : [["shuffle", "Shuffled"], ["name-asc", "Album A–Z"], ["name-desc", "Album Z–A"], ["artist-asc", "Artist A–Z"], ["artist-desc", "Artist Z–A"], ["date-desc", "Newest first"], ["date-asc", "Oldest first"]];
  // Artists can't be sorted by album or date, so those show as what they fall back to
  const sortValue = mode !== "artists" ? sortBy : sortBy.startsWith("date-") ? "shuffle" : sortBy.replace("name-", "artist-");
  const noun = mode === "albums" ? "album" : mode === "artists" ? "artist" : mode === "outdated" ? "flagged album" : discoverIncludeSaved ? "release" : "unsaved release";
  const countText =
    `${currentTotalCount.toLocaleString()} ${noun}${currentTotalCount === 1 ? "" : "s"}` +
    (mode === "albums" && albumMetaProgress.known < albumMetaProgress.total ? ` · loading release dates ${albumMetaProgress.known} of ${albumMetaProgress.total}` : "") +
    (mode === "outdated" && healthProgress.total > 0 ? ` · checking ${healthProgress.checked} of ${healthProgress.total}` : "");
  const busy = loading || (mode === "discover" && discoverLoading);

  const renderEmpty = () => {
    if (mode === "discover" && discoverReleases.length === 0) {
      return h(EmptyState, { text: "Discover needs Release List's catalog. Let it sync, then press Refresh here.", action: "Open Release List", onAction: () => Spicetify.Platform.History.push("/release-list") });
    }
    if (mainSearchQuery.trim()) return h(EmptyState, { text: `No ${noun}s match your search.`, action: "Clear search", onAction: () => setMainSearchQuery("") });
    if ((mode === "albums" || mode === "discover") && dateRange !== 0) {
      return h(EmptyState, { text: `No ${noun}s ${dateRangePhrase(dateRange)}.`, action: "Show all time", onAction: () => handleDateRange(0) });
    }
    if (mode === "outdated" && outdatedAlbums.length > 0) {
      return h(EmptyState, {
        text: "No flagged albums of these types.",
        action: "Show all",
        onAction: () => {
          setOutdatedTypes(RELEASE_TYPES);
          setOutdatedKinds(HEALTH_KINDS);
          setOutdatedCountChanged(false);
          Spicetify.LocalStorage.remove(STORAGE_OUTDATED_COUNT_CHANGED);
          Spicetify.LocalStorage.remove(STORAGE_OUTDATED_TYPES);
          Spicetify.LocalStorage.remove(STORAGE_OUTDATED_KINDS);
        },
      });
    }
    if (mode === "outdated") return h(EmptyState, { text: healthProgress.total > 0 ? "Checking your saved albums…" : "All saved albums play." });
    if (mode === "discover") return h(EmptyState, { text: `No ${noun}s of these types.`, action: "Show all types", onAction: showAllDiscoverTypes });
    return h(EmptyState, { text: mode === "albums" ? "No saved albums yet." : "You don't follow any artists yet.", action: "Refresh", onAction: handleRefresh });
  };

  return h(
    "div",
    { className: "rl-page" },
    h(
      "div",
      { className: "rl-row between rl-header" },
      h(
        "div",
        { className: "rl-row", style: { gap: 24 } },
        h("h1", { className: "rl-title" }, "Random Library"),
        h(Segments, { options: modes, isOn: (key) => mode === key, onToggle: handleModeChange })
      ),
      h(
        "div",
        { className: "rl-row", style: { gap: 8 } },
        mode !== "outdated" && h("button", { type: "button", className: "rl-btn primary", onClick: handleReshuffle }, h(Icon, { name: "shuffle" }), "Shuffle"),
        mode === "artists"
          ? randomArtistButton
          : mode !== "outdated" && h("button", { type: "button", className: "rl-btn", disabled: currentTotalCount === 0, onClick: mode === "discover" ? handlePickRandomDiscover : handlePickRandomAlbum }, h(Icon, { name: "disc" }), "Random Album"),
        mode === "artists" && historyNav,
        h("div", { className: "rl-row", style: { gap: 0 } }, h(IconButton, { icon: "refresh", label: refreshing ? "Syncing" : "Refresh: sync your library and followed artists", busy: refreshing, disabled: refreshing, onClick: handleRefresh }), settingsButton)
      )
    ),
    h(
      "div",
      { className: "rl-row rl-filters" },
      h(SearchBox, { value: mainSearchQuery, onChange: setMainSearchQuery, placeholder: mode === "artists" ? "Search artists…" : "Search albums or artists…" }),
      h(Select, { value: sortValue, label: "Sort", onChange: handleSort, options: sorts }),
      (mode === "albums" || mode === "discover") &&
        h(DateRangePicker, { range: dateRange, custom: customDates, years: mode === "albums" ? albumYears : discoverYears, onRange: handleDateRange, onCustom: handleCustomDates }),
      mode === "outdated" &&
        h(Segments, {
          options: RELEASE_TYPES.map((type) => [type, `${TYPE_NAMES[type]}s`, outdatedCounts[type] || 0]),
          isOn: (type) => outdatedTypes.includes(type),
          onToggle: toggleOutdatedType,
        }),
      mode === "outdated" &&
        h(Segments, {
          options: [["outdated", "Outdated", outdatedCounts.outdated || 0], ["unplayable", "Unplayable", outdatedCounts.unplayable || 0]],
          isOn: (kind) => outdatedKinds.includes(kind),
          onToggle: toggleOutdatedKind,
        }),
      mode === "outdated" &&
        h(
          Chip,
          {
            on: outdatedCountChanged,
            onClick: () =>
              setOutdatedCountChanged((prev) => {
                Spicetify.LocalStorage.set(STORAGE_OUTDATED_COUNT_CHANGED, String(!prev));
                return !prev;
              }),
            title: outdatedCountChanged ? "Show every flagged album" : "Show only albums whose new release has a different track count",
          },
          "Track count changed",
          h("span", { className: "rl-count" }, outdatedCounts.countChanged || 0)
        ),
      mode === "discover" &&
        h(Segments, {
          options: RELEASE_TYPES.map((type) => [type, `${TYPE_NAMES[type]}s`, discoverTypeCounts[type] || 0]),
          isOn: (type) => discoverTypes.includes(type),
          onToggle: toggleDiscoverType,
        }),
      mode === "discover" &&
        h(
          Chip,
          { on: discoverIncludeSaved, onClick: toggleDiscoverSaved, title: `${discoverIncludeSaved ? "Hide" : "Show"} releases already in Your Library` },
          h(Icon, { name: "check", size: 12 }),
          "In Library",
          h("span", { className: "rl-count" }, discoverTypeCounts.saved)
        ),
      mode === "discover" && hiddenArtists.length > 0 && h(HiddenChip, { on: showHidden, count: discoverTypeCounts.hidden, onToggle: toggleShowHidden }),
      h("span", { className: "rl-sub", role: "status" }, busy ? "" : countText)
    ),
    busy
      ? h(SkeletonGrid)
      : currentTotalCount === 0
      ? renderEmpty()
      : mode === "artists"
      ? h("div", { className: "rl-grid" }, visibleArtists.map((artist) => h(ArtistCard, { key: artist.uri || artist.id, artist, onClick: handleOpenArtist })))
      : mode === "albums"
      ? renderAlbums(visibleSavedAlbums, () => ({ isSaved: true, showSaved: false }))
      : mode === "outdated"
      ? h(
          "div",
          { className: "rl-grid" },
          visibleOutdated.map((album) => {
            const entry = loadHealth().get(album.uri);
            return entry && h(HealthCard, { key: album.uri, album, entry, successorSaved: Boolean(entry.successor && savedUriSet.has(entry.successor.uri)) });
          })
        )
      : renderAlbums(visibleDiscover, (album) => ({ isSaved: album.isSaved, onHideArtist: album.isHidden ? null : hideArtist })),
    !busy && renderEnd(),
    settingsWindow
  );
}

// ---------------------------------------------------------------------------
// Entry Point
// ---------------------------------------------------------------------------
function render() {
  return React.createElement(RandomLibraryApp);
}
