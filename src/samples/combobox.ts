import type { ComponentGuide } from "../lib/docs/sample";

export const guide: ComponentGuide = {
  lead: "A field that suggests what to type, or a select you can search.",
  tile: {
    also: "autocomplete multiselect typeahead",
    size: "small",
    html: `<div class="combobox">
  <input class="input" list="tile-cities" value="Shiraz" />
  <datalist id="tile-cities"><option value="Shiraz"></option></datalist>
</div>`,
  },
  sheets: ["chip", "avatar", "combobox"],
  kinds: true,
  samples: [
    {
      title: "Basic",
      note: "People may still write something that is not in the list.",
      columns: true,
      code: `<div class="field">
  <label class="field-label" for="city">City</label>
  <div class="[[combobox]]">
    <input class="input" id="city" [[list="cities"]] />
    [[<datalist id="cities">]]
      <option value="Isfahan"></option>
      <option value="Kashan"></option>
      <option value="Shiraz"></option>
      <option value="Tabriz"></option>
    </datalist>
  </div>
</div>`,
    },
    {
      title: "Suggestions with a detail",
      note: "Typing finds the address and the name.",
      columns: true,
      code: `<div class="field">
  <label class="field-label" for="to">To</label>
  <div class="combobox">
    <input class="input" id="to" list="people" />
    <datalist id="people">
      <option value="mina@example.com">[[Mina Rahimi]]</option>
      <option value="navid@example.com">[[Navid Karimi]]</option>
      <option value="leila@example.com">[[Leila Ahmadi]]</option>
    </datalist>
  </div>
</div>`,
    },
    {
      title: "A select you can search",
      note: "Your select stays in the form. The script puts a field with a search in its place.",
      columns: true,
      code: `<div class="field">
  <label class="field-label" for="country">Country</label>
  <div class="combobox">
    [[<select class="select" id="country">]]
      <option value="">Choose a country</option>
      <option>Armenia</option>
      <option>Germany</option>
      <option>Iran</option>
      <option>Italy</option>
      <option>Japan</option>
      <option>Mexico</option>
    </select>
  </div>
</div>`,
    },
    {
      title: "Choose many",
      columns: true,
      code: `<div class="field">
  <label class="field-label" for="team">Team</label>
  <div class="combobox">
    <select class="select" id="team" [[multiple data-max="4"]] data-placeholder="Add people">
      <option data-avatar selected>Mina Rahimi</option>
      <option data-avatar>Navid Karimi</option>
      <option data-avatar selected>Leila Ahmadi</option>
      <option data-avatar>Omid Sadeghi</option>
      <option data-avatar>Tara Jalali</option>
    </select>
  </div>
</div>`,
    },
    {
      title: "Tags",
      note: "Enter or a comma makes a tag of what is written.",
      columns: true,
      code: `<div class="field">
  <label class="field-label" for="topics">Topics</label>
  <div class="combobox">
    <input class="input" id="topics" [[data-tags]] data-max="6" list="ideas" value="design, glass" placeholder="Add a topic" />
    <datalist id="ideas">
      <option value="color"></option>
      <option value="light"></option>
      <option value="motion"></option>
    </datalist>
  </div>
</div>`,
    },
    {
      title: "In groups",
      columns: true,
      code: `<div class="field">
  <label class="field-label" for="trip">Where to?</label>
  <div class="combobox">
    <select class="select" id="trip">
      <option value="">Choose a place</option>
      [[<optgroup label="By the sea">]]
        <option [[data-detail="An island of red sand"]]>Hormuz</option>
        <option [[data-detail="Between the forest and the water"]]>Ramsar</option>
      </optgroup>
      [[<optgroup label="In the mountains">]]
        <option [[data-detail="A village of yellow houses"]]>Masuleh</option>
        <option [[data-detail="Stone steps above a river"]]>Palangan</option>
      </optgroup>
    </select>
  </div>
</div>`,
    },
    {
      title: "From a server",
      formerly: ["options-from-your-application"],
      note: "The combobox asks for options a moment after the last key. Your app answers.",
      columns: true,
      code: `<div class="field">
  <label class="field-label" for="person">Person</label>
  <div class="combobox" id="ask" [[data-options="server"]]>
    <select class="select" id="person">
      <option value="">Find a person</option>
    </select>
  </div>
</div>

<script type="module">
  ask.addEventListener([["abgin:options"]], async ({ detail }) => {
    const people = await (await fetch("/people?name=" + encodeURIComponent(detail.query))).json();
    for (const option of [...person.options]) if (!option.selected) option.remove();
    person.append(...people.map(({ name, id }) => new Option(name, id)));
  });
</script>`,
    },
  ],
  classes: [
    [
      "Drawn by the script",
      "combobox-field combobox-value combobox-placeholder combobox-native combobox-list combobox-option combobox-match",
    ],
    [
      "Panel",
      "combobox-panel combobox-head combobox-search combobox-scroll combobox-group combobox-header combobox-text combobox-picture combobox-empty combobox-loading combobox-load combobox-foot combobox-count",
    ],
    [
      "Many and tags",
      "combobox-chip combobox-chip-text combobox-remove combobox-more combobox-tags combobox-type",
    ],
  ],
  rows: [
    {
      title: "Only from the list",
      text: "With data-strict the field takes only what the list has. The field around it says what is wrong.",
      code: `<div class="field field-validate" data-strict="Pick a branch from the list.">
  <label class="field-label" for="branch">Branch</label>
  <div class="combobox">
    <input class="input" id="branch" list="branches" [[data-strict]] />
    <datalist id="branches"><option value="main"></option></datalist>
  </div>
  <p class="field-error"></p>
</div>`,
    },
    {
      title: "Words",
      text: "Set the words on the combobox, for a page in another language.",
      settings: [
        ["data-search", "Search"],
        ["data-empty", "No matches"],
        ["data-loading", "Loading…"],
        ["data-load", "Load more"],
        ["data-all", "Select all"],
        ["data-none", "Clear"],
        ["data-chosen", "{count} chosen"],
        ["data-remove", "Remove {item}"],
        ["data-placeholder", "Choose"],
      ],
    },
    {
      title: "Customize",
      text: "The field takes the sizes, colors and looks of an input.",
      settings: [
        ["--ab-combobox-max-block", "The tallest the list gets before it scrolls"],
        ["--ab-combobox-max-size", "The widest the list gets"],
        ["--ab-combobox-inset", "The space inside the list"],
        ["--ab-combobox-offset", "The space between the field and the list"],
        ["--ab-combobox-radius", "The corners of the list"],
        ["--ab-combobox-bg", "The fill of the list"],
        ["--ab-combobox-shadow", "The shadow under it"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Give it a label. The list takes the same name.",
        "The arrow keys move, Enter chooses, Escape closes. The focus stays in the field.",
        "Backspace takes the last chip away, so many chips are still one stop for the keyboard.",
        'Checkers such as axe complain about autocomplete="abgin-off". It is on purpose, so the browser doesn’t put its own list over this one.',
        "Without the script people get the list of their browser, and the form gets the same value.",
      ],
    },
    {
      title: "Right-to-left",
      text: "The list, the arrow and the chips move to the other side. There is nothing to set.",
    },
  ],
};
