import type { ComponentGuide } from "../lib/docs/sample";

export const guide: ComponentGuide = {
  lead: "A date to type or to pick, from a calendar that opens only when people ask for it.",
  tile: {
    also: "datepicker date picker",
    size: "small",
  },
  sheets: ["calendar", "date-field"],
  kinds: true,
  samples: [
    {
      title: "Basic",
      columns: true,
      code: `<div class="field">
  <label class="field-label" for="due">Due date</label>
  <div class="[[date-field]]">
    <input class="input" id="due" type="date" value="2027-03-16" />
  </div>
</div>`,
    },
    {
      title: "From and to",
      formerly: ["a-range"],
      note: "Two dates in one field share a calendar with two months.",
      columns: true,
      code: `<div class="field">
  <label class="field-label" for="from">Stay</label>
  <div class="date-field">
    [[<input class="input" id="from" type="date" value="2027-03-16" aria-label="Arrival" />]]
    [[<input type="date" value="2027-03-21" aria-label="Departure" />]]
  </div>
</div>`,
    },
    {
      title: "A time",
      note: "The list goes in steps of 15 minutes: a step counts seconds.",
      columns: true,
      code: `<div class="field">
  <label class="field-label" for="meeting">Meeting</label>
  <div class="date-field">
    <input class="input" id="meeting" [[type="time" step="900"]] min="08:00" max="19:00" value="10:30" />
  </div>
</div>`,
    },
    {
      title: "Quick choices",
      columns: true,
      code: `<div class="field">
  <label class="field-label" for="remind">Remind me</label>
  <div class="date-field" [[data-presets="today tomorrow next-week"]]>
    <input class="input" id="remind" type="date" />
  </div>
</div>
<div class="field">
  <label class="field-label" for="report">Report</label>
  <div class="date-field" [[data-presets="last-7 last-30 this-month last-month"]]>
    <input class="input" id="report" type="date" aria-label="From" />
    <input type="date" aria-label="To" />
  </div>
</div>`,
    },
    {
      title: "Days nobody can pick",
      formerly: ["days-you-cannot-pick"],
      note: "The weekend is the one of the reader's country: Saturday and Sunday in most, Friday in Iran.",
      columns: true,
      code: `<div class="field">
  <label class="field-label" for="delivery">Delivery</label>
  <div class="date-field" [[data-disabled-days="weekend"]] [[data-disabled-dates="2027-03-25 2027-03-26"]]>
    <input class="input" id="delivery" type="date" [[min="2027-03-10" max="2027-04-30"]] value="2027-03-16" />
  </div>
</div>`,
    },
    {
      title: "Persian calendar",
      formerly: ["languages-and-calendars"],
      note: "The field speaks the language around it. The form still gets an ordinary date, such as 2027-03-21.",
      columns: true,
      code: `<div class="field" [[lang="fa" dir="rtl"]]>
  <label class="field-label" for="safar">تاریخ سفر</label>
  <div class="date-field" data-choose-date="انتخاب تاریخ" data-today="امروز" data-clear="پاک کردن">
    <input class="input" id="safar" type="date" value="2027-03-21" data-digits="native" />
  </div>
</div>`,
    },
  ],
  classes: [
    [
      "Drawn by the script",
      "date-field-button date-field-panel date-field-presets date-field-foot",
    ],
    ["For a range", "date-field-box date-field-part date-field-dash date-field-summary"],
    ["For a time", "date-field-times date-field-time"],
  ],
  rows: [
    {
      title: "Customize",
      text: "The field itself is an input, so it takes the sizes, colors and looks of one.",
      settings: [
        ["--ab-date-field-max-size", "The widest the panel gets"],
        ["--ab-date-field-inset", "The space inside the panel"],
        ["--ab-date-field-offset", "The space between the field and the panel"],
        ["--ab-date-field-radius", "The corners of the panel"],
        ["--ab-date-field-bg", "The fill of the panel"],
        ["--ab-date-field-shadow", "The shadow under it"],
      ],
    },
    {
      title: "Words",
      text: "Set the words on the date field, for a page in another language.",
      settings: [
        ["data-choose-date", "Choose a date"],
        ["data-choose-time", "Choose a time"],
        ["data-today", "Today, or false for no button"],
        ["data-clear", "Clear, or false for no button"],
        ["data-days", "{count} days"],
        ["data-pick-end", "Now pick the end"],
        ["data-blocked", "This day can't be chosen."],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "People can always type the date. Alt and the down arrow open the calendar.",
        "In the calendar the arrow keys move and Enter chooses. Escape closes it and goes back to the field.",
        "Name both ends of a range with aria-label.",
        "Without the script people get the date field of their browser, and the form gets the same value.",
      ],
    },
    {
      title: "Right-to-left",
      text: "The button moves to the left end, and the calendar runs from right to left.",
    },
  ],
};
