"use client";

import Image from "next/image";
import { useRef, useState, useSyncExternalStore, type CSSProperties, type TouchEvent } from "react";
import { flushSync } from "react-dom";
import { FaGithub, FaLinkedin } from "react-icons/fa6";
import { LuAward, LuBot, LuCheck, LuCopy, LuDatabase, LuArrowUpRight, LuCode, LuFileText, LuImage, LuMail, LuNewspaper, LuPlay, LuPlus, LuPresentation, LuScrollText, LuX } from "react-icons/lu";
import { SiGooglescholar } from "react-icons/si";
import { markdown, profileMarkdown, publicationsMarkdown } from "@/content/markdown";
import { bio, name, profileLinks, publications, years, type Area, type Cell, type Link, type Publication } from "@/content/site";
import Cluster from "./Cluster";
import AsciiField from "./AsciiField";
import MeshField from "./MeshField";

const icons = { CV: LuFileText, Scholar: SiGooglescholar, Github: FaGithub, Email: LuMail, LinkedIn: FaLinkedin, DBLP: LuDatabase };

const linkIcons: Record<string, typeof LuFileText> = { Slides: LuPresentation, Poster: LuImage, Code: LuCode, "Extended Abstract": LuScrollText };

const place = ([x, y, width, height]: Cell) =>
  ({ "--x": x, "--y": y, "--w": width, "--h": height }) as CSSProperties;

// "NSDI 2026" reads as "NSDI ’26". The dissertation has no year, so no conference.
const isConference = (venue: string) => / 20\d\d/.test(venue);
const shortVenue = (venue: string) => venue.replace(/ 20(\d\d)/, " ’$1");

const areaNames: Record<Area, string> = { cloud: "Cloud Networking", "ml-for-systems": "ML for Systems", "systems-for-ml": "Systems for ML" };

// Agent mode lives in the URL (?agent), so it can be linked to.
const agentMode = {
  subscribe: (notify: () => void) => {
    addEventListener("popstate", notify);
    return () => removeEventListener("popstate", notify);
  },
  read: () => new URLSearchParams(location.search).has("agent"),
  set: (on: boolean) => {
    history.replaceState(null, "", on ? "?agent" : location.pathname);
    dispatchEvent(new PopStateEvent("popstate"));
  },
};

// Runs a state change inside a view transition where the browser supports it.
function transition(update: () => void, done?: () => void) {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still || !document.startViewTransition) {
    update();
    done?.();
    return;
  }
  document.startViewTransition(() => flushSync(update)).finished.finally(() => done?.());
}

const boardHeight = 14 + Math.max(
  ...publications.flatMap(({ layout: l }) => [l.paper, ...l.links, ...(l.award ? [l.award] : []), ...(l.media ? [l.media] : [])].map(([, y, , h]) => y + h)),
);

function Markdown({ text }: { text: string }) {
  return (
    <pre>
      {text.split("\n").map((line, i) => (
        <span key={i} className={line.startsWith("#") ? "strong" : undefined}>{line}{"\n"}</span>
      ))}
    </pre>
  );
}

