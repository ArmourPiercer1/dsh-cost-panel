window.__ModuleLoader__.load({ id: "dsh-cost-panel", factory: (require) => {
var module = { exports: {} }; var exports = module.exports;
"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// <define:import.meta.env>
var init_define_import_meta_env = __esm({
  "<define:import.meta.env>"() {
  }
});

// dsh-costp-css:/home/armourpiercer/projects/dsh-plugins/cost-panel/src/client/cost.css
var require_cost = __commonJS({
  "dsh-costp-css:/home/armourpiercer/projects/dsh-plugins/cost-panel/src/client/cost.css"(exports, module2) {
    init_define_import_meta_env();
    var cssText = "/*\n * dsh-cost-panel \u2014 plugin-owned styles. Global stylesheet (no CSS modules):\n * every class carries the dsh-costp- prefix so it cannot collide with the\n * shell or other plugin bundles. Injected once by the client bundle's\n * factory, like the shell's own plugin styles.\n */\n\n/* \u2500\u2500 header chip \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n\n.dsh-costp-root {\n  position: relative;\n}\n\n.dsh-costp-trigger {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n  min-height: 28px;\n  padding: 3px 8px;\n  border: 0;\n  border-radius: 6px;\n  background: transparent;\n  color: var(--dsw-alias-label-tertiary);\n  font-size: 12px;\n  font-variant-numeric: tabular-nums;\n  line-height: 18px;\n  cursor: pointer;\n}\n\n.dsh-costp-trigger:hover,\n.dsh-costp-trigger:focus-visible {\n  color: var(--dsw-alias-label-secondary);\n}\n\n.dsh-costp-triggerOpen {\n  background: var(--dsw-alias-fill-l2);\n  color: var(--dsw-alias-label-primary);\n}\n\n.dsh-costp-trigger svg {\n  transition: transform 120ms ease;\n}\n\n.dsh-costp-triggerOpen svg {\n  transform: rotate(180deg);\n}\n\n.dsh-costp-amount {\n  font-weight: 600;\n}\n\n/* \u2500\u2500 popover \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n\n/* The sheet is portaled to document.body and positioned fixed from the\n   chip's rect (top/left/maxHeight set inline by CostPanel): the\n   conversation root's overflow:hidden would clip an in-flow popover. */\n.dsh-costp-pop {\n  position: fixed;\n  z-index: 100;\n  box-sizing: border-box;\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n  width: 400px;\n  max-width: calc(100vw - 32px);\n  padding: 12px;\n  overflow: auto;\n  border: 1px solid var(--dsw-alias-border-l2);\n  border-radius: 12px;\n  background: var(--dsw-specific-menu);\n  --dsh-scrollbar-thumb: var(--dsw-alias-scrollbar-bg-l2);\n  --dsh-scrollbar-thumb-hover: var(--dsw-alias-scrollbar-hover-l2);\n  box-shadow: var(--dsw-shadow-lv3);\n  color: var(--dsw-alias-label-primary);\n  font-size: 12px;\n  line-height: 18px;\n}\n\n.dsh-costp-totalRow {\n  display: flex;\n  align-items: baseline;\n  gap: 8px;\n}\n\n.dsh-costp-totalUsd {\n  font-size: 20px;\n  font-weight: 700;\n  font-variant-numeric: tabular-nums;\n}\n\n.dsh-costp-totalSub {\n  color: var(--dsw-alias-label-tertiary);\n  font-size: 11px;\n}\n\n.dsh-costp-tokenRow {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 4px 12px;\n  color: var(--dsw-alias-label-secondary);\n  font-size: 11px;\n  font-variant-numeric: tabular-nums;\n}\n\n.dsh-costp-warn {\n  color: var(--dsw-alias-label-secondary);\n  background: var(--dsw-alias-fill-l2);\n  border-radius: 6px;\n  padding: 4px 8px;\n  font-size: 11px;\n}\n\n.dsh-costp-list {\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n  margin: 0;\n  padding: 0;\n  list-style: none;\n}\n\n.dsh-costp-providerRow {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  padding: 5px 6px;\n  border-radius: 7px;\n  font-size: 12px;\n}\n\n.dsh-costp-providerRow:hover {\n  background: var(--dsw-alias-fill-l2);\n}\n\n.dsh-costp-providerName {\n  flex: 1;\n  min-width: 0;\n  overflow: hidden;\n  font-weight: 600;\n  white-space: nowrap;\n  text-overflow: ellipsis;\n}\n\n.dsh-costp-usd {\n  flex: none;\n  color: var(--dsw-alias-label-primary);\n  font-variant-numeric: tabular-nums;\n}\n\n.dsh-costp-modelRow {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  padding: 3px 6px 3px 18px;\n  border-radius: 7px;\n  color: var(--dsw-alias-label-secondary);\n  font-size: 11px;\n}\n\n.dsh-costp-modelRow:hover {\n  background: var(--dsw-alias-fill-l2);\n}\n\n.dsh-costp-modelName {\n  flex: 1;\n  min-width: 0;\n  overflow: hidden;\n  font-family: var(--dsw-font-mono);\n  white-space: nowrap;\n  text-overflow: ellipsis;\n}\n\n.dsh-costp-modelTokens {\n  flex: none;\n  color: var(--dsw-alias-label-tertiary);\n  font-variant-numeric: tabular-nums;\n}\n\n.dsh-costp-badge {\n  flex: none;\n  padding: 0 5px;\n  border-radius: 4px;\n  background: var(--dsw-alias-fill-l2);\n  color: var(--dsw-alias-label-tertiary);\n  font-size: 10px;\n  line-height: 16px;\n}\n\n.dsh-costp-badgeWarn {\n  background: var(--dsw-alias-fill-l2);\n  color: var(--dsw-alias-label-secondary);\n}\n\n.dsh-costp-footer {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 4px 10px;\n  border-top: 1px solid var(--dsw-alias-border-l2);\n  padding-top: 8px;\n  color: var(--dsw-alias-label-tertiary);\n  font-size: 11px;\n}\n\n.dsh-costp-footerNote {\n  flex-basis: 100%;\n  color: var(--dsw-alias-label-tertiary);\n  font-size: 11px;\n}\n\n.dsh-costp-refresh {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n  margin-left: auto;\n  padding: 2px 8px;\n  border: 1px solid var(--dsw-alias-border-l2);\n  border-radius: 6px;\n  background: transparent;\n  color: var(--dsw-alias-label-secondary);\n  font-size: 11px;\n  line-height: 18px;\n  cursor: pointer;\n}\n\n.dsh-costp-refresh:hover,\n.dsh-costp-refresh:focus-visible {\n  color: var(--dsw-alias-label-primary);\n  border-color: var(--dsw-alias-label-tertiary);\n}\n\n.dsh-costp-refresh[disabled] {\n  opacity: 0.5;\n  cursor: default;\n}\n\n/* \u2500\u2500 settings card \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n\n.dsh-costp-card {\n  list-style: none;\n  border: 1px solid var(--dsw-alias-border-l2);\n  border-radius: 12px;\n  background: var(--dsw-alias-bg-layer-3);\n  transition: border-color .16s, background .16s;\n}\n\n.dsh-costp-card:hover {\n  border-color: var(--dsw-alias-label-dimmed);\n}\n\n.dsh-costp-cardOpen {\n  background: var(--dsw-alias-bg-layer-2);\n  border-color: var(--dsw-alias-label-dimmed);\n}\n\n.dsh-costp-cardUnavailable {\n  margin: 0;\n  padding: 14px 16px;\n  color: var(--dsw-alias-label-tertiary);\n  font-size: 13px;\n}\n\n.dsh-costp-cardHeader {\n  width: 100%;\n  appearance: none;\n  border: 0;\n  background: none;\n  font: inherit;\n  color: inherit;\n  text-align: left;\n  cursor: pointer;\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  padding: 14px 16px;\n  border-radius: 12px;\n}\n\n.dsh-costp-cardHeader:focus-visible {\n  outline: 2px solid var(--dsw-alias-brand-primary);\n  outline-offset: -2px;\n}\n\n.dsh-costp-cardHeadText {\n  flex: 1;\n  min-width: 0;\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n}\n\n.dsh-costp-cardTitle {\n  font-size: 15px;\n  font-weight: 600;\n  line-height: 1.4;\n  color: var(--dsw-alias-label-primary);\n}\n\n.dsh-costp-cardDesc {\n  color: var(--dsw-alias-label-tertiary);\n  font-size: 13px;\n  line-height: 1.4;\n}\n\n.dsh-costp-chevron {\n  flex: none;\n  color: var(--dsw-alias-label-tertiary);\n  transition: transform .16s ease;\n}\n\n.dsh-costp-chevronOpen {\n  transform: rotate(180deg);\n}\n\n.dsh-costp-cardBody {\n  display: flex;\n  flex-direction: column;\n  gap: 14px;\n  padding: 0 16px 16px;\n}\n\n.dsh-costp-cardActions {\n  display: flex;\n  align-items: center;\n  justify-content: flex-end;\n  gap: 8px;\n}\n\n.dsh-costp-dirty {\n  flex: none;\n  color: var(--dsw-alias-label-secondary);\n  font-size: 11px;\n}\n\n.dsh-costp-btn {\n  padding: 3px 12px;\n  border: 1px solid var(--dsw-alias-border-l2);\n  border-radius: 6px;\n  background: transparent;\n  color: var(--dsw-alias-label-secondary);\n  font-size: 12px;\n  line-height: 18px;\n  cursor: pointer;\n}\n\n.dsh-costp-btn:hover:not([disabled]),\n.dsh-costp-btn:focus-visible:not([disabled]) {\n  color: var(--dsw-alias-label-primary);\n  border-color: var(--dsw-alias-label-tertiary);\n}\n\n.dsh-costp-btn[disabled] {\n  opacity: 0.5;\n  cursor: default;\n}\n\n.dsh-costp-btnPrimary {\n  background: var(--dsw-alias-brand-primary);\n  border-color: var(--dsw-alias-brand-primary);\n  color: #fff;\n}\n\n.dsh-costp-btnPrimary:hover:not([disabled]) {\n  color: #fff;\n  border-color: var(--dsw-alias-brand-primary);\n  opacity: 0.9;\n}\n\n.dsh-costp-addRowBtn {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n  align-self: start;\n  padding: 3px 8px;\n  border: 1px dashed var(--dsw-alias-border-l2);\n  border-radius: 6px;\n  background: transparent;\n  color: var(--dsw-alias-label-secondary);\n  font-size: 11px;\n  line-height: 18px;\n  cursor: pointer;\n}\n\n.dsh-costp-addRowBtn:hover:not([disabled]),\n.dsh-costp-addRowBtn:focus-visible:not([disabled]) {\n  color: var(--dsw-alias-label-primary);\n  border-color: var(--dsw-alias-label-tertiary);\n}\n\n.dsh-costp-addRowBtn[disabled] {\n  opacity: 0.5;\n  cursor: default;\n}\n\n.dsh-costp-error {\n  color: var(--dsw-alias-label-error);\n  font-size: 11px;\n}\n\n.dsh-costp-field {\n  display: flex;\n  flex-direction: column;\n  gap: 3px;\n}\n\n.dsh-costp-fieldLabel {\n  color: var(--dsw-alias-label-secondary);\n  font-size: 11px;\n  font-weight: 600;\n}\n\n.dsh-costp-fieldHint {\n  color: var(--dsw-alias-label-tertiary);\n  font-size: 11px;\n}\n\n.dsh-costp-check {\n  display: flex;\n  align-items: flex-start;\n  gap: 8px;\n  color: var(--dsw-alias-label-primary);\n  font-size: 12px;\n}\n\n.dsh-costp-check input {\n  flex: none;\n  margin: 2px 0 0;\n  accent-color: var(--dsw-alias-brand-primary);\n}\n\n.dsh-costp-checkText {\n  display: flex;\n  flex-direction: column;\n  gap: 3px;\n}\n\n.dsh-costp-input {\n  box-sizing: border-box;\n  width: 100%;\n  padding: 4px 8px;\n  border: 1px solid var(--dsw-alias-border-l2);\n  border-radius: 6px;\n  background: var(--dsw-alias-bg-module-platform);\n  color: var(--dsw-alias-label-primary);\n  font-size: 12px;\n  line-height: 18px;\n}\n\n.dsh-costp-input:focus-visible {\n  outline: 1px solid var(--dsw-alias-brand-primary);\n  outline-offset: 0;\n}\n\n.dsh-costp-inputNarrow {\n  width: 96px;\n}\n\n/* price table */\n\n.dsh-costp-table {\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n}\n\n.dsh-costp-tableHead,\n.dsh-costp-tableRow {\n  display: grid;\n  grid-template-columns: minmax(100px, 1fr) minmax(130px, 1.3fr) repeat(4, minmax(64px, 1fr)) 28px;\n  align-items: center;\n  gap: 6px;\n}\n\n.dsh-costp-tableHead {\n  color: var(--dsw-alias-label-tertiary);\n  font-size: 10px;\n  text-transform: uppercase;\n  letter-spacing: 0.04em;\n  padding: 0 4px;\n}\n\n.dsh-costp-tableRow {\n  padding: 0 4px;\n  border-radius: 6px;\n}\n\n.dsh-costp-tableRow:hover {\n  background: var(--dsw-alias-fill-l2);\n}\n\n.dsh-costp-remove {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 24px;\n  height: 24px;\n  border: 0;\n  border-radius: 5px;\n  background: transparent;\n  color: var(--dsw-alias-label-tertiary);\n  cursor: pointer;\n}\n\n.dsh-costp-remove:hover:not([disabled]),\n.dsh-costp-remove:focus-visible:not([disabled]) {\n  color: var(--dsw-alias-label-error);\n  background: var(--dsw-alias-fill-l2);\n}\n\n.dsh-costp-remove[disabled] {\n  opacity: 0.4;\n  cursor: default;\n}\n\n.dsh-costp-unpriced {\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n}\n\n.dsh-costp-unpricedTitle {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  color: var(--dsw-alias-label-secondary);\n  font-size: 11px;\n  font-weight: 600;\n}\n\n.dsh-costp-unpricedList {\n  margin: 0;\n  padding: 0;\n  list-style: none;\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n}\n\n.dsh-costp-unpricedRow {\n  display: grid;\n  grid-template-columns: minmax(80px, 0.8fr) minmax(0, 1.6fr) auto;\n  align-items: center;\n  gap: 8px;\n  font-size: 11px;\n  color: var(--dsw-alias-label-secondary);\n}\n\n.dsh-costp-unpricedRow code {\n  font-family: var(--dsw-font-mono);\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.dsh-costp-unpricedTokens {\n  color: var(--dsw-alias-label-tertiary);\n  font-variant-numeric: tabular-nums;\n}\n\n/* \u2500\u2500 sidebar spend widget (sidebar.footer.action) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n\n/* Rail seat: the shell centers 36px control boxes 10px from the rail's left\n   edge, so the button matches that geometry instead of the wide column's. */\n.dsh-costp-sideRail {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 36px;\n  height: 36px;\n  border: 0;\n  border-radius: 8px;\n  background: transparent;\n  color: var(--dsw-alias-label-tertiary);\n  font-size: 14px;\n  font-weight: 700;\n  line-height: 1;\n  cursor: pointer;\n}\n\n.dsh-costp-sideRail:hover,\n.dsh-costp-sideRail:focus-visible {\n  background: var(--dsw-alias-fill-l2);\n  color: var(--dsw-alias-label-primary);\n  outline: none;\n}\n\n/* Collapsed-by-default seat: one line \u2014 cost, the window's label, amount. */\n.dsh-costp-sideCollapsed {\n  box-sizing: border-box;\n  display: flex;\n  align-items: baseline;\n  gap: 6px;\n  width: 100%;\n  padding: 6px 10px;\n  border: 1px solid var(--dsw-alias-border-l2);\n  border-radius: 10px;\n  background: var(--dsw-alias-bg-layer-2);\n  color: var(--dsw-alias-label-primary);\n  font-size: 12px;\n  line-height: 18px;\n  text-align: left;\n  cursor: pointer;\n}\n\n.dsh-costp-sideCollapsed:hover,\n.dsh-costp-sideCollapsed:focus-visible {\n  border-color: var(--dsw-alias-brand-primary);\n  outline: none;\n}\n\n.dsh-costp-sideCost {\n  flex: 0 0 auto;\n  color: var(--dsw-alias-label-tertiary);\n  font-size: 11px;\n}\n\n.dsh-costp-sideLabel {\n  color: var(--dsw-alias-label-secondary);\n  font-size: 11px;\n  white-space: nowrap;\n}\n\n.dsh-costp-sideAmount {\n  margin-left: auto;\n  font-weight: 700;\n  font-variant-numeric: tabular-nums;\n}\n\n/* Wide seat: a compact time-filtered total panel above the settings row. */\n.dsh-costp-side {\n  box-sizing: border-box;\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n  width: 100%;\n  padding: 8px 10px;\n  border: 1px solid var(--dsw-alias-border-l2);\n  border-radius: 10px;\n  background: var(--dsw-alias-bg-layer-2);\n  color: var(--dsw-alias-label-primary);\n  font-size: 12px;\n  line-height: 18px;\n}\n\n.dsh-costp-sideHead {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n}\n\n.dsh-costp-sideTitle {\n  color: var(--dsw-alias-label-secondary);\n  font-size: 11px;\n  font-weight: 600;\n}\n\n.dsh-costp-sideCollapseBtn {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 20px;\n  height: 20px;\n  padding: 0;\n  border: 0;\n  border-radius: 4px;\n  background: transparent;\n  color: var(--dsw-alias-label-tertiary);\n  cursor: pointer;\n}\n\n.dsh-costp-sideCollapseBtn:hover,\n.dsh-costp-sideCollapseBtn:focus-visible {\n  background: var(--dsw-alias-fill-l2);\n  color: var(--dsw-alias-label-primary);\n  outline: none;\n}\n\n.dsh-costp-sidePresetRow {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 4px;\n}\n\n.dsh-costp-sidePresetLabel {\n  margin-right: 2px;\n  color: var(--dsw-alias-label-tertiary);\n  font-size: 10px;\n  line-height: 14px;\n}\n\n.dsh-costp-sidePreset {\n  padding: 1px 8px;\n  border: 1px solid var(--dsw-alias-border-l2);\n  border-radius: 999px;\n  background: transparent;\n  color: var(--dsw-alias-label-secondary);\n  font-size: 11px;\n  line-height: 16px;\n  cursor: pointer;\n}\n\n.dsh-costp-sidePreset:hover,\n.dsh-costp-sidePreset:focus-visible {\n  color: var(--dsw-alias-label-primary);\n  outline: none;\n}\n\n.dsh-costp-sidePresetActive,\n.dsh-costp-sidePresetActive:hover,\n.dsh-costp-sidePresetActive:focus-visible {\n  border-color: var(--dsw-alias-brand-primary);\n  background: var(--dsw-alias-fill-l2);\n  color: var(--dsw-alias-brand-primary);\n  outline: none;\n}\n\n.dsh-costp-sideRange {\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n}\n\n.dsh-costp-sideDateRow {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n}\n\n.dsh-costp-sideDateLabel {\n  flex: 0 0 auto;\n  color: var(--dsw-alias-label-tertiary);\n  font-size: 10px;\n  line-height: 14px;\n}\n\n/* The SegmentedDate input: three digit boxes (year / month / day). */\n.dsh-costp-sideSegs {\n  display: flex;\n  gap: 2px;\n}\n\n.dsh-costp-sideSeg {\n  box-sizing: border-box;\n  width: 1.8em;\n  padding: 2px 0;\n  border: 1px solid var(--dsw-alias-border-l2);\n  border-radius: 6px;\n  background: var(--dsw-alias-bg-module-platform);\n  color: var(--dsw-alias-label-primary);\n  font-size: 11px;\n  line-height: 16px;\n  font-variant-numeric: tabular-nums;\n  text-align: center;\n}\n\n.dsh-costp-sideSeg:focus-visible {\n  outline: 1px solid var(--dsw-alias-brand-primary);\n  outline-offset: 0;\n}\n\n.dsh-costp-sideSegYear {\n  width: 3.6em;\n}\n\n.dsh-costp-sideSegMonth {\n  width: 1.8em;\n}\n\n.dsh-costp-sideTotal {\n  font-size: 16px;\n  font-weight: 700;\n  font-variant-numeric: tabular-nums;\n}\n\n.dsh-costp-sideMeta {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 2px 10px;\n  color: var(--dsw-alias-label-secondary);\n  font-size: 11px;\n  font-variant-numeric: tabular-nums;\n}\n";
    var tagId = "dsh-cost-panel/cost.css";
    if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]") === null) {
      const tag = document.createElement("style");
      tag.dataset.plugin = "dsh-cost-panel";
      tag.dataset.pluginCss = tagId;
      tag.textContent = cssText;
      document.head.appendChild(tag);
    }
    var classes = { "root": "dsh-costp-root", "trigger": "dsh-costp-trigger", "triggerOpen": "dsh-costp-triggerOpen", "amount": "dsh-costp-amount", "pop": "dsh-costp-pop", "totalRow": "dsh-costp-totalRow", "totalUsd": "dsh-costp-totalUsd", "totalSub": "dsh-costp-totalSub", "tokenRow": "dsh-costp-tokenRow", "warn": "dsh-costp-warn", "list": "dsh-costp-list", "providerRow": "dsh-costp-providerRow", "providerName": "dsh-costp-providerName", "usd": "dsh-costp-usd", "modelRow": "dsh-costp-modelRow", "modelName": "dsh-costp-modelName", "modelTokens": "dsh-costp-modelTokens", "badge": "dsh-costp-badge", "badgeWarn": "dsh-costp-badgeWarn", "footer": "dsh-costp-footer", "footerNote": "dsh-costp-footerNote", "refresh": "dsh-costp-refresh", "card": "dsh-costp-card", "cardOpen": "dsh-costp-cardOpen", "cardUnavailable": "dsh-costp-cardUnavailable", "cardHeader": "dsh-costp-cardHeader", "cardHeadText": "dsh-costp-cardHeadText", "cardTitle": "dsh-costp-cardTitle", "cardDesc": "dsh-costp-cardDesc", "chevron": "dsh-costp-chevron", "chevronOpen": "dsh-costp-chevronOpen", "cardBody": "dsh-costp-cardBody", "cardActions": "dsh-costp-cardActions", "dirty": "dsh-costp-dirty", "btn": "dsh-costp-btn", "btnPrimary": "dsh-costp-btnPrimary", "addRowBtn": "dsh-costp-addRowBtn", "error": "dsh-costp-error", "field": "dsh-costp-field", "fieldLabel": "dsh-costp-fieldLabel", "fieldHint": "dsh-costp-fieldHint", "check": "dsh-costp-check", "checkText": "dsh-costp-checkText", "input": "dsh-costp-input", "inputNarrow": "dsh-costp-inputNarrow", "table": "dsh-costp-table", "tableHead": "dsh-costp-tableHead", "tableRow": "dsh-costp-tableRow", "remove": "dsh-costp-remove", "unpriced": "dsh-costp-unpriced", "unpricedTitle": "dsh-costp-unpricedTitle", "unpricedList": "dsh-costp-unpricedList", "unpricedRow": "dsh-costp-unpricedRow", "unpricedTokens": "dsh-costp-unpricedTokens", "sideRail": "dsh-costp-sideRail", "sideCollapsed": "dsh-costp-sideCollapsed", "sideCost": "dsh-costp-sideCost", "sideLabel": "dsh-costp-sideLabel", "sideAmount": "dsh-costp-sideAmount", "side": "dsh-costp-side", "sideHead": "dsh-costp-sideHead", "sideTitle": "dsh-costp-sideTitle", "sideCollapseBtn": "dsh-costp-sideCollapseBtn", "sidePresetRow": "dsh-costp-sidePresetRow", "sidePresetLabel": "dsh-costp-sidePresetLabel", "sidePreset": "dsh-costp-sidePreset", "sidePresetActive": "dsh-costp-sidePresetActive", "sideRange": "dsh-costp-sideRange", "sideDateRow": "dsh-costp-sideDateRow", "sideDateLabel": "dsh-costp-sideDateLabel", "sideSegs": "dsh-costp-sideSegs", "sideSeg": "dsh-costp-sideSeg", "sideSegYear": "dsh-costp-sideSegYear", "sideSegMonth": "dsh-costp-sideSegMonth", "sideTotal": "dsh-costp-sideTotal", "sideMeta": "dsh-costp-sideMeta" };
    module2.exports = classes;
    module2.exports.default = classes;
  }
});

// src/client/index.ts
var index_exports = {};
__export(index_exports, {
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(index_exports);
init_define_import_meta_env();

// src/client/CostCard.tsx
init_define_import_meta_env();
var import_react = require("react");
var import_dsh_client_ui_primitives = require("@deepseek-ai/dsh-client-ui-primitives");
var import_client = require("@deepseek-ai/dsh-client-runtime/client");

// src/client/locales.ts
init_define_import_meta_env();
var NS = "costPanel";
var en = {
  title: "API spend",
  chipUnknown: "?",
  chipEmpty: "$0",
  total: "Total",
  requests: "{requests} requests",
  tokensIn: "{tokens} in",
  tokensOut: "{tokens} out",
  cache: "{tokens} cache",
  unpricedModels: "{count} model(s) without a price",
  unpricedTokens: "{tokens} unbilled tokens",
  noSpend: "No spend recorded yet",
  scanning: "Scanning session history\u2026",
  lastScan: "scanned {when} ago",
  autoPricesFresh: "prices fetched {when} ago",
  autoPricesStale: "prices fetched {when} ago (stale)",
  autoPricesOff: "auto-fetch off",
  autoPricesNone: "no prices fetched yet",
  probeFailed: "{provider}: probe failed",
  probeNoPricing: "{provider}: listing has no pricing",
  refreshPrices: "Re-fetch prices",
  priceSourceUser: "user",
  priceSourceAuto: "auto",
  priceMissing: "no price",
  cardTitle: "Cost panel",
  cardDescription: "How the plugin bills your session history, and which prices it uses.",
  autoFetchLabel: "Fetch prices from providers",
  autoFetchHint: "Probes each configured model endpoint\u2019s /models listing and bills whatever pricing it carries (e.g. OpenRouter). Endpoints without pricing fall back to the table below.",
  ttlLabel: "Price freshness (hours)",
  ttlHint: "How long a fetched listing stays fresh before the next probe. Blank uses the default (24).",
  pricesLabel: "Price table",
  pricesHint: "USD per 1M tokens. A blank provider matches a bare model id on any provider; otherwise provider/model must match exactly. Entries here win over fetched prices.",
  providerLabel: "Provider",
  providerPlaceholder: "any",
  modelLabel: "Model",
  modelPlaceholder: "model id",
  emptyTable: "No rows yet \u2014 add one to price a model by hand.",
  inputLabel: "input",
  outputLabel: "output",
  cacheReadLabel: "cache read",
  cacheWriteLabel: "cache write",
  addRow: "Add row",
  removeRow: "Remove",
  save: "Save",
  discard: "Discard",
  saving: "Saving\u2026",
  saved: "Saved",
  saveFailed: "Save refused \u2014 check the values",
  unsaved: "unsaved changes",
  expand: "Expand",
  collapse: "Collapse",
  readOnly: "This deployment stores settings read-only.",
  units: "USD / 1M tokens",
  unpricedUsageTitle: "Models with usage but no price",
  unpricedUsageHint: "These rows are counted in tokens but not in dollars.",
  noUsageYet: "No priced usage yet",
  cardUnavailable: "The host does not serve the cost-panel section",
  saveInvalid: "Fix the invalid price entries before saving",
  sideTitle: "Spend by time",
  sideCost: "Cost:",
  sideDuration: "Collapsed shows",
  sidePreset1d: "1 day",
  sidePreset7d: "7 days",
  sidePreset30d: "30 days",
  sidePresetMonth: "This month",
  sidePresetAll: "All time",
  sideFrom: "From",
  sideTo: "To",
  sideYear: "year",
  sideMonth: "month",
  sideDay: "day",
  sideSessions: "{count} sessions"
};
var zh = {
  title: "API \u652F\u51FA",
  chipUnknown: "?",
  chipEmpty: "$0",
  total: "\u603B\u8BA1",
  requests: "{requests} \u6B21\u8BF7\u6C42",
  tokensIn: "\u8F93\u5165 {tokens}",
  tokensOut: "\u8F93\u51FA {tokens}",
  cache: "\u7F13\u5B58 {tokens}",
  unpricedModels: "{count} \u4E2A\u6A21\u578B\u672A\u914D\u7F6E\u4EF7\u683C",
  unpricedTokens: "{tokens} \u672A\u8BA1\u4EF7 token",
  noSpend: "\u6682\u65E0\u652F\u51FA\u8BB0\u5F55",
  scanning: "\u6B63\u5728\u626B\u63CF\u4F1A\u8BDD\u5386\u53F2\u2026",
  lastScan: "{when} \u524D\u5B8C\u6210\u626B\u63CF",
  autoPricesFresh: "\u4EF7\u683C\u83B7\u53D6\u4E8E {when} \u524D",
  autoPricesStale: "\u4EF7\u683C\u83B7\u53D6\u4E8E {when} \u524D\uFF08\u5DF2\u8FC7\u671F\uFF09",
  autoPricesOff: "\u81EA\u52A8\u83B7\u53D6\u5DF2\u5173\u95ED",
  autoPricesNone: "\u5C1A\u672A\u83B7\u53D6\u5230\u4EF7\u683C",
  probeFailed: "{provider}\uFF1A\u63A2\u6D4B\u5931\u8D25",
  probeNoPricing: "{provider}\uFF1A\u5217\u8868\u65E0\u4EF7\u683C\u4FE1\u606F",
  refreshPrices: "\u91CD\u65B0\u83B7\u53D6\u4EF7\u683C",
  priceSourceUser: "\u624B\u52A8",
  priceSourceAuto: "\u81EA\u52A8",
  priceMissing: "\u65E0\u4EF7\u683C",
  cardTitle: "\u8D39\u7528\u9762\u677F",
  cardDescription: "\u63A7\u5236\u63D2\u4EF6\u5982\u4F55\u4E3A\u4F1A\u8BDD\u5386\u53F2\u8BA1\u4EF7\uFF0C\u4EE5\u53CA\u4F7F\u7528\u54EA\u4E9B\u4EF7\u683C\u3002",
  autoFetchLabel: "\u5411\u670D\u52A1\u5546\u81EA\u52A8\u83B7\u53D6\u4EF7\u683C",
  autoFetchHint: "\u63A2\u6D4B\u6BCF\u4E2A\u5DF2\u914D\u7F6E\u6A21\u578B\u7AEF\u70B9\u7684 /models \u5217\u8868\uFF0C\u91C7\u7528\u5176\u4E2D\u643A\u5E26\u7684\u4EF7\u683C\u4FE1\u606F\uFF08\u5982 OpenRouter\uFF09\u3002\u65E0\u4EF7\u683C\u7684\u7AEF\u70B9\u56DE\u9000\u5230\u4E0B\u65B9\u624B\u52A8\u4EF7\u683C\u8868\u3002",
  ttlLabel: "\u4EF7\u683C\u6709\u6548\u671F\uFF08\u5C0F\u65F6\uFF09",
  ttlHint: "\u83B7\u53D6\u5230\u7684\u4EF7\u683C\u5217\u8868\u4FDD\u6301\u6709\u6548\u591A\u4E45\uFF0C\u4E4B\u540E\u91CD\u65B0\u63A2\u6D4B\u3002\u7559\u7A7A\u4F7F\u7528\u9ED8\u8BA4\u503C\uFF0824\uFF09\u3002",
  pricesLabel: "\u4EF7\u683C\u8868",
  pricesHint: "\u6BCF\u767E\u4E07 token \u7F8E\u5143\u3002\u4F9B\u5E94\u5546\u7559\u7A7A\u5339\u914D\u4EFB\u610F\u4F9B\u5E94\u5546\u4E0B\u7684\u88F8\u6A21\u578B id\uFF0C\u5426\u5219\u6309 provider/model \u7CBE\u786E\u5339\u914D\u3002\u6B64\u5904\u6761\u76EE\u4F18\u5148\u4E8E\u81EA\u52A8\u83B7\u53D6\u7684\u4EF7\u683C\u3002",
  providerLabel: "\u4F9B\u5E94\u5546",
  providerPlaceholder: "\u4EFB\u610F",
  modelLabel: "\u6A21\u578B",
  modelPlaceholder: "\u6A21\u578B id",
  emptyTable: "\u5C1A\u65E0\u6761\u76EE\u2014\u2014\u6DFB\u52A0\u4E00\u884C\u53EF\u624B\u52A8\u4E3A\u6A21\u578B\u5B9A\u4EF7\u3002",
  inputLabel: "\u8F93\u5165",
  outputLabel: "\u8F93\u51FA",
  cacheReadLabel: "\u7F13\u5B58\u8BFB",
  cacheWriteLabel: "\u7F13\u5B58\u5199",
  addRow: "\u6DFB\u52A0\u884C",
  removeRow: "\u5220\u9664",
  save: "\u4FDD\u5B58",
  discard: "\u653E\u5F03",
  saving: "\u4FDD\u5B58\u4E2D\u2026",
  saved: "\u5DF2\u4FDD\u5B58",
  saveFailed: "\u4FDD\u5B58\u88AB\u62D2\u7EDD\u2014\u2014\u8BF7\u68C0\u67E5\u53D6\u503C",
  unsaved: "\u6709\u672A\u4FDD\u5B58\u7684\u4FEE\u6539",
  expand: "\u5C55\u5F00",
  collapse: "\u6536\u8D77",
  readOnly: "\u6B64\u90E8\u7F72\u7684\u8BBE\u7F6E\u5B58\u50A8\u4E3A\u53EA\u8BFB\u3002",
  units: "USD / \u767E\u4E07 token",
  unpricedUsageTitle: "\u6709\u7528\u91CF\u4F46\u672A\u914D\u7F6E\u4EF7\u683C\u7684\u6A21\u578B",
  unpricedUsageHint: "\u8FD9\u4E9B\u6761\u76EE\u8BA1\u5165 token\uFF0C\u4E0D\u8BA1\u5165\u91D1\u989D\u3002",
  noUsageYet: "\u6682\u65E0\u5DF2\u8BA1\u4EF7\u7684\u7528\u91CF",
  cardUnavailable: "\u5BBF\u4E3B\u672A\u63D0\u4F9B cost-panel \u914D\u7F6E\u6BB5",
  saveInvalid: "\u8BF7\u4FEE\u6B63\u65E0\u6548\u7684\u4EF7\u683C\u6761\u76EE\u540E\u518D\u4FDD\u5B58",
  sideTitle: "\u6309\u65F6\u95F4\u7EDF\u8BA1\u5F00\u9500",
  sideCost: "\u8D39\u7528\uFF1A",
  sideDuration: "\u6298\u53E0\u540E\u663E\u793A\u65F6\u957F",
  sidePreset1d: "1\u5929",
  sidePreset7d: "7\u5929",
  sidePreset30d: "30\u5929",
  sidePresetMonth: "\u5F53\u6708",
  sidePresetAll: "\u5168\u90E8",
  sideFrom: "\u4ECE",
  sideTo: "\u5230",
  sideYear: "\u5E74",
  sideMonth: "\u6708",
  sideDay: "\u65E5",
  sideSessions: "{count} \u4E2A\u4F1A\u8BDD"
};

// src/client/report.ts
init_define_import_meta_env();
var REPORT_PATH = "/cost-panel/report";
var REFETCH_PATH = "/cost-panel/refetch";
async function fetchReport(signal, window2) {
  let path = REPORT_PATH;
  const params = new URLSearchParams();
  if (window2?.from !== void 0) params.set("from", String(window2.from));
  if (window2?.to !== void 0) params.set("to", String(window2.to));
  const query = params.toString();
  if (query !== "") path += `?${query}`;
  const response = await fetch(path, { signal, headers: { accept: "application/json" } });
  if (!response.ok) throw new Error(`report fetch failed: HTTP ${response.status}`);
  return await response.json();
}
async function requestRefetch(signal) {
  const response = await fetch(REFETCH_PATH, {
    method: "POST",
    signal,
    headers: { "content-type": "application/json" },
    body: "{}"
  });
  if (!response.ok) throw new Error(`refetch failed: HTTP ${response.status}`);
  return await response.json();
}
function formatUsd(usd) {
  if (!Number.isFinite(usd)) return "$0";
  if (usd === 0) return "$0";
  if (usd >= 1e3) return `$${(usd / 1e3).toFixed(2)}k`;
  if (usd >= 1) return `$${usd.toFixed(2)}`;
  return `$${usd.toFixed(4)}`;
}
function formatTokens(tokens) {
  if (tokens >= 1e6) return `${(tokens / 1e6).toFixed(1)}M`;
  if (tokens >= 1e3) return `${(tokens / 1e3).toFixed(1)}k`;
  return String(tokens);
}
function timeAgo(at, now) {
  if (at === null) return "";
  const seconds = Math.max(0, Math.floor((now - at) / 1e3));
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 48) return `${hours}h`;
  return `${Math.floor(hours / 24)}d`;
}

// src/client/CostCard.tsx
var import_cost = __toESM(require_cost(), 1);
var import_jsx_runtime = require("react/jsx-runtime");
var nextRowId = 1;
var TTL_MIN = 1;
var TTL_MAX = 24 * 30;
var UNPRICED_POLL_MS = 6e4;
var CostCardController = class {
  /**
   * @param scope - the bound settings scope for the `cost-panel` namespace.
   */
  constructor(scope) {
    this.scope = scope;
    this.store = (0, import_client.createSnapshotStore)(this.project());
    scope.subscribe(() => {
      this.publish();
    });
    void this.loadUnpriced();
    setInterval(() => {
      void this.loadUnpriced();
    }, UNPRICED_POLL_MS);
  }
  store;
  draftAutoFetch = null;
  draftTtl = null;
  draftRows = null;
  saving = false;
  failed = false;
  unpriced = [];
  reportLoaded = false;
  /**
   * Build the face the card's slot registration injects.
   * @returns the card's snapshot and its staging actions.
   */
  inject() {
    return {
      hooks: { costCard: this.store },
      setAutoFetch: (value) => {
        this.setAutoFetch(value);
      },
      editTtl: (text) => {
        this.editTtl(text);
      },
      addRow: () => {
        this.addRow();
      },
      removeRow: (index) => {
        this.removeRow(index);
      },
      editRow: (index, field, text) => {
        this.editRow(index, field, text);
      },
      save: () => {
        void this.save();
      },
      discard: () => {
        this.discard();
      }
    };
  }
  /** Stage the auto-fetch switch. */
  setAutoFetch(value) {
    this.draftAutoFetch = value;
    this.failed = false;
    this.publish();
  }
  /** Stage the freshness draft. */
  editTtl(text) {
    this.draftTtl = text;
    this.failed = false;
    this.publish();
  }
  /** Stage a new empty row at the end of the table. */
  addRow() {
    this.stageRows(this.currentRows().concat({
      id: nextRowId++,
      provider: "",
      model: "",
      input: "",
      output: "",
      cacheRead: "",
      cacheWrite: ""
    }));
  }
  /** Stage the removal of one row. */
  removeRow(index) {
    this.stageRows(this.currentRows().filter((_row, i) => i !== index));
  }
  /** Stage one cell of one row. */
  editRow(index, field, text) {
    this.stageRows(this.currentRows().map((row, i) => i === index ? { ...row, [field]: text } : row));
  }
  /** Replace the whole table draft and publish. */
  stageRows(rows) {
    this.draftRows = rows;
    this.failed = false;
    this.publish();
  }
  /** Drop every staged edit, or nothing when the form already settles. */
  discard() {
    if (this.draftAutoFetch === null && this.draftTtl === null && this.draftRows === null && !this.failed) return;
    this.draftAutoFetch = null;
    this.draftTtl = null;
    this.draftRows = null;
    this.failed = false;
    this.publish();
  }
  /**
   * Write every staged edit, then re-seed from what the Host accepted.
   *
   * The Host is the only authority on whether a value was accepted — its
   * validators own the constraints the card only previews — so the outcome is
   * read back from the section rather than predicted here. A save that did not
   * land keeps its drafts, so the user can correct them instead of retyping.
   * @returns settlement after every write and the read-back.
   */
  async save() {
    if (this.saving) return;
    const snapshot = this.scope.getSnapshot();
    if (snapshot.status !== "ready" || snapshot.value === void 0) return;
    const value = snapshot.value;
    const ttl = this.draftTtl ?? String(value.autoFetchTtlHours);
    const rows = this.draftRows ?? rowsFromPrices(value.prices);
    if (ttlInvalid(ttl) || rowsInvalid(rows)) return;
    const map = rowsToMap(rows);
    const nextAutoFetch = this.draftAutoFetch ?? value.autoFetch;
    const nextTtl = ttl.trim() === "" ? null : Number(ttl.trim());
    const writes = [];
    if (nextAutoFetch !== value.autoFetch) {
      writes.push(async () => {
        await this.scope.set("autoFetch", nextAutoFetch);
        return this.scope.getSnapshot().value?.autoFetch === nextAutoFetch;
      });
    }
    if (nextTtl === null) {
      if (userLayerHas(snapshot, "autoFetchTtlHours")) {
        writes.push(async () => {
          await this.scope.unset("autoFetchTtlHours");
          return !userLayerHas(this.scope.getSnapshot(), "autoFetchTtlHours");
        });
      }
    } else if (nextTtl !== value.autoFetchTtlHours) {
      writes.push(async () => {
        await this.scope.set("autoFetchTtlHours", nextTtl);
        return this.scope.getSnapshot().value?.autoFetchTtlHours === nextTtl;
      });
    }
    if (!sameJson(map, value.prices)) {
      writes.push(async () => {
        await this.scope.set("prices", map);
        return sameJson(this.scope.getSnapshot().value?.prices ?? {}, map);
      });
    }
    if (writes.length === 0) {
      this.discard();
      return;
    }
    this.saving = true;
    this.failed = false;
    this.publish();
    let landed = true;
    for (const write of writes) {
      let accepted = false;
      try {
        accepted = await write();
      } catch {
      }
      landed = landed && accepted;
    }
    if (landed) {
      this.draftAutoFetch = null;
      this.draftTtl = null;
      this.draftRows = null;
    }
    this.saving = false;
    this.failed = !landed;
    this.publish();
  }
  /** Re-seed the unpriced-usage hint from the host report route. */
  async loadUnpriced() {
    try {
      const report = await fetchReport();
      const next = report.unpriced.map((row) => ({
        provider: row.provider,
        model: row.model,
        tokens: row.usage.input + row.usage.output + row.usage.cacheRead + row.usage.cacheWrite
      }));
      if (this.reportLoaded && sameJson(next, this.unpriced)) return;
      this.unpriced = next;
      this.reportLoaded = true;
    } catch {
      return;
    }
    this.publish();
  }
  /** Publish a projection of the form, rebuilt from the scope and the drafts. */
  publish() {
    this.store.set(this.project());
  }
  /** Build the card's state from the scope's current read and the staged drafts. */
  project() {
    const snapshot = this.scope.getSnapshot();
    const value = snapshot.value;
    const ttl = this.draftTtl ?? (value !== void 0 ? String(value.autoFetchTtlHours) : "");
    const rows = this.draftRows ?? (value !== void 0 ? rowsFromPrices(value.prices) : []);
    return {
      available: snapshot.status === "ready",
      writable: snapshot.writable,
      autoFetch: this.draftAutoFetch ?? value?.autoFetch ?? true,
      ttl,
      rows,
      dirty: this.draftAutoFetch !== null || this.draftTtl !== null || this.draftRows !== null,
      invalid: ttlInvalid(ttl) || rowsInvalid(rows),
      saving: this.saving,
      failed: this.failed,
      unpriced: this.unpriced,
      reportLoaded: this.reportLoaded
    };
  }
  /** The rows the row actions stage on top of: the draft, or the section's. */
  currentRows() {
    return this.draftRows ?? rowsFromPrices(this.scope.getSnapshot().value?.prices ?? {});
  }
};
function CostCard(props) {
  const { t } = props;
  const state = props.useCostCard((snapshot) => snapshot);
  const [open, setOpen] = (0, import_react.useState)(true);
  if (!state.available) {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { className: import_cost.default.card, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: import_cost.default.cardUnavailable, role: "status", children: t("cardUnavailable") }) });
  }
  const disabled = !state.writable;
  const saveBlocked = !state.dirty || state.invalid || state.saving;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { className: open ? `${import_cost.default.card} ${import_cost.default.cardOpen}` : import_cost.default.card, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
      "button",
      {
        type: "button",
        className: import_cost.default.cardHeader,
        "aria-expanded": open,
        "aria-label": `${t(open ? "collapse" : "expand")}: ${t("cardTitle")}`,
        onClick: () => {
          setOpen((current) => !current);
        },
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: import_cost.default.cardHeadText, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: import_cost.default.cardTitle, children: t("cardTitle") }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: import_cost.default.cardDesc, children: t("cardDescription") })
          ] }),
          state.dirty ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: import_cost.default.dirty, children: t("unsaved") }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_dsh_client_ui_primitives.IconChevronDownOutline14, { className: open ? `${import_cost.default.chevron} ${import_cost.default.chevronOpen}` : import_cost.default.chevron })
        ]
      }
    ),
    open ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: import_cost.default.cardBody, children: [
      !state.writable ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: import_cost.default.error, role: "status", children: t("readOnly") }) : null,
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: import_cost.default.check, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "input",
          {
            type: "checkbox",
            checked: state.autoFetch,
            disabled,
            onChange: (event) => {
              props.setAutoFetch(event.target.checked);
            }
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: import_cost.default.checkText, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: import_cost.default.fieldLabel, children: t("autoFetchLabel") }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: import_cost.default.fieldHint, children: t("autoFetchHint") })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: import_cost.default.field, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { className: import_cost.default.fieldLabel, htmlFor: "dsh-costp-ttl", children: t("ttlLabel") }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "input",
          {
            id: "dsh-costp-ttl",
            className: `${import_cost.default.input} ${import_cost.default.inputNarrow}`,
            inputMode: "decimal",
            value: state.ttl,
            disabled,
            onChange: (event) => {
              props.editTtl(event.target.value);
            }
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: import_cost.default.fieldHint, children: t("ttlHint") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: import_cost.default.field, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: import_cost.default.fieldLabel, children: t("pricesLabel") }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: import_cost.default.fieldHint, children: [
          t("pricesHint"),
          " ",
          t("units")
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: import_cost.default.table, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: import_cost.default.tableHead, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("providerLabel") }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("modelLabel") }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("inputLabel") }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("outputLabel") }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("cacheReadLabel") }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("cacheWriteLabel") }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {})
          ] }),
          state.rows.map((row, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: import_cost.default.tableRow, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "input",
              {
                className: import_cost.default.input,
                placeholder: t("providerPlaceholder"),
                value: row.provider,
                disabled,
                "aria-label": t("providerLabel"),
                onChange: (event) => {
                  props.editRow(index, "provider", event.target.value);
                }
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "input",
              {
                className: import_cost.default.input,
                placeholder: t("modelPlaceholder"),
                value: row.model,
                disabled,
                "aria-label": t("modelLabel"),
                onChange: (event) => {
                  props.editRow(index, "model", event.target.value);
                }
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "input",
              {
                className: import_cost.default.input,
                inputMode: "decimal",
                value: row.input,
                disabled,
                "aria-label": t("inputLabel"),
                onChange: (event) => {
                  props.editRow(index, "input", event.target.value);
                }
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "input",
              {
                className: import_cost.default.input,
                inputMode: "decimal",
                value: row.output,
                disabled,
                "aria-label": t("outputLabel"),
                onChange: (event) => {
                  props.editRow(index, "output", event.target.value);
                }
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "input",
              {
                className: import_cost.default.input,
                inputMode: "decimal",
                value: row.cacheRead,
                disabled,
                "aria-label": t("cacheReadLabel"),
                onChange: (event) => {
                  props.editRow(index, "cacheRead", event.target.value);
                }
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "input",
              {
                className: import_cost.default.input,
                inputMode: "decimal",
                value: row.cacheWrite,
                disabled,
                "aria-label": t("cacheWriteLabel"),
                onChange: (event) => {
                  props.editRow(index, "cacheWrite", event.target.value);
                }
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "button",
              {
                type: "button",
                className: import_cost.default.remove,
                disabled,
                "aria-label": t("removeRow"),
                title: t("removeRow"),
                onClick: () => {
                  props.removeRow(index);
                },
                children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_dsh_client_ui_primitives.IconTrashOutline16, {})
              }
            )
          ] }, row.id)),
          state.rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: import_cost.default.fieldHint, children: t("emptyTable") }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
            "button",
            {
              type: "button",
              className: import_cost.default.addRowBtn,
              disabled,
              onClick: () => {
                props.addRow();
              },
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_dsh_client_ui_primitives.IconPlusOutline16, {}),
                t("addRow")
              ]
            }
          )
        ] })
      ] }),
      state.reportLoaded && state.unpriced.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: import_cost.default.unpriced, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: import_cost.default.unpricedTitle, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_dsh_client_ui_primitives.IconWarningOutline16, {}),
          t("unpricedUsageTitle")
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: import_cost.default.fieldHint, children: t("unpricedUsageHint") }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { className: import_cost.default.unpricedList, children: state.unpriced.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { className: import_cost.default.unpricedRow, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { title: `${row.provider}/${row.model}`, children: row.provider }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { title: `${row.provider}/${row.model}`, children: row.model }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: import_cost.default.unpricedTokens, children: formatTokens(row.tokens) })
        ] }, `${row.provider}/${row.model}`)) })
      ] }) : null,
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: import_cost.default.cardActions, children: [
        state.invalid ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: import_cost.default.error, role: "status", children: t("saveInvalid") }) : null,
        state.failed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: import_cost.default.error, role: "status", children: t("saveFailed") }) : null,
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "button",
          {
            type: "button",
            className: import_cost.default.btn,
            disabled: !state.dirty || state.saving,
            onClick: () => {
              props.discard();
            },
            children: t("discard")
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "button",
          {
            type: "button",
            className: `${import_cost.default.btn} ${import_cost.default.btnPrimary}`,
            disabled: saveBlocked,
            onClick: () => {
              props.save();
            },
            children: state.saving ? t("saving") : t("save")
          }
        )
      ] })
    ] }) : null
  ] });
}
function rowsFromPrices(prices) {
  return Object.entries(prices).map(([key, card]) => {
    const split = key.indexOf("/");
    return {
      id: nextRowId++,
      provider: split === -1 ? "" : key.slice(0, split),
      model: split === -1 ? key : key.slice(split + 1),
      input: cellText(card.input),
      output: cellText(card.output),
      cacheRead: cellText(card.cacheRead),
      cacheWrite: cellText(card.cacheWrite)
    };
  });
}
function cellText(value) {
  return value === void 0 ? "" : String(value);
}
function ttlInvalid(text) {
  const trimmed = text.trim();
  if (trimmed === "") return false;
  const parsed = Number(trimmed);
  return !Number.isFinite(parsed) || parsed < TTL_MIN || parsed > TTL_MAX;
}
function cellInvalid(text) {
  const trimmed = text.trim();
  if (trimmed === "") return false;
  const parsed = Number(trimmed);
  return !Number.isFinite(parsed) || parsed < 0;
}
function rowsInvalid(rows) {
  const seen = /* @__PURE__ */ new Set();
  for (const row of rows) {
    const provider = row.provider.trim();
    const model = row.model.trim();
    const composite = rowComposite(provider, model);
    if (provider === "" && model === "" && row.input.trim() === "" && row.output.trim() === "" && row.cacheRead.trim() === "" && row.cacheWrite.trim() === "") continue;
    if (composite !== "") {
      if (seen.has(composite)) return true;
      seen.add(composite);
    }
    if (model === "" || row.input.trim() === "" || row.output.trim() === "") return true;
    if (cellInvalid(row.input) || cellInvalid(row.output) || cellInvalid(row.cacheRead) || cellInvalid(row.cacheWrite)) return true;
  }
  return false;
}
function rowsToMap(rows) {
  const map = {};
  for (const row of rows) {
    const composite = rowComposite(row.provider.trim(), row.model.trim());
    if (composite === "") continue;
    const card = { input: requiredCell(row.input), output: requiredCell(row.output) };
    const cacheRead = cellValue(row.cacheRead);
    const cacheWrite = cellValue(row.cacheWrite);
    if (cacheRead !== void 0) card.cacheRead = cacheRead;
    if (cacheWrite !== void 0) card.cacheWrite = cacheWrite;
    map[composite] = card;
  }
  return map;
}
function rowComposite(provider, model) {
  const trimmedModel = model.trim();
  if (trimmedModel === "") return "";
  const trimmedProvider = provider.trim();
  return trimmedProvider === "" ? trimmedModel : `${trimmedProvider}/${trimmedModel}`;
}
function requiredCell(text) {
  const parsed = Number(text.trim());
  if (!Number.isFinite(parsed) || parsed < 0) throw new Error(`cost card: unparseable price ${text}`);
  return parsed;
}
function cellValue(text) {
  const trimmed = text.trim();
  if (trimmed === "") return void 0;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : void 0;
}
function userLayerHas(snapshot, field) {
  const user = snapshot.user;
  return user !== void 0 && Object.hasOwn(user, field);
}
function sameJson(a, b) {
  if (a === b) return true;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const left = a;
  const right = b;
  const leftKeys = Object.keys(left);
  const rightKeys = Object.keys(right);
  if (leftKeys.length !== rightKeys.length) return false;
  for (const key of leftKeys) {
    if (!Object.hasOwn(right, key)) return false;
    if (!sameJson(left[key], right[key])) return false;
  }
  return true;
}

