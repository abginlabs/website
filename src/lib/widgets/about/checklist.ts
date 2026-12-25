import type { About } from "./types.ts";

const about: About = {
  title: "Checklist",
  group: "Work",
  text: "What is left to do, with a box to tick. The box is Abgin's checkbox.",
  find: "tasks todo done",
  needs: ["checkbox"],
  look: ["glow", "oklch(46% 0.12 165)", 40],
  empty: "Nothing left to do",
  error: "Can't reach your tasks",
  html: `
<article class="card widget widget-m widget-checklist" data-surface="bar">
  <div class="widget-body">
    <h3 class="widget-title">To do today</h3>
    <p class="widget-value widget-from-m">4 left</p>
    <p class="widget-note widget-from-m">2 of 6 done</p>
    <ul class="widget-detail widget-rows">
      <li>
        <label><input class="checkbox" type="checkbox" checked /><span>Send the offer</span><time>9:30</time></label>
      </li>
      <li><label><input class="checkbox" type="checkbox" /><span>Call the bank</span><time>11:00</time></label></li>
      <li><label><input class="checkbox" type="checkbox" /><span>Review designs</span><time>13:00</time></label></li>
      <li>
        <label><input class="checkbox" type="checkbox" checked /><span>Order new chairs</span><time>14:30</time></label>
      </li>
      <li><label><input class="checkbox" type="checkbox" /><span>Plan next week</span><time>16:00</time></label></li>
      <li><label><input class="checkbox" type="checkbox" /><span>Write to Omar</span><time>17:30</time></label></li>
    </ul>
  </div>
</article>`,
  names: { "label > span": "Task" },
  show: { "label > time": "Times" },
};
export default about;
