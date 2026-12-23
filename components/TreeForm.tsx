"use client";

import { type FormEvent, useState } from "react";
import { DEFAULT_INTERVAL } from "@/lib/schedule";
import { MAX_INTERVAL, MAX_TEXT, type Tree } from "@/lib/trees";
import type { Place } from "./TreeMap";

export type Details = Pick<Tree, "name" | "species" | "planted" | "interval">;

type Props = {
  tree?: Tree;
  today: string;
  onPlace: (place: Place) => void;
  onSave: (details: Details) => void;
  onCancel: () => void;
};

export default function TreeForm({ tree, today, onPlace, onSave, onCancel }: Props) {
  const [problem, setProblem] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    onSave({
      name: String(form.get("name")).trim(),
      species: String(form.get("species")).trim(),
      planted: String(form.get("planted")),
      interval: Number(form.get("interval")),
    });
  }

  function locate() {
    setProblem("");
    if (!navigator.geolocation) {
      setProblem("This browser cannot tell where it is.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => onPlace({ lat: coords.latitude, lng: coords.longitude }),
      () => setProblem("Your location is not available. Place the pin on the map instead."),
      { enableHighAccuracy: true, timeout: 15_000 },
    );
  }

  return (
    <form onSubmit={submit}>
      <h2>{tree ? `Edit ${tree.name}` : "Add a tree"}</h2>
      <p className="soft">Click the map or drag the pin to set the place.</p>
      <button type="button" className="button" onClick={locate}>
        Use my location
      </button>
      {problem && <p role="alert">{problem}</p>}
      <label className="field">
        Name
        <input
          name="name"
          defaultValue={tree?.name}
          maxLength={MAX_TEXT}
          pattern=".*\S.*"
          title="Give the tree a name"
          required
          autoFocus
          autoComplete="off"
        />
      </label>
      <label className="field">
        Species, if you know it
        <input name="species" defaultValue={tree?.species} maxLength={MAX_TEXT} autoComplete="off" />
      </label>
      <label className="field">
        Planted on
        <input type="date" name="planted" defaultValue={tree?.planted ?? today} max="9999-12-31" required />
      </label>
      <label className="field">
        Days between waterings after the first year
        <input
          type="number"
          name="interval"
          defaultValue={tree?.interval ?? DEFAULT_INTERVAL}
          min={1}
          max={MAX_INTERVAL}
          required
        />
      </label>
      <div className="row">
        <button className="button primary">Save</button>
        <button type="button" className="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
