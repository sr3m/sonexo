[Sonexo](../README.md) · [EPUB](https://raw.githubusercontent.com/sr3m/sonexo/main/docs/Sonexo-Manual.epub) · [PDF](https://raw.githubusercontent.com/sr3m/sonexo/main/docs/Sonexo-Manual.pdf) · [Exercise files](https://raw.githubusercontent.com/sr3m/sonexo/main/docs/Sonexo-Examples.zip) · [Code index](#code-index) · [Wiki](https://github.com/sr3m/sonexo/wiki) · [Open Sonexo](https://www.sonexo.app/)

# Inside Sonexo

<a href="https://raw.githubusercontent.com/sr3m/sonexo/main/docs/Sonexo-Manual.epub"><img src="manual/cover.jpg" width="186" align="right" alt="Inside Sonexo, the music map and player"></a>

**Learn web development by building a music map, one feature at a time.**

Start with an empty page. Build a search field, inspect the browser's requests, compare seven recordings and change the real application in a separate Git branch. This edition covers [Sonexo 1.2.3 at 2d1cce1](https://github.com/sr3m/sonexo/tree/2d1cce10975307b687b9db26817a73988e0b17b3). The exercises and source index retain their original snapshot of [Sonexo 1.2.0 at 34b544f](https://github.com/sr3m/sonexo/tree/34b544fbee7715351776eaca4b1c2310545c5908).

In **1.2.3**, [synchronize the lyrics](#harmony-and-lyrics) to a recording by selecting a line and pressing **Sync** when it starts. Follow the same song through the YouTube search to see how the album length helps the player choose between an audio track and an extended video.

In **1.2.2**, [Affinity Loop](https://github.com/sr3m/sonexo/tree/41ded9552a309b0a89e33646f9b9af7d06428ce4/src/features/player) follows the gold line on the current song’s map when you leave My Orbit. **Up next** and the player use the same recording, even if the map changes while the next song loads.

The [audio update for 1.2.1](https://github.com/sr3m/sonexo/tree/1e9efec9ff94ac03e8e6670dc96e0e5eaa459652/src/features/player) covers measured loudness, YouTube transitions and preview crossfades. The [More options update](https://github.com/sr3m/sonexo/tree/af207780f525935aa3cc89fb829dc4b165340d7c) keeps lyrics above the player and YouTube playing while you browse the menu. The [Affinity Loop update](https://github.com/sr3m/sonexo/tree/f6acd9a937694dc8e7aa2b62ef0b654dbcd61860) keeps the star, the gold line and **Up next** on the song the player will request. The [visual update](https://github.com/sr3m/sonexo/tree/53a06eb959d28a3db480ecc0da5d6f8a4d9102e0/src/features/motion) adds album-colored light, fine particles that curve around nearby planets and drifting asteroids that occasionally collide. My Orbit spreads fewer particles across the sky. Both views keep moving behind open menus.

[Start the course](#learn-web-development-with-sonexo) · [Browse examples](manual/examples/) · [Follow one song](#follow-a-song-through-sonexo) · [Rebuild the book](manual/README.md)

## Contents


**Start here**

- [W00 · Learn web development with Sonexo](#learn-web-development-with-sonexo)

**Build a browser interface**

- [W01 · Build a search page from an empty folder](#build-a-search-page-from-an-empty-folder)
- [W02 · Make the interface fit a phone and a desktop](#make-the-interface-fit-a-phone-and-a-desktop)
- [W03 · Turn four song objects into a search engine](#turn-four-song-objects-into-a-search-engine)
- [W04 · Connect input, state and rendering](#connect-input-state-and-rendering)
- [W05 · Follow keyboard focus and diagnose a wrong selection](#follow-keyboard-focus-and-diagnose-a-wrong-selection)

**Connect the browser to a server**

- [W06 · Serve a catalog from your own computer](#serve-a-catalog-from-your-own-computer)
- [W07 · Connect a search form to the API](#connect-a-search-form-to-the-api)
- [W08 · Reproduce a race and protect the latest search](#reproduce-a-race-and-protect-the-latest-search)
- [W09 · Test the lab and Sonexo's real search endpoint](#test-the-lab-and-sonexos-real-search-endpoint)

**Getting started**

- [01 · Follow a song through Sonexo](#follow-a-song-through-sonexo)
- [02 · Build the application and find a breakpoint](#build-the-application-and-find-a-breakpoint)
- [03 · Decide what the first screen should show](#decide-what-the-first-screen-should-show)

**Catalog and search**

- [04 · Give a recording the right identity](#give-a-recording-the-right-identity)
- [05 · Follow a keystroke across the network](#follow-a-keystroke-across-the-network)
- [06 · Turn a playlist link into a temporary galaxy](#turn-a-playlist-link-into-a-temporary-galaxy)

**Affinity engine**

- [07 · Why an 80% match can have stronger evidence than 100%](#why-an-80-match-can-have-stronger-evidence-than-100)
- [08 · How Sonexo builds a similarity value](#how-sonexo-builds-a-similarity-value)
- [09 · Follow a recommendation from the catalog to the star](#follow-a-recommendation-from-the-catalog-to-the-star)
- [10 · Keep the first result stable while comparisons finish](#keep-the-first-result-stable-while-comparisons-finish)

**Map and motion**

- [11 · From six matches to a map](#from-six-matches-to-a-map)
- [12 · Follow a pinch from two fingers to one frame](#follow-a-pinch-from-two-fingers-to-one-frame)
- [13 · Build My Orbit from listening history](#build-my-orbit-from-listening-history)
- [14 · Diagnose a skipped frame during launch or rotation](#diagnose-a-skipped-frame-during-launch-or-rotation)

**Build an interactive map**

- [M01 · Run the real engine on seven recordings](#run-the-real-engine-on-seven-recordings)
- [M02 · Draw the comparisons with SVG and HTML buttons](#draw-the-comparisons-with-svg-and-html-buttons)
- [M03 · Restore a map and test its state transitions](#restore-a-map-and-test-its-state-transitions)

**Playback and audio**

- [15 · Why the next song can change](#why-the-next-song-can-change)
- [16 · What counts as a play](#what-counts-as-a-play)
- [17 · Following a YouTube event back to the queue](#following-a-youtube-event-back-to-the-queue)
- [18 · Reconstructing a volume adjustment](#reconstructing-a-volume-adjustment)

**Storage and sharing**

- [19 · Follow a heart from the phone to the profile](#follow-a-heart-from-the-phone-to-the-profile)
- [20 · Resolve two edits without losing a playlist](#resolve-two-edits-without-losing-a-playlist)
- [21 · Open a shared map without taking over a newer view](#open-a-shared-map-without-taking-over-a-newer-view)

**iPhone and CarPlay**

- [22 · Cross the boundary between Swift and JavaScript](#cross-the-boundary-between-swift-and-javascript)
- [23 · Reconstruct the CarPlay queue](#reconstruct-the-carplay-queue)

**Practice and verification**

- [24 · Make a small change and prove what it affects](#make-a-small-change-and-prove-what-it-affects)
- [25 · Verification notes and troubleshooting](#verification-notes-and-troubleshooting)

**Change Sonexo in a local branch**

- [F01 · Take a keyboard feature from idea to failing test](#take-a-keyboard-feature-from-idea-to-failing-test)
- [F02 · Turn a key into a valid result index](#turn-a-key-into-a-valid-result-index)
- [F03 · Wire the shortcut to the real combobox](#wire-the-shortcut-to-the-real-combobox)
- [F04 · Verify the behavior and undo the experiment](#verify-the-behavior-and-undo-the-experiment)

**Field reference**

- [R01 · Walkthrough](#walkthrough)
- [R02 · iOS and iPadOS](#ios-and-ipados)
- [R03 · Local name confirmation](#local-name-confirmation)
- [R04 · Sonexo Native](#sonexo-native)
- [R05 · GitHub sign-in](#github-sign-in)
- [R06 · Startup and search](#startup-and-search)
- [R07 · From playlist to galaxy](#from-playlist-to-galaxy)
- [R08 · Second screen](#second-screen)
- [R09 · Affinity](#affinity)
- [R10 · Harmony and lyrics](#harmony-and-lyrics)
- [R11 · Map and camera](#map-and-camera)
- [R12 · Performance measurements](#performance-measurements)
- [R13 · Shuffle and Loop](#shuffle-and-loop)
- [R14 · Playback](#playback)
- [R15 · Library and profiles](#library-and-profiles)
- [R16 · Server and tests](#server-and-tests)
- [R17 · Map expansion](#map-expansion)
- [R18 · Song genres](#song-genres)
- [R19 · Genre icons](#genre-icons)
- [R20 · Home selection](#home-selection)
- [R21 · Versioning](#versioning)

**Source directory**

- [Index · Code index](#code-index)

<!-- chapter W00 | begin | Start here -->

## Learn web development with Sonexo

Open a music map and press a song. Which part of the program decides what you pressed? Which part calculates where the next song goes? Which part of what you see survives a refresh? By the end of this book you will have written a small working answer to each question and located the corresponding implementation in Sonexo.

### Four projects you can finish

Start with **W01** if HTML, CSS and JavaScript are new to you. The first project needs a browser, a plain-text editor and a local file server. No music account or developer key is required. Open the [example files](https://github.com/sr3m/sonexo/tree/main/docs/manual/examples) or [download the exercises](https://raw.githubusercontent.com/sr3m/sonexo/main/docs/Sonexo-Examples.zip). After extracting the ZIP, find the folder that contains `examples`. That is the kit root. Each project has its own folder.

| Where | You will build | How to judge it |
| --- | --- | --- |
| W01–W05 · `browser` | A responsive catalog with keyboard selection | Choose the second of two songs with the same title. Filter it out and bring it back. |
| W06–W09 · `http` | A local API and a client with delayed replies | Make a slow response arrive last. Check which result remains on screen. |
| M01–M03 · `map` | A map of seven recordings scored by Sonexo | Turn off tempo, change center and reload. Explain every number that changed. |
| F01–F04 · `feature` | Page keys for the actual Sonexo search list | Make a test fail, implement the change, verify both languages and undo your patch. |

The chapters labeled **01–25** walk through the application itself. Read 01 and 02 when you want to open the source. Read 04 after building the small search page, 05 after serving your first request and 07–11 before the map project. Follow 15–18 to understand playback and audio. Continue with 19–23 for profiles, sharing and the iOS bridge. Chapter 24 and the F chapters show how to work on a local change. The **R** chapters collect operating and implementation details for later lookup. The code index links to declarations in the documented revision.

### Know which program receives each command

A terminal, a browser console and a JavaScript file can all display text. A command can work perfectly in one and fail immediately in another. Try this short diagnostic before the first exercise.

1. Open Terminal. Type `pwd` and press Return. The printed folder is the working directory. Type `ls` to see its children. Use `cd` followed by a space and the folder path to change it. On macOS, dragging a folder into Terminal after the space supplies the path. A path such as `./style.css` starts in a particular directory. Its meaning changes when the starting directory changes.
2. Check `python3 --version`. The first project uses Python's built-in HTTP server. Later projects use `node --version`. The documented Sonexo project declares Node 26.x. Git commands such as `git status` apply to a repository, so use them inside the cloned project.
3. In the browser's developer tools, open **Console** on the exercise page. Type `document.title`. The result is the current tab title. The browser supplies a document. In a terminal, `node -p "typeof document"` normally prints `undefined`. Both runtimes understand JavaScript. They provide different objects.
4. Keep one terminal running the local server. Open a second one for file and test commands. Pressing Control+C in the first terminal stops that server. A tab that already loaded may keep responding to clicks, but a fresh request will fail until you restart it.

Commands in the book use a macOS or Linux shell. Plain HTML, CSS and JavaScript blocks belong in the file named by the surrounding instructions. A block introduced as an excerpt shows part of a longer implementation. Use the adjacent source link for its context. The full exercise solutions let you compare your intermediate steps without overwriting the files you wrote.

### Read one expression before writing a page

In a browser console, enter the following block as one unit.

```js
{
  const tracks = [
    { id: 'a', bpm: 0 },
    { id: 'b', bpm: 96 }
  ]
  const known = tracks.filter(t => t.bpm > 0)
  console.log(known.length, known[0].id)
}
```

Predict the output. The square brackets hold two items in order. The braces inside them describe objects with named properties. In `t => t.bpm > 0` the part on the left is the temporary name of one item. The part on the right asks a yes-or-no question. The array method `filter` asks it twice. The first answer is false and the second is true. The resulting array has length 1. Its first item is at position zero, so the console prints `1` and `b`. The original array still has both items.

Change the comparison to `>= 0` and run the block again. The answer becomes `2` and `a`. The operator now admits the value used here for an unknown tempo. You changed one character and changed which musical information enters the next step. The map project returns to this exact distinction.

### Leave an explanation with each change

Create a short file called `observations.md` in your practice folder. For each experiment, write down the input, your prediction, the value you actually saw, and the line where they first diverged. Include a second case that should keep working. For the example above, a positive BPM should pass both comparisons. A missing BPM should pass only if you deliberately chose to include unknown tempos.

When a browser result surprises you, check the first failing layer. A 404 in Network usually means the page asked for the wrong location. A syntax error in Console can prevent a module from running at all. A correct array and a blank page direct your attention to the DOM. If the element exists but looks wrong, inspect its computed styles. You will practice each of these checks with an observable result.

<!-- chapter W01 | browser | Build a browser interface -->

## Build a search page from an empty folder

A listener types **brujula**, without an accent. The results include two recordings called **Brújula**. The listener chooses the second one, searches for another artist, then returns to the original results. How does the page remember which recording was chosen?

You will build that page from four small files. First give the browser an input and a place to put results. Then arrange the controls, write a search function and connect it to user actions. Finally, make every choice reachable from the keyboard. The recordings are invented, so the same experiment works offline and never asks for an account. The last step in each chapter takes you into the corresponding part of Sonexo.

### Run the local workshop

A web page is a collection of resources. HTML describes a document, CSS gives it a layout and JavaScript can respond to events. The browser has to find all three. For this workshop you need a plain-text editor, a browser with developer tools and Python 3 to serve files locally. The JavaScript itself runs in the browser.

1. Unzip the companion sources. Locate `examples/browser/`. It contains the working reference. If you only have the book, start with an empty folder. All four files appear in order below.
2. Inside the folder containing `examples`, create another folder called `practice`. Keep the reference files intact. In `practice` create four plain-text files named `index.html`, `style.css`, `catalog.js` and `app.js`. Check that the editor has not appended `.txt`.
3. Open a terminal in the folder containing `practice`. On a Mac you can type `cd`, add a space, drag the folder into Terminal and press Return. Run the command below and leave that terminal open.

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

The address `127.0.0.1` points back to your computer. Port `8080` identifies the local server. From a browser on that computer, open [the practice page](http://127.0.0.1:8080/practice/). An empty white page is correct while the file is blank. The server uses `index.html` as the default document in that directory. The completed version is at [the workshop page](http://127.0.0.1:8080/examples/browser/) when you have the kit.

If the port is busy, substitute `8081` in both the command and the browser address. If you see a directory listing, look at the current folder and file extension. A double-click on a file may produce a `file:` address, which can prevent module imports from working. Use the local HTTP address throughout. Press Control+C in the terminal when finished.

### Give each control a purpose

Paste this entire block into `practice/index.html`. Save and reload the practice tab.

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport"
    content="width=device-width, initial-scale=1">
  <title>Find a song · Inside Sonexo</title>
  <link rel="stylesheet" href="./style.css">
  <script type="module" src="./app.js"></script>
</head>
<body>
  <main>
    <p class="brand">Inside Sonexo</p>
    <h1>Find a song</h1>
    <form id="finder" role="search">
      <label for="query">Song or artist</label>
      <div class="controls">
        <input id="query" name="q" type="search"
          autocomplete="off" maxlength="140"
          aria-describedby="hint">
        <button type="submit">Go to results</button>
      </div>
      <p id="hint">Try “brujula” or “luz”.</p>
    </form>
    <h2>Results</h2>
    <p id="message" role="status"></p>
    <ul id="matches"></ul>
    <h2>Selected song</h2>
    <p id="selected" role="status">None yet.</p>
    <noscript>Enable JavaScript to search.</noscript>
  </main>
</body>
</html>
```

Read from the outside inward. The first line selects modern HTML parsing. The opening `html` tag contains a language attribute. A screen reader can use the document language when pronouncing the instructions. The `head` contains information about the document. The title appears in the tab. The `h1` in the `body` gives the page a visible heading.

Three details determine whether the next chapters will work.

- UTF-8 tells the browser how to interpret bytes in this file, including the accented **ú**. Save the file using the same encoding.
- The viewport declaration asks a phone to use its device width in CSS pixels. This makes a narrow window useful when testing our layout.
- The prefix `./` resolves relative to the current directory. The browser requests `/practice/style.css` and `/practice/app.js`. A module script normally runs after the document has been parsed, so code in that file can locate the input even though the script tag appears first.

The `form` groups one search action. Its `role` makes the search region identifiable to assistive technology. The label's `for` matches the input's `id`. Click **Song or artist** and watch the caret move into the field. The label remains visible after typing. The hint contributes a description because `aria-describedby` names its ID.

The button belongs to the form. Pressing Enter in the field can submit the same form. The unordered list starts empty because there are no results yet. The selected song lives outside that list, which will matter when we replace all the rows. A status region provides a place for updates that can be announced while keyboard focus stays elsewhere.

### Observe the default behavior before writing any JavaScript

Type `luz` and submit. The browser reloads the page with `?q=luz` in the address. With no explicit method or action, this form sends a GET request to the current document. The input's `name` supplies the key `q`. Its `id` lets the label and the future script locate the control. Change only the name to `term` and repeat the experiment. The label still works, but the address now contains `?term=luz`. Restore `name="q"`.

Open developer tools by inspecting the input. In **Elements**, find the `form` and expand its children. This tree is the Document Object Model, or DOM. The browser turns the markup into objects with properties and methods. In **Console**, type these expressions separately.

```js
document.querySelector("#query").type
document.querySelector("#matches")
  .childElementCount
document.querySelectorAll("button")
  .length
```

Expect `"search"`, `0` and `1`. A dot reads a property. Parentheses call a method, passing the text between the quotes as an argument. The first query finds the element whose ID is `query`. The last query collects all buttons. Later, this count will change without another HTML download.

Type `vela` without submitting. Compare the next two expressions.

```js
document.querySelector("#query").value
document.querySelector("#query")
  .getAttribute("value")
```

The live property contains `"vela"`. The markup did not supply a `value` attribute, so the second result is `null`. This distinction explains why reading an attribute during a search can lose the text the listener just typed.

**Exercise.** Temporarily change the input ID to `term`. Which two earlier checks break? Predict the result before reloading.

**Answer.** The label still points to `query`, so clicking it will not focus the renamed input. A query for `#query` now returns `null`, and asking for its `.type` throws an error. The form can still send `q=luz`. Restore the ID before continuing.

### Find the same relationships in Sonexo

Open [index.html L155–180](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/index.html#L155-L180). Locate `query`, `matches` and `searchMsg`. The product uses an editable combobox connected to a listbox. Its input can keep focus while a result is highlighted. Our first version uses ordinary buttons in a list so we can learn native focus behavior before studying that extra state.

The production page also links a compiled stylesheet and a deferred script in [index.html L13–17](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/index.html#L13-L17). To see an actual form submission handler, follow the playlist input in [search.js L237–269](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/search.js#L237-L269). Look for the line that prevents navigation. We will use the same method when our submit button starts moving focus.

<!-- chapter W02 | browser | Build a browser interface -->

## Make the interface fit a phone and a desktop

The first version already has a working label and form. Before changing their behavior, give the page two layouts. On a narrow phone the search button should sit below the field. On a wider screen it should occupy only the space it needs, leaving the rest to the field. You can implement that switch with one stylesheet.

### Establish the document defaults

Start `practice/style.css` with this block. Keep appending the CSS blocks in this chapter to the same file.

```css
:root {
  color-scheme: dark;
  --bg: #08090d;
  --ink: #f7f7f7;
  --muted: #a8a9b1;
  --accent: #ff6677;
  --gold: #ffcc60;
  font: 100%/1.5 system-ui, sans-serif;
  background: var(--bg);
  color: var(--ink);
}
* { box-sizing: border-box; }
body { margin: 0; }
main {
  width: min(100%, 40rem);
  margin: auto;
  padding: 1.5rem;
}
p, h1, h2 { margin: 0 0 .5rem; }
h2 { font-size: 1.1rem; margin-top: 1.5rem; }
.brand { color: var(--accent); font-weight: 700; }
#hint, #message { color: var(--muted); }
```

A selector identifies the elements affected by a rule. The braces contain declarations. Each declaration pairs a property with a value. For example, `body { margin: 0; }` removes the default space around the page. The universal selector `*` applies to every element. The selector `.brand` matches a class, while `#hint` matches one ID. A comma lets two selectors share a declaration.

The selector `:root` matches the root element. A name beginning with two hyphens defines a custom property. The expression `var(--accent)` reads the current value of that property. Change `--accent` to `#77d7ff`. The brand should become light blue. Once the next block is present, the submit button and focus outline will change too. Restore the original pink.

In `font: 100%/1.5 system-ui, sans-serif`, the percentage preserves the browser's default font size. The number after the slash sets a line height relative to each element's own font size. A `rem` uses the root font size as its unit. With a root size of 16 CSS pixels, `40rem` is 640 pixels and `1.5rem` is 24.

### Calculate the width before inspecting it

The expression `min(100%, 40rem)` chooses the smaller limit. With `border-box`, padding and borders fit inside the assigned width. The horizontal margins are automatic, so the column centers when extra space is available.

| Available width | Main box | Content after padding |
| ---: | ---: | ---: |
| 320 px | 320 px | 272 px |
| 390 px | 390 px | 342 px |
| 900 px | 640 px | 592 px |

These predictions assume a 16-pixel root, no intervening borders and the available width shown. Measure your own layout. In **Elements**, select `main` and open **Computed**. Check the box diagram, then type the following in **Console**.

```js
document.querySelector("main")
  .getBoundingClientRect().width
```

The browser can report a fractional value. If your measurement differs, check the computed root size and the width actually available after a scrollbar. At a narrow width, disable `box-sizing` in the inspector. A full-width content box can now require another 48 pixels for padding. Re-enable the rule.

### Resolve competing styles

Append the controls and result styles.

```css
.controls, ul {
  display: grid;
  gap: .75rem;
  margin: .5rem 0;
}
ul { padding: 0; list-style: none; }
input, button {
  font: inherit;
  color: inherit;
  min-width: 0;
  padding: .75rem 1rem;
  border: 1px solid #858697;
  border-radius: 1rem;
  background: #171822;
}
button { cursor: pointer; }
form button {
  font-weight: 700;
  background: var(--accent);
  color: var(--bg);
}
li button {
  width: 100%;
  text-align: left;
  overflow-wrap: anywhere;
}
li button[aria-current="true"] {
  color: var(--gold);
  border-color: currentColor;
}
:focus-visible {
  outline: 3px solid var(--accent);
  outline-offset: 2px;
}
```

Some properties, such as text color, normally pass from parent to child. Others, such as padding, do not. Form controls often have their own browser styles. Assigning `font: inherit` makes the field and button follow the surrounding font.

Now inspect the submit button. Two rules set its background. Both are ordinary declarations in our stylesheet. The selector `form button` specifies a button inside a form. It contains two type selectors and therefore has greater specificity than `button` alone. The simpler selector in the shared `input, button` rule loses for this property. The padding from that same rule still applies. The cascade resolves each property separately.

Try adding `button { background: green; }` at the end of the file. The submit button stays pink because the more specific selector still wins. Change that test rule to `form button { background: green; }`. Now the matching specificity lets the later rule win. Remove the test rule.

The final result rows will use two independent visual signals. An outline indicates where keyboard input will go. A gold border identifies the current recording, using an attribute selector. Both can be visible on different buttons. Keyboard users can see where they are about to act without losing the choice they already made.

### Switch the grid at one breakpoint

Append the final rule.

```css
@media (min-width: 32rem) {
  .controls {
    grid-template-columns: minmax(0, 1fr) auto;
  }
}
```

The controls already use grid layout. At smaller widths the two children naturally occupy separate rows. At the breakpoint we define two columns. The `auto` column fits the button. The first track takes the remaining fraction of space after the gap. Its explicit zero minimum lets it shrink. Setting `min-width: 0` on the input also permits the control itself to fit a small track.

At a default of 16 pixels, the breakpoint is 512 CSS pixels. In responsive mode, try 511 and 512. Inspect the grid overlay or run this expression at each width.

```js
getComputedStyle(
  document.querySelector(".controls")
).gridTemplateColumns
```

Expect one computed track at 511 and two at 512. The second track's exact width depends on the rendered label and font. Test again with browser zoom increased. A useful additional check is `document.documentElement.scrollWidth <= document.documentElement.clientWidth`. If it is false, look for a child wider than its container.

**Exercise.** Make the button switch to the side at 600 pixels with the same default settings. Determine whether the change requires a JavaScript resize listener.

**Answer.** Divide 600 by 16 to get `37.5rem`. Replace the value in the media query and resize. The browser reevaluates the rule automatically. Restore `32rem` for the remaining exercises.

### Read a production layout decision

Compare our palette and keyboard outline with [base.css L1–23](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/styles/base.css#L1-L23) and [base.css L67–72](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/styles/base.css#L67-L72). Then find the real search region in [header.css L269–294](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/styles/header.css#L269-L294). By default it is hidden. Adding the `finding` class to the header makes a more specific rule match and turns the region into a flex container. A container query also hides the slash hint when space inside the toolbar runs out.

The phone rules in [header.css L302–343](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/styles/header.css#L302-L343) reserve space for the map, video, player and bar. Find the row using `minmax(0,1fr)`. Our input consumes the leftover **width**. Sonexo applies the same idea to the map's **height**. When another row changes height, the grid can resize the map without a hard-coded subtraction for every player configuration.

<!-- chapter W03 | browser | Build a browser interface -->

## Turn four song objects into a search engine

Before wiring up the page, decide what the search function must do. Given the string `brujula`, it should return both exact titles ahead of a longer title beginning with the same word. It should preserve the original spelling for display. An empty query should yield an empty list. We can test all three requirements without clicking any controls.

### Define a tiny catalog

Enter the next block at the top of `practice/catalog.js`. Append the following three JavaScript blocks in this chapter to the same file.

```js
export const songs = [
  {id: "s1", title: "Brújula", artist: "Luz Norte"},
  {id: "s2", title: "Brújula al sur", artist: "Isla Sur"},
  {id: "s3", title: "Puerto azul", artist: "Luz Norte"},
  {id: "s4", title: "Brújula", artist: "Vela Tres"}
]
```

The square brackets enclose an array, an ordered sequence of values. Each pair of braces here describes an object, a collection of named properties. A song has an ID, a title and an artist. The surrounding quotes make each value a string. The first object is `songs[0]` because array positions start at zero. The expression `songs[2].artist` reads the third object's artist, **Luz Norte**.

The keyword `const` binds a name to a value. It prevents assigning a different array to `songs`. The array itself can still change. Sorting it directly would change the order seen by other code that uses the same object. We will sort a separate list.

The keyword `export` allows another module to import this binding by name. A module has its own scope, the region where its names are available. This lets us keep scoring details private while exposing a small interface for other files to call.

Notice that two titles are identical, and the first and third songs have the same artist. Neither field alone identifies a choice. The fourth record starts at array position three, but position is temporary. Once the results are sorted, that same record may move into second place. Keep the ID with the data.

### Compare text without changing its display

```js
export function clean(text) {
  return text.toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .replace(/\s+/g, " ")
}
```

A function groups instructions under a name. In `clean(" BRÚJULA  ")`, the argument is the text supplied by the caller and `text` is the parameter that receives it. The `return` statement gives a value back to the caller. Each method in this chain returns a new string that becomes the input to the next method.

1. `toLowerCase()` produces a lowercase comparison value.
2. `normalize("NFD")` separates the accented letter into a base letter and a combining accent. The display can still look identical at this step.
3. The first `replace` removes characters in the indicated Unicode range. The slashes enclose a regular expression. The trailing `g` asks for all occurrences. This is the step that removes the accent.
4. `trim()` removes whitespace at the beginning and end.
5. The last expression matches one or more consecutive whitespace characters and replaces each such run with a single space.

Do a small measurement in the console. Compare `"ú".length` with `"ú".normalize("NFD").length`. The first value is 1 and the second is 2. Both lengths count UTF-16 code units. Counting visible characters in arbitrary text requires additional care.

The function intentionally handles only string inputs. A missing title would produce an error on the first method call. If provider data is introduced, decide how to validate it at the boundary. Also, this accent policy can collapse distinctions. For example, `año` and `ano` produce the same comparison text. This is another reason to preserve both IDs and display strings.

### Give each recording one score

```js
function score(song, q) {
  const title = clean(song.title)
  const artist = clean(song.artist)
  if (title === q) return 600
  if (artist === q) return 500
  if (title.startsWith(q)) return 400
  const fields = title + " " + artist
  for (const word of q.split(" ")) {
    if (!fields.includes(word)) return 0
  }
  return 300
}
```

The second parameter, `q`, is an already cleaned query. The first two assignments create local comparison strings for one song. The operator `===` asks for strict equality. The first successful test exits the function, so a song whose title equals the query gets 600 even though it also starts with that text.

The final branch combines title and artist, separated by one space. The loop visits each word of the query. The exclamation mark reverses the Boolean answer of `includes`. As soon as a word is missing the function returns zero. Reaching the last line means every word was found somewhere in the combined text.

Walk through `luz br` with the first record. Neither field equals the phrase. The title does not begin with `luz`. The combined string is `brujula luz norte`. It contains both `luz` and `br`, so the function returns 300. With `s3` the second word is missing. That row receives zero. This is substring matching. A query can match part of a word.

### Keep and order the matches

```js
export function search(text, rows = songs) {
  const q = clean(text)
  if (!q) return []
  const hits = []
  for (const song of rows) {
    const points = score(song, q)
    if (points > 0) hits.push({song, points})
  }
  hits.sort((a, b) => b.points - a.points)
  return hits.map(hit => hit.song)
}
```

If the caller omits the second argument, `rows` defaults to the four songs. This lets a test pass an entirely new array without changing the file. The empty-string check must run before scoring. Every string starts with the empty string, so omitting the check could make an empty box appear to match everything.

Inside the loop, `{song, points}` is shorthand for an object with two properties named after the variables. The array method `push` adds this pair to the end of `hits`. We skip zero scores. With the query `brujula`, predict the order after each operation.

| Phase | IDs in order | Corresponding points |
| --- | --- | --- |
| Scan fixture | s1, s2, s3, s4 | 600, 400, 0, 600 |
| Keep positive | s1, s2, s4 | 600, 400, 600 |
| Sort | s1, s4, s2 | 600, 600, 400 |

The expression `(a, b) => b.points - a.points` defines a function that compares two entries. A positive answer puts `a` after `b`. If `a` has 400 and `b` has 600, the result is 200. Equal scores compare as zero, preserving their original order in this sort. Finally, `map` calls its arrow function on each pair, building a new array of song objects. Each pair's score stays behind.

### Test the module separately

Save `catalog.js`. In the practice page's developer console, enter these lines. A dynamic import loads the module. The console's `await` waits for that operation to finish before assigning its exports to `lab`.

```js
const lab = await import("./catalog.js")
lab.clean("  BRÚJULA   al  SUR ")
lab.search("brujula").map(song => song.id)
lab.search("luz br").map(song => song.id)
lab.search("   ").length
```

Expect `"brujula al sur"`, then `["s1", "s4", "s2"]`, then `["s1"]` and finally `0`. Run `console.table(lab.search("brujula"))` to check the displayed accents. If you edit the module, reload the page before repeating the import. A page can reuse a previously evaluated module.

**Exercise.** Predict the result of `lab.search("br")`. Why does the second position change when you finish typing `brujula`?

**Answer.** The shorter query gives all three titles the same prefix score of 400. The output order is `s1, s2, s4`. When the complete word arrives, `s4` gains an exact match and moves ahead of `s2`. Tracking an item by the number 1 would silently change which recording you meant.

### Compare the teaching function with the actual engine

Read [catalog.js L2–9](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/catalog.js#L2-L9). Sonexo also normalizes letters, handles punctuation and caches repeated results in a `Map`. Look at the cache size check. Its purpose is easier to see after noticing how often the workshop cleans each title.

The production scorer in [local.js L62–89](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/local.js#L62-L89) has extra branches for combined names, artist credits, compact queries and popularity. A real result may also receive a track bonus or a penalty. Our scores explain the ordering mechanism and are deliberately limited to four positive outcomes. Follow [local.js L114–146](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/local.js#L114-L146) to see how the full catalog traverses albums, reuses normalized values and sorts the surviving candidates. The last line has the same structure as our sort followed by a map.

<!-- chapter W04 | browser | Build a browser interface -->

## Connect input, state and rendering

The page can display controls. The catalog can search. A third piece must decide when the query changes, what data should survive and how to reflect that data in the document. In this chapter you will write that piece in `practice/app.js`.

### Resolve the elements once

Start with the import, DOM references and the two working variables.

```js
import {search} from "./catalog.js"

const form = document.querySelector("#finder")
const field = document.querySelector("#query")
const list = document.querySelector("#matches")
const message = document.querySelector("#message")
const selected = document.querySelector("#selected")

let visible = []
let chosen = null

function label(song) {
  return song.title + " · " + song.artist
}
```

The named import selects the `search` export from the adjacent module. It creates a binding that our script can call. The browser loads the dependency before it evaluates the commands that use it. The HTML only needs a script element for `app.js`.

The five `const` declarations refer to objects created from the markup. A reference can stay constant while the object's properties change. For example, `field` will refer to the same input even as the listener edits its `value`. If a query returns `null`, compare the selector and the exact HTML ID before studying the search algorithm.

The keyword `let` allows the variable to receive a new value later. We replace `visible` on each search. We replace `chosen` only after the listener activates a row. The special value `null` records that nothing has been chosen yet. A function called `label` gives every row and the selection summary the same readable text.

### Render a new list

Append this function.

```js
function render() {
  visible = search(field.value)
  list.replaceChildren()
  for (const song of visible) {
    const row = document.createElement("li")
    const button = document.createElement("button")
    button.type = "button"
    button.dataset.id = song.id
    button.textContent = label(song)
    row.append(button)
    list.append(row)
  }
  message.textContent = field.value.trim()
    ? "Matches found — " + visible.length
    : "Type a title or artist."
  markCurrent()
}
```

The first assignment reads the live value and calls the module. The next statement removes the list's old children while retaining the list itself. Each pass through the loop creates one list item and a native button. They are ordinary DOM objects before they appear on the page.

Setting `button.dataset.id` produces an HTML attribute such as `data-id="s4"`. Values stored through `dataset` are strings. The fixture also uses string IDs, so a strict comparison will work later. Setting `textContent` inserts the label as text. A title containing angle brackets is displayed literally. Then we attach the button to the row and the row to the list.

The conditional expression beginning with `field.value.trim()` chooses one of two values. A nonempty string leads to the expression after the question mark. An empty string takes the other branch. A search with no hits therefore reads **Matches found — 0**, while a blank input asks the listener to type. The difference tells us whether anyone has attempted a search.

### Preserve a choice without preserving old rows

Append the function that marks the current result.

```js
function markCurrent() {
  for (const button of list.querySelectorAll("button")) {
    if (button.dataset.id === chosen?.id) {
      button.setAttribute("aria-current", "true")
    } else {
      button.removeAttribute("aria-current")
    }
  }
}
```

Reading `chosen.id` would fail on the first render because the initial choice is `null`. The optional chain `chosen?.id` produces `undefined` in that case. No button ID matches it. When a song has been chosen, at most one of the fixture's unique IDs can match. Its button receives `aria-current="true"`. Our CSS uses that attribute to show the gold border. Other buttons lose the attribute.

This design keeps the summary outside the list. When the chosen song disappears during filtering, the summary remains and the list contains no current button. If the song returns, the new row receives its marker from the object in memory.

### Connect the handlers

Append the next block. It includes the initial call to `render`.

```js
field.addEventListener("input", render)
form.addEventListener("submit", event => {
  event.preventDefault()
  const first = list.querySelector("button")
  if (first) first.focus()
  else field.focus()
})

list.addEventListener("click", event => {
  const button = event.target.closest("button")
  if (!button) return
  chosen = visible.find(song => song.id === button.dataset.id)
  if (!chosen) return
  selected.textContent = label(chosen)
  markCurrent()
})

render()
```

Passing `render` to `addEventListener` supplies a function to call later. Writing `render()` there would run the function immediately and pass its return value instead. The explicit call at the bottom initializes the page once. On subsequent edits the browser dispatches an input event, including when text is pasted.

The submit handler prevents the navigation you saw in the original form. It then asks the list for its first button. If there is one, that button gets keyboard focus. Otherwise, the field gets it. Moving focus leaves the selected song alone.

The click handler is attached to the list. A click on a descendant button normally bubbles up to that list. The target tells us where the event started. The method `closest` checks the target and its ancestors for a button, so the code would also work if we put a text span inside each button. Clicking the gap between rows should do nothing. This pattern is called event delegation.

Once a button is found, `find` examines the visible objects until an ID matches. The callback returns a Boolean. The method returns the matching object. We write its label to the summary and update the current marker without replacing the buttons. This leaves the element that received the click available for subsequent keyboard input.

### Trace four transitions

Save, reload and inspect the resulting list. Keep the **Elements** panel open during these actions.

| Action | Visible IDs | Chosen ID |
| --- | --- | --- |
| Type brujula | s1, s4, s2 | None |
| Click the Vela Tres result | s1, s4, s2 | s4 |
| Replace text with luz | s1, s3 | s4 |
| Replace text with vela | s4 | s4 |

Open **Sources** or the browser's debugger and set a breakpoint on `visible = search(field.value)`. Now replace the query. Execution pauses **before** the assignment. The field holds new text and the array still holds the previous result. Step over once. The array changes, but the DOM still contains the old children. Resume and look at the rows. This one pause separates the incoming event, the state update and the DOM update.

**Exercise.** With any nonempty result on screen, run the following console statements one at a time.

```js
document.querySelector("#query").value = "xyz"
document.querySelector("#matches")
  .childElementCount
document.querySelector("#query")
  .dispatchEvent(new Event("input"))
document.querySelector("#matches")
  .childElementCount
```

**Answer.** Assigning the value from JavaScript leaves the old list in place because it does not automatically dispatch the input event. The explicit dispatch reaches our registered handler. The final count is zero. In Sonexo, the clear action updates the field and explicitly calls the search code. See [search.js L363–365](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/search.js#L363-L365).

### Compare two rendering strategies

For four records, recreating a handful of buttons is easy to reason about. Open [search.js L65–96](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/search.js#L65-L96). The application computes a page, turns it into markup and checks whether the previous markup can be reused. This can preserve already decoded cover images. Follow [search.js L111–120](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/search.js#L111-L120) to find the saved ID and the attempt to restore a highlighted row after a refresh.

Now inspect [search.js L338–353](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/search.js#L338-L353). The real delegated handler checks which control was activated before choosing a result. A heart button updates the orbit and returns. Our fixture has one action per row, so a single decision suffices. If you add a second button, distinguish those actions before looking up a song.

<!-- chapter W05 | browser | Build a browser interface -->

## Follow keyboard focus and diagnose a wrong selection

Search for `brujula` and press Enter once. The first result receives focus. Press Tab and the second result gets focus. **Selected song** should still say **None yet.** Press Enter again. Now the summary changes. This is the difference between examining a recording and committing a choice.

Native buttons already accept keyboard activation. We can give a frequent visitor a faster way to move up and down the results while preserving ordinary Tab navigation.

### Add arrow navigation and Escape

Insert the next block in `app.js` just before the final `render()` call. Leave that call in place.

```js
list.addEventListener("keydown", event => {
  if (event.isComposing) return
  if (event.key === "Escape") {
    field.focus()
    return
  }
  if (!["ArrowUp", "ArrowDown"].includes(event.key)) return
  const buttons = Array.from(
    list.querySelectorAll("button")
  )
  const index = buttons.indexOf(event.target)
  if (index < 0) return
  event.preventDefault()
  const step = event.key === "ArrowDown" ? 1 : -1
  const next = (index + step + buttons.length) % buttons.length
  buttons[next].focus()
})
```

The list receives key events from its focused descendants. A few early returns keep the handler small. The first leaves text composition alone. The second handles Escape by returning focus to the input. The third ignores keys other than the two arrows. The form field is outside the list. Arrow keys used there can continue to edit text.

The method `querySelectorAll` returns a collection of matching DOM nodes. The call to `Array.from` turns the current collection into an array with methods such as `indexOf`. Finding the target in that array tells us its current position. The handler rebuilds this small array on each relevant keydown because every search can create different buttons. The index check also handles an empty list. Without a matching target, we leave before doing any arithmetic.

Only now do we cancel the arrow key's default action, which could scroll the page. We do not intercept Enter or Space. Those keys can activate a native button and reach the same click handler as a pointer. This saves us from maintaining two separate selection paths.

### Trace the arithmetic at the ends

The operator `%` computes the remainder. With three results, valid positions are 0, 1 and 2. Down adds 1 and Up subtracts 1. Adding the count before computing the remainder keeps this one-step move nonnegative. Run these expressions in the console.

```js
(2 + 1 + 3) % 3
(0 - 1 + 3) % 3
(0 - 1) % 3
```

The first result is 0, moving from the last row to the first. The second is 2, moving backward from the first row to the last. The third is −1, which would yield `undefined` when used as a normal position in our array. Calling `.focus()` on that value would fail. With a single button, either direction produces 0. With no buttons, the guard prevents a remainder by zero.

### Run a repeatable keyboard check

Reload to clear the in-memory choice. Use the following sequence without touching the pointer.

1. Tab into the field, type `brujula` and press Enter. The focused button is **Brújula · Luz Norte**, with ID `s1`.
2. Press Up. Focus wraps to **Brújula al sur · Isla Sur**, ID `s2`. The summary has not changed.
3. Press Down twice. Focus moves to `s1` and then `s4`. Press Space. The selected song is **Brújula · Vela Tres**.
4. Press Down again. The focus outline moves to `s2`. The selected marker remains on `s4`.
5. Press Escape. Replace the query with `xyz` and press Enter. The field keeps focus and the count is zero. The last choice remains visible below the list.
6. Replace the query with `vela`. The only result is the chosen recording. Check that the marker returned.

In developer tools, inspect the button's accessible name and current state. Repeat the exercise with the mouse and compare the summary. If you use a screen reader, listen for count and choice updates. Browser inspection can verify the attributes. Actual announcement timing depends on the device and assistive technology.

### Deliberately introduce a bug and repair it

In the click handler, temporarily replace the line starting with `chosen = visible.find` with the following assignment.

```js
chosen = visible[0]
```

Save, reload and search for `brujula`. Click the second result. Looking at the title alone, the choice seems correct. The artist reveals the failure. The summary says **Luz Norte** even though you selected **Vela Tres**.

Set a breakpoint on the modified line. Click the second result again and inspect these expressions while paused in the handler's scope.

```js
button.dataset.id
visible.map(song => song.id)
visible[0].artist
visible.find(song => song.id === button.dataset.id)
```

The observed ID is `s4`. The list is ordered `s1, s4, s2`. Its first artist is **Luz Norte**. The final expression returns the correct object. We now know the click reached the right control and the search returned the right order. The mistake occurred when converting a click into a choice.

**Repair.** Restore the ID lookup, reload and repeat the same failing action. Also test the first and last rows. A single successful click on the first row would have concealed the bug.

```js
chosen = visible.find(
  song => song.id === button.dataset.id
)
```

### Compare with Sonexo's keyboard model

In the production markup the query input is a combobox. Follow [search.js L121–133](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/search.js#L121-L133). Its `highlight` function updates the index, changes `aria-activedescendant` on the input and updates `aria-selected` on the options. It also scrolls the active option into view. The browser can keep typing focus on the input while the active option moves. Our list moves actual DOM focus from one button to another.

Read the Enter branch in [search.js L366–379](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/search.js#L366-L379). A highlighted option has a direct path to `choose`. Without a highlight, the product can defer a decision while provider results are pending. Follow [search.js L43–56](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/search.js#L43-L56) for the next stage. A selected track may update recent searches and orbit activity before navigation. A network result takes a separate branch.

**Exercise.** Explain why copying only the modulo expression into an input's keydown handler would leave a production combobox unfinished.

**Answer.** The arithmetic tells us which position comes next. We still need an existing option with that ID, a visible highlight, the previous highlight cleared, an updated accessibility relationship, appropriate scrolling and a rule for Enter. A refresh may reorder the options. The saved ID then matters again. Those are separate behaviors you can inspect one at a time as you read the production controller.

<!-- chapter W06 | http | Connect the browser to a server -->

## Serve a catalog from your own computer

Enter **Luz & Mar** in a search field. You expect two recordings by one artist. Send the text carelessly and the server sees two parameters. By the end of this lab you will be able to spot the difference in a browser, stop a late reply from changing the list and run a local test against Sonexo's own search handler.

The four chapters share a project in `examples/http`. It runs on Node.js 26 with no package installation. Its three songs are fictional. Every catalog reply comes from your computer, so you can repeat a failure without depending on a provider. Only the final integration test needs a copy of Sonexo.

### Separate the two programs

The browser creates the page and decides what to display. The server runs in another process and decides which data to return. A name declared with `const` in the server is invisible to the browser. We will use HTTP to cross this boundary.

If you have the completed examples, open a terminal at the root of the examples package and run the following commands.

```sh
cd examples/http
node --version
node server.mjs
```

If you are building from the book alone, use an empty directory. Create `handler.mjs` and `server.mjs` as shown below, then run the last two commands. Leave this terminal running. Open a second one for experiments. Stop the server with Control+C before restarting after an edit to the server code.

Open `http://127.0.0.1:8077/api/search?term=lago` in a browser. The address contains an HTTP scheme, the loopback address of this computer, a port, a path and a query. The server listens on port 8077. The path `/api/search` selects an operation. The query supplies one argument. A phone's loopback address points to the phone itself, so use the browser on the machine running Node.

The expected body contains a single row.

```json
{
  "results": [
    {
      "id": 1,
      "title": "Lago azul",
      "artist": "Luz & Mar"
    }
  ]
}
```

JSON represents that structure in text. Reading the body as JSON reconstructs values, including the number `1` and the array surrounding the row. The array matters even when it holds just one song. Callers can use the same loop for zero, one or many results.

### Parse one argument

Build `handler.mjs` by joining the next four code blocks in order. In the first, two named imports come from Node itself. The `as wait` clause gives the promise-based timer a shorter name. The three rows are our fixture, a small dataset with known answers.

```js
import { readFile } from 'node:fs/promises'
import { setTimeout as wait } from 'node:timers/promises'

const rows = [
  { id: 1, title: 'Lago azul', artist: 'Luz & Mar' },
  { id: 2, title: 'Lado B', artist: 'Nina' },
  { id: 3, title: 'Río verde', artist: 'Luz & Mar' }
]

function parseTerm(params) {
  if (params.size !== 1) return null
  const raw = params.get('term')
  if (!raw) return null
  const text = raw.normalize('NFC')
    .trim().replace(/\s+/g, ' ')
  if (text.length < 2 || text.length > 140)
    return null
  return text.toLowerCase()
}
```

Trace `?term=++Luz+++%26+Mar++` on paper. The URL parser converts plus signs to spaces and `%26` to a literal ampersand. The parameter count is one. `get` returns a string containing outer spaces. Unicode normalization gives equivalent spellings of accented text a consistent representation. `trim` removes the outer spaces, then `/\s+/g` finds each run of whitespace and replaces it with a single space. Only after checking length do we return `luz & mar`.

A missing key yields `null`. An empty value yields an empty string. Both take the early return after `get`. Whitespace alone gets past that check but fails after trimming. A repeated key such as `?term=la&term=lo` fails at `params.size`. Using only `get` would silently select the first value.

**Exercise.** Try `?term=Ri%CC%81o` and `?term=Rio`. The first includes a combining accent after the letter i. NFC composes the pair to match `Río verde`. The second loses the accent and returns an empty list. In Sonexo, compare the validation of the remote term in [search.js L7–21](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/api/search.js#L7-L21) with the accent removal in the local `clean` function at [catalog.js L1–8](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/catalog.js#L1-L8). Which operation changes what the user can find?

### Give the server predictable behavior

Append the search and file table.

```js
async function search(term) {
  await wait(term === 'la' ? 800 : 30)
  if (term === 'error') throw Error('offline')
  const results = rows.filter(row => {
    const text = row.title + ' ' + row.artist
    return text.toLowerCase().includes(term)
  })
  if (term === 'luz') {
    return { results: results.slice(0, 1), partial: true }
  }
  return { results }
}

const pages = new Map([
  ['/', ['index.html', 'text/html']],
  ['/app.mjs', ['app.mjs', 'text/javascript']],
  ['/client.mjs', ['client.mjs', 'text/javascript']]
])
```

`filter` calls the function once per row. A true result keeps that row. The method returns a new array without removing entries from the original. `{ results }` is shorthand for `{ results: results }`. The key becomes part of our contract with the browser. `slice(0, 1)` selects a single row from the two that match `luz` so we can practice a partial response.

The timer introduces an intentional delay. A search for `la` waits about 800 ms. Other terms wait about 30 ms. Work on the system can make either delay longer. While `await` suspends this invocation, Node can accept another request. We will exploit that difference to reproduce a bug.

`pages` associates each allowed path with a file and a media type. Paths outside this list cannot select arbitrary files. You will create the three page files in the next chapter. For now only the API needs to work.

### Finish each request once

Append the beginning of the request handler. Keep the function open until the next block.

```js
export async function handler(req, res) {
  const send = (status, value) => {
    res.writeHead(status, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    })
    res.end(JSON.stringify(value))
  }
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return send(405, { error: 'method_not_allowed' })
  }
  let url
  try {
    url = new URL(req.url, 'http://127.0.0.1')
  } catch {
    return send(400, { error: 'invalid_request' })
  }
  if (url.pathname === '/api/search') {
    const term = parseTerm(url.searchParams)
    if (!term) return send(400, { error: 'invalid_request' })
    try {
      const data = await search(term)
      return send(200, data)
    } catch {
      return send(502, { error: 'upstream_error' })
    }
  }
```

Read `req` as input and `res` as the place to write the reply. Node supplies both objects on every request. The nested `send` function uses this particular `res`. It writes the status and headers, turns a value into JSON and ends the response. `return send(...)` also leaves the enclosing handler. Calling `send` without returning here could let the file-serving branch try to answer the same request again.

A browser normally sends a path and query to the server. `new URL` needs a base to parse that relative address. Constructing the object does no network I/O. Its `pathname` and `searchParams` separate routing from validation. If `search` rejects its promise, the `await` inside `try` sends control to `catch`. The lab reserves `error` as a deliberate provider failure and maps it to HTTP 502.

Finish the handler with the page branch.

```js
  const page = pages.get(url.pathname)
  if (!page) return send(404, { error: 'not_found' })
  const [name, type] = page
  try {
    const bytes = await readFile(new URL(name, import.meta.url))
    res.writeHead(200, {
      'Content-Type': type + '; charset=utf-8',
      'Cache-Control': 'no-store'
    })
    res.end(bytes)
  } catch {
    send(500, { error: 'missing_lab_file' })
  }
}
```

The pair on the right becomes two variables through array destructuring. `import.meta.url` identifies this module. Resolving the file relative to that URL lets the server locate it even when started from another directory. The file response sends bytes directly. Converting the HTML to a JSON string here would expose quotes and escape sequences to the browser.

Create `server.mjs` beside the handler.

```js
import { createServer } from 'node:http'
import { handler } from './handler.mjs'

createServer(handler).listen(8077, '127.0.0.1', () => {
  console.log('Open http://127.0.0.1:8077/')
})
```

Passing `handler` hands Node a function to invoke later. Writing `handler()` instead would invoke it immediately without a request. The callback passed to `listen` runs once the port is available. Keeping the listener separate lets tests import the handler without claiming port 8077.

In the actual app, follow the import at [server.mjs L2–10](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/server.mjs#L2-L10), the route at [server.mjs L61–78](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/server.mjs#L61-L78) and the response at [search.js L92–109](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/api/search.js#L92-L109). Sonexo also accepts HEAD and responds to OPTIONS. The lab deliberately supports GET alone.

### Read a reply without the interface

In the second terminal, ask for headers and body together. The quotes keep the shell from treating an ampersand as a command separator.

```sh
curl -i 'http://127.0.0.1:8077/api/search?term=Luz+%26+Mar'
```

Find HTTP 200, a JSON content type and rows 1 and 3. Replace the path and query to test the following outcomes. Use `curl -i -X POST` for the last row.

| Request | Status | Interpretation |
| --- | --- | --- |
| `/api/search?term=zz` | 200 | Complete, zero matches |
| `/api/search?term=luz` | 200 | One usable row, partial |
| `/api/search?term=x` | 400 | Too short |
| `/api/search?term=error` | 502 | Simulated provider failure |
| `/missing` | 404 | Unknown route |
| POST to `/api/search` | 405 | Method unavailable |

**Diagnostic.** Stop Node and repeat the first request. A connection failure has no HTTP status because no server answered. Restart Node before continuing. A working server that returns 502 and an unreachable server need different investigations.

<!-- chapter W07 | http | Connect the browser to a server -->

## Connect a search form to the API

The request in the address bar exposed the raw data. We now want two list items and a message explaining how complete they are. Start with a deliberately simple client. Its first version has a timing bug that will be much easier to understand once you have seen it.

### Load a page and its modules

Create `index.html` next to `server.mjs`. The completed package already has this page. If you are working from that package, leave its final files intact and use a separate copy for experiments.

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Sonexo · Local catalog</title>
  <link rel="icon" href="data:,">
  <style>
    body { font: 1.1rem/1.6 system-ui; max-width: 34rem;
           margin: 8vh auto; padding: 1rem; color: #14273c }
    form { display: flex; gap: .5rem; flex-wrap: wrap }
    input, button { font: inherit; padding: .5rem; min-width: 0 }
    input { flex: 1 1 12rem }
    button { background: #162b43; color: white; border: 0 }
    li { padding: .35rem; border-bottom: 1px solid #a5b0bb }
  </style>
  <script type="module" src="/app.mjs"></script>
</head>
<body>
  <h1>Local catalog</h1>
  <label for="term">Song or artist</label>
  <form>
    <input id="term" name="term" value="Luz &amp; Mar">
    <button>Search</button>
  </form>
  <p role="status">Try la, lago, luz, zz or error.</p>
  <ul></ul>
</body>
</html>
```

The page requests a module named `app.mjs`. The browser parses the document before running this module, so its code can find the input. The input belongs to a form, allowing both a button click and Enter to trigger the same submit event. The default button type inside this form is submit. The paragraph with `role="status"` gives assistive technology a place to observe changes.

Notice the ampersand in the HTML source. The parser turns `&amp;` into the single character `&` inside the field. Later the URL encoder will turn that character into `%26` for transport. Each representation belongs to one context. Inspect `document.querySelector('#term').value` in the browser console once the page loads to see what JavaScript receives.

### Make the browser ask for data

Create `client.mjs` with this function. It has no dependency on HTML elements. The same code can therefore run inside a test.

```js
export async function lookup(term, signal) {
  const query = new URLSearchParams({ term })
  const response = await fetch('/api/search?' + query, { signal })
  if (!response.ok) throw Error('HTTP ' + response.status)
  const data = await response.json()
  if (!Array.isArray(data?.results) ||
      !data.results.every(row =>
        typeof row?.title === 'string' &&
        typeof row?.artist === 'string')) {
    throw Error('Unexpected catalog format')
  }
  return data
}
```

Read through one call with the input `Luz & Mar`.

1. `{ term }` constructs an object with one property. `URLSearchParams` turns that object into query data. Adding the query to a string asks for its text representation, `term=Luz+%26+Mar`.
2. A leading slash in `/api/search` keeps the request on the page's origin. Opening the page directly from a file would lose the HTTP origin that resolves this path. Use `http://127.0.0.1:8077/`.
3. `fetch` returns a promise. The first `await` resumes with a response after the status and headers are available. A 400 or 502 still supplies a response. The explicit `ok` check turns such a status into an exception before the code tries to read a list.
4. The second `await` waits for the body and the JSON conversion. An incomplete JSON document can fail here even after a 200. The browser consumes the response body, so calling `response.json()` again on the same response will fail.
5. Optional chaining in `data?.results` handles a null document. The logical OR stops evaluating as soon as the first condition is true, so an invalid array cannot reach `every`. For an array, every row must have string title and artist fields. An empty array passes because it has no invalid element.

`signal` is optional at this stage. We will supply one in the next chapter. Compare the two waits and the checks with [catalog.js L9–12](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/services/catalog.js#L9-L12) and [catalog.js L20–32](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/services/catalog.js#L20-L32). Sonexo adds a timeout and can share a pending request among several callers. Its API returns provider metadata, which the app converts to its own items at [catalog.js L106–128](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/services/catalog.js#L106-L128). Our fixture already contains display labels.

### Write the first, flawed controller

For the learning exercise, append this temporary implementation to `client.mjs`. If you opened the completed package, **replace** its existing `makeSearch` in the practice copy. A module may only declare the exported name once.

```js
export function makeSearch(load, show) {
  return async function run(term) {
    show('Looking for ' + term)
    try {
      const data = await load(term)
      const label = data.partial ? 'Partial' : 'Complete'
      show(label + ' · ' + data.results.length, data.results)
    } catch (error) {
      show('Search failed · ' + error.message)
    }
  }
}
```

`makeSearch` receives two functions as ordinary values. It returns a third function, `run`, which remembers both. We can give it a real loader and renderer in the application or a simulated loader and a recorder in a test. This way the test can control when the answers arrive without changing the production function.

Create `app.mjs` to connect all three pieces.

```js
import { lookup, makeSearch } from './client.mjs'

const form = document.querySelector('form')
const field = document.querySelector('#term')
const message = document.querySelector('[role=status]')
const list = document.querySelector('ul')

function render(text, rows = []) {
  message.textContent = text
  const items = rows.map(row => {
    const li = document.createElement('li')
    li.textContent = row.title + ' — ' + row.artist
    return li
  })
  list.replaceChildren(...items)
}

const run = makeSearch(lookup, render)
form.addEventListener('submit', event => {
  event.preventDefault()
  run(field.value.trim())
})
```

When the browser submits the form, `preventDefault` keeps the existing document on screen. Calling `run` immediately triggers the first `show`. Here `show` points to `render`. Because this call has no second argument, the default parameter gives `rows` an empty array and the old list disappears. Once the data arrives, the next call provides the rows.

Each array entry produces an actual list element. `textContent` treats the title as text even if a title contains angle brackets. The three dots in `replaceChildren(...items)` pass the nodes as separate arguments. An empty array produces a call with zero arguments, clearing the previous children.

### Inspect the full exchange

1. Open the lab's root URL. In browser developer tools select **Network**, then reload. Look for the document and two modules. A 500 with `missing_lab_file` in this example points to a file missing from the directory. A script blocked for its media type suggests a wrong entry in `pages`.
2. Filter the requests by `api/search`. Submit the default field. The list should display **Lago azul** and **Río verde** with a message of **Complete · 2**.
3. Select the request. In **Headers** inspect the encoded URL. Look for one decoded `term` in the query parameters. In **Response** find the two IDs. In **Elements** count the list items.
4. Submit `zz`, then `error`. Both leave the list empty. The first means the catalog has no match. The second means the lookup failed. Check that the status paragraph preserves the difference.

**Break it deliberately.** Replace the `fetch` line with the following expression, save the module and reload.

```js
const response = await fetch('/api/search?term=' + term)
```

Submit `Luz & Mar`. The raw ampersand starts a second parameter, causing HTTP 400. The Network panel should now show the extra key. Restore the `URLSearchParams` version, reload and repeat. Sending a plain word such as `lago` would have missed the defect. Keep the artist with an ampersand in your future tests.

<!-- chapter W08 | http | Connect the browser to a server -->

## Reproduce a race and protect the latest search

The list is correct when you submit one search at a time. What happens if the listener asks for `la`, notices the term is too broad and immediately submits `lago`? The first request can complete last. When two valid operations can produce a wrong result because of their order, you have found a race condition.

### Predict the scheduling order

Run this in the console of the local lab page as a single block.

```js
{
  console.log('A')
  setTimeout(() => console.log('B'), 0)
  Promise.resolve().then(() => console.log('C'))
  console.log('D')
}
```

The output is A, D, C, B. First the current JavaScript runs to completion. Calling `setTimeout` arranges a future task and returns immediately. The already fulfilled promise schedules its continuation as a microtask. The browser drains pending microtasks before taking the next task, where the timer can finally log B. A delay of zero does not interrupt the current function.

An `await` also resumes through a promise continuation. Even if a promise is already fulfilled, the code following `await` waits until the current synchronous work finishes. A network request adds another uncertainty. Its promise might stay pending while other events run and more requests start. The order in which you called `fetch` cannot tell you which continuation runs first.

### Turn the bug into a repeatable experiment

Use the temporary controller from the previous chapter. Open Network, clear old entries and run this block in the page console. The braces keep the two variables local so the experiment is easy to repeat.

```js
{
  const input = document.querySelector('#term')
  const submit = value => {
    input.value = value
    input.form.requestSubmit()
  }
  submit('la')
  setTimeout(() => submit('lago'), 100)
}
```

`requestSubmit` asks the browser to follow the normal submission path. A direct call to the form's `submit()` method would bypass the listener we need. Leave network throttling turned off. The following is an illustrative schedule, with transport overhead omitted.

| Approximate time | Completion or event | Visible state |
| --- | --- | --- |
| 0 ms | Submit `la` | Looking for la |
| 100 ms | Submit `lago` | Looking for lago |
| 130 ms | `lago` completes | Complete · 1 |
| 800 ms | `la` completes | Complete · 2 |

The field now reads `lago` while the list includes **Lado B**. Inspect both response bodies. Each one is correct for its own URL. The error happened when the first invocation of `run` resumed and displayed a result that belonged to an earlier submission.

Put a breakpoint on the line that computes `label`. When execution pauses, compare the local `term` with `document.querySelector('#term').value`. Resume twice. Breakpoints can change timing, so first observe a normal run without pausing. The next chapter removes wall-clock timing from the test entirely.

### Cancel work and check who owns the page

Replace the entire temporary `makeSearch` function in `client.mjs`. Keep `lookup` unchanged. The completed project contains this repaired version.

```js
export function makeSearch(load, show) {
  let job = 0
  let active
  return async function run(term) {
    const ticket = ++job
    active?.abort()
    const controller = new AbortController()
    active = controller
    show('Looking for ' + term)
    let data
    try {
      data = await load(term, controller.signal)
    } catch (error) {
      if (ticket !== job) return
      show('Search failed · ' + error.message)
      return
    }
    if (ticket !== job) return
    const label = data.partial ? 'Partial' : 'Complete'
    show(label + ' · ' + data.results.length, data.results)
  }
}
```

Follow the lifetime of each variable.

1. `makeSearch` runs once in `app.mjs`. Its returned function keeps access to `job` and `active` after the outer function returns. This retained access is a closure. Every submission made through that function shares the same counter.
2. Each invocation creates a fresh local `ticket`. Prefix increment adds one before storing the value, so the two calls capture 1 and 2. Moving `let job = 0` inside `run` would give both calls ticket 1.
3. On the first submission, `active` is undefined. Optional chaining skips the abort. The second submission increments `job` before asking the previous controller to abort. An exception from the older fetch now belongs to an obsolete ticket.
4. Each request receives a fresh signal. An aborted signal stays aborted. Reusing it would immediately cancel the next request. A signal can stop a waiting fetch in the browser, but the server may already have begun its work.
5. An earlier failure takes the first ticket check. An earlier success takes the second. Both return before writing the page. This protects the list even if a different loader ignores cancellation.
6. The final `show` sits outside the network error handler. If the renderer itself throws, you can see a rendering error in the console. Labeling it a catalog failure would send the investigation to the wrong place.

Save, reload and repeat the experiment. After both delays, only **Lago azul** should remain. The first request may appear as canceled. To isolate the effect of the counter, temporarily comment out `active?.abort()`, reload and try again. Both requests can succeed, yet the final list should still have one item. Restore the line afterward.

### Find the equivalent decision in Sonexo

The lab updates the counter on submission. Sonexo calls `search` when the input changes at [search.js L363–365](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/search.js#L363-L365). It increments `job` and clears the scheduled timer at [search.js L271–273](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/search.js#L271-L273). Its ordinary remote lookup waits 420 ms at [search.js L332–333](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/search.js#L332-L333). Canceling that timer helps only while the callback is waiting to start.

Once a lookup is in progress, the closure `dead` compares `current` with `job` and checks whether the results panel is hidden. Search for each call to `dead()` around the asynchronous steps in [search.js L297–329](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/search.js#L297-L329). Now inspect the shared request map in [catalog.js L1–8](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/services/catalog.js#L1-L8). Stopping one panel from displaying data can leave the same request useful to another caller.

**Exercise.** The user submits `la`, then `lago`, then `la` again. Could comparing the returned text with the current field replace the ticket?

**Answer.** Both the first and third searches refer to `la`. Equality of the text cannot distinguish these attempts. Their tickets differ. Closing a panel is also an action that should invalidate old work even if the field never changes. See [search.js L38–42](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/search.js#L38-L42).

<!-- chapter W09 | http | Connect the browser to a server -->

## Test the lab and Sonexo's real search endpoint

A developer should be able to tell a future maintainer exactly what would break if a particular line disappeared. We will turn three observations into running tests. An empty search must differ from a failed one. An older reply must never replace the latest results. When Sonexo receives only part of the catalog, a retry can reuse the successful portion.

### Start a server for one test

Create `support.mjs` next to the lab files. All commands in this chapter run from the same `examples/http` directory. The interactive server can stay open.

```js
import { createServer } from 'node:http'
import { once } from 'node:events'

export async function start(t, handler) {
  const server = createServer(handler)
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => new Promise(resolve => server.close(resolve)))
  return 'http://127.0.0.1:' + server.address().port
}
```

Passing zero as the port lets the operating system choose an available port. The `listening` event confirms that the server has bound the socket. At that point `address().port` tells us where to send the request. `t.after` registers cleanup that runs even if a later assertion fails. Wrapping the close callback in a promise lets the runner wait for it. A test that never exits often has a listener still open.

Create `lab.test.mjs` with this first test. If you are using the completed package, find this block at the top of the supplied file.

```js
import test from 'node:test'
import assert from 'node:assert/strict'
import { start } from './support.mjs'
import { handler } from './handler.mjs'
import { lookup, makeSearch } from './client.mjs'

test('empty and failed searches differ', async t => {
  const origin = await start(t, handler)
  const path = origin + '/api/search?term='
  const empty = await fetch(path + 'zz')
  assert.equal(empty.status, 200)
  assert.deepEqual(await empty.json(), { results: [] })
  const failed = await fetch(path + 'error')
  assert.equal(failed.status, 502)
  assert.deepEqual(await failed.json(), { error: 'upstream_error' })
})
```

Run `node --test lab.test.mjs`. The single test should pass. The completed file runs seven tests. `equal` compares the number on the response with the expected status. `deepEqual` checks the structure of the parsed object, including its nested array. Two separately created empty arrays are different objects, so a direct comparison such as `[] === []` would fail even when both contain the desired data.

**Make a failure useful.** Temporarily change the expected 502 to 200. The runner should point to that assertion and show a difference between actual and expected status. Restore 502. If you had omitted the status assertion, a server could send the expected error object under the wrong HTTP status and still pass the body check.

### Decide when the promises complete

Append this test to the same file if you are building by hand.

```js
test('an older success cannot replace a newer result', async () => {
  const older = Promise.withResolvers()
  const newer = Promise.withResolvers()
  let firstSignal
  const seen = []
  function load(term, signal) {
    if (term === 'la') {
      firstSignal = signal
      return older.promise
    }
    return newer.promise
  }
  const run = makeSearch(load, (text, rows) => seen.push([text, rows]))
  const a = run('la')
  const b = run('lago')
  assert.equal(firstSignal.aborted, true)
  const winner = { results: [{ title: 'Lago azul', artist: 'Luz & Mar' }] }
  newer.resolve(winner)
  await b
  older.resolve({ results: [] })
  await a
  assert.equal(seen.length, 3)
  assert.deepEqual(seen.at(-1), ['Complete · 1', winner.results])
})
```

Each call to `Promise.withResolvers()` supplies a promise and the functions that settle it. The simulated loader records the first signal but deliberately ignores cancellation. Returning unresolved promises puts the test in charge of completion order. The recorder captures every call to `show`, including both loading messages.

Resolve the newer promise and wait for its handler. Then resolve the older promise. There must be exactly three calls to `show`. Removing the success check after the catch in `makeSearch` produces a fourth call and the assertion fails. Restore the guard. To test the error branch instead, replace `older.resolve({ results: [] })` with `older.reject(Error('late'))`. The final output must remain the newer result. The complete lab also tests that failure in a separate case.

### Run the real endpoint without a live provider

Use a trusted Sonexo checkout of the revision documented in this book. Create `sonexo.test.mjs` in the lab directory. Join the next two blocks. This time we import the application's actual default export from `api/search.js`. The lab's simplified search function takes no part.

```js
import test from 'node:test'
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { start } from './support.mjs'

const root = process.env.SONEXO_ROOT
test('Sonexo retries only the missing album', {
  skip: root ? false : 'Set SONEXO_ROOT to a Sonexo checkout'
}, async t => {
  const path = resolve(root, 'api/search.js')
  const { default: handler } = await import(pathToFileURL(path))
  const origin = await start(t, handler)
  const request = fetch
  const calls = []
  const album = {
    artistName: 'Luz & Mar',
    collectionId: 71,
    collectionName: 'Puerto'
  }
  const song = {
    ...album, kind: 'song', trackId: 90,
    trackName: 'Lago azul', extra: 'discard'
  }
  let failAlbum = true
  t.mock.method(globalThis, 'fetch', async url => {
    const params = new URL(url).searchParams
    const entity = params.get('entity')
    calls.push(entity)
    if (entity === 'album' && failAlbum) {
      failAlbum = false
      return new Response(null, { status: 503 })
    }
    const row = entity === 'song'
      ? song : { ...album, wrapperType: 'collection' }
    return Response.json({ results: [row] })
  })
```

Read the setup in order.

1. `SONEXO_ROOT` lets the test locate the checkout without assuming a particular directory layout. `resolve` constructs an absolute path. `pathToFileURL` handles spaces and other file URL characters. The dynamic import returns a module whose default export we rename `handler`.
2. The test starts a listener with that handler. It saves the original `fetch` function in `request` before replacing the global property. Calls through `request` still reach the local HTTP server. Calls to `fetch` inside the handler receive simulated provider responses.
3. The first album request receives HTTP 503. The song request always succeeds. We record the requested entity on every call. The extra field on the song tests the metadata selection logic at [search.js L24–45](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/api/search.js#L24-L45).
4. `t.mock.method` scopes the replacement to this test. Notice how the repository applies the same technique to its genre requests at [genre-catalog.test.mjs L16–36](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/tests/genre-catalog.test.mjs#L16-L36).

Append the assertions and close the test.

```js
  const api = origin + '/api/search?term='
  const invalid = await request(api + 'x')
  assert.equal(invalid.status, 400)
  assert.deepEqual(calls, [])

  const first = await request(api + 'lago')
  assert.equal(first.status, 200)
  assert.equal(first.headers.get('cache-control'), 'no-store')
  const partial = await first.json()
  assert.equal(partial.partial, true)
  assert.equal(partial.results.length, 1)
  assert.equal(
    partial.results[0].trackName, 'Lago azul'
  )
  assert.equal('extra' in partial.results[0], false)
  assert.deepEqual(calls, ['song', 'album'])

  const second = await request(api + 'lago')
  assert.equal(second.status, 200)
  assert.equal(second.headers.get('cache-control'), 'public, max-age=60')
  const full = await second.json()
  assert.equal(full.partial, undefined)
  assert.deepEqual(full.results.map(row => row.kind || row.wrapperType),
    ['song', 'collection'])
  assert.deepEqual(calls, ['song', 'album', 'album'])
})
```

On macOS or Linux, replace the quoted path with the absolute path to the folder containing Sonexo's `package.json`. The variable assignment applies only to the command on that line.

```sh
SONEXO_ROOT="/path/to/sonexo" node --test sonexo.test.mjs
```

Look for one pass and zero skips. A skip means that the environment variable is missing. A module resolution error usually means the supplied path points one directory above or below the project root. With the completed examples, you can run all eight tests together.

```sh
SONEXO_ROOT="/path/to/sonexo" node --test lab.test.mjs sonexo.test.mjs
```

### Explain three provider calls for two valid requests

The one-letter input returns 400 without touching either provider branch. For the first valid request, `entities.map` starts the song and album lookups. The simulated album response has status 503. The real `fetchRows` checks `ok` and throws at [search.js L48–53](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/api/search.js#L48-L53). `Promise.allSettled` waits for each promise and preserves an outcome for each one. The song is fulfilled and the album is rejected. The handler returns one song with `partial: true` and keeps the response's initial `no-store` directive. Trace [search.js L120–130](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/api/search.js#L120-L130).

Now inspect [search.js L73–89](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/api/search.js#L73-L89). Each provider URL has its own cache entry. The rejected album removes its entry. The successful song keeps its promise in memory. The next identical query therefore needs only the album. The accumulated call history becomes `song, album, album`. The second complete response allows 60 seconds of public caching. This is how a partial HTTP reply marked `no-store` can coexist with reuse of a successful component inside the server process.

**Exercise.** Add a third request for `lago` immediately before the final `})` in the test. Predict the call history first.

```js
  const third = await request(api + 'lago')
  assert.equal((await third.json()).results.length, 2)
  assert.deepEqual(calls, ['song', 'album', 'album'])
```

**Answer.** Both successful promises remain in the same process at this point, so the count stays at three. Restarting the test creates a new process and a fresh cache. The test establishes how this code handles known responses. It cannot predict whether a future deployment will route two real requests to the same process or whether a provider is currently reachable.

<!-- chapter 01 | start | Getting started -->

## Follow a song through Sonexo

Type **Obsesión de Aventura**. Sonexo can show a result before the network answers. Select it and the map may already display a star while other comparisons are running. Start playback, tap the heart, then move the camera. Each action changes a different piece of state. The easiest way to understand the application is to follow one recording across those boundaries.

The exercises follow the [source snapshot](https://github.com/sr3m/sonexo/tree/34b544fbee7715351776eaca4b1c2310545c5908) at `34b544f`. The package reports **1.2.0**. One subsequent change in the [changelog](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/CHANGELOG.md#L5-L9) keeps the initial match on screen while automatic comparisons finish. Two builds can therefore report 1.2.0 and behave differently. Use the commit to reproduce the examples.

### Choose a route

**For a tour of the running application**, follow chapters 01 through 25. The first experiments run on a local checkout with no account. Later chapters walk through rendering, media events and persistent state. The field reference that follows preserves the product guide, platform instructions, evaluation results and release procedures. The index links into the code.

**When debugging**, jump to the earliest state where the result differs from your expectation. The three questions below often save a long search.

1. **Did the right item enter the function?** Inspect the exact edition, the normalized artist and the track title. The same display label can identify several objects.
2. **Was the result eligible?** A good score may be filtered before display or before playback. Follow the candidate through the filter that owns the decision.
3. **Does the response still belong to this view?** Compare the request's captured value with the current value before the next assignment. An old request can return perfectly good data after a user has moved on.

### Keep a small watch list

- `job` identifies a search. Changing the query or closing its results invalidates earlier work.
- `cur` is the map center. `renderId` changes when navigation installs a new view. `active` contains the selected neighbors.
- `currentSample` identifies the player item. `sampleRequest` helps distinguish successive attempts. A listener can inspect another song while the first keeps playing.
- `profileSession.orbit` holds activity and likes. The map can rank these together with bookmarks from `saved`. A bookmark and a heart have distinct storage paths.

To see the distinction in a running tab, set a breakpoint in `go` and another in `myOrbit.toggle`. Inspect these variables in the **Scope** pane while execution is paused. The browser bundle encloses them in a function, so typing `cur` in the top-level console can raise a reference error even when the map is healthy.

### Reading the examples

Source links open the exact revision on GitHub. You can read explanations and examples offline. To run a block that reads source files, use your own checkout of that revision. Several examples isolate functions from the UI and intentionally omit live provider data. A controlled result such as 555.1 is a check on one path through the code. A live account can supply more information.

Unless marked as an excerpt, small code blocks are experiments or simplified reconstructions. They show inputs and decisions. Keep your original files intact when running them. The verification notes near the end distinguish executed examples, automated checks and device procedures.

<!-- chapter 02 | start | Getting started -->

## Build the application and find a breakpoint

A useful first change is to pause Sonexo precisely when it turns a selected song into a map. To do that, first find out how a file such as `navigation.js` reaches the browser.

### 1. Open a reproducible checkout

The project declares Node.js 26.x. With Git, that Node version and npm available, create a separate working directory. These commands leave any existing checkout alone.

```sh
git clone https://github.com/sr3m/sonexo.git sonexo-lab
cd sonexo-lab
git switch --detach 34b544fbee7715351776eaca4b1c2310545c5908
npm ci
npm run cambio
npm run dev
```

At this revision the version command reports one minor change out of ten and zero pending important changes. Running it without an argument reads the version state. The development server normally starts at [127.0.0.1:3000](http://127.0.0.1:3000/). Use the port printed by the process. If the default port is occupied, the ordinary development mode can try ten additional ports. The identity preview has its own fixed port and a different account path.

See [package.json L5–17](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/package.json#L5-L17), [server.mjs L18–25](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/server.mjs#L18-L25) and [server.mjs L98–124](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/server.mjs#L98-L124).

### 2. Read the build as an ordered program

Start at [build.mjs L13–32](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/build.mjs#L13-L32). The first array, `engineFiles`, gives an order for evaluating the core. For example, the catalog defines `clean` and `item` before later code can use them. The longer `scripts` array begins with those same files and adds shared UI code, provider clients, map logic and the rest of the application.

A source file under `src/` can use a name from another file without importing it. The build joins many files into a single function scope. To investigate an apparently missing import, find the declaration and check the assembly order first. A function can refer to a later declaration if the function runs after initialization. A top-level expression that reads an uninitialized `const` fails immediately.

Follow `compile` through four operations.

1. Read `package.json` and the pending changes. Select the transform only for a minified build. Validate that every seed album has a title, artist, tracks and tags. When tempos exist, their array length must match the number of tracks. A malformed entry can stop compilation before any HTML reaches the browser. See [build.mjs L191–204](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/build.mjs#L191-L204).
2. Read each file as text. The bundler prepends its relative path in a comment and strips the export list from a small set of dual-use files. This lets the Node tests import a module while the web build uses the same implementation inside the combined script. See [build.mjs L205–210](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/build.mjs#L205-L210).
3. Assemble the specialized pieces. The solar worker draws transferable textures. The loudness processor runs separately. The orbit flight, story editor and Compare panel have their own entry points. Each deferred import includes a fingerprint, so inspecting only the initial script misses the code that executes on demand. See [build.mjs L211–260](https://github.com/sr3m/sonexo/blob/2e2045ba82768ee5de987fd95483ac7095143049/build.mjs#L211-L260).
4. Create an async function containing the orbit helpers, the session implementation, embedded data and the ordered scripts. The build checks the resulting JavaScript with `new Script`. Parsing can catch a syntax error. A missing element or an exception after a successful fetch still needs a runtime test. See [build.mjs L261–289](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/build.mjs#L261-L289).

**A common trap.** Running one UI file directly with Node skips the injected environment. If a test fails on `tr`, `SEED` or `matchMedia`, inspect the fixture before changing application code. [localized-module.mjs L5–10](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/tests/localized-module.mjs#L5-L10) supplies the translation function and music terms. [music.test.mjs L7–21](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/tests/music.test.mjs#L7-L21) shows how the tests add catalog data, storage and browser substitutes.

### 3. Locate the browser copy

Open the browser's JavaScript debugger on the local page. In Sources, open `assets/sonexo.js`. Search for `function go(` or the file marker `features/map/navigation.js`. Place a breakpoint on the line that assigns `cur=v` and increments `renderId`. On the next search selection, inspect `v.id`, `cur.id`, `push`, `resetZoom` and `at`. Step once. The selected item is now the center and the render generation has advanced.

The first pause may come from the home screen. A useful conditional breakpoint for the next experiment is

```js
v?.id === '211280098:obsesion'
```

A condition based on the exact ID catches the bundled edition only. To include other editions, compare the normalized title and artist instead. At [navigation.js L10–31](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/navigation.js#L10-L31) you can see the branch that restores an existing graph and the branch that computes fresh matches.

### 4. Check which bytes changed

The ordinary local server keeps a table of compiled files in memory. In development, fetching HTML or `version.json` triggers a fresh build. Requesting just the JavaScript URL can still return the previous table entry. After editing a source file, reload the page and reopen the script in the debugger. See [server.mjs L78–96](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/server.mjs#L78-L96).

Production assembly computes the JavaScript and stylesheet fingerprints separately. The build also hashes the assembled HTML before inserting the resulting page revision into its own meta tag. This ordering avoids a circular calculation. `version.json` holds the package number, an optional full commit, pending counts and asset fingerprints. `version.txt` contains the page revision. See [build.mjs L346–366](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/build.mjs#L346-L366).

**Try it.** In a complete local checkout, run `npm run build`, then inspect the manifest from the repository root.

```sh
node -p "require('./dist/version.json').assets"
```

Expect two short strings named `js` and `css`. A null commit in a local build can mean that no full deployment commit was supplied. If changing a comment leaves the production fingerprint unchanged, compare the transformed output. Minification can remove the difference.

<!-- chapter 03 | start | Getting started -->

## Decide what the first screen should show

Two users can open the same homepage and see different songs. A third can open a guide and always see the same edition. The difference arises before the first chart request finishes.

### 1. Inspect the head of the page

The template places `profileStart` before the main deferred script. See [index.html L14–16](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/index.html#L14-L16). The build injects a small early program into that element. Its DOM node is also a convenient place to leave a pending promise or a chart index for the main program.

Follow [profile-start.js L3–29](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/account/profile-start.js#L3-L29) on two visits.

- **New guest.** With no session marker, an ordinary navigation to the root and no saved chart, Sonexo can pick a random cover to preload. It skips this work when offline, using data saver, reloading, viewing a link or returning to a stored rotation. It stores the selected index on the script element.
- **Returning listener.** A marker or a successful sign-in return can start a profile read. The early script stores the promise on the element. A failure travels to the later consumer as an error value.

In [session.js L63–76](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/account/session.js#L63-L76), `init` takes that promise, marks the element as claimed and removes the temporary property. The request helper can use the earlier response. The marker only signals that a read is worth trying. The server still checks the session. A 401 clears the marker, while a network issue is recorded for the UI.

The main bundle awaits profile initialization except on the TV route. This is why a slow account read can delay handler installation even after the browser has parsed the page. See [session.js L235–238](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/account/session.js#L235-L238) and [main.js L1–6](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/main.js#L1-L6).

### 2. Trace a deterministic first load

Open [the bundled Aventura example](https://www.sonexo.app/#ejemplo=obsesion) in a clean tab or append `/#ejemplo=obsesion` to your local origin. Use a fresh tab without a pending playback restoration.

1. `startChart` registers the seasonal metadata and inspects the saved chart before calling the restoration callback. See [global.js L153–186](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/charts/global.js#L153-L186).
2. The callback first tries playback restoration, then checks for a saved orbit view. If neither takes precedence and the path is not a short galaxy link, it can call `openGuideExample`. See [main.js L46–66](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/main.js#L46-L66).
3. `openGuideExample` checks for a hash and rejects a nonempty query string. Its fixed lookup returns the album ID `211280098` and the title `Obsesión`. The function verifies that the album contains that exact track before calling `go`. See [main.js L82–102](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/main.js#L82-L102).
4. The callback reports success. The short-circuit at `!restored && showHomeSong()` skips the random home choice. A background chart fetch may still run.

**Why a breakpoint can miss.** If the URL contains both a query string and the guide hash, the early return in `openGuideExample` wins. Check `location.search` before debugging the catalog. If you selected a different issue of the same track in search, its edition ID may differ too.

### 3. Reproduce the personal home choice

For a signed-in listener, the candidate library starts with likes and saved tracks. The function picks a seed uniformly from that library. It reads a tab-local flag called `homeNext`. When there is no boolean waiting, a coin flip chooses discovery or a saved seed and the opposite choice is stored. The next call consumes the stored choice and clears it. See [global.js L107–130](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/charts/global.js#L107-L130).

Assume the initial random decision is discovery. The flag becomes `false`. The algorithm excludes known keys, applies the different-artist condition if enabled, asks for up to twelve neighbors and keeps linked positive scores. When the first seed has no valid neighbor, it can try two other seeds. If all attempts fail, it returns the original seed. The following visit consumes `false` and also returns a saved seed.

This explains how a listener can see two saved songs in a row even when the decision alternated. To verify the branch, inspect `discover` and `matches.length` separately. Looking at the final song alone loses the distinction between a deliberate saved choice and a discovery fallback.

### 4. Let a late chart arrive

A guest without a personal selection can use a locally available chart entry. The code first tries the current chart and then the bundled snapshot. A matching preload index avoids throwing away the selected cover. If the rotation has exhausted its choices, it tries to avoid the immediately previous key. See [global.js L76–105](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/charts/global.js#L76-L105).

The fetch captures the render generation, the camera revision and the playback request. A newer chart can refresh a rank badge. If the track disappeared from the chart, the replacement branch checks those captured values again, along with the open panel, search, playback and camera state. A user who has already zoomed or started listening can keep the current view. See [global.js L185–219](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/charts/global.js#L185-L219).

**Debugging exercise.** Pause before the final replacement guard and compare `initial` with `renderId`. Continue after navigating to a second track during a delayed chart fetch. If the values differ, the completion must return before clearing history. The cached chart can still have a newer date because the metadata update occurs earlier.

<!-- chapter 04 | search | Catalog and search -->

## Give a recording the right identity

Consider two editions of a song. Search may need separate matches, the player needs the exact provider entry, and a recommendation list needs room for other titles. Sonexo uses different keys for those jobs. A duplicate that appears in one view and disappears in another is a useful clue about which key each view uses.

### 1. Turn an album into an item

At startup, the catalog assigns each seed album an index `i`, extracts the last segment of its URL as its ID and marks it complete. `addAlbum` returns an existing object if the ID already exists. When two IDs share a normalized album name and artist, the name index keeps the first album while the ID index can contain both. See [catalog.js L11–36](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/catalog.js#L11-L36) and [catalog.js L51–55](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/catalog.js#L51-L55).

There is a subtle indexing convention in the descriptor table. In a pair such as `9:2`, the album uses zero-based index 9 and the song uses one-based position 2. The loader reads `a.tracks[n-1]`. A contributor who reorders the seed array can silently move labels to a different recording. Inspect the resolved track before editing several descriptors.

When `item(a,t)` receives a seed album, it memoizes the result under the album index and track string. For an imported album without `i`, it calls `makeItem` on every request. An imported album can gain a credit or a tempo later. A new item can then reflect the enriched metadata. See [catalog.js L56–69](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/catalog.js#L56-L69).

Look at the fields on the returned object.

- `a` is the album object. `t` is the track title, or an empty string for an album item.
- `id` combines the edition ID and cleaned track title. `title` selects the track title when available.
- `artist` uses a per-track credit when present, then falls back to the album artist.
- `profile` contains editorial descriptors selected by ID. `bpm` uses the track position. For an album, four or more nonzero tempos are required before the median is reported.

### 2. Compare the keys

Use the same artist for a hypothetical studio recording called **Harbor** and an edition called **Harbor (Live)**.

**Edition ID.** An album ID of `101` gives `101:harbor` for the first track. An album ID of `202` gives `202:harbor live` for the second. Either can be opened independently.

**Search key.** With the artist **Mira**, the keys are `mira|harbor` and `mira|harbor live`. The search key uses the cleaned credit and title. It also adds a suffix on album results to distinguish an album from a song. See [local.js L38–40](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/local.js#L38-L40).

**Recording key.** Recognized edition modifiers are removed from the base title. Both examples can yield `mira|harbor`. The cleanup deliberately preserves unrecognized parenthetical subtitles. A title that begins with the word “Live” can remain meaningful. See [versions.js L20–37](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/versions.js#L20-L37) and [versions.js L52–80](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/versions.js#L52-L80).

**Affinity key.** The recommendation layer can reserve one place per base title, even when the performer changes. `affinityKey` can therefore return `harbor` while `recordingKey` still distinguishes two artists. The map's `keyOf` memoizes a recording key when possible and falls back to the item ID for a track without one. See [network.js L3–6](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/network.js#L3-L6).

**Check your understanding.** Would replacing all four keys with the normalized title solve duplicates? It would collapse two performers with the same title and erase information needed to open a particular edition. Decide first whether the feature needs an exact item, a search label, a recording family or a distinct title.

### 3. Run the catalog in isolation

Save this block as `trace.mjs` in the root of the checked-out project. Run `node trace.mjs`. It reads three checked-out Sonexo files into the same function scope. The exercise intentionally leaves out the stream reports, the global chart and provider positions. Use only trusted local source files in this loader.

```js
import {readFileSync} from 'node:fs'
const read = path => readFileSync('src/' + path, 'utf8')
const seed = JSON.parse(read('data/catalog.json'))
const code = [
  read('core/catalog.js'),
  read('core/versions.js'),
  read('features/search/local.js'),
  'return {byId, item, musicQuery, searchScore,',
  'searchKey, recordingKey, affinityKey}'
].join('\n')
const api = Function('SEED', code)(seed)
const album = api.byId.get('211280098')
const v = api.item(album, 'Obsesión')
const q = api.musicQuery('Obsesión de Aventura')
console.log(v.id, v.artist, v.bpm)
console.log(api.searchKey(v), api.recordingKey(v))
console.log(q)
console.log(api.searchScore(v, q))
```

The output identifies the edition, artist and tempo.

```text
211280098:obsesion Aventura 133
aventura|obsesion aventura|obsesion
```

Inspect the query object next. Its `q` is `obsesion de aventura`. Its `joined` is `obsesion aventura`, while `compact` is `obsesiondeaventura`. The arrays `tokens` and `words` preserve the two ways of reading the query. The final number is **555.1**.

### 4. Account for each point

Start at [local.js L3–7](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/local.js#L3-L7) and [local.js L62–90](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/local.js#L62-L90).

1. `clean` lowercases and decomposes the accented letter. The core title becomes `obsesion`. The first token is present, so the early rejection does not fire.
2. The literal title plus artist differs from `q` because `q` contains “de”. The title alone differs as well. The joined comparison succeeds and supplies **550** base points.
3. This is a track, worth **5** extra points. It belongs to the seed catalog, worth **0.1**. No popularity data or provider position is present in this fixture. The derivative penalty is zero.
4. The total is **550 + 5 + 0.1 = 555.1**. The search UI uses this value for ordering and an Enter-key decision. Musical affinity is computed later.

**Change one variable.** Replace the query with `Obsesión Aventura`. The exact pair now earns 650, so the total rises to **655.1**. Replace it with `Obsesión` and the title branch gives **605.1**. Supplying provider position zero to the original call adds 10 points when neither a play count nor a chart rank is available. The full application can take either higher-priority branch instead.

<!-- chapter 05 | search | Catalog and search -->

## Follow a keystroke across the network

A local row appears immediately. A second later the row moves, the cover stays in place or the system opens a song after you press Enter. Each outcome follows from a separate decision in the search controller.

### 1. Observe the first synchronous pass

The input handler cancels a pending click and calls `search()`. The function increments `job`, clears its old timer and resets the deferred Enter flag. Before treating the input as an ordinary title it checks for Sonexo links, Spotify tracks, YouTube playlists and an active network view. Inspect [search.js L271–300](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/search.js#L271-L300) and [search.js L358–379](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/search.js#L358-L379).

For plain music text, `localCandidates` walks the albums, checks the album itself and then the tracks. A weakly keyed cache holds the normalized track labels. When a credit changes, the cached row is replaced. The code sorts temporary rows by text score. Full item construction can wait until the row is needed. See [local.js L109–147](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/local.js#L109-L147).

The ordinary search page starts with 20 rows. A refresh can preserve the number already visible. The markup comparison lets identical results keep their decoded artwork. After a refresh, the controller tries to recover the highlighted item by ID so a changed position does not silently switch the target. See [search.js L65–120](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/search.js#L65-L120).

### 2. Predict a race before running it

Suppose the first search receives ticket 7 and the second receives ticket 8. The times below illustrate a possible execution. The 420 ms delay comes from the source.

1. At 0 ms, type `ob`. The panel opens with local candidates and schedules a callback.
2. At 420 ms, the callback begins the provider lookup for ticket 7.
3. At 510 ms, type `obs`. The new search displays its local list and schedules ticket 8. Clearing a timer at this point cannot retract the first provider request.
4. At 730 ms, the first request completes. Its `dead()` check sees that `current !== job`. The result no longer owns the panel.
5. At 930 ms, the callback for ticket 8 can start. Closing the panel also invalidates it by advancing `job` and hiding the results.

Follow [search.js L297–332](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/search.js#L297-L332) and [search.js L38–42](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/search.js#L38-L42). Put the breakpoint after the awaited call. A network log showing that the first request succeeded is compatible with the UI discarding its response.

### 3. Compare mobile and desktop requests

The mobile test includes touch-capable devices that identify as MacIntel. On the mobile path, `searchApple` calls `catalogRows({term})`. The browser sends a single request to the search API. On the desktop path, the function starts separate song and album requests, waits for both outcomes and can ask the proxy for help after a failure. Rows pass through `fromStore`, `item` and a deduplication pass. See [catalog.js L16–32](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/services/catalog.js#L16-L32) and [catalog.js L97–129](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/services/catalog.js#L97-L129).

On the server, trace a normal request such as `/api/search?term=Obsesion`.

1. `query` reads one search parameter. For a text search it normalizes whitespace and accepts a term of 2 to 140 characters. The client retains a local path for a single character. See [search.js L7–21](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/api/search.js#L7-L21).
2. `handler` requests both songs and albums. `catalog` constructs provider URLs, with limits of 40 songs and 20 albums for this search. A request for a specific album ID takes a different route and can return up to 200 tracks. See [search.js L73–89](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/api/search.js#L73-L89).
3. `fetchRows` applies a 4.5 second timeout, accumulates up to one MiB of response data and selects the metadata fields. An album lookup can carry the collection release date alongside a track release date. This distinction matters on compilations. See [search.js L48–71](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/api/search.js#L48-L71).
4. `Promise.allSettled` separates rejected requests from fulfilled ones. If both fail the endpoint returns 502. If only one succeeds it returns 200 with `partial: true`. Two successful empty arrays are a third outcome. See [search.js L120–130](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/api/search.js#L120-L130).

### 4. Explain why a repeat request may be fast

On the client, `requests` holds in-flight work and `memory` holds completed values. Two callers asking for the same URL while the first request is pending share the underlying work. The `finally` clause removes the in-flight entry. The mobile helper evicts partial and empty results, so a subsequent search can try again. See [catalog.js L1–12](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/services/catalog.js#L1-L12) and [catalog.js L20–31](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/services/catalog.js#L20-L31).

The API process also keeps its own map. An entry has a five-minute deadline and the code evicts an old key at a size of 64. If a previous promise fails after a newer entry has replaced it, `cache.get(url) === entry` protects the newer entry from deletion. That check compares object identity. It solves a different problem from the search ticket, which protects the user's current panel.

**A useful failure case.** Suppose the song request succeeds and the album request times out. The API can return usable songs, the mobile client can remove its partial result from memory, and the successful server-side song request can remain cached. A retry might therefore contact only the missing upstream resource on the same server instance.

### 5. Follow the Enter key to the map

An explicit keyboard selection wins immediately. Without one, a featured artist can win. For an ordinary first row, pressing Enter while the provider is pending and the score is below 550 sets `enterAfterSearch`. A row scoring 555.1 clears that threshold. A mere title prefix without other signals scores roughly 400 and normally waits. See [search.js L366–379](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/search.js#L366-L379).

When the asynchronous path completes, it merges the local and provider rows. If the best result still lacks a text match, it can consult MusicBrainz. The deferred Enter branch checks for a positive result and may prefer an artist match. It does not apply the original 550 threshold again. Inspect [search.js L304–330](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/search.js#L304-L330).

`choose` saves an explicitly searched track among recent searches, records the selection for My Orbit when applicable, closes the search and routes to a network or to `go(v)`. Closing the search advances its job counter. Opening the map advances a separate render counter. See [search.js L43–56](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/search.js#L43-L56).

**Exercise.** Select a visible row with the arrow keys before pressing Enter. The highlighted branch precedes the score check, so a low score can still open immediately. To test the waiting branch, repeat without moving the highlight. This small detail often explains why a manual reproduction differs from a recorded session.

<!-- chapter 06 | search | Catalog and search -->

## Turn a playlist link into a temporary galaxy

A playlist link takes a different path from a text search. A useful test input is a synthetic list containing two videos for one known song and a third video for an unknown artist. Follow the data at each conversion before looking at the map.

### 1. Extract the request

The parser accepts supported YouTube hosts, checks the URL fields and requires one list identifier. Mix links can also require a seed video. The ordinary list path returns an object containing `id`. A seeded Mix can return `id` and `seed`. See [search.js L145–161](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/search.js#L145-L161).

The dedicated form captures the current panel version. When the form submits, it prevents the browser's default navigation, checks the link, makes the input read-only and disables the button while the request runs. The search-box route instead captures the search ticket. Both pass a function called `active` to the importer. This is a compact way to reuse identical import logic across two interfaces. See [search.js L190–207](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/search.js#L190-L207) and [search.js L237–269](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/search.js#L237-L269).

### 2. Trace three metadata rows

Use a debugger at the start of `playlistTracks`. The following rows are synthetic and can be passed to that function while paused in its scope. They contain labels only.

```js
const demoRows = [
  {
    id: '00000000001',
    title: 'Aventura - Obsesión (Official Video)',
    channel: 'AventuraVEVO'
  },
  {
    id: '00000000002',
    title: 'Obsesión',
    channel: 'Aventura - Topic'
  },
  {
    id: '00000000003',
    title: 'Glass Path',
    channel: 'Example Atlas - Topic'
  }
]
playlistTracks(demoRows)
```

Use a disposable local session because the function registers provisional albums. At [search.js L162–189](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/search.js#L162-L189) the first two credits reduce to the same lookup key. The third yields `example atlas|glass path`. The function builds a set of wanted keys, then checks existing non-YouTube albums for those keys. The first matching edition for each lookup is retained.

The first two rows can therefore reuse the same known item. The final map of songs accepts the first entry for each musical key. With a fresh seed catalog, the result has two songs. The first keeps `playlistVideo` equal to `00000000001`. The third input becomes a provisional item with album ID `yt-00000000003`, an empty tag list and `complete: false`. Duplicate removal happens after the initial slice of up to 100 input videos, so a full response can still make a smaller galaxy.

### 3. Distinguish the three successful outcomes

For a normal list, the importer passes the deduplicated rows to `myOrbit.importPlaylist`. A seeded Mix without a substitution uses the source `youtubeMix`. For a public radio substitution it passes the source `publicRadio`. When only a seed is available, it can look up that track in the store, retain its video association, then add up to nineteen related rows and label the source `sonexo`. The listener may see only the starting song when the local evidence is thin. See [search.js L203–232](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/search.js#L203-L232).

**Recovery check.** Close the import panel while a delayed lookup runs. The caller's `active()` now returns false. The importer checks again after waiting for the optional catalog lookup. The late response should leave the new panel alone. For repeatable provider simulations, inspect the request double at [playlist-import.test.mjs L7–24](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/tests/playlist-import.test.mjs#L7-L24) and run the playlist tests.

```sh
node --test tests/playlist-import.test.mjs \
  tests/playlist-affinity.test.mjs
```

<!-- chapter 07 | engine | Affinity engine -->

## Why an 80% match can have stronger evidence than 100%

Take one song at 86 BPM. Compare it with two songs in the same genre. One candidate has no tempo data. The other has a tempo of 172 BPM. Sonexo can give the first candidate **100%** with an outlined star and the second **80%** with enough evidence for a filled star. To explain this to a listener, you need to know which measurements entered the average, which counted as matches and which recording won the ranking.

### Run the comparison in isolation

Save the following two blocks, in order, as `trace-affinity.mjs` in the root of a trusted checkout. Run `node trace-affinity.mjs` from that directory. The script uses the same source order as the application and the same module loader as its tests. It reads the bundled catalog, simulates an empty preference store and makes no network calls. The names and tempos are synthetic.

```js
import {readFileSync} from 'node:fs'
import {engineFiles} from './build.mjs'
import {spanishModule}
  from './tests/localized-module.mjs'

const read = f =>
  readFileSync('src/' + f, 'utf8')
const code = engineFiles.map(read).join('\n')
const load = spanishModule(
  'SEED', 'matchMedia', 'localStorage',
  code + '\nreturn {item, match, weights, ' +
    'prepareSong, songScore, descriptorModel}'
)
const api = load(
  JSON.parse(read('data/catalog.json')),
  () => ({matches: false}),
  {getItem: () => null}
)
```

The engine files share a scope. The final return statement exposes six bindings from that scope to the script. The test helper supplies the translation functions. The arguments then provide the catalog, a media query stub and local storage. This arrangement lets you inspect internal functions without exposing them to the deployed application. See [build.mjs L13–32](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/build.mjs#L13-L32) and [localized-module.mjs L1–10](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/tests/localized-module.mjs#L1-L10).

```js
function song(id, bpm, genre='Rock') {
  const album = {
    id, title: id, artist: id,
    tags: [], tracks: [id],
    profileGenres: [genre]
  }
  return {...api.item(album, id), bpm}
}
const seed = song('Beacon', 86)
for (const bpm of [0,96,172,178,179]) {
  const b = song('Cobalt', bpm)
  const m = api.match(seed, b, true)
  console.log(bpm, m.mass, m.percent,
    m.criteria, m.starEligible)
}
```

Each call creates an external album with a single title. `item` supplies the fields that a real caller would receive, including the recording ID, title, artist and an empty track profile. Spreading the item into a fresh object lets the probe inject a tempo. The two names differ so the same-title shortcut cannot discard the pair. Trace item creation at [catalog.js L56–69](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/catalog.js#L56-L69).

| BPM | Mass | Display | Eligible |
|---:|---:|---:|:---|
| 0 | 90 | 100% | No |
| 96 | 150 | 81% | Yes |
| 172 | 150 | 80% | Yes |
| 178 | 150 | 70% | Yes |
| 179 | 150 | 68% | No |

The last column describes each pair independently. The map still has to select a winner. A 100% candidate can outrank an eligible 80% candidate.

### Step through the 172 BPM row

1. **Request details.** The final `true` in `match(seed, b, true)` asks for an explanation. Step into `evaluateMatch`. Both items have a track title, so `songs` is true. The candidate's genre is explicit. The empty tag and instrument arrays give no style measurement. Neither track supplies a year, lyric theme or composition profile. See [affinity.js L305–350](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/affinity.js#L305-L350).
2. **Find supporting evidence.** The identical genre labels give `genreValue = 1`. The genre is an exact overlap, so `strongGenre` is true. This permits the engine to test a second interpretation of the pulse. Find `strong` at [affinity.js L359–377](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/affinity.js#L359-L377).
3. **Compare pulses.** The direct gap is 86. Its similarity is `exp(−86/15)`, about 0.003236. The alternative gap is `abs(172 − 2 × 86) = 0`. The alternative receives `0.5 − 0/24 = 0.5`. This wins, setting `doublePulse`. The gap is within six beats, so tempo counts as a match.
4. **Accumulate the score.** Only genre and tempo contribute. Their weights are 90 and 60. At the end of `weigh`, inspect `sum = 120`, `mass = 150` and `assessed = 2`. The internal score is `24 × 120 / 150 = 19.2`. The display converts that to 80%. Follow [affinity.js L383–401](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/affinity.js#L383-L401) and [affinity.js L103–107](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/affinity.js#L103-L107).
5. **Inspect the evidence.** Two musical criteria match. Genre supplies strong support, tempo supplies track evidence and the score clears 12. The result is linked and eligible. The detailed row exposes the individual values as well as the denominator. See [affinity.js L406–429](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/affinity.js#L406-L429) and [affinity.js L448–462](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/affinity.js#L448-L462).

The 0 BPM row has only one comparable criterion. Sonexo treats zero BPM as unknown at the input check, so the denominator falls to 90. A perfect match on one available field yields 100%. The detail panel can show coverage by comparing `assessed` with the number of enabled sliders. Read that count before interpreting a percentage as evidence of a close match. See [affinity.js L238–246](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/settings/affinity.js#L238-L246).

### Change one input at a time

At 178 BPM, the alternative gap is six and its value is 0.25. At 179 BPM, the gap is seven and the value is about 0.20833. Both enter the average. Only the first passes the tempo evidence test. This explains the sudden change in star eligibility despite a two-point change on screen.

Try a second experiment by appending the following block to the probe.

```js
const b = song('Cobalt', 86, 'Metal')
for (const g of [70, 69]) {
  api.weights.genre = g
  const m = api.match(seed, b, true)
  const fast = api.songScore(
    api.prepareSong(seed),
    api.prepareSong(b)
  )
  console.log(g, m.percent, m.linked, fast)
}
api.weights.genre = 90
```

Both rows display 73%. The genre tree gives Rock and Metal partial credit as parent and child. At weight 70, the genre compatibility rule separates their profiles. The detailed calculation can still describe the pair, but `linked` is false and the fast scorer returns 0. At 69, compatibility opens and the identical pulse supports a link. The fast score becomes approximately 17.5814. A one-point change to a slider can change the candidate pool even when the rounded pair score stays the same.

Set the breakpoint at [affinity.js L114–128](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/affinity.js#L114-L128), then compare [affinity.js L295–304](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/affinity.js#L295-L304) with [affinity.js L375–380](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/affinity.js#L375-L380). The fast path prepares both songs before scoring. Prepare them again after any weight change. A prepared record captures the genre rule and any available lyric vector at that instant.

<!-- chapter 08 | engine | Affinity engine -->

## How Sonexo builds a similarity value

The preceding probe used empty profiles to isolate two measurements. Real songs often share descriptive tags or broad categories. To see how much each contributes, work inward from `m.values.style` to the vectors used to produce it.

### Separate the sources before comparing them

The engine builds three models at initialization. It collects album tags once per seed album, available theme lists once per annotated track and recording descriptors from `trackTags`. Only the recording model enables descriptor expansion. Inspect the three inputs at [affinity.js L270–281](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/affinity.js#L270-L281).

1. Start with `traits(v)`. It looks up recording-specific genre data and builds a list of normalized genres. Editorial tags duplicating those genres would count the same fact twice, so the function removes them. For store-derived profiles, watch `inferred`. See [affinity.js L192–206](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/affinity.js#L192-L206).
2. Inspect `a.tags` and `v.profile` separately inside `evaluateMatch`. Here the local variable `a` is the prepared feature object. The album is still `v.a`. Confusing these two names makes an inferred tag look like an observation about the recording.
3. Check both literal overlap and model similarity. The function `dice` returns `null` when either list is empty. Two populated lists with no common entry give zero. This distinction controls whether the term enters the denominator. See [affinity.js L207–215](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/affinity.js#L207-L215).
4. Trace the merge. For two complete profiles the code blends one part literal overlap with two parts profile cosine. If album style is also comparable, the combined style gives 30% to album tags and 70% to that blended profile. The ordinary artist adjustment multiplies by 0.9 and adds 0.1 for the same artist. Partial, broad and inferred profiles have additional rules. See [affinity.js L314–333](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/affinity.js#L314-L333) and [affinity.js L346–358](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/affinity.js#L346-L358).

### Rebuild a six-document model by hand

Append this independent example to `trace-affinity.mjs`. Each inner array represents the descriptors of one recording. The letters are invented labels.

```js
const docs = [
  ['x','y'], ['x','y'], ['x'],
  ['z'], ['z'], ['z']
]
const sim = api.descriptorModel(docs, true)
console.log(sim(['x'], ['y']))
```

The result is approximately **0.680997**. The two query lists share no literal tag. The following calculations show where the overlap comes from.

**Count documents.** Three contain x, two contain y and two contain both. Independent occurrences would produce `3 × 2 / 6 = 1` joint occurrence on average. The observed count of two clears both checks in [affinity.js L218–234](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/affinity.js#L218-L234).

**Estimate directional support.** For x suggesting y the excess count is one and the denominator is `3 + 4`, so support is 1/7. In the reverse direction support is 1/6. The denominator depends on the starting descriptor. An explicitly observed label always retains support 1. Several indirect routes to the same label compete by maximum support.

**Weight the coordinates.** Let X and Y denote the inverse document frequency weights. The implementation uses natural logarithms. X is `1 + ln(7/4) ≈ 1.559616` and Y is `1 + ln(7/3) ≈ 1.847298`. The two vectors, in x then y order, are

- `u = [√X, √(Y/7)]` for the query containing x.
- `v = [√(X/6), √Y]` for the query containing y.

**Normalize.** The squared lengths are about 1.823515 and 2.107234. The dot product is `X/√6 + Y/√7 ≈ 1.334923`. Divide the dot product by the product of the lengths to obtain 0.680997. The directional estimates differ, yet swapping the query vectors preserves this final cosine. Check the cached `norm` field carefully. It holds the squared length. The square root is taken in the final division. See [affinity.js L235–267](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/affinity.js#L235-L267).

**Predict the next branch.** With a literal Dice value of zero, the intermediate profile value would be `2 × 0.680997 / 3 ≈ 0.453998`. If album tags were missing and the artists differed, ordinary style would be about 0.408598. This is a hypothetical substitution into the merge formula. The probe builds a separate model and leaves the application's catalog model intact.

Could that value alone make a strong link? No. The `styleMatch` test needs positive literal evidence from album style tags, recording descriptors or their permitted cross-check. A learned association can influence a weighted comparison without adding a shared tag to the explanation. The real-catalog regression is at [affinity-evidence.test.mjs L180–195](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/tests/affinity-evidence.test.mjs#L180-L195).

### Explain two shared categories and a 38% genre score

Consider a track labeled Salsa, Tropical and Latin, and another labeled Merengue, Tropical and Latin. The genre tree maps the aliases to canonical labels. Both recordings explicitly name their immediate family and region. The code gives the precise genre weight 1, the included parent 0.75 and the broader Latin label 0.25. See [musical-network.js L132–137](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/musical-network.js#L132-L137) and [affinity.js L166–191](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/affinity.js#L166-L191).

In the coordinate order Salsa, Merengue, Tropical, Latin, the vectors are `[1, 0, 0.75, 0.25]` and `[0, 1, 0.75, 0.25]`. Each has squared length 1.625. Their dot product is 0.625. Vector Dice gives `2 × 0.625 / 3.25 ≈ 0.384615`. This is the genre component alone. Its effect on the final percentage depends on the other comparable fields.

**Try removing both shared labels.** With just Salsa and Merengue, the genre component becomes zero. The tree does not insert missing ancestors into a recording. When the two lists have no literal overlap, a separate fallback checks direct family relationships under specific conditions. Siblings miss that check. Compare [affinity.js L151–165](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/affinity.js#L151-L165) and [affinity-evidence.test.mjs L197–208](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/tests/affinity-evidence.test.mjs#L197-L208).

### Trace measured text without logging it

When both sides have usable profiles, `compareLyricVectors` can replace the editorial theme score. The analyzer deduplicates lines for vocabulary and phrase counts while keeping repetition as a separate feature. It requires at least three vocabulary entries per usable profile. Inspect only the numeric sizes and similarities at [lyric-profile.js L95–128](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/lyric-profile.js#L95-L128) and [lyric-profile.js L179–205](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/lyric-profile.js#L179-L205).

Suppose two synthetic vectors have a vocabulary cosine of 0.6, at least two common terms, a phrase cosine of 0.2 and a line-length ratio of 0.8. Neither has a comparable topic or repetition measure. The numerator is `0.45 × 0.6 + 0.10 × 0.2 + 0.075 × 0.8 = 0.35`. The available weight is 0.625. The result is **0.56**, enough to clear the measured-text threshold of 0.4 when the criterion is enabled.

With only one common term and no shared topic, execution returns before that calculation. For vocabularies of sizes four and nine, the upper bound is `1/√36 = 1/6`. Similar line lengths alone cannot rescue this pair. When debugging a surprisingly low value, check `shared` and `thematic` before inspecting the weighted sum.

<!-- chapter 09 | engine | Affinity engine -->

## Follow a recommendation from the catalog to the star

A user can compare two songs successfully and still fail to find the second on the first ring. Follow one candidate through the filters, album nominations, artist selection and screen layout. Each step has a different reason to omit a recording.

### Start at the action that changed the list

For a fresh song selection, pause in `go` as it changes `cur`, increments `renderId` and builds `active`. A restored graph or a saved selection can supply its own rows. For an ordinary new song map the expression to follow is `keepOrigin(cur, mapMatches(cur), origin)`. See [navigation.js L21–43](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/navigation.js#L21-L43).

For an edit to the sliders, start in the Apply handler. It reads numeric input values, rejects an all-zero configuration and saves the previous state before computing candidates. An unfiltered change that leaves no useful links can restore the old weights under the conditions at [affinity.js L119–149](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/settings/affinity.js#L119-L149). If the comparison seems unchanged, verify that the handler reached the calls to `save` and the redraw.

### Inspect the keys used for exclusion

Consider two invented releases named *Signal (Live)* by Vega and *Signal* by Delta. Their exact item IDs can differ. Their recording keys are `vega|signal` and `delta|signal`. Both have the same affinity key, `signal`. The music player can select the specific recording while the map reserves a single place for that base title.

The normalization removes recognized edition markers and preserves unfamiliar parenthetical subtitles. It also checks evidence of a guest credit before splitting ambiguous group names. Trace [versions.js L20–50](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/versions.js#L20-L50) and [versions.js L52–76](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/versions.js#L52-L76). If a candidate vanishes early, evaluate `affinityKey(v) === affinityKey(w)` in the debugger. Explicit comparison can still request details for two editions. The ranking path rejects the duplicate.

### Replay the shortlist with nine eligible tracks

Use the fixture at [affinity-evidence.test.mjs L130–146](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/tests/affinity-evidence.test.mjs#L130-L146). It enables genre alone and assigns a unique test category, which isolates the fixture from the bundled catalog. One artist, Uno, has two releases. Six more artists have one song each.

1. **Collect album nominees.** On Uno's first release, two songs match the genre perfectly. The third title ends with an interlude marker and is skipped. The engine compares the two valid songs, nominates one and retains the album's candidates for later. Each of the six other artists also supplies one perfect nominee.
2. **Score the second release.** Uno's second release has the matching genre and one unrelated category. Its genre vector has squared length two. Against the single-label seed, the dot product is one, so the similarity is `2 / (1 + 2)`. With only genre enabled, its internal score is 16. The perfect songs each score 24.
3. **Select distinct artists.** The ordinary path now has eight album nominees but seven artists. Uno's lower-scoring second release enters `rest`. At this point `r.length` is seven.
4. **Fill the eighth position.** With fewer than eight distinct artists, the engine sorts each reserve and tries its second-best track. The unused track on Uno's first release scores 24. In the final filler comparison it wins over the other release at 16.
5. **Return the requested size.** A call requesting eight rows receives the eight perfect matches. A request for twenty receives nine rows with the second release last. The wider request preserves the original eight. Each chosen song is evaluated again to produce reasons and criteria.

The gathering loop is at [affinity.js L487–525](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/affinity.js#L487-L525). Follow `r`, `rest`, `reserve` and `extra` at [affinity.js L526–577](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/affinity.js#L526-L577). For a tie, the comparator examines unrounded score, star eligibility and the number of musical matches. If the tied songs have at most one musical match each, a deterministic value derived from the reference and candidate recording breaks the tie. Two equal percentages on screen can hide a difference in the first comparison.

**Exercise.** Turn on Different artist with an unrelated seed, no prior plays and no previous centers. How many songs from this fixture can appear? Seven. The distinct path considers every eligible recording, then returns at most one per primary artist. It skips the filler stage. Check [affinity.js L42–56](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/affinity.js#L42-L56) and [affinity.js L483–486](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/affinity.js#L483-L486).

### Find the point where the list changes

**Neighbor cache.** The ordinary path includes item ID, language, weights, album count and lyric revision in its cache key. With more than 100 albums, or a language-filtered album query, it computes a fresh ranking. The artist-history filter also takes a separate path. A breakpoint inside `rankNeighbors` may therefore fire repeatedly on one map and never fire on a second visit to another. See [affinity.js L473–486](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/affinity.js#L473-L486).

**Origin.** After ranking, `keepOrigin` may insert the previous node near the front, remove another edition of that title and trim the list to eight. An origin retained solely for navigation may carry `score = 0` and `linked = false`. It can occupy a slot without competing for the star. See [origin.js L8–17](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/origin.js#L8-L17).

**Phone layout.** The renderer gives `chartRoot` the current rows, dimensions and, for a playing center, any queued ID. It copies the rows, evaluates ListenBrainz suggestions on the local scale and checks which candidates would be lost when the screen has too few slots. It tries to preserve the queued recording and the best direct match while respecting protected slots. Inspect the source array and the copied records separately at [render.js L552–556](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/render.js#L552-L556) and [network.js L67–106](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/network.js#L67-L106).

**Winner.** At `weightBand`, numbered entries, unlinked rows and invalid or nonpositive scores leave the competition. On an ordinary song map, the highest direct match takes precedence over the best qualifying row. The [renderer](https://github.com/sr3m/sonexo/blob/f6acd9a937694dc8e7aa2b62ef0b654dbcd61860/src/features/map/render.js) uses that ranking for **Best match**. While Loop follows the center, it highlights the playback destination and labels it **Up next**. In both cases `qualifies` controls the star fill. The detail view can supplement a short visible list with additional alternatives from the active selection. See [network.js L125–156](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/network.js#L125-L156), [render.js L315–331](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/render.js#L315-L331) and [affinity.js L211–223](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/settings/affinity.js#L211-L223).

To test this boundary, run `node --test tests/leader-affinity.test.mjs`. The phone fixture uses a width of 390 and heights of 230 and 339. It deliberately reverses suggestions and supplies misleading provider counts. Check that two or four covers remain, the local winner survives and the frozen input stays intact. Follow [leader-affinity.test.mjs L115–145](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/tests/leader-affinity.test.mjs#L115-L145).

### Extend the reasoning to artists

An artist node summarizes several recordings. The engine groups songs by release, sorts within each release by available evidence and samples across releases until it has up to six songs. The evidence count rewards available tempo, track descriptors and a composition profile. See [musical-network.js L35–67](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/musical-network.js#L35-L67).

For a small numerical example, suppose two songs from artist A receive the following linked scores against three songs from artist B. A zero can stand for a pair that contributed no valid link.

| Pair | B1 | B2 | B3 |
|---|---:|---:|---:|
| A1 | 20 | 6 | 0 |
| A2 | 10 | 12 | 4 |

For A, the best scores are 20 and 12, with mean 16. For B, the best scores are 20, 12 and 4, with mean 12. Averaging those two means gives 14 out of 24, about **58%**. The best pair contributes the explanation. Its score of 20 alone would have suggested 83%. Both catalogs have equal influence on the final mean even though their sample sizes differ.

The nested loops maintain two arrays of maxima and the strongest individual pair. You can trace those arrays directly at [musical-network.js L69–105](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/musical-network.js#L69-L105). Artist eligibility uses the aggregate score and the strongest pair's non-era criteria. Apply the song-level evidence rules only when inspecting the individual pair.

<!-- chapter 10 | engine | Affinity engine -->

## Keep the first result stable while comparisons finish

Start a song map and watch the first star. Automatic lookups may find a better candidate. Publishing every intermediate result would move the star repeatedly and could invalidate several playback plans. This chapter follows the selection job that lets the map show its initial ranking while it gathers evidence.

### Identify the owner of the work

At the end of `draw`, the renderer calls `scheduleLyricAffinity`. For a fresh map without a stored graph or arrival projection, it also calls `scheduleSongDiscovery`. Read [render.js L644–646](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/render.js#L644-L646) and [lyric-affinity.js L3–14](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/lyric-affinity.js#L3-L14) side by side.

The scheduler keeps one current job in a closure. Look for the following properties in the debugger.

- `job.id` captures the navigation revision, `renderId`.
- `job.seed` holds the current recording object.
- `job.view` points to the current `active` array.
- `job.profiles` holds staged numeric profiles keyed by recording identity.

The validity check uses object identity for the seed and list. A resize can replace the graph and keep the same selection. Navigating away can invalidate a job even if a later selection has the same title. The check also requires the normal style mode and excludes atlas views.

### Follow two tasks that finish in either order

1. **Schedule the lookup.** The scheduler skips unsuitable maps, hidden views, offline clients and data-saving connections. If the lyric weight is zero and the language filter accepts everything, there is nothing to request. At a lyric weight of at least 80 the delay is 450 ms and the neighbor limit is eight. Below that threshold the delay is 1,600 ms and the limit is three. These are scheduling delays. Network and queue time come afterward. See [lyric-affinity.js L49–82](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/lyric-affinity.js#L49-L82).
2. **Join catalog discovery.** A map with fewer than eight rows may start discovery after 350 ms. If the map already has a link, `schedule.discovery()` sets `job.discovering` and returns a completion callback. Discovery can check the chart, the genre directory and, for a sparse external selection, ListenBrainz. It keeps provisional rows for deciding whether to continue. Its `finally` block releases the wait through that callback. See [discovery.js L38–78](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/discovery.js#L38-L78).
3. **Share requests.** The lyric client builds a key from artist, title and optional album. A cache hit can resolve locally. Concurrent callers awaiting the same key share a pending request. Before a queued request starts, it checks whether all waiting callers have gone stale. After the response, each caller checks its own selection again. Inspect [lyrics.js L51–79](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/services/lyrics.js#L51-L79).
4. **Stage the results.** With an existing list, the automatic task passes a batch map into `registerLyrics`. It records each new profile alongside the previous profile object. It can now return without incrementing the global revision. With no neighbors, the center can register immediately so that discovering its language can unlock the first set of matches. See [lyric-profile.js L138–152](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/lyric-profile.js#L138-L152).
5. **Wait for a safe redraw.** `refreshWhenIdle` checks for a pending timer, active lookup or catalog discovery. It schedules the update after 100 ms once work is ready. If a drag, mix transition, open search, focused node or incompatible panel still owns the interaction, it retries after 650 ms. A hidden view pauses refresh work. See [lyric-affinity.js L15–27](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/lyric-affinity.js#L15-L27) and [lyric-affinity.js L86–108](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/lyric-affinity.js#L86-L108).

A failed neighbor lookup can end the remaining automatic loop. The `finally` block still makes earlier staged profiles available for publication. If discovery finishes after the lookup, its completion callback retries the same readiness check. Reverse the order and the lookup's `finally` performs that check last. Both routes converge on the same update function.

### Commit once and refresh the right consumers

Read the short conditional in [lyric-profile.js L158–169](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/lyric-profile.js#L158-L169). A staged profile has a `prior` reference. If an explicit reader action has since replaced that profile, the current object differs from `prior` and the automatic task skips the entry. After processing the batch, the code clears it and increments the revision once if anything changed.

A fixed selection and an ordinary map take different branches. A fixed selection rescans its current rows, filters invalid links and sorts them again. An ordinary map can call `mapMatches` across the catalog. A discovery-only update that fails to grow the list can exit early. The scheduler installs the new list into `job.view` before redrawing, so the next scheduling call recognizes the selection. Follow [lyric-affinity.js L28–47](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/lyric-affinity.js#L28-L47).

Two consumers need special care after the redraw.

- **Playback.** When Loop is active for this center, `syncLoopChoice` resolves the destination and cancels a prepared preview or video if its ID differs. A manually queued song takes precedence over the automatic plan in an active loop below its failure limit. See [affinity-loop.js L47–61](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/affinity-loop.js#L47-L61) and [affinity-loop.js L97–103](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/affinity-loop.js#L97-L103).
- **Open comparison.** The details handler checks the previous graph and current root. If the reader selected an alternative, the panel looks it up again. Even outside the new top five, an allowed song with a measurable score can remain open. The handler also attempts to restore focus. See [affinity.js L288–311](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/settings/affinity.js#L288-L311).

### Replay nine responses with no external service

Run the following command from the checkout.

```sh
node --test tests/lyric-map.test.mjs
```

The integration fixture uses an artificial vocabulary, simulated fetch responses and manually advanced timers. It records the leader by score, the next playback candidate and the lyric revision. During Loop the star follows the playback candidate. Inspect `liveMap` at [lyric-map.test.mjs L117–163](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/tests/lyric-map.test.mjs#L117-L163). Its center is *Blinding Lights*. The fixture deliberately assigns the lyric criterion a weight of 100.

1. Break at the initial snapshot. With the bundled data in this revision, the leader is *Every Angel Is Terrifying*. The automatic queue points to that song. In the manual case the destination and the star stay on *Party*. The revision is zero.
2. Advance through the first `await app.tick()`. All nine requests sample the same initial state. The test calls `app.project()` to simulate a resize. No ranking redraw or player synchronization has occurred.
3. Advance through the second tick. The new leader is *Sober II (Melodrama)* and the revision is one. The automatic destination changes with the leader, canceling the old preview once. The manual destination stays on *Party* and cancels no preview.
4. In the last test, leave before the second tick. Advancing the navigation revision invalidates the old job. The snapshot stays unchanged. There is no late redraw or playback synchronization.

The assertions at [lyric-map.test.mjs L165–196](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/tests/lyric-map.test.mjs#L165-L196) check the transition. The neighboring tests at [lyric-map.test.mjs L76–113](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/tests/lyric-map.test.mjs#L76-L113) exercise both discovery orders, a backgrounded native view and navigation during a pending request. The track names above describe this controlled fixture. Personal settings, catalog changes and live lookups can yield different leaders.

**Debugging exercise.** Nine responses arrive, yet the star stays put after the last one. What should you inspect first? Check whether `job.id`, `job.seed` and `job.view` still belong to the selection. Then inspect `job.discovering`, `job.running`, visibility and the interaction guards. If publication did occur, compare the revision and raw scores. A successful update can legitimately retain the same winner.

<!-- chapter 11 | graphics | Map and motion -->

## From six matches to a map

A phone opens a song with six neighbors. The strongest match sits to the left of the center. Open a docked video and four covers disappear. Close it and the same songs return. To understand what changed, follow one recording through the layout, inspect the list of visible indices, then check the player separately.

### Measure the stage before placing the first cover

Start in `draw()` at [render.js L518–556](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/render.js#L518-L556). Use a fresh song map, with no stored graph, album track list or artist tree. On the first render outside the TV receiver, `syncPlayer()` runs before `measureMapStage()`. This order matters. A measurement taken before the player claims space can produce a tall first frame that snaps into a shorter layout on the next resize.

1. Read `app.clientWidth` and `app.clientHeight`. These are CSS pixels. A device pixel ratio of three leaves both values unchanged.
2. Identify the element covering the bottom of the map. A docked YouTube iframe can reserve the transport dock. Embedded media or the visible song bar can reserve the player. A floating video fails the dock test.
3. Subtract the actual overlap. If a mobile grid has already placed the bar below the map, subtracting its full height again would leave a gap.
4. Check the new bottom inset on `stage` and the returned `{w,h,size,overlap}`. A resize observer watches the app, dock and player. On an established map, a change in usable size rescales the pan offsets and redraws at the previous visible depth.

The measurement and observer share one function in [events.js L358–394](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/events.js#L358-L394). If a layout jumps, capture both returned sizes and the rectangles of the app and bar. A change in `h` with an unchanged window height can be correct.

### Work through a 390 × 500 stage

In a debugger paused inside the unminified map code, evaluate this expression.

```js
geometry(390, 500, 6, 0, true)
```

The last two arguments select ordinary screen sizing and a song. Width 390 passes the phone test. Six candidates exceed four and height 500 clears the 460-pixel threshold for songs. The compact six-cover layout applies because height is below 580. Follow [layout.js L9–59](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/layout.js#L9-L59) and [layout.js L62–87](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/layout.js#L62-L87).

| Quantity | Result in CSS pixels |
|---|---|
| Center | (195, 225) |
| Center diameter | 82 |
| Initial neighbor diameter | 58 |
| Upper pair | (101, 54), (289, 54) |
| Lower pair | (101, 431), (289, 431) |
| Side pair | (57, 225), (333, 225) |

![Six initial cover positions. The strongest slot moves from x = 57 to x = 69.42 while y remains 225.](manual/slots.png)

The center diameter comes from rounding the smallest of `390 × 0.305`, `500 × 0.164` and 146. For the neighbor diameter the binding term is `500 × 0.115 = 57.5`, which rounds to 58. Keep the center at y = 225 for the next calculation. The stage midpoint at y = 250 serves a different purpose when layers scale.

### Follow record 1 into its slot

Use six ordinary, linked song rows with scores 8, 16, 4, 14, 12 and 10 in that order. Assume current metadata, a common score scale and no queue substitution. This deliberately unsorted fixture makes the distinction between an array index and a screen position visible.

**Prepare the records.** In [network.js L67–105](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/network.js#L67-L105), `chartRoot` copies each row, assigns depth zero and sets its parent to −1. A ListenBrainz row receives a local comparison. A row with stale lyric evidence can also receive a fresh score. If a short stage has fewer slots than rows, the function considers the queued song and strongest direct candidate before truncating the display copy. Protected rows can restrict the replacements.

**Assign positions.** Sort a copy of the slots by distance from (195, 225). Both side positions are 138 pixels away. The left one occurs first in the original pair. Sort a copy of the records by descending score. Record 1 wins the first position and keeps its index in the underlying array.

The map pulls high scores inward. At this width the maximum pull is 0.09. The following arithmetic reproduces [network.js L107–116](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/network.js#L107-L116).

```js
const strength = (16 - 4) / (16 - 4)
const reach = 1 - 0.09 * strength
const x = 195 + (57 - 195) * reach
// strength = 1, reach = 0.91, x = 69.42
```

The y coordinate remains 225. Record 2, with score 4, retains its full reach and sits at (289, 431).

**Assign sizes.** `initLayers` records the direct indices in `bands[0]` and calls `weightBand`. With six valid direct songs, the strongest keeps a diameter of 58 and the weakest gets `round(58 × 0.68) = 39`. If every score ties, placement uses zero inward pull while sizing uses full strength. This prevents an arbitrary winner from looking closer and keeps all tied covers legible. See [network.js L125–161](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/network.js#L125-L161).

**Draw the link.** For this ordinary song, `wireAppearance` divides 16 by 24 before squaring the result for stroke width. The direct stroke starts at `1.8 + 2.1 × (16/24)² ≈ 2.733` with opacity about 0.763. That explains why a recording can have the largest cover in its group and still leave room for a thicker link on another map. Additional CSS scaling applies as the camera moves. See [layout.js L170–198](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/layout.js#L170-L198).

### Grow the next layer

At level one, each depth-zero point is projected around the **stage midpoint** with scale 0.73. Reuse record 1 from the previous example.

```js
const x1 = 195 + (69.42 - 195) * 0.73
const y1 = 250 + (225 - 250) * 0.73
// x1 = 103.3266, y1 = 231.75
```

The original position stays in the record. `projectPoint` returns the coordinates needed in the new layer. The general factor is `0.73 ** (level - depth)`. Evaluate it for a record stored at depth 50 and viewed at level 51. The factor is still 0.73. This is why the engine can compare nearby layers far into an exploration. See [network.js L118–122](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/network.js#L118-L122) and [network.js L186–189](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/network.js#L186-L189).

Next, step into `extendChart`.

1. **Build the pool.** `expandPool` excludes the center, duplicate keys and recently shown items. It also applies the active artist restrictions where appropriate. An item last shown at depth zero fails the recency check through depth eight and can return at depth nine. Other eligibility rules still apply. [network.js L213–235](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/network.js#L213-L235)
2. **Reserve future choices.** Assume 16 allowed songs remain for the first expansion. The nine-layer allocation starts at one and the first-zoom allowance raises the budget to eight. On our stage, `round((390 + 500) / 132) − 3` gives four. The mobile minimum raises this to five and the budget allows all five positions. Eligibility and spacing can reduce the final count. [network.js L162–184](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/network.js#L162-L184) and [network.js L272–303](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/network.js#L272-L303)
3. **Compare candidate paths.** A new song with local affinity 12 gets a placement rank of 132 from freshness 100, novelty 20 and affinity 12. At normalized distance 0.10, with no prior use of the origin or artist, its working value becomes 128.2. Using that origin once adds 0.125 to the distance for later choices, an extra penalty of 4.75. Reusing the album artist costs another four points. These values control slot selection. The row ultimately stores `match(parent, child)`. [network.js L237–270](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/network.js#L237-L270) and [network.js L304–333](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/network.js#L304-L333)
4. **Commit the band.** Siblings can exchange coordinates so the stronger connection gets the shorter path. Their parents survive the exchange. A successful extension appends the leader and band, then advances the frontier and depth. An empty extension returns before those writes. [network.js L334–355](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/network.js#L334-L355)

### Diagnose a zoom that stops

Inspect `graph.depth`, `visibleDepth`, `graph.mounted.size` and `graph.awaiting` together. The first tracks computed layers. The second tracks the displayed depth. At depth nine, a normal mounted range covers depths three through nine, seven bands including the current one. The renderer can release older elements while their records remain available. [render.js L385–413](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/render.js#L385-L413) and [render.js L440–463](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/render.js#L440-L463)

If local growth fails during manual exploration, `discoverMore` can issue a ticket. Its `advance` callback checks the ticket, graph identity, overlays and camera level before moving. A replaced or canceled request loses permission to move the view. A prefetch can supply data while the manual request controls the move. Inspect [discovery.js L100–143](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/discovery.js#L100-L143).

**Exercise.** During a pending lookup, reset the view, then let the response finish. How many automatic advances should the canceled request cause?

**Answer.** Zero. `fit()` clears `awaiting`, breaking the ticket comparison. The regression fixture resolves the pending promise after cancellation and checks an empty list of moves. See [viewport.js L196–201](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/viewport.js#L196-L201) and [map-expansion.test.mjs L63–90](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/tests/map-expansion.test.mjs#L63-L90).

<!-- chapter 12 | graphics | Map and motion -->

## Follow a pinch from two fingers to one frame

A useful rendering test starts with 80 pointer moves before a single browser paint. The application needs every change in finger position to calculate the final camera. It can wait until the next frame to project the result.

### Recover the camera state

1. `pointerdown` stores coordinates and interaction mode under the pointer ID. On the second contact, the handler enters drag mode. A single pointer normally has to travel six pixels to start dragging. [events.js L190–242](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/events.js#L190-L242)
2. For two contacts, `fingers()` calculates midpoint, separation and angle. The move handler reads these values before and after updating one point. It pans by the change in midpoint, allows twist when both distances exceed 24 pixels, and allows zoom when both exceed eight. The initial twist dead zone is 0.12 radians, about 6.9 degrees. [events.js L163–189](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/events.js#L163-L189) and [events.js L244–251](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/events.js#L244-L251)
3. `zoomAt` expresses the new midpoint relative to the stage center. `magnifyBy` converts the distance ratio into a level change with `log(factor) / log(0.73)` and clamps each increment to two levels in either direction. Moving from 200 to 160 pixels gives a factor of 0.8 and a level increment of about 0.709. [viewport.js L169–187](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/viewport.js#L169-L187)
4. `travel` retains the point under the gesture as it rescales the plane. With a stationary anchor 50 pixels to the right of the stage center, an initial horizontal pan of 10 and ratio 0.8, the new pan is `50 − (50 − 10) × 0.8 = 18`. An object initially 40 pixels from the panned origin now sits 32 pixels from it. The sum, 50, recovers the touch position. Deep flat-map zoom-out damping and viewport limits can subsequently adjust the pan.

### Coalesce work without losing input

`scheduleMapTransform` distinguishes a transform that affects the map from a change in camera orientation alone. During continuous input it sets `movePending` when necessary and requests a callback only if `mapFrame` is empty. A later rotation cannot erase a pending full transform. The callback clears the handle first so future work can schedule another frame. [viewport.js L18–38](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/viewport.js#L18-L38)

Run the gesture fixture from the repository root.

```sh
node --test tests/gestures.test.mjs
```

At [gestures.test.mjs L114–132](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/tests/gestures.test.mjs#L114-L132), the first finger stays at x = 60. The second moves from x = 300 to 220 in 80 steps. The incremental ratios telescope to `160/240`. Before painting, the fixture expects one stage measurement, one queued callback and zero renders. The first paint projects once. Moving the second contact to x = 180 and releasing both fingers leaves a final zoom of 0.5 and restores normal detail.

If the final zoom is correct but the pinch stutters, count calls to `getBoundingClientRect()` and `setTransform()`. If the camera stops early, check the last pointer update and settlement before optimizing either call.

### Choose the drawing path

`setTransform` computes the level, applies translation and any magnification above 100%, then calls `showBranches` and `explorer3d.render`. Both rendering modes pass through this last function. [viewport.js L57–87](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/viewport.js#L57-L87)

**Flat map.** At level one the first band scales by 0.73. To scale its SVG about (195, 250), the translation is (52.65, 67.5). That transform sends the earlier point (69.42, 225) to (103.3266, 231.75), exactly the parent position used during expansion. The HTML group uses a corresponding centered scale. During automatic motion, `flatPlanets` caches each record's normalized angle and radius and recomputes the cover and line from the same moving point. A pan with unchanged time and unchanged groups can skip this calculation. [render.js L468–489](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/render.js#L468-L489) and [explore3d.js L486–547](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/explore3d/explore3d.js#L486-L547)

**Rotating map.** Inspect `pose` before stepping into `mapCamera`. A quick pinch can reuse a projection when the same bands, detail, time and orientation remain aligned and Loop is off. The code applies coordinated HTML and SVG transforms and compensates the central cover. A changed angle requires a new projection. On a full pass, the renderer removes old flat scales, stores each projected point by record index and uses that same point for the cover and wire. [explore3d.js L548–601](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/explore3d/explore3d.js#L548-L601) and [explore3d.js L618–645](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/explore3d/explore3d.js#L618-L645)

### Test the disk projection with a known point

For an ordinary song with an orbital slot, follow `point → onOrbit → onDisk → orbitVector`. Artist trees and points awaiting an orbital slot use a separate perspective function. The disk path uses a depth coefficient of 0.06, while the separate `project` helper uses 0.16. Choosing the correct path resolves many discrepancies in hand calculations. [explore3d.js L261–292](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/explore3d/explore3d.js#L261-L292) and [explore3d.js L309–367](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/explore3d/explore3d.js#L309-L367)

At a breakpoint in the camera code, isolate the disk math with a synthetic unit vector.

```js
const disk = orbitDisk(
  390, 500, 0, -0.24, 0, 195, 225
)
const v = {
  x: 1, y: 0, z: 0, drift: 0, lift: 0
}
disk.onDisk(v, 100, 60)
```

For height 500 the initial tilt is 0.24 radians. The supplied pitch cancels it. With zero yaw and shear, depth is zero, gain is one and the output is (295, 225). Set yaw to `Math.PI / 2` and keep the other inputs fixed. The point moves to approximately (195, 285). If you instead supply pitch zero, you retain the built-in tilt. See [explore3d.js L55–62](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/explore3d/explore3d.js#L55-L62) and [explore3d.js L221–241](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/explore3d/explore3d.js#L221-L241).

### Keep a curve attached as the disk turns

Suppose a link joins angles 350° and 10°. The raw difference is −340°. `orbitArc` subtracts the nearest whole turn, obtaining a sweep of +20°. It samples one third and two thirds along that short arc. After projection, `curve` solves for the cubic Bézier handles that pass through both samples. For one coordinate, let the endpoints be `a` and `b`, and the two sampled positions be `p` and `q`.

```js
const u = (-5*a + 18*p - 9*q + 2*b) / 6
const v = (-5*b + 18*q - 9*p + 2*a) / 6
```

For `a = 0`, `p = 30`, `q = 60`, `b = 90`, the handles are 30 and 60. Curved cases use the same calculation independently on both axes. The test evaluates the cubic at both fractions after changing yaw, pitch and shear, with error below `1e-8` in its fixture. [explore3d.js L38–52](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/explore3d/explore3d.js#L38-L52), [explore3d.js L245–255](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/explore3d/explore3d.js#L245-L255) and [3d.test.mjs L230–255](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/tests/3d.test.mjs#L230-L255)

**Exercise.** A light follows the wrong path while its cover stays correctly positioned. What should you inspect before changing the projection?

**Answer.** Check the projected record index, parent or side-link index, and the light's `data-route-index`. In a batched frame the individual SVG path may still hold old geometry. Follow the current cubic into `b.route` and then into the canvas tracker or CSS motion path. [explore3d.js L672–725](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/explore3d/explore3d.js#L672-L725)

<!-- chapter 13 | graphics | Map and motion -->

## Build My Orbit from listening history

A liked recording can sit near the Sun, have several moons and still have no blue bond to a neighboring planet. These three observations come from different calculations. Trace a single song through `refresh` to see where they diverge. [orbit.js L400–419](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/account/orbit.js#L400-L419)

### Decide who gets a planet

In a personal song view, `orbitRanking` starts with a map keyed by recording. It reconciles saved songs against existing activity, skipping album bookmarks and duplicate song bookmarks. A like or a song bookmark gives immediate entry. Otherwise, a valid recording needs at least 21 plays. Searches influence position only after admission. Imported playlists follow a separate path in `refresh`.

The following is a readable version of the score calculation in [orbit.js L77–101](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/orbit.js#L77-L101).

```js
const base = liked ? 6 : bookmark ? 3 : 0
const score = base
  + 2 * Math.log2(1 + plays)
  + Math.log2(1 + searches)
```

Consider four valid recordings. A has both a like and a bookmark, three plays and one search. B has only a bookmark, seven plays and no searches. C has 31 plays, no searches and no marks. D has 20 plays, 63 searches and no marks.

| Song | Calculation | Rank |
|---|---|---|
| A | 6 + 4 + 1 = 11 | 1 |
| B | 3 + 6 = 9 | 3 |
| C | 0 + 10 = 10 | 2 |
| D | Fails the play threshold | Excluded |

The nested conditional gives A a single six-point bonus. C qualifies through activity and outranks B. D never reaches the logarithms.

In the Songs tab, `orbitGroups` keeps one row per ranked recording. `orbitRadii` combines the row index with its loss relative to the top score. With scores 11, 10 and 9, the losses are 0, 0.5 and 1. The base radii are 0.70, 0.89 and 1.08. Adding 0.16 times each loss gives **0.70, 0.97 and 1.24**. These dimensionless radii undergo further spacing, zoom and camera projection. A single song uses 0.88. Tied collections still have distinct orbits because the index supplies the fallback loss.

Now inspect `orbitBonds`. It starts with imported, liked or bookmarked songs. C has earned a planet through playback alone and falls outside this candidate set. A and B still need sufficient musical evidence to form a bond. Follow [orbit.js L244–258](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/orbit.js#L244-L258), [orbit.js L103–145](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/orbit.js#L103-L145) and [orbit-layout.js L142–156](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/account/orbit-layout.js#L142-L156).

### Allocate moons without spending the same song twice

The main loop lives in the generator `orbitSystemSteps`. Each `yield` gives the caller a chance to pause while preserving the current pool, cursor and reservations. Walk through [orbit.js L294–369](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/orbit.js#L294-L369) with two liked centers that share their strongest candidate.

1. Collect the keys and affinity identities of **all** personal songs. Even a center outside the current recommendation window should stay out of the moon pool.
2. Scan the seed albums, then walk newer catalog additions backward with a budget starting at 1,600. Each scanned album consumes one unit plus its track count. On refresh, copy previous nearby moons for the requested centers and reserve their identities.
3. Prepare the source once. Cache each candidate's prepared profile on its temporary pool entry. Keep scores of at least 3.2 and sort by score, preferring a different album in a tie.
4. Separate repeated covers and scores below 40% of the best into a later group. For a best score of 20, a score of seven qualifies for consideration but waits behind the first group.
5. Give the first empty center its strongest available moon. `take` reserves the title immediately. The second center must move to another candidate. During later rounds, a previously ranked choice may already have been taken, so `take` checks the shared set again.
6. The normal allowance starts at five. Add one at five plays, another at 21 plays, and one when the first nearby score reaches 19.2. A song with 21 plays and a first score of 20 can therefore receive eight nearby moons, subject to availability.

**Discover** adds a second traversal. If the collection has likes, the initial frontier contains liked sources from the requested window. Otherwise all those sources can start branches. Each new outer center must find a satellite. If it fails, the code removes the tentative center and frees its identity. The outer traversal allows up to five layers and 120 new rows. The `parent` index still identifies the personal root, while `from` points to the actual comparison partner. This explains how a distant recommendation can relate closely to its local neighbor yet poorly to the original favorite. [orbit.js L383–421](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/orbit.js#L383-L421)

### Decide what remains visible at 60% zoom

For 32 personal songs, `orbitMoonDetail` computes crowding as `(32 − 8) / 48 = 0.5`. The lower cutoff is 0.49 and the upper cutoff is 0.67.

- At 48%, ordinary satellites can disappear. Inspection, playback state, the camera target and keyboard focus protect specific items.
- At 60%, ordinary visible moons can share an SVG dot path. Best matches and other protected items keep individual treatment.
- At 70%, full detail is available. Small projected widths and visibility checks can still affect individual items.

Follow [orbit-layout.js L160–179](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/account/orbit-layout.js#L160-L179), [orbit-layout.js L417–429](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/account/orbit-layout.js#L417-L429) and [orbit.js L1030–1070](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/account/orbit.js#L1030-L1070). When a moon disappears, first inspect `links.systems`, then the projected `spot.point`, then `ring.slots`. An item may exist in the recommendation set, have a valid projected point and use a dot instead of a button.

The 24-center recommendation window also differs from the number of visible planets. Once the gesture ends, `updateWindow` waits 160 ms, rejects obsolete work and calculates distance from the panned center with each axis normalized by the viewport. Focus has priority. The chosen indices return to index order before the systems are built. [orbit.js L812–824](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/account/orbit.js#L812-L824)

### Reuse the last projection during a pinch

Consider an overview scene at zoom 0.60, 32 songs, zero pan and a 390 × 844 viewport. `orbitPreviewFits` checks the detail band, zoom ratio and available margins on both axes. [orbit-layout.js L335–355](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/account/orbit-layout.js#L335-L355)

For a move to 0.59, the ratio is about 0.9833. Shrinking the previous scene exposes roughly `(1 − 0.9833) × 844 / 2 = 7.0` pixels at each vertical edge. The allowance is `24 × 0.9833 = 23.6` pixels. Both axes fit. During an eligible preview, `moveWorld` translates and scales the existing world, including its dust projection. [orbit.js L1217–1241](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/account/orbit.js#L1217-L1241)

**Exercise.** Change the target to 0.56 without panning. Both zoom values remain in the intermediate detail band. Can the renderer reuse this scene?

**Answer.** No. The vertical requirement rises to about 28.1 pixels while the allowance falls to 22.4. A fresh projection mounts the newly exposed content. A change to 0.48 would fail even earlier because the detail band changes.

<!-- chapter 14 | graphics | Map and motion -->

## Diagnose a skipped frame during launch or rotation

Start with the time of the symptom. A pause before the ship appears, a jump when planets first mount and uneven motion after arrival belong to three different parts of Sonexo. Measuring only an average frame rate across the entire transition can conceal the cause.

### Separate loading from flight time

For entry from the main map, `mapFlight(false)` captures the current render ID and sky element. It calls `prepareFlight(450, true)`, which starts loading the outbound backdrop separately and races the flight module against a timer. The 450 ms value controls the wait for the module. A busy event loop can delay the timer itself.

When control returns, a new search, a changed root or another flight can invalidate the original action. If the action is still current and the module is unavailable, the navigation callback can run directly. A successful load enters the canvas renderer. These paths explain a direct arrival under reduced motion or a slow connection. [orbit.js L304–325](https://github.com/sr3m/sonexo/blob/cb3f29b2ec49232518dd09c35ec64af9d9ec2749/src/features/account/orbit.js#L304-L325) and [flight-loader.js L3–29](https://github.com/sr3m/sonexo/blob/cb3f29b2ec49232518dd09c35ec64af9d9ec2749/src/features/share/flight-loader.js#L3-L29)

Measure from the initiating click and from the first `draw(now)` callback. Local entry uses a 1,980 ms flight clock followed by the final dissolve. These are nominal animation times. A delayed frame can extend wall time.

| Time | Event |
|---|---|
| 301 ms | Ship drawing starts just after 15.2% |
| 406 ms | Ignition starts at 20.5% |
| 851 ms | At 43% the destination can mount |
| 931 ms | At 47% the renderer can use the projected Sun and cover positions |
| 1,683 ms | At 85% local arrival can start settling |
| 2,103 ms | Earliest normal finish with a 420 ms settle |

During local entry [the camera](https://github.com/sr3m/sonexo/blob/cb3f29b2ec49232518dd09c35ec64af9d9ec2749/src/features/share/orbit-flight.js#L321-L370) estimates the refresh period and limits a long step to the greater of 20 ms and 1.1 times that period. Smoothing adjacent steps keeps a short callback after a long one from stopping the ship. The flight stays on the display clock. Data saver retains its 30 FPS cadence. Skipping, resizing or hiding the page can finish the trip early.

The entry canvas has a 640,000 pixel ceiling, reduced to 400,000 on lightweight devices and 280,000 on limited devices. Large desktop views reuse the stationary sky at launch. [The destination](https://github.com/sr3m/sonexo/blob/cb3f29b2ec49232518dd09c35ec64af9d9ec2749/src/features/account/orbit.js#L1441-L1528) supplies the projected Sun and up to 48 visible cover positions. A geometry read is a fallback when that projection is unavailable. The planet and connection layers fade in together over 420 ms.

### Follow the handoff to the personal map

`transfer()` marks the trip as landed before calling `arrive()`. During local entry, that callback opens My Orbit, makes the ordinary stage inert and refreshes the personal view. A separate `done` flag protects final cleanup. The distinction allows Skip to complete navigation before transfer or simply release the scene after transfer. [orbit.js L343–367](https://github.com/sr3m/sonexo/blob/cb3f29b2ec49232518dd09c35ec64af9d9ec2749/src/features/account/orbit.js#L343-L367)

The destination distributes work over several opportunities to paint.

1. During flight, `refresh` can defer the first geometry measurement to the observer. `measure` writes the player clearance and schedules layout if the sky has no scene yet. [orbit.js L466–482](https://github.com/sr3m/sonexo/blob/cb3f29b2ec49232518dd09c35ec64af9d9ec2749/src/features/account/orbit.js#L466-L482) and [orbit.js L758–781](https://github.com/sr3m/sonexo/blob/cb3f29b2ec49232518dd09c35ec64af9d9ec2749/src/features/account/orbit.js#L758-L781)
2. On the first song layout during entry, `prepareSystems` advances `orbitBondSteps` and then `orbitSystemSteps` within a two-millisecond budget per frame. Bond ranking yields every 192 pairs. A single generator step may take longer. An immediate queue request can finish the work synchronously.
3. The generator abandons work if the group array changes, links already exist or the view closes. `loadSystems` also checks snapshot identity after asynchronous enrichment. A delayed response should never recreate the old scene. [orbit.js L792–832](https://github.com/sr3m/sonexo/blob/cb3f29b2ec49232518dd09c35ec64af9d9ec2749/src/features/account/orbit.js#L792-L832)
4. The renderer can mount 16 ordinary items per frame during flight or when restoring moons, 36 on lightweight views and 60 otherwise. Priority items can exceed this allowance. Entry requests artwork in batches of eight and skips buttons that have disappeared or become markers. This lets the camera reuse the same projection while the images load.

To test a change to yielding, compare the complete ordered result of the generator with the synchronous helper. The 22-center fixture checks both how often control returns and whether the final structures agree. [orbit.test.mjs L578–589](https://github.com/sr3m/sonexo/blob/cb3f29b2ec49232518dd09c35ec64af9d9ec2749/tests/orbit.test.mjs#L578-L589)

### Replay the automatic frame budget

After arrival, `idleOrbit` controls automatic camera motion. It checks visibility, overlays, gestures and motion preferences. In some personal views, the browser runs existing animations directly and the JavaScript camera can sleep. First establish which path is active. [idle-orbit.js L179–203](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/motion/idle-orbit.js#L179-L203) and [idle-orbit.js L336–368](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/motion/idle-orbit.js#L336-L368)

To reproduce the budget decisions, use a debugger scope that contains `orbitBudget`. These synthetic intervals exercise its logic without waiting for a real display.

```js
const b = orbitBudget(true, false)
function feed(n, ms) {
  for (let i = 0; i < n; i++) {
    b.sample(ms, false)
  }
  return [b.detail.samples, b.blur, b.interval]
}
```

Call each line in sequence on the same budget.

```js
feed(45, 1000 / 60) // [24, false, 0]
feed(45, 1000 / 60) // [32, true, 0]
feed(1, 80)         // [32, false, 0]
feed(45, 1000 / 60) // [32, false, 0]
feed(3, 70)         // [24, false, 0]
feed(3, 70)         // [24, false, 33.33…]
```

The first value is the guide sample count. The second signals eligibility for blur, which the UI further restricts to appropriate devices. The last is the target interval in milliseconds. Zero lets the browser set the pace.

Two smooth windows promote the initial compact setting. The isolated 80 ms frame disables blur immediately. Resolution estimation can discard the single longest interval above 65 ms, while blur considers that delay. Three consecutive 70 ms intervals trigger an early downgrade. The next three take the budget below the lowest geometry setting and introduce a 30 Hz target. This explains a temporary loss of blur without a visible change in drawing resolution. [idle-orbit.js L14–106](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/motion/idle-orbit.js#L14-L106)

### Estimate the actual canvas allocation

During automatic song-map rotation the canvas can extend above and below the usable stage. For a stage of 390 × 500 with a window height of 844, each margin is 344. The requested logical canvas is therefore 390 × 1,188. At device pixel ratio three and minimum detail, evaluate the scale limits in [orbit-surface.js L3–7](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/motion/orbit-surface.js#L3-L7) and [orbit-surface.js L186–206](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/motion/orbit-surface.js#L186-L206).

```js
const scale = Math.min(
  3, 1.15,
  Math.sqrt(820000 / (390 * 1188)),
  4096 / 1188
)
```

The ratio cap wins at 1.15. Flooring both dimensions yields **448 × 1,366**. At maximum detail the same example reaches 1,170 × 3,564. Inspect the backing dimensions of the canvas when investigating a resize. Its CSS width alone cannot reveal this cost. The flight renderer has its own allocation formula in [orbit-flight.js L138–144](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/share/orbit-flight.js#L138-L144).

### Record a useful regression trace

1. Fix the song, collection size, orientation, display refresh, video docking state, motion preferences and data saver. Compare cold and warm launches separately.
2. Record the browser performance timeline from the click through arrival. Mark the first flight callback, transfer, arrival measurement and the first personal layout. Keep debugger pauses out of timing runs.
3. Record steady rotation separately. Count actual projection intervals inside `tick` after its scheduling guard. The callback can wake without drawing. Also inspect the longest interval, backdrop allocation, style recalculation, layout and painting. [idle-orbit.js L251–306](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/motion/idle-orbit.js#L251-L306)
4. Repeat with the same inputs after one change. Confirm that the final collection, selected song, camera alignment and focus still agree. Check Skip once before transfer and once after it.

```sh
node --test tests/orbit-flight.test.mjs
node --test tests/idle-orbit.test.mjs
node --test tests/motion-budget.test.mjs
```

**Exercise.** The simulated flight passes at 120 Hz, yet the phone still pauses around 900 ms. Which result would distinguish a slow destination mount from a delayed download?

**Answer.** A long interval between the click and the first draw implicates preparation. A prompt first draw followed by a long task around 43–47% implicates the handoff. Inspect the `transfer`, `refresh`, observer and layout stacks in that interval. The flight fixture advances synthetic timestamps and tests the sequence of callbacks. Real DOM layout and GPU painting require a trace on the affected device. [orbit-flight.test.mjs L32–40](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/tests/orbit-flight.test.mjs#L32-L40) and [orbit-flight.test.mjs L230–272](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/tests/orbit-flight.test.mjs#L230-L272)

<!-- chapter M01 | map | Build an interactive map -->

## Run the real engine on seven recordings

Imagine that a user sends a screenshot. The first recording shows 100% and has no star. The second shows 95% and seems a better candidate. A useful response as a developer is to reproduce both values, identify which function decides eligibility and leave a test behind. You can do all three without a provider account.

### Observe the result first

From the folder that contains `examples`, run the following command. If the server from the first workshop is still running in this folder, reuse it.

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

Visit [the comparison lab](http://127.0.0.1:8080/examples/map/) and press **Reset**. The center is A. Check the six labels. Gold outlines identify candidates whose own pair comparison passes the eligibility rules. Multiple outlines can coexist. The production map chooses where to show its star in a later step.

1. Open **Inspect the comparisons**. Read the first two objects. Write down `pct`, `mass` and `eligible`.
2. Clear **Include tempo**. Predict the new percentages before reading them all. The score now uses just a common genre. All six percentages become 100 and the number eligible falls to zero.
3. Recheck the control and select F. Its tempo is unknown, which removes tempo from every pair even with the control checked. The state of a control tells you which data the algorithm may use. The input determines which data it can actually compare.
4. Press **Reset** again. Open the Network panel and reload. The page requests `frames.json` once during initialization. Selecting another center in this exercise requires no further HTTP request.

The browser is showing a set of calculations saved in advance. This small design lets you inspect a result even if you have only the examples. The next step produces that file from a trusted copy of the Sonexo code.

### Give a script access to the same functions as the tests

Create `examples/map/export.mjs` if you are typing along. The following three blocks form one file. For the complete kit, inspect the existing file before changing it. Start with the loader.

```js
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const root = process.env.SONEXO_ROOT || '.'
const url = path => pathToFileURL(resolve(root, path))
const { engineFiles } = await import(url('build.mjs'))
const { spanishModule } = await import(
  url('tests/localized-module.mjs')
)
const read = file =>
  readFileSync(url('src/' + file), 'utf8')
const source = engineFiles.map(read).join('\n')
const load = spanishModule(
  'SEED', 'matchMedia', 'localStorage',
  source + '\nreturn {item, match, phoneGeometry, weights}'
)
const api = load(
  JSON.parse(read('data/catalog.json')),
  () => ({ matches: false }),
  { getItem: () => null }
)
```

A module has its own variables. In the first workshop, an `export` made a function visible to a second module. Sonexo's engine has a different history. Its **list of files** is exported, while many functions in those files share the scope built by the application. Importing the layout file directly and asking for a named `phoneGeometry` export would therefore fail. Look at [build.mjs L12–32](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/build.mjs#L12-L32) and [layout.js L9–13](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/layout.js#L9-L13) to see both sides of that distinction.

Read the first block in execution order.

1. `process.env.SONEXO_ROOT` reads one environment variable from the terminal. When it is missing or empty, `||` takes the current directory. `resolve` turns the root and a relative path into an absolute path. `pathToFileURL` converts that path to a URL that `import` can load, including when the folder name contains spaces.
2. The two dynamic imports return module objects. The braces on the left extract just the exports we want. The keyword `await` means that the next statement needs the import to finish. A .mjs file can use it at the top level.
3. `engineFiles.map(read)` visits the paths in the same order as the build. Each visit produces a string of JavaScript. Joining those strings with a newline protects the following line from being consumed by a preceding end-of-line comment.
4. The test helper at [localized-module.mjs L1–10](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/tests/localized-module.mjs#L1-L10) constructs a function with the indicated argument names and binds the translation helpers. The appended return statement exposes four local bindings to this experiment. It runs when we call `load`.
5. The three values passed to `load` correspond to the three names in the same order. The fixture contains the parsed catalog, a stand-in for a media query and a getter that acts like empty local storage. The empty storage gives us default weights. Verify the merge of saved and default settings at [affinity.js L1–12](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/affinity.js#L1-L12).

This technique executes the local source with the permissions of Node. Use it only with a trusted checkout. Never pass a search term, an HTTP response or a field from an uploaded file into the function body. In this lab, all inputs that represent a recording are ordinary data passed to the returned functions.

**Try a breakpoint.** In the terminal, substitute `node --inspect-brk` for `node` in the export command below and attach a local JavaScript debugger. Pause on the line just after `load`. Evaluate `Object.keys(api)` and `api.weights.tempo`. You should see the four names from the return statement and the value 60. If you see a missing module before this point, check the project root first. No song comparison has run yet.

### Build inputs whose differences you can explain

Append the second block.

```js
function make(id, bpm) {
  const a = {
    id, artist: id, title: id,
    tracks: [id], tags: [],
    profileGenres: ['Rock']
  }
  return { ...api.item(a, id), bpm }
}
const songs = [
  make('A', 86), make('B', 96),
  make('C', 172), make('D', 178),
  make('E', 179), make('F', 0),
  make('G', 88)
]
function compare(seed, candidate) {
  const m = api.match(seed, candidate, true)
  return {
    id: candidate.artist, bpm: candidate.bpm,
    pct: m.percent, mass: m.mass,
    criteria: m.criteria, eligible: m.starEligible
  }
}
```

`make` receives a short ID and a tempo. In an object literal, `id` is shorthand for `id: id`. Each fictional recording has its own album and artist so that unrelated identity collisions do not decide the result. Keep the common genre fixed while investigating tempo. Calling the real `item` function builds the remaining fields. See [catalog.js L63–69](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/catalog.js#L63-L69).

The order of properties in the return value matters. `...api.item(a, id)` first copies the enumerable properties into a new object. The following `bpm` then replaces the default tempo. Reverse the order and a later property with the same name wins. This is a shallow copy. The nested album object still belongs to the original item. If you change `a.profileGenres` in place, the copy can see that change too.

The short projection in `compare` is a boundary between the engine and the browser. `api.match(seed, candidate, true)` requests details for one pair. The browser needs only the ID, tempo, percentage, available weight, supporting criteria and eligibility flag. Returning that small object keeps the example easy to inspect. For the production fast path, compare the functions on [affinity.js L285–304](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/affinity.js#L285-L304). A numeric score alone cannot explain why a candidate failed the star test.

### Compute all fourteen views

Append the last block to the same file.

```js
const frames = []
for (const tempo of [60, 0]) {
  api.weights.tempo = tempo
  for (const seed of songs) {
    const rows = songs
      .filter(other => other !== seed)
      .map(other => compare(seed, other))
      .sort((a, b) => b.pct - a.pct)
    frames.push({ id: seed.artist, tempo, rows })
  }
}
const layout = api.phoneGeometry(390, 500, 6, true)
const output = new URL('frames.json', import.meta.url)
writeFileSync(output,
  JSON.stringify({ layout, frames }, null, 2) + '\n')
console.table(frames[0].rows)
```

The outer loop assigns the tempo weight. The inner loop uses each of seven tracks as center once. Every center has six neighbors, so one run evaluates 2 × 7 × 6 = 84 directed comparisons. Storing a view for each choice is inexpensive here. Doing this for every pair in a catalog of 10,000 tracks would mean 99,990,000 directed comparisons for a single set of weights. That difference explains why a small teaching fixture can choose a strategy that would waste resources at production scale.

Step through the three array operations. `filter` keeps references other than the exact seed object. A different object representing the same recording would pass that check. Production Sonexo also cares about recording identity. `map` creates a new array of explanations. `sort` mutates that new array and returns it. A negative comparator result places its first argument earlier. For 100 and 95 the calculation is 95 − 100, so the 100 comes first. A tie keeps input order. The lab orders by rounded percentage specifically to show why this can be misleading. The application also considers unrounded scores, filters, origin, history and placement.

`new URL('frames.json', import.meta.url)` resolves against the script's own location. This is why you can launch the exporter from a repository while writing the result beside the example. In the kit folder, point the following command to your separate Sonexo checkout. It replaces the small generated data file. Save any experiments in a different file first.

```sh
SONEXO_ROOT="/path/to/sonexo" node examples/map/export.mjs
node --test examples/map/map.test.mjs
```

Read the table printed in the terminal. With the documented revision and the default weight, you should get this sequence.

| ID | BPM | Score | Eligible |
| --- | ---: | ---: | --- |
| F | Unknown | 100% | No |
| G | 88 | 95% | Yes |
| B | 96 | 81% | Yes |
| C | 172 | 80% | Yes |
| D | 178 | 70% | Yes |
| E | 179 | 68% | No |

**Change one value.** Set E to 178 and rerun the exporter. It now ties D and passes eligibility. D remains earlier because the original array lists D first. Then reverse the order of those two entries and watch the tie reverse. Return E to 179 and restore the order. The difference between a ranked list and a set of eligible candidates is now visible in both the console and the page.

<!-- chapter M02 | map | Build an interactive map -->

## Draw the comparisons with SVG and HTML buttons

The Node program produced numbers. The browser must decide where each element belongs and what a click means. This exercise uses SVG for the six connections and ordinary buttons for the six actions. Both layers use the same coordinates.

### Establish a shared coordinate system

Create `index.html` beside `frames.json`. This page has one persistent drawing surface. The individual buttons can change without replacing the whole page.

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Inside Sonexo · Compare</title>
<link rel="stylesheet" href="map.css">
<script type="module" src="map.js"></script>
<main>
  <h1>Compare six neighbors</h1>
  <label>
    <input type="checkbox" id="tempo" checked>
    Include tempo
  </label>
  <button id="reset">Reset</button>
  <p id="status" role="status">Loading local data…</p>
  <div id="stage"></div>
  <p>Select a song to center it. A gold outline
  marks eligibility. Dashes mean unknown tempo.</p>
  <details><summary>Inspect the comparisons</summary>
    <pre id="report"></pre>
  </details>
</main>
</html>
```

The status paragraph exists before any request. When loading fails it has somewhere to report a useful message. The `details` element provides an expandable view of the raw comparisons. This is also a convenient development tool. If you can see the correct data in the report and a different value on a button, the error is likely in the rendering path.

Create `map.css`. Read the rules for `#stage`, `svg` and `.node` first.

```css
* { box-sizing: border-box }
body {
  margin: 0; background: #08090d; color: #f7f7f7;
  font: 1rem/1.4 system-ui, sans-serif
}
main { width: min(94%, 390px); margin: 1rem auto }
h1 { font-size: 1.4rem }
button { background: #222532; color: inherit;
  border: 1px solid #a8a9b1; border-radius: 1em;
  padding: .4em .8em; cursor: pointer }
button:focus-visible { outline: 3px solid white;
  outline-offset: 4px }
#reset { float: right }
#status { color: #ffcc60; min-height: 1.4em }
#stage {
  position: relative; aspect-ratio: 390 / 500;
  background: radial-gradient(#391626, #08090d 68%)
}
svg { position: absolute; width: 100%; height: 100% }
line { stroke: #ad2f54; stroke-width: 1.5 }
.node {
  position: absolute; translate: -50% -50%;
  display: grid; place-content: center;
  padding: 0; border-radius: 50%; aspect-ratio: 1;
  font: bold clamp(10px, 3.1vw, 12px)/1.25 system-ui; white-space: nowrap
}
.node[data-eligible="true"] { border: 2px solid #ffcc60 }
.hub { font-size: 1.2rem; background: #b7163f; border: none }
small { font-size: clamp(8px, 2.6vw, 10px); font-weight: 400 }
pre { white-space: pre-wrap; font-size: .8rem }
```

The stage's aspect ratio is the width divided by the height of the logical drawing area. It lets CSS choose the physical height from the available width. `position: relative` makes the stage the containing block for absolutely positioned children. The SVG fills the stage. Each button receives percentages that refer to that same rectangle.

The translation on a button is a percentage of **the button's own dimensions**. Without it the browser puts the top left corner of the button at the given coordinates. With it the center lands at that point. For the first slot the engine gives x = 101, y = 54 and diameter 58. At full scale the upper left corner belongs at (72, 25). On a 312-pixel stage, the scale factor is 312 / 390 = 0.8. The first center should therefore appear 80.8 pixels from the stage's left edge and 43.2 from its top.

### Turn a position into a visible node

Create `map.js`. This file also has three blocks. Start with the imports and the placement function. The next chapter supplies `state.mjs` and the final startup block.

```js
import { decode } from './state.mjs'
const byId = id => document.getElementById(id)
const stage = byId('stage')
const tempo = byId('tempo')
const status = byId('status')
const key = 'inside-sonexo.map.v1'

function place(node, x, y, size) {
  node.style.left = 100 * x / 390 + '%'
  node.style.top = 100 * y / 500 + '%'
  node.style.width = 100 * size / 390 + '%'
  stage.append(node)
}
```

The expression `100 * x / 390 + '%'` uses two meanings of operators. Multiplication and division produce a number. Adding a string then converts that number to text and appends the percent sign. The browser's style object expects a unit for these lengths. A bare nonzero number in the same assignment would be invalid CSS.

Look up `phoneGeometry` in [layout.js L9–60](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/layout.js#L9-L60). The function creates pairs across each row and returns positions in the order in which it creates them. On a six-node phone map, the lower pair is created before the middle pair. A DOM inspector shows node order, which may differ from the spatial reading order. The production map further adjusts placement for the strongest match. This exercise uses the initial positions so we can verify every coordinate by hand.

Append the drawing function.

```js
function draw(layout, frame) {
  const { cx, cy, size, spots } = layout
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  svg.setAttribute('viewBox', '0 0 390 500')
  svg.setAttribute('aria-hidden', 'true')
  stage.replaceChildren(svg)
  const hub = document.createElement('div')
  hub.className = 'node hub'
  hub.textContent = frame.id
  place(hub, cx, cy, size)
  frame.rows.forEach((row, i) => {
    const { x, y, s } = spots[i]
    const line = document.createElementNS(ns, 'line')
    line.setAttribute('x1', cx)
    line.setAttribute('y1', cy)
    line.setAttribute('x2', x)
    line.setAttribute('y2', y)
    svg.append(line)
    const node = document.createElement('button')
    node.className = 'node'
    node.dataset.id = row.id
    node.dataset.eligible = String(row.eligible)
    node.textContent = row.id + ' ' + row.pct + '%'
    const hint = document.createElement('small')
    hint.textContent = (row.bpm || '–') + ' BPM'
    node.append(hint)
    node.setAttribute('aria-label', [
      'Center ' + row.id, row.pct + '%',
      row.bpm ? row.bpm + ' BPM' : 'unknown tempo',
      row.eligible ? 'eligible' : 'ineligible'
    ].join(', '))
    place(node, x, y, s)
  })
  const n = frame.rows.filter(r => r.eligible).length
  status.textContent = 'Center ' + frame.id +
    ' · ' + n + ' of 6 eligible'
  byId('report').textContent =
    JSON.stringify(frame.rows, null, 2)
}
```

Walk through the first iteration with `frame.id` equal to A and `i` equal to zero.

1. `replaceChildren(svg)` removes the previous lines and buttons. The SVG becomes the first child. Later buttons paint above it. The stage itself survives.
2. `createElementNS` creates a real SVG node. Creating a plain HTML element named `line` would produce a different kind of DOM object. The namespace URL identifies the drawing vocabulary. The browser makes no request to that URL.
3. The line begins at (195, 225) and ends at (101, 54). The SVG view box scales both coordinates when the stage narrows. We pass percentages to the HTML button to achieve the same scaling in CSS.
4. The button receives the ID F and the string `"false"` in its eligibility attribute. An attribute string is still truthy in JavaScript even when it spells false. Test equality to `"true"` if you need to read the flag from the DOM. The stylesheet does exactly that.
5. The button text and hint are created with DOM methods. A title that contains angle brackets remains text. A person using a screen reader hears the eligibility as part of the accessible name, so the color is supplementary.
6. Each iteration associates one new element with a row. After all six, the filter counts the eligible rows. The report receives formatted JSON. The last argument to `JSON.stringify` requests a two-space indent.

### Measure before changing the layout

Once the next chapter's code is in place, open the completed page. In the browser console, evaluate this block after pressing Reset.

```js
{
  const box = selector =>
    document.querySelector(selector)
      .getBoundingClientRect()
  const stage = box('#stage')
  const first = box('[data-id="F"]')
  const x = first.left + first.width / 2 - stage.left
  const y = first.top + first.height / 2 - stage.top
  console.log(
    x * 390 / stage.width,
    y * 500 / stage.height
  )
}
```

Expect approximately 101 and 54. The method reports positions in viewport CSS pixels. Subtracting the stage's position removes page margins and scrolling. Dividing by the scale brings the result back into engine coordinates. Wrap the experiment in braces so you can repeat it without creating long-lived variable names in the console.

**Deliberately break it.** Uncheck the translation rule for `.node` in the Styles panel. Run the measurement again. The center shifts by roughly 29 logical units on both axes. The line endpoints stay fixed. Re-enable the rule. You have isolated a CSS error without changing a single input to the engine.

<!-- chapter M03 | map | Build an interactive map -->

## Restore a map and test its state transitions

A user who refreshes a map expects the same center and settings. The page can store two small values and reconstruct the screen. This also makes it easy to try a damaged value and check the recovery path.

### Accept only a state that the program understands

Create `state.mjs` beside the page. Keep the decoder independent of the DOM and storage so it can run in both the browser and Node.

```js
export function decode(raw, frames) {
  let stored
  try { stored = JSON.parse(raw) }
  catch { return frames[0] }
  return frames.find(f =>
    f.id === stored?.id && f.tempo === stored?.tempo
  ) ?? frames[0]
}
```

There are two different failure points. Invalid JSON throws while parsing. Valid JSON can describe a state that does not exist. In the first case the catch block returns the initial frame immediately. In the second, `find` returns `undefined`, which activates the right side of `??`.

Work through the following cases. A missing key produces `null`. Optional chaining lets `stored?.id` produce `undefined` instead of trying to read a property of null. The string `"0"` and the number `0` are different under strict equality. Only one is a saved weight in this dataset.

| Stored text | Recovered center | Tempo weight |
| --- | --- | ---: |
| `{` | A | 60 |
| `{"id":"Z","tempo":60}` | A | 60 |
| `{"id":"B","tempo":"0"}` | A | 60 |
| `{"id":"B","tempo":0}` | B | 0 |

A shortcut such as `stored.tempo || 60` would silently turn the last valid value back into 60. A zero weight is intentional. This is a common reason why a setting seems to switch itself on after a reload.

### Make one operation responsible for drawing and saving

Append the last part of `map.js` and reload the page through the local server.

```js
async function start() {
  const response = await fetch('./frames.json')
  if (!response.ok) throw Error('HTTP ' + response.status)
  const { layout, frames } = await response.json()
  let raw
  try { raw = localStorage.getItem(key) } catch {}
  let frame = decode(raw, frames)
  function show(id, weight) {
    frame = frames.find(f =>
      f.id === id && f.tempo === weight
    ) ?? frames[0]
    tempo.checked = frame.tempo === 60
    draw(layout, frame)
    try {
      localStorage.setItem(key, JSON.stringify({
        id: frame.id, tempo: frame.tempo
      }))
    } catch { status.textContent += ' · session only' }
  }
  stage.addEventListener('click', event => {
    const button = event.target.closest('button')
    if (!button) return
    const previous = frame.id
    show(button.dataset.id, frame.tempo)
    stage.querySelector('[data-id="' + previous + '"]')
      ?.focus({ preventScroll: true })
  })
  tempo.onchange = () =>
    show(frame.id, tempo.checked ? 60 : 0)
  byId('reset').onclick = () => show('A', 60)
  show(frame.id, frame.tempo)
}
start().catch(error => {
  status.textContent = 'Could not load map · ' + error.message
})
```

The function `start` waits for data and installs the handlers once. A request can succeed at the network level and carry an HTTP error status. Check `response.ok` before parsing the body. If the JSON is invalid, `response.json()` rejects. Either failure reaches the final catch handler, which puts a message where the user can see it.

The inner function `show` keeps access to `layout`, `frames` and the current `frame` after `start` has returned. This is a closure. Every call chooses a valid frame, reconciles the checkbox with it, redraws the page and writes a small record. If storage is unavailable, the page remains usable for this session. Sonexo's own helpers at [storage.js L1–22](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/storage.js#L1-L22) distinguish anonymous data from profile-backed settings and decide when to use session storage. The teaching example writes only to its own origin and its own key.

**Follow a nested click.** Click the BPM text inside B. The immediate target is a `small` element. The listener is attached to the stage. The event travels upward and `closest('button')` recovers the button that contains the hint. The handler captures A before switching centers. Drawing removes the old B button, so the handler looks for the newly rendered A button and restores focus there. Press Enter to travel back. If the listener had been attached to the removed children just once at startup, this second action would have failed.

### Reproduce a restoration bug

Uncheck the tempo option, select B and refresh the page. Check the status text and inspect this key in the Console on the local exercise page.

```js
localStorage.getItem('inside-sonexo.map.v1')
```

The returned text should describe B and a numeric zero. Write invalid text under that same lab key and reload.

```js
localStorage.setItem('inside-sonexo.map.v1', '{')
location.reload()
```

The initial center returns. The first call to `show` saves a valid replacement immediately. If you inspect the key after the reload, it has already changed. To observe the broken value, pause on the line just before `decode(raw, frames)`. Never clear all storage to repeat this experiment.

### Turn the observations into tests

The final file, `map.test.mjs`, runs in Node. It reads the same saved comparisons as the page.

```js
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { decode } from './state.mjs'
const { frames, layout } = JSON.parse(readFileSync(
  new URL('frames.json', import.meta.url), 'utf8'
))
test('Every center has six distinct alternatives', () => {
  assert.equal(frames.length, 14)
  assert.equal(layout.spots.length, 6)
  for (const f of frames) {
    const ids = f.rows.map(r => r.id)
    assert.equal(new Set(ids).size, 6)
    assert.equal(ids.length, 6)
    assert.ok(!ids.includes(f.id))
  }
})
test('Missing tempo raises the percentage but removes evidence', () => {
  const [first, second] = frames[0].rows
  assert.deepEqual(
    [first.id, first.pct, first.mass, first.eligible],
    ['F', 100, 90, false]
  )
  assert.deepEqual(
    [second.id, second.pct, second.mass, second.eligible],
    ['G', 95, 150, true]
  )
})
test('Bad state falls back, zero survives', () => {
  for (const raw of [null, '{', 'true', '{"id":"Z"}'])
    assert.equal(decode(raw, frames), frames[0])
  const saved = decode('{"id":"B","tempo":0}', frames)
  assert.equal(saved.id, 'B')
  assert.equal(saved.tempo, 0)
  assert.ok(saved.rows.every(r => !r.eligible))
})
```

The first test checks an invariant for every view. A Set counts distinct IDs, while the length check catches an extra duplicate. The second protects an unintuitive result that someone might otherwise “correct” by removing the eligibility check. The third protects the distinction between missing and disabled tempo. Run `node --test examples/map/map.test.mjs` from the kit root.

**Exercise.** Add a test for a numeric weight sent as a string. The expected fallback is the exact first object. Check object identity so a later change that returns a detached partial object also fails.

```js
test('A string weight cannot select frame B', () => {
  const raw = '{"id":"B","tempo":"0"}'
  assert.equal(decode(raw, frames), frames[0])
})
```

Run the file again. Expect four tests after your addition. A fixture test checks the saved data. To check a change in the Sonexo engine, regenerate `frames.json` first. To check keyboard focus and on-screen placement, repeat the browser steps. Each kind of test answers a different question.

<!-- chapter 15 | player | Playback and audio -->

## Why the next song can change

A song is playing. You pick another one for **Up next**, its cover appears, and the recording fails to load. Which song should Sonexo use to choose a replacement? Follow the code with three tracks. Call the one playing **A**, the strongest eligible match **B**, and your manual choice **C**. Keep the map centered on A and leave My Orbit closed for this first trace.

### From a tap to a queue

1. `sampleButton(v)` writes a `data-sample` identifier into the button. A single document listener handles the click. It prefers the object attached to the button, then resolves the ID against the center or a graph record. A panel button with an attached sample can therefore play a recording even when its row has left the map. See [previews.js L15–18](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/previews.js#L15-L18) and [player.js L760–771](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/player.js#L760-L771).
2. `playSample(A)` checks whether the selected item is already current. That case toggles playback. A track on the active album can keep the album queue and jump to the existing index. An unrelated song starts a single-item queue through `playQueue([A], A.id)`. That function copies the array before starting the requested index. See [player.js L556–570](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/player.js#L556-L570).
3. Enable **Affinity Loop**. With A already playing, `toggleLoop` reuses the current player. `startLoop` resets the previous route, sets `loopSeed = A`, initializes the visited keys, and assigns `queue = [A]`, `position = 0`. The seed is initially a starting point. Later automatic advances keep it on the last confirmed song while the next one loads. See [affinity-loop.js L64–73](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/affinity-loop.js#L64-L73) and [affinity-loop.js L125–149](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/affinity-loop.js#L125-L149).

Set a breakpoint inside `loopCandidate`. Evaluate this object in the paused scope. The values are snapshots of identifiers, so expanding the object later will still show the original selection.

```js
({
  center: cur?.id,
  selected: currentSample?.id,
  slot: queue[position]?.id,
  seed: loopSeed?.id,
  manual: queuedNext?.id,
  misses: consecutiveMisses,
  request: sampleRequest
})
```

Avoid calling `loopCandidate()` just to inspect a cached choice. The call can populate the cache or search the catalog. Inspect `loopPlan?.next?.id` and `queuedNext?.id` first.

### Follow the winning row

Consider four direct neighbors of A. Each row has a positive, current score and sufficient evidence. All pass the language and artist filters.

| Row | Score | Condition |
|---|---:|---|
| D | 22.00 | The origin |
| E | 21.00 | Already visited |
| F | 18.01 | Available |
| B | 18.10 | Available |

Step through the loop at [next-in-loop.js L2–25](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/next-in-loop.js#L2-L25).

1. The selector excludes the seed and every origin by `affinityKey`. For a recognized song this is the normalized base title. A second edition under another ID can still match that exclusion. The visited and unavailable sets use `keyOf`, which generally includes the lead artist. Compare [versions.js L52–75](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/versions.js#L52-L75) with [network.js L3–6](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/network.js#L3-L6).
2. D fails the origin check. E passes the score check, then fails the recording check. F becomes the running best. The [current selector](https://github.com/sr3m/sonexo/blob/main/src/features/player/next-in-loop.js) takes direct scores from the displayed map. It can refresh raw candidates with `currentSongMatch` before comparing them. A row lacking criteria may require a fresh linkage check.
3. B replaces F. With the internal 24-point scale, both display as 75%. The comparator sees the difference of 0.09. Only equal scores reach the `starEligible` tie-break. If both fields tie, the earlier row survives. See [affinity.js L98–107](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/affinity.js#L98-L107).
4. If any row survives the full scan, the best one wins and the catalog stays untouched. With no winner, `directOnly` lets the caller stop there. Otherwise the different-artist branch walks tracks across albums, including alternate tracks on compilations. The ordinary branch evaluates a wider `related` list. See [next-in-loop.js L26–37](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/next-in-loop.js#L26-L37).

A route inside My Orbit delegates to `personalLoop.next`. Try opening the playing song with **Explore**. When its map appears, [`syncMapPlayer`](https://github.com/sr3m/sonexo/blob/41ded9552a309b0a89e33646f9b9af7d06428ce4/src/features/player/affinity-loop.js) clears the personal route and its cached choice, changes `queueId` to `loop` and uses the map’s direct connections. The player keeps the current media, manual choice, history and unavailable tracks. Closing My Orbit on the same song also triggers this check. A resize behind My Orbit keeps the personal route active.

### A choice, a reservation and a confirmed play

At this point the automatic plan and the gold star both point to B, even though D has the highest score. Selecting C moves the star to C and calls `toggleQueuedNext(C)`. It can start Loop from a single paused song while preserving the pause. Selecting C again removes the override. Each change checks the prepared preview and video against the new destination. A mismatch cancels the old preparation. See [affinity-loop.js L74–103](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/affinity-loop.js#L74-L103).

Now keep C selected and let A end. Follow the online, forward path with no playable media for C.

| Stop | Queue | Seed | Key change |
|---|---|---|---|
| Choose C | A | A | C is pending |
| Schedule C | A, C | A | Reserve C |
| C fails | A | A | Exclude C |
| Schedule B | A, B | A | Reserve B |
| B plays | A, B | B | Clear misses |

The failure row lasts only until the next synchronous call. Break immediately before `advanceAudio()` in `skipMissing` to see it.

1. `advanceAudio` clears the manual choice, removes any forward branch, adds the recording key to `loopVisited` and appends C. Even a second skip during loading will encounter C's reservation. At 81 queue entries, shifting the oldest one also decrements the index. Its recording stays visited. See [affinity-loop.js L157–177](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/affinity-loop.js#L157-L177).
2. `playAt` makes C the current selection. A failed video can still resolve to a preview of C. Only after that path is exhausted does this example reach `skipMissing`. It increments the miss count, records C in `loopUnavailable`, removes C from the queue and backs up one position. See [player.js L266–284](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/player.js#L266-L284).
3. `loopCandidate` checks the ten-miss limit before accepting another choice. Below the limit, the changed set sizes invalidate the old plan. The search still starts from A. Once B plays, `confirmLoopPlayback` advances the seed and resets the miss counter. See [affinity-loop.js L27–33](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/affinity-loop.js#L27-L33).

**Try a different ending.** With history A, B, C, press **Previous** to return to B. If the gold line now points to D, pressing **Next** and letting B finish both request D. The player replaces the forward branch with D. Without a highlighted destination or a manual choice, **Next** can still revisit C. Compare the two calls to `advanceAudio` in [player.js](https://github.com/sr3m/sonexo/blob/41ded9552a309b0a89e33646f9b9af7d06428ce4/src/features/player/player.js) and trace the decision in [affinity-loop.js](https://github.com/sr3m/sonexo/blob/41ded9552a309b0a89e33646f9b9af7d06428ce4/src/features/player/affinity-loop.js).

<!-- chapter 16 | player | Playback and audio -->

## What counts as a play

A provider can accept a request, report that it is ready, start playback, pause, and start again. Meanwhile a second request can replace it. To debug that sequence, keep two numbers in view. The request token identifies which callbacks may act. The listening identifier tells My Orbit which callbacks belong to the same listening event.

### Trace a provider failure and a successful preview

Suppose the next value of `sampleRequest` will be 41. Start an ordinary YouTube track. Let the video begin, then let the provider report a terminal error. Assume the Apple preview is available.

1. `playAt` checks the index, resolves any provider override and determines whether a prepared preview can take over. An active Spotify route can keep its provider across a track change. When a preview queue advances while hidden, the controller can stay on previews. See [player.js L335–354](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/player.js#L335-L354).
2. `resetAudio` increments `sampleRequest` **before** it calls the old provider's stop method. Even a synchronous callback during teardown now carries a stale token. The caller captures 41, assigns it to the initially missing `listenId`, and updates the selected item. See [player.js L193–217](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/player.js#L193-L217) and [player.js L355–365](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/player.js#L355-L365).
3. The provider's callbacks close over both a token and an object reference. The following expression is the condition inside `valid` at [player.js L389–398](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/player.js#L389-L398).

```js
token === sampleRequest &&
streaming === provider
```

4. `ready` may change the message on the player. `blocked` clears the loading state and asks for a gesture. Only the accepted `playing` callback marks the stream running and calls `started()`. That closure invokes `followPlayback` with listening ID 41. See [player.js L428–454](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/player.js#L428-L454).
5. The terminal YouTube error takes the preview branch. The recursive call to `playAt` keeps the queue index, direction, start fraction, issue and listening ID. A fresh reset now gives the preview token 42. A late video completion with token 41 fails the check above. See [player.js L395–417](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/player.js#L395-L417).
6. The preview binds `onplaying` and `onended` to its own source token. A successful start can call `myOrbit.played` again with 41. Its `lastPlay` check suppresses a second count. Restored playback also skips recording a new play. See [player.js L498–509](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/player.js#L498-L509), [player.js L586–603](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/player.js#L586-L603) and [orbit.js L43–58](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/account/orbit.js#L43-L58).

The same logic covers a failure before the first start. In that case the preview delivers the first eligible play. A signed-out listener has no profile record to update. Spotify takes a separate branch that skips this profile bookkeeping while still allowing Loop to confirm its seed.

**Reproduce the distinction.** Inspect [player.test.mjs L1175–1185](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/tests/player.test.mjs#L1175-L1185). The test double deliberately collects *both* callbacks. It checks equal identifiers on fallback and a different identifier after advancing. The test does not write to a real profile.

### Watch a 30-second preview crossfade

Turn off automatic video and data saving. Use preview playback on a device with software volume control. Choose an album, an ordered playlist or Affinity Loop. Albums and playlists stage the next entry in order. Loop stages the current match or manual choice. See the [ordered queue tests](https://github.com/sr3m/sonexo/blob/1e9efec9ff94ac03e8e6670dc96e0e5eaa459652/tests/player.test.mjs#L1460-L1493). Set the master to 0.60. For this calculation use normalization **Off** so the values correspond directly to the two element levels.

1. At 24 seconds, the remaining duration enters the six-second preparation window. `planNextPreview` saves a plan with the target ID, remaining time and readiness flag. An asynchronous result must still refer to that exact plan. On touch devices a slow lookup can switch to the server route after at least 1.5 seconds of waiting with at most four seconds left. See [player.js L256–283](https://github.com/sr3m/sonexo/blob/1e9efec9ff94ac03e8e6670dc96e0e5eaa459652/src/features/player/player.js#L256-L283).
2. `previewMix.prepare` verifies the current choice again, obtains a spare audio element or creates one, tests whether zero volume sticks and preloads the sample. A ready **plan** means preparation was requested. A ready **stage** means the second element has actually reported playback. See [previews.js L87–115](https://github.com/sr3m/sonexo/blob/1e9efec9ff94ac03e8e6670dc96e0e5eaa459652/src/features/player/previews.js#L87-L115).
3. For this duration the mixing window is three seconds. At 27 seconds, `gains` requests the new element's playback. While it is waiting, the outgoing multiplier remains one. If the new element starts at 28 seconds, its window is the two seconds still available. An intervening `waiting` event clears readiness and mutes the incoming element. See [previews.js L116–143](https://github.com/sr3m/sonexo/blob/1e9efec9ff94ac03e8e6670dc96e0e5eaa459652/src/features/player/previews.js#L116-L143).
4. At 29 seconds, one second remains in the shortened two-second window. The calculation below uses the source's smoothstep function. See [loop-motion.js L3–15](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/loop-motion.js#L3-L15).

```js
const p = 1 - 1 / 2
const smooth = p * p * (3 - 2 * p)
const angle = Math.PI * smooth / 2
const out = 0.60 * Math.cos(angle)
const incoming = 0.60 * Math.sin(angle)
```

Both values are approximately 0.4243. Their squared sum is 0.36 throughout the overlap because the squared sine and cosine add to one. This describes the control gains. The actual signal level depends on the recordings and their correlation.

5. When the first element ends, `take(v)` accepts the second only if its ID matches and it is still playing. The incoming element becomes the main player. The already-playing branch keeps its position, rebinds handlers and immediately updates the seek bar. In the two-second example, expect about 6.7% of a second 30-second clip. The regression fixture uses a full three-second overlap and checks 10%. See [previews.js L144–151](https://github.com/sr3m/sonexo/blob/1e9efec9ff94ac03e8e6670dc96e0e5eaa459652/src/features/player/previews.js#L144-L151) and [player.test.mjs L895–919](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/tests/player.test.mjs#L895-L919).

### When picture and sound disagree

The cover's `loopPose` uses an outgoing smoothstep. The actual preview mix uses the trigonometric pair above once the second deck is ready. A cover halfway through its fade can coexist with a first deck at full volume if the second has not started. A rejected second `play()` can leave only a sequential transition. See [loop-motion.js L341–363](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/loop-motion.js#L341-L363).

For provider playback, the clock can interpolate up to 750 milliseconds beyond a progress event. At 1.25× speed and duration 150 seconds, the largest inferred advance is 0.00625 of the track. A two-second reporting gap therefore cannot drive unlimited cover motion. Spotify bypasses this projection. Other adapters need a `setLoopGain` implementation to apply the fade. Compare [loop-motion.js L320–345](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/loop-motion.js#L320-L345), [loop-motion.js L150–156](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/loop-motion.js#L150-L156) and [apple-playback.js L165–177](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/services/apple-playback.js#L165-L177).

**Exercise.** The cover moves toward B, then the listener selects C halfway through the overlap. Which pending work must disappear? The B plan and its staged audio must both be discarded. The old promise checks its plan reference, and `take` checks the incoming ID. The test at [player.test.mjs L870–882](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/tests/player.test.mjs#L870-L882) checks that C takes over and B remains eligible afterward.

<!-- chapter 17 | player | Playback and audio -->

## Following a YouTube event back to the queue

Suppose the first video ends and its replacement starts. A late end event arrives from the first video. Both tracks use the same JavaScript provider and may even share an iframe. Which tests prevent the queue from jumping twice?

### Three lifetimes to track

**The controller request.** `playAt` captures a request token. A callback from an older song must pass the token and provider check before reaching `playbackEnded`. This protects the queue across provider switches. See [player.js L395–398](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/player.js#L395-L398) and [player.js L438–455](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/player.js#L438-L455).

**The provider attempt.** Inside `youtubePlayback.play`, a new `run` becomes current before the first asynchronous lookup finishes. An optional search can run alongside SDK loading. After each wait the function checks `current === run`. Starting a different song during a slow lookup invalidates the result. See [youtube-playback.js L511–551](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/services/youtube-playback.js#L511-L551).

**The mounted viewer.** One attempt can try several videos. It can also switch from inline to full screen with the same ID. The inner function `alive` uses four conditions, reformatted here from [youtube-playback.js L580–610](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/services/youtube-playback.js#L580-L610).

```js
current === run &&
run.id === id &&
run.frame === frame &&
!run.recovering
```

The frame check matters when the ID survives a change of presentation. Conversely, reusing a frame for a different ID requires checking the loaded video. An event dispatcher reads the current callbacks from a mutable slot. In the short interval between songs, detaching those callbacks leaves the frame available for reuse. An unclaimed handoff is discarded in a microtask. See [youtube-playback.js L271–306](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/services/youtube-playback.js#L271-L306) and [youtube-playback.js L915–955](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/services/youtube-playback.js#L915-L955).

### Predict the first lookahead request

Use a 180-second video with an ordered successor. Keep the document visible, stay online and disable data saving. Outside native iOS PiP, the first qualifying progress event is the earlier of 40% elapsed or 35 seconds remaining. For this duration the thresholds are 72 and 145 seconds. At 71 seconds the player still waits. At 72 seconds it can prepare the next ID. For a 50-second video, the thresholds switch order. Fifteen seconds can suffice.

The controller checks the current candidate against `preparedVideo` to avoid repeating the work. The service can resolve candidate IDs and warm the SDK without mounting another video player. Changing the destination can cancel the request. A later lookup failure leaves the active video playing. Inspect [player.js L22–33](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/player.js#L22-L33) and [youtube-playback.js L205–221](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/services/youtube-playback.js#L205-L221).

**Check the exception.** The connected iOS PiP case bypasses the ordinary hidden-document and time-threshold checks in the controller. The fraction still has to be greater than zero and less than one. Offline status and data saving still prevent preparation. A breakpoint inside `prepare` shows whether the provider also recognized the native PiP state.

### Reproduce one late event

Read the fixture at [youtube-playback.test.mjs L2567–2584](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/tests/youtube-playback.test.mjs#L2567-L2584). It supplies a player clock at 239.9 seconds in a 240-second track and manually advances the polling callback.

1. A valid playing event starts the clock. `progress` remembers the position, and the adapter schedules another check every 500 milliseconds.
2. Report state 2, paused. The clock is close to the end, yet the number of completion callbacks stays zero.
3. Report state 0, ended, but return another video's URL. The count stays zero because the available ID conflicts with the expected one.
4. Restore the active ID and poll again. The code marks `run.ended` before invoking the completion callback and clears its interval. A later SDK end event and an extra poll leave the count at one.

The recovery path checks a previously started, unpaused, unblocked run. It requires a previous time within the last two seconds of a known duration, or native PiP. If the SDK supplies no readable ID the expression falls back to the expected ID. This is weaker evidence than a positive identity match. Inspect [youtube-playback.js L709–722](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/services/youtube-playback.js#L709-L722) and [youtube-playback.js L810–865](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/services/youtube-playback.js#L810-L865) when diagnosing a duplicate transition.

### Decide whether to wait or change videos

An initially visible player can send buffering, then pause, before it starts. In the eligible startup branch Sonexo retries once and then requests a gesture. An autoplay block can arrive before readiness, in which case the adapter remembers it until `onReady`. A subsequent playing event with unexpected silence also requests a gesture. See [youtube-playback.js L648–673](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/services/youtube-playback.js#L648-L673), [youtube-playback.js L775–804](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/services/youtube-playback.js#L775-L804) and [youtube-playback.js L835–855](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/services/youtube-playback.js#L835-L855).

For a frozen picture, inspect `run.lastTime`, `run.advanced` and `run.stall`. A forward change greater than 0.01 seconds clears the stall timer. Where monitoring is eligible, the deadline is 12 seconds before progress and 20 seconds after progress. Hidden iOS playback can suspend these checks. A stalled player and a rejected embed take different paths. See [youtube-playback.js L692–708](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/services/youtube-playback.js#L692-L708) and [youtube-playback.js L749–756](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/services/youtube-playback.js#L749-L756).

For a rejected embed, error 150 can enter `recover`. The function records tried IDs, disconnects the old callbacks, takes an unused candidate or expands the search once. Recovery requires an automatic selection that has yet to start and is neither paused nor blocked. The ceiling is **five total attempts**, including the first mount. Presentation transfers do not increment this count. Error 153 takes the identity failure path. See [youtube-playback.js L559–581](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/services/youtube-playback.js#L559-L581), [youtube-playback.js L872–892](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/services/youtube-playback.js#L872-L892) and the five-player assertion at [youtube-playback.test.mjs L1377–1389](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/tests/youtube-playback.test.mjs#L1377-L1389).

### Trace a switch away from the app

The browser and OS select the available presentation mechanism. Record the order of visibility, player state and PiP messages to distinguish these paths.

1. **iOS.** On hide, the adapter stores a time and clears stall monitoring. If native PiP or a qualifying native presentation is already active, the handler returns. A ready viewer still awaiting confirmation can get an 850 ms grace period. The timer checks whether the run still owns the page and whether native PiP arrived. An explicit pause or a return can cancel that timer. Follow [youtube-playback.js L1304–1344](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/services/youtube-playback.js#L1304-L1344) and [youtube-playback.test.mjs L1594–1611](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/tests/youtube-playback.test.mjs#L1594-L1611).
2. **Document PiP.** With continuous playback enabled and a qualifying desktop Chromium session, Sonexo requests a window and allows 500 ms for the handoff. A resolved window belongs only to the still-current request, run and video. Sonexo stores the active position and marks the PiP state before pausing the inline player. Even a synchronous pause event can now be recognized as part of the transfer. See [youtube-playback.js L1345–1355](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/services/youtube-playback.js#L1345-L1355) and [youtube-playback.js L1119–1148](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/services/youtube-playback.js#L1119-L1148).
3. **Return.** An automatic Document PiP session can close on return. If its original viewer survives and the window actually played, a position difference above 0.35 seconds triggers a seek. A smaller difference preserves the inline buffer. A new track in the window may require rebuilding the inline viewer instead. See [youtube-playback.js L1077–1117](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/services/youtube-playback.js#L1077-L1117).

### Where an external Next command goes

The browser path checks whether Sonexo owns the media metadata. It clears relative seek handlers once, registers available track controls and checks ownership again at invocation. Preview playback can also register transport actions. For streams, the provider retains play and pause. See [audio-session.js L40–78](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/audio-session.js#L40-L78).

The iOS YouTube bridge has another entry point. It checks that the trusted message came from the active iframe window and the expected origin. A started, unblocked, unfinished run can then click an enabled `nextAudio` or `prevAudio` button. The ordinary queue handler performs the move. Compare [youtube-playback.js L980–1003](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/services/youtube-playback.js#L980-L1003) and [youtube-playback.test.mjs L2586–2603](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/tests/youtube-playback.test.mjs#L2586-L2603).

The CarPlay snapshot is a separate operation. With a manual C queued after A, `upcoming` can return A and C while omitting past tracks. The event announcing active CarPlay playback can cancel a still-loading web request or pause the existing web player. See [carplay.js L47–70](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/carplay.js#L47-L70).

**Exercise.** A track finishes in native iOS PiP, Loop is off and the single-song queue has no successor. Can playback continue? Yes, if continuous playback and automatic video are enabled and `pipSuggestion` finds an eligible track. A one-item playlist with its own queue ID fails the single-song identity check. Inspect [player.js L8–16](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/player.js#L8-L16), [youtube-playback.js L1394–1397](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/services/youtube-playback.js#L1394-L1397) and [player.js L677–685](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/player.js#L677-L685).

<!-- chapter 18 | player | Playback and audio -->

## Reconstructing a volume adjustment

Set the slider to 70%. A provider exposes a relative volume control. A compatible preview can also expose audio samples to a local processor. Both read the same settings and apply them differently. The calculations in this section follow the updated player in [volume.js](https://github.com/sr3m/sonexo/blob/1e9efec9ff94ac03e8e6670dc96e0e5eaa459652/src/features/player/volume.js) and [loudness-processor.js](https://github.com/sr3m/sonexo/blob/1e9efec9ff94ac03e8e6670dc96e0e5eaa459652/src/features/player/loudness-processor.js).

### Calculate the provider command

Start with Normal, no saved correction and a new provider reporting 0.70. Step into `uniformVolume.ready` and follow the call to `settings`. The source combines a service name with an identifier. For a YouTube level callback, this includes the song ID and the resolved video ID.

```js
const target = -14
const trim = 0
const normal = -14
const factor = 10 ** (Math.min(6, target - normal + trim) / 20)
const raw = 0.70 * factor
```

Normal has a relative adjustment of 0 dB, so the factor is 1 and the player stays at 0.70. Choosing Quiet applies −4 dB, giving a command of about 0.44167. An integer slider can report 44%. These calculations predict the slider command. The loudness of the recording in LUFS remains unknown.

1. `apply` keeps zero at zero and bounds other commands to 0.01 through 1. Initial setup writes immediately. Changing the mode or a saved correction uses eight smoothstep values spaced 40 ms apart. The master slider responds immediately.
2. A revision counter invalidates an older ramp when the settings change again. Each asynchronous write rechecks the active object and revision before updating its cached value.
3. A readback is scheduled 380 ms after the last step. A nonfinite result or absolute error greater than 0.025 marks the output unavailable for adjustment. In the Quiet example, a return of 0.44 passes. A return of 0.70 fails.
4. A `WeakMap` stores the provider's base and last command after a write. On reuse, a difference below 0.011 between the command and the observed level lets Sonexo recover the base. Applying the Quiet adjustment to 0.44167 again would produce about 0.27868. Reusing 0.70 avoids this decay.

The readback and reuse thresholds answer different questions. An error of 0.018 can pass the first check yet exceed the second. When debugging a quantized provider, record both the last command and the level read at the next startup.

**Trace a YouTube fade.** With Normal, no saved correction and a master level of 70%, the video stays at 70 until the final half second. A 180-second video reaches 63 at 179.75 seconds and ends at 56. The next video starts at 56, reaches 63 at 75 ms and returns to 70 at 150 ms. The slider stays at 70% throughout. Moving the slider or changing the volume in the video sets a new listening level.

### Learn from adjustments without learning from fades

Suppose three distinct YouTube tracks have corrections of −2, −3 and +6 dB. A fourth track has no entry. The code selects up to nine recent corrections with the service prefix, sorts the values numerically, then takes the rounded median. The sorted values are −3, −2, +6. The new correction is −2 dB.

At Normal and a 0.70 base the new command is `0.70 × 10^(−2/20)`, approximately **0.55603**. The second song retains its own −3 dB trim. A service with no corrections starts at zero trim. See [volume.test.mjs L165–184](https://github.com/sr3m/sonexo/blob/1e9efec9ff94ac03e8e6670dc96e0e5eaa459652/tests/volume.test.mjs#L165-L184).

Pressing **+** on the fourth track starts from its inferred −2 and stores −1. Deleting and reinserting the key moves it to the newest position. The controller caps the map at 160 entries and each correction at ±6 dB. The master's adjustment path never adds a trim. See [volume.js L138–177](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/volume.js#L138-L177).

### Follow the preview signal sample by sample

1. **Prepare the element.** `previewMeter.prepare` starts with a per-deck base and relative factor. Analysis requires a usable 48 kHz audio context, worklet support and a compatible preview load. The loaded-data callback checks deck identity before attaching. If a cross-origin request fails before data arrives, the player can retry plain playback with a new token. See [preview-meter.js L6–25](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/preview-meter.js#L6-L25), [preview-meter.js L81–100](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/preview-meter.js#L81-L100) and [player.js L474–483](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/player.js#L474-L483).
2. **Connect the graph.** The media element feeds the worklet. Its output passes through a separate gain node to the destination. The worklet handles the correction while the gain node can follow the master and transition. On a processor error, the source reconnects to the gain node directly. See [preview-meter.js L53–80](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/preview-meter.js#L53-L80).
3. **Measure energy.** Each channel keeps filter history. Two recursive filter sections produce a weighted value `z`. Its square contributes to the meter. Stereo adds both powers. Mono contributes once even though both output channels receive audio. A second calculation examines four interpolated peak estimates and the original sample magnitude. See [loudness-processor.js L11–35](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/loudness-processor.js#L11-L35) and [loudness-processor.js L85–95](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/loudness-processor.js#L85-L95).
4. **Accumulate time.** At 48,000 frames per second, 4,800 frames form 100 ms. Four consecutive parts give a 400 ms mean. Each new part replaces the oldest, leaving 300 ms of overlap. A circular array retains up to 1,200 accepted block energies. Every fifth part can trigger a new estimate. See [loudness-processor.js L38–49](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/loudness-processor.js#L38-L49) and [loudness-processor.js L63–84](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/loudness-processor.js#L63-L84).
5. **Apply the gates.** Consider block energies 0.010, 0.010 and 0.0001. All exceed the absolute floor of about 0.000000117. Their mean is 0.0067. Dividing that by ten gives a relative floor of 0.00067. Only the first two blocks survive, so the gated mean is 0.010. The code converts it with `−0.691 + 10 log10(power)`, giving −20.691 LUFS.
6. **Choose a gain.** At Normal with no trim, the target exceeds this measurement by 6.691 dB. Sonexo updates the gated average every half second. Automatic boosts and caching require 27 accepted windows, about three seconds of continuous signal. A quiet lead-in after a long silence still has to meet this requirement. The final request including trim is bounded above by +6 dB, a factor near 1.995. Gain moves toward the request with time constants of 250 ms for a decrease and 550 ms for an increase.
7. **Protect the peak.** A peak of 0.80 and a ceiling of `10^(−1/20)` limit the requested factor to roughly 1.114, only +0.94 dB. A 128-frame delay provides about 2.67 ms of lookahead for rapid gain reduction. The current and previous 128-frame windows provide the peak for this calculation. The output uses the delayed original samples.

**Exercise.** Send a single peak through the processor after five seconds of a quiet tone. Compare `this.peak` with `this.windowPeak`, `this.previousPeak` and `this.gain`. The highest peak remains available for reporting. Once the peak leaves the two short windows, gain recovers gradually. The [volume tests](https://github.com/sr3m/sonexo/blob/1e9efec9ff94ac03e8e6670dc96e0e5eaa459652/tests/volume.test.mjs) check impulses at both ends of a window and a brief intersample burst.

### Run the playback checks

From the repository root, run the following tests. The fixtures simulate provider callbacks, clocks and browser state. They can reproduce event order without a live media account.

```sh
node --test tests/player.test.mjs
node --test tests/loop-motion.test.mjs
node --test tests/youtube-playback.test.mjs
node --test tests/volume.test.mjs
```

To isolate one race, run the test that simulates an absent final event. The name filter selects the fixture with the 239.9-second clock.

```sh
node --test \
  --test-name-pattern="missing final event" \
  tests/youtube-playback.test.mjs
```

Expect one matching test to pass. To inspect the sequence, place breakpoints at each call to `tick()` in that fixture and watch the list of recorded events. The first two polls leave the completion count at zero. The final group contributes exactly one.

For a device-only issue, collect a short sequence of actions with the platform, presentation mode, queue position, request token and player state. Check which callback first disagrees with the expected sequence. A simulated handoff cannot establish which native controls a particular device will display.

<!-- chapter 19 | persist | Storage and sharing -->

## Follow a heart from the phone to the profile

Tap the heart beside a search result. It changes appearance before the network confirms anything. On another device, the change can arrive later. To understand a missing like, follow the event through the UI, the in-memory profile, the pending batch and the server's stored row.

### 1. Check the click target

Search rows have a separate heart control. The click handler checks `data-search-like` before it processes row selection. It cancels a deferred click, clears the deferred Enter action, calls `myOrbit.toggle` and updates the pressed state of visible hearts. This explains why liking a result can leave the search open. See [search.js L334–352](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/search.js#L334-L352).

The orbit controller first checks that it has a song and an active profile. A guest gets the profile panel. For a signed-in user, `toggle` computes the desired boolean, encodes the track and asks the session to record a like. The local view refreshes only if recording succeeds. See [orbit.js L43–48](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/account/orbit.js#L43-L48) and [orbit.js L65–74](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/account/orbit.js#L65-L74).

Writing the desired value matters. If two requests both say `liked: true`, applying them in succession leaves a heart on. Two instructions to invert the current state would undo each other. Play and search counts use increments, so they need a separate way to recognize repeated delivery.

### 2. Replay the same event twice

The client gives each event an ID. The shared `applyOrbit` function checks the ID against a bounded history before touching counters. If the ID is already present, the function reports success without applying it again. On a fresh event it updates the matching row, moves it toward the front and retains the latest 64 IDs. See [orbit.js L3–36](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/orbit.js#L3-L36).

Save this as `replay.mjs` at the repository root and run `node replay.mjs`. It changes only an in-memory object.

```js
import {applyOrbit} from './src/core/orbit.js'
import {randomUUID} from 'node:crypto'
import assert from 'node:assert/strict'
const row = {}
const play = {
  key: 'aventura|obsesion',
  track: ['211280098', 'Obsesión'],
  kind: 'play', id: randomUUID()
}
assert.ok(applyOrbit(row, play))
assert.ok(applyOrbit(row, play))
assert.equal(row.orbit[0].plays, 1)
applyOrbit(row, {...play, id:randomUUID()})
assert.equal(row.orbit[0].plays, 2)
console.log(row.orbit[0])
```

The first two calls represent two deliveries of one play. Both return true. The intermediate assertion proves the counter is still one. The last call represents a second play with its own ID. The final row has `plays: 2`, `searches: 0` and `liked: false`.

**Boundary to remember.** This history protects recent deliveries. It is finite. After enough distinct events, a very old ID falls outside the window. Avoid describing the counter as globally unique over the lifetime of the account.

### 3. Separate storage from visibility

The reducer retains a liked record, a record with at least three combined plays and searches, or one of the first 160 remaining occasional records. A clear event keeps liked rows and resets their counts. It is possible for a record to survive storage and remain invisible as a planet. The ranking function applies its own admission rule. See [orbit.js L17–35](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/orbit.js#L17-L35) and [orbit.js L90–100](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/orbit.js#L90-L100).

For example, twelve searches and two plays keep the row in storage. Without a bookmark or like, the listener still needs nineteen more plays to reach 21. A heart admits the row immediately. Removing it can make the planet disappear while the two plays survive. Set breakpoints in the reducer and the ranker before diagnosing this as lost data.

### 4. Watch the outbox empty

`record` applies the event locally, appends it to the queue, writes a checkpoint to tab storage and updates the sync status. A visible tab ordinarily schedules a flush after 750 ms. A hidden page or a queue reaching sixteen events triggers a flush immediately. Page hiding and a return to online status also provide opportunities to flush. See [session.js L139–148](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/account/session.js#L139-L148) and [session.js L219–222](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/account/session.js#L219-L222).

Now follow one batch through [session.js L82–109](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/account/session.js#L82-L109).

1. Wait for any current write to finish. Take a snapshot of pending preference changes. Events go first.
2. Copy up to sixteen events into a batch. The request sends the event array, profile name and batch key. It retains the same event IDs across attempts.
3. For an HTTP 409 or 503 the event loop can retry after 400, 1,200 and 3,000 ms. These are additional waits. With immediate failures the last attempt starts about 4.6 seconds after the first. Real requests add their own durations.
4. After success, remove only the acknowledged prefix and checkpoint the remainder. Replace the local orbit with the server response. Replay any events that arrived while the request was running.

Suppose play A is in flight when the listener likes B. The response to A cannot include B yet. Replaying the remainder preserves B in the UI until the next response acknowledges it. If the tab reloads before then, `recover` checks the session's batch key and ignores IDs the server has already seen. See [session.js L45–62](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/account/session.js#L45-L62).

The server authenticates the session, checks the name and supplied batch key, accepts up to sixteen events, and can acknowledge a batch made entirely of known IDs without writing again. A fresh batch uses the same reducer as the browser. The store write carries the previous entity tag so that a concurrent write can be detected. See [profiles.js L368–389](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/server/profiles.js#L368-L389).

**Diagnostic.** A heart can be visible while the profile panel says “Saving…”. Wait for “Synced” before comparing a second device. For a local test, record the event count, the status code and the change in the play counter. Keep account credentials, cookies and complete request bodies out of diagnostic logs.

<!-- chapter 20 | persist | Storage and sharing -->

## Resolve two edits without losing a playlist

Changing the theme and editing a playlist update named preferences. These write the replacement value for a key. A play event, by contrast, expresses a change to an existing count. The two forms of data need different conflict handling.

### 1. Find the owner of a setting

Read [storage.js L1–22](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/storage.js#L1-L22) alongside [session.js L3–9](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/account/session.js#L3-L9). The same call to `save` can take three routes.

- **Guest or shared chart data.** The browser uses a local key with the `sonexo.v1.` prefix. The chart is a special case even for a signed-in user.
- **Signed-in, synchronized key.** The session stages a preference. Examples include `theme`, `weights`, `saved`, `galaxies` and `playlists`. The server checks an independent set of permitted keys.
- **Signed-in, device or tab setting.** The prefix includes the profile name. `volumeMode`, `volumeTrims` and `lyricOffsets` use local storage. Many other unsynchronized keys, including `recentSearches`, use session storage.

This gives a concrete explanation for a common report. A theme follows the account to a second phone while that phone retains its own volume corrections. Inspect the storage branch before investigating the connection.

### 2. Detect a collision at revision 7

Both devices have read revision 7. The saved theme is dark and the playlist contains tracks A and B. The laptop chooses a different theme. The phone appends C to the playlist. Each change is copied with `structuredClone` and staged in a map. Repeated edits to one key replace its pending entry. The ordinary preference timer is 850 ms. See [session.js L204–207](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/account/session.js#L204-L207).

1. The laptop submits its theme at revision 7. The server checks the name and revision, applies the permitted fields and increments the revision to 8. The store must also accept the prior entity tag.
2. The phone submits `playlists` based on revision 7. The stored revision is now 8. The server returns 409 before merging the stale request.
3. The phone reads the latest row. It verifies the account name and batch key. For each key it intended to change, it compares the latest value with the old baseline using `JSON.stringify`.
4. Only the theme changed remotely. The server's `playlists` value still matches the phone's baseline. The phone adopts the refreshed baseline, keeps its orbit and retries the playlist at revision 8. If accepted, the new revision is 9.

Follow the server at [profiles.js L424–435](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/server/profiles.js#L424-L435) and the client at [session.js L109–137](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/account/session.js#L109-L137).

### 3. Change one fact and predict the result

This time the laptop renames one playlist and the phone edits a different playlist. Both updates touch the same outer key, `playlists`. The serialized baseline differs, so the client reports a conflict and stops the automatic retry. There is no per-playlist merge inside that key.

**Another race.** Suppose the phone edits the same key a second time while its first request is in flight. The result handler deletes a pending value only when `pending.get(k) === v`. A newer object has a different identity and stays pending. If the first write succeeded, the last check in `flush` can start another write. This protects edits made after the snapshot.

**Change exercise.** If a future setting must sync, trace both allowlists, the default read, the save call and the conflict behavior. Decide what happens when an old client lacks the key. Test two devices changing different keys and two devices changing the same key. A local server keeps users in a process-local map, so restarting it erases that fixture. See [server.mjs L45–59](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/server.mjs#L45-L59) and [profiles.js L14–17](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/server/profiles.js#L14-L17).

<!-- chapter 21 | persist | Storage and sharing -->

## Open a shared map without taking over a newer view

Saving a map freezes a small selection of relationships. Following a public link reconstructs that selection in the receiving browser. Work through a single edge to see exactly which information survives.

### 1. Encode the center and the first ring

At [galaxies.js L47–55](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/library/galaxies.js#L47-L55), `connections(v)` takes up to eight direct track records when the requested song is the ordinary map center. If the listener shares the playing song while exploring another map, the function can compute related tracks for the requested item instead.

A bundled song occupies two fields, the album ID and exact track name. An external track uses eight, including artist, album, year, optional artwork information, a store identifier and up to four genres. The validator treats the two forms differently. For a two-field reference it must find the exact track in a known seed album. See [galaxies.js L4–20](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/library/galaxies.js#L4-L20).

The six edge fields are an encoded track, a scaled integer score, an origin flag, star eligibility, a list of recognized criteria and the link flag. Here is a synthetic edge with a bundled track as the destination.

```js
[
  ['211280098', 'Obsesión'],
  18346,
  false,
  true,
  ['genre'],
  true
]
```

For a raw example score of 18.3456, clamping to the interval from zero to 24 changes nothing. Multiplication by 1,000 gives 18,345.6. Rounding produces 18,346. The receiver divides by 1,000 to recover 18.346. The example loses 0.0004 score units. This conversion preserves the saved score to the nearest thousandth. The other fields carry separate decisions. The example illustrates the format and makes no claim about a real pair.

### 2. Separate the link from the preview card

`link` takes the map and a bounded layout, chooses an allowed accent color and calls `publish`. The browser sends JSON without profile credentials, checks the returned short ID and builds a URL on its own origin. See [galaxies.js L63–84](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/library/galaxies.js#L63-L84).

The server recognizes a map array, a map with a preview card or a shared orbit. The orbit format can carry songs, albums, view, alias and points. The optional points describe the small preview geometry. The map and orbit validators reflect distinct data models. See [galaxy-links.js L52–63](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/server/galaxy-links.js#L52-L63) and [orbit-data.js L13–30](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/share/orbit-data.js#L13-L30).

The server derives an identifier from the serialized data. Existing identical content can reuse a record. A conflicting stored value produces an error. If creation races with another request, the handler re-reads the value before deciding whether the operation succeeded. See [galaxy-links.js L114–125](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/server/galaxy-links.js#L114-L125).

### 3. Reconstruct the receiving view

1. `fromShortLink` captures a visit ticket, the current render ID and the playback request. A cold launch can use matching embedded JSON. An already-open tab can fetch the short code instead.
2. After the read, `current()` requires the same ticket and generations, closed overlays, no active search text and no orbit flight. A shared orbit waits for flight resources and then checks again.
3. For a song map, `open` validates the array, decodes each track and calls `match`. The object spread supplies current comparison details. Stored score, flags and criteria then override the corresponding fields. This order matters when local evidence has changed.
4. `go` receives the decoded edges as an explicit selection. On initial restoration, `open` leaves service selection to the surrounding startup flow.

See [galaxies.js L85–130](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/library/galaxies.js#L85-L130) and [navigation.js L24–33](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/navigation.js#L24-L33).

**Experiment.** Copy a saved edge in a test fixture and set its integer score to 24,001. The map validator rejects it. Restore 18,346 and change the fifth element from an array to a string. The validator rejects that too. A plausible score is only one part of the stored contract. The precise checks are at [galaxies.js L56–62](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/library/galaxies.js#L56-L62).

<!-- chapter 22 | native | iPhone and CarPlay -->

## Cross the boundary between Swift and JavaScript

A user chooses a song in the offline catalog on an iPhone. A web search opens with the title already filled in. A separate CarPlay screen later asks for the current songs. The two actions travel in different directions. Trace the values crossing the boundary to decide where to fix a problem.

### 1. Deliver a shortcut after the map becomes ready

Start at [MapController.swift L157–185](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/ios/Sonexo/MapController.swift#L157-L185). `perform` saves one pending pair, the shortcut and its term. If the map previously failed, a search or orbit action can trigger a reload. `runPending` waits for a visible window and for any presented controller to leave. There is one pending slot. A newer shortcut can replace the earlier pair while the view is still loading.

The catalog branch presents a SwiftUI view. Selecting an entry dismisses that view and submits a new search action with the chosen text. The share branch sends the public homepage. Search and orbit actions reach `runAction` only when the controller is ready.

Inspect [MapController.swift L309–322](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/ios/Sonexo/MapController.swift#L309-L322). The controller checks the current page, cancels the previous loading task and calls `callAsyncJavaScript`. The arguments dictionary carries `action` and `term` separately from the script text. The completion checks cancellation before revealing the map. A false result or a failed call can display the failure cover.

### 2. Step through the readiness handshake

The JavaScript runs in the page's top frame. A committed navigation can still be parsing HTML, and the account read can outlast `DOMContentLoaded`. The bridge checks that the History, Mobile Search and Saved handlers have been installed. If needed, it observes the map's node container and sets a 15-second timeout. Both completion paths disconnect the observer and clear the timer. After waiting, it tests readiness again. See [MapActions.js L1–25](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/ios/Sonexo/MapActions.js#L1-L25).

For a search carrying text, the bridge leaves an artist or genre view, activates mobile search, writes the input value and dispatches a bubbling input event. That last action starts the regular search controller. Merely assigning an input's value would leave Sonexo waiting for a change event. See [MapActions.js L26–40](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/ios/Sonexo/MapActions.js#L26-L40) and [search.js L358–364](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/search.js#L358-L364).

**Breakpoint sequence.** Start with `pending` in Swift. Next inspect the Boolean returned by `ready()` in JavaScript. Finally inspect `query.value` at the search input handler. If the term reaches the field but no local results appear, check the event dispatch and the active mode. If the field never opens, check the pending shortcut, the URL and the readiness wait.

### 3. Trace one press of Next

`makeWebView` enables inline playback and PiP. It injects the bundled presentation script at document start with frame access enabled. The injected script has its own checks for a direct YouTube embed and a matching Sonexo parent. Its work starts in the frame that owns the video. See [MapController.swift L94–104](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/ios/Sonexo/MapController.swift#L94-L104) and [PictureInPicture.js L1–25](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/ios/Sonexo/PictureInPicture.js#L1-L25).

1. A trusted video playing event reaches the frame handler. Where the system exposes Media Session, the handler clears the seek actions and requests previous-track and next-track actions. Unsupported actions are caught individually.
2. A Next action posts the string `sonexo:track:next` to the expected parent origin. PiP entry and exit have their own messages. See [PictureInPicture.js L27–45](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/ios/Sonexo/PictureInPicture.js#L27-L45).
3. The parent checks the active player frame, origin, platform and event before using the request. A track command also needs a started, unblocked playback attempt that has not ended.
4. The handler resolves the actual Next button and clicks it only if enabled. If the Sonexo queue has no enabled direction, this path cannot manufacture a new item. See [youtube-playback.js L978–994](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/services/youtube-playback.js#L978-L994).

**Why the app and a web tab can differ.** The native controller installs its bundled script when it creates the web view. Opening the public page in Safari does not instantiate that controller. A web deployment can update the parent receiver, while a change inside the bundled script still requires a new native build. Availability of the system control and continued playback also depend on the environment and provider.

<!-- chapter 23 | native | iPhone and CarPlay -->

## Reconstruct the CarPlay queue

Suppose the phone has a long queue and CarPlay shows only part of it. The interface copies a bounded list of labels and identifiers, resolves playable songs, then fills a new native queue. Count the rows at each boundary.

### 1. Take a snapshot on request

The native controller checks readiness, the car session and the page URL. It increments `carRequest`, captures a ticket and dispatches a custom event in the page. A JavaScript listener fills `detail.snapshot` synchronously. The caller serializes it immediately afterward. If a future implementation waits for a provider inside this listener, the synchronous caller can receive null before the provider finishes. See [MapController.swift L211–225](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/ios/Sonexo/MapController.swift#L211-L225).

The web bridge builds three lists. The map takes the current root and eligible direct rows, interleaving tracks from different nodes. My Orbit takes ranked personal items. The queue includes the current song and upcoming entries. Imported YouTube rows are filtered, and a temporary visitor's orbit cannot supply the owner's queue. See [carplay.js L3–45](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/carplay.js#L3-L45) and [carplay.js L47–60](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/carplay.js#L47-L60).

For a concrete example, let the queue be A, B, C, D with B playing. If the stored position identifies B and no manual next track is pending, the queue snapshot can contain B, C and D. If the user explicitly reserves X, the queue branch yields B and X when both are eligible. If the position no longer matches the current song, the conservative fallback contains B alone. A previous song does not become part of the upcoming list.

### 2. Validate the data in Swift

When JavaScript returns, Swift compares the ticket with the latest request, checks the session and decodes the JSON. `CarSnapshot.decode` limits the encoded data to 300,000 bytes and each of its three arrays to 40 songs. Each row needs acceptable labels. A store ID is optional, but a present ID must satisfy the expected numeric form. A bad row fails the snapshot validation. See [CarLibrary.swift L4–31](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/ios/Sonexo/CarLibrary.swift#L4-L31).

The client compares the new snapshot with the previous one before publishing an update. Persistence across launches depends on the **Remember** preference. An empty snapshot or a disabled preference can remove the disk copy. See [CarLibrary.swift L49–84](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/ios/Sonexo/CarLibrary.swift#L49-L84). A session change on the web side also sends a clear message, which the phone handles through a separate channel. See [session.js L38–44](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/account/session.js#L38-L44) and [MapController.swift L10–18](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/ios/Sonexo/MapController.swift#L10-L18).

### 3. Resolve just enough to start

Follow the MusicKit path in [CarMusic.swift L41–66](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/ios/Sonexo/CarMusic.swift#L41-L66). After permission and index checks, the selection takes at most twenty rows starting at the chosen position. With 35 eligible rows and a zero-based start index of 27, eight rows remain. At index 4, the twenty-row limit applies.

The resolver checks downloaded library content first. It can then check catalog playback eligibility, resolve known song IDs together, inspect bundled album information or spend a limited title-and-artist search. The result must pass the match check. See [CarMusic.swift L109–146](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/ios/Sonexo/CarMusic.swift#L109-L146).

The first successful selection starts alone. A second task visits the rest, skipping failed lookups and duplicate MusicKit IDs. If playback begins quickly and the next track appears slightly later, inspect the filling task before changing the snapshot size.

### 4. Follow a failed replacement

`start` saves the previous queue, current entry, elapsed time and playing state. It then replaces the queue and awaits playback. On failure it stops the candidate, restores the previous queue and attempts to resume the previous item when appropriate. A deferred assignment clears the `starting` flag on either exit. See [CarMusic.swift L76–100](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/ios/Sonexo/CarMusic.swift#L76-L100).

The web side also handles a CarPlay playback signal. It invalidates pending service work and either stops an in-progress load or pauses the active stream. Examine [carplay.js L61–70](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/carplay.js#L61-L70) when two sources appear to compete for audio.

**Device check.** With a three-song test queue and the vehicle stationary or a simulator connected, start from the middle. Check the first native entry, inspect the number of appended entries, then exercise pause and Next. Repeat after a profile change. These are integration steps. A passing JavaScript fixture alone cannot show which controls a particular head unit presents.

<!-- chapter 24 | lab | Practice and verification -->

## Make a small change and prove what it affects

A useful first contribution is to change how many ordinary music results appear on the first page. This experiment changes no scoring weights or provider limits. Work in the separate local checkout from the build chapter.

### 1. Define the observable result

Use a test fixture with 45 distinct, matching recordings from different artists. Avoid a query that inserts a featured artist card. The ordinary music view starts with 20 rows. Pressing **Show more** twice should produce counts of 40 and 45. After the last press the button disappears.

The candidate list, rendered rows and external request limits are three different counts. The browser can display the same top rows even when an API response adds more candidates. Use `all.length`, `options.length` and `matches` separately in the paused scope.

### 2. Predict the effect of a one-line edit

Create a local branch for the experiment if you want to keep the change. At [search.js L1–3](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/search.js#L1-L3), change only `searchPageSize` from 20 to 12. Leave `recentSearchLimit` at 10. Reload the development page. Set two breakpoints in `display`, one where it computes `count` and one inside the button handler. See [search.js L65–82](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/search.js#L65-L82) and [search.js L94–110](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/search.js#L94-L110).

- Initial render gives 12 rows with 33 remaining.
- The first click appends rows 12 through 23, using zero-based indices. There are now 24 visible and 21 remaining.
- The next click appends twelve more. The visible count reaches 36, leaving nine.
- The final slice stops at the end of the list. It adds nine, giving 45. Scroll targets still refer to the first appended row.

What if a remote refresh arrives while 24 are visible? The count uses the larger of page size and the old visible length, then caps it at the size of the new list. A new list of 60 retains 24 visible rows. A list of 18 shrinks to 18. A different search job starts from the new page size. Network mode takes its own branch and uses all rows.

### 3. Write a prediction before testing the UI

The following standalone exercise mirrors the count expression. Save it as `count.mjs` and run `node count.mjs`. A successful run exits quietly. It demonstrates the arithmetic. The application still needs a UI check for button removal, scroll position and focus.

```js
import assert from 'node:assert/strict'
function count(total, visible, refresh) {
  const page = 12
  return Math.min(total,
    Math.max(page, refresh ? visible : 0))
}
assert.equal(count(45, 0, false), 12)
assert.equal(count(60, 24, true), 24)
assert.equal(count(18, 24, true), 18)
assert.equal(count(60, 24, false), 12)
```

Now inspect what the expression leaves out. `display` captures the current highlighted ID before replacing the rows, and attempts to restore it after the refresh. Test one case where the selected row moves but stays visible and one where it disappears. An index-only check could pass while the highlighted recording changes.

### 4. Separate a local experiment from a release

Run the nearby tests, inspect the diff and check unrelated behavior. The search controller shares one display function across several modes. A change to a seemingly generic limit can affect the chart even though the score calculation is untouched.

```sh
node --test tests/network-search.test.mjs \
  tests/playlist-import.test.mjs
git diff -- src/features/search/search.js
```

Check the ordinary search, chart, artist view, playlist prompt and keyboard flow. Try a query with no results and a query whose remote response arrives after another search. Once the effect is clear, return the test value to 20 unless the product requirement actually changed. This chapter describes a local exercise. The documented snapshot retains its original value.

<!-- chapter 25 | lab | Practice and verification -->

## Verification notes and troubleshooting

The source walkthroughs use revision **34b544f**. The exercises distinguish local calculations from provider availability, on-device behavior and historical performance measurements.

### What was checked

Running `node scripts/evaluate-affinity.mjs` reproduced all four reported recovery counts. Hiding the tempo yielded 450 matching results out of 1,635. Hiding a single seed descriptor yielded 608 out of 1,825. These ratios measure recovery of withheld labels. They do not measure listener satisfaction.

The isolated catalog example returned the edition ID `211280098:obsesion`, 133 BPM and a score of 555.1. The replay example counted two distinct plays across three deliveries. The playlist fixture produced two unique rows from three inputs. The affinity exercise and numerical map examples were checked against the corresponding local code.

For this edition, `npm run build` produced 58 files and `npm test` passed **1,308 tests** in the complete application snapshot under Node.js 26.15.1, including the shared-orbit image tests. The shorter selection below contains 537 tests. The separate workshop exercises use their own fixtures. Their results are outside that count.

The local performance check measured four runs per screen size with simulated latency and CPU throttling. Its 75th-percentile largest contentful paint was 1,688 ms on desktop, 1,644 ms on mobile and 1,640 ms on tablet. The corresponding interaction measurements were 424, 448 and 304 ms. All three exceeded the project's local budgets of 1,250 and 160 ms. First paint and layout shift stayed within their budgets. These are local observations from the documented application snapshot. They do not establish a regression or a production percentile. Repeat the same fixture on comparable hardware before attributing a difference to a code change. Real provider sessions, CarPlay and physical iPhones need separate checks.

To reproduce the focused selection in a complete checkout on the project's supported runtime, run this command from the root.

```sh
node --test tests/music.test.mjs \
  tests/network-search.test.mjs \
  tests/song-discovery.test.mjs \
  tests/playlist-import.test.mjs \
  tests/playlist-affinity.test.mjs \
  tests/affinity-evidence.test.mjs \
  tests/leader-affinity.test.mjs \
  tests/lyric-map.test.mjs \
  tests/orbit-flight.test.mjs \
  tests/3d.test.mjs \
  tests/idle-orbit.test.mjs \
  tests/gestures.test.mjs \
  tests/map-expansion.test.mjs \
  tests/orbit.test.mjs \
  tests/motion-budget.test.mjs \
  tests/player.test.mjs \
  tests/youtube-playback.test.mjs \
  tests/loop-motion.test.mjs \
  tests/volume.test.mjs \
  tests/galaxy-reload.test.mjs \
  tests/versioning.test.mjs \
  tests/genre-lookup.test.mjs
```

### Find the earliest wrong value

**The correct result appears and then disappears.** Compare the search job and hidden state after the await. If the result was accepted, inspect the next order calculation and the selected row ID. If only the star moved, follow the background comparison batch.

**The map looks correct but the wrong song plays.** Compare the map center, queue position, explicit next item, current sample and active provider. Inspect the transition that confirms playback. A changing cover alone does not establish a successful start.

**The phone shows fewer planets.** Check admission, grouping and visibility in that order. A stored activity can fall below the admission threshold. A group can represent multiple recordings. A distant planet can also be present but hidden by the renderer.

**A change survives reload on one device only.** Look up the key in the sync set. For an event, inspect the outstanding count and last response status. For a preference, compare its baseline with the latest revision. An unsynchronized volume correction is expected to stay on that device.

**The guide and a running build disagree.** Check the app's revision first, then the source link's commit. A live branch, a published version and a cached page can refer to different bytes. Continue with the field reference for deployment procedures and the code index for function declarations.

<!-- chapter F01 | feature | Change Sonexo in a local branch -->

## Take a keyboard feature from idea to failing test

Suppose you have 20 results on the screen and want to reach the sixteenth with one hand on the keyboard. Pressing Down sixteen times works. What would have to change for four taps of Page Down to get you there?

You will add that behavior to a **separate local copy of Sonexo**. The downloadable source kit includes the finished patch and tests in `examples/feature`. The shortcut is an exercise. The original revision leaves those two keys to the browser. You can type the changes by hand or inspect the patch and apply it once. Either path ends with the same working files.

### Decide what a key should do

Imagine the result list has twelve entries. The user sees rows 1 through 12. JavaScript stores them at positions 0 through 11. Sonexo also uses `-1` to mean that no row is highlighted. The first key must handle that value before trying to move five positions.

| Highlight before the key | Page Down | Page Up |
| --- | --- | --- |
| None | First row | Last row |
| Row 1 | Row 6 | Row 1 |
| Row 7 | Row 12 | Row 2 |
| Row 12 | Row 12 | Row 7 |
| Closed or empty list | Leave to browser | Leave to browser |

Choose one behavior for the ends of the list. Here a jump stops at the nearest end. Pressing an arrow still wraps around. A five-row step is a design decision for this exercise. It stays constant when type size or window height changes. Reading the height of every row would solve a different problem, moving by one visible viewport.

**Predict the result.** With 45 available entries and only 20 loaded, press Page Up as the first key. Which result should receive the highlight? The last loaded row is 20. An attempt to highlight row 45 would ask the browser to scroll to a button that has yet to be created.

### Create the lab without disturbing your usual project

These commands assume a macOS or Linux terminal. Start in the extracted manual directory containing `examples`. Run the commands in the same terminal so that `lab` keeps its value. If you already have a folder named `sonexo-jump-lab` alongside the manual, choose a fresh name in both directory commands.

```sh
lab="$PWD/examples/feature"
ls "$lab"
cd ..
git clone https://github.com/sr3m/sonexo.git sonexo-jump-lab
cd sonexo-jump-lab
git switch -c lab/search-jump 34b544fbee7715351776eaca4b1c2310545c5908
git status --short --branch
node --version
```

The first line saves an absolute path to your test materials. Double quotes keep a path containing spaces together. The clone creates a separate working tree. The switch creates a local branch at the revision used by the examples. Check that the branch line reports `lab/search-jump` and there are no changed files below it. You can return to this point without touching your usual checkout.

Use Node.js 26.x for the application, as declared in [package.json L5–18](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/package.json#L5-L18). Install the dependencies in this fresh checkout with `npm ci`. The installation uses the lockfile. The focused Node tests below only need built-in modules and Sonexo's source files, so you can start with them if you are waiting for application dependencies.

### Find the smallest place to make the change

Open [index.html L155–180](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/index.html#L155-L180). The search field has `id="query"` and `role="combobox"`. Its `aria-controls="matches"` points to the list, which has `role="listbox"`. The field owns the keyboard. The list displays the effects. Follow those IDs to [search.js L1–3](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/search.js#L1-L3).

```js
const query=$('query'),
      results=$('results'),
      matches=$('matches');
```

The commas allow one declaration to establish three bindings. The dollar sign is an ordinary JavaScript identifier here. Look at [build.mjs L271–275](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/build.mjs#L271-L275) to find the definition that delegates to `document.getElementById`. Calling `$('query')` returns the input element. Calling `$('matches')` returns the container that receives new result buttons. A different browser project may define the same symbol differently.

Search for `query.onkeydown` at [search.js L363–380](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/search.js#L363-L380). That handler already understands arrows and Enter. A separate listener on the document handles the slash key and other global commands. It checks the event target and skips ordinary typing in inputs. See [main.js L29–45](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/main.js#L29-L45). Put the new behavior in the handler that already receives events in the search field. That keeps the same keys available elsewhere, for instance while a reader is scrolling lyrics.

To locate the same code from the terminal, use Git's search command.

```sh
git grep -n 'query.onkeydown' -- src
git grep -n 'function highlight(' -- src
git grep -n 'enterAfterSearch' -- src/features/search
```

The number next to a match is its source line. The `--` ends command options and introduces a file or folder filter. These searches reveal the existing event entry point, the function that paints a selection and a delayed action left behind by Enter. Write down all three before changing anything.

### Make the missing behavior visible

Run the exercises' test file from the repository root. It reads files relative to your working directory, even though the tests themselves live in the separate manual folder. Review the test first and run it against a trusted checkout. It executes the project's JavaScript in a small test environment.

```sh
node --test "$lab/search-jump.test.mjs"
```

On the original revision, six tests fail and three pass. That is a useful starting point. Read the failure whose name begins with **Page Down starts at zero**. The test expects the handler to consume Page Down and receives `false`. Nobody has claimed the key. The checks for ordinary arrows, ignored combinations, and closed or empty lists already pass. Keep them green as you add the feature.

Here is the heart of the first check, taken from the supplied test.

```js
assert.equal(key('PageDown'), true);
assert.equal(api.state().index, 0);
assert.equal(key('PageDown'), true);
assert.equal(api.state().index, 5);
```

The helper `key` calls the actual handler with a small event object. Its return value reports whether the handler called `preventDefault()`. The helper `state` returns the controller's current values. It is a test-only view into the variables. It adds no new properties to the screen or the application's public interface.

An error about a missing `src/shared/ui.js` indicates a setup problem. Run `pwd` and `ls src/shared/ui.js`. If the test file itself cannot be found, inspect `echo "$lab"`. A new terminal starts without that shell variable. Set it again to the absolute path of the kit's feature directory.

### Choose how to work through the patch

For practice, type the changes in the next two chapters and use the patch for comparison. To start with the finished implementation instead, inspect it and apply it once.

```sh
cat "$lab/search-jump.patch"
git apply --check "$lab/search-jump.patch"
git apply "$lab/search-jump.patch"
git diff --stat
```

The check verifies that the original lines are where the patch expects them. The next command writes the changes. A new file name appears after each `diff --git` header. Lines beginning with a plus sign show insertions. Neither the prefix nor the line counts in the header belong in a JavaScript file.

If the check fails, inspect `git status --short` and `git rev-parse --short HEAD`. Common explanations include a different revision or edits already in place. Leave those files intact and compare with a fresh clone. A patch can fail simply because the intended result is already present.

<!-- chapter F02 | feature | Change Sonexo in a local branch -->

## Turn a key into a valid result index

You have a precise behavior and a failing test. Start with the part you can calculate on paper. A key, a starting index and a list length should be enough to decide which position to highlight. Giving this calculation its own function also lets you test it before any buttons exist.

### Read the existing selection code first

At [search.js L121–133](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/search.js#L121-L133), the existing `highlight` function stores the previous index, updates the active descendant of the input, clears the old row's style and marks the next row. Its index calculation is worth isolating.

```js
index=(n+options.length)%options.length;
```

The `%` operator computes a remainder. When the length is 12 and an arrow asks for 12, the expression evaluates to `24 % 12`, which is 0. An arrow asking for `-1` gets `11 % 12`, which is 11. That gives arrows a circular path.

For a five-row jump from index 9 the requested index is 14. Handing 14 directly to the function would give `26 % 12`, or 2. The user would suddenly be near the top again. You can keep the existing behavior for arrows and give the jump a different boundary by limiting the value before calling `highlight`.

Find the existing helper at [ui.js L1–4](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/shared/ui.js#L1-L4). The essential expression is short enough to experiment with in a blank browser console.

```js
const clamp = (n, lo, hi) =>
  Math.max(lo, Math.min(hi, n))

console.log(clamp(14, 0, 11))
console.log(clamp(-3, 0, 11))
console.log(clamp(6, 0, 11))
```

Read the innermost pair of parentheses first. For 14, the smaller of 11 and 14 is 11. The larger of 0 and 11 is 11. For a negative request the inner expression can return a negative number and the outer one raises it to 0. An in-range value survives both comparisons. The console prints 11, 0 and 6, in order.

The project's helper is called `limit`. The temporary name `clamp` keeps your console experiment independent of the application. A browser console on a running page normally cannot resolve Sonexo's private `limit` binding until you pause in the right scope.

### Insert the calculation

In `src/features/search/search.js`, find the assignment to `query.onkeydown`. Insert this function immediately above it. If you applied the patch already, locate the new function and follow it line by line.

```js
function searchJumpTarget(key,from,size){
 if(size===0)return -1;
 if(key!=='PageDown'&&key!=='PageUp')return -1;
 const down=key==='PageDown';
 if(from<0)return down?0:size-1;
 return limit(from+(down?5:-5),0,size-1);
}
```

1. **Reject an empty list.** When `size` is zero there is no valid index. The range from 0 to `size-1` would be inverted. Returning early prevents the calculation from inventing a row.
2. **Reject other keys.** The operator `!==` means strictly unequal. The two comparisons are joined by `&&`, so a key must differ from both allowed names to be rejected. Try replacing `&&` with `||` on paper. Even Page Down differs from Page Up, so that change would reject every key.
3. **Record direction.** The expression `key==='PageDown'` returns a Boolean. After the preceding checks, a false value can only mean Page Up.
4. **Handle the first jump.** In `down?0:size-1`, the expression before the question mark is the condition. The two remaining expressions are alternatives. The first Page Down selects index 0 and the first Page Up selects the last index.
5. **Move five rows.** The inner parentheses keep the direction choice together. Add 5 or subtract 5 from `from`, then restrict the result to the loaded range. A one-row list has identical lower and upper bounds. Both jumps stay at 0.

**Exercise.** In a fresh console paste the helper below and then the full function above. If you started the earlier experiment, you can keep the existing `clamp` definition and use `const limit = clamp` instead.

```js
const limit = (n, lo, hi) =>
  Math.max(lo, Math.min(hi, n))
```

Run a table of inputs as a single expression.

```js
console.table([-1, 0, 4, 9, 11].map(from => ({
  from,
  next: searchJumpTarget('PageDown', from, 12),
  previous: searchJumpTarget('PageUp', from, 12)
})))
```

The arrow function returns an object per index. Parentheses around the object tell JavaScript that the braces contain a value. Without the parentheses, an arrow followed by a brace starts a function body. The shorthand property `from` means `from: from`. Predict the two output columns for the middle row before checking them.

**Answer.** Starting from 4 gives 9 and 0. Subtracting 5 produces a requested index of `-1`. This time the function returns 0. The same number has two roles in this chapter. An initial `from` of `-1` means no selection, while a calculated request of `-1` means we tried to move above the first row.

### Trace the code that loads your helper

The browser downloads a built script. Adding a function to an existing source file works because that file already appears in the list in [build.mjs L34–42](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/build.mjs#L34-L42) and [build.mjs L99–105](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/build.mjs#L99-L105). The UI helpers occur before search. The bundle builder reads each file and puts the code in sequence, with comments naming the source files. See [build.mjs L205–209](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/build.mjs#L205-L209).

The surrounding asynchronous function in [build.mjs L261–275](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/build.mjs#L261-L275) and [build.mjs L283–289](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/build.mjs#L283-L289) gives the assembled pieces a shared scope. The function declaration establishes a name in that scope. Its body runs later when a pressed key calls it. This explains two different failures a developer might see.

- If you put the new function in a file that the build never includes, the handler can exist and still fail at the first call.
- If another file declares an incompatible binding with the same name, assembling the scripts can produce a syntax error before the page starts.

Use `git grep -n searchJumpTarget -- src` to inspect the declaration and its uses. On the hand-typed path you should have only the declaration at this point. The test named **Page jumps clamp** should now pass when you run the focused test file again. The shortcut still needs a caller.

<!-- chapter F03 | feature | Change Sonexo in a local branch -->

## Wire the shortcut to the real combobox

The helper has no idea whether the user is typing in a field, editing text with a modifier or looking at an old list. The event handler owns that information. This is where you decide whether Sonexo may act on a key.

### Put the guard in the right place

The original handler starts with these two lines from [search.js L366–369](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/search.js#L366-L369).

```js
query.onkeydown=ev=>{
 if(ev.isComposing)return;
```

Immediately after those lines and before the existing arrow-key condition, insert the following block. Keep the original arrow and Enter branches and the closing braces of the handler.

```js
 if(!results.hidden&&!ev.defaultPrevented&&
    !ev.ctrlKey&&!ev.metaKey&&!ev.shiftKey&&!ev.altKey){
  const target=searchJumpTarget(
    ev.key, index, options.length
  );
  if(target>=0){
   ev.preventDefault();
   enterAfterSearch=false;
   highlight(target);
   return;
  }
 }
```

Read each negative condition as one reason to leave the key alone. The existing `isComposing` guard lets an input method finish building a character. A hidden panel may still have old options in memory. A previous event listener may already have claimed the key. The modifier flags let combinations involving Control, Command, Shift or Alt pass this new branch untouched.

The `&&` operator evaluates from left to right and stops at the first false condition. A closed list therefore avoids even the target calculation. When an ordinary letter reaches the helper, the helper returns `-1`. The existing handler continues and the browser can insert the letter.

Notice the test `target>=0`. A tempting shortcut is `if(target)`. It reverses two important cases because 0 is falsy and `-1` is truthy. The first Page Down would be ignored while an unrelated key could be captured. The symptom might be an input that stops accepting text, far from the feature you thought you were testing.

**Try it locally.** Replace the condition with `if(target)` in the exercise copy only. Run the focused tests. The first Page Down can no longer select row 1. Restore the original comparison and run the tests again. Introducing one known defect helps you understand whether a test actually guards the behavior it names.

### Account for an Enter that has not finished

The three statements inside the success branch affect different systems.

- `ev.preventDefault()` asks the browser to skip the usual action for this event. Handling an actual jump now avoids a competing page scroll.
- `enterAfterSearch=false` cancels an earlier plan to choose a result automatically.
- `highlight(target)` updates the application's selected index and the rendered row. The final `return` leaves this handler. It does not stop the event from bubbling to ancestors.

The middle statement is easy to miss. Inspect [search.js L369–378](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/search.js#L369-L378). If Enter arrives while a lookup is pending and the first local result scores below 550, the controller can set `enterAfterSearch=true`. When the lookup finishes, [search.js L324–330](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/search.js#L324-L330) checks the flag before deciding to open a match.

Consider a user who presses Enter, notices a more interesting row, then jumps through the list before the response arrives. Leaving the flag set could replace their choice with the first remote match. Clearing the flag preserves the new intention. The pending request can still finish, refine the list and preserve the selected ID when possible. The new code never changes `job` or `pending`.

**Trace the refresh.** Start from the twelve-record test fixture. The active row has ID `record-5` at index 5. Reversing the array moves it to index 6 because `11 - 5 = 6`. Read [search.js L65–81](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/search.js#L65-L81) and [search.js L111–120](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/search.js#L111-L120). The display function captures the old ID for the same search job and looks up its new index. Enter now opens `record-5` at position 6. A test that compared only the two positions would misdiagnose a successful refresh.

### Connect visible and accessible state

A selected result has several representations. The input keeps actual focus. Its `aria-activedescendant` names the highlighted result, for example `opt5`. The result button receives the class `hi` and `aria-selected="true"`. The old button loses the class and gets `aria-selected="false"`. The row template initially creates an unselected button with a stable position-based DOM ID. Inspect [rows.js L4–10](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/shared/rows.js#L4-L10).

The position ID and the catalog ID serve different purposes. `opt5` points to a place in this particular rendering. `record-5` identifies a test record that can move. Using the existing `highlight` function keeps the matching states together and invokes `scrollIntoView` with the nearest alignment. Moving focus manually with `button.focus()` would send the next typed letter to a different element.

In `src/index.html`, find the search input at [index.html L158–172](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/index.html#L158-L172). Its existing `aria-autocomplete` and `enterkeyhint` attributes are adjacent. Add two lines between them so this part of the tag reads as follows.

```html
aria-autocomplete="list"
aria-keyshortcuts="PageUp PageDown"
title="Re Pág y Av Pág desplazan la selección cinco resultados"
enterkeyhint="search"
```

Keyboard shortcut metadata describes the available actions. JavaScript implements them. The title offers an explanation to someone hovering over the field. A touch user can continue using the existing result buttons. The field's accessible name remains the search label.

### Provide the English label

Open [language.js L33–38](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/shared/language.js#L33-L38) and add the following entry to `interfaceText` immediately after the translation for the search field label. Include the trailing comma.

```js
 'Re Pág y Av Pág desplazan la selección cinco resultados':
  'Page Up and Page Down move the selection by five results',
```

The Spanish title in the HTML is also a dictionary key. A missing accent or changed space in either copy breaks the match. The code at [language.js L65–94](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/shared/language.js#L65-L94) walks the initial page and records functions for text and selected attributes, including `title`. Each function closes over a node and the two translations. When the language changes, `applyLanguage()` calls those functions again. The key names in `aria-keyshortcuts` remain the same in both languages.

To verify this, change languages in the local UI and inspect the title again. Switching languages can close an open search as shown at [language.js L96–111](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/shared/language.js#L96-L111). Reopen the field before checking the highlight. If the shortcut works but the title stays in Spanish, compare the two literal strings before touching the keyboard code.

<!-- chapter F04 | feature | Change Sonexo in a local branch -->

## Verify the behavior and undo the experiment

You can demonstrate a feature at three levels. A calculation can return the right index. A controller can update its state and request the right changes. A real browser can keep the typing cursor in the field and scroll the correct row into view. Each observation answers a separate question.

### Check the changes on disk

Return to the terminal at the root of `sonexo-jump-lab`. If you used the finished patch, the diff should show 21 inserted lines across three files. A hand-typed version can differ in whitespace. Inspect the actual code.

```sh
git diff --check
git diff --stat
git diff -- src/features/search/search.js
git diff -- src/index.html src/shared/language.js
node --test "$lab/search-jump.test.mjs" \
  tests/network-search.test.mjs \
  tests/playlist-import.test.mjs
```

The nine exercise checks and seventeen neighboring checks passed together on Node.js 26.15.1 for this revision. The neighboring tests matter because genre results and playlist prompts share the search controller. A keyboard change that accidentally consumes Enter can damage both.

Open `search-jump.test.mjs`. The fixture reads the real UI helpers, row builder and search controller, then appends a small object that exposes the functions and state needed for testing. It uses `Function` to create a function from this trusted source, following a pattern also used in [localized-module.mjs L1–10](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/tests/localized-module.mjs#L1-L10). The two spread expressions below pass parameter names first and their corresponding runtime values second.

```js
const make = Function(...Object.keys(env), controller);
const api = make(...Object.values(env));
```

For a simpler mental model, imagine `env` contains just `$` and `document`. The first call creates a function taking those two parameters. The second call supplies a lookup function and a small document substitute. The controller registers callbacks against the supplied objects. The fixture can then call those callbacks and inspect their effects without starting a server.

One deliberate limitation is that these objects record requests such as `scrollIntoView`. They have no pixels. A passing assertion about a scroll request cannot tell you whether the row actually became visible.

### Run a browser check with predictable data

The source kit includes `search-jump.browser.mjs`. It uses the project's installed Playwright and Chromium. After `npm ci`, install the matching Chromium build if you need it. This first install requires a network connection.

```sh
npx playwright install chromium
node "$lab/search-jump.browser.mjs"
```

The browser test loads the actual search markup, language code, UI helpers, row builder and patched controller. It supplies 45 synthetic albums, a small scrolling area and a substitute for opening the map. It blocks outgoing page requests. The result is independent of the daily chart or a live music provider. Here is the expected output.

```text
es passed, opened record-24
en passed, opened record-24
```

Follow the last part of the test. Starting from the first loaded row, Arrow Up wraps to index 19. Page Down stays there. Selecting **Show more** grows the list from 20 to 40. Once the input regains focus, Page Down reaches index 24. Enter opens the twenty-fifth record. This is why the handler reads `options.length` each time. A captured constant from the first render would strand the keyboard at row 20.

The test also checks the title in both languages, the number of selected rows, the focused element and a nonzero scroll offset. Both language runs passed in a local Chromium session. This focused fixture leaves out the rest of the application. A separate Chromium check loaded the patched application bundle with external requests blocked. In both languages the slash key opened 20 chart rows. Five Page Down presses selected indices 0, 5, 10, 15 and 19. One Page Up returned to 14. Try that sequence in the complete local UI.

### Pause inside the running application

Start the ordinary development server with `npm run dev`. Open the local address it prints. Use a fresh browser profile or private window so recent searches do not replace the initial chart. In Songs mode, press the slash key while focus is outside any input or click the search icon. On some layouts the field stays hidden until this step. With an empty query and no recent items, Sonexo requests the chart view from [search.js L24–33](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/search.js#L24-L33).

1. In the developer tools, open **Sources** and search across files for `function searchJumpTarget`. The browser loads the development bundle under `assets/sonexo.js`. The name may have a version query string.
2. Set a breakpoint on the line that calls `searchJumpTarget` inside the keyboard handler. Focus the input and press Page Down. On a keyboard without a dedicated key, use the keyboard's equivalent page navigation command. Check the value of `ev.key` to confirm what the browser received.
3. At the first pause, inspect `index`, `options.length`, `results.hidden` and `ev.defaultPrevented`. With the initial 20 chart rows and no selection, expect `-1`, `20`, `false` and `false`. Step over the assignment to inspect `target`. It should be 0.
4. Step into `highlight`. Watch `previous` and `index` on opposite sides of the assignment. Resume and press Page Down again. The new target should be 5. Resume execution before returning to the console.
5. Disable the breakpoint. Run the following expression to inspect the DOM independently of the controller's private variables.

```js
(() => {
  const q = document.getElementById('query')
  const id = q.getAttribute('aria-activedescendant')
  const row = document.getElementById(id)
  return {
    id,
    selected: row?.getAttribute('aria-selected'),
    painted: row?.classList.contains('hi'),
    count: document.querySelectorAll(
      '#matches [aria-selected="true"]'
    ).length
  }
})()
```

The outer parentheses form a function expression. The last pair invokes it immediately, which lets you rerun the snippet without redeclaring variables in the console. Optional chaining makes `selected` and `painted` return `undefined` if no row exists. Expect `opt5`, the string `"true"`, the Boolean `true` and the number `1`. To inspect focus, use `document.activeElement.id` while paused in the handler. Moving into developer tools can itself change focus.

### Use the symptom to find the fault

| Observation | First thing to inspect |
| --- | --- |
| No breakpoint hit | Confirm the input is focused and the local page contains the new function. |
| First jump works, next jump wraps | Look for an unclamped request passed to `highlight`. |
| Input stops accepting characters | Check for a truthiness test on a target of `-1`. |
| A different result opens after a delay | Inspect `enterAfterSearch` before the response finishes. |
| English title missing | Compare the Spanish HTML title and dictionary key exactly. |

If the source file changed but the browser still shows the old code, reload the full local page. The development server rebuilds on HTML or version JSON requests under the condition shown in [server.mjs L78–89](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/server.mjs#L78-L89). Requesting only the old JavaScript URL can leave the server's previous in-memory build in use.

### Keep the lesson or back it out

Stop the development server with Control-C in the terminal running it. Choose one of the following endings. Neither requires pushing a branch.

**Keep the work as a local commit.** Review the diff first. Stage only the files belonging to the exercise.

```sh
git add src/features/search/search.js \
  src/index.html src/shared/language.js
git diff --cached --check
git diff --cached --stat
git commit -m "Lab: jump through loaded search results"
git log -1 --oneline
```

A local commit records the exact change. To undo it later, start with a clean working tree and confirm the most recent commit is the exercise commit. Only in that case use `git revert --no-edit HEAD`. If you have committed other work since then, inspect `git log --oneline` and use the specific exercise commit ID in place of `HEAD`. Reverting creates a second commit that preserves the history. If a conflict appears, `git revert --abort` returns you to the state before the revert.

**Undo the exact unstaged patch.** If you applied the supplied patch and have not staged it, first check the reverse operation and inspect the diff. Proceed only when the changes are the ones you intended to remove.

```sh
git apply --reverse --check "$lab/search-jump.patch"
git apply --reverse "$lab/search-jump.patch"
git status --short
```

If you typed a different implementation or mixed in other changes, keep those edits and review each hunk separately. The reverse check can fail when the surrounding lines have changed. Choose the local-commit path if you want to keep a record of your own solution.

**Final exercise.** Run the nine focused tests after undoing the patch. You should recover the original six failures and three passes. That result is useful evidence that your implementation supplied the new behavior. You can now explain which lines moved the highlight, which kept the lookup alive, which translated the title and which proved your change was reversible.

<!-- chapter R01 | ref | Field reference -->

## Walkthrough

The following reference chapters adapt the project manual for this edition. They cover usage, configuration and maintenance. Platform build numbers and earlier performance comparisons describe the project records cited here. Use chapter 25 for the checks run specifically for this edition.

1. Open [Blinding Lights](https://www.sonexo.app/#ejemplo=blinding-lights). Fix the recording and edition before comparing two builds. A fresh launch can select a different track.
2. Inspect the star. Compare the same pair and set one criterion to zero. Look for changes in the denominator, displayed percentage and eligibility.
3. Zoom out and follow a branch. Compare its immediate parent with the original center. Go back to check camera restoration.
4. Shuffle around the same track, restore the original and enable Loop. Watch the indicator, queue and confirmed player separately while the next track loads.
5. Save a galaxy and open its public link signed out. Compare the center and first layer. The recipient's camera and available catalog may differ.

<!-- chapter R02 | ref | Field reference -->

## iOS and iPadOS

Now Playing requests previous and next track actions for the Sonexo queue. Rebuild the iOS app to include the YouTube frame bridge. Test a three-song queue from the middle in CarPlay and on the lock screen. Verify that each press changes one song, pause still works and unavailable directions do not seek. Apps opened outside Sonexo manage their own playback.

[Sonexo.xcodeproj](https://github.com/sr3m/sonexo/tree/34b544fbee7715351776eaca4b1c2310545c5908/ios/Sonexo.xcodeproj) has one Swift app target for both device families. Use Xcode 16 or newer with the iOS platform installed. Select the Sonexo scheme and an iPhone or iPad simulator, then press **⌘R**. To run on a device, sign in to Xcode, select your team in **Signing & Capabilities** and choose a unique bundle ID if `app.sonexo.mobile` is unavailable. [Apple's device setup guide](https://developer.apple.com/documentation/xcode/running-your-app-on-simulated-or-physical-devices) describes pairing and Developer Mode. This repository contains no team ID or signing credentials.

The [map controller](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/ios/Sonexo/MapController.swift) opens the live HTTPS map at [the Sonexo website](https://www.sonexo.app/). WebKit keeps its own persistent store for sessions and settings. A website deployment changes the map the app sees. Rebuild the app for changes to Swift, bundled scripts, the icon or the catalog.

The app uses the same [lyrics reader](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/lyric-reader.js) as the mobile site. The existing `sonexo:ios:display` event suspends the highlight under native sheets. Closing a sheet restores the current line using the player clock, even after rotation. An interrupted seek releases the slider so the next provider update reaches the reader. Low Power Mode spaces animation paints by at least 32 ms of real time between playback updates. Run `node ios/Tests/webkit.mjs` to exercise these transitions with synthetic timestamps.

In build 9, a cold launch into **Offline catalog** or **Share Sonexo web** defers WebKit creation and audio session setup until the sheet closes. The [catalog actor](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/ios/Sonexo/OfflineCatalog.swift) reads and sorts the bundled [catalog.json](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/data/catalog.json) off the main thread. It builds a reusable index on the first search. Terms can match the artist or album together with a single track. The [SwiftUI list](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/ios/Sonexo/CatalogView.swift) discards results from canceled searches.

The map handles safe areas and playback. WebKit allows inline video, full screen, AirPlay and picture in picture where a provider supports them. [Navigation](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/ios/Sonexo/Navigation.swift) keeps the map and short links in the app. User-selected external links open in the system browser. [Exports](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/ios/Sonexo/Exports.swift) sends supported playlist and media files to the system share sheet and removes temporary copies after dismissal.

Build 7 configures the [playback audio session and PiP background mode](https://developer.apple.com/documentation/avfoundation/configuring-your-app-for-media-playback). [PictureInPicture.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/ios/Sonexo/PictureInPicture.js) listens for system presentation events in direct YouTube embeds. It relays PiP entry and exit and forwards previous and next track requests to the matching Sonexo origin. The [map player](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/services/youtube-playback.js) validates the sender and reuses the visible player. Rebuild the native app for this signal on devices where the main page cannot see PiP.

The native player’s **⋯ → Background play** action appears when the visible YouTube dock has an embedded video and a valid watch link. A user tap sends the current video ID to a native picker. Canceling leaves playback untouched. Choosing YouTube or YouTube Music rechecks the ID, runs the player’s existing watch-link handler to sample the current second and pause, and suppresses the anchor’s default navigation. Swift accepts only the selected video and an optional whole-second timestamp. It builds an HTTPS link for the chosen app and [tries the universal link](https://developer.apple.com/documentation/uikit/uiapplication/openexternalurloptionskey/universallinksonly) before offering to open the link normally. A track change cancels the handoff. The receiving app controls playback, seeking and [Premium eligibility](https://support.google.com/youtube/answer/6308116?co=GENIE.Platform%3DiOS&hl=en). Sonexo keeps its queue and follows [YouTube’s visible player requirements](https://developers.google.com/youtube/terms/developer-policies).

[Menu.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/ios/Sonexo/Menu.js) runs in an isolated content world. It can request the catalog, the public share sheet or sign-in from the main Sonexo frame. **Share Sonexo web** in More options and the Home Screen shortcut both share the fixed `Navigation.home` URL. The message carries only `open`, keeping session details, profile links and map selections private. The recipient can use Safari or add the website to the Home Screen. For native testing use Xcode with the tester’s signing team or [TestFlight](https://developer.apple.com/testflight/) with an eligible developer membership.

[MapActions.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/ios/Sonexo/MapActions.js) starts at navigation commit. After parsing, it checks the history, search and My Orbit controls. If account restoration is still in progress, it watches the first render in `#nodes` for up to 15 seconds and disconnects once the controls respond. Artwork and embedded players may continue loading after the map appears.

Build 9 sends the scene and sheet visibility and Low Power Mode flags to the [map animation controller](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/motion/motion.js) through `sonexo:ios:display`. Deploy the matching web update for this feature. An inactive scene, the offline catalog and the public share sheet pause map drawing independently of WebKit page visibility. Dismissing the sheet in the background keeps drawing paused. The player and PiP continue to handle their own system events.

Run `node scripts/ios-icon.mjs` to regenerate the iOS icon and launch mark from the [brand SVG](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/assets/sonexo-squircle.svg). The [script](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/scripts/ios-icon.mjs) uses the same white wave for both. The opaque 1024 × 1024 app icon fills the square so iOS can apply its own mask. The 88-point launch mark keeps the SVG squircle and transparent corners at 2× and 3×. The script checks the 180 × 180 app icon rendering against the Apple touch icon.

The static iOS launch screen uses the background color alone so the system transition never shows the logo twice. [StartupView](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/ios/Sonexo/StartupView.swift) uses the [bundled spiral disk](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/assets/flight-disk.webp) from the My Orbit flight and projects stars at different depths. The galaxy appears only on the initial map load. Opening the offline catalog hides it. A failure, a successful load or launching directly into the catalog or share sheet ends the opening phase. Retries and later navigations skip the galaxy. Reduce Motion and an inactive scene pause the animation.

The opening view prepares the spiral disk asynchronously, groups background stars by brightness and shares the pulse calculation across animated stars. It releases its image when the galaxy disappears. The map controller checks the current navigation and the JavaScript readiness result before fading out the cover. There is no minimum display time. A 30-second deadline covers navigation and map initialization. The offline catalog stays available during loading and after failure.

### Sign in on iPhone and iPad

Build 8 adds **My profile → Continue with Google or GitHub** alongside the Sonexo username and password form. The app opens `https://www.sonexo.app/api/auth?mobile=<S256 challenge>&lang=es` or its English equivalent in `ASWebAuthenticationSession`. The app keeps the verifier in memory. Register the HTTPS provider callback at `https://www.sonexo.app/api/auth`.

After provider verification, the [server](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/server/profiles.js) resolves the original profile and returns a single-use code through `sonexo-auth://login`. The app has 90 seconds to send the code and verifier to `/api/profile` in a same-origin POST with action `mobileRedeem`. A successful exchange sets an HttpOnly session cookie in WebKit. Safari keeps its own session. Keep callback URLs, codes and verifiers out of logs and screenshots.

This flow only signs in. Use the browser to manage [linked sign-in methods](#linked-sign-in-methods), confirm deletion through a provider or authorize Spotify. [Desktop imports](#sonexo-native) use separate permissions.

### CarPlay audio

The **Sonexo CarPlay** scheme builds the same iOS target and bundle ID using **CarPlayDebug** and **CarPlayRelease**. The **Sonexo** scheme uses the regular signing configuration. Shared settings live in [Sonexo.xcconfig](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/ios/Sonexo.xcconfig). Both schemes install over the same app on a device. The iPad keeps its original single-window scene.

1. [Request CarPlay Audio](https://developer.apple.com/contact/carplay/) for the iPhone app. After approval, enable **CarPlay Audio App for the CarPlay framework** on the explicit App ID and enable the [MusicKit App Service](https://developer.apple.com/documentation/musickit/using-automatic-token-generation-for-apple-music-api) for storefront access. The repository uses `app.sonexo.mobile`.
2. Generate a development or distribution profile containing `com.apple.developer.carplay-audio`. In the CarPlay configurations, select the correct team and profile for the intended device or distribution method. The [entitlements file](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/ios/CarPlay.entitlements) declares only audio. Follow [Apple's manual signing instructions](https://developer.apple.com/documentation/carplay/preparing-your-ios-app-for-carplay-development). Keep credentials out of the repository.
3. Run the signed scheme once on the iPhone. While parked, choose **More options → CarPlay** to allow Music access for Sonexo playback. YouTube Music uses its own app and account. Launch Sonexo in [CarPlay Simulator](https://developer.apple.com/documentation/carplay/testing-your-app-in-carplay-simulator) or a compatible vehicle. Verify a cold launch with the phone locked, navigation through all tabs, permission denial, connection loss, track selection, steering-wheel controls, interruptions and reconnection. Check that browsing alone never starts music.

The [scene delegate](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/ios/Sonexo/CarPlaySceneDelegate.swift) installs a tab bar immediately. Each tab uses a list. The deepest path is tabs → collection → songs → Now Playing → queue. [Apple's audio templates](https://developer.apple.com/documentation/carplay/building-your-apps-initial-carplay-interface) allow static images in lists. The highlighted point marks a song in a schematic thumbnail. Supported builds on iOS 26.4 and later can show larger headers. Keep the full moving map, video and account management on the phone.

**Offline browsing.** Run `node scripts/ios-carplay.mjs` after catalog, genre, video reference or affinity changes. It regenerates [12 maps](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/ios/Sonexo/AffinityMaps.json) using eight neighbors per seed, the [genre index](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/ios/Sonexo/CarGenres.json) by recording and the [public song lookup](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/ios/Sonexo/CarMusicLinks.json) using the local YouTube ranking. Funk, Disco and Metalcore use explicit editorial genres in the offline index. No audio files ship with the app.

**Personal content.** Deploy the matching [web bridge](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/carplay.js) to www.sonexo.app. The iPhone requests a snapshot when the map opens or resigns activity, when CarPlay connects and when switching tabs. Each of the three arrays contains up to 40 songs with title, artist, optional album and optional decimal song ID. No cookies, tokens, play counts, video IDs or playback URLs cross the bridge. The ranking comes from the owner's saved and liked songs and frequent plays. Visiting another orbit cannot replace it. New navigations and account changes invalidate the copy. **Remember on this iPhone** opts into a protected, purgeable cache. Disable it to remove that file. Without the web update the bundled maps remain available.

**Player selection.** The default **Ask on CarPlay** presents a CarPlay action sheet for a song from Maps, My Orbit or From iPhone. **Player → Open with** and **More options → CarPlay** on the phone share a local preference. This affects new selections. The Sonexo queue continues to use MusicKit.

**Open in YouTube Music.** [CarMusicLinks](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/ios/Sonexo/CarMusicLinks.swift) matches the original artist and title against bundled public references. An exact match sends only a validated video ID. A missing match always requires an explicit **Search YouTube Music** action before sending the artist and title. Following [Apple’s CarPlay guide](https://developer.apple.com/download/files/CarPlay-Developer-Guide.pdf#page=30), the scene opens a universal link restricted to the installed app. It never falls back to a web player, extracts audio or creates a Sonexo Now Playing session. A rejected request offers native playback or cancellation. Acceptance establishes only that iOS accepted the link. Google controls the destination, availability and playback.

On a provisioned iPhone, test with [YouTube Music](https://support.google.com/youtubemusic/answer/9231765?co=GENIE.Platform%3DiOS&hl=en) installed and signed in, then with no handler. Test a known song and an unknown title, with Music access denied. Verify the request opens on the car display, correctly identifies the track, and leaves playback controls with the receiving app. Check cancellation and refusal leave the current queue unchanged. Confirm the one-tap preference survives reconnection and switching back to **Ask on CarPlay** restores the menu.

**Play in Sonexo.** [CarMusic](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/ios/Sonexo/CarMusic.swift) checks access after selection, tries downloaded library matches, then uses MusicKit for eligible Apple Music subscribers. It checks credits and title, distinguishes album IDs from track IDs, queues up to 20 items from the selection and skips unavailable follow-ups. The first song must match. The app pauses web media after native playback starts. CarPlay uses its own MusicKit queue and Now Playing controls. It does not transfer a web provider login, player position or YouTube video. MusicKit availability and playback need separate device verification.

**Local checks.** From the repository root, run the following checks with an installed iOS simulator runtime.

```sh
swiftc ios/Sonexo/Navigation.swift ios/Sonexo/OfflineCatalog.swift ios/Sonexo/CarLibrary.swift ios/Sonexo/CarMusicLinks.swift ios/Tests/carplay.swift -o "$TMPDIR/sonexo-carplay"
"$TMPDIR/sonexo-carplay"
node --test tests/carplay*.test.mjs
node ios/Tests/webkit.mjs
xcodebuild -project ios/Sonexo.xcodeproj -scheme 'Sonexo CarPlay' -configuration CarPlayDebug -destination 'generic/platform=iOS Simulator' build
xcodebuild -project ios/Sonexo.xcodeproj -scheme 'Sonexo CarPlay' -configuration CarPlayRelease -destination 'generic/platform=iOS' CODE_SIGNING_ALLOWED=NO build
```

For a simulator-only inspection, use the **Sonexo CarPlay** scheme with `-SonexoCarPlayPreview maps` as launch arguments. Other values are `songs`, `orbit`, `player` and `setup`. The inspector renders CarPlay list data with SwiftUI and sample metadata. It checks cold and populated tabs and disables song playback. Remove the arguments for ordinary launches. Neither the preview nor an unsigned build verifies the car display, signing or audio.

### Mobile checks

From the repository root, run the following commands on a Mac. The WebKit check needs the project's Node dependencies and Playwright WebKit. It intercepts requests locally and simulates native menu callbacks, YouTube and PiP state.

```sh
xcodebuild -project ios/Sonexo.xcodeproj -scheme Sonexo -configuration Debug -destination 'generic/platform=iOS Simulator' CODE_SIGNING_ALLOWED=NO build
xcodebuild -project ios/Sonexo.xcodeproj -scheme Sonexo -configuration Release -destination 'generic/platform=iOS' CODE_SIGNING_ALLOWED=NO build
swiftc ios/Sonexo/Navigation.swift ios/Tests/main.swift -o "$TMPDIR/sonexo-navigation"
"$TMPDIR/sonexo-navigation"
swiftc -O ios/Sonexo/OfflineCatalog.swift ios/Tests/catalog.swift -o "$TMPDIR/sonexo-catalog"
"$TMPDIR/sonexo-catalog" --benchmark
node scripts/ios-icon.mjs --check
node ios/Tests/picture-in-picture.mjs
node ios/Tests/webkit.mjs
node --test tests/mobile-signin.test.mjs tests/motion-budget.test.mjs
```

The catalog check compares track positions and ordering with the original filter. The optional benchmark measures median filtering time for 20 queries across 21 warm runs on the host Mac. Measure device launch and scrolling separately.

1. Check portrait and landscape on both devices. Resize the iPad window and verify keyboard search and the bottom player. The keyboard shortcuts are **⌘F** for search, **⌘O** for My Orbit and **⌘L** for the catalog.
2. In a Debug scheme, add `-SonexoShortcut catalog` to the launch arguments to test a cold start without the network. Try `share` and check that the sheet opens with the public URL on both device families. Dismiss it to open the map. Try `orbit` and `search` with connectivity. Remove the argument for ordinary launches.
3. Disable connectivity, try the catalog, reconnect and open a track. Confirm that search uses the selected song and artist. Verify **Retry** after a failed map load.
4. On a signed device, check session persistence across launches, audio interruptions, supported playback providers, playlist export and sharing an image from My Orbit. Validate privacy disclosures and [App Review requirements](https://developer.apple.com/app-store/review/guidelines/#minimum-functionality) separately before distribution.
5. Start a YouTube song, cancel **Background play** and check that the song keeps playing. Open it again, choose the installed app and check the position, lock-screen playback with an eligible account and return without duplicate audio. Test a missing destination and a track change while the picker is open. The WebKit test uses a simulated YouTube SDK.
6. Check startup in portrait, landscape and a narrow iPad window. Test Reduce Motion and large text, open the catalog during loading, then force a network failure and check that **Retry** reveals the map after reconnecting.
7. On an eligible device, start an album or Affinity Loop and enter system PiP. Switch apps and check two consecutive song changes. Record whether the next song plays and whether the floating window stays open separately. In the iPad simulator, YouTube advanced to the next song in the same iframe while WebKit returned the video to inline mode. Pause and resume, close PiP during lookup and try a single song with continuous playback on and off.
8. Cancel the system sign-in sheet and verify the app stays signed out. Retry with a test account that has a saved track. Check the track on return and after relaunch. Sign out in the app and confirm an existing Safari session remains active. Repeat with each enabled provider and check the username and password form separately.
9. Open **My Orbit** with saved songs and play a track. Watch the Sun’s rim for flicker as the camera zooms. Choose **Discover**, rotate the device while pinching, open the native catalog and dismiss it. Open a planet, zoom out to show the outer moons, resize the window and switch apps. On return, check that the Sun is round, the moons are moving and the next pinch works. Repeat with Reduce Motion enabled and check that the map stays still.

<!-- chapter R03 | ref | Field reference -->

## Local name confirmation

Run `npm run dev:production` to serve the minified frontend on [127.0.0.1:3200](http://127.0.0.1:3200/#profile). This mode uses a fixed loopback origin. Choose **Sign in on Sonexo**. If needed, sign in on www.sonexo.app using the usual provider or password, return to the confirmation tab and check the session. Verify the displayed name before confirming. The dialog expires after five minutes.

The [confirmation page](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/scripts/identity/confirm.js) calls the same-origin `displayName` action. The local preview receives a display name once, correlated with a random request ID. The name grants no server permissions. The [preview](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/scripts/identity/preview.js) checks the sending origin, popup and request ID. It has no profile API access. The library and My Orbit start empty and use session storage in that tab. **End local session** clears the local profile and leaves the website signed in. Changes to the website session do not update an already confirmed local display name.

For ordinary in-memory test accounts, keep using `npm run dev`. For the name flow, run `node scripts/identity/test.mjs` with the preview running. Chromium and WebKit use a simulated website to check consent, account changes, the single message, reloads and local sign-out.

<!-- chapter R04 | ref | Field reference -->

## Sonexo Native

The desktop app requests permission on www.sonexo.app. The signed-in profile must have Google as its primary or linked identity. Review the account and compare the code if the desktop app shows one. **Permitir lectura** grants read access for 15 minutes. **Cancelar** denies access. Revocation stops further reads with that grant. It leaves previously imported copies on the computer.

Desktop maintainers can apply the [pairing code patch](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/integrations/sonexo-native/Sonexo-Native-Pairing.patch) from the root of [Sonexo Native](https://github.com/Ludwiing/sonexo-native) with `git apply --check Sonexo-Native-Pairing.patch` followed by `git apply Sonexo-Native-Pairing.patch`. It displays the first ten characters of the public PKCE challenge. Compare both screens before approval. A match identifies the request but cannot certify the publisher of the installed binary.

[Vercel rewrites](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/vercel.json) route five `/api/desktop/` paths to the [profile function](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/api/profile.js). The [desktop handler](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/server/desktop.js) serves `config`, `authorize`, `token`, `orbit` and `revoke`. The [music response](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/server/desktop-music.js) includes a pseudonymous account identifier, My Orbit entries with likes and activity counts, saved songs, albums and playlists. The local development server does not expose these routes. Run `node --test tests/desktop.test.mjs` to verify consent, read access and revocation with test data.

<!-- chapter R05 | ref | Field reference -->

## GitHub sign-in

Register a dedicated GitHub OAuth App with homepage `https://www.sonexo.app/` and callback `https://www.sonexo.app/api/auth`. Set `SONEXO_GITHUB_CLIENT_ID` and `SONEXO_GITHUB_CLIENT_SECRET` in the production server environment and redeploy. Keep the secret out of the client and the repository. The button stays hidden until both values exist. Use a separate app for development.

The server validates state and exchanges the code using PKCE S256. It requests no additional scopes and uses the temporary token only for GET /user. The account key hashes the provider and numeric GitHub ID. Changing the GitHub username preserves the same library. Deletion requires a matching GitHub identity and active Sonexo session.

### Linked sign-in methods

Start in My library → Sign-in methods. The original profile owns the library, settings and orbit. Local owners confirm their password before adding an OAuth identity. External owners must authenticate with their primary provider within ten minutes. Secondary logins do not count as primary confirmation. Only the original method can confirm profile deletion.

A provider callback must match the pending link in the initiating session. Adding a local username uses the session batch key and a new salted scrypt verifier. Alias records and their owner must share a random key. Legacy aliases without a provider type resolve as Google. The server checks for conflicts before writing and never replaces an existing identity. Deletion releases all aliases.

<!-- chapter R06 | ref | Field reference -->

## Startup and search

**Trace the starting view**

1. Inspect playback and orbit restoration. A valid guide example can select an exact recording.
2. Check for a shared selection. A short link can replace a temporary view once its data arrives.
3. For an ordinary launch, choose a personal seed or a chart entry.
4. Draw the selected map. Re-centering starts another comparison. Play starts a provider request. Share encodes the selected relationships.

**Build.** The engine loads before the UI. Modules share a scope, so a duplicate global can break the bundle. The compiler generates guide pages and resources and checks syntax with Node's `Script`. The build inserts the toolbar icons into HTML. The [panel loader](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/shared/panel-loader.js) imports the guide and story editor only when opened. Each module has its own content fingerprint. Dismissal cancels the pending view, and an interrupted download offers a retry.

**Boot.** [main.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/main.js) starts the chart, checks the restoration callback and guide example, handles shared selections, watches fragment changes and recovers the selected service and pending transfer. The build embeds the [startup script](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/account/profile-start.js) before the stylesheet. A signed-in profile read can start immediately, while the browser downloads the main application. Cached pages can still request the separate script. The session consumes that response once. For a fresh guest navigation to `/`, it can instead preload one public cover from the bundled chart. The initial draw consumes that choice once. Saved charts, existing rotation history, reloads, links, offline mode and data saving bypass speculative loading. The map remains usable if the request fails. The renderer measures the song bar before placing the first orbit on desktop and touch screens. When automatic playback falls back to a preview without a user gesture, the meter waits for audio data before opening a new audio context. An explicit play gesture can still start it immediately. URLs with fragments stay out of visit counts.

**Library recovery.** [Storage](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/storage.js) validates each restored entry, skips malformed rows and keeps the synchronized copy separate from mutable album data. Reading the library does not rewrite saved items. When both lists reach 64 entries and at least one song is bookmarked, [My Orbit](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/orbit.js) indexes matches by key, store ID and recording credits for the duration of the ranking pass. Liked entries still take priority.

**Requests.** Search increments `job` and clears the pending timer. Input is limited to 140 characters. An active atlas delegates to network search. Normal music search shows local matches immediately and waits 420 ms for iTunes or MusicBrainz. A single letter usually stays local. `dead()` checks job identity and whether the list closed. If “Dr” returns after “Drake”, its results must be ignored. Clearing the timer alone cannot cancel a request already in flight.

**Identity.** `v.a` identifies an album and `v.t` its track when present. Inspect both the provider edition ID and `keyOf(v)` when diagnosing duplicates. The recording identity groups versions for recommendation purposes. UI language and the song language filter remain independent.

**Source references**

[build.mjs](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/build.mjs) · [src/main.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/main.js) · [src/features/search/search.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/search.js) · [src/features/map/network.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/network.js)

<!-- chapter R07 | ref | Field reference -->

## From playlist to galaxy

[Import instructions](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/README.md#import-a-youtube-playlist) · [Regression tests](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/tests/playlist-import.test.mjs)

**Trace the playlist**

1. Validate the link and ask the listener to confirm the import.
2. Read public metadata on the server. A malformed link returns to the input.
3. Resolve each video to a recording. Keep the first occurrence of each key.
4. Use first-seen order for the planets, then calculate moons and links.

### Input, privacy and response

The client extracts a playlist ID and sends `GET /api/youtube?playlist=ID`. Even unlisted IDs reach the server. Tracking parameters and the full pasted URL stay out of this request. Editing the query invalidates a pending result.

A Mix such as `list=RDMM` also carries the initial video ID in `seed`. The resolver reads the public watch panel. If it exposes too few songs, it tries public radio using `RD` followed by the video ID. A `publicRadio` response identifies that queue. With only the seed available, `seedOnly` allows a Sonexo mix of related tracks. Seed identification can use YouTube oEmbed and then Noembed with the public video URL.

With `SONEXO_YOUTUBE_API_KEY`, the server requests up to two pages of 50 `playlistItems`. Without a key or after certain API failures, it reads initial public desktop or mobile page data without running page scripts. Atom is the last fallback and always marks results partial. Provider markup can change. Limits include 4 MiB of HTML, an 8.5-second lookup budget and 30 playlist requests per minute per instance. Replies use `Cache-Control: no-store`.

| HTTP | Meaning | Check |
|---|---|---|
| 200 | `videos` with `id`, `title` and `channel`, plus `partial` | Remaining pages or a lost second page can leave a usable partial result. |
| 400 | Invalid parameters | Send a playlist ID and a video seed for a seeded Mix. |
| 403 / 405 | Origin or method rejected | Use GET from Sonexo. |
| 404 | No usable public entries | Open the source signed out. |
| 429 | Read limit reached | Wait before retrying. |
| 503 | Temporary upstream problem | Check provider availability and connectivity. |

### Identity, playback and affinity

1. The server removes duplicate video IDs. The browser resolves artist and title and keeps the first occurrence of each recording. Text matching is approximate.
2. The imported video ID travels on a track copy. A manual choice wins over the imported link.
3. The temporary orbit gives every planet equal weight. The engine excludes planet recordings from the moon pool, distributes suggestions in rounds, applies the language filter and requires at least 3.2 out of 24. Sparse data can leave a planet without moons.
4. Catalog expansion checks up to four artists per batch with two concurrent requests. Enrichment requires normalized artist and title matches. Recalculation preserves visible moons.
5. Each import owns its queue. In order copies unique tracks. Affinity path starts randomly and favors pending neighbors. Loop follows the view's graph. Returning from Explore restores the in-memory collection and camera. Reload skips the temporary view. Individual plays and likes follow normal profile rules.

**Source references**

[playlist-import.test.mjs](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/tests/playlist-import.test.mjs) · [search.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/search.js) · [youtube.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/api/youtube.js) · [network.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/network.js) · [youtube-playback.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/services/youtube-playback.js) · [orbit.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/account/orbit.js) · [orbit.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/orbit.js) · [orbit-catalog.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/account/orbit-catalog.js) · [reload.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/reload.js)

<!-- chapter R08 | ref | Field reference -->

## Second screen

[Pairing instructions](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/README.md#sonexo-on-tv)

**TV view** starts on recognized smart TV browsers and on the paired receiver. Computers can opt in from **Cast screen**. The switch stores a per-tab preference in session storage and leaves the viewport and capture permissions unchanged. The layout requires a landscape viewport of at least 900 × 501 CSS pixels. The [TV styles](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/tv.css) scale the controls against a 1280 × 720 reference. The map keeps its own pixel coordinates and measures the space above the player. The dock uses the same YouTube iframe across layout changes.

Check 960 × 540, HD, Full HD and 4K with a song playing. Verify the video stays in place when changing views and that arrow keys leave native seeking available. On the paired map, resize the window and check that the remote song and progress remain visible. Run `node --test tests/display.test.mjs tests/3d.test.mjs tests/tv-*.test.mjs`.

The [Cast screen panel](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/display.js) shows the rotation tip and **Enable desktop view** only on phones and tablets. It checks device information from the browser, including multi-touch support when iPadOS reports a Mac identity. A narrow desktop window or a touchscreen alone keeps the controls hidden. TV pairing and monitor selection remain independent of this setting.

The receiver opens `/tv` and displays ten digits. Browsers derive keys at both ends. `/api/galaxy?tv=1` temporarily stores encrypted signaling for 180 seconds and the latest encrypted compatibility state for 30 seconds. Decryption keys remain at the endpoints.

- **Direct map.** The receiver validates the selection and camera before drawing the map. The sender owns playback. The receiver shows track information and progress, with full screen and disconnect available from the remote. Orbital views, including imported lists, suspend map updates.
- **Compatibility.** When direct WebRTC fails, devices exchange encrypted state through the server less frequently. Tab video and audio need a different transport.
- **Entire tab.** Direct connectivity, capture support and an explicit user action are required. Select the Sonexo tab and optionally share audio. Canceling leaves the map available.

Test a song with the map open first. If progress appears without controls, check the selected mode. Generate a new code on the TV if the previous one expired. Run `node --test tests/tv-*.test.mjs`.

**Source references**

[tv-session.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/tv-session.js) · [tv-link.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/tv-link.js) · [tv-signal.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/server/tv-signal.js) · [tv-map.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/tv-map.js) · [tv-tab.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/tv-tab.js)

<!-- chapter R09 | ref | Field reference -->

## Affinity

### Different artist in Affinity Loop

The [settings panel](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/settings/affinity.js) shares presets, language, weights and `affinityOtherArtist` between the map and My Orbit. The boolean defaults to false and Reset restores that value. Apply persists it locally or to the synchronized profile.

- The [affinity engine](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/affinity.js) keeps the ten most recent distinct main artists in an ordered set. Each confirmed play moves its artist to the newest position. After ten other distinct artists play, the first artist becomes eligible again. Browsing, preloading and failed attempts leave the set unchanged.
- On load, Sonexo rebuilds the set from ordered `heardKeys` when available. It stores no extra artist list. Spotify Loop plays update the set in memory only.
- New song maps and Shuffle Affinity exclude the reference artist and recent artists. Each recommends at most one track per main artist. A separate set derived from the current navigation path excludes the last ten distinct song centers by artist, even during silent browsing. The origin link remains available for manual navigation.
- Affinity Loop and automatic YouTube PiP suggestions use the best eligible direct match. If needed, the selector checks the wider catalog, including tracks excluded by the first pass over each album.
- My Orbit applies the same exclusions when comparing the current song with planets and moons, including outer branches. Turning the filter off restores link traversal. Saved planets stay visible.
- Artist identity normalizes case, accents and recognized featured credits. Ambiguous group and collaboration names may remain ambiguous.
- A changed destination invalidates preloading while preserving playback and manual queue choices. A manually queued artist moves to the newest position once playback starts. If the route runs out of eligible tracks, the loop stops and suggests adjusting the filter.

### From data to a percentage

The engine builds per-criterion similarities, then weights only comparable values. A zero weight disables a criterion and a null value means missing data. A numeric zero is measured evidence.

```js
 let sum=0,mass=0;
 for(const k in values){
  if(values[k]==null||!weights[k])continue;
  sum += weights[k] * values[k];
  mass += weights[k];
 }
 const score=mass?24*sum/mass:0;
```

`mass` is the available weight. The sorting scale runs from 0 to 24. The detailed result rounds `100 × sum / mass` directly, returning `null` without evidence. Scores, eligibility, links and explanations are separate decisions.

With genre, tempo and chords enabled, identical genres, a 15 BPM gap and unknown chords give mass 150 and sum `90 + 60 × exp(−1) ≈ 112.073`. The internal result is 17.932 and the display reads **75%**. Known chords with zero similarity increase mass to 180, producing **62%**. [Reproduce an example with the bundled catalog](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/README.md#a-reproducible-example)

### Song similarity models

[Song similarity](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/affinity.js) fits three small reference sets once, before external catalog updates. Each album contributes its style tags once. Each annotated song contributes one document per available field for its track descriptors and editorial lyric themes. The model caches vectors by label array in weak maps. Adding search results, changing language or listening to a track leaves the reference statistics unchanged.

- **Style tags and editorial themes** use cosine similarity with binary TF-IDF weights. A label in `df` of `N` documents has weight `1 + ln((N + 1) / (df + 1))`. Treat unseen terms as singletons. Comparable lyrics or pasted text still take precedence over editorial themes.
- **Track descriptors** use co-occurrence counts. For each observed descriptor x, give y support `(nxy − nx × ny / N) / (nx + 4)` if the pair occurs at least twice and more often than expected under independence. The four extra observations shrink estimates for rare x. Keep the maximum support per descriptor, with observed labels fixed at 1. Take the cosine of vectors with entries `sqrt(support × IDF)`. Blend two parts of this cosine with one part literal Sørensen–Dice overlap, `2 × shared / (left count + right count)`. An associated trait alone cannot justify a link or a filled star.
- **Style** combines 70% profile and 30% album tag similarity when both are comparable. With one profile, take 65% of the larger of album similarity and literal overlap between that profile and the opposite editorial tags. With no profiles, cap the base at 0.65 for different songs sharing only general instruments or genre names. The artist bonus is applied after this cap. Store-derived tags on different tracks receive at most half the usual style contribution before the artist bonus. At genre weights of 70 or above, generic or inferred tags across unrelated genres receive quarter credit for different artists. A matching store genre and its inferred style cannot supply two votes.
- **Genre** uses aliases and parents from the [genre tree](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/musical-network.js). An explicit ancestor has weight 0.75 when a more precise label is also present. The Latin music root has weight 0.25 alongside other labels. Other labels have weight 1. Use vector Dice, `2 × dot(x, y) / (dot(x, x) + dot(y, y))`. No implicit ancestors enter the vector. Without overlap and with at least one single-genre profile, a parent and child earn `1 / (left count + right count)`. The Latin music root cannot earn this fallback. Alternative permits partial matches with alternative rock, indie rock and indie pop. Partial matches alone cannot satisfy the strong genre requirement.

[Run the evaluation](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/scripts/evaluate-affinity.mjs) with `node scripts/evaluate-affinity.mjs`. Each pass uses a fresh catalog and up to five distinct other artists outside the seed album, restricted to candidates with a known target. The script reports both matching recommendations and queries with at least one hit. It disables tempo or lyrics, removes all profiles, or hides one descriptor at a time from songs with two or more. In the last pass it refits the descriptor model without the entire seed album. These diagnostics measure recovery of catalog annotations. They do not measure listener preference or analyze streamed audio.

For the December 25 catalog, the same script in a separate checkout of `8f6c8d0` gives the baseline below. Each cell shows the number of matching recommendations divided by the number returned.

| Hidden signal | Baseline | With song models |
|---|---:|---:|
| Tempo within 10 BPM | 426/1,635 | 450/1,635 |
| At least one shared editorial lyric theme | 203/1,694 | 220/1,694 |
| At least one shared descriptor with all track profiles removed | 644/1,338 | 644/1,338 |
| One withheld descriptor from the seed | 506/1,825 | 608/1,825 |

The last row covers 365 song and descriptor combinations across 145 songs. Removing all profiles left the total number of matching results unchanged, but the number of queries with at least one hit fell from 248 to 244 out of 268. These checks helped select the scoring weights, so the results describe this catalog and need validation on new recordings.

### Keeping the first match visible

The [map scheduler](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/lyric-affinity.js) groups automatic lookups by navigation revision, center and active list. It displays the initial ranking from the catalog immediately. The [lyrics client](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/services/lyrics.js) shares requests with the reader and Compare. The map stages only [numeric profiles](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/lyric-profile.js) for its batch. An empty map can use the center language immediately to find its first neighbors. An explicit lookup can still register its result independently.

When the map already has a match, [catalog discovery](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/discovery.js) uses the provisional list to decide whether to look for more recordings. The scheduler waits for both tasks to finish and for the map to be free of gestures, crossfades and native sheets. It commits the available profiles in one revision, recomputes the ranking and refreshes the star, the open detail panel and the automatic queue. Failures leave available evidence usable. A new center invalidates the old batch. Manual queue choices and the alternative a listener is inspecting retain priority.

Opening Lyrics or Compare can advance `lyricRevision()` while a gesture or panel delays the redraw. For the song at the center, `loopCandidate` uses `graph.lyricsRevision` and the direct scores that produced the visible star. This keeps **Up next**, preloading and the end event on the same ranking. A redraw replaces the graph. For an in-place update, `refreshDirectMatches` changes the leader and the graph revision together.

Run `node --test tests/lyric-map.test.mjs tests/affinity-order.test.mjs` to replay nine synthetic responses and the case where a song ends while a redraw is pending. The tests cover starting Loop before and after a new profile arrives, navigation and manual queue choices. The iPhone and iPad app loads this logic from the live site. Bundled CarPlay maps change with a native build.

### A worked comparison

To check the default calculation, select the bundled recordings below and clear personal edits. A missing composition profile leaves five comparable criteria. Each contribution is its similarity multiplied by its weight.

Compare Coldplay's **The Scientist** from *A Rush of Blood to the Head* with **Trouble** from *Parachutes*. Use the bundled editions, original weights and no personal edits.

| Criterion | Calculation | Weighted contribution |
|---|---|---:|
| Style and instruments | Album tag cosine 0.658951, identical track profiles and artist. 0.9 × (0.30 × 0.658951 + 0.70 × 1) + 0.1 ≈ 0.907917. | 86.252 |
| Genre | All four genres match. | 90.000 |
| Tempo | 74 versus 70 BPM gives exp(−4/15). | 45.956 |
| Lyric themes | Regret is shared. The frequency-weighted cosine is 0.304460. | 6.089 |
| Era | 2002 versus 2000 gives 1 − 2/24. | 7.333 |

The included edition of *Trouble* lacks a composition profile. The five remaining weights total 273. The result is 100 × 235.630 / 273 ≈ **86.31%**, displayed as **86%**. Adding a profile can change the result.

Change the tempo weight from 60 to zero to remove its contribution and its weight. The score becomes 100 × (235.630 − 45.956) / (273 − 60) ≈ **89.05%**. Restore the default weights before comparing another pair.

### Independent musical evidence

For two tracks with a strong enabled style, exact genre overlap or harmonic match, consider a second pulse when the direct gap exceeds 10 BPM. Set `g = abs(faster − 2 × slower)` and use the larger of `exp(−ΔBPM / 15)` and `0.5 − g / 24`. The alternative reaches 0.5 at an exact doubling, counts as a tempo match through a gap of 6 BPM and fades out by 12 BPM. Album medians and comparisons without supporting evidence retain the direct formula. [Evidence and symmetry tests](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/tests/affinity-evidence.test.mjs) exercise the detailed, scalar and batched paths.

### From percentage to star

1. A link needs genre compatibility and a qualifying signal. Examples include sequence or progression ≥ 0.5, form ≥ 0.6, measured lyrics ≥ 0.4 or tempo difference ≤ 10 BPM. Era has a special case when style, lyrics and genre are disabled.
2. A filled star needs at least 12 of 24 points, two musical criteria excluding era and a strong style, genre or harmonic signal. Track evidence may also be required. The `catalogOnly` exception for sparse, distinct external releases requires style and genre ≥ 0.75 each and a total of at least 80%. See [full thresholds](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/README.md#links-and-stars).
3. On a **Songs** map, compare valid direct links by unrounded score. Break exact ties by evidence strength, then preserve map order. With Loop off, a higher score based on a single criterion earns an outlined star. With Loop on, the playback destination gets the star and its own evidence determines the fill. The underlying scores stay intact.
4. The neighbor cache key includes identity, language, weights, catalog size and lyrics revision. Each album nominates a recording. Distinct primary artists get first choice. For ties with at most one musical criterion, a stable hash of the reference title and candidate recording key reduces catalog order bias. Sonexo ranks the first eight selected rows again before applying the viewport limit. It scores sibling tracks on eligible sparse releases before applying the three-track cap.

**Source references**

[affinity.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/settings/affinity.js) · [next-in-loop.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/next-in-loop.js) · [orbit.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/orbit.js) · [versions.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/versions.js) · [affinity-loop.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/affinity-loop.js) · [src/core/affinity.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/affinity.js)

<!-- chapter R10 | ref | Field reference -->

## Harmony and lyrics

The harmony parser reads symbols such as `F#m` and `Bb`, reduces roots modulo 12 and separates quality, transitions and form. These are musical annotations independent of video availability.

```js
  function similarity(a,b) {
    if(!a.length||!b.length)return null;
    const row=Array.from({length:b.length+1},(_,j)=>j);
    for(let i=1;i<=a.length;i++){
      let diagonal=row[0];row[0]=i;
      for(let j=1;j<=b.length;j++){
        const old=row[j];
        row[j] = Math.min(
          row[j-1]+1, old+1,
          diagonal + Number(a[i-1] !== b[j-1])
        );
        diagonal=old;
      }
    }
    return 1-row[b.length]/Math.max(a.length,b.length);
  }
```

The initial row represents inserting every element of the second sequence. Each cell takes the cheapest insertion, deletion or substitution. `old` holds the overwritten upper cell and `diagonal` the previous prefix cost. One substitution in four chords gives 0.75. For lengths m and n this costs O(mn) time and O(n) auxiliary space.

Progression also tests exact directed cycles with at least three distinct roots. Reduce whole repetitions to one period of length `n`. Use a possible closing transition to check the rotation, then exclude unobserved steps from the overlap. If `m` excerpts contain only one pass, the shifted pair shares `n − m` observed transitions. With at least two shared steps, take the larger of the linear result and `min(0.9, 2 × (n − m) / (2 × n − m))`. Only identical linear transitions reach 100%. Chord sequence and form retain their original order and repetitions.

Weak maps cache pairwise results. For albums, compare each track to its best available partner in the other album in both directions. Average available maxima per dimension. A track can be the best match for several others.

Text profiles need at least three usable vocabulary entries on each side. Each word and adjacent pair counts once per distinct normalized line, with log scaling before cosine comparison. A theme needs two distinct words per text. With fewer than two shared terms and no supported theme in common, the result is capped at the binary vocabulary cosine and excludes line shape. Otherwise missing components drop out and remaining weights are normalized. See [lyric features and caching](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/README.md#lyrics) and [the transposition example](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/README.md#chords-and-structure).

**Synchronized lyrics.** The [lyrics endpoint](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/api/lyrics.js) prefers timed lyrics when editions rank equally. Among otherwise equivalent matches for the same album, it favors the one with more word timestamps. It converts LRC timestamps to an optional `cues` array. Each entry has `time` in seconds from the start of the recording and `text`. Empty text clears the highlight. Enhanced LRC can add `words` with the same fields and absolute times, including a delayed first word. The [client](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/services/lyrics.js) validates the timings before caching them in memory. Affinity and language detection still use the plain text.

The [reader](https://github.com/sr3m/sonexo/blob/2d1cce10975307b687b9db26817a73988e0b17b3/src/features/player/lyric-reader.js) renders plain and synchronized lyrics directly below a localized heading. The player owns the track details, artwork and playback controls. Opening the reader updates the pressed state of the lyrics buttons.

**Video timing.** The reader subtracts the introduction from the playback clock for line lookup, word lookup, animation and the next timer. The video position and Affinity Loop keep the original clock. The official *Mannequin* video by Jutes uses a 15.5-second adjustment when the first two LRCLIB marks are 4.72 and 13.73 seconds. Other video IDs and different opening timestamps keep their own timing. An outro can also make a video longer, so total duration alone cannot identify an introduction.

**Set the timing by ear.** During YouTube or full Apple Music playback, select a line by tapping it or pressing Enter or Space. The reader pauses automatic scrolling while playback continues. Press **Sync** as you hear the line start. The reader takes the playback time at confirmation and subtracts the timestamp of the first word, or the line if individual words have no timestamps. It applies that difference to all the highlights and resumes following the song. A video with a cut partway through may need a new adjustment after the cut.

**Cancel** or Escape discards the selection. **Reset timing** restores the default for this recording. Each profile stores the adjustment on this device in `lyricOffsets`, keyed by the YouTube video ID or Apple Music track ID and the LRCLIB source URL. The entry contains a time difference in seconds and no lyric text. Reload the app and play the same version to check that the saved timing returns. If the browser cannot save it, the reader displays a warning.

In desktop windows at least 681 px wide and at most 500 px high with a fine pointer, the [compact video layout](https://github.com/sr3m/sonexo/blob/2d1cce10975307b687b9db26817a73988e0b17b3/src/features/player/transport-dock.css) gives the lyrics their own column beside the player. Run `node scripts/panel-playback.mjs` to check both panels and the timing controls in Chromium and WebKit.

The [lyrics panel](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/lyric-dock.css) uses the player’s backdrop blur with a slightly darker tint for legibility. On narrow screens, a separate background layer keeps the player controls and embedded video clear. On desktop, the [docked video player](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/transport-dock.css) draws its background on a separate layer so the reader can blur the map independently. The reader uses a solid background when blur is unavailable or the user requests reduced transparency or increased contrast.

The reader uses the [playback clock](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/loop-motion.js) even with Affinity Loop off. It locates the current line and word by binary search on open, seek and playback updates. The clock and the timer for the next timestamp account for YouTube playback speed. Animation frames update only the active span’s `--lyric-fill`. A timed word runs to the next word or an explicit end marker. A final word without an end marker fills in at most 480 ms. For line-only cues, the highlight travels across the text over 90% of the available interval and then holds. A cap of one second per eight characters, bounded between 1.5 and 6 seconds, keeps the animation from stretching across instrumental breaks. Pausing, hiding the tab or closing the reader stops both the timer and the animation. Apple previews lack a reliable position in the full track.

The [reader styles](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/lyric-reader.css) reserve 1.25em for each timed line and scale inactive lines to 80%. The active line appears 25% larger without shifting line breaks during playback. Padding at both ends lets the reader center the first and last lines. The upcoming text uses a light tint of `--accent`. The sung text blends the galaxy connection color (`--red`) with that tint. A text gradient and a soft radial glow follow `--lyric-fill` together, including on wrapped lines and in right-to-left text. The moving glow fades at both ends of each word or line. In Classic, the `lyricGlow` SVG filter isolates the red text on the active line and blurs a copy behind the original glyphs. The pending text and the moving highlight stay clear. The filter is disabled when the user requests a contrast adjustment. Other lines gradually fade and blur with distance. Manual scrolling restores sharp text and suspends centering until **Follow** is pressed. Reduced motion and forced colors use a static highlight with an underline for the current timed word. Test with `node --test tests/lyric*.test.mjs tests/appearance.test.mjs tests/loop-motion.test.mjs tests/youtube-playback.test.mjs`.

On phones, the [portrait layout](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/lyric-dock.css) reserves three rows above the compact player and five from 760 px of viewport height. The expanded video and reader share the space between the top controls and the player. If the reader has 90 px or less of usable height, Close and Follow move beside the text. For a line taller than the reader without word timestamps, the reader measures the inline fragments on entry or resize. It uses their widths to follow the sweep and scrolls only when its vertical target changes.

On desktop, the [floating reader](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/floating-video.js) opens centered horizontally with a 12 px gap above the player. With a docked video, the reader uses the bounds of the entire video and control bar because the player itself uses `display: contents`. Its default width follows the player. The default [layout](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/transport-dock.css) reserves 46 px for the header and borders plus three rows of 35–40 px each, with or without a docked video. Longer verses wrap and the active verse stays centered. A manual resize takes precedence until the reader closes or the listener resets it. Pointer gestures on the title bar and resize handles require 4 px of movement. Only the video handle switches corners on tap. Track changes keep the reader’s size and position. Closing the reader clears both, including adjustments to the combined window, and preserves the separate video’s placement. Run `node --test tests/floating-video.test.mjs tests/lyric-reader.test.mjs`.

When you open **More options** with lyrics or YouTube active, the [panel controller](https://github.com/sr3m/sonexo/blob/main/src/shared/panel.js) keeps the map and header inert and leaves the player and reader interactive. The menu shares the screen with the player. It occupies the map row on portrait phones and a side column on wider screens. The reader follows the player while the menu is open. Closing the menu restores the saved window positions and sizes.

The [YouTube player](https://github.com/sr3m/sonexo/blob/main/src/services/youtube-playback.js) keeps the same iframe and checks that more than half of it remains in view. Run `node scripts/panel-playback.mjs` to check menu navigation, resizing, timed lyrics and playback in Chromium and WebKit with a simulated provider.

**Source references**

[src/core/harmony.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/harmony.js) · [src/core/lyric-profile.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/lyric-profile.js)

<!-- chapter R11 | ref | Field reference -->

## Map and camera

**Placement.** The network sorts slots by Euclidean distance. Direct neighbors have `parent = -1` and `depth = 0`. ListenBrainz candidates receive local scores, keeping play counts separate from percentages. Visual placement preserves playback order.

**Sparse song maps.** [Discovery](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/discovery.js) waits 350 ms after opening a song with fewer than eight direct connections. It indexes the bundled chart entries once per session. If gaps remain and style or genre has weight, it checks up to 48 accepted recordings from the [genre directory](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/network-search.js). An empty subgenre can trigger one lookup for its immediate musical parent. A broad regional label alone cannot establish a match at high genre weight. The engine scores new candidates with the current weights and applies the language, artist and duplicate filters. Different artist evaluates individual credits on compilations.

Background discovery skips online lookups when offline or in data saver mode. A stale response cannot replace a newer map. A shorter automatic ListenBrainz list cannot displace direct matches. Manually selected groups, shared maps and shuffled selections keep their own members. The first zoom can draw up to eight extra tracks from a small pool while reserving tracks for later layers. See [discovery tests](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/tests/song-discovery.test.mjs) and [offline expansion tests](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/tests/map-expansion.test.mjs).

**Growth.** Branch selection and graph extension retain each item's parent. Layout adapts to phone dimensions and builds arcs, cross-links and stroke styles. Inspect the card to distinguish musical affinity from projected closeness. [Layout and growth](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/README.md#layout-and-growth)

**Mouse controls.** The [map](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/events.js) and [My Orbit](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/account/orbit.js) choose the [drag mode](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/interactions.js) on pointer down. Ctrl or Command (⌘) pans for that drag, even when the browser reports Ctrl-click as a secondary click. The next drag uses the saved rotation setting.

**Projection.** The camera rotates horizontally, applies pitch and computes a perspective multiplier from depth.

```js
 function project(x,y,z,rx=w,ry=h,offset=0){
  const side=x*cyaw+z*sy,depth=z*cyaw-x*sy;
  const up=y*cp-depth*sp,near=y*sp+depth*cp;
  const gain=1/(1-.16*near);
  return {
    x: w + rx*side*gain,
    y: cy + offset + ry*up*gain,
    z: near, gain
  };
 }
```

The same projected coordinates must reach the cover and both ends of its SVG links. At zero depth the multiplier is 1. A near point grows and a distant one shrinks. Changing yaw can swap apparent distances without affecting the scores. Check both endpoints while dragging, pinching and changing orientation.

**Automatic motion.** For progress p in the active motion interval, the expansion factor is `(1 − cos(2πp)) / 2`. At 0%, 25%, 50%, 75% and 100% it is 0, 0.5, 1, 0.5 and 0. Tempo adjusts orbital speed from 0.90× to 1.10×. Without duration, the camera cannot synchronize expansion to progress. Track trees preserve order as the camera moves. [Gesture handling and frame budget](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/README.md#gestures-and-rendering-budget)

**Source references**

[src/features/map/network.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/network.js) · [src/features/map/layout.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/layout.js) · [src/features/explore3d/explore3d.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/explore3d/explore3d.js) · [idle-orbit.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/motion/idle-orbit.js) · [src/core/musical-network.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/musical-network.js)

<!-- chapter R12 | ref | Field reference -->

## Performance measurements

The values in this section are historical project measurements and engineering targets. Current devices and deployments require their own trace.

The [YouTube catalog](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/data/youtube.js) builds its index on the first video lookup. A session without a lookup skips normalizing 594 entries. The index keeps the original ranking and guest artist aliases. Run `node --test tests/catalog-videos.test.mjs` to check the first lookup and subsequent reuse.

Local search builds its popularity index on first use. It caches normalized titles per album, checks for changed credits and builds full track records as results become visible. Consecutive queries with identical rows keep decoded artwork. The selection resets for new queries and follows the active result when online results arrive. Playlist import materializes only requested tracks. Artist portraits share one visibility observer per render batch. Streaming transitions skip empty preview resets.

The December 16, 2026 comparison runs from [e405bf0](https://github.com/sr3m/sonexo/tree/e405bf0a8bd6d021885581c4b13945e89d2781a5) to [f19cef6](https://github.com/sr3m/sonexo/tree/f19cef6bfae5fdb5062761c5c927e2ca8b35331a). The [full diff](https://github.com/sr3m/sonexo/compare/e405bf0a8bd6d021885581c4b13945e89d2781a5...f19cef6bfae5fdb5062761c5c927e2ca8b35331a) excludes later Firefox and Spotify work. Both builds already contained [minification](https://github.com/sr3m/sonexo/commit/ed343922f6269214938ae564a0ae145ab7e82717).

### Local engine timing

Each song ranking prepares the seed’s track features, release year and available lyric profile once. Each candidate still passes the language, genre and optional artist filters. A new ranking picks up changed weights and new lyrics. The local catalog caches track records by album index and track title. The map requests eight results. For small catalogs, Sonexo prepares the detailed explanations for this first set and expands the cached list if a later request needs more songs. Run `node --test tests/branch-performance.test.mjs tests/affinity-loop.test.mjs` to check ranking, limits and eligibility.

Node.js 26.15 ran a catalog augmented with 300 synthetic albums of eight tracks each. The benchmark alternated revision order, discarded warm-up rounds and reported the upper median of sorted times. Output comparisons ran outside the timed region.

| Operation | Timed rounds | Before | After | Time reduction |
|---|---:|---:|---:|---:|
| Local search with 24 distinct queries | 120 | 13.495 ms | 5.676 ms | 57.9% |
| Rank up to eight recommendations | 40 | 29.997 ms | 7.141 ms | 76.2% |
| Near and outer moons for 20 centers | 12 | 201.643 ms | 53.606 ms | 73.4% |

Checks covered ordered IDs, scores, criteria and affinity flags where applicable. In a separate 50-round seed catalog test, generating five map layers fell from 25.94 ms to 14.96 ms. Timings exclude network, artwork downloads, drawing and playback.

| Area | Work avoided | Behavior preserved |
|---|---|---|
| Catalog and search | Repeated album scans and discarded track cards | First registered edition, per-track credits and spaced or unspaced queries |
| Affinity and lyrics | Per-pair profile reconstruction and explanations for rejected candidates | Scale, language and genre filters, reasons and star criteria. Each new batch sees current preferences and lyrics. |
| My Orbit and branches | Full queue sorting at each step and repeated features | Stable ties, three path choices and branch positions |

### Speed Insights

Target a [Real Experience Score](https://vercel.com/docs/speed-insights/metrics) **above 95** for both desktop and mobile at P75 on the production home page. Compare the same navigation filters and time windows before and after a release. Record the deployment, device, window, event count and aggregate score. Check the latest day separately from the rolling seven days. A single high point can coexist with a low aggregate. If the score is 95 or lower, investigate the change against the previous build and check which metric regressed when the breakdown is available. Preserve all eligible visits and privacy filters.

Run `npx playwright install chromium` once after `npm ci`. Then run `npm run perf` on an otherwise idle machine. The [browser check](https://github.com/sr3m/sonexo/blob/main/scripts/performance.mjs) starts four fresh contexts per layout (1440 × 900 desktop, 390 × 844 phone and 820 × 1180 tablet), two for startup and two with automatic rotation already active. It opens search, types a query, dismisses the results and switches map mode on desktop. On every layout, it then selects another song from Home and waits for its cover. It fails on browser errors, missing measurements or a local 75th percentile over any budget.

| Local check | Desktop | Phone and tablet |
|---|---:|---:|
| First Contentful Paint | 500 ms | 650 ms |
| Largest Contentful Paint | 1,000 ms | 1,250 ms |
| Cumulative Layout Shift | 0.010 | 0.025 |
| Longest measured interaction per run | 128 ms | 160 ms |

Chromium runs with 2× CPU slowdown on desktop and 3× on emulated phones and tablets. Each local resource gets 70 ms of latency plus its estimated gzip transfer time at 8 Mbps. External artwork uses a local fixture with 180 ms delay. Provider requests are blocked. These checks isolate regressions in the app. Live account startup, networks, video and field INP require separate verification. The test produces no Vercel score. The initial HTML requests `catalog.js` and `sonexo.js` in parallel. Both scripts use `defer` so the catalog is ready when the app starts. The browser can reuse unchanged tables across interface updates. Only the receiver at `/tv` requests `tv-receiver.css`. Local TV view and sender controls use the shared stylesheet. The regular test suite checks a 280 KiB gzip limit for the app script and a 395 KiB total for the HTML, both scripts and styles. If video and preview playback both fail, the phone in portrait shows video alternatives over the map. The player keeps its cover and controls in place.

Install both engines with `npx playwright install chromium webkit`. Run [the frame check](https://github.com/sr3m/sonexo/blob/cb3f29b2ec49232518dd09c35ec64af9d9ec2749/scripts/frame-performance.mjs) with `node scripts/frame-performance.mjs` on an idle machine with at least a 60 Hz refresh rate. It measures actual map canvas updates over six seconds of automatic rotation and another 3.5 seconds including the opening of More options. Use `--personal` for eight songs or `--large` for 160. Each My Orbit run checks the song count before sampling. The test counts a new projection only when orbit time advances and checks that a planet moves during each interval. Each interval must average more than 55 FPS. Inspect the 95th percentile of frame intervals and the count of gaps over 50 ms as well. The check covers the three layouts above and a 2056 × 1128 desktop. Chromium applies the same CPU slowdown as the loading test, except at full speed on the wide desktop. WebKit runs at full speed. A software renderer, emulation and competing workloads affect the results. Confirm display smoothness on physical devices separately.

Run `node scripts/frame-performance.mjs --zoom --large` to measure local entry and rotating expansion with 160 songs and simulated playback. Omit `--large` for eight songs. Add `--flat` to use 2D or `--phone` to isolate the phone viewport. The test counts completed flight draws and changes in projected orbit time from 100% to 93%, 93% to 80% and 80% to 68% zoom. The phone also covers 68% to 60%. Each phase must average at least 50 FPS. The report includes the 95th percentile and maximum frame interval, the count over 20 ms and stalls over 50 ms. A passing mean can still include visible stalls. The test checks that pausing restores the moons allowed at the final scale.

Opening **Compare** requests the versioned `assets/compare.js` module. It contains the report, vocabulary comparison and composition editor. Normal map ranking still uses the shared affinity engine. The loader captures the current selection when the user opens the panel. It checks the panel version before displaying a result, and saving a composition recalculates the map currently in view. Run `node scripts/panel-playback.mjs` to check that going back during the download leaves the menu in place and that reopening Compare reuses the module.

On the first song map, the center appears without waiting for the entrance animation. Automatic YouTube playback yields a frame to the browser and rechecks the selection before starting. Play gestures and restored sessions keep their own timing. When switching from 3D to 2D, existing covers and links stay visible without replaying their entrance. The renderer skips clearing the links when no path is highlighted.

The browser prepares a connection to the chart artwork host while the app loads. The player and center request their covers at high priority. Branches use lower priority, and search results use compact placeholders with lazy 160 px Apple thumbnails. Search prepares each Top 50 page in batches of 20. Closing the list resets its scroll position so reopening it avoids measuring newly inserted rows. During song changes, the map measures controls alongside the stage when its dimensions are unchanged. The animation loop reuses viewport measurements until a resize or a return from the background. If a thumbnail fails, the original remains available. Media Session retains the full cover. During rotation, browsers with Event Timing support drop one detail level after an interaction of 160 ms or more and pause upgrades for three seconds. This local adjustment stores no interaction history and sends no additional analytics.

### Rendering and memory

**Large song collections.** At the settled default zoom My Orbit draws covers for the first 48 ranked songs and gives additional priority to nearby systems, keyboard focus, playback and the next song. Secondary moons share one SVG path with a list of projected positions for hit testing. The best match retains its own button. While a panel blocks the map, the rotating view can draw distant saved songs in two paths, one for likes and one for the remaining markers. Closing the panel restores the buttons even if motion was turned off in the meantime. For a full-height side panel, Sonexo still projects every planet and connection but skips moving a cover when both its old and new positions are fully behind the panel. Floating phone panels leave the entire scene active. The connecting lines apply transparency to each stroke so the browser can draw them without compositing the entire group. Inspect a planet to restore its local controls or zoom past 105% to restore full detail. During rotation, the renderer compares subpixel motion with the last position it actually drew. This avoids accumulating drift. Run `node scripts/orbit-motion.mjs` to check the return from Discover, focus and zoom with 160 songs.

The [orbit clock](https://github.com/sr3m/sonexo/blob/28a045e919aec697f97a1a3ca952a6a61ff538e3/src/features/motion/idle-orbit.js) draws once per browser refresh in normal operation on both maps and in My Orbit. Beams share this clock while the camera moves. With a stationary camera, beams and Affinity Loop can also run above 60 fps. Flights and the paired TV camera use elapsed time, so higher refresh rates preserve trip duration and camera speed. Menus, affinity sliders and search results leave this clock running. A dialog makes the map inert for input while the underlying scene keeps drawing. A press on the map stops rotation until the last pointer is released and the five-second delay expires. Reduced motion and background tabs suspend rotation.

**Mobile blur** starts off on narrow screens and devices with a coarse pointer. The player, navigation, lyric filters and cover depth effects use the same clock as the map. The clock requires two consecutive 750 ms windows at nominal 60 Hz or faster (including 59.94 Hz). It counts every frame interval, including stalls. A slower window, a frame taking 32 ms or more, or a slow interaction drops the filters. A failed attempt triggers a six-second cooldown. Stopping the camera clears the effect. Power and data saving keep it off. Lyrics retain their timed color sweep and scale even with the filters disabled.

**Adaptive effects** start disabled on every page load. The [beam and camera clocks](https://github.com/sr3m/sonexo/blob/28a045e919aec697f97a1a3ca952a6a61ff538e3/src/features/motion/motion.js) measure intervals between frames of the visible map, including the personal view. When the browser animates the moons, the particle layer keeps the shared clock running. With only browser animations active, sampling pauses for 12 seconds after the frame rate settles. Holding the map or hiding the app discards partial measurements. Browsing a panel keeps the frame rate checks active. Two consecutive 900 ms windows above 57 FPS with no interval over 45 ms enable one eligible effect. Between 55 and 57 FPS, keep the active set. At 55 FPS or below, remove the last addition. Below 30 FPS, clear the set. Allow seven seconds of measured time before retrying. Reduced motion, still maps and detected power or data saving disable all three.

The optional [planet effects module](https://github.com/sr3m/sonexo/blob/53a06eb959d28a3db480ecc0da5d6f8a4d9102e0/src/features/motion/planet-effects.js) loads after the first successful trial. A 16 × 16 sample groups cover colors by hue, weighting opaque, saturated pixels more heavily. The dominant hue lights the inside edge. Sonexo caches up to 128 results. For an image that blocks pixel access, a masked one-pixel copy approximates the color without reading its pixels. The center uses the active theme accent and the starred song uses gold.

Each particle has its own counterclockwise speed, offset and slow oscillation. The first 3D guide supplies a closed spline. In 2D the map interpolates the radii of the direct songs. Up to 560 particles follow this path, thinning as the map shrinks. My Orbit spreads up to 205 points over the full sky, including when a single planet is open. Nearby covers bend the flow and briefly brighten passing points. The renderer uses projected positions and the moon animation clock, avoiding layout reads.

During an Affinity Loop merge, the outgoing cover’s fade contracts the particle field around the projected song center. Each particle keeps its speed and phase. On the new map, the renderer picks a direct branch for each particle, samples its current cubic curve and blends the end of the trip into the next counterclockwise arc. The SVG and the rotating canvas provide the same control points. My Orbit keeps its separate full-sky distribution.

Two of the six asteroids (three on compact layouts) approach a shared point at a random angle. Their mass scales with the cube of their size. The rebound conserves momentum and retains 78% of their relative speed along the line of impact. A brief glow and seven fragments share the contact time. The browser animates each pass without checking for collisions on every frame. The next pair starts after the previous pair fades. Turning off **Asteroids** removes the entire effect.

The particle canvas follows the display density up to 3×, 10 million pixels and 6,144 pixels per side. The minimum draw interval drops from 30 ms to 15 ms during the merge and return to orbit. Above 3.4 million pixels it stays at 45 ms. Run `node scripts/planet-textures.mjs` to generate the four light sprites and six asteroid surfaces. Run `node scripts/planet-effects.mjs` with Playwright Chromium and WebKit to check color, resolution, movement behind panels, contact timing and saved settings on a controlled clock.

**Adaptive resolution** counts intervals between automatic draws in 750 ms windows. Compact or constrained views start at the lowest detail setting and other views start at the second. The detail threshold starts at 55 fps. A window reaching 59 fps raises it to 57 fps to allow for small variations on 60 Hz displays. A window reaching 65 fps raises it to 60 fps. After eight consecutive windows in a lower range, the clock recalibrates to the current range. Raising detail takes two consecutive windows above both 57 fps and the current threshold, with no interval over 45 ms. A window at or below it lowers detail one step. The clock excludes one interval over 65 ms per window and reacts immediately to three consecutive intervals over 65 ms. After a failed increase, the next attempt requires four stable windows, or eight for the highest resolution. Each additional failure doubles the wait up to 16 windows. Two stable windows at that level clear the penalty.

| Detail | Maximum canvas pixels | Maximum pixel ratio | 3D guide subdivisions per interval | My Orbit guide samples | Curve decimal places |
|---|---:|---:|---:|---:|---:|
| Low | 820,000 | 1.15 | 1 | 24 | 1 |
| Standard | 1,650,000 | 1.6 | 1 | 32 | 1 |
| High | 4,150,000 | 2 | 2 | 48 | 2 |
| Maximum | 12,000,000 | Native | 4 | 80 | 3 |

Each dimension stays within 4,096 pixels, or 6,144 at maximum detail. The canvas never exceeds the device pixel ratio. The [3D projection](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/explore3d/explore3d.js) caches intermediate guide samples per ring and retains the original anchors. A periodic monotone cubic Hermite interpolant joins the song radii, with a shared slope at the closing point. Each resolution samples the same curve. The perspective transition also has a continuous first derivative. The links remain single cubic curves so beams and Affinity Loop can follow the same path. My Orbit uses SVG and adjusts its guide sampling and coordinate precision without resizing covers. In Albums, Genres and Artists, the four rings share a guide. The guide stays in place as covers move and updates when the projection, radii, sampling or precision change.

At minimum detail, sustained rates of 29 fps or less can reduce the target to 30 fps, then to 20 fps at 24 fps or less. The clock probes the next target when it sustains over 17 fps at 20 or over 26 fps at 30. Data saver caps automatic motion at 30 fps and keeps minimum detail.

During automatic rotation at or below 100% zoom, eligible 2D and 3D song maps draw links and light beams on the [orbit canvas](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/motion/orbit-surface.js). The 2D surface applies the same tilt and per-ring scale as the covers. The latest curves return to SVG when the user takes control. Affinity Loop reuses the moving curves and interpolates between player updates when the camera is stationary. The paired TV interpolates locally without increasing the sender rate.

Run `node --test tests/idle-orbit.test.mjs tests/3d.test.mjs tests/motion-budget.test.mjs tests/render-budget.test.mjs tests/loop-motion.test.mjs tests/orbit-flight.test.mjs tests/tv-map.test.mjs` to check frame pacing, recovery and curve alignment. The tests simulate refresh rates from 60 to 165 Hz. To measure actual draw rates, compare completed projections with browser refresh callbacks at the same zoom, viewport and playback position. A 60 Hz callback rate alone does not establish 60 distinct map frames.

Chromium simulated a 390 × 844 screen at 2× density with [Blinding Lights](https://www.sonexo.app/#ejemplo=blinding-lights), fixture artwork and 20 saved songs. Each initial-zoom automatic rotation sample lasted about 3.5 seconds.

| Metric | Before | After |
|---|---:|---:|
| Star redraws | 101 | 13 |
| Complete map frames | 101 | 105 |
| DOM nodes with 234 moons mounted | 4,027 | 3,091 |
| Event handlers with the view open | 1,665 | 711 |
| DOM nodes after closing | 3,367 | 988 |

The 2D renderer caches the initial angle and radius per record until its layout changes. Each 3D projection formats shared curve endpoints once. Each moon owns a reusable position object. Affinity Loop skips unchanged CSS values while the audio envelope keeps its own clock. Flight rendering rejects a trail only when its entire control triangle lies beyond one viewport edge, with clearance for the glow.

During rotation, the canvas and beams share cubic control points. SVG paths remain available to manual navigation and Affinity Loop. Classic and Neon cache stars, clouds and zoomed mist on a separate canvas of up to 1,650,000 pixels. The cache works at every link resolution, even with particles off. On large or constrained displays the static sky also includes the tinted dust mask once it loads. My Orbit uses the same cache on those displays without allocating a canvas for links or drawing the song map’s zoom mist. Shooting stars and twinkles still animate independently. Changing themes, zoom bands or dimensions refreshes the affected layers. If the auxiliary context fails, the map draws the sky directly and CSS supplies the dust. Links and beams still draw every frame. Leaving rotation or selecting a photographic theme releases the auxiliary surface.

The Sun’s surface rotates slowly. Softer surface grain and steadier rays reduce shimmer as the camera zooms and follows the playing song. The four plasma waves move independently. All six layers share a clock independent of playback and keep their phase when the song list refreshes, including in **Discover** and inside a planet’s system. They keep moving behind panels and pause during flights and while the app is in the background. Reduced motion disables them. If a browser restores an empty canvas context, the renderer repaints the affected layer in place.

The map releases interrupted touches and Safari gestures when the window changes orientation or the map goes into the background. This includes native sheets that cover WebKit without changing document visibility. The drift turns around the panned Sun. Resizing preserves the direction of tilt and updates the keyframes of visible moons in place while their ring assignments stay the same. One or two songs gradually change from a vertical arrangement to a horizontal one as the window widens.

Install the browser engines with `npx playwright install chromium firefox webkit` and run [`node scripts/orbit-motion.mjs`](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/scripts/orbit-motion.mjs). The check intercepts requests locally and samples animation times, Sun geometry, recovery from a blank texture, interrupted gestures, rotation, resizing and reduced motion in the minified build.

My Orbit reuses the curved SVG links as CSS motion paths for up to five solar pulses, three in lightweight views and one on constrained devices. The artwork clips to a circle after defocus so the selection ring stays sharp.

In My Orbit, **Discover** moves the song map as one interactive layer. The [renderer](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/account/orbit-layout.js) uses the same three levels of detail in 2D and 3D. With up to eight songs, it hides ordinary moons at 40% zoom and below. From there to 58%, a single SVG path draws them as points while best matches retain their covers. Both thresholds rise linearly with collection size, reaching 58% and 76% at 56 songs. Above the intermediate range, lightweight views can still group small moons up to 16 CSS pixels at or below 68% zoom. A pinch that crosses a level triggers a fresh projection.

Hidden moons skip projection, buttons, artwork, orbit guides and hit testing. The outer branch centers remain visible. Inspecting a planet restores its moons. The renderer protects keyboard focus, the playback target and the next song. Opening a planet keeps its independent rings. Zoom changes leave the recommendation graph, queue and share data intact.

The overview prioritizes the first 48 ranked covers, or 24 below 600 CSS pixels of width. The intermediate view doubles that budget. Systems in the active window and selected songs keep their covers as well. Other planets use labeled buttons with a dot in place of artwork. During a gesture, two SVG paths draw those dots by like status. Taps use the inverse screen transform to find the closest song. Individual buttons return when the gesture ends. On zoom in, returning covers share the moon rendering budget across frames. Run `node scripts/orbit-motion.mjs` to check focus, touch, zoom, a 160-song gesture and the return to individual controls.

In 3D, **Discover** loads the [dust renderer](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/account/orbit-dust.js) when the dust first appears. The renderer assigns each cloud and star a depth from the distance between orbital bands. It projects them with the same camera as the planets. The spiral keeps its shape when viewed edge-on or from behind. The canvas shares the Sun’s pan, pinch preview and idle rotation. Tilting the camera reprojects the same points. The renderer keeps one set of positions while the arms stay fixed and reuses band depths until their spacing or extent changes. During continuous rotation it computes the new positions as it draws.

The compact layer uses 384 × 384 pixels and 1,050 stars. The larger layer uses 640 × 640 pixels and 2,100 stars. Outside automatic rotation, lightweight devices, limited devices, views narrower than 600 CSS pixels and screens above 2.2 million physical pixels use the compact layer. The lowest rotation detail level uses it too. In 2D, the app loads one WebP baked from the same spiral with `node scripts/orbit-dust.mjs`. Both 2D and 3D use a slow CSS rotation and scale around the Sun. Browsers that support additive animation apply this transform after the camera projection. The dust can drift without repainting the canvas or following playback tempo. The foreground dust replaces the full-screen nebula in Discover. The [idle controller](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/motion/idle-orbit.js) suspends its camera loop while the browser turns the shared world. Opening a track pauses that turn. The regular camera still handles playback transitions and zoom cycles that start in the close view.

During playback, [My Orbit](https://github.com/sr3m/sonexo/blob/cb3f29b2ec49232518dd09c35ec64af9d9ec2749/src/features/account/orbit.js#L1327-L1395) projects the current angle on each draw. As the view opens, secondary moons fade between 93% and 92% of the starting scale, measured from 100% for smaller starting views. After the fade, the renderer skips their projection and hit targets, keeps up to 24 ranked covers plus priority systems, and draws distant planets as selectable dots. The current and next songs, the camera target, keyboard focus and the inspected system take priority. The extra spiral of dust waits for the camera to settle. The ordinary sky, moving wisps and shooting stars remain.

A pinch also suppresses secondary moons. Only manual gestures can reuse a projection. Between 91% and 80% zoom, small pinches can reuse up to 1.2 percentage points within the mounted margin. Releasing the gesture or pausing playback restores detail for the current zoom in batches. During playback the renderer waits 350 ms of camera time after the last change of scale to avoid repeated work between progress reports.

During a pinch, [the renderer](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/account/orbit-layout.js) reuses the last projection while the new viewport fits inside the margin of mounted moons. It recalculates positions when the gesture ends or the margin runs out. In a 2.5-second hands-off Chromium sample at 390 × 844 and 2× density with 42 saved songs and 258 mounted moons, attribute changes under `#orbitWorld` fell from 16,593 to zero. This measures DOM writes during steady motion. Initial loading and user input are excluded.

The memory test repeated three open, discover and close cycles. It forced garbage collection and inspected DOM counts and weak references from a 978-node baseline. Detaching six Sun textures allows the prior scene to be collected. Moons share handlers and retain accessible names before their visible labels mount.

These are operation and node counts. Memory in megabytes, battery use and temperature require separate measurements on the target device.

### Measuring the Affinity Loop transition

During the final fade, the other planets move inward one after another in orbital order. In a three-second fade, neighboring planets start up to 120 ms apart. The last planet starts within 900 ms so it has time to reach the center. Short tracks scale these intervals down. The playback clock controls the entire sequence, including when you seek. Each link follows its two endpoints, even when one planet has already started moving and the other has yet to move. The incoming cover keeps its own path and grows to fill the center.

The first moving destination loads the [liquid cover mask](https://github.com/sr3m/sonexo/blob/73e81d38e5e1aaec127672875a404687454f06eb/src/features/player/loop-fusion.js) and its styles on demand. If the module is unavailable, the two covers still move and crossfade. After the selected cover reaches the center and playback begins, [the map](https://github.com/sr3m/sonexo/blob/73e81d38e5e1aaec127672875a404687454f06eb/src/features/map/render.js) reuses that cover. The [transition clock](https://github.com/sr3m/sonexo/blob/73e81d38e5e1aaec127672875a404687454f06eb/src/features/player/loop-motion.js) holds the center alone for 140 ms, expands the connected songs over 960 ms and gives the particles 1,850 ms to return. The new audio can already be playing during a preview crossfade. Resizing the same map preserves the start time. History navigation and ordinary song selections skip this sequence.

The [particle renderer](https://github.com/sr3m/sonexo/blob/73e81d38e5e1aaec127672875a404687454f06eb/src/features/motion/planet-effects.js) uses the same curves as the visible links. Each particle travels along one branch and gradually rejoins the orbit at its usual position. The camera can keep turning during the trip. To check the timing, watch the cover alone while the player connects, then look for the first particles only after the links reach their full length. With **Particles** off, the songs and links still expand.

Run `node scripts/loop-performance.mjs` with Chromium or `node scripts/loop-performance.mjs --webkit` with WebKit. The [local fixture](https://github.com/sr3m/sonexo/blob/73e81d38e5e1aaec127672875a404687454f06eb/scripts/loop-performance.mjs) uses the unminified build, bundled artwork and a simulated provider. The 3D case marks the strongest direct match as already heard. Both cameras check the star, gold line, **Up next**, percentage and prepared video against the playback plan. The check also verifies that neighboring planets shrink at different times, the cover stands alone and the map expands before the particles leave. The fixture feeds position updates about every 220 ms near the end of a 180-second song, then confirms that the announced song reaches the player and map and that the merge layer disappears. All requests stay local.

The check counts calls to the cover merge renderer and browser callbacks with a visible merge. It reports the 95th percentile callback interval, intervals over 25 ms and synchronous handoff time. Chromium also reports cumulative layout, style and main-thread task time in milliseconds over the approximately 3.75-second sample, with 3× CPU slowdown on the phone layout and 2× on desktop. WebKit runs without CPU throttling. Callback intervals do not measure displayed frames, provider latency or production performance.

During the final fade the camera moves the covers and their links together. The audio callback continues to adjust gain independently and takes over drawing when rotation stops. Fixed-size cover layers use translation and scale inside the same outline. The canvas consumes cubic control points directly, including the incoming branch and its beam. Taking control of the camera restores the latest SVG geometry. The player keeps fractional time for audio and lyrics while updating the native progress slider at its one-percent steps.

### Playback and background work

- Loop retains its audio clock and fades while My Orbit covers the map. Returning reprojects the current track.
- Spotify suspends its timer on pause, accepts SDK seeks and resumes with one clock. The official embed also supports track URLs.
- TV camera messages stop during full-tab mirroring and when the page is hidden. They resume with a visible paired map.
- Idle motion recovers when Firefox loses a pointer release over a viewer. Video handoff and autoplay depend on browser capabilities and permissions.

```sh
node --test tests/branch-performance.test.mjs tests/render-budget.test.mjs tests/orbit.test.mjs
node --test tests/loop-motion.test.mjs tests/spotify-playback.test.mjs tests/tv-session.test.mjs tests/idle-orbit.test.mjs
```

These tests cover outputs, cleanup and continuity. The historical timings vary across machines.

**Source references**

[catalog.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/catalog.js) · [local.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/search/local.js) · [affinity.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/affinity.js) · [lyric-profile.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/lyric-profile.js) · [orbit.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/orbit.js) · [network.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/network.js) · [orbit-surface.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/motion/orbit-surface.js) · [sun.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/account/sun.js) · [orbit.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/account/orbit.js) · [loop-motion.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/loop-motion.js) · [spotify-playback.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/services/spotify-playback.js) · [spotify-embed.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/services/spotify-embed.js) · [tv-session.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/tv-session.js) · [idle-orbit.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/motion/idle-orbit.js) · [picture-in-picture.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/picture-in-picture.js)

<!-- chapter R13 | ref | Field reference -->

## Shuffle and Loop

### Playback in My Orbit

In My Orbit, pressing the Sun, a planet or a moon [pauses the orbit](https://github.com/sr3m/sonexo/blob/01840fa34c26648fb5c2c4949f1f9ab71943e038/src/features/motion/idle-orbit.js#L385-L402). This includes distant songs drawn as SVG dots. The volume slider, other player controls, zoom buttons and clicks on empty sky leave the clock running and preserve the initial five-second delay. Returning from Discover hands motion back to the camera immediately. A drag or pinch still gives the user control of the camera.

In an open song system, each visible moon has a **Play** button between its cover and heart in the tab order. Hover reveals the controls while the moons keep moving. Pressing the moon or focusing its controls with the keyboard holds the moons still while the Sun keeps moving. The controls open toward the outside of the orbit when space permits. **Play** sends that moon’s recording to the same player as the central song. Clicking the cover opens the song details.

The queue generator draws the opening song from the collection, avoiding the previous queue opener in that tab when alternatives exist. The excluded opener can still appear later.

**By affinity** gives every remaining song an exponential draw with rate equal to its personal score. Sorting the draws gives each remaining track a probability proportional to its score. **Affinity path** recalculates the best three positive links from the previous song. Without links, it uses the three highest remaining personal scores. A draw with scores 3, 2 and 1 yields probabilities 9/14, 4/14 and 1/14.

Pause and resume retain the queue. The list can specify a starting track. Reload restores the personal view, camera and selected system. Temporary imported lists are excluded.

### Shuffle without changing the song

The selection is without replacement. Fresh titles come first, then seen ones and finally the current view when alternatives run out. This excerpt shows the inner selection loop.

```js
  while(rows.length&&selected.length<limit){
   let best=Infinity,index=-1;
   for(let i=0;i<rows.length;i++){
    const {score,artist}=rows[i],uses=artists.get(artist)||0;
    if(affinityOtherArtist&&uses)continue;
    const rank=-Math.log1p(-random())*(1+2*uses)**2/score**3;
    if(rank<best){index=i;best=rank}
   }
   if(index<0)break;
   const [next]=rows.splice(index,1);
   artists.set(next.artist,(artists.get(next.artist)||0)+1);
   selected.push(next);
  }
```

For the same random draw, doubling the score divides the rank by eight. With the artist filter off, one prior use of an artist multiplies the rank by nine. With it on, the draw skips that artist for the remaining slots. The minimum wins. The original map stays recoverable across successive shuffles.

### Advance without repeats

The [session controller](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/affinity-loop.js) honors an explicit queue choice first. Otherwise [nextInLoop](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/next-in-loop.js) scans the visible direct links once, keeping the highest unrounded score that passes the language and [artist](#different-artist-in-affinity-loop) filters. It skips the reference, origin, recently heard and scheduled recordings, and failed attempts. This takes linear time in the visible links and requires no sort or pairwise matrix. Only an empty eligible set triggers a catalog search.

Before Loop starts, the [star panel](https://github.com/sr3m/sonexo/blob/f6acd9a937694dc8e7aa2b62ef0b654dbcd61860/src/features/settings/affinity.js) runs the same eligibility check on direct links without reserving a track. It previews the starred song when eligible, explains any exclusion and shows the alternative. If no direct link qualifies, it announces a catalog search and leaves that work to Loop. On the current song map, [Loop](https://github.com/sr3m/sonexo/blob/f6acd9a937694dc8e7aa2b62ef0b654dbcd61860/src/features/player/loop-motion.js) locates the exact edition returned by `loopCandidate()`. The recording key can group several editions for repeat prevention. The edition ID identifies the one that will play. While Loop is active, `showLeader` uses `graph.loopIndex` for the star and gold line. Turning Loop off restores the direct ranking in `graph.leaders[0]`.

A catalog choice can temporarily take a slot beside the origin, even when the player leaves room for just two covers. The original selection stays in `active`. A choice outside the displayed rows can use a thumbnail beside the center without mixing local and acoustic scores. When the route has no destination the map clears the highlight.

Every redraw of the playing song runs `syncMapPlayer`. A resize can replace the eligible rows, so the player checks any prepared media against the new destination. The open detail panel follows the same redraw and preserves an alternative selected for comparison. After a request, `currentSample` holds the incoming track while `loopSeed` still identifies the last confirmed song. During this interval the outgoing map keeps the incoming recording highlighted even if the ranking changes. Other song maps hide their gold line until they have a playback destination.

Run `node --test tests/affinity-order.test.mjs tests/leader-affinity.test.mjs tests/loop-motion.test.mjs tests/player.test.mjs` to check edition identity, queue changes, compact maps and playback. The [browser fixture](https://github.com/sr3m/sonexo/blob/41ded9552a309b0a89e33646f9b9af7d06428ce4/scripts/loop-performance.mjs) also starts a route in My Orbit, checks the switch to the current song’s map and delays provider confirmation through a redraw. It compares the gold line, star, **Up next**, prepared video and requested recording, then checks **Previous** followed by **Next**.

The player reserves a key **when scheduling**. A track skipped during loading stays excluded. Navigation keeps up to 80 items. Dropping an old queue entry leaves its visited key intact. Exhaustion ends the route and consecutive failures are bounded.

**Source references**

[orbit.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/orbit.js) · [orbit.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/account/orbit.js) · [reload.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/reload.js) · [src/core/shuffle-affinity.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/shuffle-affinity.js) · [src/features/player/next-in-loop.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/next-in-loop.js) · [src/features/player/affinity-loop.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/affinity-loop.js)

<!-- chapter R14 | ref | Field reference -->

## Playback

Open **Customization** below the profile in [More options](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/mobile/menu.js) on the map or in My Orbit. [Appearance settings](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/settings/appearance.js) apply the saved `theme` (`classic`, `neon`, `carina` or `trifid`) and `covers` (`round` for Circle or `original` for Square) at startup. The [panel](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/settings/customization.js) loads its controls, styles and image credits when opened. Changes leave playback and affinity weights intact. **Back** restores focus to **Customization**.

Under [**Adaptive effects**](https://github.com/sr3m/sonexo/blob/2f9640ee1e91f059f1efe23889df1bde02887d9a/src/features/settings/customization.js), choose **Auto** or **Off** for each effect. Guests save the policy locally. Signed-in profiles sync only the choices `planetGlow`, `particles` and `asteroids`. The measured frame rate and active set stay in memory. Switching an effect off removes it immediately. Returning it to Auto starts a new trial.

The [theme styles](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/styles/appearance.css) select one [nebula photograph](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/README.md#license-and-attribution) for the active theme. The WebP frames measure 1920 × 2880 in portrait, 1920 × 1200 in landscape and 3840 × 2400 on large or high-density landscape screens. The build fingerprints each image. Classic and Neon skip these files.

All four themes share a [dust mask](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/motion/map-dust.css) behind the map. Two radial gradients tint small areas of the outer clouds using each theme’s palette. They share the original mask and opacity, keeping the center dark. CSS adds a slow drift to the landscape or portrait transform. Run `node scripts/map-dust.mjs` to regenerate the 1600 × 1000 background and the 480 × 504 WebP that holds three small dust textures.

The [moving dust](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/motion/motion.js) shares the stacking order of the map covers, planets and moons. Six wisps follow curved paths at three depths. Larger views can show three more. Each pass takes 156 to 276 seconds. The closest grains shift gently within each wisp over 44 seconds. The [texture generator](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/scripts/map-dust.mjs) softens the grains and limits fine noise before encoding the WebP. Opening a planet replaces the wider paths with arcs sized to its moon orbits. CSS animates transforms and opacity without a per-frame JavaScript loop. The wisps ignore pointer input, pause during gestures and disappear when reduced motion or data saving is active.

Carina and Trifid use a static photo at 3.5% opacity and 45% saturation under the dust. The [rotating map](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/motion/orbit-surface.js) skips the sky canvas and draws only connections and beams above these layers. Starting in Carina or Trifid defers the star field and both mist images until the first switch to Classic or Neon. Twinkling stars and meteors run independently. Classic and Neon draw nine paths directly into a single canvas, with SVG as a fallback. They keep the animated stars and mist at 10% of their original intensity. The distant cloud completes a cycle in 168 seconds and the foreground mist in 144 seconds. When the background is moving, the rotating map uses the same periods at normal speed and adjusts them with the orbital clock. In all four themes, [distant stars](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/motion/motion.js) pulse independently over 4 to 9 seconds. The map and My Orbit share 32 points, or 14 on compact or limited devices, and one [shooting star](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/motion/motion.css). It appears every 6.5 seconds, including in Discover. Each pass lasts about 1.2 seconds. CSS pauses the effects during gestures, flights and when the view is covered. Reduced motion and data saving disable these animations. Keep the canvas colors in sync with the SVG palette and the [TV receiver](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/tv-map.js) in sync with the theme identifiers.

On phones, **Adjust affinity** appears just below **Saved** under **More options → Your music**. Pinch to zoom on the map. Desktop users can still use the toolbar or mouse wheel.

**More** gives Profile and Saved separate entries. Playback groups providers and preferences. Change video loads results on demand. **More options → View → Cast screen** and the player’s **More (⋯) → Cast** action both open the same [screen sharing panel](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/display.js). The menu entry stays available even when the player is visible. **Back** returns to More options when you enter through the menu.

The [panel controller](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/shared/panel.js) keeps a stack of callbacks for menus that can be reopened. **Back** rebuilds the previous panel with current settings and restores its scroll position and triggering button when available. Reopening a panel after a service refresh adds no extra step. **×**, **Escape** and a click on the backdrop clear the stack. To check this, open **More → Playback → Change video**, go back twice and confirm that Playback has focus in More.

On phones, Explore and Like appear immediately to the left of Play when available. The mobile bar hides Volume and Close. The embedded YouTube video keeps its sound control. On desktop, Like, Volume and Close stay together on the right. The YouTube tile has equal top, bottom and left margins. On phones and desktops, **Lyrics** sits beside Affinity Loop and **Share** stays beside **Save**. **Up next** appears beside Affinity Loop only while the loop is active. **More (⋯)** groups album details and casting. On phones it also includes available video and service links. Tap outside the menu or press Escape to dismiss it.

The [web player](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/player-tools.js) anchors **Share** above its button when the viewport exceeds 680 px in width and 500 px in height. Compact layouts, the iOS app and the map’s own Share button use a panel. Both views display [sharing actions](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/library/galaxies.js) and **View my galaxies**. Opening either view creates no public link. **Back** from the social editor restores the same map and returns focus to the editor button. The bookmark handles saving and updating galaxies. Run `node --test tests/galaxy-reload.test.mjs tests/music-shortcuts.test.mjs` to check these flows.

The transport groups controls and tools in `#playerRows`. For audio playback, the cover spans both rows unless the Spotify embed supplies its own artwork. With YouTube docked on desktop, `display: contents` preserves the grid and the same iframe. The volume panel and the floating lyrics reader then share the stacking context of `#transportDock`. The [docked layout](https://github.com/sr3m/sonexo/blob/main/src/features/player/transport-dock.css) places `#volumePanel` above `#lyricDock.freeLyrics` so the slider and mute button receive clicks where the panels overlap.

The service bar checks available sessions. A failed YouTube attempt can fall back to an Apple preview while preserving the track and queue. **Change video** can show up to ten results. The [YouTube ranking function](https://github.com/sr3m/sonexo/blob/2d1cce10975307b687b9db26817a73988e0b17b3/src/data/youtube.js) keeps the provider’s order when neither search nor the catalog identifies a preferred recording. Labels such as “No Lyrics” and “Non-Vocal” keep those versions available as alternatives without giving them lyric video priority.

**Matching the recording length.** The [player](https://github.com/sr3m/sonexo/blob/2d1cce10975307b687b9db26817a73988e0b17b3/src/services/youtube-playback.js) sends the album track length in whole seconds as the optional `duration` parameter. Apple and MusicBrainz search results can supply it before the album opens. The [resolver](https://github.com/sr3m/sonexo/blob/2d1cce10975307b687b9db26817a73988e0b17b3/api/youtube.js) reads the displayed length from public results or [contentDetails.duration](https://developers.google.com/youtube/data/reference/rest/v3/videos#contentDetails.duration) from the existing availability check. It ranks the results before limiting the list. Requests for different track lengths share the same upstream search. The player repeats the comparison when it merges the results with the local catalog.

Only credible matches for the requested song and artist can gain priority by length. If one is within three seconds of the album track and another differs by more than five, the player favors matches within five seconds. This leaves room for rounding and brief silences. When the album length is missing, two different channels can supply a reference if their matching recordings agree within two seconds, the groups agree within three seconds overall and the music video is over five seconds longer. Without enough evidence, an official audio upload or an artist recording can still take priority over a clip with unknown timing. The player keeps manual choices and playlist IDs first. Duration affects selection only. A longer video can also have an outro, so the player cannot infer the start of the vocals from the length difference.

In **My Orbit → Share My Orbit**, choose **YouTube Queue** to open up to 100 unique videos in orbit order. For larger orbits, choose **Top 100 by plays** or **100 at random**. Sonexo skips unavailable matches and duplicates, filling gaps from the same orbit. Preparing a queue does not publish an orbit link or save a playlist.

**YouTube Queue** starts with the song playing when you press the button, or the selected song if playback is idle. Direct connections follow in descending affinity order, then additional matches fill up to 20 unique videos. If the first video is unavailable, choose another video and retry.

When the visible and audible songs differ, identify the map center, `queue[position]` and the actual provider separately. The player checks the index, chooses video or audio, reuses a preview transition when possible and assigns a request ID. Late responses for older tracks must be discarded.

| Source | Playback path | First check |
|---|---|---|
| Preview | Resolve edition and Apple URL. `play=1` can return 307. | Storefront, track ID and sample availability |
| Apple Music | MusicKit uses developer signing, listener authorization and storefront matching. | Token expiry and edition availability |
| Spotify | OAuth with PKCE authorizes the browser. Web Playback SDK creates the device. | Account eligibility, local device and playback scope |
| YouTube | Resolve an ID, then wait for confirmation from the official viewer. | Embedding permission, autoplay and region |

A saved YouTube choice wins. Keyed searches use API candidates. Public links and the bundled index have limited coverage. Automatic recovery can try up to five video IDs in total, including the first. A deliberate pause must stop advancement. Docking and detaching reuse the same viewer.

### Volume normalization

Open **Playback → Normalize volume**. On mobile, start in **More options**. The [volume controller](https://github.com/sr3m/sonexo/blob/1e9efec9ff94ac03e8e6670dc96e0e5eaa459652/src/features/player/volume.js) keeps the listener's master volume separate from per-track corrections and Affinity Loop fades. **Normal** is the default. **Off** restores the listening level and preserves saved corrections for later.

**Try it while listening.** Set a comfortable volume on a familiar recording. If the next track sounds too loud, press **−** twice beside **This track** to lower its adjustment by 2 dB. Play the first track again to check that its level stayed the same. Return to the second track on the same service to check that Sonexo remembered the correction. The [in-app guide](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/settings/guide.js) covers these controls in English and Spanish under **How Sonexo works → Normalize volume**.

| Mode | Target for measured previews | Initial adjustment on a volume-only player |
|---|---|---|
| Quiet | −18 LUFS | −4 dB |
| Normal | −14 LUFS | 0 dB |
| Loud | −11 LUFS | +3 dB |
| Off | Bypass | Bypass |

**Live measurement.** The [preview graph](https://github.com/sr3m/sonexo/blob/1e9efec9ff94ac03e8e6670dc96e0e5eaa459652/src/features/player/preview-meter.js) loads a [48 kHz AudioWorklet](https://github.com/sr3m/sonexo/blob/1e9efec9ff94ac03e8e6670dc96e0e5eaa459652/src/features/player/loudness-processor.js) on demand. It uses the K-weighting filters, 400 ms blocks at 100 ms intervals, absolute and relative gates, and four-phase peak interpolation in [ITU-R BS.1770-5](https://www.itu.int/rec/R-REC-BS.1770/en). It measures the part of a mono or stereo preview heard so far. When sufficient energy passes the gates, the worklet reports an estimate every half second. The panel shows the input **Average** and **Target** in LUFS. Automatic boosts and reuse of a measurement on later plays require 27 accepted blocks. Normal begins at unity without a previous estimate. The peak limiter releases after a transient. An explicit trim can still raise the level. The requested gain is capped at +6 dB and the peak target is −1 dBTP. A short or dynamic recording can finish below the target. A preview never determines the loudness of a full recording. Incompatible browsers, data saver and missing cross-origin permission fall back to ordinary playback.

**Audio measurement unavailable.** YouTube, MusicKit and the Spotify Web Playback SDK expose player controls on supported devices. Their volume curves vary. In Normal the initial adjustment is zero. Other modes and saved corrections use relative adjustments capped at +6 dB and the maximum player level. Sonexo verifies the result. The Spotify embed and players that reject volume changes keep their own controls. Sonexo cannot measure these streams or control external apps, hardware volume or CarPlay output.

**This track.** Use the two buttons to adjust a recording in 1 dB steps within ±6 dB and the available headroom. After three distinct track adjustments on one service, new tracks use the rounded median of up to nine recent adjustments on that service. The volume slider, mute and fades never train the estimate. Up to 160 corrections and the mode stay in local browser storage, separate by Sonexo profile. Use **Clear learned levels** to remove them. Preview measurements stay in memory. The feature never opens the microphone, stores audio or sends audio to a server.

Run `node --test tests/volume.test.mjs tests/player.test.mjs` to check reference tones, peak handling, silence, provider handoff, crossfades and late callbacks.

### Spotify sign-in and playback

Register the exact Spotify return URL `https://www.sonexo.app/`. A local loopback URL must include its port. Set `SONEXO_SPOTIFY_CLIENT_ID` and keep the client secret out of the app. Public browser authorization and direct export are disabled at build time when `SONEXO_SPOTIFY_PAUSED=1` or a profile restriction is present. Embeds remain available.

For private playback, set `SONEXO_SPOTIFY_PROFILE_SHA256` to the lowercase hexadecimal SHA-256 of the lowercased Sonexo profile name in UTF-8 without a newline. Set `SONEXO_SPOTIFY_LINK_KEY` to 32 random bytes encoded as 64 lowercase hex digits. Keep both in production server variables. The profile must have Google sign-in linked. Removing the key disables private authorization and replacing it requires relinking. Unlink before retiring the key.

[Profile actions](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/server/spotify-link.js) use the authenticated session, canonical origin and session batch key. `spotifyBegin` stores a PKCE verifier and single pending state on that session. `spotifyLink` checks the callback, exchanges the code and validates access with Spotify's current-user endpoint. The server encrypts playback tokens with AES-256-GCM and binds them to the profile ID and OAuth client. Profile reads expose only link status and display name. `spotifyToken` reuses a valid access token or renews it and saves any rotated refresh token. `spotifyUnlink` clears credentials and pending flows. A provider-issued access token can remain valid until it expires. Run `node --test tests/profiles.test.mjs tests/spotify-playback.test.mjs` for isolation and renewal tests.

The [playback client](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/services/spotify-playback.js) requests `streaming` and `user-modify-playback-state` through authorization code with PKCE. It checks the state, origin, client, tab, profile and 15-minute time limit. After authorization, the [account panel](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/account/account.js) waits for the Web Playback SDK device before selecting Spotify. It restores the song, album or track link unless the listener has already moved on. The play request targets that local device. A canceled or rejected connection offers the original selection without starting another service. Playlist export requests its own permission separately.

The [embedded player](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/services/spotify-embed.js) calls `play()` once when a track is ready. After a pause, Sonexo calls [`resume()`](https://developer.spotify.com/personal/documentation/embeds/references/iframe-api) on the existing controller to keep the playback position. With an active embed the transport dock leaves the title, artwork, progress and play button to Spotify. The direct login link shown while linking is paused opens Spotify independently and grants Sonexo no permissions.

The embed checks the selected ID, current chart and bundled track index first. For missing IDs it reuses artist and global reports from `/api/streams`. Only 22-character IDs from recognized track links qualify. Starred guest entries and conflicting matches are excluded. A manual miss retains the current queue and offers a link form. An automatic miss uses the existing ten-miss limit and ranks again from the last track that played.

After playback starts, a paused update in the last 150 ms can end the track. A paused reset to zero also qualifies if the last near-end report was less than 8.5 seconds ago and no seek is pending. The near-end window is the shorter of 6.5 seconds and 20% of the duration. The adapter checks for completion before it checks buffering and ignores stale controllers. Automatic YouTube playback does not take over Spotify transitions. If a browser requires a gesture, press Play in the Spotify card.

The [Personal tier](https://developer.spotify.com/personal/documentation/web-api/concepts/access-tiers) requires a Premium owner and supports up to five additional authorized accounts. Before public rollout, verify the appropriate tier and seek Spotify approval for the multi-service experience under the [developer policy](https://developer.spotify.com/personal/documentation/policy). A successful OAuth redirect alone does not confirm playback access.

Run `node --test tests/spotify*.test.mjs tests/music-shortcuts.test.mjs tests/apple-playback.test.mjs` for simulated sign-in, rejection, renewal, device and playback checks. With approved access, verify a real track beyond preview length, pause, seek, reload and disconnect. The Spotify player does not feed lyrics, story audio or My Orbit listening counts.

### YouTube and tab changes

**More → Playback → YouTube fades** defaults to on. The local `youtubeFades` preference works independently of autoplay, volume normalization and Affinity Loop. On supported devices the volume rises from 80% to 100% of the chosen listening level in 150 ms. It falls to 80% during the last 500 ms. The three-second cover animation keeps its own timing. Pausing holds the transition and seeking recalculates it.

For a new video with fades enabled, Sonexo requests playback after setting the initial level. The [YouTube IFrame API](https://developers.google.com/youtube/iframe_api_reference#Changing_the_player_volume) accepts integer percentages. Rounding keeps a positive setting at or above one step. The listener controls mute. The active viewer carries the listening level across a track change or Picture-in-Picture transfer. The adapter filters delayed replies to recent volume commands for up to 750 ms, even when both ramps pass through the same percentage. The [YouTube playback requirements](https://developers.google.com/youtube/terms/required-minimum-functionality) allow one automatic player at a time. Videos play sequentially and loading can introduce a gap. Run `node --test tests/youtube-playback.test.mjs tests/youtube-controls.test.mjs tests/player.test.mjs tests/loop-motion.test.mjs tests/volume.test.mjs` to check the transitions.

Affinity Loop, albums and ordered playlists prepare the next YouTube video ID at 40% progress or within 35 seconds of the end. Offline status and data saving block preparation. A confirmed native iOS PiP session can prepare a successor while hidden and before the usual progress thresholds. When possible it switches tracks in the same visible player. A missed end event can be recovered when the player reports that the current video has ended.

Choose **Playback → External links and accounts → Open in YouTube Music** to open the current video with a time parameter or search for a song. The receiving app controls availability and seeking. Embeds can still pause for buffering, ads, autoplay restrictions or a hidden player.

When no session is being restored and neither Apple Music nor Spotify is selected, **More → Playback** shows YouTube autoplay. It also offers continuous playback on iOS or where Document PiP is supported. `youtubeAutoplay` and `youtubeContinuous` default to `on` and respect a stored `off`. The obsolete pop-up preference has no effect.

Playback begins inline. An automatic request requires a hidden document and a playing track. Chrome and Edge allow 500 ms for a Media Session action before pausing a hidden viewer. Firefox allows 850 ms for native PiP handoff where available. A failed request preserves position. Video handoff never uses `window.open`.

On return, Sonexo cancels a pending automatic request or closes automatic PiP and restores the embedded viewer. Firefox also checks focus to detect a real return. Explicit Document PiP stays open until closed. The queue and Loop can switch tracks within the same Document PiP session.

On iPhone and iPad, the system handles PiP. When the user requests full screen and iOS hides Sonexo between the new player's ready and playing events, Sonexo allows up to 850 ms for the browser to report the frame in PiP. An unconfirmed transfer pauses. No background play command is sent. While the page is hidden the stall timer ignores a frozen iOS player clock. On return Sonexo reads the player state and respects a pause, even if the SDK missed the event.

On natural completion Sonexo can reuse the visible iOS full-screen player with [loadVideoById](https://developers.google.com/youtube/iframe_api_reference#loadVideoById). A hidden page needs confirmed PiP to start another video. WebKit may report PiP only inside the embed. The native app can relay entry and exit, and the page checks the event source against the active frame and its exact YouTube origin. Position changes, a paused clock and a late end event for a different video cannot select the next track.

With confirmed iOS PiP, Sonexo can prepare the next video ID early using the existing metadata lookup. Only one video player runs. A playlist, album or Affinity Loop keeps its normal order and stopping rules. If both playback preferences are on, a standalone song can lead to an unplayed affinity match while PiP stays active. This leaves the Loop setting unchanged. Closing PiP, disabling continuous playback or running out of matches ends single-song suggestions.

The iOS Home Screen menu puts **Continue on YouTube** first and keeps the full-screen option available. A zero clock after suspension can use the last saved position. YouTube controls seeking and subscription eligibility. For device checks, try switching apps immediately after opening PiP and again during playback. Check a manual pause and return, then repeat in Safari. Automated tests simulate the ordering of player and visibility events. They cannot establish [native PiP availability in installed web apps](https://bugs.webkit.org/show_bug.cgi?id=303885).

An autoplay rejection before `onReady` leaves the SDK request pending. A confirmed autoplay block cancels retries and keeps the official player visible with a prompt below it. Pressing Play in the video clears the prompt. Returning before playback starts restores the original position unless the listener explicitly paused. A viewer stuck loading for 14 seconds without a blocking event returns to the original player. A failed start keeps volume and buffer. After successful playback, `seekTo` runs only when positions differ by more than 350 ms. A changed track rebuilds the viewer at the current selection. Manual pauses survive handoff.

[Browser-specific controls](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/README.md#youtube-picture-in-picture) · [Chrome automatic PiP](https://developer.chrome.com/blog/automatic-picture-in-picture-media-playback)

**Source references**

[menu.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/mobile/menu.js) · [account.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/account/account.js) · [transport-dock.css](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/transport-dock.css) · [music-services.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/music-services.js) · [player.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/player.js) · [youtube-controls.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/youtube-controls.js) · [lyric-reader.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/lyric-reader.js) · [src/features/player/player.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/player.js) · [api/preview.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/api/preview.js) · [src/services/musickit.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/services/musickit.js) · [src/services/apple-playback.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/services/apple-playback.js) · [api/musickit.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/api/musickit.js) · [src/services/spotify.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/services/spotify.js) · [src/services/spotify-playback.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/services/spotify-playback.js) · [api/youtube.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/api/youtube.js) · [src/services/youtube-playback.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/services/youtube-playback.js) · [picture-in-picture.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/player/picture-in-picture.js) · [youtube-playback.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/services/youtube-playback.js) · [youtube-playback.test.mjs](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/tests/youtube-playback.test.mjs) · [youtube-controls.test.mjs](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/tests/youtube-controls.test.mjs)

<!-- chapter R15 | ref | Field reference -->

## Library and profiles

**My library → Saved songs** includes both liked and bookmarked songs. A song with both marks appears once and stays until you remove both. Frequent plays alone only qualify a song for My Orbit.

| Action | Saved data |
|---|---|
| Save a song | Musical reference in the library |
| Share a galaxy | Center and up to eight direct connections with indicators in a public link |
| Similar playlist | Up to 15 tracks scored against the original reference |
| Listening history playlist | 5, 10, 20 or 50 distinct plays in playback order |
| Export | References the destination can resolve. Check the confirmed total before retrying. |

### YouTube playlist export

`showMix` passes a selection copy and player references to `showTransfer`. The temporary queue uses available links and public lookup. Private export requires [Google client configuration](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/README.md#export-to-youtube).

1. Opening the destination loads Google Identity Services. Creating a private playlist requests `youtube.force-ssl` and checks the grant. The temporary token stays out of Sonexo's server.
2. `playlistVideo` checks the user's choice, active playback, cache and catalog. Direct export searches unresolved tracks by artist and title with `search.list` and validates availability with `videos.list` while preserving order.
3. With videos available and the panel still open, `playlists.insert` creates a private list. Each `playlistItems.insert` waits for the previous confirmation. Duplicate IDs are inserted once. After creation the operation can continue with the panel closed while the page stays active.
4. Quota or network failure leaves a confirmed count and a link when available. Inspect the destination before retrying. Mock tests cover order, cancellation and partial transfers.

### Galaxy format

A snapshot requires a song. For the current ordinary map, the function can use visible direct connections. Otherwise it can calculate related rows for the requested song.

```js
 const onMap=v=>v.id===cur.id&&!graph.atlas&&!graph.disc;
 const connections = v => onMap(v)
   ? graph.records
     .filter(p => p.depth === 0 && p.v.t)
     .slice(0,8)
   : related(v,8);
 function snapshot(v=cur,edges){
  if(!v.t)return;
  edges??=connections(v);
  return [encodeTrack(v),edges.map(p=>[encodeTrack(p.v),Math.round(limit(p.score||0,0,24)*1000),
   !!p.origin, !!p.starEligible,
   (p.criteria || []).filter(k =>
     Object.hasOwn(defaultWeights,k)
   ), p.linked !== false])];
 }
```

The first field encodes the track. The second stores thousandths of the internal scale from 0 to 24,000. For example, 18,000 means 18/24 or 75%. Origin, star eligibility, known criteria and link status follow. Validation checks edge count, types and ranges.

Legacy links serialize UTF-8 JSON using URL-safe Base64 after `#g=`. The [link handler](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/server/galaxy-links.js) accepts the original array or a new `{data, card}` object. The card stores bounded positions in a 240 × 152 frame, the highlighted index and one of three accent colors. These values come from the same [layout](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/library/galaxy-layout.js) as the Share panel. The private library name stays out of the request. A thirteen-character path token identifies the selection and its layout.

### Shared orbits

[My Orbit sharing](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/share/orbit-share.js) creates a public link only when the listener requests one. The [schema](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/share/orbit-data.js) requires three fields. `view` selects the initial tab, `orbit` contains ranked track tuples and `albums` contains album bookmarks with an empty track title. The combined limit is 500 items and 512 KiB. Ordinary galaxy requests retain the 24 KiB limit. Both formats use the existing immutable short links. New links can also carry a public `alias` of up to 32 characters and `points` for up to twelve visible planets. Each point stores a music index, two screen coordinates relative to the centered Sun and a cover radius on a 240 × 152 grid. Earlier count-only moon markers still work. In Songs, an optional fifth field captures the tilt, aspect ratio, phase and up to eight nearby moons per planet. The public image and share panel use the same ellipse projection. Only bundled album IDs can supply extra artwork. The renderer reuses planet covers, requests up to eight additional covers and draws small shaded moons for missing images. The server validates these tuples and renders a 1200 × 760 JPEG from approved covers and a static composite of the solar layers. Open Graph and Twitter cards use the same title and image. Earlier links retain the generic title and default layout.

Search accepts Sonexo links from the current origin and the two public Sonexo hosts. **Open here** and ordinary in-app link clicks keep the current document and player. The installed app asks the OS to reuse its window through `launch_handler` and `launchQueue`. External apps and browsers can choose a new tab. Modified clicks retain the browser’s usual behavior.

Visitors load a separate collection. Their device recomputes groups, bonds and moons from the music and its available catalog. Individual bookmarks use the visitor's existing storage. Sharing the visited orbit forwards the original link. The editable name defaults to the local Sonexo username or Guest. It is a public label, not a verified identity. Provider identifiers, session details and individual play, search and like records stay private. The public order reflects the sender's ranking. Deleting a profile or changing a bookmark leaves existing links intact.

The share dialog and JPEG use the same precomputed nebula. Run `node scripts/orbit-sky.mjs` to rebuild it from seeded dust lanes and star clusters. The browser loads this background only when the share card appears.

The [flight renderer](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/share/flight-sky.js) moves the current orbit down and left, centers the ship, reuses a pre-rendered spiral disk and projects individual stars at different depths on approach. The camera looks forward over three animated exhaust plumes. The 704-pixel disk decodes in parallel with the flight module and fades in when ready. Its black background blends additively. During the flight, affinity rankings yield between sources after about 3 ms of work. The orbit mounts its moons in batches and measures destination covers separately from the map swap. The browser loads the versioned flight module on demand for explicit trips with motion enabled. Shared visits allow 1.6 seconds for the module to load. Local trips allow 450 ms. Navigation continues immediately on failure or timeout. The background camera and the map's light timer pause during the flight. A hidden tab or open panel keeps the timer paused after arrival.

**Personal trips.** Opening My Orbit from the music map or the library takes about 2.1 seconds. Closing it takes about 2.5 seconds. The map stays mounted so its selection, zoom and tilt survive both trips. The black hole opens over the original center cover or the middle of the viewport when the cover is offscreen. Local trips reveal the live destination without waiting for artwork. Exploring a song, restoring a view and opening a playlist avoid a second transition. At the exit, the renderer batches curved trails by color and brightness and blends blue light into the returning Sun.

The map holds the sky texture still above 1.6 million CSS pixels, on limited devices or after three consecutive intervals over 90 ms on the existing light timer. A viewport area change resets the timing decision. The search panel compares the rendered rows for the current query before replacing any artwork. The player updates playback icons only when needed. My Orbit refreshes its planet highlights when the current track, next track or playback state changes.

On desktop and mobile, the map reuses the background for subpixel changes and skips unchanged cover transforms. Spotify indexes local recording IDs on demand. The TV receiver validates each full scene and every camera packet, then reuses the accepted scene for camera updates. It updates controls only when their values change.

At ignition, the halo expands at a constant speed. Its bright rim and the bend in the star trails follow the same ellipse and fade together. The destination mounts after the halo clears the screen, before the camera turns toward the Sun. Hidden covers skip their individual transitions until the collection starts to fade in. The galaxy keeps its orientation during the approach. **Back to My Orbit** pulls the visible planets toward a black hole. The [solar lens](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/share/solar-lens.js) samples the Sun’s corona and surface through an approximate inverse point-mass lens. A 192 or 320 pixel buffer limits the cost of forming the two arcs and the bright ring. Browsers that block pixel access can show the source directly. The [transition](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/share/orbit-flight.js) keeps the same star field and camera motion through the collection change. As the ring contracts into the destination Sun, points of light spiral out into the mounted covers. The shared outbound flight takes about 3.7 seconds and the return about 4.2 seconds. A bounded wait for artwork adds at most a second. Skip, Escape, resizing and tab hiding complete the transfer immediately. Reduced motion and still maps bypass both animations. See [flight tests](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/tests/orbit-flight.test.mjs). Test a guest opening a link, bookmarking one song and one album, exploring a planet, returning to the visit and then opening My Orbit in a second browser. See [orbit sharing tests](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/tests/orbit-share.test.mjs).

### Link previews

The [page renderer](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/server/galaxy-page.js) sends the song title, artist, canonical link, Open Graph fields and X card in the first HTML response. For example, *For Now* becomes **For Now's Galaxy**. The app reads the embedded JSON before autoplay. It can retry through `/api/galaxy?id=…` if the store was unavailable. Existing array-only records use a default orbit.

The [image renderer](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/server/galaxy-image.js) loads only on a preview request. It draws a 1200 × 760 JPEG with the nebula, curves, circular covers and gold highlight. Artwork comes from the bundled catalog or validated Apple thumbnails. Missing artwork gets a color gradient and a shorter cache lifetime. The server accepts no screenshot upload. Run `node --test tests/galaxy-preview.test.mjs` to check the metadata, JPEG, old links and privacy boundaries.

### Two devices edit one profile

A local marker avoids unnecessary guest requests. An HttpOnly cookie authenticates the session. The server derives a password verifier with scrypt and returns the name, preferences and revision.

**Timeline of a conflict**

1. Device A saves the theme at revision 7. The server accepts it and returns revision 8.
2. Device B submits the playlist at revision 7. The server responds with 409.
3. Device B reads revision 8 and compares the playlist with its last baseline.
4. An unchanged playlist allows a retry at revision 8. A changed playlist requires conflict resolution.

The server checks the revision and storage conflicts. The client compares pending keys with its last read. Two edits inside one playlist affect the same key, so a stale copy cannot silently replace it. Local test accounts disappear on restart. Production uses private Vercel Blob storage.

**Source references**

[playlist.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/playlist/playlist.js) · [transfer.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/playlist/transfer.js) · [youtube-export.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/services/youtube-export.js) · [youtube-playback.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/services/youtube-playback.js) · [youtube-export.test.mjs](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/tests/youtube-export.test.mjs) · [src/features/library/galaxies.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/library/galaxies.js) · [galaxies.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/library/galaxies.js) · [galaxy-links.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/server/galaxy-links.js) · [galaxy-cards.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/library/galaxy-cards.js) · [src/features/account/session.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/account/session.js) · [server/profiles.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/server/profiles.js)

<!-- chapter R16 | ref | Field reference -->

## Server and tests

On Vercel, [the install and build commands](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/vercel.json) remove `npm_config_cache_dir` and `NPM_CONFIG_CACHE_DIR` from the environment passed to npm. This leaves the supported `npm_config_cache` setting intact. Installation uses `npm ci` with the committed lockfile.

When updating esbuild, inspect its new `install.js` and run `npm install-scripts ls`. After review, run `npm install-scripts approve esbuild` and check that [allowScripts](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/package.json) names the exact version in the lockfile. Verify with a clean install and build.

Use Node.js 26. Run `npm ci` once, then `npm run dev` at the repository root. The development server tries ports 3000 through 3010 in order unless you set `PORT`. In another terminal try the read-only requests below, replacing 3000 with the port shown at startup.

```sh
curl -i 'http://127.0.0.1:3000/api/search?term=Blinding%20Lights'
curl -i 'http://127.0.0.1:3000/api/search?term=x'
curl -i 'http://127.0.0.1:3000/api/chart'
curl -i 'http://127.0.0.1:3000/api/artists'
```

The local server and Vercel share headers that prevent third-party framing, limit referrer information to the origin and disable camera, microphone and location access. Embedded players remain available. Auth callbacks use `no-referrer`. Profile and authentication responses use `private, no-store`. Run `node --test tests/security-headers.test.mjs tests/identity.test.mjs`.

Search accepts one of `term`, `artist`, `id`, `artistId` or `genre`. Normalized search or artist text must have 2–140 characters. The one-letter test should return 400. Term search requests songs and albums with `Promise.allSettled`. A single successful source returns `partial: true`. Both failing yields 502. A complete populated response allows 60 seconds of public caching and 300 seconds on the Vercel CDN.

[Route contracts](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/README.md#server-api) · [Configuration and origins](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/README.md#project-configuration) · [Deployment](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/README.md#deploy-on-vercel)

```sh
node --test tests/music.test.mjs tests/harmony.test.mjs tests/leader-affinity.test.mjs
node --test tests/gestures.test.mjs tests/song-zoom.test.mjs tests/3d.test.mjs
npm test
npm run build
```

Test an anonymous startup, a guide deep link and a shared galaxy. Verify both UI languages, browser history, keyboard and touch, reduced motion and a hidden-tab return. Compare a missing value with a measured zero. Change the search before a request completes. Test queue recovery, unavailable tracks and concurrent edits using test profiles. Live audio permissions and provider availability require separate checks.

**Source references**

[api/search.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/api/search.js) · [api/chart.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/api/chart.js) · [api/artists.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/api/artists.js) · [api/streams.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/api/streams.js) · [api/lyrics.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/api/lyrics.js) · [api/preview.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/api/preview.js) · [api/youtube.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/api/youtube.js) · [api/musickit.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/api/musickit.js) · [api/profile.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/api/profile.js) · [server/profiles.js](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/server/profiles.js)

<!-- chapter R17 | ref | Field reference -->

## Map expansion

Zoom out to reveal more songs. In smaller catalogs, Sonexo spreads tracks across layers so the same recording never appears twice in view. If a branch runs out, Sonexo waits for pending results and tries other artists without changing your affinity settings. A manual zoom rechecks the pool after pending work finishes and can request up to three artists in sequence. New results move the camera only if the same request is still active.

<!-- chapter R18 | ref | Field reference -->

## Song genres

The [bundled albums](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/data/catalog.json) use US Apple Music categories from the iTunes lookup for each collection ID. When refreshing metadata, match songs by track ID or by title within the same edition. Keep the common category in `storeGenre` and record any differences in `storeGenres` by normalized title. Never match by position alone. The album and track lists can differ between editions. The chart position and Spotify stream totals play no role in genre membership.

The [genre map](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/musical-network.js) and My Orbit share the same grouping rules. Track-specific editorial labels distinguish rhythms on mixed releases. Otherwise a published category limits which subgenres the album profile can add. Alternative spans several branches, so Sonexo keeps the category and follows the first documented branch. The broader profile remains available for affinity scoring. New wave and Post-punk are related styles, as are Disco and R&B. Following these links keeps the song lists separate.

The [directory](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/server/genre-catalog.js) checks RSS entries against the requested category and preserves the row label. The browser also checks known recordings before adding tags from other editions. Run `node --test tests/catalog-classification.test.mjs tests/genre-catalog.test.mjs tests/genre-lookup.test.mjs` for the bundled catalog, mixed albums, conflicting remote results and saved songs.

<!-- chapter R19 | ref | Field reference -->

## Genre icons

[genreNetwork](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/core/musical-network.js) assigns a stable key from the Spanish name before localizing the title. For example, both “Música tropical” and “Tropical music” use `musica tropical`. Pass the bare `node.key` to `ic('genres', node.key)`. The map identifier includes a `genres|` prefix and belongs to navigation.

1. Add a unique 24 × 24 SVG path in [genrePaths](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/shared/icons.js) for each new genre. Keep the stroke legible at 18 pixels. An empty key retains the general waveform. Unknown catalog labels receive a fixed music note. Only local paths reach SVG and Canvas.
2. [networkArt](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/map/affinity-tabs.js) keeps the existing hue and halo in 2D and 3D. Search results, alternatives, panel headings and [My Orbit](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/account/orbit.js) reuse the same drawing next to the accessible name. [Story data](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/share/story-data.js) passes the path to [the poster renderer](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/share/story-poster.js) in place of a genre's first album cover. The editor module includes its own composer styles on first use. The buttons that open it remain in the initial stylesheet. The shared orbit transition also carries its [flight styles](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/src/features/share/orbit-flight.css) inside its on-demand module.
3. For the independent CarPlay catalog, pair each style with an available SF Symbol in [CarLibrary.swift](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/ios/Sonexo/CarLibrary.swift). The list resolves the symbol separately from the localized title and falls back to a disc.
4. Run `node --test tests/musical-network.test.mjs tests/story-data.test.mjs` to check distinct paths, aliases, both languages and shared artwork. Visit `/#ejemplo=bachata` and follow the palm tree. Zoom out once and compare the same drawings in search.

<!-- chapter R20 | ref | Field reference -->

## Home selection

Open Sonexo or select the logo to draw a song. With saved songs, each pair of home draws includes a random favorite or bookmark and a random related song outside your saved library, in random order. Refreshing a personal home suggestion draws again. Explicit selections and active loops keep their playback state. Guests and accounts without saved songs draw from Spotify's global Top 50. The client filters the signed-in profile to likes and saved tracks. On discovery draws, it tries up to three saved seeds and samples up to twelve ranked neighbors per seed. It excludes saved songs before ranking candidates by album. Language, genre and the optional different-artist rule apply. With no eligible match, the seed wins. Personal draws leave chart history untouched. The daily chart still updates in the background without replacing a personal selection.

<!-- chapter R21 | ref | Field reference -->

## Versioning

Sonexo uses three numbers for a fundamental redesign, a group of important improvements and a batch of minor adjustments. The [changelog](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/CHANGELOG.md) holds dated releases and **Pending changes**. The [version script](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/scripts/version.mjs) reads counters from that list. Write GitHub documentation, descriptions and release notes in English. The existing command names remain valid.

| Action | Example | Effect |
|---|---|---|
| Inspect | `npm run cambio` | Show version, batch progress and pending important changes. |
| Record a fix | `npm run cambio -- menor "Restore focus after closing search"` | The tenth fix increments the last number. Important changes stay pending. |
| Record an important improvement | `npm run cambio -- importante "Add a playback source"` | Hold it for the next group. |
| Close a group | `npm run cambio -- grupo` | With at least two important changes, increment the middle number, reset the last and keep incomplete minor progress. |
| Start a new series | `npm run cambio -- radical "Replace the navigation model"` | Increment the first number, reset the others and close all pending entries. |

The version script uses Node’s `import.meta.main` to recognize direct execution even through a symbolic link. Importing it during the build only loads its helpers.

Each command is an independent example. Count a change once across all files, commits, tests and documentation. Copy edits do not create additional functional changes.

### Publish and verify a release

1. Reconcile pending entries when merging branches. A version change updates [package.json](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/package.json), [package-lock.json](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/package-lock.json) and the changelog together.
2. Update the [main README](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/README.md), this guide and affected [wiki pages](https://github.com/sr3m/sonexo/wiki). Run `npm test`, `npm run build` and the [browser performance check](#speed-insights). [Versioning tests](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/tests/versioning.test.mjs) exercise all three increments in temporary files.
3. Publish reviewed changes to `main`. Check `version` and `commit` in [version.json](https://www.sonexo.app/version.json). For a new version, tag that deployed commit `vX.Y.Z` and publish English notes in [GitHub Releases](https://github.com/sr3m/sonexo/releases). Preserve old tags.
4. The wiki has independent history. Link the release from Home and verify the guides and source links.
5. [Sync local copies](#sync-local-copies) of the application and wiki. Verify both commits and report any checkout you could not update.

The [build](https://github.com/sr3m/sonexo/blob/34b544fbee7715351776eaca4b1c2310545c5908/build.mjs) emits static `version.json`. `pending.minor` and `pending.important` report the counters. `commit` is the Vercel Git SHA or `null` without a valid revision. `assets.js` and `assets.css` hold the first twelve hexadecimal digits of each final file's SHA-256, matching the `v` query parameters.

An open tab may run an older build. Inspect `meta[name="application-version"]` in the app or TV page and compare asset fingerprints. Visible tabs check the HTML fingerprint at `/version.txt` every two minutes. **Later** postpones the same notice for 30 minutes. Updates never interrupt playback automatically. On phones, the inline video shares the artwork slot so the controls stay in place.

### Sync local copies

After each deployment, run `git status --short --branch` and `git remote get-url origin` in the application checkout. Continue only on a clean `main` branch of `sr3m/sonexo`. If you have local changes, keep them intact and review them before updating.

```sh
git fetch --no-tags origin main &&
git merge-base --is-ancestor HEAD origin/main &&
git merge --ff-only origin/main &&
git rev-parse HEAD origin/main
```

Both lines from `git rev-parse` should match the commit in [version.json](https://www.sonexo.app/version.json) once deployment finishes. If the history check fails or production points elsewhere, check for local commits, a shallow clone or another deployment before continuing. Keep local work and release tags intact.

Use Node.js 26. Run `npm ci` on first setup or after the lockfile changes, then `npm test` and `npm run build`. Restart the local server. The iPhone and iPad app loads the live web player, so web-only volume changes appear after reloading. Rebuild in [Xcode](#ios-and-ipados) for changes to the native app.

For an existing wiki clone, check that the working tree is clean, the branch is `master` and the remote is `sr3m/sonexo.wiki.git`. Run the same commands there with `master` in place of `main`. Compare the two wiki hashes with each other. The application and wiki have separate commits.

**Other branches and repositories.** If you maintain an `experimental` checkout, fetch its own remote branch and check for unpublished work before advancing it. Only fast-forward when the current commit is an ancestor of the target. Keep feature branches and release tags intact. Sonexo Native has an independent release history. Update its local copy from its own origin.

**Offline reading.** The walkthroughs and code excerpts in this edition are available offline. External sources and provider pages require a connection. The [online manual](https://github.com/sr3m/sonexo/blob/main/docs/README.md) follows the current branch.

**Maintaining this manual.** The Markdown, EPUB and PDF share the same [cover](https://github.com/sr3m/sonexo/blob/main/docs/manual/cover.jpg). Keep the cover unchanged across releases. Update the version and source revision on the title page. The [publishing instructions](https://github.com/sr3m/sonexo/blob/main/docs/manual/README.md) explain how to rebuild both formats from the Markdown.

## Code index

[Open the index of 163 source files](manual/Code-index.md). Each symbol links to a declaration or integration point in the documented source. The full index is also included in both offline editions.
