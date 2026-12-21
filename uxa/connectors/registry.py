"""Catalog of data sources: what each adds and which assumptions it makes more certain.

status
  connected  data from this source is in the analysis
  available  implemented; connect with credentials, or try it with demo data
  planned    described, not implemented yet

`demo_source` names the source the demo generator can simulate, so the effect of
connecting it can be seen before any real credentials exist.
"""
from __future__ import annotations

CONNECTORS = [
    {
        "id": "ga4", "name": "Google Analytics 4 (BigQuery export)", "icon": "chart-line", "category": "Behaviour",
        "implemented": True, "demo_source": "ga4", "required": True,
        "provides": ["Page views with page titles", "Site searches (search term)", "Downloads, form starts and submits",
                     "Key events (orders, leads, registrations)", "Channel, campaign, device, country, language",
                     "Engagement time"],
        "helps": ["The basis for personas, journeys, tasks and trends",
                  "Indirect frustration signals: going straight back, unsent or restarted forms, reworded searches, 404s"],
        "improves": ["persona", "journey", "job", "pain", "trend"],
        "setup": ["Link BigQuery in GA4 admin (daily export)", "Set GA4_BQ_PROJECT and GA4_BQ_DATASET",
                  "Set GA4_BQ_CREDENTIALS_JSON to the key of a read-only service account "
                  "(BigQuery Data Viewer on the dataset, BigQuery Job User on the project)"],
        "privacy": "Pseudonymous client ids only, consent-mode state respected; no IP addresses.",
    },
    {
        "id": "ga4_demographics", "name": "GA4 demographics (Google Signals)", "icon": "users", "category": "Audience",
        "implemented": True, "demo_source": "ga4_demographics",
        "provides": ["Age brackets and gender, site-wide and per page", "Google's modelled estimates, thresholded by Google"],
        "helps": ["Describe the audience's age and gender without asking anyone",
                  "Rough age and gender estimates per persona from the pages they read"],
        "improves": ["demographics"],
        "setup": ["Enable Google Signals in GA4", "Set GA4_PROPERTY_ID", "pip install google-analytics-data"],
        "privacy": "Aggregated by Google; never available per visitor.",
    },
    {
        "id": "persona_cards", "name": "Your persona sedcards", "icon": "id-card", "category": "Research",
        "implemented": True, "upload": True,
        "provides": ["Your team's personas: role, goals, key pages, channels, devices, age, gender"],
        "helps": ["Checks every card field against the data: confirmed, partly, contradicted or not testable",
                  "Suggests improvements and flags behaviour groups no card describes"],
        "improves": ["persona"],
        "setup": ["Upload a JSON or YAML file (download the template)"],
        "privacy": "Persona cards describe fictional archetypes, not real people.",
    },
    {
        "id": "mouseflow", "name": "Mouseflow (session analytics)", "icon": "mouse-pointer-click", "category": "Behaviour",
        "implemented": True, "demo_source": "mouseflow",
        "provides": ["Rage clicks and dead clicks", "JavaScript errors", "Form field errors", "Direct u-turn and form drop-off detection"],
        "helps": ["Shows where people struggle, not just that they leave",
                  "Makes the “how it feels” row of the journey map far more reliable"],
        "improves": ["pain", "journey"],
        "setup": ["Pass the GA client id to Mouseflow as a custom variable (ga_client_id), so friction joins the GA4 visit",
                  "Live API: set MOUSEFLOW_EMAIL (account e-mail), MOUSEFLOW_API_KEY, MOUSEFLOW_WEBSITE_ID (id or domain) "
                  "and MOUSEFLOW_REGION=eu on the server, then use Test connection",
                  "The daily sync then pulls every recording of the last 2 days (MOUSEFLOW_PER_DAY=200 pulls a sample instead); "
                  "the first run loads the last 65 days (MOUSEFLOW_BACKFILL_DAYS)",
                  "Or upload recordings.json from a Mouseflow export instead"],
        "privacy": "Only consented recordings; keystrokes masked in Mouseflow. IP address, city, coordinates and "
                   "replay links are dropped as soon as a recording arrives.",
    },
    {
        "id": "ip_company", "name": "Company lookup (IP intelligence)", "icon": "building-2", "category": "Audience",
        "implemented": True, "demo_source": "ip_company",
        "provides": ["Organisation name, industry and size for corporate networks", "Never for home or mobile networks"],
        "helps": ["Organisations tab: which institutes and companies engage, how far, with how many roles",
                  "Industry and company size per persona", "Buying committees across roles"],
        "improves": ["persona", "audience"],
        "setup": ["Use the first-party collector (GA4 has no IP addresses)", "Set IPINFO_TOKEN"],
        "privacy": "Separate consent purpose; IP truncated and discarded after lookup; organisations shown only with 5+ visitors.",
    },
    {
        "id": "survey", "name": "On-site micro-survey", "icon": "notebook-pen", "category": "Research",
        "implemented": True, "demo_source": "survey",
        "provides": ["Self-reported role, goal and task success from consenting visitors"],
        "helps": ["Validates or rejects the assumed role of each persona",
                  "Raises confidence of jobs to be done from “assumption” to “validated”"],
        "improves": ["persona", "job"],
        "setup": ["Embed the consent-aware survey widget", "Answers arrive through the first-party collector"],
        "privacy": "Research consent required; free text is scrubbed; never asks for special-category data.",
    },
    {
        "id": "ai_drafts", "name": "AI with Claude (optional)", "icon": "sparkles", "category": "Assistant",
        "implemented": True,
        "provides": ["Drafted persona hypotheses for behaviour groups nothing explains yet",
                     "A weekly briefing on the Overview: what changed, likely reasons, what to do next"],
        "helps": ["Turns an unexplained group into a named, testable hypothesis within minutes",
                  "Gives marketing and product owners a two-minute read of the week without opening every page",
                  "Without it, drafts are written by rules from the same data and the briefing stays off"],
        "improves": ["persona"],
        "setup": ["An admin pastes a Claude API key in the panel above (create one in the Claude Console under API keys). "
                  "Saving it switches AI on; removing it switches AI off",
                  "Every call is logged with its tokens and cost; each site has a monthly budget (default 20 USD), after which AI stops for that site until next month",
                  "The key is stored encrypted on the server and is never shown again, only its last 4 characters",
                  "Alternative for servers: set ANTHROPIC_API_KEY and UXA_AI_DRAFTS=1, then restart. A key saved here wins over the variable"],
        "privacy": "Only aggregated, k-anonymous numbers are sent to Anthropic: a group's profile for drafts (shares of content, tasks, "
                   "channels, roles, and searches used by at least 5 visitors) and the site's weekly totals, trends and pains for the briefing. "
                   "The usage log keeps only tokens and cost, never prompts or answers. Needs a data processing agreement "
                   "and an entry in the record of processing.",
    },
    {
        "id": "search_console", "name": "Google Search Console", "icon": "search", "category": "Intent",
        "implemented": False,
        "provides": ["Google searches that led to each page (aggregated)", "Impressions and click-through per query"],
        "helps": ["Shows what people needed before they arrived", "Improves needs and content gaps per persona"],
        "improves": ["need"],
        "setup": ["Verify the domain", "Grant the service account read access"],
        "privacy": "Aggregated by Google; no visitor-level data.",
    },
    {
        "id": "crm", "name": "CRM (Salesforce, HubSpot)", "icon": "briefcase", "category": "Business",
        "implemented": False,
        "provides": ["Job titles and companies of leads who filled in forms", "Opportunity stages and won deals"],
        "helps": ["Validates roles and buying committees", "Connects web journeys to revenue"],
        "improves": ["persona", "audience", "journey"],
        "setup": ["Store the GA client id with each lead", "Read-only API user"],
        "privacy": "Needs a legal basis for linking leads to behaviour; pseudonymise before analysis.",
    },
    {
        "id": "webshop", "name": "Webshop and ERP orders", "icon": "shopping-cart", "category": "Business",
        "implemented": False,
        "provides": ["Products ordered, order value, reorder intervals", "Account type (academic, industry)"],
        "helps": ["Reorder and retention jobs", "Which personas buy what"],
        "improves": ["job", "journey"],
        "setup": ["Export orders with the GA client id or a pseudonymous account id"],
        "privacy": "Pseudonymous account ids only.",
    },
    {
        "id": "support", "name": "Support tickets (Zendesk, Service Cloud)", "icon": "life-buoy", "category": "Voice",
        "implemented": False,
        "provides": ["Ticket topics and categories", "Time to resolution"],
        "helps": ["Pains in customers' own words", "Which FAQ pages fail to answer questions"],
        "improves": ["pain", "need"],
        "setup": ["Read-only API token", "Topic classification on the support side"],
        "privacy": "Use categories and counts, not ticket text with personal data.",
    },
    {
        "id": "file_import", "name": "Other analytics tools (file import)", "icon": "file-text", "category": "Behaviour",
        "implemented": True,
        "provides": ["Event-level data from Matomo, Piwik PRO, Hotjar, Amplitude or a data warehouse"],
        "helps": ["Same analysis for sites not on GA4"],
        "improves": ["persona", "journey", "pain"],
        "setup": ["Export to JSONL/CSV as described in the README", "python -m uxa sync --source file --path events.jsonl"],
        "privacy": "Goes through the same consent gate and pseudonymisation.",
    },
]

AREA_LABELS = {"persona": "Who the personas are", "journey": "Journeys and how they feel", "job": "Jobs to be done",
               "pain": "Pains", "need": "Needs", "trend": "Trends", "demographics": "Age and gender",
               "audience": "Organisations and industries"}


def connector_status(enabled_sources: set[str], cards: int) -> list[dict]:
    out = []
    for c in CONNECTORS:
        if c["id"] == "persona_cards":
            status = "connected" if cards else "available"
        elif c.get("demo_source") and c["demo_source"] in enabled_sources:
            status = "connected"
        else:
            status = "available" if c["implemented"] else "planned"
        out.append({**c, "status": status, "mode": "demo data" if status == "connected" and c.get("demo_source") else None,
                    "improves_labels": [AREA_LABELS[a] for a in c["improves"]]})
    return out
