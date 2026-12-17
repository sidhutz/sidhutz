import fs from "node:fs";
import { createHash } from "node:crypto";
import sharp from "sharp";
import subset from "subset-font";
import * as icons from "simple-icons";
const read = (p) => JSON.parse(fs.readFileSync("profile/" + p));
const cfg = read("config.json");
const sample = !fs.existsSync("profile/data/github.json");
const data = sample
  ? {
      stats: [286, 14, 6, 31, 19],
      languages: {
        TypeScript: 42,
        Python: 29,
        JavaScript: 17,
        CSS: 8,
        HTML: 4,
      },
      days: Array.from({ length: 365 }, (_, i) => [
        new Date(Date.UTC(2025, 11, 18 + i)).toISOString().slice(0, 10),
        i >= 180 && i < 199
          ? 4
          : Math.floor(6 * Math.max(0, Math.sin(i * 73.2) * Math.cos(i * 2.3))),
      ]),
    }
  : read("data/github.json");
const font = fs.readFileSync(
  "node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-600-normal.woff2",
);
const face = await sharp("profile/avatar.jpg")
  .resize(40, 40)
  .greyscale()
  .raw()
  .toBuffer();
const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const glyphs =
  "0e11111f111111 1e11111e11111e 0f10101010100f 1e11111111111e 1f10101e10101f 1f10101e101010 0f10101711110f 1111111f111111 1f04040404041f 0702020212120c 11121418141211 1010101010101f 111b1515111111 11191513111111 0e11111111110e 1e11111e101010 0e11111115120d 1e11111e141211 0f10100e01011e 1f040404040404 1111111111110e 11111111110a04 11111115151b11 11110a040a1111 11110a04040404 1f01020408101f 0e11131519110e 040c040404040e 0e11010204081f 1e01010e01011e 02060a121f0202 1f10101e01011e 0e10101e11110e 1f010204080808 0e11110e11110e 0e11110f01010e".split(
    " ",
  );
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
fs.mkdirSync("profile/cards", { recursive: true });
let preview =
  '<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Profile preview</title><style>body{margin:0;font:16px monospace}section{padding:24px}main{max-width:830px;margin:auto;text-align:center}img{vertical-align:top;margin-bottom:9px}a{color:inherit}</style>';
