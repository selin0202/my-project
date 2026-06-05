const axios = require('axios');
const cheerio = require('cheerio');

const BASE_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7',
  'Accept-Language': 'ko-KR,ko;q=0.9,en-US;q=0.8,en;q=0.7',
  'Accept-Encoding': 'gzip, deflate, br',
  'Cache-Control': 'no-cache',
  'Pragma': 'no-cache',
  'Sec-Ch-Ua': '"Chromium";v="124", "Google Chrome";v="124", "Not-A.Brand";v="99"',
  'Sec-Ch-Ua-Mobile': '?0',
  'Sec-Ch-Ua-Platform': '"Windows"',
  'Sec-Fetch-Dest': 'document',
  'Sec-Fetch-Mode': 'navigate',
  'Sec-Fetch-Site': 'none',
  'Sec-Fetch-User': '?1',
  'Upgrade-Insecure-Requests': '1',
  'Connection': 'keep-alive',
};

async function crawlProduct(url) {
  const hostname = new URL(url).hostname;

  const headers = { ...BASE_HEADERS };
  // Referer를 같은 사이트로 설정하면 차단 확률이 크게 낮아짐
  const origin = new URL(url).origin;
  headers['Referer'] = origin + '/';

  const response = await axios.get(url, {
    headers,
    timeout: 20000,
    maxRedirects: 5,
    // 모든 상태 코드를 허용해서 에러 대신 직접 처리
    validateStatus: () => true,
  });

  // 봇 차단 감지
  if (response.status === 403 || response.status === 429) {
    throw new Error(`사이트 접근 차단됨 (HTTP ${response.status}). 도매꾹이 봇 접근을 차단했습니다. 잠시 후 다시 시도해주세요.`);
  }
  if (response.status === 503) {
    throw new Error(`서비스 일시 불가 (HTTP 503). Cloudflare 챌린지 페이지일 수 있습니다.`);
  }
  if (response.status >= 400) {
    throw new Error(`페이지 로드 실패 (HTTP ${response.status})`);
  }

  const $ = cheerio.load(response.data);

  // 봇 차단 페이지 내용으로 감지 (상태코드가 200이어도 차단 가능)
  const pageTitle = $('title').text().toLowerCase();
  if (
    pageTitle.includes('access denied') ||
    pageTitle.includes('captcha') ||
    pageTitle.includes('robot') ||
    pageTitle.includes('차단')
  ) {
    throw new Error('봇 차단 페이지가 반환됨. 도매꾹이 자동화된 접근을 감지했습니다.');
  }

  if (hostname.includes('aliexpress')) return crawlAliExpress($, url);
  if (hostname.includes('1688')) return crawl1688($, url);
  if (hostname.includes('domaekkuk')) return crawlDomaekkuk($, url);

  return crawlGeneric($, url);
}

function crawlDomaekkuk($, url) {
  // 도매꾹 상품 페이지 전용 셀렉터
  const title =
    $('h3.goods_name').text().trim() ||
    $('#goods_name').text().trim() ||
    $('.goods_view_top h3').text().trim() ||
    $('meta[property="og:title"]').attr('content') ||
    $('h1').first().text().trim() ||
    '';

  // 도매꾹 가격 구조: "원" 단위 숫자
  let price = null;
  const priceSelectors = [
    '.price_wrap .price',
    '.goods_price .price',
    '#goods_price',
    '.sell_price',
    '[class*="price"]',
  ];
  for (const sel of priceSelectors) {
    const text = $(sel).first().text().trim();
    const match = text.match(/[\d,]+/);
    if (match) {
      const num = parseInt(match[0].replace(/,/g, ''), 10);
      if (num > 0 && num < 100000000) {
        price = num;
        break;
      }
    }
  }

  // 대표 이미지
  const mainImage =
    $('#goods_img img').first().attr('src') ||
    $('.goods_img img').first().attr('src') ||
    $('meta[property="og:image"]').attr('content') ||
    $('img[id*="main"], img[class*="main"]').first().attr('src') ||
    '';

  const images = [];
  if (mainImage) images.push(normalizeUrl(mainImage, url));

  // 썸네일 목록
  $('.goods_img_list img, .thumbnail_list img').each((_, el) => {
    const src = $(el).attr('src') || $(el).attr('data-src');
    if (src) {
      const normalized = normalizeUrl(src, url);
      if (normalized && !images.includes(normalized) && images.length < 5) {
        images.push(normalized);
      }
    }
  });

  const description =
    $('meta[name="description"]').attr('content') ||
    $('meta[property="og:description"]').attr('content') ||
    $('.goods_view_desc').text().trim().slice(0, 500) ||
    '';

  // 카테고리 (breadcrumb)
  const categoryParts = [];
  $('.location_area a, .breadcrumb a, .category_path a').each((_, el) => {
    const text = $(el).text().trim();
    if (text && text !== '홈' && text !== 'HOME') categoryParts.push(text);
  });
  const category = categoryParts.slice(-2).join(' > ');

  return { title, price, images, description, category, sourceUrl: url };
}