// src/client/CostPanel.tsx
init_define_import_meta_env();
var import_react2 = require("react");
var import_react_dom = require("react-dom");
var import_dsh_client_ui_primitives2 = require("@deepseek-ai/dsh-client-ui-primitives");
var import_cost2 = __toESM(require_cost(), 1);
var import_jsx_runtime2 = require("react/jsx-runtime");
var OPEN_POLL_MS = 1e4;
var IDLE_POLL_MS = 3e4;
var POP_WIDTH_PX = 400;
var VIEWPORT_MARGIN_PX = 16;
var ANCHOR_GAP_PX = 6;
function CostPanel({ t }) {
  const [open, setOpen] = (0, import_react2.useState)(false);
  const [popPos, setPopPos] = (0, import_react2.useState)(null);
  const [report, setReport] = (0, import_react2.useState)(null);
  const [error, setError] = (0, import_react2.useState)(null);
  const [refreshing, setRefreshing] = (0, import_react2.useState)(false);
  const [now, setNow] = (0, import_react2.useState)(() => Date.now());
  const rootRef = (0, import_react2.useRef)(null);
  const triggerRef = (0, import_react2.useRef)(null);
  const popRef = (0, import_react2.useRef)(null);
  const openRef = (0, import_react2.useRef)(open);
  openRef.current = open;
  const load = (0, import_react2.useCallback)(async (signal) => {
    try {
      setReport(await fetchReport(signal));
      setError(null);
    } catch (err) {
      if (signal?.aborted !== void 0 && signal.aborted) return;
      setError(err instanceof Error ? err.message : "report unavailable");
    }
  }, []);
  (0, import_react2.useEffect)(() => {
    const controller = new AbortController();
    void load(controller.signal);
    const interval = setInterval(() => {
      if (!openRef.current) void load();
    }, IDLE_POLL_MS);
    return () => {
      controller.abort();
      clearInterval(interval);
    };
  }, [load]);
  (0, import_react2.useEffect)(() => {
    if (!open) return;
    const controller = new AbortController();
    void load(controller.signal);
    const interval = setInterval(() => {
      void load();
      setNow(Date.now());
    }, OPEN_POLL_MS);
    return () => {
      controller.abort();
      clearInterval(interval);
    };
  }, [open, load]);
  (0, import_react2.useEffect)(() => {
    if (!open) return;
    const closeOutside = (event) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (rootRef.current?.contains(target) || popRef.current?.contains(target)) return;
      setOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
    };
  }, [open]);
  const openPopover = (0, import_react2.useCallback)(() => {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (rect !== void 0) {
      const width = Math.min(POP_WIDTH_PX, window.innerWidth - VIEWPORT_MARGIN_PX * 2);
      const top = rect.bottom + ANCHOR_GAP_PX;
      setPopPos({
        top,
        left: Math.min(Math.max(VIEWPORT_MARGIN_PX, rect.right - width), window.innerWidth - width - VIEWPORT_MARGIN_PX),
        maxHeight: Math.max(200, window.innerHeight - top - VIEWPORT_MARGIN_PX)
      });
    }
    setNow(Date.now());
    setOpen(true);
  }, []);
  const onRefresh = (0, import_react2.useCallback)(async () => {
    setRefreshing(true);
    try {
      await requestRefetch();
      await new Promise((resolve) => {
        setTimeout(resolve, 1500);
      });
      setNow(Date.now());
      await load();
    } catch {
    } finally {
      setRefreshing(false);
    }
  }, [load]);
  const onKeyDown = (event) => {
    if (event.key !== "Escape" || !open) return;
    event.preventDefault();
    setOpen(false);
    triggerRef.current?.focus();
  };
  const chipLabel = chipText(report, error, t);
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { ref: rootRef, className: import_cost2.default.root, onKeyDown, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
      "button",
      {
        ref: triggerRef,
        type: "button",
        className: open ? `${import_cost2.default.trigger} ${import_cost2.default.triggerOpen}` : import_cost2.default.trigger,
        "aria-expanded": open,
        "aria-label": t("title"),
        title: t("title"),
        onClick: () => {
          if (open) setOpen(false);
          else openPopover();
        },
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: import_cost2.default.amount, children: chipLabel }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_dsh_client_ui_primitives2.IconChevronDownOutline14, {})
        ]
      }
    ) }),
    open && popPos !== null ? (0, import_react_dom.createPortal)(
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
        "div",
        {
          ref: popRef,
          className: import_cost2.default.pop,
          style: { top: popPos.top, left: popPos.left, maxHeight: popPos.maxHeight },
          role: "dialog",
          "aria-label": t("title"),
          onKeyDown,
          children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            PanelBody,
            {
              report,
              error,
              now,
              refreshing,
              t,
              onRefresh: () => {
                void onRefresh();
              }
            }
          )
        }
      ),
      document.body
    ) : null
  ] });
}
function chipText(report, error, t) {
  if (report === null) {
    if (error !== null) return t("chipUnknown");
    return "\u2026";
  }
  if (report.scan.scanning && report.total.requests === 0) return "\u2026";
  if (report.total.requests === 0) return t("chipEmpty");
  return formatUsd(report.totalUsd);
}
function PanelBody(props) {
  const { report, error, now, refreshing, t, onRefresh } = props;
  if (report === null) {
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: import_cost2.default.warn, children: error ?? t("scanning") });
  }
  const { total, providers, unpriced, scan, autoFetch } = report;
  const hasSpend = total.requests > 0;
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: import_cost2.default.totalRow, children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: import_cost2.default.totalUsd, children: formatUsd(report.totalUsd) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: import_cost2.default.totalSub, children: hasSpend ? t("requests", { requests: total.requests }) : scan.scanning ? t("scanning") : t("noSpend") })
    ] }),
    hasSpend ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: import_cost2.default.tokenRow, children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: t("tokensIn", { tokens: formatTokens(total.input) }) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: t("tokensOut", { tokens: formatTokens(total.output) }) }),
      total.cacheRead > 0 || total.cacheWrite > 0 ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: t("cache", { tokens: formatTokens(total.cacheRead + total.cacheWrite) }) }) : null
    ] }) : null,
    unpriced.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: import_cost2.default.warn, children: [
      t("unpricedModels", { count: unpriced.length }),
      " \xB7 ",
      t("unpricedTokens", { tokens: formatTokens(unpriced.reduce((sum, row) => sum + row.usage.input + row.usage.output, 0)) })
    ] }) : null,
    hasSpend ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("ul", { className: import_cost2.default.list, children: providers.map((provider) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("li", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: import_cost2.default.providerRow, children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: import_cost2.default.providerName, title: provider.provider, children: provider.provider }),
        provider.unpricedUsdShare ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: `${import_cost2.default.badge} ${import_cost2.default.badgeWarn}`, children: t("priceMissing") }) : null,
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: import_cost2.default.usd, children: formatUsd(provider.usd) })
      ] }),
      provider.models.map((model) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(ModelRow, { model, t }, model.model))
    ] }, provider.provider)) }) : null,
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: import_cost2.default.footer, children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: scan.scanning ? t("scanning") : t("lastScan", { when: timeAgo(scan.lastScanFinishedAt, now) }) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: autoLine(autoFetch.fresh, autoFetch.fetchedAt, autoFetch.enabled, now, t) }),
      probeNotes(autoFetch.results, t),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
        "button",
        {
          type: "button",
          className: import_cost2.default.refresh,
          disabled: !autoFetch.enabled || refreshing,
          onClick: onRefresh,
          title: t("refreshPrices"),
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_dsh_client_ui_primitives2.IconRefreshOutline14, {}),
            refreshing ? "\u2026" : t("refreshPrices")
          ]
        }
      )
    ] })
  ] });
}
function ModelRow(props) {
  const { model, t } = props;
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: import_cost2.default.modelRow, children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: import_cost2.default.modelName, title: `${model.provider}/${model.model}`, children: model.model }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: import_cost2.default.modelTokens, children: formatTokens(model.usage.input + model.usage.output) }),
    model.source === "user" ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: import_cost2.default.badge, children: t("priceSourceUser") }) : model.source === "auto" ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: import_cost2.default.badge, children: t("priceSourceAuto") }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: `${import_cost2.default.badge} ${import_cost2.default.badgeWarn}`, children: t("priceMissing") }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: import_cost2.default.usd, children: model.usd === null ? "\u2014" : formatUsd(model.usd) })
  ] });
}
function autoLine(fresh, fetchedAt, enabled, now, t) {
  if (!enabled) return t("autoPricesOff");
  if (fetchedAt === null) return t("autoPricesNone");
  return fresh ? t("autoPricesFresh", { when: timeAgo(fetchedAt, now) }) : t("autoPricesStale", { when: timeAgo(fetchedAt, now) });
}
function probeNotes(results, t) {
  return results.filter((result) => !result.ok).map((result) => result.note === "listing carried no pricing fields" ? t("probeNoPricing", { provider: result.provider }) : t("probeFailed", { provider: result.provider }));
}

