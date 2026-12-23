import { addDays } from "./dates";
import { DEFAULT_INTERVAL } from "./schedule";
import type { Tree } from "./trees";

// Made-up trees in Golden Gate Park, San Francisco, so that the map is not empty on the first visit.
// Name, species, age in days, days since the last watering, latitude, longitude.
const SAMPLES: [string, string, number, number, number, number][] = [
  ["Meadow oak", "Coast live oak", 120, 10, 37.77015, -122.48255],
  ["Path cypress", "Monterey cypress", 40, 7, 37.77078, -122.47655],
  ["Corner redwood", "Coast redwood", 900, 5, 37.76905, -122.47115],
  ["Young buckeye", "California buckeye", 15, 2, 37.76855, -122.48745],
  ["Lawn maple", "Bigleaf maple", 500, 12, 37.77125, -122.48965],
];

export function sampleTrees(today: string): Tree[] {
  return SAMPLES.map(([name, species, age, dry, lat, lng], i) => ({
    id: `sample-${i + 1}`,
    name,
    species,
    planted: addDays(today, -age),
    interval: DEFAULT_INTERVAL,
    lat,
    lng,
    waterings: [3, 2, 1, 0]
      .map((back) => dry + back * (age < 365 ? 7 : DEFAULT_INTERVAL))
      .filter((ago) => ago <= age)
      .map((ago) => addDays(today, -ago)),
    sample: true,
  }));
}
