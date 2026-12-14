# Illustrator Type Chart Creator Script

An Adobe Illustrator script that builds an A4 sheet showing one font at a ladder of sizes (default 4-72 pt), so you can judge real printed size instead of guessing on screen.

- Live text in the chosen font, each row labelled in pt and mm
- Long samples are shortened, never scaled, so every row is true size
- Extra A4 artboards are added automatically if the sizes don't fit one page
- 100 mm ruler and 10 mm square in the header to verify the print scale

Tested with Illustrator 2027 on macOS.

## Run the script

1. In Illustrator choose **File > Scripts > Other Script...**
2. Pick `font-size-chart.jsx`.
3. Fill in the dialog and click **Create**.

A new CMYK A4 document opens with the chart. Each run makes one chart, so run it again for each font or weight.

> Illustrator doesn't reload a script it already ran. Choose the file again via Other Script each time, especially after editing it.

## The dialog

| Field | What to enter |
|---|---|
| **Font** | The font's PostScript name (recommended), or `Family Style`. See below. |
| **Sizes in pt** | Comma-separated, e.g. `6,8,10,12,18,24,36`. Default is 4 to 72 pt. |
| **Sample text** | Any text. Default is `Hamburgefonstiv 0123456789`. A line too wide for the page is shortened, never scaled. |

## Entering the font name

Fonts with several weights or styles each have their own name. If you type only the family (e.g. `Gazpacho`), the script uses **the first font it finds containing that word**, which may not be the weight you want. Always type the full name.

**Option A: PostScript name (exact, recommended).** Format is `Family-Style`, no spaces.

| You want | Type |
|---|---|
| Gazpacho Bold | `Gazpacho-Bold` |
| Gazpacho Italic Light | `Gazpacho-ItalicLight` |
| Helvetica Neue LT Pro 57 Condensed | `HelveticaNeueLTPro-Cn` |
| Helvetica Neue LT Pro 67 Medium Condensed | `HelveticaNeueLTPro-MdCn` |

**Option B: Family and style.** Type the family, a space, then the style, e.g. `Gazpacho Bold`. Case and spaces don't matter. Less exact when styles share words (e.g. Italic variants); use Option A if you get the wrong one.

**Option C: let Illustrator fill it in.**
1. Make a text object and set it in the exact font and weight you want.
2. Leave it selected and run the script.
3. The Font box is pre-filled with the exact PostScript name.

Use this whenever you're unsure of a name.

If you see *"Font not found"*, the name didn't match an installed font. Use Option C, or check the spelling and that the font is installed and active.

## Reading the chart

- **Left column:** size in pt, with the same size in mm below.
- **Sample:** live text in the chosen font at that exact size, on a faint baseline.
- **Header:** font name, PostScript name, page number, and the scale check.
- **Extra pages:** more A4 artboards are added to the right if the sizes don't fit one page.

## Print at true size

Print at **100% / Actual size**. Do not choose "Fit to page" or "Scale to fit". Measure the 100 mm ruler (and the 10 mm square) in the header with a real ruler. If it isn't 100 mm, the printer scaled the page and the sizes can't be trusted.

## Skip the dialog

Set a config before running the script, e.g. from another script:

```js
$.global.FSC_CONFIG = {
  font:  "Gazpacho-Bold",
  sizes: "6,8,10,12,18,24",
  text:  "Hamburgefonstiv 0123456789"
};
$.evalFile(File("/path/to/font-size-chart.jsx"));
```

## License

MIT