// src/client/CostSidebar.tsx
init_define_import_meta_env();
var import_react4 = require("react");
var import_dsh_client_ui_primitives3 = require("@deepseek-ai/dsh-client-ui-primitives");

// src/client/SegmentedDate.tsx
init_define_import_meta_env();
var import_react3 = require("react");
var import_cost3 = __toESM(require_cost(), 1);
var import_jsx_runtime3 = require("react/jsx-runtime");
var EMPTY_SEGS = { y: "", m: "", d: "" };
function SegmentedDate({ value, onChange, t }) {
  const yearRef = (0, import_react3.useRef)(null);
  const monthRef = (0, import_react3.useRef)(null);
  const dayRef = (0, import_react3.useRef)(null);
  const padMonthIfShort = () => {
    if (value.m.length === 1) onChange({ ...value, m: `0${value.m}` });
  };
  const commit = (seg, raw) => {
    const digits = raw.replace(/\D/g, "").slice(0, seg === "y" ? 4 : 2);
    onChange({ ...value, [seg]: digits });
    if (seg === "y" && digits.length === 4) monthRef.current?.focus();
    else if (seg === "m" && digits.length === 2) dayRef.current?.focus();
  };
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: import_cost3.default.sideSegs, children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
      "input",
      {
        ref: yearRef,
        className: `${import_cost3.default.sideSeg} ${import_cost3.default.sideSegYear}`,
        inputMode: "numeric",
        autoComplete: "off",
        "aria-label": t("sideYear"),
        value: value.y,
        onChange: (event) => {
          commit("y", event.target.value);
        }
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
      "input",
      {
        ref: monthRef,
        className: `${import_cost3.default.sideSeg} ${import_cost3.default.sideSegMonth}`,
        inputMode: "numeric",
        autoComplete: "off",
        "aria-label": t("sideMonth"),
        value: value.m,
        onChange: (event) => {
          commit("m", event.target.value);
        },
        onBlur: padMonthIfShort,
        onKeyDown: (event) => {
          if (event.key === "Enter" || event.key === "Tab") {
            padMonthIfShort();
            if (event.key === "Enter") {
              event.preventDefault();
              dayRef.current?.focus();
            }
          }
        }
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
      "input",
      {
        ref: dayRef,
        className: `${import_cost3.default.sideSeg} ${import_cost3.default.sideSegMonth}`,
        inputMode: "numeric",
        autoComplete: "off",
        "aria-label": t("sideDay"),
        value: value.d,
        onFocus: padMonthIfShort,
        onChange: (event) => {
          commit("d", event.target.value);
        }
      }
    )
  ] });
}

