import { waitingList, type FrameworkPage } from "./page";

export const react: FrameworkPage = {
  id: "react",
  name: "React",
  theme: "firuzeh-light",
  title: "React UI components that are only HTML and classes | Abgin",
  description:
    "Abgin is a free and open source UI library for React. Write className, keep your state, and get finished components in six styles, ready for Server Components.",
  headline: "Your state, set in crystal",
  lead: "Abgin is a free and open source UI library. You write className and keep your state, and every component comes out finished.",
  says: {
    title: "React knows it, Abgin shows it",
    lead: "What your components already know has a finished look waiting for it.",
    list: [
      {
        code: "aria-invalid={Boolean(error)}",
        text: "A field that is wrong looks wrong, and says so to a screen reader too.",
        live: `<div class="field"><label class="field-label" for="says-mail">Email</label><input class="input" id="says-mail" value="sara@" aria-invalid="true" aria-describedby="says-mail-error" autocomplete="off"><p class="field-error" id="says-mail-error">Something is missing after the @.</p></div>`,
      },
      {
        code: "aria-busy={useFormStatus().pending}",
        text: "The button waits together with the form, and keeps its width.",
        live: `<button type="button" class="btn btn-primary" aria-busy="true">Send the invitation</button>`,
      },
      {
        code: "<Suspense fallback={<Waiting />}>",
        text: "What still loads already holds its place, so nothing jumps.",
        live: waitingList,
      },
      {
        code: "<ErrorBoundary fallback={<Sorry />}>",
        text: "When one part falls, it says so in its own place. The rest of the page stays.",
        live: `<div class="alert alert-error alert-soft"><span>The chart did not load.</span><button type="button" class="btn btn-sm">Try again</button></div>`,
      },
      {
        code: "useOptimistic(stars)",
        text: "The stars light up under the finger. The server may answer later.",
        live: `<fieldset class="rating rating-lg rating-primary"><legend class="visually-hidden">How was it?</legend>${[
          1, 2, 3, 4, 5,
        ]
          .map(
            (star) =>
              `<input type="radio" name="says-stars" value="${star}" aria-label="${star} ${star === 1 ? "star" : "stars"}"${star === 4 ? " checked" : ""}>`,
          )
          .join("")}</fieldset>`,
      },
    ],
  },
  add: {
    title: "One command, two files",
    lead: "The same for an app you begin today, and for one that has been growing for years.",
    steps: [
      {
        title: "Install",
        where: "In the terminal",
        code: "npm install @abgin/css @abgin/core @abgin/ui",
      },
      { title: "Add the styles", where: "src/index.css", code: '@import "@abgin/css";' },
      {
        title: "Start the script",
        where: "src/main.jsx, at the end",
        code: `import { createScope } from "@abgin/core/lifecycle";\nimport { autoInit } from "@abgin/ui/auto";\n\nautoInit(createScope());`,
      },
    ],
  },
  asked: "Asked before the first import",
  questions: [
    [
      "Is there a package with ready React components?",
      "abgin-react is coming soon. The classes stay the same, so what you write today keeps working beside it.",
    ],
    [
      "Does it work with Next.js?",
      "Yes, and Next.js has a guide of its own. The styles go into the layout, and one small client component starts the script.",
    ],
    [
      "Will it get in the way of React?",
      "No. Most of it is CSS. The few parts with a script start when React adds them, and stop when React takes them away.",
    ],
    [
      "Do I need Tailwind?",
      "No, one stylesheet is enough. In a project that has Tailwind, Abgin joins it as a plugin.",
    ],
    [
      "What about TypeScript?",
      "A class is plain text, so there is nothing to type. What Abgin has in JavaScript comes with its types.",
    ],
  ],
};

/** The component on the bench. `[[name:value]]` is a piece of state people can press. */
export const checkout = `export default function Checkout() {
  const [seats, setSeats] = useState([[seats:4]]);
  const [yearly, setYearly] = useState([[yearly:true]]);
  const [paying, setPaying] = useState([[paying:false]]);
  const price = seats * (yearly ? 9 : 12);

  async function pay() {
    setPaying(true);
    await send({ seats, yearly });
    setPaying(false);
  }

  return (
    <main data-style="[[style:glass]]" data-theme="[[theme:firuzeh-light]]">
      <div className="card" data-surface="overlay">
        <div className="card-body">
          <h2 className="card-title">A studio for {seats}</h2>
          <label className="field">
            <span className="field-label">Seats</span>
            <input className="range" type="range" min="1" max="12"
              value={seats} onChange={(e) => setSeats(+e.target.value)} />
          </label>
          <label className="field-inline">
            <input className="toggle" type="checkbox" role="switch"
              checked={yearly} onChange={(e) => setYearly(e.target.checked)} />
            <span className="field-label">Pay once a year</span>
          </label>
          <p className="price">\${price} <small>a month</small></p>
          <button className="btn btn-primary" aria-busy={paying}
            onClick={pay}>Pay</button>
        </div>
      </div>
    </main>
  );
}`;
