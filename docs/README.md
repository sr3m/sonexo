[Sonexo](../README.md) · **Documentation** · [Download the PDF](https://raw.githubusercontent.com/sr3m/sonexo/main/docs/Sonexo-Manual.pdf) · [Download the EPUB](https://raw.githubusercontent.com/sr3m/sonexo/main/docs/Sonexo-Manual.epub) · [Changelog](../CHANGELOG.md) · [Wiki](https://github.com/sr3m/sonexo/wiki) · [Code index](#code-index) · [Open the app](https://www.sonexo.app/)

# Inside Sonexo

Why can the starred song differ from **Up next**? What survives a shared link? What happens when two devices edit the same playlist? This guide traces interface actions to the functions that determine their outcomes. The affinity engine links use version 1.2.0. Older numbered links preserve the historical [98f81b7 snapshot](https://github.com/sr3m/sonexo/tree/98f81b7fa21a75f7f28b3fcda87704464f782b32). For later changes, compare the same path on [main](https://github.com/sr3m/sonexo).

| Task | Follow |
|---|---|
| Learn the controls | [Walkthrough](#walkthrough) · [Gestures](../README.md#3d-navigation) |
| Trace the catalog | [Startup and search](#startup-and-search) · [From playlist to galaxy](#from-playlist-to-galaxy) |
| Explain a match | [Affinity](#affinity) · [Song similarity models](#song-similarity-models) · [Harmony and lyrics](#harmony-and-lyrics) |
| Investigate rendering | [Map and camera](#map-and-camera) · [Performance measurements](#performance-measurements) |
| Debug track changes | [Shuffle and Loop](#shuffle-and-loop) · [Playback](#playback) · [Second screen](#second-screen) |
| Balance loud and quiet songs | [Volume normalization](#volume-normalization) · [Listening guide](https://github.com/sr3m/sonexo/wiki/Playback#normalize-volume) |
| Understand persistence | [Library and profiles](#library-and-profiles) |
| Build the iPhone and iPad app | [iOS and iPadOS](#ios-and-ipados) |
| Test a release | [Server and tests](#server-and-tests) · [Versioning](#versioning) · [Sync local copies](#sync-local-copies) · [Live build](https://www.sonexo.app/version.json) |

## Walkthrough

1. Open [Blinding Lights](https://www.sonexo.app/#ejemplo=blinding-lights). Fix the recording and edition before comparing two builds. A fresh launch can select a different track.
2. Inspect the star. Compare the same pair and set one criterion to zero. Look for changes in the denominator, displayed percentage and eligibility.
3. Zoom out and follow a branch. Compare its immediate parent with the original center. Go back to check camera restoration.
4. Shuffle around the same track, restore the original and enable Loop. Watch the indicator, queue and confirmed player separately while the next track loads.
5. Save a galaxy and open its public link signed out. Compare the center and first layer. The recipient's camera and available catalog may differ.

## iOS and iPadOS

Now Playing requests previous and next track actions for the Sonexo queue. Rebuild the iOS app to include the YouTube frame bridge. Test a three-song queue from the middle in CarPlay and on the lock screen. Verify that each press changes one song, pause still works and unavailable directions do not seek. Apps opened outside Sonexo manage their own playback.

[Sonexo.xcodeproj](../ios/Sonexo.xcodeproj) has one Swift app target for both device families. Use Xcode 16 or newer with the iOS platform installed. Select the Sonexo scheme and an iPhone or iPad simulator, then press **⌘R**. To run on a device, sign in to Xcode, select your team in **Signing & Capabilities** and choose a unique bundle ID if `app.sonexo.mobile` is unavailable. [Apple's device setup guide](https://developer.apple.com/documentation/xcode/running-your-app-on-simulated-or-physical-devices) describes pairing and Developer Mode. This repository contains no team ID or signing credentials.

The [map controller](../ios/Sonexo/MapController.swift) opens the live HTTPS map at [www.sonexo.app](https://www.sonexo.app/). WebKit keeps its own persistent store for sessions and settings. A website deployment changes the map the app sees. Rebuild the app for changes to Swift, bundled scripts, the icon or the catalog.

The app uses the same [lyrics reader](../src/features/player/lyric-reader.js) as the mobile site. The existing `sonexo:ios:display` event suspends the highlight under native sheets. Closing a sheet restores the current line using the player clock, even after rotation. An interrupted seek releases the slider so the next provider update reaches the reader. Low Power Mode spaces animation paints by at least 32 ms of real time between playback updates. Run `node ios/Tests/webkit.mjs` to exercise these transitions with synthetic timestamps.

In build 9, a cold launch into **Offline catalog** or **Share Sonexo web** defers WebKit creation and audio session setup until the sheet closes. The [catalog actor](../ios/Sonexo/OfflineCatalog.swift) reads and sorts the bundled [catalog.json](../src/data/catalog.json) off the main thread. It builds a reusable index on the first search. Terms can match the artist or album together with a single track. The [SwiftUI list](../ios/Sonexo/CatalogView.swift) discards results from canceled searches.

The map handles safe areas and playback. WebKit allows inline video, full screen, AirPlay and picture in picture where a provider supports them. [Navigation](../ios/Sonexo/Navigation.swift) keeps the map and short links in the app. User-selected external links open in the system browser. [Exports](../ios/Sonexo/Exports.swift) sends supported playlist and media files to the system share sheet and removes temporary copies after dismissal.

Build 7 configures the [playback audio session and PiP background mode](https://developer.apple.com/documentation/avfoundation/configuring-your-app-for-media-playback). [PictureInPicture.js](../ios/Sonexo/PictureInPicture.js) listens for system presentation events in direct YouTube embeds. It reports only PiP entry and exit to the matching Sonexo origin. The [map player](../src/services/youtube-playback.js) validates the sender and reuses the visible player. Rebuild the native app for this signal on devices where the main page cannot see PiP.

The native player’s **⋯ → Background play** action appears when the visible YouTube dock has an embedded video and a valid watch link. A user tap sends the current video ID to a native picker. Canceling leaves playback untouched. Choosing YouTube or YouTube Music rechecks the ID, runs the player’s existing watch-link handler to sample the current second and pause, and suppresses the anchor’s default navigation. Swift accepts only the selected video and an optional whole-second timestamp. It builds an HTTPS link for the chosen app and [tries the universal link](https://developer.apple.com/documentation/uikit/uiapplication/openexternalurloptionskey/universallinksonly) before offering to open the link normally. A track change cancels the handoff. The receiving app controls playback, seeking and [Premium eligibility](https://support.google.com/youtube/answer/6308116?co=GENIE.Platform%3DiOS&hl=en). Sonexo keeps its queue and follows [YouTube’s visible player requirements](https://developers.google.com/youtube/terms/developer-policies).

[Menu.js](../ios/Sonexo/Menu.js) runs in an isolated content world. It can request the catalog, the public share sheet or sign-in from the main Sonexo frame. **Share Sonexo web** in More options and the Home Screen shortcut both share the fixed `Navigation.home` URL. The message carries only `open`, keeping session details, profile links and map selections private. The recipient can use Safari or add the website to the Home Screen. For native testing use Xcode with the tester’s signing team or [TestFlight](https://developer.apple.com/testflight/) with an eligible developer membership.

[MapActions.js](../ios/Sonexo/MapActions.js) starts at navigation commit. After parsing, it checks the history, search and My Orbit controls. If account restoration is still in progress, it watches the first render in `#nodes` for up to 15 seconds and disconnects once the controls respond. Artwork and embedded players may continue loading after the map appears.

Build 9 sends the scene and sheet visibility and Low Power Mode flags to the [map animation controller](../src/features/motion/motion.js) through `sonexo:ios:display`. Deploy the matching web update for this feature. An inactive scene, the offline catalog and the public share sheet pause map drawing independently of WebKit page visibility. Dismissing the sheet in the background keeps drawing paused. The player and PiP continue to handle their own system events.

Run `node scripts/ios-icon.mjs` to regenerate the iOS icon and launch mark from the [brand SVG](../src/assets/sonexo-squircle.svg). The [script](../scripts/ios-icon.mjs) uses the same white wave for both. The opaque 1024 × 1024 app icon fills the square so iOS can apply its own mask. The 88-point launch mark keeps the SVG squircle and transparent corners at 2× and 3×. The script checks the 180 × 180 app icon rendering against the Apple touch icon.

The static iOS launch screen uses the background color alone so the system transition never shows the logo twice. [StartupView](../ios/Sonexo/StartupView.swift) uses the [bundled spiral disk](../src/assets/flight-disk.webp) from the My Orbit flight and projects stars at different depths. The galaxy appears only on the initial map load. Opening the offline catalog hides it. A failure, a successful load or launching directly into the catalog or share sheet ends the opening phase. Retries and later navigations skip the galaxy. Reduce Motion and an inactive scene pause the animation.

The opening view prepares the spiral disk asynchronously, groups background stars by brightness and shares the pulse calculation across animated stars. It releases its image when the galaxy disappears. The map controller checks the current navigation and the JavaScript readiness result before fading out the cover. There is no minimum display time. A 30-second deadline covers navigation and map initialization. The offline catalog stays available during loading and after failure.

### Sign in on iPhone and iPad

Build 8 adds **My profile → Continue with Google or GitHub** alongside the Sonexo username and password form. The app opens `https://www.sonexo.app/api/auth?mobile=<S256 challenge>&lang=es` or its English equivalent in `ASWebAuthenticationSession`. The app keeps the verifier in memory. Register the HTTPS provider callback at `https://www.sonexo.app/api/auth`.

After provider verification, the [server](../server/profiles.js) resolves the original profile and returns a single-use code through `sonexo-auth://login`. The app has 90 seconds to send the code and verifier to `/api/profile` in a same-origin POST with action `mobileRedeem`. A successful exchange sets an HttpOnly session cookie in WebKit. Safari keeps its own session. Keep callback URLs, codes and verifiers out of logs and screenshots.

This flow only signs in. Use the browser to manage [linked sign-in methods](#linked-sign-in-methods), confirm deletion through a provider or authorize Spotify. [Desktop imports](#sonexo-native) use separate permissions.

### CarPlay audio

The **Sonexo CarPlay** scheme builds the same iOS target and bundle ID using **CarPlayDebug** and **CarPlayRelease**. The **Sonexo** scheme uses the regular signing configuration. Shared settings live in [Sonexo.xcconfig](../ios/Sonexo.xcconfig). Both schemes install over the same app on a device. The iPad keeps its original single-window scene.

1. [Request CarPlay Audio](https://developer.apple.com/contact/carplay/) for the iPhone app. After approval, enable **CarPlay Audio App for the CarPlay framework** on the explicit App ID and enable the [MusicKit App Service](https://developer.apple.com/documentation/musickit/using-automatic-token-generation-for-apple-music-api) for storefront access. The repository uses `app.sonexo.mobile`.
2. Generate a development or distribution profile containing `com.apple.developer.carplay-audio`. In the CarPlay configurations, select the correct team and profile for the intended device or distribution method. The [entitlements file](../ios/CarPlay.entitlements) declares only audio. Follow [Apple's manual signing instructions](https://developer.apple.com/documentation/carplay/preparing-your-ios-app-for-carplay-development). Keep credentials out of the repository.
3. Run the signed scheme once on the iPhone. While parked, choose **More options → CarPlay** to allow Music access for Sonexo playback. YouTube Music uses its own app and account. Launch Sonexo in [CarPlay Simulator](https://developer.apple.com/documentation/carplay/testing-your-app-in-carplay-simulator) or a compatible vehicle. Verify a cold launch with the phone locked, navigation through all tabs, permission denial, connection loss, track selection, steering-wheel controls, interruptions and reconnection. Check that browsing alone never starts music.

The [scene delegate](../ios/Sonexo/CarPlaySceneDelegate.swift) installs a tab bar immediately. Each tab uses a list. The deepest path is tabs → collection → songs → Now Playing → queue. [Apple's audio templates](https://developer.apple.com/documentation/carplay/building-your-apps-initial-carplay-interface) allow static images in lists. The highlighted point marks a song in a schematic thumbnail. Supported builds on iOS 26.4 and later can show larger headers. Keep the full moving map, video and account management on the phone.

**Offline browsing.** Run `node scripts/ios-carplay.mjs` after catalog, genre, video reference or affinity changes. It regenerates [12 maps](../ios/Sonexo/AffinityMaps.json) using eight neighbors per seed, the [genre index](../ios/Sonexo/CarGenres.json) by recording and the [public song lookup](../ios/Sonexo/CarMusicLinks.json) using the local YouTube ranking. Funk, Disco and Metalcore use explicit editorial genres in the offline index. No audio files ship with the app.

**Personal content.** Deploy the matching [web bridge](../src/features/map/carplay.js) to www.sonexo.app. The iPhone requests a snapshot when the map opens or resigns activity, when CarPlay connects and when switching tabs. Each of the three arrays contains up to 40 songs with title, artist, optional album and optional decimal song ID. No cookies, tokens, play counts, video IDs or playback URLs cross the bridge. The ranking comes from the owner's saved and liked songs and frequent plays. Visiting another orbit cannot replace it. New navigations and account changes invalidate the copy. **Remember on this iPhone** opts into a protected, purgeable cache. Disable it to remove that file. Without the web update the bundled maps remain available.

**Player selection.** The default **Ask on CarPlay** presents a CarPlay action sheet for a song from Maps, My Orbit or From iPhone. **Player → Open with** and **More options → CarPlay** on the phone share a local preference. This affects new selections. The Sonexo queue continues to use MusicKit.

**Open in YouTube Music.** [CarMusicLinks](../ios/Sonexo/CarMusicLinks.swift) matches the original artist and title against bundled public references. An exact match sends only a validated video ID. A missing match always requires an explicit **Search YouTube Music** action before sending the artist and title. Following [Apple’s CarPlay guide](https://developer.apple.com/download/files/CarPlay-Developer-Guide.pdf#page=30), the scene opens a universal link restricted to the installed app. It never falls back to a web player, extracts audio or creates a Sonexo Now Playing session. A rejected request offers native playback or cancellation. Acceptance establishes only that iOS accepted the link. Google controls the destination, availability and playback.

On a provisioned iPhone, test with [YouTube Music](https://support.google.com/youtubemusic/answer/9231765?co=GENIE.Platform%3DiOS&hl=en) installed and signed in, then with no handler. Test a known song and an unknown title, with Music access denied. Verify the request opens on the car display, correctly identifies the track, and leaves playback controls with the receiving app. Check cancellation and refusal leave the current queue unchanged. Confirm the one-tap preference survives reconnection and switching back to **Ask on CarPlay** restores the menu.

**Play in Sonexo.** [CarMusic](../ios/Sonexo/CarMusic.swift) checks access after selection, tries downloaded library matches, then uses MusicKit for eligible Apple Music subscribers. It checks credits and title, distinguishes album IDs from track IDs, queues up to 20 items from the selection and skips unavailable follow-ups. The first song must match. The app pauses web media after native playback starts. CarPlay uses its own MusicKit queue and Now Playing controls. It does not transfer a web provider login, player position or YouTube video. MusicKit availability and playback need separate device verification.

**Local checks.** From the repository root, run the following checks with an installed iOS simulator runtime.

~~~sh
swiftc ios/Sonexo/Navigation.swift ios/Sonexo/OfflineCatalog.swift ios/Sonexo/CarLibrary.swift ios/Sonexo/CarMusicLinks.swift ios/Tests/carplay.swift -o "$TMPDIR/sonexo-carplay"
"$TMPDIR/sonexo-carplay"
node --test tests/carplay*.test.mjs
node ios/Tests/webkit.mjs
xcodebuild -project ios/Sonexo.xcodeproj -scheme 'Sonexo CarPlay' -configuration CarPlayDebug -destination 'generic/platform=iOS Simulator' build
xcodebuild -project ios/Sonexo.xcodeproj -scheme 'Sonexo CarPlay' -configuration CarPlayRelease -destination 'generic/platform=iOS' CODE_SIGNING_ALLOWED=NO build
~~~

For a simulator-only inspection, use the **Sonexo CarPlay** scheme with `-SonexoCarPlayPreview maps` as launch arguments. Other values are `songs`, `orbit`, `player` and `setup`. The inspector renders CarPlay list data with SwiftUI and sample metadata. It checks cold and populated tabs and disables song playback. Remove the arguments for ordinary launches. Neither the preview nor an unsigned build verifies the car display, signing or audio.

### Mobile checks

From the repository root, run the following commands on a Mac. The WebKit check needs the project's Node dependencies and Playwright WebKit. It intercepts requests locally and simulates native menu callbacks, YouTube and PiP state.

~~~sh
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
~~~

The catalog check compares track positions and ordering with the original filter. The optional benchmark measures median filtering time for 20 queries across 21 warm runs on the host Mac. Measure device launch and scrolling separately.

1. Check portrait and landscape on both devices. Resize the iPad window and verify keyboard search and the bottom player. The keyboard shortcuts are **⌘F** for search, **⌘O** for My Orbit and **⌘L** for the catalog.
2. In a Debug scheme, add `-SonexoShortcut catalog` to the launch arguments to test a cold start without the network. Try `share` and check that the sheet opens with the public URL on both device families. Dismiss it to open the map. Try `orbit` and `search` with connectivity. Remove the argument for ordinary launches.
3. Disable connectivity, try the catalog, reconnect and open a track. Confirm that search uses the selected song and artist. Verify **Retry** after a failed map load.
4. On a signed device, check session persistence across launches, audio interruptions, supported playback providers, playlist export and sharing an image from My Orbit. Validate privacy disclosures and [App Review requirements](https://developer.apple.com/app-store/review/guidelines/#minimum-functionality) separately before distribution.
5. Start a YouTube song, cancel **Background play** and check that the song keeps playing. Open it again, choose the installed app and check the position, lock-screen playback with an eligible account and return without duplicate audio. Test a missing destination and a track change while the picker is open. The WebKit test uses a simulated YouTube SDK.
6. Check startup in portrait, landscape and a narrow iPad window. Test Reduce Motion and large text, open the catalog during loading, then force a network failure and check that **Retry** reveals the map after reconnecting.
7. On an eligible device, start an album or Affinity Loop and enter system PiP. Switch apps and check two consecutive song changes. Record whether the next song plays and whether the floating window stays open separately. In the iPad simulator, YouTube advanced to the next song in the same iframe while WebKit returned the video to inline mode. Pause and resume, close PiP during lookup and try a single song with continuous playback on and off.
8. Cancel the system sign-in sheet and verify the app stays signed out. Retry with a test account that has a saved track. Check the track on return and after relaunch. Sign out in the app and confirm an existing Safari session remains active. Repeat with each enabled provider and check the username and password form separately.
9. Open **My Orbit → Discover** with saved songs. Rotate the device while pinching, open the native catalog and dismiss it. Open a planet, zoom out to show the outer moons, resize the window and switch apps. On return, check that the Sun is round, the moons are moving and the next pinch works. Repeat with Reduce Motion enabled and check that the map stays still.

## Local name confirmation

Run `npm run dev:production` to serve the minified frontend on [127.0.0.1:3200](http://127.0.0.1:3200/#profile). This mode uses a fixed loopback origin. Choose **Sign in on Sonexo**. If needed, sign in on www.sonexo.app using the usual provider or password, return to the confirmation tab and check the session. Verify the displayed name before confirming. The dialog expires after five minutes.

The [confirmation page](../scripts/identity/confirm.js) calls the same-origin `displayName` action. The local preview receives a display name once, correlated with a random request ID. The name grants no server permissions. The [preview](../scripts/identity/preview.js) checks the sending origin, popup and request ID. It has no profile API access. The library and My Orbit start empty and use session storage in that tab. **End local session** clears the local profile and leaves the website signed in. Changes to the website session do not update an already confirmed local display name.

For ordinary in-memory test accounts, keep using `npm run dev`. For the name flow, run `node scripts/identity/test.mjs` with the preview running. Chromium and WebKit use a simulated website to check consent, account changes, the single message, reloads and local sign-out.

## Sonexo Native

The desktop app requests permission on www.sonexo.app. The signed-in profile must have Google as its primary or linked identity. Review the account and compare the code if the desktop app shows one. **Permitir lectura** grants read access for 15 minutes. **Cancelar** denies access. Revocation stops further reads with that grant. It leaves previously imported copies on the computer.

Desktop maintainers can apply the [pairing code patch](../integrations/sonexo-native/Sonexo-Native-Pairing.patch) from the root of [Sonexo Native](https://github.com/Ludwiing/sonexo-native) with `git apply --check Sonexo-Native-Pairing.patch` followed by `git apply Sonexo-Native-Pairing.patch`. It displays the first ten characters of the public PKCE challenge. Compare both screens before approval. A match identifies the request but cannot certify the publisher of the installed binary.

[Vercel rewrites](../vercel.json) route five `/api/desktop/` paths to the [profile function](../api/profile.js). The [desktop handler](../server/desktop.js) serves `config`, `authorize`, `token`, `orbit` and `revoke`. The [music response](../server/desktop-music.js) includes a pseudonymous account identifier, My Orbit entries with likes and activity counts, saved songs, albums and playlists. The local development server does not expose these routes. Run `node --test tests/desktop.test.mjs` to verify consent, read access and revocation with test data.

## GitHub sign-in

Register a dedicated GitHub OAuth App with homepage `https://www.sonexo.app/` and callback `https://www.sonexo.app/api/auth`. Set `SONEXO_GITHUB_CLIENT_ID` and `SONEXO_GITHUB_CLIENT_SECRET` in the production server environment and redeploy. Keep the secret out of the client and the repository. The button stays hidden until both values exist. Use a separate app for development.

The server validates state and exchanges the code using PKCE S256. It requests no additional scopes and uses the temporary token only for GET /user. The account key hashes the provider and numeric GitHub ID. Changing the GitHub username preserves the same library. Deletion requires a matching GitHub identity and active Sonexo session.

### Linked sign-in methods

Start in My library → Sign-in methods. The original profile owns the library, settings and orbit. Local owners confirm their password before adding an OAuth identity. External owners must authenticate with their primary provider within ten minutes. Secondary logins do not count as primary confirmation. Only the original method can confirm profile deletion.

A provider callback must match the pending link in the initiating session. Adding a local username uses the session batch key and a new salted scrypt verifier. Alias records and their owner must share a random key. Legacy aliases without a provider type resolve as Google. The server checks for conflicts before writing and never replaces an existing identity. Deletion releases all aliases.

## Startup and search

~~~mermaid
flowchart TD
  A["Start"] --> B{"Valid galaxy?"}
  B -->|Yes| C["Restore selection"]
  B -->|No| D["Chart or guide example"]
  D --> E["Search local and external catalogs"]
  E --> F["Update session catalog"]
  F --> G["Compare candidates"]
  G --> H["Lay out and draw"]
  C --> H
  H --> I{"Action"}
  I -->|Recenter| G
  I -->|Play| J["Queue and provider"]
  I -->|Share| K["Encode first orbit"]
~~~

**Build.** The engine loads before the UI. Modules share a scope, so a duplicate global can break the bundle. The compiler generates guide pages and resources and checks syntax with Node's `Script`. The build inserts the toolbar icons into HTML. The [panel loader](../src/shared/panel-loader.js) imports the guide and story editor only when opened. Each module has its own content fingerprint. Dismissal cancels the pending view, and an interrupted download offers a retry.

**Boot.** [main.js](../src/main.js) starts the chart, tries to restore a galaxy before opening a guide example, watches fragment changes and recovers the selected service and pending transfer. The build embeds the [startup script](../src/features/account/profile-start.js) before the stylesheet. A signed-in profile read can start immediately, while the browser downloads the main application. Cached pages can still request the separate script. The session consumes that response once. For a fresh guest navigation to `/`, it can instead preload one public cover from the bundled chart. The initial draw consumes that choice once. Saved charts, existing rotation history, reloads, links, offline mode and data saving bypass speculative loading. The map remains usable if the request fails. The renderer measures the song bar before placing the first orbit on desktop and touch screens. When automatic playback falls back to a preview without a user gesture, the meter waits for audio data before opening a new audio context. An explicit play gesture can still start it immediately. URLs with fragments stay out of visit counts.

**Library recovery.** [Storage](../src/core/storage.js) validates each restored entry, skips malformed rows and keeps the synchronized copy separate from mutable album data. Reading the library does not rewrite saved items. When both lists reach 64 entries and at least one song is bookmarked, [My Orbit](../src/core/orbit.js) indexes matches by key, store ID and recording credits for the duration of the ranking pass. Liked entries still take priority.

**Requests.** Search increments `job` and clears the pending timer. Input is limited to 140 characters. An active atlas delegates to network search. Normal music search shows local matches immediately and waits 420 ms for iTunes or MusicBrainz. A single letter usually stays local. `dead()` checks job identity and whether the list closed. If “Dr” returns after “Drake”, its results must be ignored. Clearing the timer alone cannot cancel a request already in flight.

**Identity.** `v.a` identifies an album and `v.t` its track when present. Inspect both the provider edition ID and `keyOf(v)` when diagnosing duplicates. The recording identity groups versions for recommendation purposes. UI language and the song language filter remain independent.

**Source references**

[build.mjs L10–101](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/build.mjs#L10-L101) · [build.mjs L154–174](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/build.mjs#L154-L174) · [main.js L25–30](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/main.js#L25-L30) · [search.js L64–78](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/search/search.js#L64-L78) · [search.js L79–109](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/search/search.js#L79-L109) · [network.js L1–9](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/network.js#L1-L9)

## From playlist to galaxy

[Import instructions](../README.md#import-a-youtube-playlist) · [Regression tests](../tests/playlist-import.test.mjs)

~~~mermaid
flowchart TD
  A["Paste a URL in Search"] --> B{"Valid playlist ID?"}
  B -->|Yes| C["Confirm import"]
  B -->|No| D["Edit the link or search for music"]
  C --> E["Read YouTube on the server"]
  E --> F["Identify unique recordings"]
  F --> G["Keep planets in first-seen order"]
  G --> H["Calculate moons and links"]
~~~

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

[playlist-import.test.mjs](../tests/playlist-import.test.mjs) · [search.js](../src/features/search/search.js) · [youtube.js](../api/youtube.js) · [network.js](../src/features/map/network.js) · [youtube-playback.js](../src/services/youtube-playback.js) · [orbit.js](../src/features/account/orbit.js) · [orbit.js](../src/core/orbit.js) · [orbit-catalog.js](../src/features/account/orbit-catalog.js) · [reload.js](../src/features/player/reload.js)

## Second screen

[Pairing instructions](../README.md#sonexo-on-tv)

**TV view** starts on recognized smart TV browsers and on the paired receiver. Computers can opt in from **Cast screen**. The switch stores a per-tab preference in session storage and leaves the viewport and capture permissions unchanged. The layout requires a landscape viewport of at least 900 × 501 CSS pixels. The [TV styles](../src/features/map/tv.css) scale the controls against a 1280 × 720 reference. The map keeps its own pixel coordinates and measures the space above the player. The dock uses the same YouTube iframe across layout changes.

Check 960 × 540, HD, Full HD and 4K with a song playing. Verify the video stays in place when changing views and that arrow keys leave native seeking available. On the paired map, resize the window and check that the remote song and progress remain visible. Run `node --test tests/display.test.mjs tests/3d.test.mjs tests/tv-*.test.mjs`.

The [Cast screen panel](../src/features/map/display.js) shows the rotation tip and **Enable desktop view** only on phones and tablets. It checks device information from the browser, including multi-touch support when iPadOS reports a Mac identity. A narrow desktop window or a touchscreen alone keeps the controls hidden. TV pairing and monitor selection remain independent of this setting.

The receiver opens `/tv` and displays ten digits. Browsers derive keys at both ends. `/api/galaxy?tv=1` temporarily stores encrypted signaling for 180 seconds and the latest encrypted compatibility state for 30 seconds. Decryption keys remain at the endpoints.

- **Direct map.** The receiver validates the selection and camera before drawing the map. The sender owns playback. The receiver shows track information and progress, with full screen and disconnect available from the remote. Orbital views, including imported lists, suspend map updates.
- **Compatibility.** When direct WebRTC fails, devices exchange encrypted state through the server less frequently. Tab video and audio need a different transport.
- **Entire tab.** Direct connectivity, capture support and an explicit user action are required. Select the Sonexo tab and optionally share audio. Canceling leaves the map available.

Test a song with the map open first. If progress appears without controls, check the selected mode. Generate a new code on the TV if the previous one expired. Run `node --test tests/tv-*.test.mjs`.

**Source references**

[tv-session.js](../src/features/map/tv-session.js) · [tv-link.js](../src/features/map/tv-link.js) · [tv-signal.js](../server/tv-signal.js) · [tv-map.js](../src/features/map/tv-map.js) · [tv-tab.js](../src/features/map/tv-tab.js)

## Affinity

### Different artist in Affinity Loop

The [settings panel](../src/features/settings/affinity.js) shares presets, language, weights and `affinityOtherArtist` between the map and My Orbit. The boolean defaults to false and Reset restores that value. Apply persists it locally or to the synchronized profile.

- The [affinity engine](../src/core/affinity.js) keeps the ten most recent distinct main artists in an ordered set. Each confirmed play moves its artist to the newest position. After ten other distinct artists play, the first artist becomes eligible again. Browsing, preloading and failed attempts leave the set unchanged.
- On load, Sonexo rebuilds the set from ordered `heardKeys` when available. It stores no extra artist list. Spotify Loop plays update the set in memory only.
- New song maps and Shuffle Affinity exclude the reference artist and recent artists. Each recommends at most one track per main artist. A separate set derived from the current navigation path excludes the last ten distinct song centers by artist, even during silent browsing. The origin link remains available for manual navigation.
- Affinity Loop and automatic YouTube PiP suggestions use the best eligible direct match. If needed, the selector checks the wider catalog, including tracks excluded by the first pass over each album.
- My Orbit applies the same exclusions when comparing the current song with planets and moons, including outer branches. Turning the filter off restores link traversal. Saved planets stay visible.
- Artist identity normalizes case, accents and recognized featured credits. Ambiguous group and collaboration names may remain ambiguous.
- A changed destination invalidates preloading while preserving playback and manual queue choices. A manually queued artist moves to the newest position once playback starts. If the route runs out of eligible tracks, the loop stops and suggests adjusting the filter.

### From data to a percentage

The engine builds per-criterion similarities, then weights only comparable values. A zero weight disables a criterion and a null value means missing data. A numeric zero is measured evidence.

~~~js
 let sum=0,mass=0;
 for(const k in values){
  if(values[k]==null||!weights[k])continue;
  sum+=weights[k]*values[k];mass+=weights[k];
 }
 const score=mass?24*sum/mass:0;
~~~

`mass` is the available weight. The sorting scale runs from 0 to 24. The detailed result rounds `100 × sum / mass` directly, returning `null` without evidence. Scores, eligibility, links and explanations are separate decisions.

With genre, tempo and chords enabled, identical genres, a 15 BPM gap and unknown chords give mass 150 and sum `90 + 60 × exp(−1) ≈ 112.073`. The internal result is 17.932 and the display reads **75%**. Known chords with zero similarity increase mass to 180, producing **62%**. [Reproduce an example with the bundled catalog](../README.md#a-reproducible-example)

### Song similarity models

[Song similarity](../src/core/affinity.js) fits three small reference sets once, before external catalog updates. Each album contributes its style tags once. Each annotated song contributes one document per available field for its track descriptors and editorial lyric themes. The model caches vectors by label array in weak maps. Adding search results, changing language or listening to a track leaves the reference statistics unchanged.

- **Style tags and editorial themes** use cosine similarity with binary TF-IDF weights. A label in `df` of `N` documents has weight `1 + ln((N + 1) / (df + 1))`. Treat unseen terms as singletons. Comparable lyrics or pasted text still take precedence over editorial themes.
- **Track descriptors** use co-occurrence counts. For each observed descriptor x, give y support `(nxy − nx × ny / N) / (nx + 4)` if the pair occurs at least twice and more often than expected under independence. The four extra observations shrink estimates for rare x. Keep the maximum support per descriptor, with observed labels fixed at 1. Take the cosine of vectors with entries `sqrt(support × IDF)`. Blend two parts of this cosine with one part literal Sørensen–Dice overlap, `2 × shared / (left count + right count)`. An associated trait alone cannot justify a link or a filled star.
- **Style** combines 70% profile and 30% album tag similarity when both are comparable. With one profile, take 65% of the larger of album similarity and literal overlap between that profile and the opposite editorial tags. With no profiles, cap the base at 0.65 for different songs sharing only general instruments or genre names. The artist bonus is applied after this cap. Store-derived tags on different tracks receive at most half the usual style contribution before the artist bonus. At genre weights of 70 or above, generic or inferred tags across unrelated genres receive quarter credit for different artists. A matching store genre and its inferred style cannot supply two votes.
- **Genre** uses aliases and parents from the [genre tree](../src/core/musical-network.js). An explicit ancestor has weight 0.75 when a more precise label is also present. The Latin music root has weight 0.25 alongside other labels. Other labels have weight 1. Use vector Dice, `2 × dot(x, y) / (dot(x, x) + dot(y, y))`. No implicit ancestors enter the vector. Without overlap and with at least one single-genre profile, a parent and child earn `1 / (left count + right count)`. The Latin music root cannot earn this fallback. Alternative permits partial matches with alternative rock, indie rock and indie pop. Partial matches alone cannot satisfy the strong genre requirement.

[Run the evaluation](../scripts/evaluate-affinity.mjs) with `node scripts/evaluate-affinity.mjs`. Each pass uses a fresh catalog and up to five distinct other artists outside the seed album, restricted to candidates with a known target. The script reports both matching recommendations and queries with at least one hit. It disables tempo or lyrics, removes all profiles, or hides one descriptor at a time from songs with two or more. In the last pass it refits the descriptor model without the entire seed album. These diagnostics measure recovery of catalog annotations. They do not measure listener preference or analyze streamed audio.

For the December 25 catalog, the same script in a separate checkout of `8f6c8d0` gives the baseline below. Each cell shows the number of matching recommendations divided by the number returned.

| Hidden signal | Baseline | With song models |
|---|---:|---:|
| Tempo within 10 BPM | 426/1,635 | 450/1,635 |
| At least one shared editorial lyric theme | 203/1,694 | 220/1,694 |
| At least one shared descriptor with all track profiles removed | 644/1,338 | 644/1,338 |
| One withheld descriptor from the seed | 506/1,825 | 608/1,825 |

The last row covers 365 song and descriptor combinations across 145 songs. Removing all profiles left the total number of matching results unchanged, but the number of queries with at least one hit fell from 248 to 244 out of 268. These checks helped select the scoring weights, so the results describe this catalog and need validation on new recordings.

### Keeping the first match visible

The [map scheduler](../src/features/map/lyric-affinity.js) groups automatic lookups by navigation revision, center and active list. It displays the initial ranking from the catalog immediately. The [lyrics client](../src/services/lyrics.js) shares requests with the reader and Compare. The map stages only [numeric profiles](../src/core/lyric-profile.js) for its batch. An empty map can use the center language immediately to find its first neighbors. An explicit lookup can still register its result independently.

When the map already has a match, [catalog discovery](../src/features/map/discovery.js) uses the provisional list to decide whether to look for more recordings. The scheduler waits for both tasks to finish and for the map to be free of gestures, crossfades and native sheets. It commits the available profiles in one revision, recomputes the ranking and refreshes the star, the open detail panel and the automatic queue. Failures leave available evidence usable. A new center invalidates the old batch. Manual queue choices and the alternative a listener is inspecting retain priority.

Run `node --test tests/lyric-map.test.mjs` to replay nine synthetic responses, redraw during the batch, navigate away and check both manual and automatic queues. The iPhone and iPad app loads this logic from the live site. Bundled CarPlay maps change with a native build.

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

For two tracks with a strong enabled style, exact genre overlap or harmonic match, consider a second pulse when the direct gap exceeds 10 BPM. Set `g = abs(faster − 2 × slower)` and use the larger of `exp(−ΔBPM / 15)` and `0.5 − g / 24`. The alternative reaches 0.5 at an exact doubling, counts as a tempo match through a gap of 6 BPM and fades out by 12 BPM. Album medians and comparisons without supporting evidence retain the direct formula. [Evidence and symmetry tests](../tests/affinity-evidence.test.mjs) exercise the detailed, scalar and batched paths.

### From percentage to star

1. A link needs genre compatibility and a qualifying signal. Examples include sequence or progression ≥ 0.5, form ≥ 0.6, measured lyrics ≥ 0.4 or tempo difference ≤ 10 BPM. Era has a special case when style, lyrics and genre are disabled.
2. A filled star needs at least 12 of 24 points, two musical criteria excluding era and a strong style, genre or harmonic signal. Track evidence may also be required. The `catalogOnly` exception for sparse, distinct external releases requires style and genre ≥ 0.75 each and a total of at least 80%. See [full thresholds](../README.md#links-and-stars).
3. On a **Songs** map, compare valid direct links by unrounded score. Break exact ties by evidence strength, then preserve map order. A higher score based on a single criterion keeps the star with an outline. Playback history, queue choices and the next Loop destination leave this ranking intact.
4. The neighbor cache key includes identity, language, weights, catalog size and lyrics revision. Each album nominates a recording. Distinct primary artists get first choice. For ties with at most one musical criterion, a stable hash of the reference title and candidate recording key reduces catalog order bias. Sonexo ranks the first eight selected rows again before applying the viewport limit. It scores sibling tracks on eligible sparse releases before applying the three-track cap.

**Source references**

[affinity.js](../src/features/settings/affinity.js) · [next-in-loop.js](../src/features/player/next-in-loop.js) · [orbit.js](../src/core/orbit.js) · [versions.js](../src/core/versions.js) · [affinity-loop.js](../src/features/player/affinity-loop.js) · [genre weights](https://github.com/sr3m/sonexo/blob/v1.2.0/src/core/affinity.js#L168-L191) · [descriptor model](https://github.com/sr3m/sonexo/blob/v1.2.0/src/core/affinity.js#L218-L281) · [score and eligibility](https://github.com/sr3m/sonexo/blob/v1.2.0/src/core/affinity.js#L305-L462) · [neighbor selection](https://github.com/sr3m/sonexo/blob/v1.2.0/src/core/affinity.js#L487)

## Harmony and lyrics

The harmony parser reads symbols such as `F#m` and `Bb`, reduces roots modulo 12 and separates quality, transitions and form. These are musical annotations independent of video availability.

~~~js
  function similarity(a,b) {
    if(!a.length||!b.length)return null;
    const row=Array.from({length:b.length+1},(_,j)=>j);
    for(let i=1;i<=a.length;i++){
      let diagonal=row[0];row[0]=i;
      for(let j=1;j<=b.length;j++){
        const old=row[j];
        row[j]=Math.min(row[j-1]+1,old+1,diagonal+Number(a[i-1]!==b[j-1]));
        diagonal=old;
      }
    }
    return 1-row[b.length]/Math.max(a.length,b.length);
  }
~~~

The initial row represents inserting every element of the second sequence. Each cell takes the cheapest insertion, deletion or substitution. `old` holds the overwritten upper cell and `diagonal` the previous prefix cost. One substitution in four chords gives 0.75. For lengths m and n this costs O(mn) time and O(n) auxiliary space.

Progression also tests exact directed cycles with at least three distinct roots. Reduce whole repetitions to one period of length `n`. Use a possible closing transition to check the rotation, then exclude unobserved steps from the overlap. If `m` excerpts contain only one pass, the shifted pair shares `n − m` observed transitions. With at least two shared steps, take the larger of the linear result and `min(0.9, 2 × (n − m) / (2 × n − m))`. Only identical linear transitions reach 100%. Chord sequence and form retain their original order and repetitions.

Weak maps cache pairwise results. For albums, compare each track to its best available partner in the other album in both directions. Average available maxima per dimension. A track can be the best match for several others.

Text profiles need at least three usable vocabulary entries on each side. Each word and adjacent pair counts once per distinct normalized line, with log scaling before cosine comparison. A theme needs two distinct words per text. With fewer than two shared terms and no supported theme in common, the result is capped at the binary vocabulary cosine and excludes line shape. Otherwise missing components drop out and remaining weights are normalized. See [lyric features and caching](../README.md#lyrics) and [the transposition example](../README.md#chords-and-structure).

**Synchronized lyrics.** The [lyrics endpoint](../api/lyrics.js) prefers timed lyrics when editions rank equally. Among otherwise equivalent matches for the same album, it favors the one with more word timestamps. It converts LRC timestamps to an optional `cues` array. Each entry has `time` in seconds from the start of the recording and `text`. Empty text clears the highlight. Enhanced LRC can add `words` with the same fields and absolute times, including a delayed first word. The [client](../src/services/lyrics.js) validates the timings before caching them in memory. Affinity and language detection still use the plain text.

The [reader](../src/features/player/lyric-reader.js) renders plain and synchronized lyrics directly below a localized heading. The player owns the track details, artwork and playback controls. Opening the reader updates the pressed state of the lyrics buttons.

The [lyrics panel](../src/features/player/lyric-dock.css) uses the player’s backdrop blur with a slightly darker tint for legibility. On narrow screens, a separate background layer keeps the player controls and embedded video clear. On desktop, the [docked video player](../src/features/player/transport-dock.css) draws its background on a separate layer so the reader can blur the map independently. The reader uses a solid background when blur is unavailable or the user requests reduced transparency or increased contrast.

The reader uses the [playback clock](../src/features/player/loop-motion.js) even with Affinity Loop off. It locates the current line and word by binary search on open, seek and playback updates. The clock and the timer for the next timestamp account for YouTube playback speed. Animation frames update only the active span’s `--lyric-fill`. A timed word runs to the next word or an explicit end marker. A final word without an end marker fills in at most 480 ms. For line-only cues, the highlight travels across the text over 90% of the available interval and then holds. A cap of one second per eight characters, bounded between 1.5 and 6 seconds, keeps the animation from stretching across instrumental breaks. Pausing, hiding the tab or closing the reader stops both the timer and the animation. Apple previews lack a reliable position in the full track.

The [reader styles](../src/features/player/lyric-reader.css) reserve 1.25em for each timed line and scale inactive lines to 80%. The active line appears 25% larger without shifting line breaks during playback. Padding at both ends lets the reader center the first and last lines. The upcoming text uses a light tint of `--accent`. The sung text blends the galaxy connection color (`--red`) with that tint. A text gradient and a soft radial glow follow `--lyric-fill` together, including on wrapped lines and in right-to-left text. The moving glow fades at both ends of each word or line. In Classic, the `lyricGlow` SVG filter isolates the red text on the active line and blurs a copy behind the original glyphs. The pending text and the moving highlight stay clear. The filter is disabled when the user requests a contrast adjustment. Other lines gradually fade and blur with distance. Manual scrolling restores sharp text and suspends centering until **Follow** is pressed. Reduced motion and forced colors use a static highlight with an underline for the current timed word. Test with `node --test tests/lyric*.test.mjs tests/appearance.test.mjs tests/loop-motion.test.mjs tests/youtube-playback.test.mjs`.

On phones, the [portrait layout](../src/features/player/lyric-dock.css) reserves three rows above the compact player and five from 760 px of viewport height. The expanded video and reader share the space between the top controls and the player. If the reader has 90 px or less of usable height, Close and Follow move beside the text. For a line taller than the reader without word timestamps, the reader measures the inline fragments on entry or resize. It uses their widths to follow the sweep and scrolls only when its vertical target changes.

On desktop, the [floating reader](../src/features/player/floating-video.js) opens centered horizontally with a 12 px gap above the player. With a docked video, the reader uses the bounds of the entire video and control bar because the player itself uses `display: contents`. Its default width follows the player. The default height includes 46 px for the header and borders plus three rows of 35–40 px each, with or without a docked video. Longer verses wrap and the active verse stays centered. A manual resize takes precedence until the reader closes or the listener resets it. Pointer gestures on the title bar and resize handles require 4 px of movement. Only the video handle switches corners on tap. Track changes keep the reader’s size and position. Closing the reader clears both, including adjustments to the combined window, and preserves the separate video’s placement. The [layout](../src/features/player/transport-dock.css) leaves room for the SoundCloud widget on short screens. Run `node --test tests/floating-video.test.mjs tests/lyric-reader.test.mjs`.

**Source references**

[harmony.js L8–41](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/harmony.js#L8-L41) · [harmony.js L42–54](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/harmony.js#L42-L54) · [harmony.js L64–94](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/harmony.js#L64-L94) · [lyric-profile.js L90–115](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/lyric-profile.js#L90-L115) · [lyric-profile.js L144–157](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/lyric-profile.js#L144-L157) · [harmony.js L26–31](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/harmony.js#L26-L31)

## Map and camera

**Placement.** The network sorts slots by Euclidean distance. Direct neighbors have `parent = -1` and `depth = 0`. ListenBrainz candidates receive local scores, keeping play counts separate from percentages. Visual placement preserves playback order.

**Sparse song maps.** [Discovery](../src/features/map/discovery.js) waits 350 ms after opening a song with fewer than eight direct connections. It indexes the bundled chart entries once per session. If gaps remain and style or genre has weight, it checks up to 48 accepted recordings from the [genre directory](../src/features/search/network-search.js). An empty subgenre can trigger one lookup for its immediate musical parent. A broad regional label alone cannot establish a match at high genre weight. The engine scores new candidates with the current weights and applies the language, artist and duplicate filters. Different artist evaluates individual credits on compilations.

Background discovery skips online lookups when offline or in data saver mode. A stale response cannot replace a newer map. A shorter automatic ListenBrainz list cannot displace direct matches. Manually selected groups, shared maps and shuffled selections keep their own members. The first zoom can draw up to eight extra tracks from a small pool while reserving tracks for later layers. See [discovery tests](../tests/song-discovery.test.mjs) and [offline expansion tests](../tests/map-expansion.test.mjs).

**Growth.** Branch selection and graph extension retain each item's parent. Layout adapts to phone dimensions and builds arcs, cross-links and stroke styles. Inspect the card to distinguish musical affinity from projected closeness. [Layout and growth](../README.md#layout-and-growth)

**Mouse controls.** The [map](../src/features/map/events.js) and [My Orbit](../src/features/account/orbit.js) choose the [drag mode](../src/features/map/interactions.js) on pointer down. Ctrl or Command (⌘) pans for that drag, even when the browser reports Ctrl-click as a secondary click. The next drag uses the saved rotation setting.

**Projection.** The camera rotates horizontally, applies pitch and computes a perspective multiplier from depth.

~~~js
 function project(x,y,z,rx=w,ry=h,offset=0){
  const side=x*cyaw+z*sy,depth=z*cyaw-x*sy;
  const up=y*cp-depth*sp,near=y*sp+depth*cp;
  const gain=1/(1-.16*near);
  return {x:w+rx*side*gain,y:cy+offset+ry*up*gain,z:near,gain};
 }
~~~

The same projected coordinates must reach the cover and both ends of its SVG links. At zero depth the multiplier is 1. A near point grows and a distant one shrinks. Changing yaw can swap apparent distances without affecting the scores. Check both endpoints while dragging, pinching and changing orientation.

**Automatic motion.** For progress p in the active motion interval, the expansion factor is `(1 − cos(2πp)) / 2`. At 0%, 25%, 50%, 75% and 100% it is 0, 0.5, 1, 0.5 and 0. Tempo adjusts orbital speed from 0.90× to 1.10×. Without duration, the camera cannot synchronize expansion to progress. Track trees preserve order as the camera moves. [Gesture handling and frame budget](../README.md#gestures-and-rendering-budget)

**Source references**

[network.js L12–40](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/network.js#L12-L40) · [network.js L148–198](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/network.js#L148-L198) · [network.js L198–260](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/network.js#L198-L260) · [layout.js L1–55](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/layout.js#L1-L55) · [layout.js L85–150](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/layout.js#L85-L150) · [explore3d.js L123–140](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/explore3d/explore3d.js#L123-L140) · [explore3d.js L246–282](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/explore3d/explore3d.js#L246-L282) · [explore3d.js L310–350](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/explore3d/explore3d.js#L310-L350) · [idle-orbit.js](../src/features/motion/idle-orbit.js) · [musical-network.js L1–24](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/musical-network.js#L1-L24)

## Performance measurements

The [YouTube catalog](../src/data/youtube.js) builds its index on the first video lookup. A session without a lookup skips normalizing 594 entries. The index keeps the original ranking and guest artist aliases. Run `node --test tests/catalog-videos.test.mjs` to check the first lookup and subsequent reuse.

Local search builds its popularity index on first use. It caches normalized titles per album, checks for changed credits and builds full track records as results become visible. Consecutive queries with identical rows keep decoded artwork. The selection resets for new queries and follows the active result when online results arrive. Playlist import materializes only requested tracks. Artist portraits share one visibility observer per render batch. Streaming transitions skip empty preview resets.

The December 16, 2026 comparison runs from [e405bf0](https://github.com/sr3m/sonexo/tree/e405bf0a8bd6d021885581c4b13945e89d2781a5) to [f19cef6](https://github.com/sr3m/sonexo/tree/f19cef6bfae5fdb5062761c5c927e2ca8b35331a). The [full diff](https://github.com/sr3m/sonexo/compare/e405bf0a8bd6d021885581c4b13945e89d2781a5...f19cef6bfae5fdb5062761c5c927e2ca8b35331a) excludes later Firefox and Spotify work. Both builds already contained [minification](https://github.com/sr3m/sonexo/commit/ed343922f6269214938ae564a0ae145ab7e82717).

### Local engine timing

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

Run `npx playwright install chromium` once after `npm ci`. Then run `npm run perf` on an otherwise idle machine. The [browser check](../scripts/performance.mjs) starts four fresh contexts per layout (1440 × 900 desktop, 390 × 844 phone and 820 × 1180 tablet), two for startup and two with automatic rotation already active. It opens search, types a query, dismisses the results and switches map mode on desktop. It fails on browser errors, missing measurements or a local 75th percentile over any budget.

| Local check | Budget |
|---|---:|
| First Contentful Paint | 650 ms |
| Largest Contentful Paint | 1,250 ms |
| Cumulative Layout Shift | 0.025 |
| Longest measured interaction per run | 160 ms |

Chromium runs with 2× CPU slowdown on desktop and 3× on emulated phones and tablets. Each local resource gets 70 ms of latency plus its estimated gzip transfer time at 8 Mbps. External artwork uses a local fixture with 180 ms delay. Provider requests are blocked. These checks isolate regressions in the app. Live account startup, networks, video and field INP require separate verification. The test produces no Vercel score. The regular test suite also checks a 395 KiB gzip budget for the initial HTML and its linked scripts and styles.

The browser prepares a connection to the chart artwork host while the app loads. The player and center request their covers at high priority. Branches use lower priority, and search results use compact placeholders with lazy 160 px Apple thumbnails. If a thumbnail fails, the original remains available. Media Session retains the full cover. During rotation, browsers with Event Timing support drop one detail level after an interaction of 160 ms or more and pause upgrades for three seconds. This local adjustment stores no interaction history and sends no additional analytics.

### Rendering and memory

The [orbit clock](../src/features/motion/idle-orbit.js) draws once per browser refresh in normal operation on both maps and in My Orbit. Beams share this clock while the camera moves. With a stationary camera, beams and Affinity Loop can also run above 60 fps. Flights and the paired TV camera use elapsed time, so higher refresh rates preserve trip duration and camera speed. Gestures, reduced motion and background tabs stop automatic rotation.

**Mobile blur** starts off on narrow screens and devices with a coarse pointer. The player, navigation, lyric filters and cover depth effects use the same clock as the map. The clock requires two consecutive 750 ms windows at nominal 60 Hz or faster (including 59.94 Hz). It counts every frame interval, including stalls. A slower window, a frame taking 32 ms or more, or a slow interaction drops the filters. A failed attempt triggers a six-second cooldown. Stopping the camera clears the effect. Power and data saving keep it off. Lyrics retain their timed color sweep and scale even with the filters disabled.

**Adaptive resolution** counts intervals between automatic draws in 750 ms windows. Compact or constrained views start at the lowest detail setting and other views start at the second. The detail threshold starts at 50 fps. A window reaching 59 fps raises it to 57 fps to allow for small variations on 60 Hz displays. A window reaching 65 fps raises it to 60 fps. After eight consecutive windows in a lower range, the clock recalibrates to the current range. Two consecutive windows above the threshold raise detail one step. A window at or below it lowers detail one step. The clock excludes one interval over 65 ms per window and reacts immediately to three consecutive intervals over 65 ms. After a failed increase, the next attempt requires four stable windows, or eight for the highest resolution. Each additional failure doubles the wait up to 16 windows. Two stable windows at that level clear the penalty.

| Detail | Maximum canvas pixels | Maximum pixel ratio | 3D guide subdivisions per interval | My Orbit guide samples | Curve decimal places |
|---|---:|---:|---:|---:|---:|
| Low | 820,000 | 1.15 | 1 | 24 | 1 |
| Standard | 1,650,000 | 1.6 | 1 | 32 | 1 |
| High | 4,150,000 | 2 | 2 | 48 | 2 |
| Maximum | 12,000,000 | Native | 4 | 80 | 3 |

Each dimension stays within 4,096 pixels, or 6,144 at maximum detail. The canvas never exceeds the device pixel ratio. The [3D projection](../src/features/explore3d/explore3d.js) caches intermediate guide samples per ring and retains the original anchors. A periodic monotone cubic Hermite interpolant joins the song radii, with a shared slope at the closing point. Each resolution samples the same curve. The perspective transition also has a continuous first derivative. The links remain single cubic curves so beams and Affinity Loop can follow the same path. My Orbit uses SVG and adjusts its guide sampling and coordinate precision without resizing covers.

At minimum detail, sustained rates of 29 fps or less can reduce the target to 30 fps, then to 20 fps at 24 fps or less. The clock probes the next target when it sustains over 17 fps at 20 or over 26 fps at 30. Data saver caps automatic motion at 30 fps and keeps minimum detail.

During automatic rotation at or below 100% zoom, eligible 2D and 3D song maps draw links and light beams on the [orbit canvas](../src/features/motion/orbit-surface.js). The 2D surface applies the same tilt and per-ring scale as the covers. The latest curves return to SVG when the user takes control. Affinity Loop reuses the moving curves and interpolates between player updates when the camera is stationary. The paired TV interpolates locally without increasing the sender rate.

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

During rotation, the canvas and beams share cubic control points. SVG paths remain available to manual navigation and Affinity Loop. Classic and Neon reuse a transparent sky canvas beneath the links when the surface fits within 1,650,000 pixels. Small movements and switches between these two themes reuse the same layer. Resizing or loading the cloud texture refreshes it. Larger surfaces draw the sky directly. Links and beams still draw every frame. Leaving rotation or selecting a photographic theme releases the auxiliary surface.

The Sun’s corona, surface and four plasma waves share a clock independent of playback. The six layers keep their phase when the song list refreshes, including in **Discover** and inside a planet’s system. They pause during flights, behind panels and in the background. Reduced motion disables them. If a browser restores an empty canvas context, the renderer repaints the affected layer in place.

The map releases interrupted touches and Safari gestures when the window changes orientation or the map goes into the background. This includes native sheets that cover WebKit without changing document visibility. The drift turns around the panned Sun. Resizing preserves the direction of tilt and updates the keyframes of visible moons in place while their ring assignments stay the same. One or two songs gradually change from a vertical arrangement to a horizontal one as the window widens.

Install the browser engines with `npx playwright install chromium firefox webkit` and run [`node scripts/orbit-motion.mjs`](../scripts/orbit-motion.mjs). The check intercepts requests locally and samples animation times, Sun geometry, recovery from a blank texture, interrupted gestures, rotation, resizing and reduced motion in the minified build.

My Orbit reuses the curved SVG links as CSS motion paths for up to five solar pulses, three in lightweight views and one on constrained devices. The artwork clips to a circle after defocus so the selection ring stays sharp.

In My Orbit, **Discover** moves the song map as one interactive layer. The [renderer](../src/features/account/orbit-layout.js) uses the same three levels of detail in 2D and 3D. With up to eight songs, it hides ordinary moons at 40% zoom and below. From there to 58%, a single SVG path draws them as points while best matches retain their covers. Both thresholds rise linearly with collection size, reaching 58% and 76% at 56 songs. Above the intermediate range, lightweight views can still group small moons up to 16 CSS pixels at or below 68% zoom. A pinch that crosses a level triggers a fresh projection.

Hidden moons skip projection, buttons, artwork, orbit guides and hit testing. The outer branch centers remain visible. Inspecting a planet restores its moons. The renderer protects keyboard focus, the playback target and the next song. Opening a planet keeps its independent rings. Zoom changes leave the recommendation graph, queue and share data intact.

The overview prioritizes the first 48 ranked covers, or 24 below 600 CSS pixels of width. The intermediate view doubles that budget. Systems in the active window and selected songs keep their covers as well. Other planets use labeled buttons with a dot in place of artwork. During a gesture, two SVG paths draw those dots by like status. Taps use the inverse screen transform to find the closest song. Individual buttons return when the gesture ends. On zoom in, returning covers share the moon rendering budget across frames. Run `node scripts/orbit-motion.mjs` to check focus, touch, zoom, a 160-song gesture and the return to individual controls.

In 3D, **Discover** loads the [dust renderer](../src/features/account/orbit-dust.js) when the dust first appears. The renderer assigns each cloud and star a depth from the distance between orbital bands. It projects them with the same camera as the planets. The spiral keeps its shape when viewed edge-on or from behind. The canvas shares the Sun’s pan, pinch preview and idle rotation. Tilting the camera reprojects the same points. The renderer keeps one set of positions while the arms stay fixed and reuses band depths until their spacing or extent changes. During continuous rotation it computes the new positions as it draws.

The compact layer uses 384 × 384 pixels and 1,050 stars. The larger layer uses 640 × 640 pixels and 2,100 stars. Outside automatic rotation, lightweight devices, limited devices, views narrower than 600 CSS pixels and screens above 2.2 million physical pixels use the compact layer. The lowest rotation detail level uses it too. In 2D, the app loads one WebP baked from the same spiral with `node scripts/orbit-dust.mjs`. Both 2D and 3D use a slow CSS rotation and scale around the Sun. Browsers that support additive animation apply this transform after the camera projection. The dust can drift without repainting the canvas or following playback tempo. The foreground dust replaces the full-screen nebula in Discover. The [idle controller](../src/features/motion/idle-orbit.js) suspends its camera loop while the browser turns the shared world. Opening a track pauses that turn. The regular camera still handles playback transitions and zoom cycles that start in the close view.

Between 91% and 80% zoom, mobile and lightweight views reduce outer halos and skip cover blur. Small pinches reuse the current projection for up to 1.2 percentage points of zoom, within the mounted margin. The playback camera also checks elapsed orbital motion and tilt before reuse. Track centering, release and boundary crossings request exact positions. The song clock and zoom curve are unchanged.

During a pinch, [the renderer](../src/features/account/orbit-layout.js) reuses the last projection while the new viewport fits inside the margin of mounted moons. It recalculates positions when the gesture ends or the margin runs out. In a 2.5-second hands-off Chromium sample at 390 × 844 and 2× density with 42 saved songs and 258 mounted moons, attribute changes under `#orbitWorld` fell from 16,593 to zero. This measures DOM writes during steady motion. Initial loading and user input are excluded.

The memory test repeated three open, discover and close cycles. It forced garbage collection and inspected DOM counts and weak references from a 978-node baseline. Detaching six Sun textures allows the prior scene to be collected. Moons share handlers and retain accessible names before their visible labels mount.

These are operation and node counts. Memory in megabytes, battery use and temperature require separate measurements on the target device.

### Playback and background work

- Loop retains its audio clock and fades while My Orbit covers the map. Returning reprojects the current track.
- Spotify suspends its timer on pause, accepts SDK seeks and resumes with one clock. The official embed also supports track URLs.
- TV camera messages stop during full-tab mirroring and when the page is hidden. They resume with a visible paired map.
- Idle motion recovers when Firefox loses a pointer release over a viewer. Video handoff and autoplay depend on browser capabilities and permissions.

~~~sh
node --test tests/branch-performance.test.mjs tests/render-budget.test.mjs tests/orbit.test.mjs
node --test tests/loop-motion.test.mjs tests/spotify-playback.test.mjs tests/tv-session.test.mjs tests/idle-orbit.test.mjs
~~~

These tests cover outputs, cleanup and continuity. The historical timings vary across machines.

**Source references**

[catalog.js](../src/core/catalog.js) · [local.js](../src/features/search/local.js) · [affinity.js](../src/core/affinity.js) · [lyric-profile.js](../src/core/lyric-profile.js) · [orbit.js](../src/core/orbit.js) · [network.js](../src/features/map/network.js) · [orbit-surface.js](../src/features/motion/orbit-surface.js) · [sun.js](../src/features/account/sun.js) · [orbit.js](../src/features/account/orbit.js) · [loop-motion.js](../src/features/player/loop-motion.js) · [spotify-playback.js](../src/services/spotify-playback.js) · [spotify-embed.js](../src/services/spotify-embed.js) · [tv-session.js](../src/features/map/tv-session.js) · [idle-orbit.js](../src/features/motion/idle-orbit.js) · [picture-in-picture.js](../src/features/player/picture-in-picture.js)

## Shuffle and Loop

### Playback in My Orbit

In an open song system, each visible moon has a **Play** button between its cover and heart in the tab order. Hovering over a moon or focusing its controls pauses the orbital animations while the Sun keeps moving. The controls open toward the outside of the orbit when space permits. **Play** sends that moon’s recording to the same player as the central song. Clicking the cover opens the song details.

The queue generator draws the opening song from the collection, avoiding the previous queue opener in that tab when alternatives exist. The excluded opener can still appear later.

**By affinity** gives every remaining song an exponential draw with rate equal to its personal score. Sorting the draws gives each remaining track a probability proportional to its score. **Affinity path** recalculates the best three positive links from the previous song. Without links, it uses the three highest remaining personal scores. A draw with scores 3, 2 and 1 yields probabilities 9/14, 4/14 and 1/14.

Pause and resume retain the queue. The list can specify a starting track. Reload restores the personal view, camera and selected system. Temporary imported lists are excluded.

### Shuffle without changing the song

The selection is without replacement. Fresh titles come first, then seen ones and finally the current view when alternatives run out. This excerpt shows the inner selection loop.

~~~js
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
~~~

For the same random draw, doubling the score divides the rank by eight. With the artist filter off, one prior use of an artist multiplies the rank by nine. With it on, the draw skips that artist for the remaining slots. The minimum wins. The original map stays recoverable across successive shuffles.

### Advance without repeats

The [session controller](../src/features/player/affinity-loop.js) honors an explicit queue choice first. Otherwise [nextInLoop](../src/features/player/next-in-loop.js) scans the visible direct links once, keeping the highest unrounded score that passes the language and [artist](#different-artist-in-affinity-loop) filters. It skips the reference, origin, recently heard and scheduled recordings, and failed attempts. This takes linear time in the visible links and requires no sort or pairwise matrix. Only an empty eligible set triggers a catalog search.

Before Loop starts, the [star panel](../src/features/settings/affinity.js) runs the same eligibility check on direct links without reserving a track. It previews the starred song when eligible, explains any exclusion and shows the alternative. If no direct link qualifies, it announces a catalog search and leaves that work to Loop. Turning Loop on or off preserves the direct winner and its percentage, including when the selector finds a track in the wider catalog.

The player reserves a key **when scheduling**. A track skipped during loading stays excluded. Navigation keeps up to 80 items. Dropping an old queue entry leaves its visited key intact. Exhaustion ends the route and consecutive failures are bounded.

**Source references**

[orbit.js](../src/core/orbit.js) · [orbit.js](../src/features/account/orbit.js) · [reload.js](../src/features/player/reload.js) · [shuffle-affinity.js L41–68](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/shuffle-affinity.js#L41-L68) · [next-in-loop.js L2–23](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/next-in-loop.js#L2-L23) · [affinity-loop.js L66–76](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/affinity-loop.js#L66-L76)

## Playback

Open **Customization** below the profile in [More options](../src/features/mobile/menu.js) on the map or in My Orbit. [Appearance settings](../src/features/settings/appearance.js) apply the saved `theme` (`classic`, `neon`, `carina` or `trifid`) and `covers` (`round` for Circle or `original` for Square) at startup. The [panel](../src/features/settings/customization.js) loads its controls, styles and image credits when opened. Changes leave playback and affinity weights intact. **Back** restores focus to **Customization**.

The [theme styles](../src/styles/appearance.css) select one [nebula photograph](../README.md#license-and-attribution) for the active theme. The WebP frames measure 1920 × 2880 in portrait, 1920 × 1200 in landscape and 3840 × 2400 on large or high-density landscape screens. The build fingerprints each image. Classic and Neon skip these files.

All four themes share a [dust mask](../src/features/motion/map-dust.css) behind the map. Two radial gradients tint small areas of the outer clouds using each theme’s palette. They share the original mask and opacity, keeping the center dark. CSS adds a slow drift to the landscape or portrait transform. Run `node scripts/map-dust.mjs` to regenerate the 1600 × 1000 background and the 480 × 504 WebP that holds three small dust textures.

The [moving dust](../src/features/motion/motion.js) shares the stacking order of the map covers, planets and moons. Six wisps follow curved paths at three depths. Larger views can show three more. Each pass takes 156 to 276 seconds. The closest grains shift gently within each wisp over 44 seconds. The [texture generator](../scripts/map-dust.mjs) softens the grains and limits fine noise before encoding the WebP. Opening a planet replaces the wider paths with arcs sized to its moon orbits. CSS animates transforms and opacity without a per-frame JavaScript loop. The wisps ignore pointer input, pause during gestures and disappear when reduced motion or data saving is active.

Carina and Trifid use a static photo at 3.5% opacity and 45% saturation under the dust. The [rotating map](../src/features/motion/orbit-surface.js) skips the sky canvas and draws only connections and beams above these layers. Starting in Carina or Trifid defers the star field and both mist images until the first switch to Classic or Neon. Twinkling stars and meteors run independently. Classic and Neon draw nine paths directly into a single canvas, with SVG as a fallback. They keep the animated stars and mist at 10% of their original intensity. The distant cloud completes a cycle in 168 seconds and the foreground mist in 144 seconds. The rotating map uses the same periods at normal speed and adjusts them with the orbital clock. In all four themes, [distant stars](../src/features/motion/motion.js) pulse independently over 4 to 9 seconds. The map and My Orbit share 32 points, or 14 on compact or limited devices, and one [shooting star](../src/features/motion/motion.css). It appears every 6.5 seconds, including in Discover. Each pass lasts about 1.2 seconds. CSS pauses the effects during gestures, flights and when the view is covered. Reduced motion and data saving disable these animations. Keep the canvas colors in sync with the SVG palette and the [TV receiver](../src/features/map/tv-map.js) in sync with the theme identifiers.

On phones, **Adjust affinity** appears just below **Saved** under **More options → Your music**. Pinch to zoom on the map. Desktop users can still use the toolbar or mouse wheel.

**More** gives Profile and Saved separate entries. Playback groups providers and preferences. Change video loads results on demand. **More options → View → Cast screen** and the player’s **More (⋯) → Cast** action both open the same [screen sharing panel](../src/features/map/display.js). The menu entry stays available even when the player is visible. **Back** returns to More options when you enter through the menu.

The [panel controller](../src/shared/panel.js) keeps a stack of callbacks for menus that can be reopened. **Back** rebuilds the previous panel with current settings and restores its scroll position and triggering button when available. Reopening a panel after a service refresh adds no extra step. **×**, **Escape** and a click on the backdrop clear the stack. To check this, open **More → Playback → Change video**, go back twice and confirm that Playback has focus in More.

On phones, Explore and Like appear immediately to the left of Play when available. The mobile bar hides Volume and Close. The embedded YouTube video keeps its sound control. On desktop, Like, Volume and Close stay together on the right. The YouTube tile has equal top, bottom and left margins. On phones and desktops, **Lyrics** sits beside Affinity Loop and **Share** stays beside **Save**. **Up next** appears beside Affinity Loop only while the loop is active. **More (⋯)** groups album details and casting. On phones it also includes available video and service links. Tap outside the menu or press Escape to dismiss it.

The [web player](../src/features/player/player-tools.js) anchors **Share** above its button when the viewport exceeds 680 px in width and 500 px in height. Compact layouts, the iOS app and the map’s own Share button use a panel. Both views display [sharing actions](../src/features/library/galaxies.js) and **View my galaxies**. Opening either view creates no public link. **Back** from the social editor restores the same map and returns focus to the editor button. The bookmark handles saving and updating galaxies. Run `node --test tests/galaxy-reload.test.mjs tests/music-shortcuts.test.mjs` to check these flows.

The transport groups controls and tools in `#playerRows`. Without embedded video, the cover spans their height outside official Spotify and SoundCloud widgets. With YouTube, `display: contents` preserves the grid and the same iframe.

The service bar checks available sessions. A failed YouTube attempt can fall back to an Apple preview while preserving the track and queue. Change video can show up to ten results. The [YouTube ranking function](../src/data/youtube.js) keeps the provider’s order when neither search nor the catalog identifies a preferred recording. This keeps a live suggestion from displacing a direct match with missing metadata. Lyrics mount below the viewer to keep the map visible.

In **My Orbit → Share My Orbit**, choose **YouTube Queue** to open up to 100 unique videos in orbit order. For larger orbits, choose **Top 100 by plays** or **100 at random**. Sonexo skips unavailable matches and duplicates, filling gaps from the same orbit. Preparing a queue does not publish an orbit link or save a playlist.

**YouTube Queue** starts with the song playing when you press the button, or the selected song if playback is idle. Direct connections follow in descending affinity order, then additional matches fill up to 20 unique videos. If the first video is unavailable, choose another video and retry.

When the visible and audible songs differ, identify the map center, `queue[position]` and the actual provider separately. The player checks the index, chooses video or audio, reuses a preview transition when possible and assigns a request ID. Late responses for older tracks must be discarded.

| Source | Playback path | First check |
|---|---|---|
| Preview | Resolve edition and Apple URL. `play=1` can return 307. | Storefront, track ID and sample availability |
| Apple Music | MusicKit uses developer signing, listener authorization and storefront matching. | Token expiry and edition availability |
| Spotify | OAuth with PKCE authorizes the browser. Web Playback SDK creates the device. | Account eligibility, local device and playback scope |
| YouTube | Resolve an ID, then wait for confirmation from the official viewer. | Embedding permission, autoplay and region |
| SoundCloud | Load the public URL with oEmbed and the official widget. | Availability and user gesture requirements |

A saved YouTube choice wins. Keyed searches use API candidates. Public links and the bundled index have limited coverage. Up to five alternatives can be tried before playback starts. A deliberate pause must stop advancement. Docking and detaching reuse the same viewer.

### Volume normalization

Open **Playback → Normalize volume**. On mobile, start in **More options**. The [volume controller](../src/features/player/volume.js) keeps the listener's master volume separate from per-track corrections and Affinity Loop fades. **Normal** is the default. **Off** restores the listening level and preserves saved corrections for later.

**Try it while listening.** Set a comfortable volume on a familiar recording. If the next track sounds too loud, press **−** twice beside **This track** to lower its adjustment by 2 dB. Play the first track again to check that its level stayed the same. Return to the second track on the same service to check that Sonexo remembered the correction. The [in-app guide](../src/features/settings/guide.js) covers these controls in English and Spanish under **How Sonexo works → Normalize volume**.

| Mode | Target for measured previews | Initial adjustment on a volume-only player |
|---|---|---|
| Quiet | −18 LUFS | −7 dB |
| Normal | −14 LUFS | −3 dB |
| Loud | −11 LUFS | 0 dB |
| Off | Bypass | Bypass |

**Live measurement.** The [preview graph](../src/features/player/preview-meter.js) loads a [48 kHz AudioWorklet](../src/features/player/loudness-processor.js) on demand. It uses the K-weighting filters, 400 ms blocks at 100 ms intervals, absolute and relative gates, and four-phase peak interpolation in [ITU-R BS.1770-5](https://www.itu.int/rec/R-REC-BS.1770/en). It measures the part of a mono or stereo preview heard so far. The estimate updates every half second. Each deck limits positive gain to 6 dB, waits three seconds before boosting and aims for a true peak at or below −1 dBTP. A short or dynamic recording can finish below the target. A preview never determines the loudness of a full recording. Incompatible browsers, data saver and missing cross-origin permission fall back to ordinary playback.

**Estimated level.** YouTube, MusicKit, SoundCloud and the Spotify Web Playback SDK expose player controls on supported devices. Their volume curves vary. Sonexo applies a bounded relative adjustment through those controls and verifies the result. The Spotify embed and players that reject volume changes keep their own controls. Sonexo cannot measure these streams or control external apps, hardware volume or CarPlay output.

**This track.** Use the two buttons to adjust a recording in 1 dB steps within ±6 dB and the available headroom. After three distinct track adjustments on one service, new tracks use the rounded median of up to nine recent adjustments on that service. The volume slider, mute and fades never train the estimate. Up to 160 corrections and the mode stay in local browser storage, separate by Sonexo profile. Use **Clear learned levels** to remove them. Preview measurements stay in memory. The feature never opens the microphone, stores audio or sends audio to a server.

Run `node --test tests/volume.test.mjs tests/player.test.mjs` to check reference tones, peak handling, silence, provider handoff, crossfades and late callbacks.

### Spotify sign-in and playback

Register the exact Spotify return URL `https://www.sonexo.app/`. A local loopback URL must include its port. Set `SONEXO_SPOTIFY_CLIENT_ID` and keep the client secret out of the app. Public browser authorization and direct export are disabled at build time when `SONEXO_SPOTIFY_PAUSED=1` or a profile restriction is present. Embeds remain available.

For private playback, set `SONEXO_SPOTIFY_PROFILE_SHA256` to the lowercase hexadecimal SHA-256 of the lowercased Sonexo profile name in UTF-8 without a newline. Set `SONEXO_SPOTIFY_LINK_KEY` to 32 random bytes encoded as 64 lowercase hex digits. Keep both in production server variables. The profile must have Google sign-in linked. Removing the key disables private authorization and replacing it requires relinking. Unlink before retiring the key.

[Profile actions](../server/spotify-link.js) use the authenticated session, canonical origin and session batch key. `spotifyBegin` stores a PKCE verifier and single pending state on that session. `spotifyLink` checks the callback, exchanges the code and validates access with Spotify's current-user endpoint. The server encrypts playback tokens with AES-256-GCM and binds them to the profile ID and OAuth client. Profile reads expose only link status and display name. `spotifyToken` reuses a valid access token or renews it and saves any rotated refresh token. `spotifyUnlink` clears credentials and pending flows. A provider-issued access token can remain valid until it expires. Run `node --test tests/profiles.test.mjs tests/spotify-playback.test.mjs` for isolation and renewal tests.

The [playback client](../src/services/spotify-playback.js) requests `streaming` and `user-modify-playback-state` through authorization code with PKCE. It checks the state, origin, client, tab, profile and 15-minute time limit. After authorization, the [account panel](../src/features/account/account.js) waits for the Web Playback SDK device before selecting Spotify. It restores the song, album or track link unless the listener has already moved on. The play request targets that local device. A canceled or rejected connection offers the original selection without starting another service. Playlist export requests its own permission separately.

The [embedded player](../src/services/spotify-embed.js) calls `play()` once when a track is ready. After a pause, Sonexo calls [`resume()`](https://developer.spotify.com/personal/documentation/embeds/references/iframe-api) on the existing controller to keep the playback position. With an active embed the transport dock leaves the title, artwork, progress and play button to Spotify. The direct login link shown while linking is paused opens Spotify independently and grants Sonexo no permissions.

The embed checks the selected ID, current chart and bundled track index first. For missing IDs it reuses artist and global reports from `/api/streams`. Only 22-character IDs from recognized track links qualify. Starred guest entries and conflicting matches are excluded. A manual miss retains the current queue and offers a link form. An automatic miss uses the existing ten-miss limit and ranks again from the last track that played.

A final paused update at the duration or a paused reset to zero after progress within the final 6.5 seconds (capped at 20% of the track) advances the queue once. A seek, loading state or stale controller cannot trigger the reset path. Automatic YouTube playback does not take over Spotify transitions. If a browser requires a gesture, press Play in the Spotify card.

The [Personal tier](https://developer.spotify.com/personal/documentation/web-api/concepts/access-tiers) requires a Premium owner and supports up to five additional authorized accounts. Before public rollout, verify the appropriate tier and seek Spotify approval for the multi-service experience under the [developer policy](https://developer.spotify.com/personal/documentation/policy). A successful OAuth redirect alone does not confirm playback access.

Run `node --test tests/spotify*.test.mjs tests/music-shortcuts.test.mjs tests/apple-playback.test.mjs` for simulated sign-in, rejection, renewal, device and playback checks. With approved access, verify a real track beyond preview length, pause, seek, reload and disconnect. The Spotify player does not feed lyrics, story audio or My Orbit listening counts.

### YouTube and tab changes

Affinity Loop, albums and ordered playlists prepare the next YouTube video ID at 40% progress or within 35 seconds of the end. Sonexo skips speculative requests when offline, hidden or saving data. When possible it switches tracks in the same visible player. A missed end event can be recovered when the player reports that the current video has ended.

Choose **Playback → External links and accounts → Open in YouTube Music** to open the current video with a time parameter or search for a song. The receiving app controls availability and seeking. Embeds can still pause for buffering, ads, autoplay restrictions or a hidden player.

**More → Playback** exposes automatic YouTube playback and, on iOS or where Document PiP is supported, continuous playback. `youtubeAutoplay` and `youtubeContinuous` default to `on` and respect a stored `off`. The obsolete pop-up preference has no effect.

Playback begins inline. An automatic request requires a hidden document and a playing track. Chrome and Edge allow 500 ms for a Media Session action before pausing a hidden viewer. Firefox allows 850 ms for native PiP handoff where available. A failed request preserves position. Video handoff never uses `window.open`.

On return, Sonexo cancels a pending automatic request or closes automatic PiP and restores the embedded viewer. Firefox also checks focus to detect a real return. Explicit Document PiP stays open until closed. The queue and Loop can switch tracks within the same Document PiP session.

On iPhone and iPad, the system handles PiP. When the user requests full screen and iOS hides Sonexo between the new player's ready and playing events, Sonexo allows up to 850 ms for the browser to report the frame in PiP. An unconfirmed transfer pauses. No background play command is sent. While the page is hidden the stall timer ignores a frozen iOS player clock. On return Sonexo reads the player state and respects a pause, even if the SDK missed the event.

On natural completion Sonexo can reuse the visible iOS full-screen player with [loadVideoById](https://developers.google.com/youtube/iframe_api_reference#loadVideoById). A hidden page needs confirmed PiP to start another video. WebKit may report PiP only inside the embed. The native app can relay entry and exit, and the page checks the event source against the active frame and its exact YouTube origin. Position changes, a paused clock and a late end event for a different video cannot select the next track.

With confirmed iOS PiP, Sonexo can prepare the next video ID early using the existing metadata lookup. Only one video player runs. A playlist, album or Affinity Loop keeps its normal order and stopping rules. If both playback preferences are on, a standalone song can lead to an unplayed affinity match while PiP stays active. This leaves the Loop setting unchanged. Closing PiP, disabling continuous playback or running out of matches ends single-song suggestions.

The iOS Home Screen menu puts **Continue on YouTube** first and keeps the full-screen option available. A zero clock after suspension can use the last saved position. YouTube controls seeking and subscription eligibility. For device checks, try switching apps immediately after opening PiP and again during playback. Check a manual pause and return, then repeat in Safari. Automated tests simulate the ordering of player and visibility events. They cannot establish [native PiP availability in installed web apps](https://bugs.webkit.org/show_bug.cgi?id=303885).

An autoplay rejection before `onReady` leaves the SDK request pending. A confirmed autoplay block cancels retries and keeps the official player visible with a prompt below it. Pressing Play in the video clears the prompt. Returning before playback starts restores the original position unless the listener explicitly paused. A viewer stuck loading for 14 seconds without a blocking event returns to the original player. A failed start keeps volume and buffer. After successful playback, `seekTo` runs only when positions differ by more than 350 ms. A changed track rebuilds the viewer at the current selection. Manual pauses survive handoff.

[Browser-specific controls](../README.md#youtube-picture-in-picture) · [Chrome automatic PiP](https://developer.chrome.com/blog/automatic-picture-in-picture-media-playback)

**Source references**

[menu.js](../src/features/mobile/menu.js) · [account.js](../src/features/account/account.js) · [transport-dock.css](../src/features/player/transport-dock.css) · [music-services.js](../src/features/player/music-services.js) · [player.js](../src/features/player/player.js) · [youtube-controls.js](../src/features/player/youtube-controls.js) · [lyric-reader.js](../src/features/player/lyric-reader.js) · [player.js L237–260](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/player.js#L237-L260) · [player.js L375–428](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/player.js#L375-L428) · [player.js L149–190](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/player.js#L149-L190) · [preview.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/preview.js) · [musickit.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/musickit.js) · [apple-playback.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/apple-playback.js) · [musickit.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/musickit.js) · [spotify.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/spotify.js) · [spotify-playback.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/spotify-playback.js) · [youtube.js L323–400](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/youtube.js#L323-L400) · [youtube-playback.js L372–436](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/youtube-playback.js#L372-L436) · [youtube-playback.js L283–342](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/youtube-playback.js#L283-L342) · [picture-in-picture.js](../src/features/player/picture-in-picture.js) · [youtube-playback.js](../src/services/youtube-playback.js) · [youtube-playback.test.mjs](../tests/youtube-playback.test.mjs) · [youtube-controls.test.mjs](../tests/youtube-controls.test.mjs)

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

`showMix` passes a selection copy and player references to `showTransfer`. The temporary queue uses available links and public lookup. Private export requires [Google client configuration](../README.md#export-to-youtube).

1. Opening the destination loads Google Identity Services. Creating a private playlist requests `youtube.force-ssl` and checks the grant. The temporary token stays out of Sonexo's server.
2. `playlistVideo` checks the user's choice, active playback, cache and catalog. Direct export searches unresolved tracks by artist and title with `search.list` and validates availability with `videos.list` while preserving order.
3. With videos available and the panel still open, `playlists.insert` creates a private list. Each `playlistItems.insert` waits for the previous confirmation. Duplicate IDs are inserted once. After creation the operation can continue with the panel closed while the page stays active.
4. Quota or network failure leaves a confirmed count and a link when available. Inspect the destination before retrying. Mock tests cover order, cancellation and partial transfers.

### Galaxy format

A snapshot requires a song outside atlas and expanded disc views. Each direct edge has six fields.

~~~js
 function snapshot(){
  if(!cur.t||graph.atlas||graph.disc)return;
  const edges=graph.records.filter(p=>p.depth===0&&p.v.t).slice(0,8);
  return [encodeTrack(cur),edges.map(p=>[encodeTrack(p.v),Math.round(limit(p.score||0,0,24)*1000),
   !!p.origin,!!p.starEligible,(p.criteria||[]).filter(k=>Object.hasOwn(defaultWeights,k)),p.linked!==false])];
 }
~~~

The first field encodes the track. The second stores thousandths of the internal scale from 0 to 24,000. For example, 18,000 means 18/24 or 75%. Origin, star eligibility, known criteria and link status follow. Validation checks edge count, types and ranges.

Legacy links serialize UTF-8 JSON using URL-safe Base64 after `#g=`. The [link handler](../server/galaxy-links.js) accepts the original array or a new `{data, card}` object. The card stores bounded positions in a 240 × 152 frame, the highlighted index and one of three accent colors. These values come from the same [layout](../src/features/library/galaxy-layout.js) as the Share panel. The private library name stays out of the request. A thirteen-character path token identifies the selection and its layout.

### Shared orbits

[My Orbit sharing](../src/features/share/orbit-share.js) creates a public link only when the listener requests one. The [schema](../src/features/share/orbit-data.js) requires three fields. `view` selects the initial tab, `orbit` contains ranked track tuples and `albums` contains album bookmarks with an empty track title. The combined limit is 500 items and 512 KiB. Ordinary galaxy requests retain the 24 KiB limit. Both formats use the existing immutable short links. New links can also carry a public `alias` of up to 32 characters and `points` for up to twelve visible planets. Each point stores a music index, two screen coordinates relative to the centered Sun and a cover radius on a 240 × 152 grid. Earlier count-only moon markers still work. In Songs, an optional fifth field captures the tilt, aspect ratio, phase and up to eight nearby moons per planet. The public image and share panel use the same ellipse projection. Only bundled album IDs can supply extra artwork. The renderer reuses planet covers, requests up to eight additional covers and draws small shaded moons for missing images. The server validates these tuples and renders a 1200 × 760 JPEG from approved covers and a static composite of the solar layers. Open Graph and Twitter cards use the same title and image. Earlier links retain the generic title and default layout.

Search accepts Sonexo links from the current origin and the two public Sonexo hosts. **Open here** and ordinary in-app link clicks keep the current document and player. The installed app asks the OS to reuse its window through `launch_handler` and `launchQueue`. External apps and browsers can choose a new tab. Modified clicks retain the browser’s usual behavior.

Visitors load a separate collection. Their device recomputes groups, bonds and moons from the music and its available catalog. Individual bookmarks use the visitor's existing storage. Sharing the visited orbit forwards the original link. The editable name defaults to the local Sonexo username or Guest. It is a public label, not a verified identity. Provider identifiers, session details and individual play, search and like records stay private. The public order reflects the sender's ranking. Deleting a profile or changing a bookmark leaves existing links intact.

The share dialog and JPEG use the same precomputed nebula. Run `node scripts/orbit-sky.mjs` to rebuild it from seeded dust lanes and star clusters. The browser loads this background only when the share card appears.

The [flight renderer](../src/features/share/flight-sky.js) moves the current orbit down and left, centers the ship, reuses a pre-rendered spiral disk and projects individual stars at different depths on approach. The camera looks forward over three animated exhaust plumes. The 704-pixel disk decodes in parallel with the flight module and fades in when ready. Its black background blends additively. During the flight, affinity rankings yield between sources after about 3 ms of work. The orbit mounts its moons in batches and measures destination covers separately from the map swap. The browser loads the versioned flight module on demand for explicit trips with motion enabled. Shared visits allow 1.6 seconds for the module to load. Local trips allow 450 ms. Navigation continues immediately on failure or timeout. The background camera and the map's light timer pause during the flight. A hidden tab or open panel keeps the timer paused after arrival.

**Personal trips.** Opening My Orbit from the music map or the library takes about 2.1 seconds. Closing it takes about 2.5 seconds. The map stays mounted so its selection, zoom and tilt survive both trips. The black hole opens over the original center cover or the middle of the viewport when the cover is offscreen. Local trips reveal the live destination without waiting for artwork. Exploring a song, restoring a view and opening a playlist avoid a second transition. At the exit, the renderer batches curved trails by color and brightness and blends blue light into the returning Sun.

The map holds the sky texture still above 1.6 million CSS pixels, on limited devices or after three consecutive intervals over 90 ms on the existing light timer. A viewport area change resets the timing decision. The search panel compares the rendered rows for the current query before replacing any artwork. The player updates playback icons only when needed. My Orbit refreshes its planet highlights when the current track, next track or playback state changes.

On desktop and mobile, the map reuses the background for subpixel changes and skips unchanged cover transforms. Spotify indexes local recording IDs on demand. The TV receiver validates each full scene and every camera packet, then reuses the accepted scene for camera updates. It updates controls only when their values change.

At ignition, the halo expands at a constant speed. Its bright rim and the bend in the star trails follow the same ellipse and fade together. The destination mounts after the halo clears the screen, before the camera turns toward the Sun. Hidden covers skip their individual transitions until the collection starts to fade in. The galaxy keeps its orientation during the approach. **Back to My Orbit** pulls the visible planets toward a black hole. The [solar lens](../src/features/share/solar-lens.js) samples the Sun’s corona and surface through an approximate inverse point-mass lens. A 192 or 320 pixel buffer limits the cost of forming the two arcs and the bright ring. Browsers that block pixel access can show the source directly. The [transition](../src/features/share/orbit-flight.js) keeps the same star field and camera motion through the collection change. As the ring contracts into the destination Sun, points of light spiral out into the mounted covers. The shared outbound flight takes about 3.7 seconds and the return about 4.2 seconds. A bounded wait for artwork adds at most a second. Skip, Escape, resizing and tab hiding complete the transfer immediately. Reduced motion and still maps bypass both animations. See [flight tests](../tests/orbit-flight.test.mjs). Test a guest opening a link, bookmarking one song and one album, exploring a planet, returning to the visit and then opening My Orbit in a second browser. See [orbit sharing tests](../tests/orbit-share.test.mjs).

### Link previews

The [page renderer](../server/galaxy-page.js) sends the song title, artist, canonical link, Open Graph fields and X card in the first HTML response. For example, *For Now* becomes **For Now's Galaxy**. The app reads the embedded JSON before autoplay. It can retry through `/api/galaxy?id=…` if the store was unavailable. Existing array-only records use a default orbit.

The [image renderer](../server/galaxy-image.js) loads only on a preview request. It draws a 1200 × 760 JPEG with the nebula, curves, circular covers and gold highlight. Artwork comes from the bundled catalog or validated Apple thumbnails. Missing artwork gets a color gradient and a shorter cache lifetime. The server accepts no screenshot upload. Run `node --test tests/galaxy-preview.test.mjs` to check the metadata, JPEG, old links and privacy boundaries.

### Two devices edit one profile

A local marker avoids unnecessary guest requests. An HttpOnly cookie authenticates the session. The server derives a password verifier with scrypt and returns the name, preferences and revision.

~~~mermaid
sequenceDiagram
  participant A as Device A
  participant S as Server
  participant B as Device B
  A->>S: Save theme at revision 7
  S-->>A: Revision 8
  B->>S: Save playlist at revision 7
  S-->>B: Conflict 409
  B->>S: Read current revision
  S-->>B: Preferences and revision 8
  alt Playlist unchanged
    B->>S: Retry playlist only at revision 8
  else Playlist also changed
    B->>B: Report conflict
  end
~~~

The server checks the revision and storage conflicts. The client compares pending keys with its last read. Two edits inside one playlist affect the same key, so a stale copy cannot silently replace it. Local test accounts disappear on restart. Production uses private Vercel Blob storage.

**Source references**

[playlist.js](../src/features/playlist/playlist.js) · [transfer.js](../src/features/playlist/transfer.js) · [youtube-export.js](../src/services/youtube-export.js) · [youtube-playback.js](../src/services/youtube-playback.js) · [youtube-export.test.mjs](../tests/youtube-export.test.mjs) · [galaxies.js L37–54](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/library/galaxies.js#L37-L54) · [galaxies.js](../src/features/library/galaxies.js) · [galaxy-links.js](../server/galaxy-links.js) · [galaxy-cards.js](../src/features/library/galaxy-cards.js) · [session.js L1–25](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/account/session.js#L1-L25) · [profiles.js L55–105](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/server/profiles.js#L55-L105) · [profiles.js L119–126](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/server/profiles.js#L119-L126) · [session.js L40–59](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/account/session.js#L40-L59)

## Server and tests

On Vercel, [the install and build commands](../vercel.json) remove `npm_config_cache_dir` and `NPM_CONFIG_CACHE_DIR` from the environment passed to npm. This leaves the supported `npm_config_cache` setting intact. Installation uses `npm ci` with the committed lockfile.

When updating esbuild, inspect its new `install.js` and run `npm install-scripts ls`. After review, run `npm install-scripts approve esbuild` and check that [allowScripts](../package.json) names the exact version in the lockfile. Verify with a clean install and build.

Use Node.js 26. Run `npm ci` once, then `npm run dev` at the repository root. The development server tries ports 3000 through 3010 in order unless you set `PORT`. In another terminal try the read-only requests below, replacing 3000 with the port shown at startup.

~~~sh
curl -i 'http://127.0.0.1:3000/api/search?term=Blinding%20Lights'
curl -i 'http://127.0.0.1:3000/api/search?term=x'
curl -i 'http://127.0.0.1:3000/api/chart'
curl -i 'http://127.0.0.1:3000/api/artists'
~~~

The local server and Vercel share headers that prevent third-party framing, limit referrer information to the origin and disable camera, microphone and location access. Embedded players remain available. Auth callbacks use `no-referrer`. Profile and authentication responses use `private, no-store`. Run `node --test tests/security-headers.test.mjs tests/identity.test.mjs`.

Search accepts one of `term`, `artist`, `id`, `artistId` or `genre`. Normalized search or artist text must have 2–140 characters. The one-letter test should return 400. Term search requests songs and albums with `Promise.allSettled`. A single successful source returns `partial: true`. Both failing yields 502. A complete populated response allows 60 seconds of public caching and 300 seconds on the Vercel CDN.

[Route contracts](../README.md#server-api) · [Configuration and origins](../README.md#project-configuration) · [Deployment](../README.md#deploy-on-vercel)

~~~sh
node --test tests/music.test.mjs tests/harmony.test.mjs tests/leader-affinity.test.mjs
node --test tests/gestures.test.mjs tests/song-zoom.test.mjs tests/3d.test.mjs
npm test
npm run build
~~~

Test an anonymous startup, a guide deep link and a shared galaxy. Verify both UI languages, browser history, keyboard and touch, reduced motion and a hidden-tab return. Compare a missing value with a measured zero. Change the search before a request completes. Test queue recovery, unavailable tracks and concurrent edits using test profiles. Live audio permissions and provider availability require separate checks.

**Source references**

[search.js L6–18](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/search.js#L6-L18) · [search.js L97–110](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/search.js#L97-L110) · [chart.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/chart.js) · [artists.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/artists.js) · [streams.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/streams.js) · [lyrics.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/lyrics.js) · [preview.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/preview.js) · [youtube.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/youtube.js) · [musickit.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/musickit.js) · [profile.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/profile.js) · [profiles.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/server/profiles.js)

## Map expansion

Zoom out to reveal more songs. In smaller catalogs, Sonexo spreads tracks across layers so the same recording never appears twice in view. If a branch runs out, Sonexo waits for pending results and tries other artists without changing your affinity settings. A manual zoom rechecks the pool after pending work finishes and can request up to three artists in sequence. New results move the camera only if the same request is still active.

## Song genres

The [bundled albums](../src/data/catalog.json) use US Apple Music categories from the iTunes lookup for each collection ID. When refreshing metadata, match songs by track ID or by title within the same edition. Keep the common category in `storeGenre` and record any differences in `storeGenres` by normalized title. Never match by position alone. The album and track lists can differ between editions. The chart position and Spotify stream totals play no role in genre membership.

The [genre map](../src/core/musical-network.js) and My Orbit share the same grouping rules. Track-specific editorial labels distinguish rhythms on mixed releases. Otherwise a published category limits which subgenres the album profile can add. Alternative spans several branches, so Sonexo keeps the category and follows the first documented branch. The broader profile remains available for affinity scoring. New wave and Post-punk are related styles, as are Disco and R&B. Following these links keeps the song lists separate.

The [directory](../server/genre-catalog.js) checks RSS entries against the requested category and preserves the row label. The browser also checks known recordings before adding tags from other editions. Run `node --test tests/catalog-classification.test.mjs tests/genre-catalog.test.mjs tests/genre-lookup.test.mjs` for the bundled catalog, mixed albums, conflicting remote results and saved songs.

## Genre icons

[genreNetwork](../src/core/musical-network.js) assigns a stable key from the Spanish name before localizing the title. For example, both “Música tropical” and “Tropical music” use `musica tropical`. Pass the bare `node.key` to `ic('genres', node.key)`. The map identifier includes a `genres|` prefix and belongs to navigation.

1. Add a unique 24 × 24 SVG path in [genrePaths](../src/shared/icons.js) for each new genre. Keep the stroke legible at 18 pixels. An empty key retains the general waveform. Unknown catalog labels receive a fixed music note. Only local paths reach SVG and Canvas.
2. [networkArt](../src/features/map/affinity-tabs.js) keeps the existing hue and halo in 2D and 3D. Search results, alternatives, panel headings and [My Orbit](../src/features/account/orbit.js) reuse the same drawing next to the accessible name. [Story data](../src/features/share/story-data.js) passes the path to [the poster renderer](../src/features/share/story-poster.js) in place of a genre's first album cover. The editor module includes its own composer styles on first use. The buttons that open it remain in the initial stylesheet. The shared orbit transition also carries its [flight styles](../src/features/share/orbit-flight.css) inside its on-demand module.
3. For the independent CarPlay catalog, pair each style with an available SF Symbol in [CarLibrary.swift](../ios/Sonexo/CarLibrary.swift). The list resolves the symbol separately from the localized title and falls back to a disc.
4. Run `node --test tests/musical-network.test.mjs tests/story-data.test.mjs` to check distinct paths, aliases, both languages and shared artwork. Visit `/#ejemplo=bachata` and follow the palm tree. Zoom out once and compare the same drawings in search.

## Home selection

Open Sonexo or select the logo to draw a song. With saved songs, each pair of home draws includes a random favorite or bookmark and a random related song outside your saved library, in random order. Refreshing a personal home suggestion draws again. Explicit selections and active loops keep their playback state. Guests and accounts without saved songs draw from Spotify's global Top 50. The client filters the signed-in profile to likes and saved tracks. On discovery draws, it tries up to three saved seeds and samples up to twelve ranked neighbors per seed. It excludes saved songs before ranking candidates by album. Language, genre and the optional different-artist rule apply. With no eligible match, the seed wins. Personal draws leave chart history untouched. The daily chart still updates in the background without replacing a personal selection.

## Versioning

Sonexo uses three numbers for a fundamental redesign, a group of important improvements and a batch of minor adjustments. The [changelog](../CHANGELOG.md) holds dated releases and **Pending changes**. The [version script](../scripts/version.mjs) reads counters from that list. Write GitHub documentation, descriptions and release notes in English. The existing command names remain valid.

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

1. Reconcile pending entries when merging branches. A version change updates [package.json](../package.json), [package-lock.json](../package-lock.json) and the changelog together.
2. Update the [main README](../README.md), this guide and affected [wiki pages](https://github.com/sr3m/sonexo/wiki). Run `npm test`, `npm run build` and the [browser performance check](#speed-insights). [Versioning tests](../tests/versioning.test.mjs) exercise all three increments in temporary files.
3. Publish reviewed changes to `main`. Check `version` and `commit` in [version.json](https://www.sonexo.app/version.json). For a new version, tag that deployed commit `vX.Y.Z` and publish English notes in [GitHub Releases](https://github.com/sr3m/sonexo/releases). Preserve old tags.
4. The wiki has independent history. Link the release from Home and verify the guides and source links.
5. [Sync local copies](#sync-local-copies) of the application and wiki. Verify both commits and report any checkout you could not update.

The [build](../build.mjs) emits static `version.json`. `pending.minor` and `pending.important` report the counters. `commit` is the Vercel Git SHA or `null` without a valid revision. `assets.js` and `assets.css` hold the first twelve hexadecimal digits of each final file's SHA-256, matching the `v` query parameters.

An open tab may run an older build. Inspect `meta[name="application-version"]` in the app or TV page and compare asset fingerprints. Visible tabs check the HTML fingerprint at `/version.txt` every two minutes. **Later** postpones the same notice for 30 minutes. Updates never interrupt playback automatically. On phones, the inline video shares the artwork slot so the controls stay in place.

### Sync local copies

After each deployment, run `git status --short --branch` and `git remote get-url origin` in the application checkout. Continue only on a clean `main` branch of `sr3m/sonexo`. If you have local changes, keep them intact and review them before updating.

~~~sh
git fetch --no-tags origin main &&
git merge-base --is-ancestor HEAD origin/main &&
git merge --ff-only origin/main &&
git rev-parse HEAD origin/main
~~~

Both lines from `git rev-parse` should match the commit in [version.json](https://www.sonexo.app/version.json) once deployment finishes. If the history check fails or production points elsewhere, check for local commits, a shallow clone or another deployment before continuing. Keep local work and release tags intact.

Use Node.js 26. Run `npm ci` on first setup or after the lockfile changes, then `npm test` and `npm run build`. Restart the local server. The iPhone and iPad app loads the live web player, so web-only volume changes appear after reloading. Rebuild in [Xcode](#ios-and-ipados) for changes to the native app.

For an existing wiki clone, check that the working tree is clean, the branch is `master` and the remote is `sr3m/sonexo.wiki.git`. Run the same commands there with `master` in place of `main`. Compare the two wiki hashes with each other. The application and wiki have separate commits.

**Other branches and repositories.** If you maintain an `experimental` checkout, fetch its own remote branch and check for unpublished work before advancing it. Only fast-forward when the current commit is an ancestor of the target. Keep feature branches and release tags intact. Sonexo Native has an independent release history. Update its local copy from its own origin.

**Offline reading.** The [PDF](./Sonexo-Manual.pdf) and [EPUB](./Sonexo-Manual.epub) contain the same 1.2.0 technical manual, including a worked comparison and the evaluation results. Use the contents to jump to the [song similarity models](#song-similarity-models), [volume normalization](#volume-normalization) or [local synchronization](#sync-local-copies). External source links require a connection. The [online manual](https://github.com/sr3m/sonexo/blob/main/docs/README.md) follows the current branch.

## Code index

The affinity engine links open the 1.2.0 release. Other paths open the historical revision indicated in each link. Function links jump to declarations. For data files and anonymous functions, follow the file link. Respect [build order](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/build.mjs) when adding modules and refresh source references when behavior changes.

### Repository root

- [server.mjs](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/server.mjs)
- [build.mjs](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/build.mjs) · [serviceConfig](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/build.mjs#L133) · [versionUrls](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/build.mjs#L147) · [compile](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/build.mjs#L154) · [headerMark](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/build.mjs#L177) · [build](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/build.mjs#L214)

### api/

- [profile.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/profile.js)
- [search.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/search.js) · [query](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/search.js#L6) · [metadata](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/search.js#L21) · [fetchRows](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/search.js#L45) · [catalog](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/search.js#L63) · [forget](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/search.js#L73)
- [youtube.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/youtube.js) · [query](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/youtube.js#L11) · [linkedVideo](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/youtube.js#L29) · [baseTitle](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/youtube.js#L47) · [nearWord](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/youtube.js#L50) · [similarTitle](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/youtube.js#L60)
- [artists.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/artists.js) · [chartDate](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/artists.js#L10) · [parseArtists](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/artists.js#L21) · [handler](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/artists.js#L40)
- [streams.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/streams.js) · [reportDate](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/streams.js#L9) · [parseStreams](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/streams.js#L22) · [fetchChart](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/streams.js#L59) · [handler](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/streams.js#L69)
- [chart.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/chart.js) · [plainText](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/chart.js#L7) · [parseChart](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/chart.js#L17) · [handler](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/chart.js#L54)
- [musickit.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/musickit.js) · [siteOrigins](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/musickit.js#L8) · [developerToken](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/musickit.js#L20) · [musicKit](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/musickit.js#L33)
- [lyrics.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/lyrics.js) · [query](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/lyrics.js#L9) · [identity](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/lyrics.js#L22) · [plain](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/lyrics.js#L31) · [selectLyrics](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/lyrics.js#L39) · [lookup](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/lyrics.js#L69)
- [preview.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/preview.js) · [query](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/preview.js#L10) · [song](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/preview.js#L25) · [fetchSongs](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/preview.js#L40) · [songs](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/preview.js#L57) · [resolvePreview](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/api/preview.js#L76)

### server/

- [profiles.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/server/profiles.js) · [parse](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/server/profiles.js#L29) · [throttle](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/server/profiles.js#L46) · [passwordHash](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/server/profiles.js#L55) · [view](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/server/profiles.js#L58) · [profileHandler](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/server/profiles.js#L60)

### src/

- [main.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/main.js) · [openGuideExample](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/main.js#L34) · [countVisit](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/main.js#L54)

### src/core/

- [catalog.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/catalog.js) · [clean](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/catalog.js#L3) · [addAlbum](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/catalog.js#L13) · [tempo](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/catalog.js#L37) · [item](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/catalog.js#L44) · [makeItem](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/catalog.js#L50)
- [storage.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/storage.js) · [read](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/storage.js#L1) · [save](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/storage.js#L11) · [restore](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/storage.js#L20) · [pack](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/storage.js#L21)
- [versions.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/versions.js) · [baseTitle](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/versions.js#L19) · [leadArtist](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/versions.js#L39) · [sameRecording](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/versions.js#L67)
- [lyric-profile.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/lyric-profile.js) · [key](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/lyric-profile.js#L6) · [detect](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/lyric-profile.js#L32) · [hash](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/lyric-profile.js#L78) · [bump](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/lyric-profile.js#L83) · [vector](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/lyric-profile.js#L85)
- [song-language.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/song-language.js) · [index](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/song-language.js#L27) · [code](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/song-language.js#L74) · [explicit](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/song-language.js#L79) · [estimate](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/song-language.js#L89) · [annotated](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/song-language.js#L102)
- [harmony.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/harmony.js) · [chord](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/harmony.js#L8) · [parse](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/harmony.js#L16) · [similarity](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/harmony.js#L42) · [profiles](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/harmony.js#L57) · [pair](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/harmony.js#L64)
- [affinity.js](https://github.com/sr3m/sonexo/blob/v1.2.0/src/core/affinity.js) · [initialWeights](https://github.com/sr3m/sonexo/blob/v1.2.0/src/core/affinity.js#L2) · [validSongFilter](https://github.com/sr3m/sonexo/blob/v1.2.0/src/core/affinity.js#L16) · [rememberArtist](https://github.com/sr3m/sonexo/blob/v1.2.0/src/core/affinity.js#L22) · [otherArtist](https://github.com/sr3m/sonexo/blob/v1.2.0/src/core/affinity.js#L36) · [mapArtistFilter](https://github.com/sr3m/sonexo/blob/v1.2.0/src/core/affinity.js#L42) · [bestOtherArtist](https://github.com/sr3m/sonexo/blob/v1.2.0/src/core/affinity.js#L59) · [allowsSong](https://github.com/sr3m/sonexo/blob/v1.2.0/src/core/affinity.js#L69) · [qualifies](https://github.com/sr3m/sonexo/blob/v1.2.0/src/core/affinity.js#L95) · [compareSongScores](https://github.com/sr3m/sonexo/blob/v1.2.0/src/core/affinity.js#L100) · [scorePercent](https://github.com/sr3m/sonexo/blob/v1.2.0/src/core/affinity.js#L105) · [genreProfile](https://github.com/sr3m/sonexo/blob/v1.2.0/src/core/affinity.js#L115) · [genreCompatible](https://github.com/sr3m/sonexo/blob/v1.2.0/src/core/affinity.js#L126) · [affinityGenre](https://github.com/sr3m/sonexo/blob/v1.2.0/src/core/affinity.js#L135) · [genreFamily](https://github.com/sr3m/sonexo/blob/v1.2.0/src/core/affinity.js#L153) · [alternativeGenre](https://github.com/sr3m/sonexo/blob/v1.2.0/src/core/affinity.js#L163) · [genreVector](https://github.com/sr3m/sonexo/blob/v1.2.0/src/core/affinity.js#L169) · [genreSimilarity](https://github.com/sr3m/sonexo/blob/v1.2.0/src/core/affinity.js#L186) · [traits](https://github.com/sr3m/sonexo/blob/v1.2.0/src/core/affinity.js#L192) · [dice](https://github.com/sr3m/sonexo/blob/v1.2.0/src/core/affinity.js#L207) · [descriptorModel](https://github.com/sr3m/sonexo/blob/v1.2.0/src/core/affinity.js#L218) · [songModel](https://github.com/sr3m/sonexo/blob/v1.2.0/src/core/affinity.js#L270) · [match](https://github.com/sr3m/sonexo/blob/v1.2.0/src/core/affinity.js#L285) · [linkedScore](https://github.com/sr3m/sonexo/blob/v1.2.0/src/core/affinity.js#L290) · [prepareSong](https://github.com/sr3m/sonexo/blob/v1.2.0/src/core/affinity.js#L295) · [songScore](https://github.com/sr3m/sonexo/blob/v1.2.0/src/core/affinity.js#L300) · [evaluateMatch](https://github.com/sr3m/sonexo/blob/v1.2.0/src/core/affinity.js#L305) · [tieOrder](https://github.com/sr3m/sonexo/blob/v1.2.0/src/core/affinity.js#L467) · [related](https://github.com/sr3m/sonexo/blob/v1.2.0/src/core/affinity.js#L473) · [mapMatches](https://github.com/sr3m/sonexo/blob/v1.2.0/src/core/affinity.js#L483) · [rankNeighbors](https://github.com/sr3m/sonexo/blob/v1.2.0/src/core/affinity.js#L487)
- [shuffle-affinity.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/shuffle-affinity.js) · [shuffleAffinity](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/shuffle-affinity.js#L3) · [consider](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/shuffle-affinity.js#L11) · [scan](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/shuffle-affinity.js#L24) · [pick](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/shuffle-affinity.js#L43)
- [affinity-groups.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/affinity-groups.js) · [compareGroupMatches](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/affinity-groups.js#L3) · [filterGroups](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/affinity-groups.js#L7) · [affinityGroups](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/affinity-groups.js#L16) · [consider](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/affinity-groups.js#L23) · [scan](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/affinity-groups.js#L34)
- [musical-network.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/musical-network.js) · [musicNetwork](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/musical-network.js#L3) · [scan](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/musical-network.js#L13) · [artistNetwork](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/musical-network.js#L35) · [neighbors](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/musical-network.js#L69) · [genreNetwork](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/core/musical-network.js#L110)

### src/data/

- [themes.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/data/themes.js) · [lyricalThemes](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/data/themes.js#L225) · [musicalGenres](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/data/themes.js#L230)
- [holiday-harmony.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/data/holiday-harmony.js)
- [rock-harmony.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/data/rock-harmony.js)
- [pop-harmony.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/data/pop-harmony.js)
- [latin-harmony.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/data/latin-harmony.js)
- [related-releases.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/data/related-releases.js) · [indexRelatedReleases](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/data/related-releases.js#L3)
- [seasonal.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/data/seasonal.js)
- [chart-artists.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/data/chart-artists.js)
- [chart-global.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/data/chart-global.js)
- [youtube.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/data/youtube.js) · [videoTrackName](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/data/youtube.js#L672) · [videoIdentity](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/data/youtube.js#L677) · [credit](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/data/youtube.js#L679)

### src/features/account/

- [account.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/account/account.js) · [playbackChoice](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/account/account.js#L6) · [currentService](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/account/account.js#L7) · [appleSessionProblem](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/account/account.js#L13) · [selectService](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/account/account.js#L24) · [syncServiceLabels](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/account/account.js#L39)
- [profile.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/account/profile.js) · [accountEntry](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/account/profile.js#L1) · [profilePanel](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/account/profile.js#L8) · [submitProfile](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/account/profile.js#L32) · [rememberListen](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/account/profile.js#L48) · [libraryPanel](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/account/profile.js#L57)
- [session.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/account/session.js) · [request](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/account/session.js#L8) · [mark](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/account/session.js#L16) · [init](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/account/session.js#L19) · [status](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/account/session.js#L25) · [flush](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/account/session.js#L30)

### src/features/charts/

- [global.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/charts/global.js) · [validChart](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/charts/global.js#L11) · [chartBadge](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/charts/global.js#L20) · [chartTrack](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/charts/global.js#L32) · [resolveTop](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/charts/global.js#L41) · [pickChartEntry](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/charts/global.js#L63)

### src/features/compare/

- [vocabulary.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/compare/vocabulary.js) · [wordAffinity](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/compare/vocabulary.js#L3)
- [composition.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/compare/composition.js) · [compositionNotes](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/compare/composition.js#L1) · [compositionEditor](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/compare/composition.js#L14) · [fields](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/compare/composition.js#L17)
- [compare.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/compare/compare.js) · [comparisonReport](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/compare/compare.js#L1) · [comparePanel](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/compare/compare.js#L36) · [render](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/compare/compare.js#L42) · [pick](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/compare/compare.js#L51) · [resultsFor](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/compare/compare.js#L55)

### src/features/explore3d/

- [explore3d.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/explore3d/explore3d.js) · [orbitSample](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/explore3d/explore3d.js#L6) · [orbitArc](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/explore3d/explore3d.js#L17) · [orbitVector](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/explore3d/explore3d.js#L27) · [orbitLayer](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/explore3d/explore3d.js#L33) · [mapCamera](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/explore3d/explore3d.js#L123)

### src/features/library/

- [album.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/library/album.js) · [trackline](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/library/album.js#L1) · [openRecord](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/library/album.js#L5)
- [collection.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/library/collection.js) · [collection](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/library/collection.js#L1)
- [galaxies.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/library/galaxies.js) · [encodeTrack](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/library/galaxies.js#L4) · [validTrack](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/library/galaxies.js#L11) · [decodeTrack](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/library/galaxies.js#L21) · [snapshot](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/library/galaxies.js#L37) · [valid](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/library/galaxies.js#L43)

### src/features/map/

- [network.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/network.js) · [directSongMatch](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/network.js#L9) · [chartRoot](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/network.js#L12) · [weightBand](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/network.js#L61) · [initLayers](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/network.js#L87) · [branchSlots](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/network.js#L97)
- [layout.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/layout.js) · [phoneMap](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/layout.js#L1) · [phoneGeometry](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/layout.js#L9) · [pair](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/layout.js#L46) · [geometry](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/layout.js#L55) · [crossLinks](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/layout.js#L85)
- [album.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/album.js) · [albumTracks](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/album.js#L2) · [songBranches](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/album.js#L8) · [albumLayout](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/album.js#L50) · [trackButton](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/album.js#L117) · [expandAlbum](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/album.js#L122)
- [discovery.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/discovery.js) · [discoverMore](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/discovery.js#L3) · [finish](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/discovery.js#L11) · [load](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/discovery.js#L24)
- [interactions.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/interactions.js) · [cancelClick](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/interactions.js#L5) · [beginCoverPress](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/interactions.js#L6) · [finishCoverPress](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/interactions.js#L12) · [chooseCover](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/interactions.js#L16) · [doubleCover](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/interactions.js#L23)
- [viewport.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/viewport.js) · [scheduleMapTransform](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/viewport.js#L11) · [setQuickMap](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/viewport.js#L22) · [syncWireZoom](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/viewport.js#L36) · [setTransform](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/viewport.js#L49) · [orbitZoom](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/viewport.js#L88)
- [leader-visibility.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/leader-visibility.js) · [draw](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/leader-visibility.js#L5) · [sync](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/leader-visibility.js#L15) · [update](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/leader-visibility.js#L32) · [watch](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/leader-visibility.js#L38)
- [render.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/render.js) · [box](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/render.js#L1) · [lightPath](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/render.js#L16) · [branchDetails](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/render.js#L33) · [branchPosition](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/render.js#L58) · [describeBranch](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/render.js#L81)
- [history.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/history.js) · [rememberView](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/history.js#L1) · [refreshViewLyrics](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/history.js#L27)
- [origin.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/origin.js) · [previousNode](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/origin.js#L2) · [keepOrigin](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/origin.js#L8)
- [navigation.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/navigation.js) · [pushMapStep](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/navigation.js#L1) · [go](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/navigation.js#L9) · [navigate](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/navigation.js#L61) · [listen](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/navigation.js#L62)
- [shuffle.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/shuffle.js) · [shuffleMemory](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/shuffle.js#L5) · [mapSelection](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/shuffle.js#L15) · [duringMix](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/shuffle.js#L19) · [restoreAffinity](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/shuffle.js#L22) · [refreshAffinity](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/shuffle.js#L39)
- [events.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/events.js) · [syncFullscreenLabel](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/events.js#L55) · [syncRotationLabel](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/events.js#L64) · [dismissBranch](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/events.js#L78) · [previewBranch](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/events.js#L85) · [bounds](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/events.js#L100)
- [affinity-tabs.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/affinity-tabs.js) · [groupTitle](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/affinity-tabs.js#L3) · [groupHeading](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/affinity-tabs.js#L6) · [groupLabel](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/affinity-tabs.js#L9) · [syncMapTabs](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/affinity-tabs.js#L12) · [showAffinityGroup](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/affinity-tabs.js#L35)
- [artist-tree.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/artist-tree.js) · [artistTreeMap](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/artist-tree.js#L3) · [extendArtistTree](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/artist-tree.js#L30) · [artistRankDetail](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/artist-tree.js#L53) · [loadArtistTree](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/artist-tree.js#L59)
- [lyric-affinity.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/lyric-affinity.js) · [refreshWhenIdle](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/lyric-affinity.js#L5) · [update](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/lyric-affinity.js#L7) · [schedule](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/map/lyric-affinity.js#L26)

### src/features/mobile/

- [menu.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/mobile/menu.js) · [showSearchField](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/mobile/menu.js#L2) · [fitSearchViewport](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/mobile/menu.js#L10) · [openMusicSearch](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/mobile/menu.js#L26) · [dismissMusicSearch](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/mobile/menu.js#L32) · [arrangeToolbar](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/mobile/menu.js#L53)

### src/features/motion/

- [motion.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/motion/motion.js) · [starField](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/motion/motion.js#L3) · [haloTint](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/motion/motion.js#L29) · [addHalo](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/motion/motion.js#L36) · [sample](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/motion/motion.js#L54) · [nextMeteor](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/motion/motion.js#L92)
- [idle-orbit.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/motion/idle-orbit.js) · [simplify](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/motion/idle-orbit.js#L8) · [eligible](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/motion/idle-orbit.js#L13) · [stop](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/motion/idle-orbit.js#L19) · [reset](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/motion/idle-orbit.js#L27) · [pace](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/motion/idle-orbit.js#L35)

### src/features/player/

- [previews.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/previews.js) · [rememberSample](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/previews.js#L6) · [playbackLabel](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/previews.js#L11) · [sampleButton](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/previews.js#L15) · [longestPreview](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/previews.js#L23) · [mobilePreview](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/previews.js#L61)
- [next-in-loop.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/next-in-loop.js) · [nextInLoop](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/next-in-loop.js#L2) · [strongest](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/next-in-loop.js#L6)
- [affinity-loop.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/affinity-loop.js) · [resetLoop](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/affinity-loop.js#L7) · [confirmLoopPlayback](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/affinity-loop.js#L11) · [loopDirect](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/affinity-loop.js#L15) · [loopCandidate](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/affinity-loop.js#L20) · [syncLoop](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/affinity-loop.js#L36)
- [loop-motion.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/loop-motion.js) · [loopEase](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/loop-motion.js#L3) · [loopEnvelope](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/loop-motion.js#L7) · [loopPose](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/loop-motion.js#L16) · [loopEdge](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/loop-motion.js#L29) · [applyGain](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/loop-motion.js#L46)
- [audio-session.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/audio-session.js) · [syncAudio](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/audio-session.js#L4) · [release](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/audio-session.js#L17) · [artworkLoaded](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/audio-session.js#L29) · [syncMedia](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/audio-session.js#L40) · [sync](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/audio-session.js#L75)
- [music-services.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/music-services.js) · [bindMusicLinks](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/music-services.js#L1) · [label](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/music-services.js#L3) · [bind](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/music-services.js#L10) · [syncMusicServices](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/music-services.js#L34)
- [player.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/player.js) · [cancelVideoPlan](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/player.js#L6) · [planNextVideo](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/player.js#L11) · [videoFailureText](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/player.js#L24) · [cancelPreviewPlan](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/player.js#L41) · [setPlayerNote](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/player.js#L52)
- [floating-video.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/floating-video.js) · [bounds](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/floating-video.js#L5) · [place](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/floating-video.js#L15) · [move](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/floating-video.js#L20) · [resize](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/floating-video.js#L25) · [cancel](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/floating-video.js#L34)
- [lyric-reader.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/lyric-reader.js) · [openLyricReader](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/lyric-reader.js#L2)
- [youtube-controls.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/youtube-controls.js) · [enabled](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/youtube-controls.js#L6) · [set](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/youtube-controls.js#L7) · [start](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/youtube-controls.js#L8) · [begin](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/youtube-controls.js#L14) · [markup](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/player/youtube-controls.js#L23)

### src/features/playlist/

- [mix.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/playlist/mix.js) · [makeMix](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/playlist/mix.js#L2) · [mixCount](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/playlist/mix.js#L40) · [exportData](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/playlist/mix.js#L43) · [mixText](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/playlist/mix.js#L48) · [storeMix](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/playlist/mix.js#L51)
- [transfer.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/playlist/transfer.js) · [downloadList](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/playlist/transfer.js#L1) · [copyList](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/playlist/transfer.js#L7) · [showTransfer](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/playlist/transfer.js#L15) · [transferReport](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/playlist/transfer.js#L45) · [resumeTransfer](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/playlist/transfer.js#L52)
- [playlist.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/playlist/playlist.js) · [showMix](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/playlist/playlist.js#L1)

### src/features/search/

- [local.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/search/local.js) · [musicQuery](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/search/local.js#L3) · [searchKey](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/search/local.js#L23) · [searchScore](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/search/local.js#L24) · [searchLocal](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/search/local.js#L45) · [check](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/search/local.js#L48)
- [network-search.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/search/network-search.js) · [networkTrackCount](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/search/network-search.js#L3) · [networkChoices](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/search/network-search.js#L6) · [networkOption](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/search/network-search.js#L20) · [sameNetwork](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/search/network-search.js#L31) · [searchNetwork](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/search/network-search.js#L34)
- [artist-hits.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/search/artist-hits.js) · [reportFor](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/search/artist-hits.js#L6) · [credits](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/search/artist-hits.js#L11) · [ranked](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/search/artist-hits.js#L17) · [artistHits](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/search/artist-hits.js#L52) · [refreshArtistHits](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/search/artist-hits.js#L61)
- [search.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/search/search.js) · [syncInput](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/search/search.js#L4) · [closeSearch](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/search/search.js#L8) · [choose](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/search/search.js#L13) · [display](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/search/search.js#L21) · [highlight](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/search/search.js#L51)

### src/features/settings/

- [appearance.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/settings/appearance.js) · [syncBrand](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/settings/appearance.js#L11) · [apply](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/settings/appearance.js#L19) · [controls](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/settings/appearance.js#L24) · [row](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/settings/appearance.js#L25) · [bind](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/settings/appearance.js#L33)
- [affinity.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/settings/affinity.js) · [settings](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/settings/affinity.js#L1) · [explainLanguage](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/settings/affinity.js#L76) · [select](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/settings/affinity.js#L98) · [topMatch](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/settings/affinity.js#L137) · [collect](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/settings/affinity.js#L156)
- [guide.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/settings/guide.js) · [help](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/features/settings/guide.js#L1)

### src/services/

- [itunes.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/itunes.js) · [fromStore](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/itunes.js#L17) · [artUrl](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/itunes.js#L37)
- [catalog.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/catalog.js) · [cached](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/catalog.js#L4) · [jsonGet](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/catalog.js#L9) · [mobileCatalog](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/catalog.js#L16) · [catalogRows](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/catalog.js#L20) · [apple](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/catalog.js#L33)
- [recommendations.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/recommendations.js) · [recordingId](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/recommendations.js#L1) · [neighbors](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/recommendations.js#L11) · [moreAlbums](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/recommendations.js#L37) · [acousticComparison](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/recommendations.js#L57) · [descriptors](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/recommendations.js#L72)
- [spotify.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/spotify.js) · [request](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/spotify.js#L16) · [spotify](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/spotify.js#L30) · [authorize](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/spotify.js#L35) · [exchange](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/spotify.js#L48) · [findTrack](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/spotify.js#L57)
- [musickit.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/musickit.js) · [refreshAppleService](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/musickit.js#L3)
- [apple-export.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/apple-export.js) · [sdk](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/apple-export.js#L5) · [configure](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/apple-export.js#L26) · [prepare](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/apple-export.js#L40) · [normalize](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/apple-export.js#L44) · [matchTrack](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/apple-export.js#L48)
- [apple-playback.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/apple-playback.js) · [remember](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/apple-playback.js#L8) · [reset](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/apple-playback.js#L11) · [connected](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/apple-playback.js#L17) · [open](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/apple-playback.js#L20) · [resume](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/apple-playback.js#L66)
- [spotify-playback.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/spotify-playback.js) · [read](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/spotify-playback.js#L22) · [save](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/spotify-playback.js#L25) · [remove](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/spotify-playback.js#L29) · [useClient](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/spotify-playback.js#L32) · [connect](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/spotify-playback.js#L40)
- [youtube-playback.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/youtube-playback.js) · [youtubeId](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/youtube-playback.js#L3) · [assign](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/youtube-playback.js#L26) · [cached](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/youtube-playback.js#L36) · [idsOf](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/youtube-playback.js#L40) · [needsSearch](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/youtube-playback.js#L46)
- [lyrics.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/lyrics.js) · [request](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/services/lyrics.js#L7)

### src/shared/

- [icons.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/shared/icons.js)
- [language.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/shared/language.js) · [resolveLanguage](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/shared/language.js#L2) · [tr](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/shared/language.js#L14) · [staticLabels](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/shared/language.js#L57) · [bindLink](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/shared/language.js#L59) · [bind](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/shared/language.js#L62)
- [music-terms.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/shared/music-terms.js) · [musicTerm](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/shared/music-terms.js#L57)
- [ui.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/shared/ui.js)
- [artwork.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/shared/artwork.js) · [recoverArt](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/shared/artwork.js#L4) · [picture](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/shared/artwork.js#L18) · [artSources](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/shared/artwork.js#L23) · [loadArt](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/shared/artwork.js#L26)
- [rows.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/shared/rows.js) · [notify](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/shared/rows.js#L2) · [sourceName](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/shared/rows.js#L3) · [row](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/shared/rows.js#L4) · [fav](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/shared/rows.js#L8) · [toggleSave](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/shared/rows.js#L9)
- [panel.js](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/shared/panel.js) · [dismiss](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/shared/panel.js#L3) · [showPanel](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/shared/panel.js#L12) · [anchor](https://github.com/sr3m/sonexo/blob/98f81b7fa21a75f7f28b3fcda87704464f782b32/src/shared/panel.js#L30)
