"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { formatDate } from "@/lib/dates";
import { encodePassport } from "@/lib/passport";
import { describe, FIRST_YEAR_INTERVAL, schedule } from "@/lib/schedule";
import { addWatering, removeWatering, type Tree } from "@/lib/trees";
import PhotoCheck from "./PhotoCheck";
import StatusIcon from "./StatusIcon";

type Props = {
  tree: Tree;
  today: string;
  onChange: (tree: Tree) => void;
  onEdit: () => void;
  onDelete: () => void;
  onBack: () => void;
};

export default function TreeDetails({ tree, today, onChange, onEdit, onDelete, onBack }: Props) {
  const heading = useRef<HTMLHeadingElement>(null);
  const [asking, setAsking] = useState(false);
  const { due, days, status } = schedule(tree, today);

  useEffect(() => heading.current?.focus(), []);

  function logWatering(form: FormData) {
    onChange(addWatering(tree, String(form.get("date"))));
  }

  return (
    <article>
      <button className="link" onClick={onBack}>
        All trees
      </button>
      <h2 ref={heading} tabIndex={-1}>
        {tree.name} {tree.sample && <span className="tag">Sample</span>}
      </h2>
      <p className="soft">
        {tree.species && `${tree.species}. `}Planted on {formatDate(tree.planted)}.
      </p>
      <p className="status">
        <StatusIcon status={status} />
        <strong>{describe(days)}</strong>
        {tree.waterings.length === 0 ? "No watering logged yet" : `Due ${formatDate(due)}`}
      </p>
      <form action={logWatering} className="row">
        <label className="field">
          Watered on
          <input type="date" name="date" key={today} defaultValue={today} max={today} required />
        </label>
        <button className="button primary">Log watering</button>
      </form>
      <p className="soft">
        Every {FIRST_YEAR_INTERVAL} days in the first year, then every {tree.interval}. This is a rule
        of thumb: rain, heat and soil matter more, so feel the soil first.
      </p>
      <div className="row">
        <Link className="button" href={`/tree/#${encodePassport(tree, today)}`}>
          Passport and QR code
        </Link>
        <button className="button" onClick={onEdit}>
          Edit
        </button>
        <button className="button" onClick={() => setAsking(true)} aria-expanded={asking}>
          Delete
        </button>
      </div>
      {asking && (
        <div className="notice" role="alert">
          <p>Delete {tree.name} and its watering history?</p>
          <div className="row">
            <button className="button danger" onClick={onDelete}>
              Delete it
            </button>
            <button className="button" onClick={() => setAsking(false)}>
              Keep it
            </button>
          </div>
        </div>
      )}
      <section className="section">
        <h3>Waterings</h3>
        {tree.waterings.length === 0 && <p className="soft">None yet.</p>}
        <ul className="history">
          {tree.waterings.toReversed().map((date) => (
            <li key={date}>
              {formatDate(date)}
              <button
                className="link"
                onClick={() => onChange(removeWatering(tree, date))}
                aria-label={`Remove the watering of ${formatDate(date)}`}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      </section>
      <PhotoCheck />
    </article>
  );
}
