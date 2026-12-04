import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { loadInitialContent, renderInitialContent, withInitialContent } from "./initial-html-content.mjs";

const siteUrl = (process.env.SITE_URL || "https://www.miyabi-combo.com").replace(/\/+$/, "");
const outputDir = resolve("dist/public");
const baseHtml = readFileSync(resolve(outputDir, "index.html"), "utf8");
const relicHome = readFileSync(new URL("./monster-relic-home.html", import.meta.url), "utf8")
  .replaceAll("https://www.miyabi-combo.com/", `${siteUrl}/`);
const characters = await loadInitialContent();
writeFileSync(resolve(outputDir, "index.html"), relicHome);

// Pages also serves this document for unknown URLs. The initial home body must not leak there.
const notFoundBase = baseHtml
  .replace(/<title>.*?<\/title>/, "<title>ページが見つかりません｜SF6 コンボ図鑑</title>")
  .replace(/<meta name="robots"[^>]*>/, '<meta name="robots" content="noindex, follow">')
  .replace(/(["'])\.\//g, "$1/");
writeFileSync(resolve(outputDir, "404.html"), withInitialContent(notFoundBase, renderInitialContent("404", characters)));

const routes = [
  {
    path: "sf6",
    title: "SF6 コンボ図鑑｜ダメージ・起き攻め・Drive効率を検索",
    description: "SF6 コンボ図鑑。ダメージ・起き攻め・Drive効率を検索できるキャラクター別コンボアーカイブ。",
    keywords: "SF6 コンボ, 起き攻め, Drive効率",
  },
  {
    path: "elena",
    title: "SF6 エレナ コンボ集｜起き攻め・リーサル・Drive効率検索",
    description: "SF6 エレナのコンボ集。起き攻め・リーサル・Drive効率を検索できます。",
    keywords: "SF6 エレナ, エレナ コンボ, 起き攻め, リーサル, Drive効率",
    characterName: "エレナ（Elena）",
  },
  {
    path: "ingrid",
    title: "SF6 イングリッド コンボ集｜ストック・起き攻め・リーサル検索",
    description: "SF6 イングリッドのコンボ集。ストック・起き攻め・リーサルを検索できます。",
    keywords: "SF6 イングリッド, イングリッド コンボ, ストック, 起き攻め, リーサル",
    characterName: "イングリッド（Ingrid）",
  },
  {
    path: "SF6_combo_tool",
    aliases: ["sf6_combo_tool"],
    title: "SF6コンボ入力コマンド作成ツール｜SF6 コンボ図鑑",
    description: "SF6のコンボ入力コマンドをクリックだけで作成し、テキストとしてコピーできるツール。",
    keywords: "SF6 コンボ入力, コマンド作成ツール",
  },
  {
    path: "yasmine",
    characterName: "ヤスミン（Yasmine）",
    title: "ヤスミン コンボ攻略｜SF6 起き攻め・SA2・バヤニ連携",
    description:
      "ストリートファイター6（SF6）ヤスミンのコンボ攻略。基本コンボから起き攻め、SA2、バヤニ・モード、画面端セットプレイまで動画付きで検索できます。",
    keywords:
      "ヤスミン コンボ, SF6 ヤスミン, ストリートファイター6 ヤスミン, ヤスミン コンボ 攻略, ヤスミン 起き攻め, ヤスミン SA2, ヤスミン バヤニ・モード, ヤスミン モダン",
  },
];

function escapeHtml(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

for (const route of routes) {
  const url = `${siteUrl}/${route.path}/`;
  const structuredData = {
    "@context": "https://schema.org",
    "@type": route.characterName ? "CollectionPage" : "WebPage",
    url,
    name: route.title,
    description: route.description,
    inLanguage: "ja-JP",
    isPartOf: {
      "@type": "WebSite",
      name: "SF6 コンボ図鑑【雅】",
      url: `${siteUrl}/sf6/`,
    },
    ...(route.characterName ? {
      about: {
        "@type": "Thing",
        name: route.characterName,
        description: route.description,
      },
    } : {}),
  };

  let html = baseHtml
    .replace(/<title>.*?<\/title>/, `<title>${escapeHtml(route.title)}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?\s*>/,
      `<meta name="description" content="${escapeHtml(route.description)}" />`,
    )
    .replace(/(["'])\.\//g, "$1/");

  html = html.replace(
    "</head>",
    `    <meta name="keywords" content="${escapeHtml(route.keywords)}" />\n` +
      `    <link rel="canonical" href="${url}" />\n` +
      `    <meta property="og:title" content="${escapeHtml(route.title)}" />\n` +
      `    <meta property="og:description" content="${escapeHtml(route.description)}" />\n` +
      `    <meta property="og:type" content="website" />\n` +
      `    <meta property="og:url" content="${url}" />\n` +
      `    <meta name="twitter:card" content="summary_large_image" />\n` +
      `    <meta name="twitter:title" content="${escapeHtml(route.title)}" />\n` +
      `    <meta name="twitter:description" content="${escapeHtml(route.description)}" />\n` +
      `    <script type="application/ld+json" data-character-structured-data>${JSON.stringify(structuredData).replace(/</g, "\\u003c")}</script>\n` +
      "  </head>",
  );

  html = withInitialContent(html, renderInitialContent(route.path === "sf6" ? "" : route.path, characters));

  // Explicit directories return successful static responses; unknown paths stay 404.
  for (const routePath of [route.path, ...(route.aliases || [])]) {
    const routeDir = resolve(outputDir, routePath);
    mkdirSync(routeDir, { recursive: true });
    writeFileSync(resolve(routeDir, "index.html"), html);
  }
}

// GitHub Pages cannot configure arbitrary redirects. Keep an explicit, canonicalized
// compatibility page for the proposed uppercase URL, including a no-script fallback.
const upperRouteDir = resolve(outputDir, "SF6");
// On case-insensitive volumes this already resolves to sf6/. Do not overwrite it.
if (!existsSync(upperRouteDir)) {
  mkdirSync(upperRouteDir, { recursive: true });
  writeFileSync(
    resolve(upperRouteDir, "index.html"),
    `<!doctype html>
<html lang="ja"><head><meta charset="utf-8">
<title>SF6 コンボ図鑑へ移動</title>
<link rel="canonical" href="${escapeHtml(siteUrl)}/sf6/">
<meta name="robots" content="noindex, follow">
<script>location.replace("/sf6/" + location.search + location.hash)</script>
<meta http-equiv="refresh" content="0;url=/sf6/">
</head><body><a href="/sf6/">SF6 コンボ図鑑へ</a></body></html>
`
  );
}
