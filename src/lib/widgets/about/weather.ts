import type { About } from "./types.ts";

const about: About = {
  title: "Weather",
  group: "Weather",
  first: true,
  text: "Now, the next hours and the next days. It can take the color of the sky.",
  find: "sun rain temperature forecast",
  needs: [],
  look: ["glow", "oklch(58% 0.15 245)", -30],
  empty: "No place chosen",
  error: "Can't reach the weather",
  html: `
<article class="card widget widget-m widget-weather" data-surface="bar">
  <div class="widget-body">
    <h3 class="widget-title">Tehran</h3>
    <span class="widget-sky" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Sunny">
        <circle cx="12" cy="12" r="4.5" fill="currentColor" />
        <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5" />
      </svg>
    </span>
    <p class="widget-value">21°</p>
    <p class="widget-note">Sunny, 13° to 24°</p>
    <ul class="widget-detail widget-hours">
      <li>
        <time>14</time>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Sunny">
          <circle cx="12" cy="12" r="4.5" fill="currentColor" />
          <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5" />
        </svg>
        <b>23°</b>
      </li>
      <li>
        <time>16</time>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Sunny">
          <circle cx="12" cy="12" r="4.5" fill="currentColor" />
          <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5" />
        </svg>
        <b>24°</b>
      </li>
      <li>
        <time>18</time>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Cloudy">
          <path d="M7 19a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 11.2 4 4 0 0 1 17.5 19Z" fill="currentColor" />
        </svg>
        <b>21°</b>
      </li>
      <li>
        <time>20</time>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Clear night">
          <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z" fill="currentColor" />
        </svg>
        <b>17°</b>
      </li>
    </ul>
    <ul class="widget-rows widget-days">
      <li>
        <b>Fri</b>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Sunny">
          <circle cx="12" cy="12" r="4.5" fill="currentColor" />
          <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5" />
        </svg>
        <span>13°</span>
        <i style="--ab-weather-low: 0.22; --ab-weather-high: 0.89"></i>
        <b>25°</b>
      </li>
      <li>
        <b>Sat</b>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Cloudy">
          <path d="M7 19a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 11.2 4 4 0 0 1 17.5 19Z" fill="currentColor" />
        </svg>
        <span>14°</span>
        <i style="--ab-weather-low: 0.28; --ab-weather-high: 0.72"></i>
        <b>22°</b>
      </li>
      <li>
        <b>Sun</b>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Rain">
          <path d="M7 15a4 4 0 0 1-.6-8A5.6 5.6 0 0 1 17.6 8 3.6 3.6 0 0 1 17 15Z" fill="currentColor" />
          <path d="M8 19l-.7 2M12.4 19l-.7 2M16.8 19l-.7 2" />
        </svg>
        <span>11°</span>
        <i style="--ab-weather-low: 0.11; --ab-weather-high: 0.44"></i>
        <b>17°</b>
      </li>
      <li>
        <b>Mon</b>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Rain">
          <path d="M7 15a4 4 0 0 1-.6-8A5.6 5.6 0 0 1 17.6 8 3.6 3.6 0 0 1 17 15Z" fill="currentColor" />
          <path d="M8 19l-.7 2M12.4 19l-.7 2M16.8 19l-.7 2" />
        </svg>
        <span>9°</span>
        <i style="--ab-weather-low: 0; --ab-weather-high: 0.33"></i>
        <b>15°</b>
      </li>
      <li>
        <b>Tue</b>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Sunny">
          <circle cx="12" cy="12" r="4.5" fill="currentColor" />
          <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5" />
        </svg>
        <span>12°</span>
        <i style="--ab-weather-low: 0.17; --ab-weather-high: 1"></i>
        <b>27°</b>
      </li>
    </ul>
  </div>
</article>`,
  icons: {
    Sunny:
      '<circle cx="12" cy="12" r="4.5" fill="currentColor"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>',
    Cloudy:
      '<path d="M7 19a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 11.2 4 4 0 0 1 17.5 19Z" fill="currentColor"/>',
    Rain: '<path d="M7 15a4 4 0 0 1-.6-8A5.6 5.6 0 0 1 17.6 8 3.6 3.6 0 0 1 17 15Z" fill="currentColor"/><path d="M8 19l-.7 2M12.4 19l-.7 2M16.8 19l-.7 2"/>',
    Snow: '<path d="M7 15a4 4 0 0 1-.6-8A5.6 5.6 0 0 1 17.6 8 3.6 3.6 0 0 1 17 15Z" fill="currentColor"/><path d="M8 19v.1M12 21v.1M16 19v.1"/>',
    Storm:
      '<path d="M7 15a4 4 0 0 1-.6-8A5.6 5.6 0 0 1 17.6 8 3.6 3.6 0 0 1 17 15Z" fill="currentColor"/><path d="M12.5 17l-2 3h3l-2 3"/>',
    "Clear night":
      '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z" fill="currentColor"/>',
  },
  names: {
    "li > time": "Hour",
    ".widget-hours b": "Degrees",
    ".widget-days > li > b:first-child": "Day",
    ".widget-days span": "Lowest",
    ".widget-days b": "Highest",
  },
  show: {
    ".widget-hours": "The next hours",
    ".widget-days": "The next days",
    ".widget-sky": "Icon",
  },
  follow: [
    {
      in: ".widget-days > li",
      by: "scale",
      to: "i",
      low: ["span", "--ab-weather-low"],
      high: ["b:last-child", "--ab-weather-high"],
    },
  ],
  options: [
    {
      label: "Color of the sky",
      as: "choice",
      attr: "data-sky",
      values: {
        "Your own": null,
        Clear: "clear",
        Clouds: "clouds",
        Rain: "rain",
        Snow: "snow",
        Storm: "storm",
        Night: "night",
      },
      brings: { "data-theme": "tint" },
      drops: ["--ab-widget-color", "--ab-widget-bg"],
    },
  ],
};
export default about;
