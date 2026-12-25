import type { About } from "./types.ts";

const about: About = {
  title: "People",
  group: "Buttons and people",
  text: "A team, and who is here now.",
  find: "team avatar online",
  needs: ["avatar", "indicator"],
  look: ["glow", "oklch(48% 0.18 335)", 45],
  empty: "Nobody yet",
  error: "Can't reach the team",
  html: `
<article class="card widget widget-m widget-people" data-surface="bar">
  <div class="widget-body">
    <h3 class="widget-title">Team</h3>
    <ul class="widget-rows">
      <li>
        <span class="indicator indicator-circle indicator-bottom">
          <span class="avatar avatar-primary" aria-hidden="true">MR</span>
          <span class="indicator-item indicator-success"></span>
        </span>
        <b>Mina<span class="visually-hidden">, here now</span></b>
        <small>Design</small>
      </li>
      <li>
        <span class="indicator indicator-circle indicator-bottom">
          <span class="avatar avatar-success" aria-hidden="true">JK</span>
          <span class="indicator-item indicator-success"></span>
        </span>
        <b>Jonas<span class="visually-hidden">, here now</span></b>
        <small>Sales</small>
      </li>
      <li>
        <span class="indicator indicator-circle indicator-bottom">
          <span class="avatar avatar-warning" aria-hidden="true">SA</span>
        </span>
        <b>Sara</b>
        <small>Photos</small>
      </li>
      <li>
        <span class="indicator indicator-circle indicator-bottom">
          <span class="avatar avatar-error" aria-hidden="true">OT</span>
          <span class="indicator-item indicator-success"></span>
        </span>
        <b>Omar<span class="visually-hidden">, here now</span></b>
        <small>Finance</small>
      </li>
      <li>
        <span class="indicator indicator-circle indicator-bottom">
          <span class="avatar avatar-info" aria-hidden="true">LB</span>
        </span>
        <b>Lena</b>
        <small>Support</small>
      </li>
      <li>
        <span class="indicator indicator-circle indicator-bottom">
          <span class="avatar avatar-neutral" aria-hidden="true">EN</span>
          <span class="indicator-item indicator-success"></span>
        </span>
        <b>Emi<span class="visually-hidden">, here now</span></b>
        <small>Design</small>
      </li>
      <li>
        <span class="indicator indicator-circle indicator-bottom">
          <span class="avatar avatar-success" aria-hidden="true">PV</span>
        </span>
        <b>Paul</b>
        <small>Delivery</small>
      </li>
      <li>
        <span class="indicator indicator-circle indicator-bottom">
          <span class="avatar avatar-error" aria-hidden="true">AK</span>
          <span class="indicator-item indicator-success"></span>
        </span>
        <b>Aida<span class="visually-hidden">, here now</span></b>
        <small>Sales</small>
      </li>
      <li>
        <span class="indicator indicator-circle indicator-bottom">
          <span class="avatar avatar-primary" aria-hidden="true">RT</span>
        </span>
        <b>Reza</b>
        <small>Code</small>
      </li>
    </ul>
  </div>
</article>`,
  names: { "li > b": "Name", "li > small": "Second line" },
  rows: [
    {
      label: "Here now",
      as: "switch",
      adds: [
        { in: ".indicator", html: '<span class="indicator-item indicator-success"></span>' },
        { in: "b", html: '<span class="visually-hidden">, here now</span>' },
      ],
    },
  ],
};
export default about;
