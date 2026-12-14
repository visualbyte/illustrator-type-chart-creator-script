/*
 * Font Size Chart for Adobe Illustrator
 * -------------------------------------
 * Builds an A4 print sheet showing one font at a ladder of sizes, so you can
 * judge real printed size instead of guessing on screen.
 *
 * Each row: size label (pt and mm), a baseline hairline, and the sample text
 * set live in the chosen font at exactly that size. Rows that would not fit in
 * the width are shortened (never scaled), so every sample is true size.
 * A scale check (100 mm bar + 10 mm square) lets you confirm the printer did
 * not shrink the page ("Actual size / 100%", not "Fit to page").
 *
 * Use:  File > Scripts > Other Script...  and pick this file.
 *       Select a text object first to pre-fill its font, or type a font name.
 *
 * Optional automation (skips the dialog):
 *   $.global.FSC_CONFIG = { font: "Helvetica-Bold", sizes: "6,8,10", text: "Hamburgefonstiv" };
 *   $.evalFile(File("/path/font-size-chart.jsx"));
 */
(function () {
    var MM = 72 / 25.4;                 // points per millimetre
    var PAGE_W = 210 * MM, PAGE_H = 297 * MM;
    var MARGIN = 15 * MM;
    var LABEL_W = 24 * MM;              // left label column
    var GAP = 4 * MM;
    var DEFAULT_SIZES = "4,5,6,7,8,9,10,11,12,14,16,18,20,24,28,32,36,48,60,72";
    var DEFAULT_TEXT = "Hamburgefonstiv 0123456789";
    var LEADING = 1.25;                 // row height = size * LEADING (min MIN_ROW)
    var MIN_ROW = 12;                   // pt, keeps tiny rows legible as labels

    function cmyk(c, m, y, k) {
        var col = new CMYKColor();
        col.cyan = c; col.magenta = m; col.yellow = y; col.black = k;
        return col;
    }
    var BLACK = cmyk(0, 0, 0, 100), GREY = cmyk(0, 0, 0, 40), LIGHT = cmyk(0, 0, 0, 20);

    // ---------- font lookup ----------
    function findFont(query) {
        if (!query) return null;
        try { return app.textFonts.getByName(query); } catch (e) {}
        var q = String(query).toLowerCase().replace(/\s+/g, ""), fonts = app.textFonts, i, best = null;
        for (i = 0; i < fonts.length; i++) {
            var f = fonts[i];
            if (f.name.toLowerCase() === q) return f;
            var full = (f.family + f.style).toLowerCase().replace(/\s+/g, "");
            if (full === q) return f;
            if (!best && (full.indexOf(q) >= 0 || f.name.toLowerCase().indexOf(q) >= 0)) best = f;
        }
        return best;
    }

    function fontFromSelection() {
        try {
            if (app.documents.length && app.selection && app.selection.length) {
                var s = app.selection[0];
                if (s.typename === "TextFrame") return s.textRange.characterAttributes.textFont;
                if (s.typename && s.textRange) return s.textRange.characterAttributes.textFont;
            }
        } catch (e) {}
        return null;
    }

    function parseSizes(str) {
        var out = [], parts = String(str).split(/[\s,;]+/), i;
        for (i = 0; i < parts.length; i++) {
            var n = parseFloat(parts[i]);
            if (n > 0 && n < 1000) out.push(n);
        }
        out.sort(function (a, b) { return a - b; });
        return out;
    }

    // ---------- dialog ----------
    function askConfig() {
        var sel = fontFromSelection();
        var w = new Window("dialog", "Font Size Chart (A4)");
        w.orientation = "column"; w.alignChildren = "fill";
        w.add("statictext", undefined, "Font (PostScript name or \"Family Style\"):");
        var fontIn = w.add("edittext", undefined, sel ? sel.name : "");
        fontIn.characters = 38;
        w.add("statictext", undefined, "Sizes in pt (comma separated):");
        var sizesIn = w.add("edittext", undefined, DEFAULT_SIZES); sizesIn.characters = 38;
        w.add("statictext", undefined, "Sample text:");
        var textIn = w.add("edittext", undefined, DEFAULT_TEXT); textIn.characters = 38;
        var g = w.add("group"); g.alignment = "right";
        g.add("button", undefined, "Cancel", { name: "cancel" });
        g.add("button", undefined, "Create", { name: "ok" });
        fontIn.active = true;
        if (w.show() !== 1) return null;
        return { font: fontIn.text, sizes: sizesIn.text, text: textIn.text };
    }

    // ---------- drawing helpers ----------
    function addText(layer, str, x, baseY, font, size, color) {
        var t = layer.textFrames.pointText([x, baseY]);   // anchor = baseline-left
        t.contents = str;
        var a = t.textRange.characterAttributes;
        a.textFont = font; a.size = size; a.fillColor = color;
        t.textRange.paragraphAttributes.justification = Justification.LEFT;
            return t;
    }

    function addLine(layer, x1, y1, x2, y2, color, width) {
        var p = layer.pathItems.add();
        p.setEntirePath([[x1, y1], [x2, y2]]);
        p.stroked = true; p.filled = false;
        p.strokeColor = color; p.strokeWidth = width;
        return p;
    }

    function fmt(n) { return (Math.round(n * 100) / 100).toString(); }

    // ---------- main ----------
    var cfg = $.global.FSC_CONFIG || askConfig();
    if (!cfg) return;

    var font = findFont(cfg.font);
    if (!font) { alert("Font not found: \"" + cfg.font + "\"\nUse the PostScript name (e.g. Helvetica-Bold) or select text set in the font first."); return; }
    var sizes = parseSizes(cfg.sizes || DEFAULT_SIZES);
    if (!sizes.length) { alert("No valid sizes."); return; }
    var sample = cfg.text || DEFAULT_TEXT;

    var labelFont;
    try { labelFont = app.textFonts.getByName("ArialMT"); } catch (e) { labelFont = font; }

    var doc = app.documents.add(DocumentColorSpace.CMYK, PAGE_W, PAGE_H);
    var layer = doc.layers[0];
    layer.name = "Font size chart";

    var maxSampleW = PAGE_W - 2 * MARGIN - LABEL_W - GAP;

    // Artboard rect coordinates: [left, top, right, bottom], y up.
    var ab = doc.artboards[0];
    var abRect = ab.artboardRect;      // [l, t, r, b]
    var left = abRect[0], top = abRect[1], curLeft = left;

    function drawHeader(page, l, t) {
        var y = t - MARGIN - 11;
        addText(layer, "FONT SIZE CHART - " + font.family + " " + font.style, l + MARGIN, y, labelFont, 11, BLACK);
        y -= 12;
        addText(layer, "PostScript: " + font.name + "   Page " + page, l + MARGIN, y, labelFont, 6.5, GREY);
        // scale check, right-aligned block
        var sx = l + PAGE_W - MARGIN - 100 * MM, sy = t - MARGIN - 4;
        addLine(layer, sx, sy, sx + 100 * MM, sy, BLACK, 0.5);
        for (var i = 0; i <= 10; i++) {
            var tx = sx + i * 10 * MM;
            addLine(layer, tx, sy, tx, sy - (i % 5 === 0 ? 3 : 2) * MM, BLACK, 0.5);
        }
        addText(layer, "100 mm", sx, sy + 3, labelFont, 6, GREY);
        addText(layer, "Print at 100% / Actual size, not Fit to page. Bar must measure 100 mm.", l + MARGIN, y - 9, labelFont, 6, GREY);
        var sq = layer.pathItems.rectangle(sy - 4 * MM, sx + 70 * MM, 10 * MM, 10 * MM); // top,left,w,h
        sq.stroked = true; sq.filled = false; sq.strokeColor = BLACK; sq.strokeWidth = 0.5;
        addText(layer, "10 mm", sx + 70 * MM + 11 * MM, sy - 4 * MM - 10 * MM + 2, labelFont, 6, GREY);
        return t - MARGIN - 30 * MM;   // first row top
    }

    var page = 1;
    var rowTop = drawHeader(page, left, top);
    var bottomLimit = top - PAGE_H + MARGIN;

    for (var i = 0; i < sizes.length; i++) {
        var size = sizes[i];
        var rowH = Math.max(size * LEADING, MIN_ROW);

        if (rowTop - rowH < bottomLimit) {
            // new A4 artboard to the right
            page++;
            var nl = left + (page - 1) * (PAGE_W + 20 * MM);
            doc.artboards.add([nl, top, nl + PAGE_W, top - PAGE_H]);
            rowTop = drawHeader(page, nl, top);
            // shift working left edge for this page
            curLeft = nl;
        }
        var l = curLeft;

        var base = rowTop - size;      // baseline: ascent ~ 1 em below row top
        if (rowH - size < 0) base = rowTop - rowH;

        addText(layer, fmt(size) + " pt", l + MARGIN, base, labelFont, 6.5, BLACK);
        addText(layer, fmt(size / MM) + " mm", l + MARGIN, base - 8, labelFont, 5.5, GREY);

        var sx0 = l + MARGIN + LABEL_W + GAP;
        addLine(layer, sx0, base, l + PAGE_W - MARGIN, base, LIGHT, 0.25);

        // sample, shortened (never scaled) until it fits the available width
        var str = sample;
        var t = addText(layer, str, sx0, base, font, size, BLACK);
        while (str.length > 1 && (t.geometricBounds[2] - t.geometricBounds[0]) > maxSampleW) {
            str = str.substring(0, str.length - 1);
            t.contents = str;
        }
        rowTop -= rowH + 3;
    }
    app.redraw();
})();
