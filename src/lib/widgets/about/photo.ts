import type { About } from "./types.ts";

const about: About = {
  title: "Photo",
  group: "Pictures",
  first: true,
  text: "One picture from edge to edge, with a few words that read on any picture.",
  find: "image memory gallery",
  needs: [],
  look: null,
  empty: "No photos yet",
  error: "Can't reach the photos",
  html: `
<article class="card widget widget-m widget-photo" data-surface="bar">
  <img class="widget-art" src="photo.jpg" alt="A mountain over a sea of clouds" />
  <div class="widget-body">
    <h3 class="widget-title">Above the clouds</h3>
    <p class="widget-note">Two years ago today</p>
  </div>
</article>`,
  options: [
    {
      label: "The part that always shows",
      as: "focus",
      set: "--ab-photo-position",
      of: ".widget-art",
    },
    {
      label: "Color of the shade",
      as: "color",
      set: "--ab-photo-shade",
      help: "Keep it dark: the words are white.",
    },
  ],
};
export default about;
