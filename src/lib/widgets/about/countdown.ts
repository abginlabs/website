import type { About } from "./types.ts";

const about: About = {
  title: "Countdown",
  group: "Time",
  text: "The time left until something starts.",
  find: "sale launch event timer",
  needs: ["countdown"],
  script: "autoInit",
  look: ["sweep", "oklch(45% 0.2 305)", 45],
  empty: "Nothing to wait for",
  error: "Can't show the time",
  html: `
<article class="card widget widget-m widget-countdown" data-surface="bar">
  <div class="widget-body">
    <h3 class="widget-title">New year sale</h3>
    <div class="countdown" role="timer" aria-label="Time left until the sale" data-countdown-to="2027-01-01T00:00:00Z">
      <span class="countdown-unit" data-unit="days">
        <span class="countdown-value"></span>
        <span class="countdown-label">days</span>
      </span>
      <span class="countdown-unit" data-unit="hours">
        <span class="countdown-value"></span>
        <span class="countdown-label">hours</span>
      </span>
      <span class="countdown-unit" data-unit="minutes">
        <span class="countdown-value"></span>
        <span class="countdown-label">minutes</span>
      </span>
      <span class="countdown-unit" data-unit="seconds">
        <span class="countdown-value"></span>
        <span class="countdown-label">seconds</span>
      </span>
    </div>
    <p class="widget-note">Starts on 1 January</p>
  </div>
</article>`,
  written: [".countdown-value"],
};
export default about;
