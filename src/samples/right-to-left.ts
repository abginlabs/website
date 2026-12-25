import type { ComponentGuide } from "../lib/docs/sample";

export const guide: ComponentGuide = {
  lead: "One attribute turns everything round, for Persian, Arabic, Hebrew and every language that reads that way.",
  sheets: ["code", "icon"],
  samples: [
    {
      title: "Basic",
      note: "On the page, or on one part of it. Name the language too, so it is read aloud well.",
      code: `<div class="card" [[dir="rtl"]] lang="fa">
  <div class="card-body">
    <h3 class="card-title">سفارش ۱۰۴۲</h3>
    <p>فردا به شیراز می‌رسد.</p>
    <progress class="progress progress-primary" value="60" max="100" aria-label="ارسال"></progress>
    <div class="card-actions">
      <button class="btn btn-primary">پیگیری</button>
      <button class="btn">لغو</button>
    </div>
  </div>
</div>`,
      columns: true,
    },
    {
      title: "Arrows",
      note: "An icon that points forward turns round with this class. A check or a clock stays as it is.",
      code: `<button class="btn btn-primary" dir="rtl" lang="fa">
  ادامه
  [[{{arrow-right.icon mirror-rtl}}]]
</button>
<button class="btn btn-primary">
  Continue
  [[{{arrow-right.icon mirror-rtl}}]]
</button>`,
      live: `<button class="btn btn-primary" dir="rtl" lang="fa">ادامه {{arrow-right.icon mirror-rtl}}</button>
<button class="btn btn-primary">Continue {{arrow-right.icon mirror-rtl}}</button>`,
    },
    {
      title: "Names and numbers",
      note: "A word from the other direction keeps its place in the sentence.",
      wide: true,
      code: `<p dir="rtl" lang="fa">[[<bdi>Mina Karimi</bdi>]] و ۳ نفر دیگر</p>`,
    },
    {
      title: "Code stays from left to right",
      wide: true,
      code: `<p dir="rtl" lang="fa">
  بنویسید <code class="code-inline" [[dir="ltr"]]>npm install @abgin/css</code>
</p>`,
    },
    {
      title: "Tabs",
      note: "The arrow keys turn round too. Here the left one goes forward.",
      wide: true,
      code: `<div class="tabs" dir="rtl" lang="fa">
  <div class="tabs-list" role="tablist" aria-label="حساب">
    <button class="tab" role="tab" id="me" aria-controls="me-panel" aria-selected="true">نمایه</button>
    <button class="tab" role="tab" id="bills" aria-controls="bills-panel" aria-selected="false">پرداخت</button>
    <button class="tab" role="tab" id="team" aria-controls="team-panel" aria-selected="false">گروه</button>
  </div>
  <div class="tabs-panel" role="tabpanel" id="me-panel" aria-labelledby="me">نام و عکس شما.</div>
  <div class="tabs-panel" role="tabpanel" id="bills-panel" aria-labelledby="bills" hidden>کارت‌ها و صورت‌حساب‌ها.</div>
  <div class="tabs-panel" role="tabpanel" id="team-panel" aria-labelledby="team" hidden>همکاران شما.</div>
</div>`,
    },
    {
      title: "Your own CSS",
      note: "Write start and end in place of left and right.",
      codeOnly: true,
      code: `.photo {
  [[margin-inline-start]]: var(--ab-gap-group);
  translate: calc(1rem * [[var(--ab-direction-sign)]]);
}`,
    },
    {
      title: "A font",
      note: "Abgin has none for these letters, so the device chooses. Name one in your theme.",
      codeOnly: true,
      code: `{
  "name": "ocean",
  "light": { "primary": "oklch(52% 0.12 210)" },
  "font": { "text": "[[Vazirmatn, sans-serif]]" }
}`,
      more: ["Make a theme", "/docs/styling/themes/"],
    },
  ],
  rows: [
    {
      title: "What turns round, and what stays",
      points: [
        "Turns: the layout, the gaps, drawers, tabs, sliders and where a menu opens.",
        "Stays: pictures, logos, checks, clocks, play buttons, and the light of the styles.",
      ],
    },
  ],
};
