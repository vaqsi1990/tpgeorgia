const BASE = process.env.SMOKE_BASE_URL || "http://127.0.0.1:3099";

async function fetchText(path) {
  const res = await fetch(`${BASE}${path}`, { redirect: "manual" });
  const body = await res.text();
  return { status: res.status, headers: res.headers, body };
}

(async () => {
  let failures = 0;
  function assert(cond, msg) {
    if (!cond) {
      failures++;
      console.error("FAIL:", msg);
    }
  }

  const robots = await fetchText("/robots.txt");
  assert(robots.status === 200, "robots.txt expected 200");
  assert(robots.body.includes("Disallow: /admin"), "robots.txt missing /admin disallow");
  assert(robots.body.includes("Sitemap:"), "robots.txt missing Sitemap");

  const sm = await fetchText("/sitemap.xml");
  assert(sm.status === 200, "sitemap.xml expected 200");
  const locs = [...sm.body.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  const hreflangs = [...sm.body.matchAll(/hreflang="([^"]+)"/g)].map((m) => m[1]);
  assert(locs.length > 50, `sitemap expected >50 URLs, got ${locs.length}`);
  assert(locs.some((u) => u.endsWith("/en/transfers")), "sitemap missing /en/transfers");
  assert(!locs.some((u) => u.includes("/admin") || u.includes("/book") || u.includes("/review")), "sitemap leaked private routes");
  assert(!locs.some((u) => u.includes("/zh/blog")), "sitemap leaked zh blog fallback");
  assert(hreflangs.includes("x-default"), "sitemap missing x-default hreflang");

  const toPath = (u) => new URL(u).pathname;
  const sampleTour = locs.find((u) => /\/en\/tours\/[^/]+$/.test(u) && !/\/(batumi|tbilisi|kutaisi)$/.test(u));
  const sampleExcursion = locs.find((u) => /\/en\/excursions\/[^/]+$/.test(u));
  const sampleAttraction = locs.find((u) => /\/en\/places\/[^/]+\/[^/]+$/.test(u));

  const indexable = [
    { path: "/ka", lang: "ka" },
    { path: "/en", lang: "en" },
    { path: "/ru", lang: "ru" },
    { path: "/zh", lang: "zh" },
    { path: "/en/about", lang: "en" },
    { path: "/en/tours", lang: "en" },
    { path: "/en/tours/batumi", lang: "en" },
    { path: "/en/excursions", lang: "en" },
    { path: "/en/experiences", lang: "en" },
    { path: "/en/experiences/wine-tasting", lang: "en" },
    { path: "/en/places", lang: "en" },
    { path: "/en/places/adjara", lang: "en" },
    { path: "/en/transfers", lang: "en" },
    { path: "/en/winter", lang: "en" },
    { path: "/en/gallery", lang: "en" },
    { path: "/en/blog", lang: "en" },
    ...(sampleTour ? [{ path: toPath(sampleTour), lang: "en" }] : []),
    ...(sampleExcursion ? [{ path: toPath(sampleExcursion), lang: "en" }] : []),
    ...(sampleAttraction ? [{ path: toPath(sampleAttraction), lang: "en" }] : []),
  ];

  const titles = new Map();
  for (const r of indexable) {
    const res = await fetchText(r.path);
    const html = res.body;
    const lang = html.match(/<html[^>]*\slang="([^"]+)"/)?.[1];
    const title = html.match(/<title[^>]*>(.*?)<\/title>/)?.[1] || "";
    const desc = html.match(/<meta\s+name="description"\s+content="([^"]*)"/)?.[1] || "";
    const canonical = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/)?.[1] || "";
    const robotsMeta = html.match(/<meta\s+name="robots"\s+content="([^"]*)"/)?.[1] || "";
    const h1Count = (html.match(/<h1[\s>]/g) || []).length;
    const nestedHeadingInButton = /<button[^>]*>(?:(?!<\/button>)[\s\S])*?<h[1-6]/i.test(html);
    const hasExtGoogleFonts = html.includes("fonts.googleapis.com");
    const jsonLdBlocks = [...html.matchAll(/<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);

    for (const block of jsonLdBlocks) {
      try {
        JSON.parse(block);
      } catch (err) {
        assert(false, `${r.path} invalid JSON-LD: ${err.message}`);
      }
    }

    assert(res.status === 200, `${r.path} status=${res.status}`);
    assert(lang === r.lang, `${r.path} lang=${lang} != ${r.lang}`);
    assert(title.includes("Tour Provider Georgia"), `${r.path} title missing brand`);
    assert(!html.includes("Tour Provider Georga"), `${r.path} has Georga typo`);
    assert(desc.length > 20, `${r.path} short/missing description`);
    assert(canonical.endsWith(r.path), `${r.path} canonical=${canonical}`);
    assert(!robotsMeta.includes("noindex"), `${r.path} has noindex`);
    assert(h1Count === 1, `${r.path} h1Count=${h1Count}`);
    assert(!nestedHeadingInButton, `${r.path} heading inside button`);
    assert(!hasExtGoogleFonts, `${r.path} links to fonts.googleapis.com`);
    assert(!titles.has(title), `Duplicate title "${title}" on ${titles.get(title)} & ${r.path}`);
    titles.set(title, r.path);
  }

  // Verify Winter page, EUR tour, and new interactive sections
  const enHomeRes = await fetchText("/en");
  assert(enHomeRes.body.includes("id=\"finder-interest\""), "/en missing Hero Trip Finder");
  assert(enHomeRes.body.includes("id=\"georgia-map\""), "/en missing Interactive Georgia Map");
  assert(enHomeRes.body.includes("id=\"suggest-destination\""), "/en missing Suggest Destination section");
  assert(enHomeRes.body.includes("id=\"custom-itinerary\""), "/en missing Custom Itinerary Lead Capture");
  const enTransfersRes = await fetchText("/en/transfers");
  assert(enTransfersRes.body.includes("id=\"transfer-calculator\""), "/en/transfers missing Transfer Calculator");
  const winterRes = await fetchText("/en/winter");
  assert(winterRes.body.includes("id=\"winter-booking\""), "/en/winter missing on-site booking section");
  const eurTourRes = await fetchText("/en/tours/caucasus-odyssey-12day");
  assert(eurTourRes.body.includes("2390"), "/en/tours/caucasus-odyssey-12day missing EUR price");

  // Verify noindex & X-Robots-Tag & 404
  const noindexPaths = [
    ...(sampleTour ? [`${toPath(sampleTour)}/book`] : []),
    ...(sampleExcursion ? [`${toPath(sampleExcursion)}/book`] : []),
    "/zh/blog",
    "/admin/login",
  ];
  for (const p of noindexPaths) {
    const res = await fetchText(p);
    const robotsMeta = res.body.match(/<meta\s+name="robots"\s+content="([^"]*)"/)?.[1] || "";
    const xRobots = res.headers.get("x-robots-tag") || "";
    assert(res.status === 200, `${p} status=${res.status}`);
    assert(robotsMeta.includes("noindex") || xRobots.includes("noindex"), `${p} expected noindex`);
  }

  const apiRes = await fetchText("/api/catalog/tours");
  assert((apiRes.headers.get("x-robots-tag") || "").includes("noindex"), "API missing X-Robots-Tag noindex");

  const suggestionsApiRes = await fetchText("/api/suggestions");
  assert(suggestionsApiRes.status === 200, `/api/suggestions status=${suggestionsApiRes.status}`);
  assert((suggestionsApiRes.headers.get("x-robots-tag") || "").includes("noindex"), "/api/suggestions missing X-Robots-Tag noindex");

  for (const p of ["/en/tours/non-existent-slug-xyz", "/en/places/non-existent-place-xyz"]) {
    const res = await fetchText(p);
    assert(res.status === 404, `${p} expected 404, got ${res.status}`);
  }

  console.log(`SMOKE TEST COMPLETE: ${indexable.length} indexable routes, ${locs.length} sitemap URLs, ${failures} failures`);
  if (failures > 0) process.exit(1);
})();
