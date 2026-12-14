# Illustrator Font Size Chart

An Adobe Illustrator script that builds an A4 sheet showing one font at a ladder of sizes (default 4-72 pt), so you can judge real printed size instead of guessing on screen.

- Live text in the chosen font, each row labelled in pt and mm
- Long samples are shortened, never scaled, so every row is true size
- Extra A4 artboards are added automatically if the sizes don't fit one page
- 100 mm ruler and 10 mm square in the header to verify the print scale

## Use

1. In Illustrator: **File > Scripts > Other Script...** and pick `font-size-chart.jsx`.
2. Enter the font's PostScript name (e.g. `Gazpacho-Bold`), the sizes, and the sample text. Or select a text object first and the font fills in.
3. Print at **100% / Actual size**, then check that the ruler measures 100 mm.

See [`font-size-chart-how-to-use.html`](font-size-chart-how-to-use.html) for full instructions on entering font names.

Tested with Illustrator 2027 on macOS.

## License

MIT
