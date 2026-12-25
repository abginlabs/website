import type { About } from "./types.ts";

const about: About = {
  title: "Inbox",
  group: "Work",
  text: "Messages or approvals that wait for an answer.",
  find: "mail messages approvals",
  needs: ["list", "avatar"],
  look: ["glow", "oklch(46% 0.18 262)", 45],
  empty: "Nothing new",
  error: "Can't reach the mail",
  html: `
<article class="card widget widget-m widget-inbox" data-surface="bar">
  <div class="widget-body">
    <h3 class="widget-title">Inbox</h3>
    <p class="widget-value">12</p>
    <div class="avatar-group" aria-hidden="true">
      <span class="avatar">MR</span>
      <span class="avatar">JK</span>
      <span class="avatar">SA</span>
      <span class="avatar">+9</span>
    </div>
    <p class="widget-note">3 new</p>
    <ul class="list list-plain list-xs widget-detail widget-rows">
      <li class="list-item" data-new>
        <span class="list-leading"><span class="avatar" aria-hidden="true">MR</span></span>
        <span class="list-content">
          <span class="list-title">Mina Rahimi<span class="visually-hidden">, new</span></span>
          <span class="list-subtitle">Can you approve the budget?</span>
        </span>
        <time class="list-trailing">9:42</time>
      </li>
      <li class="list-item" data-new>
        <span class="list-leading"><span class="avatar" aria-hidden="true">JK</span></span>
        <span class="list-content">
          <span class="list-title">Jonas Keller<span class="visually-hidden">, new</span></span>
          <span class="list-subtitle">The contract is ready to sign</span>
        </span>
        <time class="list-trailing">9:10</time>
      </li>
      <li class="list-item" data-new>
        <span class="list-leading"><span class="avatar" aria-hidden="true">SA</span></span>
        <span class="list-content">
          <span class="list-title">Sara Ahmadi<span class="visually-hidden">, new</span></span>
          <span class="list-subtitle">Photos for the new page</span>
        </span>
        <time class="list-trailing">8:55</time>
      </li>
      <li class="list-item">
        <span class="list-leading"><span class="avatar" aria-hidden="true">LB</span></span>
        <span class="list-content">
          <span class="list-title">Lena Brandt</span>
          <span class="list-subtitle">Thanks, that works for me</span>
        </span>
        <time class="list-trailing">Wed</time>
      </li>
      <li class="list-item">
        <span class="list-leading"><span class="avatar" aria-hidden="true">OT</span></span>
        <span class="list-content">
          <span class="list-title">Omar Tahan</span>
          <span class="list-subtitle">Invoice 118</span>
        </span>
        <time class="list-trailing">Wed</time>
      </li>
      <li class="list-item">
        <span class="list-leading"><span class="avatar" aria-hidden="true">EN</span></span>
        <span class="list-content">
          <span class="list-title">Emi Nakano</span>
          <span class="list-subtitle">Lunch on Friday?</span>
        </span>
        <time class="list-trailing">Tue</time>
      </li>
    </ul>
  </div>
</article>`,
  names: { ".list-title": "From", ".list-subtitle": "Message", ".list-trailing": "Time" },
  show: { ".avatar-group": "Faces in small", ".list-leading": "Faces", ".list-trailing": "Times" },
  rows: [
    {
      label: "New",
      as: "switch",
      attr: "data-new",
      adds: [{ in: ".list-title", html: '<span class="visually-hidden">, new</span>' }],
    },
  ],
};
export default about;
