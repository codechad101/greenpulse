"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { formatDate } from "@/lib/dates";
import { decodePassport, passportLink, type Passport } from "@/lib/passport";
import { FIRST_YEAR_INTERVAL } from "@/lib/schedule";
import QrCode from "./QrCode";
import TreeMap from "./TreeMap";

function onHashChange(listener: () => void) {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
}

export default function PassportView() {
  const link = useSyncExternalStore(onHashChange, () => location.href, () => undefined);
  const passport = useMemo(() => link && decodePassport(new URL(link).hash.slice(1)), [link]);

  return (
    <div className="passport">
      <header>
        <h1>
          <Link href="/">GreenPulse</Link>
        </h1>
      </header>
      {link && (
        <main>
          {passport ? (
            <Card passport={passport} link={passportLink(link, passport)} />
          ) : (
            <>
              <h2>This link does not hold a tree</h2>
              <p>It is incomplete or damaged. Ask for it again, or scan the QR code once more.</p>
              <Link className="button" href="/">
                Go to the map
              </Link>
            </>
          )}
        </main>
      )}
    </div>
  );
}

function Card({ passport: { tree, made }, link }: { passport: Passport; link: string }) {
  const [copied, setCopied] = useState("");
  const markers = useMemo(
    () => [{ id: tree.id, lat: tree.lat, lng: tree.lng, label: tree.name, status: "later" as const }],
    [tree],
  );

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied("Link copied.");
    } catch {
      setCopied("Copying is not allowed here. Copy the address of this page instead.");
    }
  }

  return (
    <>
      <div className="label">
        <QrCode text={link} label="QR code with the link to this page" />
        <div>
          <p className="soft">Tree passport</p>
          <h2>{tree.name}</h2>
          {tree.species && <p>{tree.species}</p>}
          <p>Planted on {formatDate(tree.planted)}</p>
          <p className="soft">As recorded on {formatDate(made)}</p>
        </div>
      </div>
      <div className="row no-print">
        <button className="button primary" onClick={copy}>
          Copy the link
        </button>
        <button className="button" onClick={() => window.print()}>
          Print the label
        </button>
      </div>
      <p role="status">{copied}</p>
      <p className="notice no-print">
        The link and the QR code contain everything on this page. Anyone who has them can see where the
        tree is.
      </p>
      <section className="section no-print">
        <h3>Last waterings</h3>
        {tree.waterings.length === 0 && <p className="soft">None were logged.</p>}
        <ul className="history">
          {tree.waterings.toReversed().map((date) => (
            <li key={date}>{formatDate(date)}</li>
          ))}
        </ul>
        <p className="soft">
          Every {FIRST_YEAR_INTERVAL} days in the first year, then every {tree.interval}, as a rule of
          thumb.
        </p>
      </section>
      <section className="section no-print">
        <h3>Place</h3>
        <TreeMap markers={markers} />
      </section>
    </>
  );
}
