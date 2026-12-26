import type { FrameworkPage } from "./page";

/** One screen of an app: the file people write, and the same file as people see it. */
interface Screen {
  name: string;
  file: string;
  code: string;
  live: string;
}

const invoices = [
  ["Studio Mirza", "in 3 days", "Paid", "$1,840.00"],
  ["Halcyon Books", "in 5 days", "Open", "$420.00"],
  ["Bakery on Fifth", "2 days ago", "Open", "$96.50"],
  ["Norr & Vale", "last week", "Paid", "$2,310.00"],
] as const;

const channels = [
  ["A new order", true],
  ["A payment that failed", true],
  ["The numbers of the week", false],
] as const;

export const laravel: FrameworkPage = {
  id: "laravel",
  name: "Laravel",
  theme: "golnar-light",
  title: "Laravel UI components for Blade and Livewire | Abgin",
  description:
    "Abgin is a free and open source UI library for Laravel. Finished components for your Blade and Livewire views, in six styles, with one command and two files.",
  headline: "Cut with Blade, finished in glass",
  lead: "Abgin is a free and open source UI library. Your Blade and Livewire views stay HTML, and come out as a finished app.",
  says: {
    title: "Laravel says it, Abgin shows it",
    lead: "The words you already write have a finished look waiting for them.",
    list: [
      {
        code: "@error('card') {{ $message }} @enderror",
        text: "What validation found stands under the field it is about.",
        live: `<div class="field"><label class="field-label" for="says-card">Card number</label><input class="input input-error" id="says-card" value="4111 1111" aria-invalid="true" aria-describedby="says-card-error" autocomplete="off"><p class="field-error" id="says-card-error">The card number is too short.</p></div>`,
      },
      {
        code: "session('status')",
        text: "The message of a redirect waits at the top of the next page.",
        live: `<div class="alert alert-success alert-soft"><span>Your profile is saved.</span></div>`,
      },
      {
        code: "$batch->progress()",
        text: "A batch of jobs already counts from 0 to 100. The bar takes that number as it is.",
        live: `<progress class="progress progress-primary" value="64" max="100" aria-label="Sending 64 of 100 letters"></progress>`,
      },
      {
        code: "@checked($user->wants_news)",
        text: "A switch is a real checkbox, so the form sends it like any other.",
        live: `<label class="field-inline"><input class="toggle" type="checkbox" role="switch" checked><span class="field-label">Send me the news</span></label>`,
      },
      {
        code: "@forelse … @empty … @endforelse",
        text: "An empty list says what comes next, not only that it is empty.",
        live: `<div class="empty-state"><h4 class="empty-state-title">No orders yet</h4><p>The first one shows up here.</p></div>`,
      },
    ],
  },
  add: {
    title: "One command, two files",
    lead: "It fits a new app from laravel new, and the one you have had for years.",
    steps: [
      {
        title: "Install",
        where: "In the terminal",
        code: "npm install @abgin/tailwind @abgin/core @abgin/ui",
      },
      {
        title: "Add the styles",
        where: "resources/css/app.css",
        code: "@import 'tailwindcss';\n@plugin '@abgin/tailwind';",
      },
      {
        title: "Start the script",
        where: "resources/js/app.js",
        code: `import { createScope } from "@abgin/core/lifecycle";\nimport { autoInit } from "@abgin/ui/auto";\n\nautoInit(createScope());`,
      },
    ],
  },
  asked: "Asked before the first commit",
  questions: [
    [
      "Do I need Tailwind?",
      "No. A new Laravel app has it, so Abgin joins it as a plugin. Without Tailwind you import one stylesheet, and everything looks the same.",
    ],
    [
      "Is there something to install with Composer?",
      "No. Abgin is CSS and a little JavaScript, and Vite builds both with the rest of your app. Your server has nothing new to run.",
    ],
    [
      "Does it work with Inertia?",
      "Yes. The two files stay the same, and you write the classes in your React, Vue or Svelte pages.",
    ],
    [
      "What about right to left?",
      'Put dir="rtl" on the html element. Every component turns around, and nothing else changes.',
    ],
    [
      "Will there be ready Livewire components?",
      "Yes, abgin-livewire is coming soon. What you write today keeps working, because the classes are the same.",
    ],
  ],
};

