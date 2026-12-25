// Written by scripts/build.ts from the files in this folder.
import type { About } from "./types.ts";
import number from "./number.ts";
import gauge from "./gauge.ts";
import goal from "./goal.ts";
import levels from "./levels.ts";
import rings from "./rings.ts";
import trend from "./trend.ts";
import bars from "./bars.ts";
import breakdown from "./breakdown.ts";
import funnel from "./funnel.ts";
import heatMap from "./heat-map.ts";
import ranking from "./ranking.ts";
import list from "./list.ts";
import activity from "./activity.ts";
import agenda from "./agenda.ts";
import alert from "./alert.ts";
import checklist from "./checklist.ts";
import inbox from "./inbox.ts";
import serviceStatus from "./service-status.ts";
import tracker from "./tracker.ts";
import analogClock from "./analog-clock.ts";
import countdown from "./countdown.ts";
import digitalClock from "./digital-clock.ts";
import month from "./month.ts";
import worldClocks from "./world-clocks.ts";
import weather from "./weather.ts";
import sunMoon from "./sun-moon.ts";
import photo from "./photo.ts";
import memo from "./memo.ts";
import player from "./player.ts";
import story from "./story.ts";
import quickActions from "./quick-actions.ts";
import people from "./people.ts";
import switches from "./switches.ts";

export const ABOUTS = {
  number,
  gauge,
  goal,
  levels,
  rings,
  trend,
  bars,
  breakdown,
  funnel,
  "heat-map": heatMap,
  ranking,
  list,
  activity,
  agenda,
  alert,
  checklist,
  inbox,
  "service-status": serviceStatus,
  tracker,
  "analog-clock": analogClock,
  countdown,
  "digital-clock": digitalClock,
  month,
  "world-clocks": worldClocks,
  weather,
  "sun-moon": sunMoon,
  photo,
  memo,
  player,
  story,
  "quick-actions": quickActions,
  people,
  switches,
} as const satisfies Readonly<Record<string, About>>;
export type WidgetName = keyof typeof ABOUTS;
