                                                   
import { startLook } from "@abgin/styles/look";
                                          

/** Each switcher changes the box it stands in. When the top bar chooses, they start from there again. */
export function start(page             , scope       , site      ) {
  const forms = [...page.querySelectorAll                 ("docs-stage .look-switch")];
  let running                                 = [];
  const stop = () => {
    running.forEach((one) => {
      one.stop();
    });
  };
  const begin = () => {
    stop();
    running = forms.map(startLook);
  };
  begin();
  site.onLook(scope, begin);
  scope.onDispose(stop);

  const themes = [...page.querySelectorAll                  ('[data-look="colors"] input')]
    .map(({ value }) => value)
    .filter((name) => name !== "own");
  void site.prepare(themes);
}
