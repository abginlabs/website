import type { About } from "./types.ts";

const about: About = {
  title: "Player",
  group: "Pictures",
  text: "What is playing now, and the buttons.",
  find: "music song podcast cover",
  needs: ["button", "progress"],
  look: ["glow", "oklch(40% 0.15 25)", 50],
  empty: "Nothing is playing",
  error: "Can't reach the speaker",
  html: `
<article class="card widget widget-m widget-player" data-surface="bar" data-playing>
  <div class="widget-body">
    <img class="widget-cover" src="cover.jpg" alt="" />
    <h3 class="widget-title">Golden Hour</h3>
    <p class="widget-note">Nora Field</p>
    <div class="widget-time widget-from-m">
      <progress class="progress" value="0.4" aria-label="Played"></progress>
      <time>1:24</time>
      <time>3:36</time>
    </div>
    <p class="widget-actions">
      <button class="btn btn-ghost btn-circle btn-sm" aria-label="Back">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M19 6v12L9.5 12ZM5 6h2.5v12H5Z" />
        </svg>
      </button>
      <button class="btn btn-primary btn-circle btn-sm" aria-label="Pause">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M7 5h3.5v14H7ZM13.5 5H17v14h-3.5Z" />
        </svg>
      </button>
      <button class="btn btn-ghost btn-circle btn-sm" aria-label="Next">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M5 6v12l9.5-6ZM16.5 6H19v12h-2.5Z" />
        </svg>
      </button>
    </p>
  </div>
</article>`,
  names: { ".widget-title": "Song", ".widget-note": "Artist", ".widget-time > time": "Time" },
  show: { ".widget-time": "How far it is", ".widget-actions": "Buttons" },
  options: [
    {
      label: "Playing",
      as: "switch",
      attr: "data-playing",
      turns: {
        on: ".btn-primary",
        yes: ["Pause", '<path d="M7 5h3.5v14H7ZM13.5 5H17v14h-3.5Z"/>'],
        no: ["Play", '<path d="M8 5v14l11-7Z"/>'],
      },
    },
  ],
};
export default about;
