import type { ComponentGuide } from "../lib/docs/sample";

const mail = (from: string, subject: string) => `    <li>
      <a class="list-item" href="/mail">
        <span class="list-content">
          <span class="list-title">${from}</span>
          <span class="list-subtitle">${subject}</span>
        </span>
      </a>
    </li>`;

const list = `  <ul class="list">
${mail("Mina Rahimi", "The tickets for Friday")}
${mail("Navid Karimi", "Photos of the garden")}
  </ul>`;

export const guide: ComponentGuide = {
  lead: "Pull a list down to get what is new. For phones and tablets.",
  tile: {
    also: "pull to refresh reload",
    html: `<span class="spinner spinner-lg"></span>`,
  },
  sheets: ["refresh", "list"],
  samples: [
    {
      title: "Basic",
      note: "On a phone, pull the list down with a finger. The spinner turns until your work is done.",
      screen: { title: "An inbox to pull down", height: 16, room: true, opens: "#inbox" },
      code: `<div class="[[refresh]]" id="inbox">
  <div class="[[refresh-indicator]]" aria-hidden="true"></div>
${list}
</div>

<script type="module">
  inbox.addEventListener("[[abgin:refresh]]", ({ detail }) => {
    [[detail.waitUntil]](loadNewMail());
  });
</script>`,
    },
    {
      title: "With a refresh button",
      note: "A mouse and a keyboard can’t pull, so give them a button that does the same.",
      screen: { title: "An inbox with a refresh button", height: 18, room: true },
      code: `<button class="btn" id="check">Check for mail</button>
<div class="refresh" id="mails">
  <div class="refresh-indicator" aria-hidden="true"></div>
${list}
</div>

<script type="module">
  import { startRefresh } from "@abgin/ui/refresh";
  check.onclick = () => [[startRefresh]](mails);
</script>`,
    },
  ],
  classes: [["Parts", "refresh-indicator"]],
  rows: [
    {
      title: "Without the script",
      text: 'While the area has aria-busy="true" it makes room and the spinner turns. Take it away, and the list moves back up.',
      code: `inbox.ariaBusy = "true";
await loadNewMail();
inbox.ariaBusy = "false";`,
    },
    {
      title: "Customize",
      settings: [
        ["--ab-refresh-height", "The room for the spinner, and how far to pull"],
        ["--ab-refresh-size", "The size of the spinner"],
        ["--ab-refresh-color", "The color of the spinner"],
        ["--ab-refresh-pull", "How far the finger has pulled. The script sets it"],
        [
          "--ab-refresh-progress",
          "How close the pull is to an update, from 0 to 1. The script sets it",
        ],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Always offer a refresh button too.",
        'Say what came in, such as “2 new messages”, in a role="status".',
      ],
    },
    {
      title: "Right-to-left",
      text: "People pull down in every language. There is nothing to set.",
    },
  ],
};
