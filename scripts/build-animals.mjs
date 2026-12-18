#!/usr/bin/env node
// Build animals.json + img/animals/*.jpg from data/seed/*.json (hand-written text) and data/taxonomy.json.
//
// Run once on your own computer (macOS: uses the built-in `sips` to resize). Not needed to run the site.
//   node scripts/build-animals.mjs            # only fetch animals that have no image yet
//   node scripts/build-animals.mjs --force    # re-fetch every image
//   node scripts/build-animals.mjs --only=lion,tiger
//
// Images: Wikimedia Commons only (via the Wikipedia lead image of each article).
// No API key needed. Only freely licensed files are kept (CC0, public domain, CC BY, CC BY-SA);
// photographer + licence + source page are saved in animals.json so credits can be shown.
// A seed entry may set "file": "Some_file.jpg" to force a specific Commons file.

import { readFile, writeFile, readdir, mkdir, access, unlink } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const run = promisify(execFile);
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SEED_DIR = join(ROOT, "data", "seed");
const IMG_DIR = join(ROOT, "img", "animals");
const OUT = join(ROOT, "animals.json");
const UA = "child-homepage-animal-builder/1.0 (educational static site; https://github.com/nelson-ph/child-homepage)";
const WIDTH = 600;       // final image width in px
const THUMB = 960;       // standard Wikimedia thumbnail step (bigger than WIDTH, then shrunk locally)
const LICENSE_OK = /^(CC0|CC BY(?!-NC)|CC-BY(?!-NC)|Public domain|PD|No restrictions|Attribution)/i;

const args = process.argv.slice(2);
const force = args.includes("--force");
const only = (args.find(a => a.startsWith("--only=")) || "").slice(7).split(",").filter(Boolean);

const sleep = ms => new Promise(r => setTimeout(r, ms));
const exists = p => access(p).then(() => true, () => false);
const stripHtml = s => String(s || "").replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, " ").trim();

async function getJson(url) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const res = await fetch(url, { headers: { "User-Agent": UA, "Accept": "application/json" } });
    if (res.status === 429 || res.status >= 500) { await sleep(2000 * (attempt + 1)); continue; }
    if (!res.ok) throw new Error(res.status + " " + url);
    return res.json();
  }
  throw new Error("too many retries: " + url);
}

async function getBinary(url) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    if (res.status === 429 || res.status >= 500) { await sleep(3000 * (attempt + 1)); continue; }
    if (!res.ok) throw new Error(res.status + " " + url);
    return Buffer.from(await res.arrayBuffer());
  }
  throw new Error("too many retries: " + url);
}

// Wikipedia article title -> name of the lead image file on Commons.
async function leadFile(title) {
  const j = await getJson("https://en.wikipedia.org/w/api.php?action=query&format=json&redirects=1&prop=pageimages&piprop=name&titles=" + encodeURIComponent(title));
  const page = Object.values(j.query.pages)[0];
  if (!page || !page.pageimage) throw new Error("no lead image for article " + title);
  return page.pageimage.replace(/_/g, " "); // Commons lookup below fails if the file is not on Commons
}

async function commonsInfo(file) {
  const u = "https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth="
    + THUMB + "&titles=" + encodeURIComponent("File:" + file);
  const j = await getJson(u);
  const page = Object.values(j.query.pages)[0];
  const ii = page && page.imageinfo && page.imageinfo[0];
  if (!ii) throw new Error("no imageinfo for " + file);
  const m = ii.extmetadata || {};
  const val = k => stripHtml(m[k] && m[k].value);
  return {
    mime: ii.mime, thumb: ii.thumburl || ii.url, sourceUrl: ii.descriptionurl,
    license: val("LicenseShortName"), licenseUrl: (m.LicenseUrl && m.LicenseUrl.value) || "",
    photographer: val("Artist") || val("Credit") || "Unknown",
  };
}

