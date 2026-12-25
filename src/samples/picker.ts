import type { ComponentGuide } from "../lib/docs/sample";

interface Wheel {
  label: string;
  name: string;
  rows: readonly (string | number)[];
  checked: string | number;
  /** The rows the code shows, with a word about the others. */
  shown?: readonly (string | number)[];
  rest?: string;
  disabled?: readonly (string | number)[];
}

const wheel = ({ label, name, rows, checked, shown, rest, disabled = [] }: Wheel, live: boolean) =>
  `  <div class="picker-wheel" role="radiogroup" aria-label="${label}">
${(live ? rows : (shown ?? rows))
  .map(
    (row) =>
      `    <label class="picker-item"><input type="radio" name="${name}" value="${row}"${row === checked ? " checked" : ""}${disabled.includes(row) ? " [[disabled]]" : ""} /><span>${row}</span></label>`,
  )
  .join("\n")}${!live && rest ? `\n    <!-- ${rest} -->` : ""}
  </div>`;

const picker = (legend: string, wheels: readonly (Wheel | string)[]) => {
  const write = (live: boolean) => `<fieldset class="picker">
  <legend class="visually-hidden">${legend}</legend>
${wheels.map((one) => (typeof one === "string" ? one : wheel(one, live))).join("\n")}
</fieldset>`;
  return { code: write(false), live: write(true) };
};

const upTo = (last: number, first = 1) =>
  Array.from({ length: last - first + 1 }, (_, index) => index + first);
const two = (numbers: readonly number[]) => numbers.map((one) => String(one).padStart(2, "0"));
const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export const guide: ComponentGuide = {
  lead: "Wheels to turn, for a time, a date or a short list with an order.",
  tile: {
    also: "wheel spinner time",
    size: "tiny",
  },
  sheets: ["picker"],
  samples: [
    {
      title: "Basic",
      note: "Each wheel is a group of radio buttons, so a form sends it like any other.",
      code: `<fieldset class="[[picker]]">
  <legend class="visually-hidden">Order</legend>
  <div class="[[picker-wheel]]" role="radiogroup" aria-label="Size">
    <label class="[[picker-item]]"><input type="radio" name="size" value="s" /><span>Small</span></label>
    <label class="[[picker-item]]"><input type="radio" name="size" value="m" checked /><span>Medium</span></label>
    <label class="[[picker-item]]"><input type="radio" name="size" value="l" /><span>Large</span></label>
    <label class="[[picker-item]]"><input type="radio" name="size" value="xl" /><span>Extra large</span></label>
  </div>
</fieldset>`,
    },
    {
      title: "Time",
      ...picker("Alarm", [
        {
          label: "Hour",
          name: "hour",
          rows: upTo(12),
          checked: 7,
          shown: [6, 7, 8],
          rest: "1 to 12",
        },
        {
          label: "Minute",
          name: "minute",
          rows: two(upTo(59, 0)),
          checked: "30",
          shown: ["29", "30", "31"],
          rest: "00 to 59",
        },
        { label: "AM or PM", name: "half", rows: ["AM", "PM"], checked: "AM" },
      ]),
    },
    {
      title: "Date",
      ...picker("Birthday", [
        {
          label: "Day",
          name: "day",
          rows: upTo(31),
          checked: 21,
          shown: [20, 21, 22],
          rest: "1 to 31",
        },
        {
          label: "Month",
          name: "month",
          rows: months,
          checked: "March",
          shown: months.slice(1, 4),
          rest: "all twelve",
        },
        {
          label: "Year",
          name: "year",
          rows: upTo(2026, 1950),
          checked: 1996,
          shown: [1995, 1996, 1997],
          rest: "1950 to 2026",
        },
      ]),
    },
    {
      title: "A word beside the wheel",
      formerly: ["a-word-beside-a-wheel"],
      ...picker("Timer", [
        {
          label: "Hours",
          name: "hours",
          rows: upTo(23, 0),
          checked: 0,
          shown: [0, 1, 2],
          rest: "0 to 23",
        },
        `  <span class="[[picker-label]]" aria-hidden="true">hours</span>`,
        {
          label: "Minutes",
          name: "minutes",
          rows: upTo(59, 0),
          checked: 15,
          shown: [14, 15, 16],
          rest: "0 to 59",
        },
        `  <span class="[[picker-label]]" aria-hidden="true">min</span>`,
      ]),
    },
    {
      title: "Rows nobody can choose",
      formerly: ["rows-you-can-t-choose"],
      note: "The wheel goes past them and stops on the nearest free one.",
      ...picker("Table", [
        {
          label: "Time",
          name: "table",
          rows: ["18:00", "18:30", "19:00", "19:30", "20:00", "20:30", "21:00"],
          checked: "19:30",
          disabled: ["19:00", "20:00"],
        },
      ]),
    },
  ],
  classes: [["Inside", "picker-label"]],
  rows: [
    {
      title: "Set a value from your script",
      text: "The wheel turns to it. No events fire, as when you set checked yourself.",
      code: `import { turnPicker } from "@abgin/ui/picker";

turnPicker(form.querySelector("[name=hour][value='9']"));`,
    },
    {
      title: "Customize",
      settings: [
        ["--ab-picker-row", "How tall a row is"],
        ["--ab-picker-rows", "How many rows people see"],
        ["--ab-picker-text", "The size of the text"],
        ["--ab-picker-gap", "The space between the wheels"],
        ["--ab-picker-band", "The color of the band"],
        ["--ab-picker-band-radius", "The corners of the band"],
        ["--ab-picker-fade", "How faint the rows get at the top and the bottom"],
        ["--ab-picker-max", "The widest it gets"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Name each wheel with aria-label, and the whole picker with a legend.",
        "Tab goes to the next wheel, the up and down arrows turn it.",
        "Best on a phone. With a keyboard, typing a date or a time is quicker.",
        "It works without the script too: people scroll a wheel or press a row.",
      ],
    },
    {
      title: "Right-to-left",
      text: "The first wheel is on the right, so a date reads in the order of the language.",
    },
  ],
};
