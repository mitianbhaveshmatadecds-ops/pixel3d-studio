// Only the existing loopback demo uses this isolated, per-tab simulation.
(() => {
  const customer = window.pixel3dCustomer;
  if (!customer?.demo || !['localhost','127.0.0.1','[::1]'].includes(location.hostname)) return;
  const key = 'pixel3d-demo-invites-v1';
  function data() {
    return JSON.parse(sessionStorage.getItem(key) || '{"codes":{},"links":[]}');
  }
  function save(s) { sessionStorage.setItem(key, JSON.stringify(s)); }
  function summary(email) {
    const s = data();
    if (!s.codes[email]) {
      s.codes[email] = 'PX-' + crypto.randomUUID().replaceAll('-','').slice(0,10).toUpperCase();
      save(s);
    }
    const links = s.links.filter(l => l.owner === email && !l.used);
    return {code:s.codes[email], available:links.filter(l=>l.paid).length, pending:links.filter(l=>!l.paid).length,
      first_order:customer.demoOrders(email).length === 0};
  }
  function place(email, order, code) {
    if (customer.demoOrders(email).some(o=>o.id===order.id)) return;
    const s = data();
    const owner = code && Object.keys(s.codes).find(id=>s.codes[id]===code);
    if (code && (!owner || owner===email || !summary(email).first_order)) throw Error('referral_unavailable');
    const reward = s.links.find(l=>l.owner===email && l.paid && !l.used);
    if (Boolean(reward)!==Boolean(order.discount_amount)) throw Error('checkout_price_changed');
    if (reward) reward.used=order.id;
    if (owner) s.links.push({owner,buyer:email,id:order.id,paid:false});
    customer.demoOrders(email, order);
    save(s);
  }
  function advance(email, id) {
    const s = data();
    const row = s.links.find(l=>l.id===id && email===l.buyer);
    if (!row || customer.demoSession()!==email) return;
    row.paid = true;
    save(s);
  }
  window.pixel3dDemoRewards=Object.freeze({summary,place,advance});
})();
