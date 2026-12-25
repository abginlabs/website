---
id: "chat"
route: "/docs/components/chat/"
title: "Chat"
description: "Use a chat to show a conversation as message bubbles: a support chat, the messages under an order, or a talk between two people. Messages from one person sit close together as one group. Your own messages sit on the other side, in the main color."
kind: "component"
category: "Components"
group: "Data display and layout"
order: 50
sourcePath: "docs/components/chat.md"
sourceRevision: "43900a482e3ccee70c63caa02ccfa5bdbeba914c"
frameworkVersion: "0.5.1"
releaseStatus: "stable"
componentId: "chat"
optional: true
---
# Chat

Use a chat to show a conversation as message bubbles: a support chat, the messages under an order, or a talk between
two people. Messages from one person sit close together as one group. Your own messages sit on the other side, in the
main color.

**Any screen.** The bubbles grow with their words, up to 80% of the width.

```html
<ol class="chat" aria-label="Messages with Sara">
  <li class="chat-group">
    <span class="avatar avatar-sm chat-avatar" role="img" aria-label="Sara Ahmadi">SA</span>
    <div class="chat-stack">
      <p class="chat-meta"><span class="chat-name">Sara</span> <time class="chat-time" datetime="09:41">09:41</time></p>
      <p class="chat-bubble">Hi! Are we still on for lunch?</p>
      <p class="chat-bubble">The new place by the river.</p>
    </div>
  </li>
  <li class="chat-group chat-mine">
    <div class="chat-stack">
      <p class="chat-meta"><time class="chat-time" datetime="09:43">09:43</time></p>
      <p class="chat-bubble">Yes, one o'clock.</p>
    </div>
  </li>
</ol>
```

[Try it in the playground](../../examples/documentation/playground.html?component=chat), with a conversation in English
and one in Persian, from right to left.

## Classes

Element: an `<ol>` of messages, with a `<li>` for each run of messages from one person and a `<time>` in each.
JavaScript: none.

| Class | Meaning |
|---|---|
| `chat` | Base class, on the list. Runs of messages stand apart from each other |
| `chat-group` | One run of messages from one person, with their picture beside it |
| `chat-mine` | Your own run: it sits at the end side, and its bubbles take the main color |
| `chat-avatar` | The picture of the person, an [avatar](avatar.md). It sits at the bottom of the run |
| `chat-stack` | The name, the time, and the bubbles of a run, one under the other |
| `chat-meta` | The line above the bubbles, with the name and the time, in small quiet text |
| `chat-name` | The name of the person |
| `chat-time` | The time, with numbers of equal width |
| `chat-bubble` | One message |
| `chat-typing` | A bubble of three dots that says someone is typing. Put three empty elements in it |

Where two bubbles of one run meet, and where a run points at its picture, the corners are small, so the run reads as
one shape.

## Is typing

```html
<li class="chat-group">
  <span class="avatar avatar-sm chat-avatar" role="img" aria-label="Sara Ahmadi">SA</span>
  <div class="chat-stack">
    <span class="chat-typing" role="status" aria-label="Sara is typing"><i></i><i></i><i></i></span>
  </div>
</li>
```

Remove it when the message comes, and add the message in its place.

## How it moves

| Moment | What you see |
|---|---|
| Someone is typing | The three dots rise one after another, again and again (`--ab-duration-slow`) |
| A message comes | It shows at once, in its place at the bottom |

With reduced motion the dots keep still.

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-chat-radius` | `--ab-radius-container` | The corners of a bubble |
| `--ab-chat-join` | `--ab-radius-indicator` | The small corners where two bubbles of a run meet |
| `--ab-chat-width` | `min(32rem, 80%)` | How wide a bubble can grow |

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset, and the bubbles of others take the
fill of a region; a style sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-chat-bubble-fill`, `--ab-chat-bubble-edge`, `--ab-chat-bubble-depth` | Unset: the region's fill, edge and shadow | The bubbles of others: their fill, outline and shadow |
| `--ab-chat-mine-fill`, `--ab-chat-mine-ink` | Unset: the main color and its text | Your own bubbles: their fill and their text |

## Do and don't

| Do | Don't |
|---|---|
| Put the messages one person sends in a row into one `chat-group`. | Give each message its own group. The runs stop reading as one person. |
| Show the time once, above the run. | Write the time under every bubble. |
| Name the list, such as "Messages with Sara". | Tell your messages from the others by color alone. They also sit on the other side. |

## Accessibility

- The list is named by `aria-label`, and a screen reader counts its runs. Each run starts with the name, so it is clear
  who said what. Your own runs need no name; add a hidden "You" in `chat-meta` if your page shows names for both.
- The picture has the person's name, such as `role="img"` and `aria-label="Sara Ahmadi"`.
- The typing bubble has `role="status"` and a name, so a screen reader says "Sara is typing" once, when it shows.
- Write the time in a `<time>` with `datetime`, so it can be read as a time.
- In forced colors every bubble has an outline.

## Direction

The sides follow the text direction. Messages of others start where a line starts, and your own end where it ends: on
a Persian page the others are on the right and yours on the left. The small corners follow them.

## Standard and glass

In both, the bubbles of others take the fill of a region, which stays opaque in Glass, since they hold text. Your own
take the main color. The chat has no glass file.

## Unsupported

Colors and sizes of its own. Your messages take the main color and the others the color of the surface, so it is
always clear who said what. A bubble is as big as its words, in the text size of the page. Sending, reading receipts,
and loading older messages are up to your app.

## Limits

A very long word or a link breaks where it has to, so it never makes a bubble wider than `--ab-chat-width`.
