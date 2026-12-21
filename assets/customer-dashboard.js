(() => {
  'use strict';

  const customer = window.pixel3dCustomer;
  const preview = new URLSearchParams(location.search).get('preview') === '1';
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
  const rewardsPanel = byId('rewards');
  let rewardRequest = 0;
  const permissions = byId('permissions');
  const permissionList = byId('permissions-list');
  const permissionStatus = byId('permissions-status');
  const permissionDialog = byId('permission-dialog');
  let permissionRequest = 0;
  let selectedPermission;
  let withdrawing = false;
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

  function projectProgress(status) {
    // The API supplies the current status only. Mark one stage without inferring a history.
    const normal = ['new', 'contacted', 'approved', 'completed'];
    const ended = ['rejected', 'cancelled'].includes(status);
    const stages = ended ? ['new', status] : normal.includes(status) ? normal : [status];
    const section = node('div', '', 'project-progress');
    const caption = node('h4', 'Project progress');
    const list = node('ol');
    for (const key of stages) {
      const [label, state] = Object.hasOwn(states, key) ? states[key] : ['Status pending', 'pending'];
      const step = node('li', label);
      if (status === key) {
        step.setAttribute('aria-current', 'step');
        step.dataset.state = state;
      }
      list.append(step);
    }
    section.append(caption, list);
    return section;
  }

  function documentButton(order) {
    const button = node('button', 'Download pro forma PDF', 'dashboard-button dashboard-button-primary');
    button.type = 'button';
    const owner = user;
    button.addEventListener('click', () => {
      if (!owner || owner !== user || disposed || account.hidden || !button.isConnected) return;
      try {
        window.pixel3dOrderDocument.download(order, customer.demo);
      } catch {
        errorPanel.textContent = 'Couldn’t prepare your PDF. Refresh your orders and try again.';
        errorPanel.hidden = false;
      }
    });
    return button;
  }

  function renderOrder(order) {
    const amount = Number(order.total_amount);
    const paid = Number(order.verified_paid_amount);
    const price = currency.format(amount);
    // The RPC returns an already-discounted total. Never use a current reward to reprice an old order.
    const discount = Number.isSafeInteger(order.discount_amount) && order.discount_amount > 0
      ? order.discount_amount : 0;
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
      ...(discount ? [
        ['Original price', currency.format(amount + discount)],
        ['5% referral discount', currency.format(-discount), 'order-discount'],
        ['Net amount', price]
      ] : [['Package price', price]]),
      ['Verified paid', currency.format(paid)],
      [discount ? 'Remaining balance' : 'Remaining at package price', currency.format(Math.max(0, amount - paid))]
    ];
    for (const [label, value, className] of fields) {
      const field = node('div', '', className);
      field.append(node('dt', label), node('dd', value));
      details.append(field);
    }
    const actions = node('div', '', 'dashboard-order-actions');
    if (['new', 'contacted', 'approved', 'completed'].includes(order.status)) {
      actions.append(documentButton(order));
    }
    if (order.status === 'completed') {
      const review = node('a', 'Leave a review', 'dashboard-button dashboard-button-secondary');
      review.href = 'https://docs.google.com/forms/d/e/1FAIpQLSco8E2rV7oG68THCnPIv5wqGMVuSjpUgcycPOZLmRsHj-XaeA/viewform?usp=header';
      review.target = '_blank';
      review.rel = 'noopener noreferrer';
      actions.append(review);
    }
    const support = node('a', 'Ask about this order', 'dashboard-help-link');
    support.href = 'https://wa.me/918800002250?text=' + encodeURIComponent('Hi, I need help with Pixel3D Studio order ' + order.id + '.');
    support.target = '_blank';
    support.rel = 'noopener';
    actions.append(support);
    card.append(heading, projectProgress(order.status), details, actions);
    return card;
  }

  function render(orders) {
    ordersList.replaceChildren(...orders.map(renderOrder));
    empty.hidden = orders.length !== 0;
    byId('orders-count').textContent = String(orders.length);
    byId('active-count').textContent = String(orders.filter((order) => !['completed', 'rejected', 'cancelled'].includes(order.status)).length);
    byId('paid-total').textContent = currency.format(orders.reduce((sum, order) => sum + Number(order.verified_paid_amount), 0));
  }

  function hideRewards() {
    ++rewardRequest;
    rewardsPanel.hidden = true;
    byId('rewards-available').textContent = '';
    byId('rewards-pending').textContent = '';
  }

  async function refreshRewards(owner) {
    hideRewards();
    const request = rewardRequest;
    try {
      let summary;
      if (customer.demo) {
        if (customer.demoSession() !== owner.email) return;
        summary = window.pixel3dDemoRewards?.summary(owner.email);
      } else {
        const { data, error } = await client.rpc('get_pixel3d_referral_summary');
        if (error) return;
        summary = data;
      }
      if (disposed || user !== owner || request !== rewardRequest || !summary) return;
      if (![summary.available, summary.pending].every((n) => Number.isSafeInteger(n) && n >= 0)) return;
      byId('rewards-available').textContent = String(summary.available);
      byId('rewards-pending').textContent = String(summary.pending);
      rewardsPanel.hidden = false;
    } catch {
      // Older installations can still show orders without the optional rewards RPC.
    }
  }

  const purposes = { signup: 'Account signup', free_demo: 'Free demo request', pay_now: 'Pay now order' };
  const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
  const permissionTime = new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata'
  });

  function receiptTime(value) {
    if (typeof value !== 'string' || !Number.isFinite(Date.parse(value))) throw new Error('Invalid time');
    return permissionTime.format(new Date(value)) + ' IST';
  }

  function closePermission() {
    selectedPermission = undefined;
    if (permissionDialog.open) permissionDialog.close();
    byId('permission-summary').textContent = '';
  }

  function permissionRow(receipt, owner) {
    const { receipt_id, purpose, enquiry_id, granted_at, withdrawn_at, notice_version } = receipt;
    if (!uuid.test(receipt_id) || !Object.hasOwn(purposes, purpose) ||
        (purpose === 'signup' ? enquiry_id !== null : !uuid.test(enquiry_id)) ||
        typeof notice_version !== 'string' || !notice_version) throw new Error('Invalid receipt');
    const label = purposes[purpose] + (enquiry_id ? ' · ' + enquiry_id.slice(0, 13).toUpperCase() : '');
    const detail = 'Granted ' + receiptTime(granted_at) + ' · Notice ' + notice_version;
    const row = node('article', '', 'dashboard-permission');
    const info = node('div');
    info.append(node('h3', label), node('p', detail, 'dashboard-order-label'));
    row.append(info);
    if (withdrawn_at !== null) {
      row.append(node('p', 'Withdrawn ' + receiptTime(withdrawn_at), 'permission-withdrawn'));
    } else {
      const button = node('button', 'Withdraw permission', 'dashboard-button dashboard-button-secondary permission-withdraw');
      button.type = 'button';
      button.setAttribute('aria-label', 'Withdraw permission for ' + label);
      button.addEventListener('click', () => {
        if (customer.demo || disposed || user !== owner || withdrawing || !button.isConnected || permissionDialog.open) return;
        selectedPermission = { owner, receipt, row };
        byId('permission-summary').textContent = label + ' · ' + detail;
        permissionDialog.showModal();
      });
      row.append(button);
    }
    return row;
  }

  byId('permission-cancel').addEventListener('click', closePermission);
  permissionDialog.addEventListener('cancel', closePermission);
  byId('permission-confirm').addEventListener('click', async () => {
    if (customer.demo || disposed || withdrawing || !permissionDialog.open || !selectedPermission) return;
    const { owner, receipt, row } = selectedPermission;
    closePermission();
    if (owner !== user || !row.isConnected) return;
    withdrawing = true;
    permissionStatus.textContent = 'Recording withdrawal…';
    for (const button of permissionList.querySelectorAll('button')) button.disabled = true;
    try {
      const session = await client.auth.getSession();
      if (disposed || user !== owner) return;
      if (session.error || session.data.session?.user.id !== owner.id) {
        clearAccount();
        return;
      }
      const { data, error } = await client.rpc('withdraw_pixel3d_permission', { p_receipt_id: receipt.receipt_id });
      if (disposed || user !== owner) return;
      if (error || !data) throw new Error('Withdrawal unavailable');
      row.replaceWith(permissionRow({ ...receipt, withdrawn_at: data }, owner));
      permissionStatus.textContent = 'Withdrawal recorded. Contact the studio about any ongoing work.';
    } catch {
      if (!disposed && user === owner) permissionStatus.textContent = 'Couldn’t confirm withdrawal. Refresh to check the record.';
    } finally {
      withdrawing = false;
      if (!disposed && user === owner) {
        for (const button of permissionList.querySelectorAll('button')) button.disabled = false;
        permissionStatus.focus();
      }
    }
  });

  async function refreshPermissions(owner) {
    if (customer.demo || preview || withdrawing || disposed || !owner?.id) return;
    const request = ++permissionRequest;
    const current = () => !disposed && user === owner && request === permissionRequest;
    closePermission();
    permissionList.replaceChildren();
    permissions.hidden = false;
    permissionStatus.textContent = 'Loading permissions…';
    try {
      const { data, error } = await client.rpc('list_pixel3d_permissions');
      if (!current()) return;
      if (error || !Array.isArray(data)) throw new Error('Permissions unavailable');
      permissionList.replaceChildren(...data.map(receipt => permissionRow(receipt, owner)));
      permissionStatus.textContent = data.length ? '' : 'No website permissions recorded yet.';
    } catch {
      if (current()) permissionStatus.textContent = 'Permissions are unavailable. Use Refresh to try again.';
    }
  }

  function clearAccount() {
    user = undefined;
    ++permissionRequest;
    closePermission();
    permissions.hidden = true;
    permissionList.replaceChildren();
    permissionStatus.textContent = '';
    hideRewards();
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
    const owner = user;
    busy = true;
    refreshButton.disabled = true;
    errorPanel.hidden = true;
    void refreshRewards(user);
    void refreshPermissions(user);
    try {
      let orders;
      if (customer.demo) {
        orders = [...customer.demoOrders(user.email), ...sampleOrders];
      } else {
        let result = await client.rpc('list_pixel3d_customer_orders_v2');
        if (disposed || owner !== user) return;
        if (['PGRST202', '42883'].includes(result.error?.code)) {
          result = await client.rpc('list_pixel3d_customer_orders');
        }
        if (disposed || owner !== user) return;
        if (result.error?.code === '42501' || [401, 403].includes(result.status)) {
          clearAccount();
          liveStatus.textContent = 'Please sign in again.';
          return;
        }
        const { data, error } = result;
        if (error || !Array.isArray(data)) throw new Error('Dashboard unavailable');
        orders = data;
      }
      if (owner === user && !disposed) {
        render(orders);
        liveStatus.textContent = 'Orders updated.';
      }
    } catch {
      if (owner === user && !disposed) {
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
        if (email || preview) user = { email: email || 'customer@example.com', user_metadata: { full_name: 'Demo Customer' } };
        byId('demo').hidden = false;
      } else {
        client = await customer.getClient();
        const { data, error } = await client.auth.getSession();
        if (error) throw error;
        if (data.session) {
          const verified = await client.auth.getUser();
          if (disposed) return;
          if (verified.error || !verified.data?.user?.email_confirmed_at ||
              verified.data.user.id !== data.session.user.id) throw new Error('Session changed');
          user = verified.data.user;
          client.auth.onAuthStateChange((event, session) => {
            if (event === 'SIGNED_OUT' || (user && session?.user?.id !== user.id)) clearAccount();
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
  // A page restored from the browser cache may belong to a signed-out account.
  window.addEventListener('pagehide', () => {
    disposed = true;
    clearAccount();
    liveStatus.textContent = '';
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) location.reload();
  });
  void start();
})();
