import type { About } from "./types.ts";

const about: About = {
  title: "Activity",
  group: "Work",
  text: "Who did what, the newest first.",
  find: "history log timeline who",
  needs: ["timeline"],
  look: ["sweep", "oklch(86% 0.09 300)", 40],
  empty: "Nothing happened yet",
  error: "Can't reach the history",
  html: `
<article class="card widget widget-m widget-activity" data-surface="bar">
  <div class="widget-body">
    <h3 class="widget-title">Activity</h3>
    <ol class="timeline widget-rows">
      <li class="timeline-success">
        <span class="timeline-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="m5 12.5 4.5 4.5L19 7.5" />
          </svg>
        </span>
        <strong>Mina approved the budget</strong>
        <time>4 minutes ago</time>
      </li>
      <li class="timeline-primary">
        <span class="timeline-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="8" r="3.5" />
            <path d="M5 20c.8-4 3.5-5.5 7-5.5s6.2 1.5 7 5.5" />
          </svg>
        </span>
        <strong>Jonas joined the team</strong>
        <time>20 minutes ago</time>
      </li>
      <li class="timeline-error">
        <span class="timeline-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M7 7l10 10M17 7 7 17" />
          </svg>
        </span>
        <strong>Payment 2841 failed</strong>
        <time>An hour ago</time>
      </li>
      <li>
        <span class="timeline-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M5 19l1-4L16 5l3 3L9 18Z" />
          </svg>
        </span>
        <strong>Sara renamed Spring sale</strong>
        <time>Two hours ago</time>
      </li>
      <li class="timeline-success">
        <span class="timeline-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="3.5" y="6" width="17" height="12" rx="2.5" />
            <path d="M4 10.5h16" />
          </svg>
        </span>
        <strong>Omar paid invoice 118</strong>
        <time>Yesterday, 16:20</time>
      </li>
      <li>
        <span class="timeline-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M5 19l1-4L16 5l3 3L9 18Z" />
          </svg>
        </span>
        <strong>Lena changed the logo</strong>
        <time>Yesterday, 11:05</time>
      </li>
    </ol>
  </div>
</article>`,
  names: { "li > strong": "What happened", "li > time": "When" },
};
export default about;
