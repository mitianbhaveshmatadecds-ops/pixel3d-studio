(() => {
  'use strict';

  const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  const liveOverride = local && new URLSearchParams(location.search).get('auth') === 'live';
  const demo = local && !liveOverride;
  const demoStorage = 'pixel3d-web-customer-demo-v1';
  const authStorage = 'pixel3d-web-customer-auth-v1';
  // Pages is a static host. Never run account actions inside another page.
  const embedded = window.top !== window.self;
  if (embedded) {
    document.documentElement.hidden = true;
    document.documentElement.inert = true;
  }
  const url = 'https://xyaovspizvfyphemgbjh.supabase.co';
  const key = 'sb_publishable_B4PJfqxKXXxVQLTnJete8w_LHUfT6-q';
  const sdkUrl = new URL('supabase.js?v=2.120.0', document.currentScript.src);
  let client;
  let sdkReady;

  function loadSdk() {
    const script = document.createElement('script');
    script.integrity = 'sha384-52qrr4g2otI6DO3GY9aVkrMvpcIQmZsUFXzMF3SqV/x7cWDxfdXmNBaNj1lio1MV';
    script.src = sdkUrl.href;
    return new Promise((resolve, reject) => {
      script.addEventListener('load', resolve, { once: true });
      script.addEventListener('error', reject, { once: true });
      document.head.append(script);
    }).catch((error) => {
      script.remove();
      sdkReady = undefined;
      throw error;
    });
  }

  async function getClient() {
    if (embedded) throw new Error('Open Pixel3D Studio in its own tab.');
    if (!window.supabase?.createClient) {
      sdkReady ??= loadSdk();
      await sdkReady;
    }
    client ??= window.supabase.createClient(url, key, {
      auth: { storageKey: authStorage, detectSessionInUrl: false }
    });
    return client;
  }

  function demoSession(email) {
    try {
      if (email === undefined) return sessionStorage.getItem(demoStorage);
      if (email === '') sessionStorage.removeItem(demoStorage);
      else sessionStorage.setItem(demoStorage, email);
    } catch {
      return null;
    }
  }

  function demoOrders(email, order) {
    const key = demoStorage + '-orders-' + email;
    try {
      const orders = JSON.parse(sessionStorage.getItem(key) || '[]');
      if (order && !orders.some((item) => item.id === order.id)) {
        orders.unshift(order);
        sessionStorage.setItem(key, JSON.stringify(orders));
      }
      return orders;
    } catch (error) {
      if (order) throw error;
      return [];
    }
  }

  function route(path) {
    if (!liveOverride) return path;
    const relative = new URL(path, location.href);
    relative.searchParams.set('auth', 'live');
    return relative.href;
  }

  window.pixel3dCustomer = Object.freeze({ demo, liveOverride, demoSession, demoOrders, getClient, route });
})();
