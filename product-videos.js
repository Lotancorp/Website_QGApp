(function (root) {
  'use strict';
  function source(value) {
    try {
      const u = new URL(String(value).trim());
      if (u.protocol !== 'https:' || u.username || u.password || u.port) return null;
      const host = u.hostname.toLowerCase();
      let provider, id;
      if (['youtu.be', 'www.youtu.be'].includes(host)) {
        provider = 'youtube'; id = u.pathname.split('/')[1];
      } else if (['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtube-nocookie.com', 'www.youtube-nocookie.com'].includes(host)) {
        provider = 'youtube';
        const parts = u.pathname.split('/').filter(Boolean);
        id = u.pathname === '/watch' ? u.searchParams.get('v') : parts.length === 2 && ['embed', 'shorts', 'live'].includes(parts[0]) ? parts[1] : '';
      } else if (host === 'drive.google.com') {
        provider = 'drive';
        const match = u.pathname.match(/^\/file\/d\/([\w-]+)(?:\/(?:view|preview|edit))?\/?$/);
        id = match ? match[1] : ['/open', '/uc'].includes(u.pathname) ? u.searchParams.get('id') : '';
      } else return null;
      if (!(provider === 'youtube' ? /^[A-Za-z0-9_-]{11}$/ : /^[A-Za-z0-9_-]{10,}$/).test(id || '')) return null;
      const resource = provider === 'drive' && u.searchParams.get('resourcekey') ? '?resourcekey=' + encodeURIComponent(u.searchParams.get('resourcekey')) : '';
      return {
        provider, id,
        url: provider === 'youtube' ? `https://www.youtube.com/watch?v=${id}` : `https://drive.google.com/file/d/${id}/view${resource}`,
        embed: provider === 'youtube' ? `https://www.youtube.com/embed/${id}?rel=0` : `https://drive.google.com/file/d/${id}/preview${resource}`,
        thumb: provider === 'youtube' ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : ''
      };
    } catch (_) { return null; }
  }
  function list(product) {
    let values = Array.isArray(product.videos) ? product.videos : product.youtube;
    if (!Array.isArray(values)) values = values ? [values] : [];
    const seen = new Set();
    return values.flatMap(value => {
      const object = value && typeof value === 'object';
      const parsed = source(object ? value.url : value);
      if (!parsed) return [];
      const key = parsed.provider + ':' + parsed.id;
      if (seen.has(key)) return [];
      seen.add(key);
      return [{...parsed, title: object && typeof value.title === 'string' ? value.title.trim() : ''}];
    });
  }
  const api = {source, list};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.QGProductVideos = api;
})(typeof window !== 'undefined' ? window : globalThis);
