// An event page: a meetup with the time left until its doors open, its place, its speakers, the questions people
// asked, and a look switcher. The page is plain Abgin markup; this script starts the countdown and the look switcher,
// and draws the icons.

import { startLook } from "@abgin/styles/look";
import { countdown } from "@abgin/ui/countdown";
import { drawIcons } from "./icons.ts";

// The doors open twelve days from today at six in the evening, so the example always has time left. A real page
// writes its own moment into data-countdown-to.
const doors = new Date();
doors.setDate(doors.getDate() + 12);
doors.setHours(18, 0, 0, 0);
const clock = document.getElementById("countdown") as HTMLElement;
clock.dataset["countdownTo"] = doors.toISOString();
countdown.mount(clock);

startLook(document.getElementById("look") as HTMLFormElement);
drawIcons();
