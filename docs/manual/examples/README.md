# Inside Sonexo · Practice files

The book uses Sonexo 1.2.0, source revision [34b544f](https://github.com/sr3m/sonexo/tree/34b544fbee7715351776eaca4b1c2310545c5908). The [course](https://github.com/sr3m/sonexo/blob/main/docs/README.md#learn-web-development-with-sonexo) includes the steps, expected results and solutions.

In the commands below the **kit root** is the folder containing `examples`. If you cloned the repository, that folder is `docs/manual`. If you downloaded the exercise ZIP, open its extracted folder. Use Node.js 26 for the project, Python 3 for the static server and a modern browser for the interface.

## Build a search page and a small map

In the kit root, start a local file server.

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

- [Search](http://127.0.0.1:8080/examples/browser/) · W01–W05. Type `brujula` without the accent. Pick the second recording and change the filter.
- [Map](http://127.0.0.1:8080/examples/map/) · M01–M03. Press Reset. Expect four eligible pairs. Disable tempo and expect zero. This exercise includes data generated with Sonexo's real engine and fabricated song descriptors.

Open a second terminal in the kit root to run the fixture tests.

```sh
node --test examples/map/map.test.mjs
```

## Run a local search server

From the same kit root, run `node examples/http/server.mjs` and open [the HTTP project](http://127.0.0.1:8077/). W06–W09 explain the requests, a delayed reply and the fix. Use Control+C to stop the server. The seven local tests can run on their own.

```sh
node --test examples/http/lab.test.mjs
```

## Use a trusted source checkout

For these commands, set `SONEXO_ROOT` to the absolute path containing the Sonexo `package.json`. Chapter 02 explains the separate checkout. If you are inside the cloned project's `docs/manual`, use `export SONEXO_ROOT="$(cd ../.. && pwd)"`. The exporter reads the checkout and replaces the exercise's `frames.json`.

```sh
export SONEXO_ROOT="/path/to/sonexo"
node --test examples/http/sonexo.test.mjs
node examples/map/export.mjs
node --test examples/map/map.test.mjs
```

The first test calls the actual search handler with local fixtures. To run the four smaller examples, remain in the same terminal and use these commands. The parentheses keep the change of folder local to this block.

```sh
examples="$PWD/examples"
(
  cd "$SONEXO_ROOT" || exit 1
  node --input-type=module < "$examples/trace.mjs"
  node --input-type=module < "$examples/trace-affinity.mjs"
  node --input-type=module < "$examples/replay.mjs"
  node --input-type=module < "$examples/count.mjs"
  sh "$examples/run-checks.sh"
)
```

| Chapter | Observation |
| --- | --- |
| 04 | The isolated search scores 555.1 for the Aventura fixture. |
| 07–08 | A comparison at 172 BPM is eligible with 80%. At 179 BPM it is ineligible with 68%. |
| 19 | Three deliveries produce two distinct plays. |
| 24 | Four assertions pass silently. |
| 25 | The focused selection covers 22 test files. |

## Change the actual application in a separate branch

Read F01–F04 before using `feature/search-jump.patch`. The patch adds Page Up and Page Down to the loaded results. The associated tests expect that change in a separate checkout. Keep the ordinary application intact while learning how to implement, test and undo the feature.