// A tile carries one headline and one figure. The + opens a sheet with the rest.
function Paper({ paper, index }: { paper: Publication; index: number }) {
  const tile = useRef<HTMLElement>(null);
  const sheet = useRef<HTMLDialogElement>(null);
  // "Gigaflow: Pipeline-Aware…" puts the project name on its own line.
  const [, project, rest] = paper.title.match(/^([^:]+): (.+)$/) ?? [];
  const [before, after] = paper.authors.split("Annus Zulfiqar");

  const morph = (from: HTMLElement, to: HTMLElement, update: () => void) => {
    from.style.viewTransitionName = "sheet";
    transition(() => {
      from.style.viewTransitionName = "";
      to.style.viewTransitionName = "sheet";
      update();
    }, () => { to.style.viewTransitionName = ""; });
  };
  const card = () => sheet.current!.firstElementChild as HTMLElement;
  // On a phone the sheet slides up from the bottom, and a swipe down puts it away.
  const phone = () => matchMedia("(max-width: 640px)").matches;
  const slide = (from: string, to: string) =>
    card().animate([{ transform: from }, { transform: to }], {
      duration: matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 320,
      easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
    }).finished;
  const open = () => {
    if (!phone()) return morph(tile.current!, card(), () => sheet.current!.showModal());
    sheet.current!.showModal();
    slide("translateY(100%)", "none");
  };
  const close = () => {
    if (!phone()) return morph(card(), tile.current!, () => sheet.current!.close());
    slide(card().style.transform || "none", "translateY(100%)").then(() => {
      sheet.current?.close();
      if (sheet.current) card().style.transform = "";
    });
  };
  const grab = useRef<number | null>(null);
  const drag = {
    onTouchStart: (e: TouchEvent) => { grab.current = phone() && sheet.current!.scrollTop <= 0 ? e.touches[0].clientY : null; },
    onTouchMove: (e: TouchEvent) => {
      if (grab.current === null) return;
      card().style.transform = `translateY(${Math.max(0, e.touches[0].clientY - grab.current)}px)`;
    },
    onTouchEnd: (e: TouchEvent) => {
      if (grab.current === null) return;
      const moved = e.changedTouches[0].clientY - grab.current;
      grab.current = null;
      if (moved > 110) close();
      else if (moved > 0) slide(card().style.transform, "none").then(() => { if (sheet.current) card().style.transform = ""; });
    },
  };

  return (
    <article ref={tile} className="paper" data-size={paper.layout.row ? "wide" : paper.layout.paper[2] < 330 ? "small" : undefined} style={place(paper.layout.paper)}>
      <div className="headline">
        <p className="tag">{paper.venue.replace(/ 20\d\d/, "")}{paper.toAppear && " (to appear)"}</p>
        <h3>{project ? <><b>{project}<i>:</i></b> <span>{rest}</span></> : paper.title}</h3>
      </div>
      <div className="figure">
        <Image {...paper.image} alt="" sizes="(max-width: 760px) 80vw, 400px" loading={index < 3 ? "eager" : "lazy"} />
      </div>
      <button type="button" className="more" aria-label={`More about ${paper.title}`} onClick={open}>
        <LuPlus aria-hidden="true" />
      </button>

      <dialog
        ref={sheet}
        aria-label={paper.title}
        onCancel={(e) => { e.preventDefault(); close(); }}
        onClick={(e) => e.target === e.currentTarget && close()}
      >
        <div className="sheet" {...drag}>
          <button type="button" className="close" aria-label="Close" onClick={close}><LuX aria-hidden="true" /></button>
          <p className="venue">
            {shortVenue(paper.venue)}
            {paper.award && <span className="award"><LuAward aria-hidden="true" />{paper.award}</span>}
          </p>
          <h3>{paper.title}</h3>
          <p className="authors">
            {before}<strong>Annus Zulfiqar</strong>{after}
            {paper.note && ` ${paper.note}`}
          </p>
          {paper.links.length > 0 && (
            <ul className="links">
              {paper.links.map((l) => <li key={l.href}><a href={l.href}>{l.label}<LuArrowUpRight aria-hidden="true" /></a></li>)}
            </ul>
          )}
          <Image {...paper.image} alt={`Figure from ${paper.title}`} sizes="(max-width: 760px) 88vw, 800px" />
          {paper.media && (
            <p className="media">
              Media Coverage:{" "}
              {paper.media.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}
            </p>
          )}
        </div>
      </dialog>
    </article>
  );
}

function Box({ link, cell, venue }: { link: Link; cell: Cell; venue?: string }) {
  const talk = link.href.includes("youtube.com");
  const Icon = linkIcons[link.label] ?? LuFileText;
  if (talk) {
    return (
      <a className="box talk" href={link.href} style={place(cell)}>
        <Image src={`/images/talk-${link.href.split("v=")[1]}.jpg`} alt="" width={1280} height={720} sizes="260px" />
        <span>{link.label}<LuPlay aria-hidden="true" /></span>
      </a>
    );
  }
  return (
    <a className="box" data-primary={venue !== undefined} href={link.href} style={place(cell)}>
      {venue && isConference(venue) && <em>{shortVenue(venue)}</em>}
      <Icon aria-hidden="true" />
      <span>{link.label}</span>
    </a>
  );
}

