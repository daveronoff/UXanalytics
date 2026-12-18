// Entry of the Material 3 app: the state store (which installs window.uxa for the shell and the views), the
// shell and the views. The view helpers (evidence markers, bars, charts) come from uxa/web/app.js, loaded first.
import { start } from "./state";
import { initTooltip } from "./tooltip";
import { apply } from "./theme";
import "./components/app-shell";
import "./components/feedback";
import "./components/conversion-sheet";
import "./views";

apply();
initTooltip();
start();   // the views are registered now, so the first section can be drawn as soon as the analysis arrives
