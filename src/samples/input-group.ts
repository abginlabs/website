import type { ComponentGuide } from "../lib/docs/sample";

export const guide: ComponentGuide = {
  lead: "Puts icons, units, buttons and a counter inside a field.",
  tile: {
    also: "addon prefix suffix floating label",
    size: "small",
  },
  sheets: ["input-group"],
  kinds: true,
  samples: [
    {
      title: "Basic",
      columns: true,
      code: `<div class="input [[input-group]]">
  <span class="[[input-addon]]">https://</span>
  <input placeholder="example.com" aria-label="Website" />
</div>`,
    },
    {
      title: "Icon and unit",
      formerly: ["icons-and-units"],
      note: "What stands before the input is at the start, what stands after it is at the end.",
      columns: true,
      code: `<div class="input input-group">
  [[{{mail}}]]
  <input type="email" placeholder="you@example.com" aria-label="Email" />
</div>
<div class="input input-group">
  <input inputmode="decimal" value="72" aria-label="Weight in kilograms" />
  [[<span>kg</span>]]
</div>
<div class="input input-group">
  [[<span>$</span>]]
  <input inputmode="decimal" value="12.50" aria-label="Price in dollars for a kilogram" />
  [[<span class="input-addon">per kg</span>]]
</div>
<div class="input input-group">
  <input placeholder="Coupon" aria-label="Coupon" />
  [[<button class="btn">Apply</button>]]
</div>`,
    },
    {
      title: "Show the password",
      formerly: ["buttons"],
      note: "The button is empty: it draws its own picture. The password hides again before the form is sent.",
      columns: true,
      code: `<div class="input input-group">
  <input type="password" value="blue-tulip" autocomplete="current-password" aria-label="Password" />
  <button type="button" class="[[input-reveal]]" aria-label="Show password"></button>
</div>`,
    },
    {
      title: "How strong it is",
      formerly: ["what-a-password-needs"],
      note: "Each rule is a pattern of yours. Check the password again on your server.",
      columns: true,
      code: `<div class="field">
  <label class="field-label" for="new">New password</label>
  <div class="input input-group">
    <input id="new" type="password" autocomplete="new-password" value="tulip7" />
    <button type="button" class="input-reveal" aria-label="Show password"></button>
  </div>
  <ul class="[[input-rules]]">
    <li [[data-pattern=".{8}"]]>8 letters or more</li>
    <li [[data-pattern="\\d"]]>A number</li>
    <li [[data-pattern="\\p{Lu}"]]>A capital letter</li>
  </ul>
</div>`,
    },
    {
      title: "Copy and clear",
      columns: true,
      code: `<div class="input input-group">
  <input value="ab_7f3k-92md" readonly aria-label="Your key" />
  <button type="button" class="[[input-copy]]" aria-label="Copy"></button>
</div>
<div class="input input-group">
  <input value="Shiraz" aria-label="City" />
  <button type="button" class="[[input-clear]]" aria-label="Clear"></button>
</div>`,
    },
    {
      title: "Counter",
      note: "Near the end it turns to the color of a warning, and at the end to the color of an error.",
      columns: true,
      code: `<div class="input input-group">
  <input [[maxlength="20"]] value="Spring in Shiraz" aria-label="Title" />
  <span class="[[input-count]]"></span>
</div>`,
    },
    {
      title: "Floating label",
      formerly: ["the-label-inside"],
      note: "Keep the placeholder with one space: it tells the style that the field is empty.",
      columns: true,
      code: `<div class="input input-group">
  <label class="[[input-float]]"><span>Full name</span><input autocomplete="name" [[placeholder=" "]] /></label>
</div>
<div class="input input-group field-outline">
  <label class="[[input-float]]"><span>City</span><input value="Shiraz" [[placeholder=" "]] /></label>
</div>`,
    },
    {
      title: "Card and phone numbers as you type",
      formerly: ["typing-with-a-format"],
      note: "People see 4242 4242, and the form gets 42424242.",
      columns: true,
      code: `<div class="input input-group">
  <input class="[[input-format]]" [[data-format="card"]] inputmode="numeric" value="4242424242424242" aria-label="Card number" />
  <span class="[[input-brand]]"></span>
</div>
<div class="input input-group">
  <span class="[[input-currency]]"></span>
  <input class="input-format" [[data-format="money" data-currency="EUR"]] value="1234.5" aria-label="Price" />
</div>
<div class="input input-group" dir="ltr">
  <select class="input-addon" aria-label="Country code">
    <option [[data-mask="### ### ####"]]>+98</option>
    <option [[data-mask="## ## ## ## ##"]]>+33</option>
  </select>
  <input class="input-format" type="tel" value="9123456789" aria-label="Phone" />
</div>
<input class="input input-format" [[data-mask="\\A\\B-####"]] value="AB-1042" aria-label="Order" />`,
    },
  ],
  classes: [
    ["Inside", "input-float input-bar input-count input-brand input-currency"],
    ["Buttons", "input-reveal input-clear input-copy input-action"],
    ["Typing", "input-format"],
    ["Password", "input-rules input-strength"],
    ["Behavior", "input-group-check input-group-grow"],
  ],
  rows: [
    {
      title: "All formats",
      text: "Put input-format on the control and data-format beside it.",
      settings: [
        ["number", "1,234 in the marks of the language"],
        ["money", "1,234.50 with the decimals of the currency"],
        ["date", "12/21/2026, in the order and the calendar of the language"],
        ["time", "09:30"],
        ["expiry", "12/28, the end of a card"],
        ["phone", "+98 912 345 6789"],
        ["card", "4242 4242 4242 4242"],
        ["postcode", "K1A 0B1, for the country in data-country"],
      ],
    },
    {
      title: "Loading and right",
      text: "input-group-check shows the check by itself, as soon as what people typed is valid.",
      code: `<div class="input input-group" [[aria-busy="true"]]>…</div>
<div class="input input-group" [[data-state="valid"]]>…</div>
<div class="input input-group [[input-group-check]]">…</div>`,
    },
    {
      title: "Customize",
      text: "The box is an input, so it takes the colors, sizes and looks of one.",
      settings: [
        ["--ab-input-group-gap", "The space between the text and what stands beside it"],
        ["--ab-input-group-inset", "The space around a button inside"],
        ["--ab-input-group-icon", "The size of the icons"],
        ["--ab-input-group-rows", "The fewest lines of a textarea"],
        ["--ab-input-group-max-rows", "The most lines of a textarea that grows"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "The control needs a name of its own. A unit isn't part of it, so say it there: “Weight in kilograms”.",
        "Give each empty button a name with aria-label. It keeps the same name when it is pressed.",
        "A screen reader hears how much room is left near the end, not at every letter.",
        "Set the words data-copied, data-failed and data-left for a page in another language.",
      ],
    },
    {
      title: "Right-to-left",
      text: 'Start and end change sides by themselves. A phone number needs dir="ltr" on the group, so its country code stays in front.',
    },
  ],
};
