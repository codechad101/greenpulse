# GreenPulse

[![tests](https://github.com/codechad101/greenpulse/actions/workflows/tests.yml/badge.svg)](https://github.com/codechad101/greenpulse/actions/workflows/tests.yml)

A map and watering log for the trees you plant. It runs in the browser, with no account and no server.

**[Open the app](https://codechad101.github.io/greenpulse/)**

![The map of five sample trees next to a list that shows which ones need water](docs/map.jpg)

## What it does

- **Map.** Click a place to add a tree. Its pin shows how it is doing by colour and by sign: a tick, a drop when it
  is due today, an exclamation mark when it is late.
- **Watering schedule.** Every 7 days in the first year, and then at an interval you choose for each tree.
- **Tree passport.** A page for each tree with a QR code to print and hang on it. Anyone who scans the code sees the
  species, the planting date and the last waterings.
- **Photo check.** Measures how much of a photo is green, to compare photos of the same tree over time.
- **Copies.** Save all trees to a file and load them in another browser.

The first visit shows five made-up trees in Golden Gate Park, which can be removed with one click.

The QR code below is a real one. Scan it, and it opens the passport of the first tree.

<p>
  <img src="docs/passport.png" width="480" align="top" alt="A tree passport with a QR code, a name, a species and a planting date">
  <img src="docs/phone.jpg" width="220" align="top" alt="The page of one tree on a phone, below the map">
</p>

## How it works

**A passport without a server.** The QR code has to work on a phone that has never seen the tree, and there is no
database to ask. So the link carries the tree itself, with its last 10 waterings. All of it sits behind the `#` of the
address, which browsers do not send to the site, and takes fewer than 650 characters even with the longest names. Anyone
can edit such a link, so [`decodePassport`](lib/passport.ts) checks everything in it, and
[the tests](tests/passport.test.ts) try forged ones. The price is that a printed code shows the tree as it was on the
day it was made.

**Days, not times.** A watering belongs to a calendar day where the person is. Dates are stored as text and counted in
whole days, so a watering late in the evening does not slip to the next day, and nothing shifts when the clocks change.
[The tests](tests/dates.test.ts) cover both.

**Nothing is thrown away quietly.** If the saved trees cannot be read, the page says so and offers the damaged file
before it starts again. Loading an old copy adds what is missing and never removes a watering.

## Limits

- The schedule is a rule of thumb. It knows nothing about rain, heat or soil.
- The photo check measures colour. Light, background and season change the result, and it cannot tell whether a tree is
  healthy.
- The trees are stored in one browser. Clearing its data deletes them, unless you saved a copy.
- The map pictures come from OpenStreetMap, so its servers can see which area you look at. Your trees are not sent
  anywhere.

## Run it

This needs Node.js. It is tested with version 22.

```bash
git clone https://github.com/codechad101/greenpulse.git
cd greenpulse
npm install
npm run dev
```

Then open `http://localhost:3000`. `npm test` runs the tests, and `npm run build` writes the finished site to `out`. Set
`NEXT_PUBLIC_BASE_PATH` to serve it from a subfolder. Each change on `main` that passes the tests is published to GitHub
Pages.

| Folder | Contents |
|---|---|
| [`lib`](lib) | The logic without any interface: dates, schedule, storage, passport links and the green measurement |
| [`components`](components) | The interface, in React |
| [`app`](app) | The two pages, in Next.js, and the style sheet |
| [`tests`](tests) | Tests of everything in `lib` |
| [`frontend`](frontend) | One file that forwards the old address, hack1-ochre.vercel.app, to the app |

## History

This began as the landing page of a hackathon project, for an app that had not been built. Later it was rebuilt as the
app itself. The tag [`hackathon`](https://github.com/codechad101/greenpulse/tree/hackathon) has the original.

Released under the [MIT License](LICENSE). Map data © [OpenStreetMap](https://www.openstreetmap.org/copyright)
contributors.
