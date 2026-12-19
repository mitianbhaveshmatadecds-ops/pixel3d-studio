(() => {
  'use strict';
  // Public information only. Keep verification evidence and contact details offline.
  // Work: {name, url, approved:true, verified:true}. Reviews: {quote, credit, approved:true, verified:true}.
  const projects = [];
  const reviews = [];
  function publish(id, entries, create) {
    const parent = document.getElementById(id);
    for (const item of entries) {
      if (item.approved !== true || item.verified !== true) continue;
      const card = create(item);
      if (card) parent.append(card);
    }
    parent.hidden = !parent.childElementCount;
  }
  publish('client-work', projects, item => {
    let url;
    try { url = new URL(item.url); } catch { return; }
    if (url.protocol !== 'https:' || !item.name || url.username || url.password) return;
    const link = document.createElement('a');
    link.href = url.href;
    link.rel = 'noopener noreferrer';
    link.target = '_blank';
    link.textContent = item.name + ' ↗';
    return link;
  });
  publish('review-list', reviews, item => {
    if (!item.quote || !item.credit) return;
    const quote = document.createElement('blockquote');
    const by = document.createElement('cite');
    quote.textContent = item.quote;
    by.textContent = item.credit;
    quote.append(by);
    return quote;
  });
})();
