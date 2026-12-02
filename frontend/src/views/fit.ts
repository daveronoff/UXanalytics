// How well a persona (hypothesis or team sedcard) matches a behaviour group. The engine scores it 0 to 1
// in uxa/analysis/hypotheses.py: 45% content mix + 40% role + 15% tasks; below 0.3 there is no match.
// Here it is shown as a percentage with a plain-word strength, plus an expandable explanation.
import { html } from "lit";
import { icon } from "./ui";

const MIN = 0.3, MODERATE = 0.45, STRONG = 0.6;   // keep in sync with hypotheses.py

export const fitPct = (s: number) => `${Math.round(100 * s)}%`;

export const fitStrength = (s: number) =>
  s >= STRONG ? "Strong match" : s >= MODERATE ? "Moderate match" : s >= MIN ? "Weak match" : "No match";

/** "Content mix 41% · Role 20% · Tasks 35%" */
export const fitParts = (f: { topic: number; role: number; tasks: number }) =>
  `Content mix ${fitPct(f.topic)} · Role ${fitPct(f.role)} · Tasks ${fitPct(f.tasks)}`;

export const fitExplainer = () => html`<details class="m3-expand"><summary>${icon("info", "sm")}<span>How is the match calculated?</span>${icon("arrow-drop-down", "m3-chevron")}</summary>
  <p class="m3-body">The match says how well a persona's description agrees with what one group of real visitors actually does on the website.
    It combines three comparisons:</p>
  <ul class="m3-bullets">
    <li><strong>Content mix (45%)</strong>: are the topics the persona should read the ones this group reads?</li>
    <li><strong>Role (40%)</strong>: what share of the group behaves like the persona's role, for example a researcher?</li>
    <li><strong>Tasks (15%)</strong>: does the group attempt the tasks the persona is expected to do?</li>
  </ul>
  <p class="m3-note">Below 30%: no match. 30 to 44%: weak, worth checking. 45 to 59%: moderate. 60% and up: strong.
    Each group is matched to at most one persona, best matches first. Behaviour alone can't prove who someone is, so even a strong match is a lead, not proof.</p>
</details>`;