// src/client/CostSidebar.tsx
var import_cost4 = __toESM(require_cost(), 1);
var import_jsx_runtime4 = require("react/jsx-runtime");
var PRESETS = ["1d", "7d", "30d", "month", "all"];
var PRESET_LABELS = {
  "1d": "sidePreset1d",
  "7d": "sidePreset7d",
  "30d": "sidePreset30d",
  month: "sidePresetMonth",
  all: "sidePresetAll"
};
var POLL_MS = 6e4;
var DAY_MS = 864e5;
var remembered = {
  preset: "all",
  from: { ...EMPTY_SEGS },
  to: { ...EMPTY_SEGS }
};
function segsOf(stamp) {
  const date = new Date(stamp);
  return {
    y: String(date.getFullYear()),
    m: String(date.getMonth() + 1).padStart(2, "0"),
    d: String(date.getDate()).padStart(2, "0")
  };
}
function presetSe(preset, now) {
  const today = segsOf(now);
  switch (preset) {
    case "all":
      return { from: { ...EMPTY_SEGS }, to: { ...EMPTY_SEGS } };
    case "1d":
    case "7d":
    case "30d": {
      const days = preset === "1d" ? 1 : preset === "7d" ? 7 : 30;
      return { from: segsOf(now - days * DAY_MS), to: today };
    }
    case "month": {
      const date = new Date(now);
      return { from: segsOf(new Date(date.getFullYear(), date.getMonth(), 1).getTime()), to: today };
    }
  }
}
function presetWindow(preset, now) {
  switch (preset) {
    case "all":
      return void 0;
    case "1d":
    case "7d":
    case "30d": {
      const days = preset === "1d" ? 1 : preset === "7d" ? 7 : 30;
      return { from: now - days * DAY_MS };
    }
    case "month": {
      const date = new Date(now);
      return { from: new Date(date.getFullYear(), date.getMonth(), 1).getTime() };
    }
  }
}
function segsToDate(segs, endOfDay) {
  if (segs.y.length !== 4 || segs.m.length !== 2 || segs.d.length !== 2) return void 0;
  const year = Number(segs.y);
  const month = Number(segs.m);
  const day = Number(segs.d);
  if (month < 1 || month > 12 || day < 1 || day > new Date(year, month, 0).getDate()) return void 0;
  const stamp = new Date(year, month - 1, day).getTime();
  if (!Number.isFinite(stamp)) return void 0;
  return endOfDay ? stamp + DAY_MS - 1 : stamp;
}
function customWindow(fromSegs, toSegs) {
  const from = segsToDate(fromSegs, false);
  const to = segsToDate(toSegs, true);
  if (from === void 0 && to === void 0) return void 0;
  return {
    ...from !== void 0 ? { from } : {},
    ...to !== void 0 ? { to } : {}
  };
}
function windowLabel(preset, from, to, t) {
  if (preset === "custom") {
    const fromFull = segsToDate(from, false) !== void 0;
    const toFull = segsToDate(to, false) !== void 0;
    if (fromFull && toFull) return `${from.m}-${from.d}~${to.m}-${to.d}`;
    if (fromFull) return `\u2265${from.m}-${from.d}`;
    if (toFull) return `\u2264${to.m}-${to.d}`;
    return t("sidePresetAll");
  }
  return t(PRESET_LABELS[preset]);
}
function CostSidebar({ wide, expandSidebar, t }) {
  const [preset, setPreset] = (0, import_react4.useState)(() => remembered.preset);
  const [customFrom, setCustomFrom] = (0, import_react4.useState)(() => ({ ...remembered.from }));
  const [customTo, setCustomTo] = (0, import_react4.useState)(() => ({ ...remembered.to }));
  const [expanded, setExpanded] = (0, import_react4.useState)(false);
  const [report, setReport] = (0, import_react4.useState)(null);
  const [error, setError] = (0, import_react4.useState)(null);
  const load = (0, import_react4.useCallback)(async (signal) => {
    try {
      const range = preset === "custom" ? customWindow(customFrom, customTo) : presetWindow(preset, Date.now());
      setReport(await fetchReport(signal, range));
      setError(null);
    } catch (err) {
      if (signal !== void 0 && signal.aborted) return;
      setError(err instanceof Error ? err.message : "report unavailable");
    }
  }, [preset, customFrom, customTo]);
  (0, import_react4.useEffect)(() => {
    const controller = new AbortController();
    void load(controller.signal);
    const interval = setInterval(() => {
      void load();
    }, POLL_MS);
    return () => {
      controller.abort();
      clearInterval(interval);
    };
  }, [load]);
  const pickPreset = (next) => {
    const se2 = presetSe(next, Date.now());
    setCustomFrom(se2.from);
    setCustomTo(se2.to);
    setPreset(next);
    remembered = { preset: next, from: se2.from, to: se2.to };
  };
  const editFrom = (next) => {
    setCustomFrom(next);
    if (preset !== "custom") setPreset("custom");
    remembered = { preset: "custom", from: next, to: customTo };
  };
  const editTo = (next) => {
    setCustomTo(next);
    if (preset !== "custom") setPreset("custom");
    remembered = { preset: "custom", from: customFrom, to: next };
  };
  if (!wide) {
    return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
      "button",
      {
        type: "button",
        className: import_cost4.default.sideRail,
        "aria-label": t("sideTitle"),
        title: t("sideTitle"),
        onClick: expandSidebar,
        children: "$"
      }
    );
  }
  const amount = report === null ? error !== null ? t("chipUnknown") : "\u2026" : formatUsd(report.totalUsd);
  if (!expanded) {
    return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
      "button",
      {
        type: "button",
        className: import_cost4.default.sideCollapsed,
        title: t("sideTitle"),
        onClick: () => {
          setExpanded(true);
        },
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: import_cost4.default.sideCost, children: t("sideCost") }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: import_cost4.default.sideLabel, children: windowLabel(preset, customFrom, customTo, t) }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: import_cost4.default.sideAmount, children: amount })
        ]
      }
    );
  }
  const se = preset === "custom" ? { from: customFrom, to: customTo } : presetSe(preset, Date.now());
  const total = report?.total;
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: import_cost4.default.side, children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: import_cost4.default.sideHead, children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: import_cost4.default.sideTitle, children: t("sideTitle") }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
        "button",
        {
          type: "button",
          className: import_cost4.default.sideCollapseBtn,
          "aria-label": t("collapse"),
          title: t("collapse"),
          onClick: () => {
            setExpanded(false);
          },
          children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_dsh_client_ui_primitives3.IconChevronUpOutline14, {})
        }
      )
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: import_cost4.default.sidePresetRow, children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: import_cost4.default.sidePresetLabel, children: t("sideDuration") }),
      PRESETS.map((name) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
        "button",
        {
          type: "button",
          className: preset === name ? `${import_cost4.default.sidePreset} ${import_cost4.default.sidePresetActive}` : import_cost4.default.sidePreset,
          "aria-pressed": preset === name,
          onClick: () => {
            pickPreset(name);
          },
          children: t(PRESET_LABELS[name])
        },
        name
      ))
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: import_cost4.default.sideRange, children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: import_cost4.default.sideDateRow, children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: import_cost4.default.sideDateLabel, children: t("sideFrom") }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(SegmentedDate, { value: se.from, onChange: editFrom, t })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: import_cost4.default.sideDateRow, children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: import_cost4.default.sideDateLabel, children: t("sideTo") }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(SegmentedDate, { value: se.to, onChange: editTo, t })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: import_cost4.default.sideTotal, children: amount }),
    report !== null && total !== void 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: import_cost4.default.sideMeta, children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: t("requests", { requests: total.requests }) }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: t("tokensIn", { tokens: formatTokens(total.input) }) }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: t("tokensOut", { tokens: formatTokens(total.output) }) }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: t("sideSessions", { count: report.scan.sessions }) })
    ] }) : null
  ] });
}

// src/client/index.ts
var import_cost5 = __toESM(require_cost(), 1);
var SETTINGS_NS = "cost-panel";
var inject = ["slots", "locale", "settingsScope", "layout"];
function apply(ctx) {
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), "cost-panel: dictionaries");
  ctx.slots.inject(
    "conversation.session.header.actions",
    () => ctx.slots.register({
      name: "conversation.session.header.actions",
      id: "cost-panel",
      // After the shipped header actions: spend reads before process work.
      order: 40,
      locale: NS
    }, CostPanel)
  );
  ctx.slots.inject(
    "sidebar.footer.action",
    () => ctx.slots.register({
      name: "sidebar.footer.action",
      id: "cost-panel",
      locale: NS,
      inject: () => ({
        expandSidebar: () => ctx.layout.toggleSidebar()
      })
    }, CostSidebar)
  );
  const card = new CostCardController(ctx.settingsScope.bind({ namespace: SETTINGS_NS }));
  ctx.slots.inject("settings.plugin.item", () => ctx.slots.register({
    name: "settings.plugin.item",
    key: SETTINGS_NS,
    locale: NS,
    inject: () => card.inject()
  }, CostCard));
}
return module.exports; } });
//# sourceMappingURL=client.js.map
