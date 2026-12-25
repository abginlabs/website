import type { About } from "./types.ts";

const about: About = {
  title: "List",
  group: "Work",
  first: true,
  text: "The newest or the best of something. The rows are Abgin's own list.",
  find: "orders people latest table",
  needs: ["list", "avatar"],
  look: ["glow", "oklch(82% 0.13 160)", 55],
  empty: "No orders yet",
  error: "Can't reach the shop",
  html: `
<article class="card widget widget-m widget-list" data-surface="bar">
  <div class="widget-body">
    <h3 class="widget-title">Latest orders</h3>
    <ul class="list list-plain list-xs widget-rows">
      <li class="list-item">
        <span class="list-leading"><span class="avatar" aria-hidden="true">MR</span></span>
        <span class="list-content">
          <span class="list-title">Mina Rahimi</span>
          <span class="list-subtitle">Two chairs, a minute ago</span>
        </span>
        <span class="list-trailing">$240</span>
      </li>
      <li class="list-item">
        <span class="list-leading"><span class="avatar" aria-hidden="true">JK</span></span>
        <span class="list-content">
          <span class="list-title">Jonas Keller</span>
          <span class="list-subtitle">Desk lamp, 8 minutes ago</span>
        </span>
        <span class="list-trailing">$58</span>
      </li>
      <li class="list-item">
        <span class="list-leading"><span class="avatar" aria-hidden="true">SA</span></span>
        <span class="list-content">
          <span class="list-title">Sara Ahmadi</span>
          <span class="list-subtitle">Bookshelf, 20 minutes ago</span>
        </span>
        <span class="list-trailing">$310</span>
      </li>
      <li class="list-item">
        <span class="list-leading"><span class="avatar" aria-hidden="true">LB</span></span>
        <span class="list-content">
          <span class="list-title">Lena Brandt</span>
          <span class="list-subtitle">Rug, an hour ago</span>
        </span>
        <span class="list-trailing">$125</span>
      </li>
      <li class="list-item">
        <span class="list-leading"><span class="avatar" aria-hidden="true">OT</span></span>
        <span class="list-content">
          <span class="list-title">Omar Tahan</span>
          <span class="list-subtitle">Coffee table, an hour ago</span>
        </span>
        <span class="list-trailing">$180</span>
      </li>
      <li class="list-item">
        <span class="list-leading"><span class="avatar" aria-hidden="true">EN</span></span>
        <span class="list-content">
          <span class="list-title">Emi Nakano</span>
          <span class="list-subtitle">Two pillows, two hours ago</span>
        </span>
        <span class="list-trailing">$36</span>
      </li>
      <li class="list-item">
        <span class="list-leading"><span class="avatar" aria-hidden="true">PV</span></span>
        <span class="list-content">
          <span class="list-title">Paul Vidal</span>
          <span class="list-subtitle">Mirror, three hours ago</span>
        </span>
        <span class="list-trailing">$92</span>
      </li>
    </ul>
  </div>
</article>`,
  names: { ".list-trailing": "Number" },
  show: { ".list-leading": "Faces", ".list-subtitle": "Second line", ".list-trailing": "Numbers" },
};
export default about;
