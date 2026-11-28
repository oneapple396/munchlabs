import type { ReactNode } from 'react';
import { Logo } from '../brand/Logo';
import { BRAND } from '../brand/brand';
import { CONCEPTS, CurrentMark, Wordmark } from '../brand/logoConcepts';

/** A top bar at the app's real sizes: 44 px mark, 27 px wordmark (1.7rem), the two tabs beside it. */
function NavBar({ dark, children }: { dark?: boolean; children: ReactNode }) {
  return (
    <div className={`lc-nav ${dark ? 'is-dark' : ''}`}>
      {children}
      <span className="lc-tabs" aria-hidden="true">
        <span className="is-on">Adventure</span>
        <span>Arcade</span>
      </span>
    </div>
  );
}
/** A browser tab with the favicon at 16 px (and the 32 px version next to it). */
function Tab({ mark, dark }: { mark: (s: number) => ReactNode; dark?: boolean }) {
  return (
    <div className="lc-fav">
      <span className={`lc-tab ${dark ? 'is-dark' : ''}`}>
        {mark(16)}
        <span>{BRAND.name}</span>
      </span>
      <span className={`lc-32 ${dark ? "is-dark" : ""}`}>{mark(32)}</span>
    </div>
  );
}

function Row({ id, name, idea, big, nav, navDark, phone, phoneDark, fav, favDark }: { id: string; name: string; idea: string; big: ReactNode; nav: ReactNode; navDark: ReactNode; phone: ReactNode; phoneDark: ReactNode; fav: (s: number) => ReactNode; favDark: (s: number) => ReactNode }) {
  return (
    <article className="lc-row">
      <header className="lc-head">
        <span className="lc-id">{id}</span>
        <div>
          <h3>{name}</h3>
          <p>{idea}</p>
        </div>
      </header>
      <div className="lc-cells">
        <div className="lc-big">{big}</div>
        <div className="lc-navs">
          <NavBar>{nav}</NavBar>
          <NavBar dark>{navDark}</NavBar>
        </div>
        <div className="lc-phones">
          <NavBar>{phone}</NavBar>
          <NavBar dark>{phoneDark}</NavBar>
        </div>
        <div className="lc-favs">
          <Tab mark={fav} />
          <Tab mark={favDark} dark />
        </div>
      </div>
    </article>
  );
}

/** Development only: logo concepts beside the current logo, at the sizes they will really be seen. */
export function LogoBoard() {
  return (
    <section className="lc">
      <header className="ds-head">
        <p className="ds-eyebrow">Brand · for approval</p>
        <h2>Logo concepts</h2>
        <p>Each row: the mark large, then at real top-bar size on light and dark, the phone top bar (mark only), and the browser tab at 16 px with the 32 px version beside it.</p>
      </header>

      <Row
        id="Now"
        name="Current logo"
        idea="Chemistry flask with food inside, two-tone wordmark."
        big={<CurrentMark size={128} />}
        nav={<Logo />}
        navDark={
          <span className="logo">
            <CurrentMark />
            <Wordmark dark />
          </span>
        }
        phone={<CurrentMark />}
        phoneDark={<CurrentMark />}
        fav={(s) => <CurrentMark size={s} />}
        favDark={(s) => <CurrentMark size={s} />}
      />

      <article className="lc-row lc-missing">
        <header className="lc-head">
          <span className="lc-id">SA</span>
          <div>
            <h3>SkillArena logo</h3>
            <p>Not available: it isn’t on this computer, in the GitHub account or on the Vercel team, so it is not drawn from memory or guessed. Send the logo file or a link and it goes in this row for a direct comparison.</p>
          </div>
        </header>
      </article>

      {CONCEPTS.map(({ id, name, idea, Mark }) => (
        <Row
          key={id}
          id={id}
          name={name}
          idea={idea}
          big={<Mark size={128} />}
          nav={
            <span className="logo">
              <Mark />
              <Wordmark />
            </span>
          }
          navDark={
            <span className="logo">
              <Mark dark />
              <Wordmark dark />
            </span>
          }
          phone={<Mark />}
          phoneDark={<Mark dark />}
          fav={(s) => <Mark size={s} />}
          favDark={(s) => <Mark size={s} dark />}
        />
      ))}
    </section>
  );
}
