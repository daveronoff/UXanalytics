// Entry of the Material 3 app: the shell and the sections rebuilt so far. Loaded after the plain-JS
// dashboard (uxa/web/app.js), which still draws the sections not rebuilt yet.
import { apply } from "./theme";
import "./components/app-shell";
import "./components/feedback";
import "./views";

apply();
