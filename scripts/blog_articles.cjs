const fs = require('node:fs');
const path = require('node:path');
const markdown = require('markdown-it')({ html: false, linkify: true });
const articles = require('../content/blog/articles.json');
const { getNatalRequinteBodyHtml } = require('./natal_requinte_article.cjs');
const { getPandoroBodyHtml } = require('./pandoro_article.cjs');
const { getDiferencasNatalBodyHtml } = require('./diferencas_natal_article.cjs');
const { getCalendario2027BodyHtml } = require('./calendario_2027_article.cjs');
const { getMarketingPadariasBodyHtml } = require('./marketing_padarias_article.cjs');
const { getInstagramPadariasBodyHtml } = require('./instagram_padarias_article.cjs');
const { getMelhoresPanetones2026BodyHtml } = require('./melhores_panetones_2026_article.cjs');

function getBuildNow() {
  return process.env.BUILD_TIME ? new Date(process.env.BUILD_TIME) : new Date();
}

function isArticlePublished(article, now = getBuildNow()) {
  if (!article || !article.publish_at) return true;
  return new Date(article.publish_at).getTime() <= now.getTime();
}

function getPublishTimestamp(article) {
  const raw = article.sort_date ? (article.sort_date + 'T00:00:00-03:00') : (article.publish_at || (article.datePublished ? article.datePublished + 'T00:00:00-03:00' : '1970-01-01T00:00:00-03:00'));
  return new Date(raw).getTime();
}

const inauguralArticle = {
  title: 'O CuritiPão continua: do roteiro ao festival, agora um guia permanente',
  slug_suggested: '/blog/o-curitipao-continua/',
  category: 'Festival',
  meta_description: 'O projeto que reuniu 15 padarias de Curitiba em 2026 agora se transforma em uma plataforma permanente sobre a cultura do pão e as histórias de quem assa na capital paranaense.',
  author: 'Curadoria CuritiPão',
  datePublished: '2026-11-01',
  image: '/assets/photos/curitipao-108 (1).jpg',
  image_alt: 'Pães e fornos de Curitiba',
  image_width: 1600,
  image_height: 1068
};

const publishedArticles = articles
  .filter(a => isArticlePublished(a))
  .map((a, idx) => ({ a, idx, ts: getPublishTimestamp(a) }))
  .sort((x, y) => (y.ts - x.ts) || (x.idx - y.idx))
  .map(x => x.a);

const allPublishedBlogEntries = [
  ...publishedArticles.map((a, idx) => ({ a, idx, ts: getPublishTimestamp(a) })),
  { a: inauguralArticle, idx: publishedArticles.length, ts: getPublishTimestamp(inauguralArticle) }
]
  .sort((x, y) => (y.ts - x.ts) || (x.idx - y.idx))
  .map(x => x.a);