function crawlGeneric($, url) {
  const title =
    $('h1').first().text().trim() ||
    $('meta[property="og:title"]').attr('content') ||
    $('title').text().trim() ||
    '';

  const price = extractPrice($);

  const mainImage =
    $('meta[property="og:image"]').attr('content') ||
    $('img[id*="main"], img[class*="main"], img[id*="product"], img[class*="product"]').first().attr('src') ||
    $('img').first().attr('src') ||
    '';

  const images = [];
  if (mainImage) images.push(normalizeUrl(mainImage, url));
  $('img[src]').each((_, el) => {
    const src = $(el).attr('src');
    if (src && src !== mainImage && isProductImage(src)) {
      const normalized = normalizeUrl(src, url);
      if (normalized && !images.includes(normalized) && images.length < 5) {
        images.push(normalized);
      }
    }
  });

  const description =
    $('meta[name="description"]').attr('content') ||
    $('meta[property="og:description"]').attr('content') ||
    $('[class*="detail"], [class*="desc"], [id*="detail"], [id*="desc"]').first().text().trim().slice(0, 500) ||
    '';

  const category = extractCategory($);

  return { title, price, images, description, category, sourceUrl: url };
}

function crawlAliExpress($, url) {
  const data = crawlGeneric($, url);
  const scriptText = $('script').text();
  const priceMatch = scriptText.match(/"salePrice":\{"value":"([\d.]+)"/);
  if (priceMatch) data.price = Math.ceil(parseFloat(priceMatch[1]) * 1400);
  return data;
}

function crawl1688($, url) {
  return crawlGeneric($, url);
}

function extractPrice($) {
  const priceSelectors = [
    '[class*="price"]',
    '[id*="price"]',
    '[class*="sale"]',
    '.cost',
    '#cost',
  ];

  for (const sel of priceSelectors) {
    const text = $(sel).first().text().trim();
    const match = text.match(/[\d,]+/);
    if (match) {
      const num = parseInt(match[0].replace(/,/g, ''), 10);
      if (num > 0 && num < 100000000) return num;
    }
  }
  return null;
}

function extractCategory($) {
  const breadcrumb = $('[class*="breadcrumb"], [id*="breadcrumb"], nav[aria-label*="breadcrumb"]');
  if (breadcrumb.length) {
    const parts = [];
    breadcrumb.find('a, span, li').each((_, el) => {
      const text = cheerio.load(el)('*').text().trim();
      if (text && text !== '>' && text !== '/' && text !== 'HOME' && text !== '홈') {
        parts.push(text);
      }
    });
    if (parts.length > 0) return parts.slice(-2).join(' > ');
  }
  return '';
}

function isProductImage(src) {
  const lower = src.toLowerCase();
  if (lower.includes('logo') || lower.includes('icon') || lower.includes('banner')) return false;
  if (lower.endsWith('.svg') || lower.endsWith('.gif')) return false;
  return lower.includes('product') || lower.includes('item') || lower.includes('goods') || lower.match(/\.(jpg|jpeg|png|webp)/);
}

function normalizeUrl(src, baseUrl) {
  if (!src) return null;
  if (src.startsWith('http')) return src;
  if (src.startsWith('//')) return 'https:' + src;
  try {
    return new URL(src, baseUrl).href;
  } catch {
    return null;
  }
}

module.exports = { crawlProduct };
