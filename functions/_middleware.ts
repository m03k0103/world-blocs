import { isSocialCrawler, resolveDynamicOgp } from './ogpMeta';

interface PagesContext {
  request: Request;
  next: () => Promise<Response>;
}

interface RewriteElement {
  setAttribute: (name: string, value: string) => void;
  setInnerContent: (content: string) => void;
}

declare class HTMLRewriter {
  on(selector: string, handlers: { element: (el: RewriteElement) => void }): HTMLRewriter;
  transform(response: Response): Response;
}

const STATIC_EXT_PATTERN =
  /\.(?:js|mjs|css|png|jpg|jpeg|gif|webp|svg|ico|json|woff2?|ttf|map|txt|xml)$/i;

/**
 * *.pages.dev プレビュードメインへの検索インデックスを防止する。
 * 独自ドメイン (blocs.sibw.dev) には X-Robots-Tag を付与しない。
 */
function withPagesDevNoIndex(response: Response, hostname: string): Response {
  if (!hostname.toLowerCase().endsWith('.pages.dev')) {
    return response;
  }
  const headers = new Headers(response.headers);
  headers.set('X-Robots-Tag', 'noindex, nofollow');
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export async function onRequest(context: PagesContext): Promise<Response> {
  const { request } = context;
  const url = new URL(request.url);

  if (STATIC_EXT_PATTERN.test(url.pathname)) {
    const res = await context.next();
    return withPagesDevNoIndex(res, url.hostname);
  }

  const response = await context.next();
  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('text/html')) {
    return withPagesDevNoIndex(response, url.hostname);
  }

  const userAgent = request.headers.get('user-agent');
  const forceOgp = url.searchParams.get('ogp') === '1';
  const ogp = resolveDynamicOgp(url);

  // SNSクローラ、または動的パラメータ/パス付きアクセス時にメタタグを書き換える
  if (!isSocialCrawler(userAgent) && !forceOgp && ogp.isDefault) {
    return withPagesDevNoIndex(response, url.hostname);
  }

  const imageUrl = `${url.origin}/ogp.png`;

  const transformed = new HTMLRewriter()
    .on('title', {
      element(el) {
        el.setInnerContent(ogp.title);
      },
    })
    .on('meta[name="description"]', {
      element(el) {
        el.setAttribute('content', ogp.description);
      },
    })
    .on('link[rel="canonical"]', {
      element(el) {
        el.setAttribute('href', ogp.canonicalUrl);
      },
    })
    .on('meta[property="og:title"]', {
      element(el) {
        el.setAttribute('content', ogp.title);
      },
    })
    .on('meta[property="og:description"]', {
      element(el) {
        el.setAttribute('content', ogp.description);
      },
    })
    .on('meta[property="og:url"]', {
      element(el) {
        el.setAttribute('content', ogp.canonicalUrl);
      },
    })
    .on('meta[property="og:image"]', {
      element(el) {
        el.setAttribute('content', imageUrl);
      },
    })
    .on('meta[name="twitter:title"]', {
      element(el) {
        el.setAttribute('content', ogp.title);
      },
    })
    .on('meta[name="twitter:description"]', {
      element(el) {
        el.setAttribute('content', ogp.description);
      },
    })
    .on('meta[name="twitter:image"]', {
      element(el) {
        el.setAttribute('content', imageUrl);
      },
    })
    .transform(response);

  return withPagesDevNoIndex(transformed, url.hostname);
}
