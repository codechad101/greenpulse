"use client";

import { describe, schedule } from "@/lib/schedule";
import type { Tree } from "@/lib/trees";
import StatusIcon from "./StatusIcon";

type Props = {
  trees: Tree[];
  today: string;
  onSelect: (id: string) => void;
  onAdd: () => void;
  onRemoveSamples: () => void;
  onExport: () => void;
  onImport: (file: File) => void;
};

export default function TreeList(props: Props) {
  const { trees, today, onSelect, onAdd, onRemoveSamples, onExport, onImport } = props;
  const rows = trees
    .map((tree) => ({ tree, ...schedule(tree, today) }))
    .sort((a, b) => a.days - b.days || a.tree.name.localeCompare(b.tree.name));
  const late = rows.filter((row) => row.status === "late").length;
  const now = rows.filter((row) => row.status === "today").length;
  const samples = trees.filter((tree) => tree.sample).length;

  return (
    <>
      <h2>{trees.length === 0 ? "No trees yet" : `${late} late, ${now} due today`}</h2>
      <button className="button primary" onClick={onAdd}>
        Add a tree
      </button>
      <p className="soft">Or click its place on the map.</p>
      {samples > 0 && (
        <div className="notice">
          <p>
            {samples === trees.length ? "These trees are" : `${samples} of these trees are`} made up, to
            show how the page works.
          </p>
          <button className="link" onClick={onRemoveSamples}>
            Remove the samples
          </button>
        </div>
      )}
      <ul className="trees">
        {rows.map(({ tree, days, status }) => (
          <li key={tree.id}>
            <button onClick={() => onSelect(tree.id)}>
              <StatusIcon status={status} />
              <span>
                <strong>{tree.name}</strong>
                <span className="soft">{tree.species || "Species not set"}</span>
              </span>
              <span className="days">{describe(days)}</span>
            </button>
          </li>
        ))}
      </ul>
      <section className="section">
        <h3>Keep a copy</h3>
        <p className="soft">
          The trees are stored in this browser only. Clearing its data deletes them, so save a copy now
          and then.
        </p>
        <div className="row">
          <button className="button" onClick={onExport}>
            Save a copy
          </button>
          <label className="button">
            Load a copy
            <input
              type="file"
              accept=".json,application/json"
              className="hidden-input"
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (file) onImport(file);
              }}
            />
          </label>
        </div>
      </section>
    </>
  );
}
