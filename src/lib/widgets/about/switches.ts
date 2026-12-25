import type { About } from "./types.ts";

const about: About = {
  title: "Switches",
  group: "Buttons and people",
  text: "Things to turn on and off. The whole row turns them.",
  find: "toggle lights home on off",
  needs: ["toggle"],
  look: ["sweep", "oklch(84% 0.1 190)", 45],
  empty: "Nothing to switch",
  error: "Can't reach the office",
  html: `
<article class="card widget widget-m widget-switches" data-surface="bar">
  <div class="widget-body">
    <h3 class="widget-title">Office</h3>
    <ul class="widget-rows">
      <li>
        <label>
          <span class="widget-sign">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M9 18h6M10 21h4M8.5 14.5a6 6 0 1 1 7 0c-.6.5-.8 1-.8 1.7H9.3c0-.7-.2-1.2-.8-1.7Z" />
            </svg>
          </span>
          <b>Lights</b>
          <small>Four lamps</small>
          <input class="toggle toggle-sm" type="checkbox" role="switch" checked aria-label="Lights" />
        </label>
      </li>
      <li>
        <label>
          <span class="widget-sign">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M12 3v18M4.2 7.5l15.600 9M19.800 7.5l-15.600 9" />
            </svg>
          </span>
          <b>Cooling</b>
          <small>Holds 22 degrees</small>
          <input class="toggle toggle-sm" type="checkbox" role="switch" aria-label="Cooling" />
        </label>
      </li>
      <li>
        <label>
          <span class="widget-sign">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="5" y="10.5" width="14" height="9.5" rx="2.5" />
              <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
            </svg>
          </span>
          <b>Door</b>
          <small>Locked since 18:00</small>
          <input class="toggle toggle-sm" type="checkbox" role="switch" checked aria-label="Door" />
        </label>
      </li>
      <li>
        <label>
          <span class="widget-sign">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M4 9.5a12 12 0 0 1 16 0M7 13a7.5 7.5 0 0 1 10 0M10 16.5a3 3 0 0 1 4 0" />
            </svg>
          </span>
          <b>Wi-Fi</b>
          <small>Six people</small>
          <input class="toggle toggle-sm" type="checkbox" role="switch" checked aria-label="Wi-Fi" />
        </label>
      </li>
      <li>
        <label>
          <span class="widget-sign">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M6 9.5a6 6 0 0 1 12 0c0 5 2 6 2 7.5H4c0-1.5 2-2.5 2-7.5ZM10 20h4" />
            </svg>
          </span>
          <b>Alarm</b>
          <small>From 20:00</small>
          <input class="toggle toggle-sm" type="checkbox" role="switch" aria-label="Alarm" />
        </label>
      </li>
    </ul>
  </div>
</article>`,
  names: { "label > b": "Name", "label > small": "Second line" },
};
export default about;
