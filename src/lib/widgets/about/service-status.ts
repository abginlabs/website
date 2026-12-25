import type { About } from "./types.ts";

const about: About = {
  title: "Service status",
  group: "Work",
  text: "Do things work? One line answers it, then a row for each. The dot says it with its shape too.",
  find: "uptime server monitor api",
  needs: ["status"],
  look: ["glow", "oklch(85% 0.14 85)", 35],
  empty: "No services yet",
  error: "Can't reach the monitor",
  html: `
<article class="card widget widget-m widget-service-status" data-surface="bar">
  <div class="widget-body">
    <h3 class="widget-title">Services</h3>
    <p class="widget-value">One is slow</p>
    <p class="widget-note">A minute ago</p>
    <ul class="widget-detail widget-rows">
      <li>
        <span class="status status-away" aria-hidden="true"></span>
        <b>Payments</b>
        <span class="widget-days" aria-hidden="true">
          <i></i>
          <i></i>
          <i></i>
          <i></i>
          <i></i>
          <i></i>
          <i data-level="slow"></i>
          <i></i>
          <i></i>
          <i></i>
          <i></i>
          <i></i>
          <i></i>
          <i data-level="slow"></i>
        </span>
        <span>Slow</span>
      </li>
      <li>
        <span class="status status-online" aria-hidden="true"></span>
        <b>Website</b>
        <span class="widget-days" aria-hidden="true">
          <i></i>
          <i></i>
          <i></i>
          <i></i>
          <i></i>
          <i></i>
          <i></i>
          <i></i>
          <i></i>
          <i></i>
          <i></i>
          <i></i>
          <i></i>
          <i></i>
        </span>
        <span>Works</span>
      </li>
      <li>
        <span class="status status-online" aria-hidden="true"></span>
        <b>API</b>
        <span class="widget-days" aria-hidden="true">
          <i></i>
          <i></i>
          <i></i>
          <i></i>
          <i></i>
          <i></i>
          <i></i>
          <i></i>
          <i></i>
          <i data-level="down"></i>
          <i></i>
          <i></i>
          <i></i>
          <i></i>
        </span>
        <span>Works</span>
      </li>
      <li>
        <span class="status status-online" aria-hidden="true"></span>
        <b>Search</b>
        <span class="widget-days" aria-hidden="true">
          <i></i>
          <i></i>
          <i></i>
          <i></i>
          <i></i>
          <i></i>
          <i></i>
          <i></i>
          <i></i>
          <i></i>
          <i></i>
          <i></i>
          <i></i>
          <i></i>
        </span>
        <span>Works</span>
      </li>
      <li>
        <span class="status status-online" aria-hidden="true"></span>
        <b>Email</b>
        <span class="widget-days" aria-hidden="true">
          <i></i>
          <i></i>
          <i></i>
          <i data-level="slow"></i>
          <i></i>
          <i></i>
          <i></i>
          <i></i>
          <i></i>
          <i></i>
          <i></i>
          <i></i>
          <i></i>
          <i></i>
        </span>
        <span>Works</span>
      </li>
    </ul>
  </div>
</article>`,
  names: { "li > b": "Service", "li > span": "In words" },
  show: { ".widget-days": "The last days" },
  rows: [
    {
      label: "The last days",
      as: "strip",
      on: ".widget-days",
      attr: "data-level",
      values: { Good: null, Slow: "slow", Down: "down" },
    },
  ],
};
export default about;
