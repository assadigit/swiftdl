// The Settings close affordance (v0.9.1, the owner's v0.9.0 acceptance
// pass). main.ts's showTab hides the whole settings footer — the dialog's
// only buttons — on the tabs with nothing to save (About; Browser before
// the store listing), which left Escape as the only way out of the
// dialog. This module, loaded after main.ts, keeps a visible way out on
// every tab:
//
//   - the X (set-x, top-right, styled in settings-close.css) closes the
//     dialog from any tab,
//   - the footer never disappears: on the no-save tabs it swaps
//     Cancel/Save for a plain Close (set-close).
//
// It rides piggyback on main.ts rather than editing it — the buttons are
// built here and a MutationObserver on the dialog's hidden attributes
// re-asserts the footer state after every showTab (tab panels and the
// footer get hidden toggled there). Closing through any path (X, Close,
// Cancel, Escape) fires the dialog's close event, which main.ts already
// wires to restoreTheme + applyScale — so unsaved edits and the unsaved
// theme preview are discarded exactly like Cancel.
//
// The observer MUST NOT feed itself: fix() writes hidden attributes
// inside the observed subtree, so it only writes when a value actually
// changes — a no-op fix() queues no records and the loop converges
// instead of wedging the page (caught live in the pre-release DOM test).
//
// One deliberate simplification: only About is treated as a no-save tab
// here. The pre-store Browser tab keeps Cancel/Save visible (Save
// persists the current form values, which is harmless and coherent),
// because the store-available flag lives in main.ts's state and is not
// exported.

import { $ } from "./api";
import "./settings-close.css";

const dlg = $("dlg-settings") as HTMLDialogElement;
const foot = dlg.querySelector<HTMLElement>(".set-foot")!;
const cancel = $("set-cancel");
const save = foot.querySelector<HTMLButtonElement>('button[type="submit"]')!;

const close = document.createElement("button");
close.type = "button";
close.id = "set-close";
close.className = "btn";
close.hidden = true;
close.textContent = "Close";
foot.insertBefore(close, cancel);

const x = document.createElement("button");
x.type = "button";
x.id = "set-x";
x.className = "set-x";
x.title = "Close";
x.setAttribute("aria-label", "Close settings");
x.innerHTML = '<svg viewBox="0 0 10 10"><path d="M2 2l6 6M8 2 2 8"/></svg>';
$("form-settings").prepend(x);

const set = (el: HTMLElement, v: boolean) => { if (el.hidden !== v) el.hidden = v; };

function fix() {
  const tab = dlg.querySelector(".set-nav [data-tab].on")?.getAttribute("data-tab");
  if (!tab) return;
  const noSave = tab === "about";
  set(foot, false);
  set(close, !noSave);
  set(cancel, noSave);
  set(save, noSave);
}

new MutationObserver(fix).observe(dlg, { attributes: true, attributeFilter: ["hidden"], subtree: true });
fix();

x.addEventListener("click", () => dlg.close());
close.addEventListener("click", () => dlg.close());
