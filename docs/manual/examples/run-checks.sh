#!/bin/sh
set -eu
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
