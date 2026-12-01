#!/bin/sh
# Markdown report -> PDF, with pandoc and headless Chrome.
#   sh docs/make_pdf.sh final_report_short      (name without .md)
set -e
cd "$(dirname "$0")"
name="${1:-final_report_short}"
chrome="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
pandoc "$name.md" -f gfm+implicit_figures -s --css report.css --metadata pagetitle="$name" -o "$name.print.html"
"$chrome" --headless --disable-gpu --no-pdf-header-footer --print-to-pdf="$name.pdf" "file://$PWD/$name.print.html" 2>/dev/null
rm "$name.print.html"
