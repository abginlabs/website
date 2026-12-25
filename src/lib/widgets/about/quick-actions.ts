import type { About } from "./types.ts";

const about: About = {
  title: "Quick actions",
  group: "Buttons and people",
  first: true,
  text: "The things people do most, one press away.",
  find: "shortcuts buttons menu",
  needs: ["tile"],
  look: ["glow", "oklch(47% 0.18 275)", 45],
  empty: "No actions yet",
  error: "Can't load the actions",
  html: `
<article class="card widget widget-m widget-quick-actions" data-surface="bar">
  <div class="widget-body">
    <h3 class="widget-title">Quick actions</h3>
    <ul class="widget-rows">
      <li>
        <button class="tile tile-primary">
          <span class="tile-media">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </span>
          <span class="tile-label">New order</span>
        </button>
      </li>
      <li>
        <button class="tile tile-success">
          <span class="tile-media">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M6 3.5h9l3.5 3.5v13.5H6Z" />
              <path d="M9.5 11h5M9.5 15h5" />
            </svg>
          </span>
          <span class="tile-label">Invoice</span>
        </button>
      </li>
      <li>
        <button class="tile tile-warning">
          <span class="tile-media">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M4 5.5h16v11H11l-4.5 3.5v-3.5H4Z" />
            </svg>
          </span>
          <span class="tile-label">Message</span>
        </button>
      </li>
      <li>
        <button class="tile tile-error">
          <span class="tile-media">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M12 15V4M8 8l4-4 4 4M5 14v5.5h14V14" />
            </svg>
          </span>
          <span class="tile-label">Upload</span>
        </button>
      </li>
      <li>
        <button class="tile tile-info">
          <span class="tile-media">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="12" cy="8" r="3.5" />
              <path d="M5 20c.8-4 3.5-5.5 7-5.5s6.2 1.5 7 5.5" />
            </svg>
          </span>
          <span class="tile-label">Customer</span>
        </button>
      </li>
      <li>
        <button class="tile tile-neutral">
          <span class="tile-media">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M5 19V9M12 19V5M19 19v-7" />
            </svg>
          </span>
          <span class="tile-label">Report</span>
        </button>
      </li>
    </ul>
  </div>
</article>`,
};
export default about;
