#!/bin/sh
# Records every line Peekaboo Pairs says with a natural-sounding Mac voice, as small .m4a clips.
# The game plays these clips when they are here, and falls back to the device's speech voice when they are not.
# (Safari on iPhone and iPad only lets web pages use its basic built-in voices, so clips are the way to a
# natural voice there.)
#
# 1. On a Mac, download a high-quality voice: System Settings > Accessibility > Spoken Content >
#    System voice > Manage Voices, then under English pick one marked Premium or Enhanced
#    (for example Ava, Zoe or Evan).
# 2. Run:   sh peekaboo-pairs/voice/make-voice.sh "Zoe (Premium)" 165
#    The first argument is the voice's name exactly as macOS shows it (list them with: say -v '?').
#    The second is the speaking rate in words per minute; lower is slower. 160-175 suits little ones.
# 3. Bump the version in peekaboo-pairs/sw.js so installed copies pick up the clips, then commit.
#
# phrases.txt holds one line per clip: <clip id>|<text>. If the game's lines change, regenerate it
# from the game (PP.phrases() in the browser console lists them) and run this script again.
set -e
VOICE="${1:-Ava (Premium)}"
RATE="${2:-165}"
DIR="$(cd "$(dirname "$0")" && pwd)"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

if ! say -v "$VOICE" -o "$TMP/test.aiff" "test" 2>/dev/null; then
  echo "The voice \"$VOICE\" isn't installed on this Mac. Installed English voices:"
  say -v '?' | grep -E 'en_(US|GB|AU|IE)' || true
  exit 1
fi

rm -f "$DIR"/*.m4a
ids=""
n=0
while IFS='|' read -r id text; do
  [ -z "$id" ] && continue
  say -v "$VOICE" -r "$RATE" -o "$TMP/$id.aiff" "$text"
  afconvert -f m4af -d aac "$TMP/$id.aiff" "$DIR/$id.m4a"
  ids="$ids\"$id\","
  n=$((n + 1))
  printf '.'
done < "$DIR/phrases.txt"
printf '{"voice":"%s","ext":"m4a","clips":[%s]}\n' "$VOICE" "${ids%,}" > "$DIR/manifest.json"
echo
echo "Recorded $n clips with $VOICE. Now bump the version in peekaboo-pairs/sw.js."
