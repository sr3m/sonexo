# Sonexo changelog

[Open Sonexo](https://www.sonexo.app/) · [Live build](https://www.sonexo.app/version.json) · [Wiki](https://github.com/sr3m/sonexo/wiki) · [Release process](docs/README.md#versioning)

## Pending changes

## 1.2.3 · 2027-01-01

- **Minor** Draw planets inward one after another during an Affinity Loop merge. Expand the new songs with their links and guide particles along the curves back to orbit.
- **Minor** Target more than 55 FPS by adapting map detail and effects, reusing the sky and avoiding repeated layout work.
- **Minor** Load the catalog in parallel, defer TV receiver styles and keep the player steady when both audio sources fail.
- **Minor** Reduce drawing work in large My Orbit collections while keeping songs selectable and restoring moon controls on inspection.
- **Minor** Load Compare when opened and keep the menu in place if the listener goes back during the download.
- **Minor** Smooth the flight into My Orbit by pacing the camera and preparing connections and artwork in batches.
- **Minor** Keep planets rotating through My Orbit zoom changes and temporarily hide secondary moons while preserving the active route.
- **Minor** Align the album timestamps for Mannequin by Jutes with the introduction in its official video.
- **Minor** Prefer YouTube recordings close to the album length when a music video adds extra scenes, while keeping the video available as an alternative.
- **Minor** Select a line and press Sync to save its timing for that recording on YouTube and Apple Music.

## 1.2.2 · 2026-12-31

- **Minor** Preserve the listening level on unmetered players and gently match compatible previews to their measured average loudness.
- **Minor** Keep YouTube intros audible and crossfade compatible previews in albums and playlists as well as Affinity Loop.
- **Minor** Keep lyrics above the player and YouTube playing in place while browsing More options and its submenus.
- **Minor** Show the exact Affinity Loop destination on the gold star, its detail panel and Up next, including after a map resize or a manual queue change.
- **Minor** Add inner glow, orbiting particles and drifting asteroids one at a time above 50 FPS, with individual controls in Customization.
- **Minor** Draw sharper, sparser particles that drift counterclockwise around the first orbit and bend near planets. Spread them across the sky in My Orbit.
- **Minor** Tint the inner glow with the album color, the theme accent at the center and gold on the best match.
- **Minor** Keep the galaxy and My Orbit moving while browsing menus, adjusting affinity or searching. Pause rotation on direct map contact.
- **Minor** Let two drifting asteroids collide at random intervals, scatter fragments and rebound at different speeds.
- **Minor** Follow the gold line when moving from My Orbit to the playing song’s map, including while the next track loads.

## 1.2.1 · 2026-12-30

- **Minor** Keep the first song match visible until background comparisons finish, then update the star, details and Affinity Loop together.
- **Minor** Give YouTube videos labeled “No Lyrics”, “No Voice” or “No Vocals” lower priority when a preferred recording is available.
- **Minor** Keep Affinity Loop, Up next and YouTube preparation on the visible song ranking while a lyrics update waits for the map to redraw.
- **Minor** Remove SoundCloud playback and link imports while keeping existing Sonexo bookmarks and playlists usable with the remaining services.
- **Minor** Smooth the Affinity Loop cover merge in 2D and 3D and reduce repeated work in the player, song rankings and My Orbit.
- **Minor** Show the first cover before YouTube autoplay, prepare only the needed song matches and avoid replaying the map entrance when switching to 2D.
- **Minor** Fade embedded YouTube videos in and out with a separate Playback switch and preserve the listening level across tracks.
- **Minor** Steady the Sun during My Orbit zoom, soften its rays and slow the surface rotation while keeping the plasma arcs in motion.
- **Minor** Keep the volume slider and mute button above the lyrics when YouTube is docked on desktop.
- **Minor** Keep My Orbit moving through volume and zoom adjustments, clicks on empty sky and hovering over moons.

## 1.2.0 · 2026-12-25

- **Important** Link Spotify playback to an eligible Sonexo profile with encrypted renewal and a separate unlink control.
- **Important** Share My Orbit by link with a skippable rocket flight and let visitors save individual songs and albums.
- **Important** Add GitHub sign-in with PKCE and separate Sonexo profiles.
- **Important** Link GitHub, Google and a local username to the same library and My Orbit.
- **Important** Allow a separately approved, read-only music import in Sonexo Native for 15 minutes.
- **Important** Add a universal iPhone and iPad app with an offline catalog, Home Screen shortcuts and native sharing for exports.
- **Important** Share the public Sonexo web link from More options or the Home Screen on iPhone and iPad.
- **Important** Continue a song at the current timestamp in YouTube or YouTube Music from the native iPhone and iPad player.
- **Important** Sign in to the same Sonexo account on iPhone and iPad using the system browser and a one-time return to the app.
- **Important** Normalize compatible previews on-device and remember track volume adjustments across supported music services.
- **Important** Add an iPhone CarPlay audio scene with Sonexo affinity maps, My Orbit, a MusicKit queue and Now Playing.
- **Important** Offer a YouTube Music link or search from the Sonexo CarPlay song list and let listeners choose a default player.
- **Important** Highlight the current lyric line and timed words during playback, with automatic scrolling and a Follow button after manual scrolling.
- **Important** Speed up startup, search and map rotation across screen sizes, and keep damaged library records from blocking the home page.
- **Important** Scale My Orbit detail with zoom and collection size, hide distant moons and group peripheral planets during gestures.
- **Important** Improve song affinity with genre aliases, independent evidence for stars, half-time and double-time pulses, recurring progressions and lyrics that resist repetition.
- **Important** Prioritize track traits in song affinity, learn descriptor associations from the bundled catalog and limit credit for broad album tags and overlapping genre families.

## 1.1.13 · 2026-12-25

- **Minor** Keep a subtle shooting star visible across all four map themes without brightening the clouds.
- **Minor** Curve the dust in My Orbit with the planetary paths and preserve the galaxy's depth when viewed edge-on.
- **Minor** Give each theme subtle color accents, let the dust drift and keep distant stars twinkling and meteors visible in Discover.
- **Minor** Fill sparse song maps with locally scored genre matches and show more recommendations on phones and at the first zoom.
- **Minor** Double the frequency of shooting stars in all four themes while preserving the speed and brightness of each pass.
- **Minor** Let fine dust drift between covers and pass in front of and behind planets and moons.
- **Minor** Slow the sky and soften the moving dust as it crosses covers, planets and moons.
- **Minor** Skip the hidden star field and mist on startup in Carina and Trifid, and draw the stars directly on canvas in Classic and Neon.
- **Minor** Reuse the galaxy geometry while tilting My Orbit in 3D.
- **Minor** Build the YouTube catalog index only on the first video lookup.

## 1.1.12 · 2026-12-24

- **Minor** Add the Carina and Trifid themes with orange and pink connections, nebula skies and matching icons.
- **Minor** Darken Carina and Trifid skies and soften the clouds during rotation and zoom.
- **Minor** Give genres distinct icons across the map, search, My Orbit, shared artwork and CarPlay.
- **Minor** Use high-resolution Webb and Hubble photographs with separate portrait framing for Carina and Trifid.
- **Minor** Dim all four map backgrounds and remove animated sky effects over the Carina and Trifid photographs.
- **Minor** Keep the song star on the highest direct affinity, refresh scores as lyrics arrive and show the next playable song separately.
- **Minor** Keep the ten most recently heard distinct main artists out of new song maps and automatic picks with Different artist enabled.
- **Minor** Add soft clouds and fine space dust in the active theme color around the map edges.
- **Minor** Preview the next eligible song before starting Affinity Loop and keep catalog substitutions from displacing the starred match.
- **Minor** Use Apple Music categories for song genres and keep related styles from placing tracks in unrelated genres on the map, in My Orbit and in CarPlay.

## 1.1.11 · 2026-12-24

- **Minor** Keep the launch halo moving smoothly while entering My Orbit or visiting a shared orbit.
- **Minor** Move the Classic and Neon theme selector from Adjust affinity to More options, just below the profile.
- **Minor** Make the active karaoke line 25% larger than the surrounding lines while keeping the reader compact.
- **Minor** Keep desktop lyrics at three rows by default, even with docked video, to leave more of the galaxy visible.
- **Minor** Soften the karaoke colors and add a gentle glow that follows the current word or line.
- **Minor** Give the sung red text a subtle glow on the current line in Classic.
- **Minor** Give Lyrics a translucent background that softly blurs the map behind the words.
- **Minor** Start loading the first chart cover or signed-in profile without a separate script download.
- **Minor** Keep mobile covers and controls clear until the map sustains 60 fps and isolate the player background from video.
- **Minor** Group Theme and Covers under More options → Customization so listeners can choose colors and cover shape independently.

## 1.1.10 · 2026-12-24

- **Minor** Keep the lyrics window still on click and restore its default position and size when it reopens.
- **Minor** Show lyrics directly below the reader heading and keep track details and playback controls in the main player.
- **Minor** Center lyrics above the entire desktop player when a video is docked.
- **Minor** Match the desktop player width and center the active lyric in a compact three- or five-line reader.
- **Minor** Restore the progressive karaoke highlight for line-timed lyrics and limit its duration during long pauses.
- **Minor** Keep the highlighted part of long verses visible in the compact lyrics reader on iPhone, iPad and the mobile web.
- **Minor** Resume lyric tracking after an interrupted seek, rotation or native sheet and pace animation updates in Low Power Mode.
- **Minor** Keep Expand and Picture in Picture reachable together on small phones and in landscape.
- **Minor** Show the Lyrics button beside Affinity Loop on mobile and keep the controls round when the queue appears.
- **Minor** Start each karaoke line in a light tint and fill it with the color of the galaxy connections as the song advances.

## 1.1.9 · 2026-12-24

- **Minor** Show the iOS map when its controls respond, reduce launch animation work and defer WebKit for native shortcuts.
- **Minor** Index the offline iPhone and iPad catalog and filter songs off the main thread.
- **Minor** Pause map drawing under the iOS catalog and public share sheet, and adapt animations to Low Power Mode.
- **Minor** Keep the Sun and orbit rotations steady across zoom, window rotation and interrupted gestures on iPad, iPhone and the web.
- **Minor** Show song sharing options above the web player’s Share button on large screens.
- **Minor** Show Play and Pause beside a moon on hover or keyboard focus in an open My Orbit planet.
- **Minor** Enlarge the current lyric line and sweep the app’s accent color across it, following word timestamps when available.
- **Minor** Center lyrics above the desktop player when no video is visible and keep the reader where the listener moves it.
- **Minor** Brighten the current lyric, soften surrounding lines and follow word timestamps or briefly highlight each new line.
- **Minor** Keep Save galaxy and Update galaxy in the bookmark menu and remove both actions from Share.

## 1.1.8 · 2026-12-21

- **Minor** Use the lockfile on Vercel, remove the unsupported npm cache option and approve the pinned esbuild installer.
- **Minor** Animate the Sun’s rays on entering My Orbit and keep them moving when playback pauses.
- **Minor** Add npm run dev:production with one-time profile name confirmation and a tab-only local library.
- **Minor** Avoid an early pause during iOS Picture-in-Picture and keep the YouTube position when switching apps.
- **Minor** Keep the visible iOS YouTube Picture-in-Picture player across queue transitions and suggest a related track for single-song autoplay.
- **Minor** Match the iPhone and iPad app icon to the larger white wave on the Sonexo Apple touch icon.
- **Minor** Use the transparent Sonexo squircle on the iPhone and iPad launch screen.
- **Minor** Animate the Sonexo squircle and musical orbits during iPhone and iPad startup with a reduced motion option.
- **Minor** Show Sonexo’s spiral galaxy only while the native iPhone and iPad app opens.
- **Minor** Route external previous and next controls to the Sonexo queue, including the iOS YouTube player.

## 1.1.7 · 2026-12-19

- **Minor** Group Like, Volume and Close on the right of the player on phones and desktops.
- **Minor** Target 60 fps across the 2D and 3D maps, My Orbit, flights, Affinity Loop and paired TV motion, including during video playback.
- **Minor** Restore solar beams in lightweight My Orbit views and clip blurred planet artwork to a circle.
- **Minor** Place Explore and Like beside Play and hide Volume and Close on the mobile player.
- **Minor** Reuse map and moon geometry, skip unchanged Affinity Loop styles and cull offscreen star trails.
- **Minor** Adapt map resolution, curve precision and orbital geometry to sustained frame rates above 50 fps in 2D, 3D and My Orbit.
- **Minor** Prioritize the main cover, simplify search thumbnails and reduce orbit detail after slow interactions to protect responsiveness.
- **Minor** Let animations follow high refresh rates above 60 fps and adapt map detail to the frame rates each device sustains.
- **Minor** Let npm run dev find a free local port when the default is busy.
- **Minor** Smooth the 3D orbit guide between covers and across its closing point at every resolution.

## 1.1.6 · 2026-12-18

- **Minor** Place Play to the left of the track and timeline and Like to the right without resizing the phone player.
- **Minor** Batch tiny Discover moons into one interactive path and simplify the sky on high-density and mobile displays.
- **Minor** Move Play to the right of the track title and match the top, left and bottom insets around the mobile YouTube tile.
- **Minor** Restore spiral clouds and stardust in Discover with a reusable texture on phones and high-density displays.
- **Minor** Reduce mobile rendering work as the first Discover branches open without changing the playback zoom curve.
- **Minor** Keep YouTube results in provider order when no preferred recording matches the requested edition.
- **Minor** Run the version command through symbolic links on macOS and other systems.
- **Minor** Add TV view for smart TVs and mirrored desktops with larger map labels, widescreen video, arrow navigation and a simplified paired display.
- **Minor** Smooth spacecraft launch by reusing the spiral disk and preparing orbit recommendations across frames.
- **Minor** Keep Share beside Save, show Up next beside active Affinity Loop and group secondary desktop controls in More.

## 1.1.5 · 2026-12-17

- **Minor** Fade the home orbit down and left before the spacecraft appears in the center.
- **Minor** Ease the exit from the black hole into the home Sun with continuous arcs of light.
- **Minor** Load flights on demand and reduce repeated work across maps, mobile displays and paired TVs.
- **Minor** Open shared links in the current Sonexo tab and reuse compatible installed app windows.
- **Minor** Move the Discover map as one layer and reuse the last projection during small pinch gestures.
- **Minor** Fly from the music map to My Orbit and return through a black hole.
- **Minor** Reduce background rendering and reuse unchanged search results and playback controls.
- **Minor** Start shared YouTube queues with the playing song and follow it with its closest connections.
- **Minor** Build temporary YouTube queues from My Orbit with up to 100 videos, ranked by plays or sampled at random for larger orbits.
- **Minor** Group secondary mobile player actions under More and keep playback controls in one row.

## 1.1.4 · 2026-12-17

- **Minor** Fly between spiral galaxies, reveal the live Sun and album covers, and return to My Orbit through a black hole.
- **Minor** Launch the original rocket from the visitor's own Sun before crossing between galaxies.
- **Minor** Show an editable public name and a snapshot of the visible planets on shared orbit cards.
- **Minor** Show up to six moons per planet in shared orbit previews without additional requests.
- **Minor** Overlap profile loading with startup, prioritize central artwork and stabilize the mobile map as the player appears.
- **Minor** Reuse fixed rocket paths during orbit flights to reduce allocations per frame.
- **Minor** Show the captured moon ellipses and available album art on shared orbit cards.
- **Minor** Bend the Sun’s light into arcs around the black hole and keep the star field continuous on the way home.
- **Minor** Follow the spacecraft from behind as its three engines fire and a wave bends starlight on the way to a friend’s Sun.
- **Minor** Light shared orbit snapshots with a starry nebula, a solar flare and illuminated cover edges.

## 1.1.3 · 2026-12-17

- **Minor** Keep sparse song maps expanding and wait for in-flight catalog searches.
- **Minor** Mix saved songs with unsaved affinity picks across personalized home refreshes.
- **Minor** Prepare the next YouTube video for albums and playlists, recover missed end events and hand off to YouTube Music.
- **Minor** Reduce search and playlist allocations, share portrait observers and skip redundant media resets during streaming.
- **Minor** Pan the map and My Orbit with Ctrl-drag or Command-drag while keeping rotation enabled.
- **Minor** Fall back to recent album covers when artist portraits are missing or fail to load.
- **Minor** Move Adjust affinity above Saved in Your music and remove zoom buttons from More options.
- **Minor** Include liked songs in Saved and My library without duplicating bookmarks.
- **Minor** Keep the mobile player height stable when YouTube loads and show the artist first.
- **Minor** Notify open tabs when a new build is available and let listeners postpone reloading.

## 1.1.2 · 2026-12-16

- **Minor** Keep YouTube Picture-in-Picture open when autoplay is blocked and let the listener press Play inside the video.
- **Minor** Show account linking status and separate Spotify sign-in when linking is unavailable.
- **Minor** Keep one set of artwork and playback controls for embedded Spotify tracks.
- **Minor** Advance Affinity Loop after a Spotify end reset and skip unresolved tracks on Spotify.
- **Minor** Resolve more Spotify tracks from public chart links, including Free Smoke and Is It Really You?
- **Minor** Expand the global home rotation and search chart to 50 songs.
- **Minor** Start signed-in listeners on a saved My Orbit song or a related discovery.
- **Minor** Add a Back arrow to submenus and restore the previous panel’s scroll position and focus.
- **Minor** Keep Cast screen in More options alongside the player shortcut.
- **Minor** Show the desktop layout prompt and switch in Cast screen only on phones and tablets.

## 1.1.1 · 2026-12-16

- **Minor** Keep playback running during Picture-in-Picture handoff in Chrome and Edge and offer an optional automatic mini-window if the browser rejects PiP.
- **Minor** Add continuous playback in Chrome and Edge to keep one YouTube window across tab changes and avoid jumps on return.
- **Minor** Add an optional Different artist filter to automatic Affinity Loop recommendations.
- **Minor** Allow affinity adjustments in My Orbit and update the next track without restarting playback.
- **Minor** Expand Apple Music, Spotify and SoundCloud artwork to the height of the controls and keep the title readable on phones.
- **Minor** Separate Saved from Playback and group music services, preferences and external links.
- **Minor** Start YouTube inline and use only PiP on tab exit or by request. Enable autoplay and continuous playback by default and restore the embedded player on return. This supersedes the earlier pop-up fallback.
- **Minor** Use Sonexo’s Spotify sign-in for playback and keep the embedded player available when account access is unavailable.
- **Minor** Show the song’s Galaxy title and a snapshot of its first orbit in shared link previews.
- **Minor** Resume the embedded Spotify track at the paused position from the Sonexo player.

## 1.1.0 · 2026-12-16

### Performance

- **Startup.** Production builds minify JavaScript and CSS. Map branches load smaller covers. My Orbit prepares Sun textures in a worker when supported. [Loading and rendering changes](https://github.com/sr3m/sonexo/commit/ed343922f6269214938ae564a0ae145ab7e82717).
- **Search and affinity.** The local catalog indexes albums by artist and title. Search skips card creation for discarded tracks. The engine reuses profiles during each calculation and explains only the selected results.
- **Galaxy and My Orbit.** The renderer can reuse the sky across frames. Moons share controls and create labels as needed. Closing the view releases references to the previous scene. [Engine changes](https://github.com/sr3m/sonexo/commit/f19cef6bfae5fdb5062761c5c927e2ca8b35331a) · [Measurements and limits](docs/README.md#performance-measurements).
- **Audio and TV.** Pausing Spotify stops the progress timer. The camera stops sending separate updates while the tab is mirrored or the page is hidden.

### Playback and navigation

- [Spotify](https://github.com/sr3m/sonexo/commit/9c2d868df1ca43be700e64600ec4fbf0b1baab17) tracks can open from a URL or URI. Full playback depends on authorization, account and device. The official embed has its own playback conditions.
- [Firefox and YouTube](https://github.com/sr3m/sonexo/commit/4f9bdf502148eb14742b57b72d9763f418fb5db1) handle tab changes and animation recovery more reliably. Floating video depends on browser permissions.
- Sonexo recognizes YouTube Mix links with a seed track and offers public radio when the personalized queue is unavailable. [Import](https://github.com/sr3m/sonexo/commit/1a8186b2c1e6433a9c9ad0433fb3a548644e339a) · [Fallback](https://github.com/sr3m/sonexo/commit/3613dcb8a87dafb2b61667ecfbbe56e56e9c2ab1).
- In [My Orbit](https://github.com/sr3m/sonexo/commit/5e41b6615e805198e26e7b88587008a87e643e1d), planets keep rotating when you open or close the **Next** card.
- The browser tab displays SONEXO. My Orbit, 3D and More now have equally sized header buttons.

### Build tracking

- The main page and TV view expose their version in HTML. Each build generates a static file with the version, Git revision when available, and JavaScript and CSS fingerprints.
- The release checks verify that npm, the lockfile and this changelog agree on the current version.

## Earlier history

The npm package already declared `1.0.0` before this log began. That version had no public tag. See the [Git history](https://github.com/sr3m/sonexo/commits/main/) for earlier changes.
