import type { About } from "./types.ts";

const about: About = {
  title: "Memo",
  group: "Pictures",
  text: "A few words to yourself, on ruled paper. It shows whole lines only.",
  find: "note paper reminder",
  needs: [],
  look: ["glow", "oklch(88% 0.13 95)", 30],
  empty: "Nothing written yet",
  error: "Can't reach your notes",
  html: `
<article class="card widget widget-m widget-memo" data-surface="bar">
  <div class="widget-body">
    <h3 class="widget-title">For the meeting</h3>
    <p class="widget-text">Ask Mina about the new price list. Show the two drafts, the blue one first. Omar needs an answer on the chairs before noon. Book the big room for Tuesday, and bring the samples from the shelf. Thank Lena for the photos.</p>
    <p class="widget-note">Changed two hours ago</p>
  </div>
</article>`,
  options: [
    { label: "Color of the strip", as: "color", set: "--ab-memo-color" },
    { label: "Title on it", as: "color", set: "--ab-memo-ink" },
  ],
};
export default about;