const site = 'https://curitipao.com.br';
const invitationArticle = '/blog/indicar-cadastrar-padaria-curitipao/';
const invitationLabel = 'Apresente sua padaria ao CuritiPão';
const htmlEntities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escapeHtml = value => String(value).replace(/[&<>"']/g, char => htmlEntities[char]);
const resolveAssetPath = value => (String(value || '').startsWith('/') ? value : '/assets/photos/blog/' + value);
const coverPath = article => resolveAssetPath(article.image);
const blogUrls = publishedArticles.map(article => site + article.slug_suggested);

function invitation(href, copy) {
  return `<aside class="roteiro-how-to-use blog-invitation">
    <p>${escapeHtml(copy)}</p>
    <a class="btn btn-primary" href="${href}">${invitationLabel}</a>
  </aside>`;
}

function renderBlogCards() {
  return allPublishedBlogEntries.map(article => {
    const mediaStyle = article.card_aspect ? ` style="aspect-ratio: ${escapeHtml(article.card_aspect)};"` : '';
    const cardImgPos = article.card_position || article.cover_position;
    const imgStyle = cardImgPos ? ` style="object-position: ${escapeHtml(cardImgPos)};"` : '';
    return `
    <article class="card-editorial blog-card" data-title="${escapeHtml(article.title)}" data-summary="${escapeHtml(article.meta_description)}" data-category="${escapeHtml(article.category)}">
      <div class="card-media"${mediaStyle}><img src="${coverPath(article)}" alt="${escapeHtml(article.image_alt)}" width="${article.image_width}" height="${article.image_height}"${imgStyle} loading="lazy"></div>
      <div class="card-body">
        <span class="card-tag">${escapeHtml(article.category)}</span>
        <h3 class="card-title"><a href="${article.slug_suggested}">${escapeHtml(article.title)}</a></h3>
        <p class="card-desc">${escapeHtml(article.meta_description)}</p>
        <div class="card-footer"><a href="${article.slug_suggested}" class="btn btn-secondary" aria-label="${escapeHtml('Ler artigo: ' + article.title)}">Ler artigo &rarr;</a></div>
      </div>
    </article>`;
  }).join('\n');
}

function renderBody(article) {
  if (article.custom_body === 'natal_requinte') {
    return getNatalRequinteBodyHtml();
  }
  if (article.custom_body === 'pandoro') {
    return getPandoroBodyHtml();
  }
  if (article.custom_body === 'diferencas_natal') {
    return getDiferencasNatalBodyHtml();
  }
  if (article.custom_body === 'calendario_2027') {
    return getCalendario2027BodyHtml();
  }
  if (article.custom_body === 'marketing_padarias') {
    return getMarketingPadariasBodyHtml();
  }
  if (article.custom_body === 'instagram_padarias') {
    return getInstagramPadariasBodyHtml();
  }
  if (article.custom_body === 'melhores_panetones_2026') {
    return getMelhoresPanetones2026BodyHtml();
  }
  const [intro, ...sections] = article.body_markdown.split(/(?=^## )/m);
  const callout = article.slug_suggested === invitationArticle
    ? invitation('/contato/', 'Você tem uma padaria em Curitiba? Conte à nossa equipe a história da sua casa e quais são as suas especialidades.')
    : '';
  return markdown.render(intro) + callout + markdown.render(sections.join(''));
}

function renderSeriesNav(article) {
  if (article.series !== 'Histórias do pão') return '';
  const seriesArticles = [
    { slug: '/blog/como-surgiu-o-pao/', title: 'Como surgiu o pão? Uma história que começou antes da agricultura' },
    { slug: '/blog/pao-islandia-calor-da-terra/', title: 'O pão que assa debaixo da terra: conheça uma tradição da Islândia' },
    { slug: '/blog/lavash-pao-tradicional-armenia/', title: 'Lavash: o pão fininho que carrega uma tradição da Armênia' },
    { slug: '/blog/shokupan-pao-japones/', title: 'Shokupan: conheça o pão japonês de miolo macio' },
    { slug: '/blog/origem-do-panetone/', title: 'Qual é a origem do panetone? História, tradição e lendas' },
    { slug: '/blog/pandoro-pao-de-natal-italiano/', title: 'Pandoro: o pão de Natal italiano que não leva frutas cristalizadas' },
    { slug: '/blog/historia-da-baguete-francesa/', title: 'Baguete francesa: a história do pão que virou símbolo da França' },
    { slug: '/blog/pumpernickel-pao-alemao/', title: 'Pumpernickel: conheça o pão alemão de preparo prolongado' }
  ];
  const items = seriesArticles
    .filter(item => item.slug !== article.slug_suggested)
    .map(item => `<li><a href="${item.slug}"><strong>${escapeHtml(item.title)}</strong></a></li>`)
    .join('');

  return `
    <nav class="series-nav" aria-label="Série Histórias do pão" style="margin: 36px 0; padding: 24px; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-md);">
      <span class="badge badge-gold" style="margin-bottom: 8px; display: inline-block;">Série editorial</span>
      <h2 style="font-size: 1.25rem; margin: 4px 0 12px; color: var(--color-text);">Continue na série Histórias do pão</h2>
      <ul style="margin: 0; padding-left: 20px; line-height: 1.8;">
        ${items}
      </ul>
    </nav>`;
}

function writeBlogArticles(wrapPage) {
  for (const article of publishedArticles) {
    const title = escapeHtml(article.title);
    const coverUrl = site + coverPath(article);
    const ogImage = article.share_image ? site + resolveAssetPath(article.share_image) : coverUrl;
    const authorName = article.author || 'Curadoria CuritiPão';
    const related = article.related_articles.map(link =>
      `<li><a href="${escapeHtml(link.url)}">${escapeHtml(link.title)}</a></li>`
    ).join('');

    const subtitleHtml = article.subtitle
      ? `\n          <p class="lead article-lead">${escapeHtml(article.subtitle)}</p>`
      : '';

    const bylineDateHtml = article.display_date
      ? ` <span aria-hidden="true">•</span> <time datetime="${escapeHtml(article.datePublished)}">${escapeHtml(article.display_date)}</time>`
      : '';

    const hasCaptionContent = Boolean(article.image_credit || article.image_caption);
    const captionHtml = hasCaptionContent
      ? `\n              <figcaption class="roteiro-bakery-caption">
                ${article.image_credit ? `<em>${escapeHtml(article.image_credit)}</em>` : ''}
                ${article.image_caption ? `<span>${escapeHtml(article.image_caption)}</span>` : ''}
              </figcaption>`
      : '';

    const coverImgStyle = (article.cover_aspect || article.cover_position)
      ? ` style="${article.cover_aspect ? `aspect-ratio: ${escapeHtml(article.cover_aspect)};` : ''}${article.cover_position ? ` object-position: ${escapeHtml(article.cover_position)};` : ''}"`
      : '';

    const coverFigureClass = article.cover_aspect
      ? 'roteiro-bakery-figure article-cover-figure'
      : 'roteiro-bakery-figure';

    const content = `
      <section class="page-intro-header">
        <div class="container roteiro-article-container">
          <nav class="breadcrumbs" aria-label="Trilha de navegação">
            <a href="/">Início</a><span class="sep">/</span>
            <a href="/blog/">Blog</a><span class="sep">/</span>
            <span aria-current="page">${escapeHtml(article.category)}</span>
          </nav>
          <span class="badge badge-gold">${escapeHtml(article.category)}</span>
          <h1>${title}</h1>${subtitleHtml}
          <p class="article-byline">Por <strong>${escapeHtml(authorName)}</strong>${bylineDateHtml}</p>
        </div>
      </section>
      <section class="section">
        <div class="container roteiro-article-container">
          <article class="blog-article-body">
            <figure class="${coverFigureClass}">
              <img class="roteiro-bakery-img" src="${coverPath(article)}" alt="${escapeHtml(article.image_alt)}" width="${article.image_width}" height="${article.image_height}"${coverImgStyle} fetchpriority="high">${captionHtml}
            </figure>
            ${renderBody(article)}
            ${renderSeriesNav(article)}
            <nav class="article-related-nav" aria-label="Artigos relacionados">
              <h2>Leia também</h2>
              <ul>${related}</ul>
            </nav>
          </article>
        </div>
      </section>`;

    const ogImageWidth = String(article.share_width || 1200);
    const ogImageHeight = String(article.share_height || (article.share_image ? 630 : 675));
    const ogImageType = article.share_type || (article.share_image ? 'image/jpeg' : 'image/webp');
    const ogImageAlt = escapeHtml(article.image_alt);

    const blogPostingSchema = {
      '@type': 'BlogPosting',
      'headline': article.title,
      'description': article.meta_description,
      'image': ogImage,
      'datePublished': article.datePublished || '2026-11-04',
      ...(article.omit_date_modified ? {} : { 'dateModified': article.dateModified || '2026-11-25' }),
      'author': { '@type': 'Organization', 'name': authorName, 'url': site },
      'publisher': {
        '@type': 'Organization',
        'name': 'CuritiPão',
        'url': site,
        'logo': {
          '@type': 'ImageObject',
          'url': site + '/assets/logos/curitipao-logo.png'
        }
      },
      'mainEntityOfPage': site + article.slug_suggested
    };

    const schemaJson = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'BreadcrumbList',
          'itemListElement': [
            { '@type': 'ListItem', 'position': 1, 'name': 'Início', 'item': site + '/' },
            { '@type': 'ListItem', 'position': 2, 'name': 'Blog', 'item': site + '/blog/' },
            { '@type': 'ListItem', 'position': 3, 'name': article.category, 'item': site + '/blog/' },
            { '@type': 'ListItem', 'position': 4, 'name': article.title, 'item': site + article.slug_suggested }
          ]
        },
        blogPostingSchema
      ]
    };

    const html = wrapPage({
      title: escapeHtml(article.seo_title),
      description: escapeHtml(article.meta_description),
      canonical: article.slug_suggested,
      activeRoute: '/blog/',
      ogType: 'article',
      ogImage,
      ogImageWidth,
      ogImageHeight,
      ogImageType,
      ogImageAlt,
      content,
      schemaJson
    });
    const output = path.resolve('.' + article.slug_suggested, 'index.html');
    fs.mkdirSync(path.dirname(output), { recursive: true });
    fs.writeFileSync(output, html.replace(/[ \t]+$/gm, ''), 'utf8');
  }
  console.log(`Generated ${publishedArticles.length} blog articles.`);
}

function renderHomeLatestBlogCard() {
  const latest = allPublishedBlogEntries[0];
  if (!latest) return '';
  return `
      <div style="max-width: 800px; margin: 0 auto;">
        <article class="card-editorial" style="flex-direction: row; flex-wrap: wrap;">
          <div class="card-media" style="flex: 1 1 260px; min-width: 0; min-height: 240px;">
            <img src="${coverPath(latest)}" alt="${escapeHtml(latest.image_alt)}" loading="lazy">
          </div>
          <div class="card-body" style="flex: 1 1 260px; min-width: 0;">
            <span class="card-tag">${escapeHtml(latest.category)}</span>
            <h3 class="card-title">
              <a href="${latest.slug_suggested}">${escapeHtml(latest.title)}</a>
            </h3>
            <p class="card-desc">
              ${escapeHtml(latest.meta_description)}
            </p>
            <div class="card-footer">
              <span style="color: var(--color-text-light);">Por ${escapeHtml(latest.author || 'Curadoria CuritiPão')}</span>
              <a href="${latest.slug_suggested}" class="btn btn-secondary" style="padding: 6px 14px; font-size: 0.85rem;">Ler matéria completa</a>
            </div>
          </div>
        </article>
      </div>`;
}

module.exports = { renderBlogCards, renderHomeLatestBlogCard, writeBlogArticles, blogUrls, invitation, invitationArticle, publishedArticles, allPublishedBlogEntries, isArticlePublished };
