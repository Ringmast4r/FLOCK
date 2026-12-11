<p align="center">
  <img src="docs/media/hero.webp" width="100%" alt="Flock // Surveillance Map: the Ringmast4r top hat turns under a ring of truss hung with eight surveillance cameras, four licence plate readers and four domes, every one of them pointed at the hat, while packets run through the truss from camera to camera">
</p>

<p align="center"><b>RINGMAST4R</b>&nbsp;&nbsp;·&nbsp;&nbsp;336,708 CAMERAS&nbsp;&nbsp;·&nbsp;&nbsp;113,829 SHARING LINKS&nbsp;&nbsp;·&nbsp;&nbsp;1,556 AGENCIES NAMED&nbsp;&nbsp;·&nbsp;&nbsp;COUNTED ON DECEMBER 11, 2026</p>

<p align="center">
<a href="https://ringmast4r.github.io/FLOCK/"><img src="https://img.shields.io/badge/Live_map-ringmast4r.github.io%2FFLOCK-731B56?style=for-the-badge&labelColor=000000" alt="The live map is at ringmast4r.github.io/FLOCK"></a>
<a href="#-the_numbers"><img src="https://img.shields.io/badge/Cameras-336%2C708-731B56?style=for-the-badge&labelColor=000000" alt="336,708 cameras"></a>
<a href="#-the_numbers"><img src="https://img.shields.io/badge/Flock-36%2C619-000000?style=for-the-badge&labelColor=000000" alt="36,619 Flock cameras"></a>
<a href="#-how_to_use"><img src="https://img.shields.io/badge/Sharing_links-113%2C829-000000?style=for-the-badge&labelColor=000000" alt="113,829 sharing links"></a>
<a href="#-run_it_yourself"><img src="https://img.shields.io/badge/Runs_on-one_HTML_file-000000?style=for-the-badge&labelColor=000000" alt="Runs on one HTML file"></a>
</p>

<br>

## `> what_is_this`

```text
you@flock:~$ cat flock.txt

  NAME:      Flock // Surveillance Map
  SHOWS:     336,708 surveillance cameras, worldwide, on one map
  MARKS:     Flock cameras red, other licence plate readers purple, the rest blue
  DRAWS:     who a camera's owner shares with: 113,829 links to 1,556 agencies
  RUNS:      in your browser, from one HTML file and 512 small data files
  STATUS:    [ live ] counted on December 11, 2026
```

A map of the cameras that watch public places, built from public records. Zoom in to see single cameras. Click one whose owner publishes its sharing list, and the map draws a line to every agency that can search it.

