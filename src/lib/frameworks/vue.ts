import { waitingList, type FrameworkPage } from "./page";

export const vue: FrameworkPage = {
  id: "vue",
  name: "Vue",
  theme: "zomorrod-light",
  title: "Vue UI components without a line of your own CSS | Abgin",
  description:
    "Abgin is a free and open source UI library for Vue. Plain templates, v-model on every field, and finished components in six styles, while your style block stays empty.",
  headline: "Your style block can stay empty",
  lead: "Abgin is a free and open source UI library. You write the template and the logic, and the look is already there.",
  says: {
    title: "Vue binds it, Abgin shows it",
    lead: "A binding you know, and the finished thing people see.",
    list: [
      {
        code: `:aria-invalid="Boolean(error)"`,
        text: "A field that is wrong looks wrong, and says so to a screen reader too.",
        live: `<div class="field"><label class="field-label" for="says-code">Code from your ticket</label><input class="input" id="says-code" value="AB 12" aria-invalid="true" aria-describedby="says-code-error" autocomplete="off"><p class="field-error" id="says-code-error">A code has six letters.</p></div>`,
      },
      {
        code: `:value="done" :max="all"`,
        text: "Two numbers and a progress bar. Nobody has to count percent.",
        live: `<progress class="progress progress-primary" value="7" max="12" aria-label="7 of 12 photos"></progress>`,
      },
      {
        code: `v-if="pending"`,
        text: "What still loads already holds its place, so nothing jumps.",
        live: waitingList,
      },
      {
        code: `:aria-busy="sending"`,
        text: "The button waits by itself, and keeps its width.",
        live: `<button type="button" class="btn btn-primary" aria-busy="true">Send the photos</button>`,
      },
      {
        code: `v-else-if="!photos.length"`,
        text: "An empty list says what comes next, not only that it is empty.",
        live: `<div class="empty-state"><h4 class="empty-state-title">No photos yet</h4><p>The first ones show up here.</p></div>`,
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
      { title: "Add the styles", where: "src/style.css", code: '@import "@abgin/css";' },
      {
        title: "Start the script",
        where: "src/main.js, at the end",
        code: `import { createScope } from "@abgin/core/lifecycle";\nimport { autoInit } from "@abgin/ui/auto";\n\nautoInit(createScope());`,
      },
    ],
  },
  asked: "Asked before the first v-model",
  questions: [
    [
      "What is my style block for, then?",
      "For what only this component has, such as a wide picture or an unusual place. Colors, sizes and states are there already.",
    ],
    [
      "Does it work with Nuxt?",
      "Yes, and Nuxt has a guide of its own. The styles go into the config, and one small plugin starts the script.",
    ],
    [
      "Do I need script setup?",
      "No. Abgin lives in the template, so it is the same with the Options API and with an app from years ago.",
    ],
    [
      "Do I need Tailwind?",
      "No, one stylesheet is enough. In a project that has Tailwind, Abgin joins it as a plugin.",
    ],
    [
      "Is there a package with ready Vue components?",
      "abgin-vue is coming soon. The classes stay the same, so what you write today keeps working beside it.",
    ],
  ],
};

/** The file on the bench, block by block. The last one has nothing in it, and that is the point. */
export const file = {
  name: "src/components/BookTable.vue",
  script: `<script setup>
import { reactive } from "vue";

const table = reactive({ name: "Sara", time: "20:00", quiet: true });
</script>`,
  template: `<template>
  <form class="card" data-surface="overlay" @submit.prevent="book">
    <div class="card-body">
      <h2 class="card-title">Book a table</h2>
      <label class="field">
        <span class="field-label">Name</span>
        <input class="input" v-model="table.name" />
      </label>
      <label class="field">
        <span class="field-label">Time</span>
        <select class="select" v-model="table.time">
          <option v-for="time in times">{{ time }}</option>
        </select>
      </label>
      <label class="field-inline">
        <input class="toggle" type="checkbox" role="switch" v-model="table.quiet" />
        <span class="field-label">A quiet corner</span>
      </label>
      <button class="btn btn-primary">Book it</button>
    </div>
  </form>
</template>`,
  style: `<style scoped>

</style>`,
};
