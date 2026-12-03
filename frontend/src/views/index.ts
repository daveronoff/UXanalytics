// Sections rebuilt as Material 3 views. The plain-JS dashboard renders these elements instead of its
// own markup for the sections listed here (see render() in uxa/web/app.js).
import "./views.css";
import "./overview";
import "./personas";
import "./journeys";
import "./jobs";
import "./pains";
import "./trends";
import "./assumptions";
import "./orgs";
import "./connectors";
import "./privacy";
import "./goals";
import "./page-mapping";
import "./conversions";
import "./task-setup";
import "./marketing";
import "./users";
import "./pages";
import "./alerts";
import "./releases";
import "./backlog";
import "./tracker";
import "./sites";

declare global { interface Window { uxaViews?: Record<string, string> } }

window.uxaViews = { overview: "uxa-overview", personas: "uxa-personas", journeys: "uxa-journeys",
  jobs: "uxa-jobs", pains: "uxa-pains", trends: "uxa-trends", assumptions: "uxa-assumptions",
  orgs: "uxa-orgs", connectors: "uxa-connectors", privacy: "uxa-privacy",
  goals: "uxa-goals", "page-mapping": "uxa-page-mapping", "tasks-setup": "uxa-task-setup", conversions: "uxa-conversions",
  marketing: "uxa-marketing", users: "uxa-users", pages: "uxa-pages", alerts: "uxa-alerts",
  releases: "uxa-releases", backlog: "uxa-backlog", tracker: "uxa-tracker", sites: "uxa-sites" };
// the dashboard may already have drawn its own version of the current section: draw it again
const b = window.uxa;
if (b && b.data()) { const s = b.state(); b.navigate(s.tab, s.scope); }
