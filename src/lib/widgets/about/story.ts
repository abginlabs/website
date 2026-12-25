import type { About } from "./types.ts";

const about: About = {
  title: "Story",
  group: "Pictures",
  text: "A piece of news or a post, with its picture.",
  find: "news blog post article",
  needs: [],
  look: ["tint", "oklch(90% 0.05 85)", 0],
  empty: "No posts yet",
  error: "Can't reach the blog",
  html: `
<article class="card widget widget-m widget-story" data-surface="bar">
  <div class="widget-body">
    <img class="widget-picture" src="story.jpg" alt="" />
    <h3 class="widget-title">A calmer desk in ten minutes</h3>
    <p class="widget-text widget-from-l">Three small habits that keep the table clear, and the head too.</p>
    <p class="widget-note">Studio blog, 4 minutes</p>
  </div>
</article>`,
  names: { ".widget-title": "Headline" },
  show: { ".widget-text": "Text in large" },
};
export default about;
