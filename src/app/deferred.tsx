import { lazy, Suspense, useState, type ComponentType } from 'react';
import { LoadGuard } from './LoadGuard';
import { href } from './router';

const Wait = () => (
  <div className="loading-game" role="status">
    Loading…
  </div>
);

/**
 * A page that lives in its own file chunk, so the first visit downloads less. Calling `preload` fetches it ahead of
 * time; once it has arrived, the page shows straight away with no loading screen.
 */
export function deferred<P extends object>(load: () => Promise<ComponentType<P>>) {
  let ready: ComponentType<P> | null = null;
  let pending: Promise<ComponentType<P>> | null = null;
  const preload = () =>
    (pending ??= load().then(
      (c) => (ready = c),
      (e) => {
        pending = null; // let a later visit try again (for example after the connection comes back)
        throw e;
      },
    ));
  // Typed loosely here: View already takes exactly P.
  const Lazy = lazy(() => preload().then((c) => ({ default: c as ComponentType<object> })));
  function View(props: P) {
    // Decided once per mount, so a page never swaps from the lazy copy to the ready one (which would reset it).
    const [Ready] = useState(() => ready);
    if (Ready) return <Ready {...props} />;
    return (
      <LoadGuard name="This page" back={href.adventure}>
        <Suspense fallback={<Wait />}>
          <Lazy {...props} />
        </Suspense>
      </LoadGuard>
    );
  }
  return { View, preload };
}