async function fetchImage(seed) {
  const file = seed.file || await leadFile(seed.w);
  const info = await commonsInfo(file);
  if (!/^image\/(jpeg|png)$/.test(info.mime)) throw new Error("not a photo (" + info.mime + "): " + file);
  if (!LICENSE_OK.test(info.license)) throw new Error("licence not accepted (" + info.license + "): " + file);
  const raw = join(tmpdir(), "animal-" + seed.i + ".src");
  await writeFile(raw, await getBinary(info.thumb));
  const dest = join(IMG_DIR, seed.i + ".jpg");
  await run("sips", ["-s", "format", "jpeg", "-s", "formatOptions", "60", "--resampleWidth", String(WIDTH), raw, "--out", dest]);
  await unlink(raw).catch(() => {});
  const dims = (await run("sips", ["-g", "pixelWidth", "-g", "pixelHeight", dest])).stdout;
  return {
    url: "img/animals/" + seed.i + ".jpg",
    width: +/pixelWidth: (\d+)/.exec(dims)[1], height: +/pixelHeight: (\d+)/.exec(dims)[1],
    source: "Wikimedia Commons", photographer: info.photographer,
    license: info.license, licenseUrl: info.licenseUrl, sourceUrl: info.sourceUrl,
  };
}

async function main() {
  await mkdir(IMG_DIR, { recursive: true });
  const tax = JSON.parse(await readFile(join(ROOT, "data", "taxonomy.json"), "utf8"));
  const seeds = [];
  for (const f of (await readdir(SEED_DIR)).filter(f => f.endsWith(".json")).sort()) {
    seeds.push(...JSON.parse(await readFile(join(SEED_DIR, f), "utf8")));
  }
  const ids = new Set();
  for (const s of seeds) {
    if (ids.has(s.i)) throw new Error("duplicate id " + s.i);
    ids.add(s.i);
    if (!tax.categories[s.c]) throw new Error(s.i + ": unknown category " + s.c);
    if (!tax.habitats[s.h]) throw new Error(s.i + ": unknown habitat " + s.h);
  }

  // Previous run = metadata cache, so a re-run only fetches what is missing.
  let previous = {};
  if (await exists(OUT)) for (const a of JSON.parse(await readFile(OUT, "utf8")).animals) previous[a.id] = a.image;

  const failures = [];
  const animals = [];
  for (const s of seeds) {
    let image = previous[s.i] || null;
    const wanted = only.length ? only.includes(s.i) : force || !image || !(await exists(join(IMG_DIR, s.i + ".jpg")));
    if (wanted) {
      try { image = await fetchImage(s); console.log("ok    " + s.i + "  (" + image.license + ")"); }
      catch (e) { image = null; failures.push(s.i + ": " + e.message); console.log("FAIL  " + s.i + "  " + e.message); }
      await sleep(400);
    }
    animals.push({
      id: s.i,
      name: { fr: s.n[0], en: s.n[1], pt: s.n[2] },
      scientificName: s.s,
      category: s.c,
      habitat: s.h,
      tags: s.r ? ["endangered"] : [],
      emoji: s.e,
      description: { fr: s.d[0], en: s.d[1], pt: s.d[2] },
      funFact: { fr: s.f[0], en: s.f[1], pt: s.f[2] },
      image,
    });
  }

  const out = {
    version: 1,
    about: "Generated by scripts/build-animals.mjs from data/seed/*.json. Do not edit by hand: edit the seed files and re-run the script.",
    categories: tax.categories, habitats: tax.habitats, tags: tax.tags,
    animals,
  };
  await writeFile(OUT, JSON.stringify(out, null, 1) + "\n");
  console.log("\n" + animals.length + " animals, " + animals.filter(a => a.image).length + " with image.");
  if (failures.length) console.log("\nNeed attention (add \"file\" to the seed or change \"w\"):\n- " + failures.join("\n- "));
}

main().catch(e => { console.error(e); process.exit(1); });
