(function (global) {
  'use strict';

  function getCvData() {
    if (!global.FAIZ_CV_DATA) {
      throw new Error('FAIZ_CV_DATA is not loaded.');
    }
    return global.FAIZ_CV_DATA;
  }

  function triggerBlobDownload(bytes, mimeType, filename) {
    var blob = new Blob([bytes], { type: mimeType });
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    setTimeout(function () {
      if (link.parentNode) {
        link.parentNode.removeChild(link);
      }
      URL.revokeObjectURL(url);
    }, 5000);
  }

  function sanitizeAscii(str) {
    return String(str || '')
      .replace(/[\u2013\u2014]/g, '-')
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/[^\x20-\x7E\u2022]/g, '-');
  }

  function escapeXml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  // =========================================================================
  // GENUINE PDF 1.4 GENERATOR (A4, Selectable Text, Clickable URI Links)
  // =========================================================================
  function buildPdfBytes(data) {
    var pageWidth = 595.28;
    var pageHeight = 841.89;
    var marginX = 44;
    var maxWidth = pageWidth - marginX * 2;
    var topY = 800;
    var bottomY = 44;

    var pages = [];
    var currentOps = [];
    var currentAnnots = [];
    var cursorY = topY;

    function startNewPage() {
      if (currentOps.length > 0) {
        pages.push({
          ops: currentOps.join('\n'),
          annots: currentAnnots
        });
      }
      currentOps = [];
      currentAnnots = [];
      cursorY = topY;
    }

    function ensureSpace(heightNeeded) {
      if (cursorY - heightNeeded < bottomY) {
        startNewPage();
      }
    }

    function escapePdfLiteral(str) {
      return sanitizeAscii(str)
        .replace(/\\/g, '\\\\')
        .replace(/\(/g, '\\(')
        .replace(/\)/g, '\\)')
        .replace(/\u2022/g, '\\225');
    }

    function charWidthFactor(ch, isBold) {
      if (ch === ' ') return 0.28;
      if (ch === '\u2022') return 0.36;
      if ('iIljtfr.,;:\'|!()[]'.indexOf(ch) !== -1) return isBold ? 0.30 : 0.28;
      if ('mwMWOQGD@#%&'.indexOf(ch) !== -1) return isBold ? 0.80 : 0.74;
      if (ch >= 'A' && ch <= 'Z') return isBold ? 0.67 : 0.63;
      if (ch >= '0' && ch <= '9') return isBold ? 0.56 : 0.55;
      return isBold ? 0.56 : 0.52;
    }

    function measureText(str, fontSize, isBold) {
      var s = sanitizeAscii(str);
      var sum = 0;
      for (var i = 0; i < s.length; i++) {
        sum += fontSize * charWidthFactor(s[i], isBold);
      }
      return sum;
    }

    function wrapText(text, fontSize, isBold, widthLimit) {
      var words = sanitizeAscii(text).trim().split(/\s+/);
      var lines = [];
      var line = '';
      for (var i = 0; i < words.length; i++) {
        var word = words[i];
        var candidate = line ? line + ' ' + word : word;
        if (measureText(candidate, fontSize, isBold) <= widthLimit || !line) {
          line = candidate;
        } else {
          lines.push(line);
          line = word;
        }
      }
      if (line) lines.push(line);
      return lines;
    }

    function addTextCmd(text, fontKey, fontSize, x, y, rgb) {
      var colorOp = rgb ? rgb + ' rg ' : '0.09 0.12 0.18 rg ';
      currentOps.push(
        colorOp +
          'BT /' +
          fontKey +
          ' ' +
          fontSize +
          ' Tf ' +
          x.toFixed(2) +
          ' ' +
          y.toFixed(2) +
          ' Td (' +
          escapePdfLiteral(text) +
          ') Tj ET'
      );
    }

    function addLinkAnnotation(x1, yBase, width, fontSize, uri) {
      currentAnnots.push({
        rect: [
          Number(x1.toFixed(2)),
          Number((yBase - 2).toFixed(2)),
          Number((x1 + width).toFixed(2)),
          Number((yBase + fontSize).toFixed(2))
        ],
        uri: uri
      });
    }

    function drawRichInlineSegments(segments, fontSize, xOffset, leading) {
      // Segments: [{ text, bold, rgb, uri, bullet }]
      ensureSpace(leading);
      var x = marginX + (xOffset || 0);
      var y = cursorY;
      for (var i = 0; i < segments.length; i++) {
        var seg = segments[i];
        if (seg.bullet) {
          currentOps.push(
            '0.15 0.18 0.24 rg BT /F1 ' +
              fontSize +
              ' Tf ' +
              x.toFixed(2) +
              ' ' +
              y.toFixed(2) +
              ' Td (\\225 ) Tj ET'
          );
          x += measureText('* ', fontSize, false);
        }
        var txt = sanitizeAscii(seg.text);
        if (!txt) continue;
        var fontKey = seg.bold ? 'F2' : 'F1';
        var w = measureText(txt, fontSize, !!seg.bold);
        addTextCmd(txt, fontKey, fontSize, x, y, seg.rgb || (seg.uri ? '0.05 0.34 0.62' : '0.12 0.15 0.21'));
        if (seg.uri) {
          addLinkAnnotation(x, y, w, fontSize, seg.uri);
        }
        x += w;
      }
      cursorY -= leading;
    }

    function drawParagraph(text, fontKey, fontSize, xOffset, leading, rgb) {
      var isBold = fontKey === 'F2';
      var limit = maxWidth - (xOffset || 0);
      var lines = wrapText(text, fontSize, isBold, limit);
      for (var i = 0; i < lines.length; i++) {
        ensureSpace(leading);
        addTextCmd(lines[i], fontKey, fontSize, marginX + (xOffset || 0), cursorY, rgb);
        cursorY -= leading;
      }
    }

    function drawLabelValueParagraph(label, value, fontSize, leading) {
      var fullText = label + ': ' + value;
      var lines = wrapText(fullText, fontSize, false, maxWidth);
      var labelPrefix = sanitizeAscii(label + ':');
      for (var i = 0; i < lines.length; i++) {
        ensureSpace(leading);
        var line = lines[i];
        if (i === 0 && line.indexOf(labelPrefix) === 0) {
          var rest = line.slice(labelPrefix.length);
          var lw = measureText(labelPrefix, fontSize, true);
          addTextCmd(labelPrefix, 'F2', fontSize, marginX, cursorY, '0.08 0.11 0.16');
          addTextCmd(rest, 'F1', fontSize, marginX + lw, cursorY, '0.15 0.18 0.24');
        } else {
          addTextCmd(line, 'F1', fontSize, marginX, cursorY, '0.15 0.18 0.24');
        }
        cursorY -= leading;
      }
    }

    function drawBullet(text, fontSize, leading) {
      var indent = 11;
      var lines = wrapText(text, fontSize, false, maxWidth - indent);
      for (var i = 0; i < lines.length; i++) {
        ensureSpace(leading);
        if (i === 0) {
          currentOps.push(
            '0.15 0.18 0.24 rg BT /F1 ' +
              fontSize +
              ' Tf ' +
              marginX.toFixed(2) +
              ' ' +
              cursorY.toFixed(2) +
              ' Td (\\225) Tj ET'
          );
        }
        addTextCmd(lines[i], 'F1', fontSize, marginX + indent, cursorY, '0.15 0.18 0.24');
        cursorY -= leading;
      }
    }

    function drawSectionHeading(title) {
      cursorY -= 5;
      ensureSpace(54);
      addTextCmd(title.toUpperCase(), 'F2', 9.8, marginX, cursorY, '0.06 0.09 0.16');
      cursorY -= 4;
      currentOps.push(
        '0.65 w 0.20 0.25 0.34 RG ' +
          marginX.toFixed(2) +
          ' ' +
          cursorY.toFixed(2) +
          ' m ' +
          (pageWidth - marginX).toFixed(2) +
          ' ' +
          cursorY.toFixed(2) +
          ' l S'
      );
      cursorY -= 11;
    }

    // --- A. Header ---
    ensureSpace(64);
    addTextCmd(data.header.name, 'F2', 16, marginX, cursorY, '0.05 0.08 0.15');
    cursorY -= 15;
    drawParagraph(data.header.headline, 'F2', 9.2, 0, 12.5, '0.04 0.36 0.60');
    cursorY -= 1;

    drawRichInlineSegments(
      [
        { text: 'Location: ' + data.header.location + '  |  Email: ', bold: false },
        { text: data.header.email, bold: false, uri: 'mailto:' + data.header.email },
        { text: '  |  Phone: ' + data.header.phone, bold: false }
      ],
      8.4,
      0,
      11
    );

    drawRichInlineSegments(
      [
        { text: 'Portfolio: ', bold: false },
        { text: data.header.portfolio, bold: false, uri: data.header.portfolio },
        { text: '  |  LinkedIn: ', bold: false },
        { text: data.header.linkedin, bold: false, uri: data.header.linkedin }
      ],
      8.4,
      0,
      11
    );

    drawRichInlineSegments(
      [
        { text: 'GitHub: ', bold: false },
        { text: data.header.github, bold: false, uri: data.header.github }
      ],
      8.4,
      0,
      12
    );

    // --- B. Professional Summary ---
    drawSectionHeading('Professional Summary');
    for (var sIdx = 0; sIdx < data.summary.length; sIdx++) {
      drawParagraph(data.summary[sIdx], 'F1', 8.7, 0, 11.2, '0.15 0.18 0.24');
      if (sIdx < data.summary.length - 1) cursorY -= 2.5;
    }

    // --- C. Technical Skills ---
    drawSectionHeading('Technical Skills');
    for (var kIdx = 0; kIdx < data.skills.length; kIdx++) {
      drawLabelValueParagraph(data.skills[kIdx].category, data.skills[kIdx].items, 8.6, 11);
      cursorY -= 1.5;
    }

    // --- D. Professional Experience ---
    drawSectionHeading('Professional Experience');
    for (var eIdx = 0; eIdx < data.experience.length; eIdx++) {
      var exp = data.experience[eIdx];
      ensureSpace(exp.note ? 48 : 34);
      var roleTitle = exp.role + ' - ' + exp.company + (exp.badge ? ' (' + exp.badge + ')' : '');
      var roleMeta = '(' + exp.meta + ')';
      if (exp.badge) {
        drawParagraph(roleTitle, 'F2', 9.0, 0, 11.2, '0.06 0.09 0.16');
        drawParagraph(exp.meta, 'F1', 8.4, 0, 10.8, '0.32 0.37 0.45');
      } else {
        var combinedWidth = measureText(roleTitle + '   ', 9.0, true) + measureText(roleMeta, 9.0, false);
        if (combinedWidth <= maxWidth) {
          drawRichInlineSegments(
            [
              { text: roleTitle + '   ', bold: true, rgb: '0.06 0.09 0.16' },
              { text: roleMeta, bold: false, rgb: '0.32 0.37 0.45' }
            ],
            9.0,
            0,
            11.5
          );
        } else {
          drawParagraph(roleTitle, 'F2', 9.0, 0, 11.2, '0.06 0.09 0.16');
          drawParagraph(exp.meta, 'F1', 8.4, 0, 10.8, '0.32 0.37 0.45');
        }
      }
      if (exp.note) {
        drawParagraph(exp.note, 'F1', 8.2, 0, 10.4, '0.32 0.37 0.45');
        cursorY -= 1.2;
      }
      for (var bIdx = 0; bIdx < exp.bullets.length; bIdx++) {
        drawBullet(exp.bullets[bIdx], 8.6, 10.9);
      }
      cursorY -= 3.5;
    }

    // --- E. Portfolio Websites ---
    drawSectionHeading('Portfolio Websites');
    for (var pIdx = 0; pIdx < data.portfolioWebsites.length; pIdx++) {
      var site = data.portfolioWebsites[pIdx];
      ensureSpace(36);
      drawRichInlineSegments(
        [
          { text: site.name + ' - ', bold: true, rgb: '0.06 0.09 0.16', bullet: true },
          { text: site.url, bold: false, uri: site.url }
        ],
        8.6,
        0,
        10.8
      );
      drawParagraph(site.description + ' (Tech: ' + site.tech + ')', 'F1', 8.4, 10, 10.6, '0.20 0.24 0.31');
      cursorY -= 1.5;
    }

    // --- F. Projects ---
    drawSectionHeading('Projects');
    for (var prIdx = 0; prIdx < data.projects.length; prIdx++) {
      var proj = data.projects[prIdx];
      ensureSpace(24);
      drawParagraph(proj.title, 'F2', 8.8, 0, 11, '0.06 0.09 0.16');
      drawParagraph(proj.description, 'F1', 8.5, 0, 10.8, '0.15 0.18 0.24');
      cursorY -= 2.5;
    }

    // --- G. Education ---
    drawSectionHeading('Education');
    for (var edIdx = 0; edIdx < data.education.length; edIdx++) {
      var edu = data.education[edIdx];
      ensureSpace(22);
      drawParagraph(edu.degree, 'F2', 8.7, 0, 10.8, '0.06 0.09 0.16');
      drawParagraph(edu.institution, 'F1', 8.4, 0, 10.6, '0.25 0.30 0.38');
      cursorY -= 2;
    }

    // --- H. Certifications ---
    drawSectionHeading('Certifications');
    for (var cIdx = 0; cIdx < data.certifications.length; cIdx++) {
      drawBullet(data.certifications[cIdx], 8.5, 10.8);
    }

    // --- I. Languages ---
    drawSectionHeading('Languages');
    drawParagraph(data.languages, 'F1', 8.6, 0, 11, '0.15 0.18 0.24');

    if (currentOps.length > 0) {
      pages.push({
        ops: currentOps.join('\n'),
        annots: currentAnnots
      });
    }

    // Assemble PDF objects with exact UTF-8 byte offsets
    var encoder = new TextEncoder();
    var chunks = ['%PDF-1.4\n'];
    var offsets = [0];
    var currentOffset = encoder.encode(chunks[0]).length;

    function addObj(objNum, body) {
      offsets[objNum] = currentOffset;
      var str = objNum + ' 0 obj\n' + body + '\nendobj\n';
      chunks.push(str);
      currentOffset += encoder.encode(str).length;
    }

    var nextObjId = 5;
    var pageRecords = [];

    for (var pg = 0; pg < pages.length; pg++) {
      var pageObjId = nextObjId++;
      var streamObjId = nextObjId++;
      var annotIds = [];
      for (var a = 0; a < pages[pg].annots.length; a++) {
        annotIds.push(nextObjId++);
      }
      pageRecords.push({
        pageObjId: pageObjId,
        streamObjId: streamObjId,
        annotIds: annotIds,
        data: pages[pg]
      });
    }

    addObj(1, '<< /Type /Catalog /Pages 2 0 R >>');
    addObj(
      2,
      '<< /Type /Pages /Kids [' +
        pageRecords
          .map(function (r) {
            return r.pageObjId + ' 0 R';
          })
          .join(' ') +
        '] /Count ' +
        pageRecords.length +
        ' >>'
    );
    addObj(3, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    addObj(4, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');

    for (var rIdx = 0; rIdx < pageRecords.length; rIdx++) {
      var rec = pageRecords[rIdx];
      var annotsDict =
        rec.annotIds.length > 0
          ? ' /Annots [' +
            rec.annotIds
              .map(function (id) {
                return id + ' 0 R';
              })
              .join(' ') +
            ']'
          : '';
      addObj(
        rec.pageObjId,
        '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' +
          pageWidth +
          ' ' +
          pageHeight +
          '] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ' +
          rec.streamObjId +
          ' 0 R' +
          annotsDict +
          ' >>'
      );
      var streamBody = rec.data.ops;
      addObj(rec.streamObjId, '<< /Length ' + encoder.encode(streamBody).length + ' >>\nstream\n' + streamBody + '\nendstream');

      for (var anIdx = 0; anIdx < rec.annotIds.length; anIdx++) {
        var annot = rec.data.annots[anIdx];
        addObj(
          rec.annotIds[anIdx],
          '<< /Type /Annot /Subtype /Link /Rect [' +
            annot.rect.join(' ') +
            '] /Border [0 0 0] /A << /S /URI /URI (' +
            escapePdfLiteral(annot.uri) +
            ') >> >>'
        );
      }
    }

    var xrefOffset = currentOffset;
    var totalObjects = offsets.length;
    var xrefLines = ['xref', '0 ' + totalObjects, '0000000000 65535 f '];
    for (var objIdx = 1; objIdx < totalObjects; objIdx++) {
      xrefLines.push(String(offsets[objIdx]).padStart(10, '0') + ' 00000 n ');
    }

    var trailer =
      xrefLines.join('\n') +
      '\ntrailer\n<< /Size ' +
      totalObjects +
      ' /Root 1 0 R >>\nstartxref\n' +
      xrefOffset +
      '\n%%EOF\n';

    chunks.push(trailer);

    var combined = chunks.join('');
    return encoder.encode(combined);
  }

  // =========================================================================
  // GENUINE OOXML .DOCX GENERATOR (PKZIP STORE + CRC32 + WordprocessingML)
  // =========================================================================
  var CRC_TABLE = (function () {
    var table = new Uint32Array(256);
    for (var n = 0; n < 256; n++) {
      var c = n;
      for (var k = 0; k < 8; k++) {
        c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      }
      table[n] = c >>> 0;
    }
    return table;
  })();

  function crc32(bytes) {
    var crc = 0xffffffff;
    for (var i = 0; i < bytes.length; i++) {
      crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function createZipArchive(files) {
    // files: [{ name: string, data: Uint8Array }]
    var encoder = new TextEncoder();
    var localParts = [];
    var centralParts = [];
    var offset = 0;

    function writeU16(view, pos, val) {
      view.setUint16(pos, val & 0xffff, true);
    }

    function writeU32(view, pos, val) {
      view.setUint32(pos, val >>> 0, true);
    }

    for (var i = 0; i < files.length; i++) {
      var nameBytes = encoder.encode(files[i].name);
      var dataBytes = files[i].data;
      var crc = crc32(dataBytes);
      var size = dataBytes.length;

      var localHeader = new Uint8Array(30 + nameBytes.length);
      var lhView = new DataView(localHeader.buffer);
      writeU32(lhView, 0, 0x04034b50); // Local file header signature
      writeU16(lhView, 4, 20); // Version needed
      writeU16(lhView, 6, 0x0800); // UTF-8 filename flag
      writeU16(lhView, 8, 0); // Compression method 0 (STORE)
      writeU16(lhView, 10, 0); // Mod time
      writeU16(lhView, 12, 0x5421); // Mod date
      writeU32(lhView, 14, crc);
      writeU32(lhView, 18, size);
      writeU32(lhView, 22, size);
      writeU16(lhView, 26, nameBytes.length);
      writeU16(lhView, 28, 0);
      localHeader.set(nameBytes, 30);

      localParts.push(localHeader, dataBytes);

      var centralHeader = new Uint8Array(46 + nameBytes.length);
      var chView = new DataView(centralHeader.buffer);
      writeU32(chView, 0, 0x02014b50); // Central directory header signature
      writeU16(chView, 4, 20);
      writeU16(chView, 6, 20);
      writeU16(chView, 8, 0x0800);
      writeU16(chView, 10, 0);
      writeU16(chView, 12, 0);
      writeU16(chView, 14, 0x5421);
      writeU32(chView, 16, crc);
      writeU32(chView, 20, size);
      writeU32(chView, 24, size);
      writeU16(chView, 28, nameBytes.length);
      writeU16(chView, 30, 0);
      writeU16(chView, 32, 0);
      writeU16(chView, 34, 0);
      writeU16(chView, 36, 0);
      writeU32(chView, 38, 0);
      writeU32(chView, 42, offset);
      centralHeader.set(nameBytes, 46);

      centralParts.push(centralHeader);
      offset += localHeader.length + dataBytes.length;
    }

    var centralSize = 0;
    for (var c = 0; c < centralParts.length; c++) {
      centralSize += centralParts[c].length;
    }

    var eocd = new Uint8Array(22);
    var eocdView = new DataView(eocd.buffer);
    writeU32(eocdView, 0, 0x06054b50);
    writeU16(eocdView, 4, 0);
    writeU16(eocdView, 6, 0);
    writeU16(eocdView, 8, files.length);
    writeU16(eocdView, 10, files.length);
    writeU32(eocdView, 12, centralSize);
    writeU32(eocdView, 16, offset);
    writeU16(eocdView, 20, 0);

    var totalSize = offset + centralSize + eocd.length;
    var output = new Uint8Array(totalSize);
    var cursor = 0;

    for (var lp = 0; lp < localParts.length; lp++) {
      output.set(localParts[lp], cursor);
      cursor += localParts[lp].length;
    }
    for (var cp = 0; cp < centralParts.length; cp++) {
      output.set(centralParts[cp], cursor);
      cursor += centralParts[cp].length;
    }
    output.set(eocd, cursor);

    return output;
  }

  function buildDocxBytes(data) {
    var encoder = new TextEncoder();
    var hyperlinks = [];
    var hyperlinkMap = {};

    function registerLink(uri) {
      if (hyperlinkMap[uri]) {
        return hyperlinkMap[uri];
      }
      var rId = 'rId' + (hyperlinks.length + 2); // rId1 reserved for styles.xml
      hyperlinkMap[uri] = rId;
      hyperlinks.push({ id: rId, uri: uri });
      return rId;
    }

    function wRun(text, opts) {
      var o = opts || {};
      var rPr = [];
      if (o.bold) rPr.push('<w:b/>');
      if (o.color) rPr.push('<w:color w:val="' + o.color + '"/>');
      if (o.size) rPr.push('<w:sz w:val="' + o.size + '"/><w:szCs w:val="' + o.size + '"/>');
      if (o.underline) rPr.push('<w:u w:val="single"/>');
      var rPrXml = rPr.length > 0 ? '<w:rPr>' + rPr.join('') + '</w:rPr>' : '';
      return '<w:r>' + rPrXml + '<w:t xml:space="preserve">' + escapeXml(text) + '</w:t></w:r>';
    }

    function wHyperlink(label, uri) {
      var rId = registerLink(uri);
      return '<w:hyperlink r:id="' + rId + '">' + wRun(label, { color: '0D5C91', underline: true }) + '</w:hyperlink>';
    }

    function wParagraph(innerXml, styleId, extraPpr) {
      var pPr = [];
      if (styleId) pPr.push('<w:pStyle w:val="' + styleId + '"/>');
      if (extraPpr) pPr.push(extraPpr);
      var pPrXml = pPr.length > 0 ? '<w:pPr>' + pPr.join('') + '</w:pPr>' : '';
      return '<w:p>' + pPrXml + innerXml + '</w:p>';
    }

    function wSectionHeading(title) {
      return wParagraph(wRun(title.toUpperCase(), { bold: true }), 'SectionHeading');
    }

    function wBullet(text) {
      return wParagraph(wRun('\u2022  ' + text), 'BulletItem');
    }

    var body = [];

    // A. Header
    body.push(wParagraph(wRun(data.header.name, { bold: true }), 'CVName'));
    body.push(wParagraph(wRun(data.header.headline, { bold: true }), 'CVHeadline'));
    body.push(
      wParagraph(
        wRun('Location: ' + data.header.location + ' | Email: ') +
          wHyperlink(data.header.email, 'mailto:' + data.header.email) +
          wRun(' | Phone: ' + data.header.phone),
        'ContactLine'
      )
    );
    body.push(
      wParagraph(
        wRun('Portfolio: ') +
          wHyperlink(data.header.portfolio, data.header.portfolio) +
          wRun(' | LinkedIn: ') +
          wHyperlink(data.header.linkedin, data.header.linkedin) +
          wRun(' | GitHub: ') +
          wHyperlink(data.header.github, data.header.github),
        'ContactLine'
      )
    );

    // B. Professional Summary
    body.push(wSectionHeading('Professional Summary'));
    for (var s = 0; s < data.summary.length; s++) {
      body.push(wParagraph(wRun(data.summary[s]), 'Normal'));
    }

    // C. Technical Skills
    body.push(wSectionHeading('Technical Skills'));
    for (var k = 0; k < data.skills.length; k++) {
      body.push(
        wParagraph(
          wRun(data.skills[k].category + ': ', { bold: true }) + wRun(data.skills[k].items),
          'CompactLine'
        )
      );
    }

    // D. Professional Experience
    body.push(wSectionHeading('Professional Experience'));
    for (var e = 0; e < data.experience.length; e++) {
      var exp = data.experience[e];
      if (exp.badge) {
        body.push(
          wParagraph(
            wRun(exp.role + ' - ' + exp.company + ' (' + exp.badge + ')', { bold: true }),
            'RoleHeading'
          )
        );
        body.push(
          wParagraph(wRun(exp.meta, { color: '475569' }), 'CompactLine', '<w:keepNext/>')
        );
      } else {
        body.push(
          wParagraph(
            wRun(exp.role + ' - ' + exp.company, { bold: true }) +
              wRun(' (' + exp.meta + ')', { color: '475569' }),
            'RoleHeading'
          )
        );
      }
      if (exp.note) {
        body.push(
          wParagraph(wRun(exp.note, { color: '475569', size: 17 }), 'CompactLine', '<w:keepNext/>')
        );
      }
      for (var b = 0; b < exp.bullets.length; b++) {
        body.push(wBullet(exp.bullets[b]));
      }
    }

    // E. Portfolio Websites
    body.push(wSectionHeading('Portfolio Websites'));
    for (var p = 0; p < data.portfolioWebsites.length; p++) {
      var site = data.portfolioWebsites[p];
      body.push(
        wParagraph(
          wRun('\u2022  ' + site.name + ' - ', { bold: true }) +
            wHyperlink(site.url, site.url) +
            wRun(': ' + site.description + ' (Tech: ' + site.tech + ')'),
          'BulletItem'
        )
      );
    }

    // F. Projects
    body.push(wSectionHeading('Projects'));
    for (var pr = 0; pr < data.projects.length; pr++) {
      var proj = data.projects[pr];
      body.push(wParagraph(wRun(proj.title, { bold: true }), 'RoleHeading'));
      body.push(wParagraph(wRun(proj.description), 'Normal'));
    }

    // G. Education
    body.push(wSectionHeading('Education'));
    for (var ed = 0; ed < data.education.length; ed++) {
      var edu = data.education[ed];
      body.push(
        wParagraph(
          wRun(edu.degree, { bold: true }) + wRun(' | ' + edu.institution),
          'CompactLine'
        )
      );
    }

    // H. Certifications
    body.push(wSectionHeading('Certifications'));
    for (var c = 0; c < data.certifications.length; c++) {
      body.push(wBullet(data.certifications[c]));
    }

    // I. Languages
    body.push(wSectionHeading('Languages'));
    body.push(wParagraph(wRun(data.languages), 'Normal'));

    var documentXml =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
      '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" ' +
      'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
      '<w:body>' +
      body.join('') +
      '<w:sectPr>' +
      '<w:pgSz w:w="11906" w:h="16838"/>' +
      '<w:pgMar w:top="720" w:right="792" w:bottom="720" w:left="792" w:header="360" w:footer="360" w:gutter="0"/>' +
      '</w:sectPr>' +
      '</w:body></w:document>';

    var stylesXml =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
      '<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
      '<w:docDefaults><w:rPrDefault><w:rPr>' +
      '<w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>' +
      '<w:color w:val="1E293B"/><w:sz w:val="19"/><w:szCs w:val="19"/>' +
      '</w:rPr></w:rPrDefault></w:docDefaults>' +
      '<w:style w:type="paragraph" w:default="1" w:styleId="Normal">' +
      '<w:name w:val="Normal"/><w:pPr><w:spacing w:before="0" w:after="60" w:line="252" w:lineRule="auto"/></w:pPr>' +
      '</w:style>' +
      '<w:style w:type="paragraph" w:styleId="CVName">' +
      '<w:name w:val="CVName"/><w:basedOn w:val="Normal"/>' +
      '<w:pPr><w:keepNext/><w:spacing w:before="0" w:after="20" w:line="260" w:lineRule="auto"/></w:pPr>' +
      '<w:rPr><w:b/><w:color w:val="0F172A"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr>' +
      '</w:style>' +
      '<w:style w:type="paragraph" w:styleId="CVHeadline">' +
      '<w:name w:val="CVHeadline"/><w:basedOn w:val="Normal"/>' +
      '<w:pPr><w:keepNext/><w:spacing w:before="0" w:after="50" w:line="240" w:lineRule="auto"/></w:pPr>' +
      '<w:rPr><w:b/><w:color w:val="0D5C91"/><w:sz w:val="20"/><w:szCs w:val="20"/></w:rPr>' +
      '</w:style>' +
      '<w:style w:type="paragraph" w:styleId="ContactLine">' +
      '<w:name w:val="ContactLine"/><w:basedOn w:val="Normal"/>' +
      '<w:pPr><w:spacing w:before="0" w:after="25" w:line="230" w:lineRule="auto"/></w:pPr>' +
      '<w:rPr><w:sz w:val="18"/><w:szCs w:val="18"/></w:rPr>' +
      '</w:style>' +
      '<w:style w:type="paragraph" w:styleId="SectionHeading">' +
      '<w:name w:val="SectionHeading"/><w:basedOn w:val="Normal"/>' +
      '<w:pPr><w:keepNext/><w:pBdr><w:bottom w:val="single" w:sz="6" w:space="3" w:color="334155"/></w:pBdr>' +
      '<w:spacing w:before="140" w:after="70" w:line="240" w:lineRule="auto"/></w:pPr>' +
      '<w:rPr><w:b/><w:color w:val="0F172A"/><w:sz w:val="21"/><w:szCs w:val="21"/></w:rPr>' +
      '</w:style>' +
      '<w:style w:type="paragraph" w:styleId="RoleHeading">' +
      '<w:name w:val="RoleHeading"/><w:basedOn w:val="Normal"/>' +
      '<w:pPr><w:keepNext/><w:spacing w:before="80" w:after="30" w:line="240" w:lineRule="auto"/></w:pPr>' +
      '<w:rPr><w:sz w:val="19"/><w:szCs w:val="19"/></w:rPr>' +
      '</w:style>' +
      '<w:style w:type="paragraph" w:styleId="CompactLine">' +
      '<w:name w:val="CompactLine"/><w:basedOn w:val="Normal"/>' +
      '<w:pPr><w:spacing w:before="0" w:after="45" w:line="240" w:lineRule="auto"/></w:pPr>' +
      '<w:rPr><w:sz w:val="18"/><w:szCs w:val="18"/></w:rPr>' +
      '</w:style>' +
      '<w:style w:type="paragraph" w:styleId="BulletItem">' +
      '<w:name w:val="BulletItem"/><w:basedOn w:val="Normal"/>' +
      '<w:pPr><w:ind w:left="240" w:hanging="160"/><w:spacing w:before="0" w:after="35" w:line="236" w:lineRule="auto"/></w:pPr>' +
      '<w:rPr><w:sz w:val="18"/><w:szCs w:val="18"/></w:rPr>' +
      '</w:style>' +
      '</w:styles>';

    var documentRelsXml =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
      hyperlinks
        .map(function (h) {
          return (
            '<Relationship Id="' +
            h.id +
            '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="' +
            escapeXml(h.uri) +
            '" TargetMode="External"/>'
          );
        })
        .join('') +
      '</Relationships>';

    var rootRelsXml =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
      '</Relationships>';

    var contentTypesXml =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
      '<Default Extension="xml" ContentType="application/xml"/>' +
      '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
      '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>' +
      '</Types>';

    return createZipArchive([
      { name: '[Content_Types].xml', data: encoder.encode(contentTypesXml) },
      { name: '_rels/.rels', data: encoder.encode(rootRelsXml) },
      { name: 'word/_rels/document.xml.rels', data: encoder.encode(documentRelsXml) },
      { name: 'word/styles.xml', data: encoder.encode(stylesXml) },
      { name: 'word/document.xml', data: encoder.encode(documentXml) }
    ]);
  }

  function downloadPdf() {
    var data = getCvData();
    var bytes = buildPdfBytes(data);
    triggerBlobDownload(bytes, 'application/pdf', data.fileBaseName + '.pdf');
    return bytes;
  }

  function downloadDocx() {
    var data = getCvData();
    var bytes = buildDocxBytes(data);
    triggerBlobDownload(
      bytes,
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      data.fileBaseName + '.docx'
    );
    return bytes;
  }

  global.FaizCvGenerator = {
    buildPdfBytes: buildPdfBytes,
    buildDocxBytes: buildDocxBytes,
    downloadPdf: downloadPdf,
    downloadDocx: downloadDocx
  };
})(typeof window !== 'undefined' ? window : globalThis);