function PaperGroup({ paper, index, dimmed }: { paper: Publication; index: number; dimmed: boolean }) {
  const { layout, links, award, media } = paper;
  return (
    <Cluster cells={[layout.paper, ...layout.links, ...(layout.award ? [layout.award] : []), ...(layout.media ? [layout.media] : [])]} dimmed={dimmed}>
      <Paper paper={paper} index={index} />
      {links.map((l, i) => <Box key={l.href} link={l} cell={layout.links[i]} venue={i === 0 ? paper.venue : undefined} />)}
      {award && layout.award && (
        <p className="box medal" style={place(layout.award)}><LuAward aria-hidden="true" /><span>{award}</span></p>
      )}
      {media && layout.media && (
        <section className="tray" style={place(layout.media)}>
          <h4><LuNewspaper aria-hidden="true" />Media Coverage</h4>
          {media.map((l) => (
            <a key={l.href} className="box outlet" href={l.href}><LuArrowUpRight aria-hidden="true" /><span>{l.label}</span></a>
          ))}
        </section>
      )}
    </Cluster>
  );
}

export default function Site() {
  const [focus, setFocus] = useState<Area | null>(null);
  const [copied, setCopied] = useState(false);
  const agent = useSyncExternalStore(agentMode.subscribe, agentMode.read, () => false);

  const copy = async () => {
    await navigator.clipboard.writeText(markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  // Without a mouse, tapping an area filters the papers until it is cleared.
  const [pinned, setPinned] = useState(false);
  const papers = useRef<HTMLElement>(null);
  const pin = (id: Area | null) => {
    const touch = matchMedia("(hover: none)").matches;
    setFocus(id);
    setPinned(touch && id !== null);
    if (touch && id) requestAnimationFrame(() => papers.current?.scrollIntoView({ behavior: "smooth" }));
  };

  // Hovering an area in the bio fills the knot with its keywords and leaves the papers alone.
  const area = (id: Area, text: string) => (
    <button
      key={id}
      type="button"
      className="area"
      aria-pressed={focus === id}
      onPointerEnter={(e) => e.pointerType === "mouse" && setFocus(id)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setFocus(null)}
      onClick={(e) => { if ((e.nativeEvent as PointerEvent).pointerType !== "mouse") pin(focus === id ? null : id); }}
    >
      {text}
    </button>
  );

  return (
    <div className="page">
      <header className="tile profile">
        {agent ? (
          <Markdown text={profileMarkdown} />
        ) : (
          <>
            <Image className="portrait" src="/images/face.jpg" alt="" width={640} height={640} sizes="112px" loading="eager" />
            <h1>{name}</h1>
            <div className="bio">
              {bio.map((paragraph, i) => (
                <p key={i}>
                  {paragraph.map((part) => {
                    if (typeof part === "string") return part;
                    return "href" in part ? <a key={part.href} href={part.href}>{part.text}</a> : area(part.area, part.text);
                  })}
                </p>
              ))}
            </div>
            <ul className="profile-links">
              {profileLinks.map(({ label, href }) => {
                const Icon = icons[label as keyof typeof icons];
                return <li key={label}><a href={href}><Icon aria-hidden="true" />{label}</a></li>;
              })}
            </ul>
          </>
        )}
      </header>

      <main>
        <section className="tile stage" ref={papers}>
          {agent ? <AsciiField area={focus} /> : <MeshField area={focus} />}
          <h2>Publications</h2>
          <button
            type="button"
            className="switch"
            role="switch"
            aria-checked={agent}
            aria-label="Agent mode"
            onClick={() => transition(() => agentMode.set(!agent))}
          >
            <span className="knob"><LuBot aria-hidden="true" /></span>
            <span>Agent mode<small>{agent ? "On" : "Off"}</small></span>
          </button>
        </section>

        {agent ? (
          <section className="tile markdown">
            <button type="button" className="copy" onClick={copy}>
              {copied ? <LuCheck aria-hidden="true" /> : <LuCopy aria-hidden="true" />}
              {copied ? "Copied" : "Copy"}
            </button>
            <Markdown text={publicationsMarkdown} />
          </section>
        ) : (
          <div className="board" style={{ "--rows": boardHeight } as CSSProperties}>
            {pinned && focus && (
              <button type="button" className="filter" onClick={() => pin(null)}>
                {areaNames[focus]}
                <LuX aria-label="Show all papers" />
              </button>
            )}
            {years.map(({ year, cell }) => (
              <div className="era" key={year}>
                <Cluster cells={[cell]} still>
                  <h3 className="year" style={place(cell)}>{year}</h3>
                </Cluster>
                {publications.map((p, i) => p.year === year && (
                  <PaperGroup key={p.title} paper={p} index={i} dimmed={pinned && p.area !== focus} />
                ))}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