let md = "";
for (const dark of [true, false]) {
  const theme = dark ? "dark" : "light";
  const [bg, edge, ink, mut, ...pal] = (
    dark
      ? "140A0B 2E1A1C FBF3EC A98F8B 24100F 5A0D12 9A1218 E1141A FF5A5E"
      : "FBF3EC EAD3CC 1E0B0C 7A5E5A F1E2DD F7C6BF F08A80 E1141A 9A0B10"
  )
    .split(" ")
    .map((x) => "#" + x);
  const hot = pal[4];
  let body = "",
    chars = "",
    html = "";
  function box(x, y, w, h = w, color = pal[0], r = 3) {
    return (
      '<rect x="' +
      x +
      '" y="' +
      y +
      '" width="' +
      w +
      '" height="' +
      h +
      '" rx="' +
      r +
      '" fill="' +
      color +
      '"/>'
    );
  }
  function t(x, y, s, size = 23, color = ink, anchor = "start") {
    chars += s;
    return (
      '<text x="' +
      x +
      '" y="' +
      y +
      '" font-size="' +
      size +
      '" fill="' +
      color +
      '" text-anchor="' +
      anchor +
      '">' +
      esc(s) +
      "</text>"
    );
  }
  function anim(s, d = 0, type = "pop") {
    return (
      '<g style="animation:' +
      type +
      " 12s " +
      d.toFixed(2) +
      's infinite both">' +
      s +
      "</g>"
    );
  }
  function title(s, width = 1280, metrics = false) {
    body += box(36, 32, 16, 16, hot) + t(68, 50, s, 27);
    if (metrics && sample)
      body += t(
        width === 1280 ? 870 : width - 32,
        49,
        "Sample data",
        20,
        hot,
        "end",
      );
  }
  function logo(label, x, y, size) {
    const key =
      label === "Email"
        ? "gmail"
        : label.toLowerCase().replaceAll("+", "plus").replaceAll(".", "dot");
    const path = Object.values(icons).find((i) => i.slug === key)?.path;
    return (
      '<g transform="translate(' +
      x +
      " " +
      y +
      ") scale(" +
      size / 24 +
      ')">' +
      (path
        ? '<path fill="' + ink + '" d="' + path + '"/>'
        : '<path fill="none" stroke="' +
          ink +
          '" stroke-width="2.2" d="M2 2H22V22H2Z M7 10V18M7 6V8M11 18V10M11 13Q17 6 17 14V18"/>') +
      "</g>"
    );
  }
  async function save(id, h, alt, width = 1280, url = "", end = true) {
    const percent = width === 1280 ? 100 : width === 630 ? 49 : 23;
    const base = "profile/cards/" + id + "-";
    const embedded = (
      await subset(font, chars, { targetFormat: "woff2" })
    ).toString("base64");
    const css = `@font-face{font-family:JB;src:url(data:font/woff2;base64,${embedded}) format('woff2')}text{font-family:JB,monospace}g{transform-box:fill-box;transform-origin:center}
 @keyframes pop{0%,96%,100%{opacity:0;transform:scale(.1)}3%,94%{opacity:1;transform:scale(1)}}
 @keyframes flip{0%,96%,100%{opacity:0;transform:scaleX(0)}5%,94%{opacity:1;transform:scaleX(1)}}
 @keyframes drop{0%,96%,100%{opacity:0;transform:translateY(-42px)}4%,94%{opacity:1;transform:translateY(0)}}
 @keyframes draw{0%,96%,100%{transform:scaleY(0)}12%,94%{transform:scaleY(1)}}
 @keyframes glow{0%,96%,100%{opacity:0}4%,18%,94%{opacity:1;filter:brightness(1)}11%{opacity:1;filter:brightness(1.9)}}
 @media(prefers-reduced-motion:reduce){g{animation:none!important}}`;
    fs.writeFileSync(
      base + theme + ".svg",
      `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${h}" viewBox="0 0 ${width} ${h}"><style>${css}</style>${box(0, 0, width, h, edge, 24) + box(2, 2, width - 4, h - 4, bg, 22) + body}</svg>`,
    );
    const wrap = (s) => (url ? '<a href="' + esc(url) + '">' + s + "</a>" : s);
    const img = (mode) =>
      `<img width="${percent}%" alt="${esc(alt)}" src="${base}${mode}.svg">`;
    if (dark)
      md +=
        wrap(
          `<picture><source media="(prefers-color-scheme: dark)" srcset="${base}dark.svg">${img("light")}</picture>`,
        ) + (end ? "\n\n" : " ");
    html += wrap(img(theme)) + (end ? "<br>" : " ");
    body = chars = "";
  }
  const shades = (
    dark
      ? "40090E 710C11 9F111A DC1E29 FF5059 FF9087 FFD3B8"
      : "48050A 760B11 9C1018 CB1820 E94146 F87D76 F7B8AD"
  ).split(" ");
  for (let i = 0; i < 1600; i++) {
    const v = face[i],
      x = i % 40;
    const row = Math.floor(i / 40);
    body += anim(
      box(
        30 + x * 9,
        30 + row * 9,
        8,
        8,
        v > 245 ? pal[0] : "#" + shades[Math.min(6, Math.floor(v / 34))],
        1.6,
      ),
      (x + row) * 0.017,
    );
  }
  const name = cfg.name.toUpperCase().slice(0, 8),
    pitch = Math.min(19, Math.floor(790 / (6 * name.length - 1)));
  for (let x = 0; x < 6 * name.length - 1; x++)
    for (let y = 0; y < 9; y++) {
      const gx = 440 + x * pitch,
        gy = 59 + y * pitch;
      const letter = glyphs[alphabet.indexOf(name[Math.floor(x / 6)])];
      const on =
        y > 0 &&
        y < 8 &&
        x % 6 < 5 &&
        parseInt(letter?.slice(2 * y - 2, 2 * y), 16) & (16 >> x % 6);
      body += box(
        gx,
        gy,
        pitch - 2,
        pitch - 2,
        pal[Math.sin(x * 47 + y * 76) > 0.64 ? 1 : 0],
      );
      if (on)
        body += anim(
          box(gx, gy, pitch - 2, pitch - 2, dark ? hot : pal[3]),
          0.3 + x * 0.038 + y * 0.016,
          "glow",
        );
    }
  body +=
    t(440, 298, cfg.role, Math.min(29, 1260 / cfg.role.length)) +
    box(441, 338, 13, 13, hot) +
    t(469, 352, cfg.location, 22, mut);
  await save("header", 420, name + " | " + cfg.role + " | " + cfg.location);
  title("About   /   git log --graph");
  body +=
    '<g style="transform-origin:top;animation:draw 12s infinite both">' +
    box(52, 104, 4, 171, pal[2]) +
    "</g>";
  cfg.about.forEach(([msg, date], i) => {
    const y = 112 + i * 57;
    const hash = createHash("sha1").update(msg).digest("hex").slice(0, 7);
    body += anim(
      box(44, y - 17, 20, 20, hot) +
        t(85, y, hash, 21, mut) +
        (i ? "" : t(199, y, "(HEAD -> main)", 20, hot)) +
        t(i ? 199 : 390, y, msg, 22) +
        t(1240, y, date, 20, mut, "end"),
      i * 0.38,
    );
  });
  await save("about", 326, cfg.about.map((a) => a[0]).join(" / "));
  title("Stack");
  cfg.stack.slice(0, 16).forEach((s, i) => {
    const x = 36 + (i % 8) * 153,
      y = 82 + Math.floor(i / 8) * 154;
    body += anim(
      box(x, y, 137, 137, pal[0], 14) +
        logo(s, x + 42, y + 20, 53) +
        t(x + 68, y + 111, s, Math.min(20, 198 / s.length), ink, "middle"),
      i * 0.14,
      "flip",
    );
  });
  await save(
    "stack",
    100 + 154 * Math.ceil(cfg.stack.length / 8),
    cfg.stack.join(", "),
  );
  title("GitHub stats", 630, true);
  const labels = ["Commits", "PRs", "Issues", "Stars", "Repos"];
  data.stats.forEach((v, i) => {
    const x = 83 + i * 116,
      n = v
        ? Math.ceil((10 * Math.log1p(v)) / Math.log1p(Math.max(...data.stats)))
        : 0;
    for (let j = 0; j < n; j++)
      body += anim(
        box(x - 36, 297 - j * 20, 72, 16, pal[1 + Math.floor(j / 3)]),
        i * 0.18 + j * 0.105,
        "drop",
      );
    body +=
      anim(t(x, 300 - n * 20, v, 25, ink, "middle"), i * 0.18 + n * 0.105) +
      t(x, 353, labels[i], 20, mut, "middle");
  });
  body += t(
    315,
    400,
    "Past year: commits, PRs, issues  /  All-time: stars, repos",
    16,
    mut,
    "middle",
  );
  await save(
    "stats",
    430,
    (sample ? "Sample data: " : "") +
      labels.map((s, i) => s + " " + data.stats[i]).join(", "),
    630,
    "",
    false,
  );
  title("Languages", 630, true);
  const langs = Object.entries(data.languages).sort((a, b) => b[1] - a[1]);
  const sum = (a) => a.reduce((s, e) => s + e[1], 0);
  const total = sum(langs);
  if (langs.length > 6)
    langs.splice(5, langs.length - 5, ["Other", sum(langs.slice(5))]);
  const colors = [
    hot,
    dark ? pal[3] : "#D63F56",
    dark ? "#FFB39D" : "#EF7862",
    pal[2],
    mut,
    ink,
  ];
  let cumulative = 0,
    pos = 0;
  langs.forEach(([s, v], i) => {
    cumulative += v;
    const stop = Math.round((100 * cumulative) / total),
      y = 122 + i * 50;
    body +=
      box(331, y - 17, 17, 17, colors[i]) +
      t(361, y, s, Math.min(21, 290 / s.length)) +
      t(598, y, stop - pos + "%", 20, mut, "end");
    while (pos < stop) {
      body += anim(
        box(
          36 + (pos % 10) * 27,
          102 + Math.floor(pos / 10) * 27,
          23,
          23,
          colors[i],
        ),
        pos * 0.02,
      );
      pos++;
    }
  });
  if (!total) body += t(36, 220, "No public language data");
  await save(
    "languages",
    430,
    (sample ? "Sample data: " : "") +
      "Share of code by language: " +
      langs.map((l) => l[0]).join(", "),
    630,
  );
  title("Contribution streak", 1280, true);
  const days = data.days;
  let best = [],
    run = [],
    count = 0;
  const offset = new Date(days[0][0]).getUTCDay();
  days.forEach(([date, n], i) => {
    count += n;
    if (n) {
      run.push(i);
      if (run.length > best.length) best = run.slice();
    } else if (i !== days.length - 1) run = [];
  });
  days.forEach(([date, n], i) => {
    const week = Math.floor((i + offset) / 7),
      x = 36 + week * 16,
      y = 121 + ((i + offset) % 7) * 16;
    if (date.endsWith("-01") && week < 51)
      body += t(
        x,
        104,
        new Date(date).toLocaleString("en-US", {
          month: "short",
          timeZone: "UTC",
        }),
        16,
        mut,
      );
    body += anim(
      box(x, y, 13, 13, pal[Math.min(3, Math.ceil(Math.log2(n + 1)))]),
      week * 0.024,
    );
    const j = best.indexOf(i);
    if (j >= 0)
      body += anim(
        box(x, y, 13, 13, hot),
        1.45 + (1.9 * j) / best.length,
        "glow",
      );
  });
  const range = (a) =>
    a.length ? days[a[0]][0] + " / " + days[a.at(-1)][0] : "No active days";
  [
    ["Contributions", count, days[0][0] + " / " + days.at(-1)[0]],
    ["Current streak", run.length, range(run)],
    ["Longest streak", best.length, range(best)],
  ].forEach(([s, v, d], i) => {
    body +=
      t(929, 57 + i * 80, s, 21) +
      t(1240, 57 + i * 80, v, 26, hot, "end") +
      t(929, 84 + i * 80, d, 18, mut);
  });
  await save(
    "streak",
    283,
    (sample ? "Sample data: " : "") +
      count +
      " contributions, current streak " +
      run.length +
      ", longest " +
      best.length +
      " days",
  );
  title("Selected projects");
  await save("projects", 81, "Selected projects");
  for (const [i, p] of cfg.projects.entries()) {
    body += anim(
      t(32, 55, p.name, 32) + t(593, 55, "0" + (i + 1), 22, hot, "end"),
      0.1,
    );
    let line = "",
      lines = [];
    for (const word of p.description.split(" ")) {
      if ((line + " " + word).length > 41) {
        lines.push(line);
        line = "";
      }
      line = (line + " " + word).trim();
    }
    lines.push(line);
    lines.forEach(
      (l, j) => (body += anim(t(32, 107 + j * 32, l, 22, mut), 0.3 + j * 0.15)),
    );
    body += box(33, 194, 15, 15, hot, 8) + t(60, 209, p.language, 20);
    let x = 598;
    for (const tag of [...p.tags].reverse()) {
      const w = tag.length * 11 + 26;
      body += anim(
        box(x - w, 181, w, 40, pal[0], 8) +
          t(x - w / 2, 208, tag, 18, ink, "middle"),
        0.8,
        "flip",
      );
      x -= w + 10;
    }
    await save(
      "project-" + i,
      251,
      p.name + " - " + p.description,
      630,
      p.url,
      i % 2 === 1,
    );
  }
  for (const [i, [s, url]] of Object.entries(cfg.links).entries()) {
    body += anim(logo(s, 37, 32, 34) + t(91, 58, s, 25), i * 0.2, "flip");
    await save("link-" + i, 98, s, 295, url, i === 3);
  }
  body += t(37, 63, "$ git push origin main", 23);
  for (let i = 0; i < 37; i++)
    body += anim(box(381 + i * 15, 47, 12, 14, hot, 2), i * 0.052);
  body += anim(t(1242, 63, "Everything up-to-date", 21, ink, "end"), 2.05);
  await save("footer", 108, "git push origin main - Everything up-to-date");
  preview += `<section id="${theme}" style="background:${dark ? "#0d1117" : "white"};color:${ink}"><main><p>${theme.toUpperCase()} &nbsp; / &nbsp; <a href="#${dark ? "light" : "dark"}">Switch theme</a></p>${html}</main></section>`;
}
fs.writeFileSync("README.md", '<div align="center">\n\n' + md + "</div>\n");
fs.writeFileSync("preview.html", preview);
