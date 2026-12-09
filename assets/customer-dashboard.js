(() => {
  'use strict';

  const customer = window.pixel3dCustomer;
  const byId = (id) => document.getElementById('dashboard-' + id);
  const loading = byId('loading');
  const authGate = byId('auth');
  const account = byId('account');
  const ordersList = byId('orders');
  const empty = byId('empty');
  const errorPanel = byId('error');
  const liveStatus = byId('status');
  const refreshButton = byId('refresh');
  const signOutButton = byId('signout');
  const date = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
  const states = {
    new: ['Request received', 'pending'],
    contacted: ['In discussion', 'active'],
    approved: ['Approved', 'active'],
    completed: ['Completed', 'completed'],
    rejected: ['Closed', 'cancelled'],
    cancelled: ['Cancelled', 'cancelled']
  };
  const sampleOrders = [
    { id: 'DEMO-1003', created_at: '2026-12-07T08:30:00Z', service: 'Business', status: 'approved',
      total_amount: 12000, verified_paid_amount: 6000, payment_percent: 50, order_intent: 'pay_now' },
    { id: 'DEMO-1002', created_at: '2026-12-02T08:30:00Z', service: 'Premium', status: 'new',
      total_amount: 20000, verified_paid_amount: 0, payment_percent: 50, order_intent: 'free_demo' },
    { id: 'DEMO-1001', created_at: '2026-11-18T08:30:00Z', service: 'Starter', status: 'completed',
      total_amount: 6000, verified_paid_amount: 6000, payment_percent: 100, order_intent: 'pay_now' }
  ];

  let client;
  let busy = false;
  let user;
  let disposed = false;

  document.querySelectorAll('[data-dashboard-login], [data-dashboard-route]').forEach((link) => {
    link.href = customer.route(link.getAttribute('href'));
  });

  function node(tag, text, className) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
  }

  function renderOrder(order) {
    const amount = Number(order.total_amount);
    const paid = Number(order.verified_paid_amount);
    const price = currency.format(amount);
    const [status, orderState] = Object.hasOwn(states, order.status) ? states[order.status] : ['Status pending', 'pending'];
    let payment = ['Payment pending', 'unpaid'];
    if (amount > 0 && paid >= amount) payment = ['Paid and verified', 'paid'];
    else if (paid > 0) payment = ['Part payment verified', 'verified'];
    else if (order.order_intent === 'free_demo') payment = ['Pay after demo', 'pending'];

    const card = node('article', '', 'dashboard-order');
    const heading = node('div', '', 'dashboard-order-heading');
    const info = node('div');
    info.append(
      node('p', 'Order ' + String(order.id).slice(0, 13).toUpperCase(), 'dashboard-order-label'),
      node('h3', order.service + ' website')
    );
    const badges = node('div', '', 'dashboard-order-badges');
    for (const [label, state] of [[status, orderState], payment]) {
      const badge = node('span', label, 'dashboard-order-badge');
      badge.dataset.state = state;
      badges.append(badge);
    }
    heading.append(info, badges);
    const details = node('dl', '', 'dashboard-order-details');
    const timestamp = new Date(order.created_at);
    const fields = [
      ['Requested', Number.isNaN(timestamp.getTime()) ? '—' : date.format(timestamp)],
      ['Payment plan', order.payment_percent === 50 ? '50% advance' : 'Full payment'],
      ['Package price', price],
      ['Verified paid', currency.format(paid)],
      ['Remaining at package price', currency.format(Math.max(0, amount - paid))]
    ];
    for (const [label, value] of fields) {
      const field = node('div');
      field.append(node('dt', label), node('dd', value));
      details.append(field);
    }
    const support = node('a', 'Ask about this order', 'dashboard-order-label');
    support.href = 'https://wa.me/918800002250?text=' + encodeURIComponent('Hi, I need help with Pixel3D Studio order ' + order.id + '.');
    support.target = '_blank';
    support.rel = 'noopener';
    card.append(heading, details, support);
    return card;
  }

  function render(orders) {
    ordersList.replaceChildren(...orders.map(renderOrder));
    empty.hidden = orders.length !== 0;
    byId('orders-count').textContent = String(orders.length);
    byId('active-count').textContent = String(orders.filter((order) => !['completed', 'rejected', 'cancelled'].includes(order.status)).length);
    byId('paid-total').textContent = currency.format(orders.reduce((sum, order) => sum + Number(order.verified_paid_amount), 0));
  }

  function clearAccount() {
    user = undefined;
    byId('name').textContent = '';
    byId('email').textContent = '';
    byId('arrival').hidden = true;
    render([]);
    account.hidden = true;
    authGate.hidden = false;
    loading.hidden = true;
    errorPanel.hidden = true;
  }

  async function refresh() {
    if (busy || !user) return;
    busy = true;
    refreshButton.disabled = true;
    errorPanel.hidden = true;
    try {
      let orders;
      if (customer.demo) {
        orders = [...customer.demoOrders(user.email), ...sampleOrders];
      } else {
        const { data, error } = await client.rpc('list_pixel3d_customer_orders');
        if (error || !Array.isArray(data)) throw new Error('Dashboard unavailable');
        orders = data;
      }
      if (user && !disposed) {
        render(orders);
        liveStatus.textContent = 'Orders updated.';
      }
    } catch {
      if (user && !disposed) {
        errorPanel.textContent = 'Couldn’t load your orders. Try refreshing.';
        errorPanel.hidden = false;
        empty.hidden = true;
      }
    } finally {
      busy = false;
      refreshButton.disabled = false;
    }
  }

  refreshButton.addEventListener('click', () => void refresh());
  signOutButton.addEventListener('click', async () => {
    signOutButton.disabled = true;
    try {
      if (customer.demo) customer.demoSession('');
      else {
        const { error } = await client.auth.signOut({ scope: 'local' });
        if (error) throw error;
      }
      clearAccount();
      liveStatus.textContent = 'You’re signed out.';
    } catch {
      liveStatus.textContent = 'Couldn’t sign out. Try again.';
    } finally {
      signOutButton.disabled = false;
    }
  });

  async function start() {
    try {
      if (customer.demo) {
        const email = customer.demoSession();
        const preview = new URLSearchParams(location.search).get('preview') === '1';
        if (email || preview) user = { email: email || 'customer@example.com', user_metadata: { full_name: 'Demo Customer' } };
        byId('demo').hidden = false;
      } else {
        client = await customer.getClient();
        const { data, error } = await client.auth.getSession();
        if (error) throw error;
        if (data.session) {
          const verified = await client.auth.getUser();
          if (verified.error) throw verified.error;
          user = verified.data.user;
          client.auth.onAuthStateChange((event) => {
            if (event === 'SIGNED_OUT') clearAccount();
          });
        }
      }
      if (!user?.email) {
        clearAccount();
        return;
      }
      const name = typeof user.user_metadata?.full_name === 'string' ? user.user_metadata.full_name.trim() : '';
      byId('name').textContent = name ? 'Welcome, ' + name + '.' : 'Welcome back.';
      byId('email').textContent = user.email;
      loading.hidden = true;
      account.hidden = false;
      const notice = byId('arrival');
      if (location.hash === '#account-created') notice.textContent = 'Your account is ready. You’re signed in.';
      if (location.hash === '#existing-account') notice.textContent = 'This email already has an account. You’re signed in to it.';
      if (notice.textContent) {
        notice.hidden = false;
        history.replaceState(history.state, '', location.pathname + location.search);
      }
      await refresh();
    } catch {
      clearAccount();
      liveStatus.textContent = 'Couldn’t load your session. Please try signing in again.';
    }
  }
  window.addEventListener('pagehide', (event) => { disposed = !event.persisted; });
  void start();
})();
