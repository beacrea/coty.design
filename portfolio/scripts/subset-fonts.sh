#!/usr/bin/env bash
# Rebuilds public/fonts/*.woff2 from Adobe's official Source Sans 3 release.
#
# Why not Google Fonts' subsets: they omit glyphs this site uses in every
# locale (U+2011 non-breaking hyphen, U+202F narrow no-break space for French,
# ← → arrows), which then render in a fallback system font.
#
# License: SIL OFL 1.1 with Reserved Font Name "Source". A subset is a modified
# version, so the internal family names are changed to "Coty Text" (Adobe's
# copyright and license strings are kept, as the OFL requires). The CSS
# @font-face family label is unaffected.
#
# Requires: npm, python3 with fonttools + brotli (pip install fonttools brotli).
# Usage: scripts/subset-fonts.sh   (run from portfolio/)
set -euo pipefail

VERSION=3.52.0
WORK=$(mktemp -d)
trap 'rm -rf "$WORK"' EXIT
(cd "$WORK" && npm pack "source-sans@$VERSION" --silent >/dev/null && tar xzf "source-sans-$VERSION.tgz")
SRC="$WORK/package/VF/SourceSans3VF-Upright.ttf"

# Same ranges as the @font-face unicode-range in src/app.css (keep in sync).
LATIN="U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2190-2193,U+2212,U+2215,U+FEFF,U+FFFD"
LATIN_EXT="U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF"
FEATURES="ccmp,kern,liga,locl,mark,mkmk,frac,dnom,numr,pnum"

subset() {
  pyftsubset "$SRC" --output-file="$1" --flavor=woff2 --no-hinting \
    --layout-features="$FEATURES" --unicodes="$2"
  python3 -I - "$1" <<'PY'
import sys
from fontTools.ttLib import TTFont
path = sys.argv[1]
font = TTFont(path)
for rec in font['name'].names:
    if rec.nameID in (1, 3, 4, 6, 16, 17, 21, 22, 25):
        rec.string = rec.toUnicode().replace('Source Sans 3', 'Coty Text').replace('SourceSans3', 'CotyText')
font.save(path)
PY
}

subset public/fonts/source-sans-3-latin.woff2 "$LATIN"
subset public/fonts/source-sans-3-latin-ext.woff2 "$LATIN_EXT"
cp "$WORK/package/LICENSE.md" public/fonts/OFL.md
echo "Fonts rebuilt from source-sans@$VERSION:"
ls -l public/fonts/*.woff2
