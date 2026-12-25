import type { About } from "./types.ts";

const about: About = {
  title: "Ranking",
  group: "Charts",
  text: "The first ones of something, each on a bar as long as its share.",
  find: "top pages countries best",
  needs: [],
  look: ["sweep", "oklch(42% 0.09 175)", 60],
  empty: "No visits yet",
  error: "Can't reach the numbers",
  html: `
<article class="card widget widget-m widget-ranking" data-surface="bar">
  <div class="widget-body">
    <h3 class="widget-title">Top pages</h3>
    <ol class="widget-rows">
      <li style="--ab-ranking-share: 1"><i></i><span>Home</span><b>8,120</b></li>
      <li style="--ab-ranking-share: 0.66"><i></i><span>Pricing</span><b>5,340</b></li>
      <li style="--ab-ranking-share: 0.54"><i></i><span>Docs</span><b>4,410</b></li>
      <li style="--ab-ranking-share: 0.37"><i></i><span>Blog</span><b>2,980</b></li>
      <li style="--ab-ranking-share: 0.2"><i></i><span>About us</span><b>1,620</b></li>
      <li style="--ab-ranking-share: 0.11"><i></i><span>Jobs</span><b>890</b></li>
      <li style="--ab-ranking-share: 0.07"><i></i><span>Contact</span><b>540</b></li>
    </ol>
  </div>
</article>`,
  names: { "li > span": "Name", "li > b": "Number" },
  rows: [{ label: "Length of the bar", as: "share", set: "--ab-ranking-share" }],
  follow: [{ in: ".widget-rows > li", read: "b", to: "--ab-ranking-share", by: "first" }],
  options: [
    {
      label: "Color of the bars",
      as: "color",
      set: "--ab-ranking-color",
      help: "Keep it quiet, because the names stand on it.",
    },
  ],
};
export default about;
