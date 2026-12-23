"use client";

import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { today as currentDay } from "@/lib/dates";
import { sampleTrees } from "@/lib/samples";
import { describe, schedule } from "@/lib/schedule";
import { fromText, onChange, readSaved, save, toText } from "@/lib/storage";
import { isTree, mergeTrees, type Tree } from "@/lib/trees";
import TreeDetails from "./TreeDetails";
import TreeForm, { type Details } from "./TreeForm";
import TreeList from "./TreeList";
import TreeMap, { type Place } from "./TreeMap";

type View = { name: "list" } | { name: "tree"; id: string } | { name: "form"; id?: string; pin: Place };

const LIST: View = { name: "list" };

/** The day can change while the page is open in the background. */
function onReturn(listener: () => void) {
  document.addEventListener("visibilitychange", listener);
  return () => document.removeEventListener("visibilitychange", listener);
}

function download(text: string, name: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export default function TreeMapApp() {
  const saved = useSyncExternalStore(onChange, readSaved, () => undefined);
  const today = useSyncExternalStore(onReturn, currentDay, () => "");

  return (
    <div className="app">
      <header>
        <h1>GreenPulse</h1>
        <p>Look after the trees you plant.</p>
      </header>
      {saved === undefined ? <main className="panel" /> : <Trees saved={saved} today={today} />}
    </div>
  );
}

function Trees({ saved, today }: { saved: string | null; today: string }) {
  const [view, setView] = useState(LIST);
  const [message, setMessage] = useState("");
  const centre = useRef<Place>({ lat: 0, lng: 0 });

  const { trees, problem } = useMemo(() => {
    if (saved === null) return { trees: sampleTrees(today) };
    try {
      return { trees: fromText(saved) };
    } catch (error) {
      return { trees: [], problem: (error as Error).message };
    }
  }, [saved, today]);

  const markers = useMemo(
    () =>
      trees.map((tree) => {
        const { days, status } = schedule(tree, today);
        return { ...tree, status, label: `${tree.name}: ${describe(days).toLowerCase()}` };
      }),
    [trees, today],
  );

  function go(next: View) {
    setView(next);
    setMessage("");
  }

  function change(next: Tree[], done: string) {
    const kept = save(next);
    setMessage(kept ? done : "This browser does not keep data. Save a copy before you close the page.");
  }

  function replace(tree: Tree, done: string) {
    change(trees.map((other) => (other.id === tree.id ? tree : other)), done);
  }

  function saveForm(details: Details) {
    if (view.name !== "form") return;
    const old = trees.find((tree) => tree.id === view.id);
    const tree: Tree = { id: crypto.randomUUID(), waterings: [], ...old, ...details, ...view.pin };
    if (!isTree(tree)) {
      setMessage("Please check the details of this tree.");
      return;
    }
    go({ name: "tree", id: tree.id });
    if (old) replace(tree, `${tree.name} saved.`);
    else change([...trees, tree], `${tree.name} added.`);
  }

  async function importFile(file: File) {
    try {
      const imported = fromText(await file.text());
      change(mergeTrees(trees, imported), `${file.name}: ${imported.length} trees loaded.`);
    } catch (error) {
      setMessage(`${file.name} could not be loaded. ${(error as Error).message}`);
    }
  }

  function pick(pin: Place) {
    if (problem) return;
    // While a tree is open, a click next to it closes it. Otherwise the click is the place of a tree.
    go(view.name === "tree" ? LIST : view.name === "form" ? { ...view, pin } : { name: "form", pin });
  }

  const current = view.name === "list" ? undefined : trees.find((tree) => tree.id === view.id);

  let panel;
  if (problem) {
    panel = (
      <>
        <h2>Your saved trees cannot be read</h2>
        <p>{problem} Nothing has been deleted. Save what is there before you start again.</p>
        <div className="row">
          <button className="button" onClick={() => download(saved!, "greenpulse-damaged.json")}>
            Save the damaged file
          </button>
          <button className="button danger" onClick={() => change([], "Started again.")}>
            Start again
          </button>
        </div>
      </>
    );
  } else if (view.name === "form") {
    panel = (
      <TreeForm
        key={view.id}
        tree={current}
        today={today}
        onPlace={(pin) => setView({ ...view, pin })}
        onSave={saveForm}
        onCancel={() => go(current ? { name: "tree", id: current.id } : LIST)}
      />
    );
  } else if (current) {
    panel = (
      <TreeDetails
        key={current.id}
        tree={current}
        today={today}
        onChange={(tree) => replace(tree, "Saved.")}
        onEdit={() => {
          go({ name: "form", id: current.id, pin: { lat: current.lat, lng: current.lng } });
        }}
        onDelete={() => {
          go(LIST);
          change(trees.filter((tree) => tree.id !== current.id), `${current.name} deleted.`);
        }}
        onBack={() => go(LIST)}
      />
    );
  } else {
    panel = (
      <TreeList
        trees={trees}
        today={today}
        onSelect={(id) => go({ name: "tree", id })}
        onAdd={() => go({ name: "form", pin: centre.current })}
        onRemoveSamples={() => change(trees.filter((tree) => !tree.sample), "Samples removed.")}
        onExport={() => download(toText(trees), `greenpulse-${today}.json`)}
        onImport={importFile}
      />
    );
  }

  return (
    <>
      <TreeMap
        markers={view.name === "form" ? markers.filter((marker) => marker.id !== view.id) : markers}
        selected={current?.id}
        pin={view.name === "form" ? view.pin : undefined}
        onSelect={(id) => go({ name: "tree", id })}
        onPick={pick}
        onMove={(place) => {
          centre.current = place;
        }}
      />
      <main className="panel">
        <p role="status" className="message">
          {message}
        </p>
        {panel}
      </main>
    </>
  );
}
