import { countTo } from "@abgin/ui/countdown";

/** Every sample counts to a day that is still to come, also when its year has passed. */
export function start(page                        ) {
  for (const clock of page.querySelectorAll             ("[data-countdown-to]")) {
    const moment = new Date(clock.dataset["countdownTo"] ?? "");
    if (moment.getTime() > Date.now()) continue;
    while (moment.getTime() <= Date.now()) moment.setFullYear(moment.getFullYear() + 1);
    countTo(clock, moment);
  }
}
