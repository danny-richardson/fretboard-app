import * as cheerio from 'cheerio';

const USER_AGENT =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

export async function fetchTabContent(rawUrl: string): Promise<{ content: string; source: string }> {
  const url = new URL(rawUrl);
  const source = url.hostname.replace(/^www\./, '');

  const res = await fetch(rawUrl, {
    headers: {
      'User-Agent': USER_AGENT,
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.5',
    },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch tab URL: ${res.status} ${res.statusText}`);
  }

  const html = await res.text();
  const $ = cheerio.load(html);

  // Ultimate Guitar — tab data embedded as JSON in js-store div
  if (source.includes('ultimate-guitar.com')) {
    const storeEl = $('div.js-store[data-content]');
    if (storeEl.length) {
      try {
        const data = JSON.parse(storeEl.attr('data-content') ?? '{}');
        const content: string =
          data?.store?.page?.data?.tab_view?.wiki_tab?.content ?? '';
        if (content) {
          // Strip [tab]/[/tab] wrapper tags but keep [ch]CHORD[/ch] and section headers
          const cleaned = content
            .replace(/\[tab\]/gi, '')
            .replace(/\[\/tab\]/gi, '')
            .trim();
          return { content: cleaned, source };
        }
      } catch {
        // fall through to generic extractor
      }
    }
  }

  // Generic fallback — try <pre> elements first, then class-name heuristics
  const preTexts: string[] = [];
  $('pre').each((_, el) => {
    const text = $(el).text().trim();
    if (text.length > 50) preTexts.push(text);
  });

  if (preTexts.length) {
    return { content: preTexts.join('\n\n'), source };
  }

  // Last resort: find divs/sections with tab-like class names
  const candidates: string[] = [];
  $('[class*="tab"], [class*="chord"], [class*="content"], [class*="lyrics"]').each((_, el) => {
    const text = $(el).text().trim();
    if (text.length > 100 && !candidates.includes(text)) {
      candidates.push(text);
    }
  });

  if (candidates.length) {
    return { content: candidates[0], source };
  }

  throw new Error('Could not extract tab content from this page. Try a different URL or site.');
}