/** The three screens on the bench. */
export const cut: {
  title: string;
  lead: string;
  code: string;
  live: string;
  screens: readonly Screen[];
} = {
  title: "Move the blade",
  lead: "On one side is the view you write. On the other side is what people open. It is the same HTML.",
  code: "Your Blade view",
  live: "Your app",
  screens: [
    {
      name: "Sign in",
      file: "resources/views/auth/login.blade.php",
      code: `<form class="card" data-surface="overlay" method="post" action="{{ route('login') }}">
  @csrf
  <div class="card-body">
    <h1 class="card-title">Good to see you again</h1>

    <div class="field">
      <label class="field-label" for="email">Email</label>
      <input @class(['input', 'input-error' => $errors->has('email')])
        id="email" name="email" value="{{ old('email') }}">
      @error('email')
        <p class="field-error">{{ $message }}</p>
      @enderror
    </div>

    <label class="field-inline">
      <input class="toggle" type="checkbox" role="switch"
        name="remember" @checked(old('remember'))>
      <span class="field-label">Keep me signed in</span>
    </label>

    <button class="btn btn-primary">Sign in</button>
  </div>
</form>`,
      live: `<div class="app-door"><div class="card" data-surface="overlay"><div class="card-body">
<h3 class="card-title">Good to see you again</h3>
<div class="field"><label class="field-label" for="cut-email">Email</label><input class="input input-error" id="cut-email" value="sara@" aria-invalid="true" aria-describedby="cut-email-error" autocomplete="off"><p class="field-error" id="cut-email-error">The email field must be a valid email address.</p></div>
<label class="field-inline"><input class="toggle" type="checkbox" role="switch" checked><span class="field-label">Keep me signed in</span></label>
<button type="button" class="btn btn-primary">Sign in</button>
</div></div></div>`,
    },
    {
      name: "Invoices",
      file: "resources/views/invoices/index.blade.php",
      code: `<x-layout title="Invoices">
  <a class="btn btn-primary" href="{{ route('invoices.create') }}">New invoice</a>

  @if (session('status'))
    <div class="alert alert-success alert-soft" role="status">
      <span>{{ session('status') }}</span>
    </div>
  @endif

  <table class="table">
    @foreach ($invoices as $invoice)
      <tr>
        <th scope="row">{{ $invoice->client }}</th>
        <td>{{ $invoice->due->diffForHumans() }}</td>
        <td>
          <span @class(['badge', 'badge-success' => $invoice->paid])>
            {{ $invoice->paid ? 'Paid' : 'Open' }}
          </span>
        </td>
        <td>{{ Number::currency($invoice->total) }}</td>
      </tr>
    @endforeach
  </table>
</x-layout>`,
      live: `<header class="app-head"><h3>Invoices</h3><button type="button" class="btn btn-primary">New invoice</button></header>
<div class="alert alert-success alert-soft"><span>Studio Mirza has paid.</span></div>
<table class="table"><tbody>${invoices
        .map(
          ([client, due, state, total]) =>
            `<tr><th scope="row">${client}</th><td>${due}</td><td><span class="badge${state === "Paid" ? " badge-success" : ""}">${state}</span></td><td>${total}</td></tr>`,
        )
        .join("")}</tbody></table>`,
    },
    {
      name: "Settings",
      file: "resources/views/settings/notifications.blade.php",
      code: `<form class="card" data-surface="overlay" method="post" action="{{ route('settings') }}">
  @csrf
  @method('put')
  <div class="card-body">
    <h2 class="card-title">Write to me about</h2>

    @foreach ($channels as $channel)
      <label class="field-inline">
        <input class="toggle" type="checkbox" role="switch"
          name="channels[]" value="{{ $channel->id }}"
          @checked($user->hears($channel))>
        <span class="field-label">{{ $channel->name }}</span>
      </label>
    @endforeach

    <label class="field">
      <span class="field-label">How often</span>
      <select class="select" name="pace">
        <option @selected($user->pace === 'day')>Once a day</option>
        <option @selected($user->pace === 'now')>Right away</option>
      </select>
    </label>

    <button class="btn btn-primary">Save</button>
  </div>
</form>`,
      live: `<div class="app-door"><div class="card" data-surface="overlay"><div class="card-body">
<h3 class="card-title">Write to me about</h3>
${channels
  .map(
    ([name, on]) =>
      `<label class="field-inline"><input class="toggle" type="checkbox" role="switch"${on ? " checked" : ""}><span class="field-label">${name}</span></label>`,
  )
  .join("")}
<label class="field"><span class="field-label">How often</span><select class="select"><option>Once a day</option><option>Right away</option></select></label>
<button type="button" class="btn btn-primary">Save</button>
</div></div></div>`,
    },
  ],
};
