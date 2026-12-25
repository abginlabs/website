import type { About } from "./types.ts";

const about: About = {
  title: "Alert",
  group: "Work",
  text: "The one thing that needs you now, and what you can do about it.",
  find: "warning problem error action",
  needs: ["button"],
  look: ["sweep", "oklch(50% 0.19 22)", 30],
  empty: "All is well",
  error: "Can't reach the server",
  html: `
<article class="card widget widget-m widget-alert" data-surface="bar" data-level="warning">
  <div class="widget-body">
    <span class="widget-sign">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 4 2.8 19.5h18.4Z" />
        <path d="M12 10v4M12 16.8v.1" />
      </svg>
    </span>
    <h3 class="widget-title">Storage is almost full</h3>
    <p class="widget-note widget-from-m">New files stop uploading in about two days.</p>
    <ul class="widget-rows widget-from-l">
      <li><span>Used</span><b>460 of 500 GB</b></li>
      <li><span>Biggest</span><b>Videos, 210 GB</b></li>
    </ul>
    <p class="widget-actions">
      <button class="btn btn-primary btn-sm">Make room</button>
      <button class="btn btn-ghost btn-sm">Later</button>
    </p>
  </div>
</article>`,
  names: { ".widget-note": "What it means", "li > span": "Name", "li > b": "Answer" },
  show: { ".widget-sign": "Icon", ".widget-rows": "Facts in large", ".widget-actions": "Buttons" },
  options: [
    {
      label: "How bad is it",
      as: "choice",
      attr: "data-level",
      values: {
        "Something to know": "info",
        "Went well": "success",
        "Needs an answer soon": "warning",
        Broken: "error",
      },
    },
  ],
};
export default about;