**The live map: [ringmast4r.github.io/FLOCK](https://ringmast4r.github.io/FLOCK/)**

`Web` [`Leaflet`](https://leafletjs.com/) [`OpenStreetMap`](https://www.openstreetmap.org/) `ALPR` `Surveillance` `Privacy` `Mapping` `OSINT` - where the cameras are, and who they tell.

<br>

## `> screens`

<p align="center"><img src="docs/media/demo.webp" width="100%" alt="The map in use: it opens on the United States with the cameras grouped into counted clusters, flies down to San Francisco where the clusters come apart into single cameras, one camera is clicked, every other camera leaves the map and lines run from it to the agencies it shares with, and the map pulls back to show where the lines go"></p>

The map page itself, [`index.html`](index.html), reading this repository's own data. It was filmed with no network, so the street map behind the cameras is a plain stand-in of land and sea: the live page shows OpenStreetMap there. How the film is made is in [`tools/readme/capture_screens.py`](tools/readme/capture_screens.py).

<br>

## `> what_it_does`

<p align="center"><img src="docs/media/tile-map.webp" width="100%" alt="Every camera we could find: the map as it opens, with 336,708 cameras grouped into counted clusters"></p>
<p align="center"><img src="docs/media/tile-kinds.webp" width="100%" alt="Red, purple, blue: Flock cameras are red, other licence plate readers purple, every other camera blue. San Francisco, with single cameras showing"></p>
<p align="center"><img src="docs/media/tile-sharing.webp" width="100%" alt="Click one, see who it tells: after a click on one camera, lines run from it to each agency it shares with, and the panel lists them"></p>
<p align="center"><img src="docs/media/tile-tiles.webp" width="100%" alt="It loads what you look at: the index of the 512 tiles the cameras are cut into"></p>
<p align="center"><img src="docs/media/tile-counted.webp" width="100%" alt="Counted, not claimed: what the counting script prints about the cameras, the sharing links and the makers"></p>
<p align="center"><img src="docs/media/tile-makers.webp" width="100%" alt="Who made them: the eight makers named most often, Flock Safety first"></p>

<br>

## `> how_to_use`

1. **Open [the live map](https://ringmast4r.github.io/FLOCK/).** It starts on the United States. Numbers in circles are groups of cameras.
2. **Zoom in.** The groups come apart. From zoom 13 on, every camera is its own dot.
3. **Read the colours.** Click a colour in the legend to hide or show that kind.

   | Colour | What it is |
   |:--|:--|
   | Red, pulsing | A camera whose maker or brand is Flock |
   | Purple | Any other automatic licence plate reader (ALPR) |
   | Blue | Every other surveillance camera |
   | Green | An agency a camera shares with. It appears when you click a camera |

4. **Click a camera.** A card shows its operator, its type and its maker. Where the agency publishes figures, the card adds them: how many cameras it has, how many vehicles they read in a month, how many searches were run, and a link to the agency's own page. If the agency publishes a sharing list, every other camera leaves the map and a dotted line runs to each agency on that list. The panel names them.
5. **Clear & Restore All** brings the cameras back. **Show ALL Lines** draws every link at once, and it is slow.
6. **Search** takes a city or an address. **The pin button** goes to where you are, if you let the browser say.

<br>

## `> the_numbers`

Counted by [`tools/readme/facts.py`](tools/readme/facts.py) on December 11, 2026, from the files the map reads. The full run is in [`tools/readme/data/facts-run.txt`](tools/readme/data/facts-run.txt).

| | |
|:--|--:|
| Cameras on the map | 336,708 |
| Flock (maker or brand says so) | 36,619 |
| Other licence plate readers | 14,695 |
| Other surveillance cameras | 285,394 |
| West of 30° W (the Americas) | 86,334 |
| East of 30° W (Europe, Africa, Asia, Oceania) | 250,374 |
| Cameras with a published sharing list | 4,253 |
| Agencies those cameras belong to | 84 |
| Links from them to other agencies | 113,829 |
| Agencies named, in all | 1,556 |
| Cameras with figures from a transparency page | 5,378 |

| | Maker or brand, where the record names one | Cameras |
|--:|:--|--:|
| 1 | Flock Safety | 35,304 |
| 2 | Motorola Solutions | 2,212 |
| 3 | Flock Group Inc. | 1,028 |
| 4 | Genetec | 738 |
| 5 | Axis Communications | 646 |
| 6 | Ubicquia | 430 |
| 7 | Leonardo | 291 |
| 8 | Rekor | 287 |

<br>

## `> run_it_yourself`

```bash
git clone https://github.com/Ringmast4r/FLOCK.git
cd FLOCK
python -m http.server 8000
# then open http://localhost:8000
```

The page needs a web server because it fetches its data files, and any static one will do. Putting it on GitHub Pages is described in [`DEPLOY.md`](DEPLOY.md).

<br>

## `> architecture`

```mermaid
%%{init: {"theme": "dark", "themeVariables": {"primaryColor": "#1a0d16", "primaryBorderColor": "#E860B8", "lineColor": "#E860B8", "clusterBkg": "#0e070c", "clusterBorder": "#731B56"}}}%%
flowchart LR
    OSM["OpenStreetMap<br/>surveillance records"] --> MERGE["merge_osm_global.py<br/>one list, duplicates out"]
    PORTALS["agency transparency pages<br/>sharing lists"] --> NET["camera_networks.json<br/>4,253 cameras, 113,829 links"]
    MERGE --> MASTER["the master list<br/>of cameras"]
    MASTER --> CUT["create_tiles.py"]
    NET --> CUT
    CUT --> TILES["data/tiles<br/>512 tiles and an index"]
    subgraph BROWSER["Your browser"]
        PAGE["index.html<br/>Leaflet, marker clusters"]
    end
    TILES == "only the tiles on screen" ==> PAGE
```

1. [`merge_osm_global.py`](merge_osm_global.py) turns OpenStreetMap exports into one list of cameras and drops a camera that is already there (same place to four decimals).
2. [`camera_networks.json`](camera_networks.json) holds the sharing lists: for each of 4,253 cameras, the agencies its owner shares with.
3. [`create_tiles.py`](create_tiles.py) cuts both into the squares of a zoom 6 map: 512 files under [`data/tiles`](data/tiles), 115.6 MB in all, and an index of what is in each.
4. [`index.html`](index.html) reads the index, then fetches only the squares on screen, and more as you move. It sorts each camera into red, purple or blue, groups them, and draws the lines when you click.

<br>

## `> tech_stack --full`

| Layer | What | Version here | What it does |
|:--|:--|:--|:--|
| The page | HTML, CSS, JavaScript | One file, no build | [`index.html`](index.html): the map, the panel, the legend, the search |
| Map | [Leaflet](https://leafletjs.com/) | 1.9.4, from unpkg.com | Draws the map and the cameras |
| Groups | [Leaflet.markercluster](https://github.com/Leaflet/Leaflet.markercluster) | 1.5.3, from unpkg.com | Groups cameras until zoom 13 |
| Street map | [OpenStreetMap](https://www.openstreetmap.org/) tiles | | The map behind the cameras |
| Search | [Nominatim](https://nominatim.openstreetmap.org/) | | Turns what you type into a place |
| Data | JSON and GeoJSON files | 512 tiles at zoom 6 | The cameras and their sharing lists |
| Making the data | Python, standard library | 3 | [`merge_osm_global.py`](merge_osm_global.py), [`create_tiles.py`](create_tiles.py) |
| Hosting | GitHub Pages | | Serves the page and the tiles as plain files |
| Pictures | [three.js](https://threejs.org/) r180, [Playwright](https://playwright.dev/python/) 1.60, Pillow 13, NumPy 2.4 | Python 3.13 | [`tools/readme/`](tools/readme): the moving picture, the film of the map and the tiles, all made offline |

**Files worth opening**

| File | What is in it |
|:--|:--|
| [`index.html`](index.html) | The whole map page |
| [`data/tiles/index.json`](data/tiles/index.json) | Which tile holds how many cameras |
| [`camera_networks.json`](camera_networks.json) | Every sharing list |
| [`CAMERAS_WITH_NETWORK_DATA.geojson`](CAMERAS_WITH_NETWORK_DATA.geojson) | An earlier, smaller master list: 178,674 cameras. The tiles are the full set |
| [`police_precincts_usa.geojson`](police_precincts_usa.geojson) | 272 police district shapes from 9 cities. The page does not draw them yet |
| [`DATA_SOURCES.md`](DATA_SOURCES.md) | Notes on where more data could come from |
| [`tools/readme/facts.py`](tools/readme/facts.py) | How every number on this page is counted |

**How it is checked.** There is no build and no test suite. `python tools/readme/facts.py` reads the index and all 512 tiles and counts them: on December 11, 2026 the tiles held 336,708 cameras, the number the index gives. The pictures are made with `facts.py`, then `render_hero.py`, `capture_screens.py` and `capture_tiles.py` in `tools/readme/`.

<br>

## `> data_sources`

All of it is public:

- **[OpenStreetMap](https://www.openstreetmap.org/)**: the camera records, as mapped by its contributors (`man_made=surveillance` and the tags that go with it).
- **[DeFlock](https://deflock.me/)**: the community that maps Flock cameras into OpenStreetMap.
- **Agency transparency pages**: the sharing lists and the figures on 5,378 cameras come from 115 pages that agencies publish themselves.
- **[EFF Atlas of Surveillance](https://atlasofsurveillance.org/)** and **[McClatchy Private Eyes](https://github.com/mcclatchy-southeast/private_eyes)**: the research this map leans on.

The camera data was last gathered in November 2025.

<br>

## `> privacy_and_ethics`

**This project is for**

- Public awareness of surveillance infrastructure
- Privacy advocacy and education
- Research and journalism
- Understanding how far the surveillance reaches

**It is not for**

- Vandalism or property destruction
- Harassment of operators
- Illegal activities
- Evasion of law enforcement

**Legal notes**

- All data is from publicly available sources.
- Camera locations on public streets are increasingly considered public records.
- A Washington court ruled that Flock camera data are public records (November 2025).

This is an educational project for public awareness. Use it responsibly.

<br>

## `> good_to_know`

- **It is a map of records, not of every camera.** A camera is here because somebody mapped it or an agency published it. Many cameras are on no list, and some on this map are gone.
- **"Flock" means the record says so.** A camera is red when its maker or brand field contains "Flock". A Flock camera whose record names no maker is purple or blue.
- **Most records name no maker.** 44,254 of the 336,708 do.
- **Sharing lists come from the agencies that publish one.** 84 agencies are the source of all 113,829 links. An agency with no list here may still share.
- **The live page talks to three other sites.** It loads Leaflet from unpkg.com and the street map from openstreetmap.org, and the search box sends what you type to nominatim.openstreetmap.org. Run it yourself and the camera data comes from your own machine, but those three requests remain.
- **The data is OpenStreetMap's.** © OpenStreetMap contributors, under the [Open Database License](https://opendatacommons.org/licenses/odbl/).
- **Names.** "Flock Safety" and the other makers' names belong to their owners. This map is not from any of them.
- **Pictures.** The pictures on this page are Ringmast4r's: see [`docs/media/LICENSE.txt`](docs/media/LICENSE.txt).

<br>

## `> contributing`

- **Map a camera.** Add it to [OpenStreetMap](https://www.openstreetmap.org/) with `man_made=surveillance`, or report it through [DeFlock](https://deflock.me/).
- **Improve the page.** Fork the repository, change it, and open a pull request.
- **Found a mistake?** Open an issue.

More to read: [EFF](https://www.eff.org/), [ACLU](https://www.aclu.org/), [DeFlock](https://deflock.me/).

<br>

## `> related_projects`

| | |
|:--|:--|
| [**FLOCK // CSV Examiner**](https://github.com/Ringmast4r/FLOCK-CSV-EXAMINER) | Drop in your wardriving files and find the Flock cameras in them |
| [**Surveillance Capabilities Map**](https://github.com/Ringmast4r/surveillance-capabilities-map) | What surveillance tools US police departments have |
| [**Global // Data Center Map**](https://github.com/Ringmast4r/Global-Data-Center-Map) | Another map of things that are hard to see: 18,110 data centers |

<p align="center"><img src="docs/media/foot.webp" width="100%" alt="Flock // Surveillance Map · Ringmast4r · know who is watching"></p>
