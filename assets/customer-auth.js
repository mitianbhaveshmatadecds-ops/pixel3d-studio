(() => {
  'use strict';

  const mode = document.body.dataset.authPage;
  if (mode !== 'login' && mode !== 'signup') return;

  const startForm = document.querySelector('#auth-start');
  const emailInput = document.querySelector('#auth-email');
  const nameInput = document.querySelector('#auth-name');
  const codeForm = document.querySelector('#auth-code-form');
  const codeInput = document.querySelector('#auth-code');
  const codeEmail = document.querySelector('#auth-code-email');
  const changeEmailButton = document.querySelector('#auth-change-email');
  const resendButton = document.querySelector('#auth-resend');
  const status = document.querySelector('#auth-status');
  const panel = document.querySelector('#auth-panel');
  const account = document.querySelector('#auth-account');
  const accountEmail = document.querySelector('#auth-account-email');
  const signoutButton = document.querySelector('#auth-signout');
  const previewNote = document.querySelector('#auth-preview-note');
  const startButton = startForm.querySelector('button[type="submit"]');
  const verifyButton = codeForm.querySelector('button[type="submit"]');
  const resendLabel = resendButton.textContent.trim();
  const isSignup = mode === 'signup';

  const localHosts = new Set(['localhost', '127.0.0.1', '[::1]']);
  const local = localHosts.has(window.location.hostname);
  const liveOverride = local && new URLSearchParams(window.location.search).get('auth') === 'live';
  const demo = local && !liveOverride;
  const demoStorage = 'pixel3d-web-customer-demo-v1';
  const authStorage = 'pixel3d-web-customer-auth-v1';
  const resendDelay = 60_000;
  const demoEmail = /^[^\s@]+@example\.com$/i;
  previewNote.hidden = !demo;

  if (liveOverride) {
    document.querySelectorAll('[data-auth-switch]').forEach((link) => {
      const url = new URL(link.href);
      url.searchParams.set('auth', 'live');
      link.href = url.href;
    });
  }

  let client;
  let sdkReady;
  let selectedEmail = '';
  let selectedName = '';
  let signupAttempt;
  let resendTimer;
  let nextSendAt = 0;
  let busy = false;

  const setStatus = (message, state = 'info') => {
    status.textContent = message;
    status.dataset.state = state;
  };

  function loadSdk() {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
    const ready = new Promise((resolve, reject) => {
      script.addEventListener('load', resolve, { once: true });
      script.addEventListener('error', reject, { once: true });
      document.head.append(script);
    });
    return ready.catch((error) => {
      script.remove();
      sdkReady = undefined;
      throw error;
    });
  }

  async function getAuth() {
    if (!window.supabase?.createClient) {
      sdkReady ??= loadSdk();
      await sdkReady;
    }
    if (!client) {
      client = window.supabase.createClient(
        'https://xyaovspizvfyphemgbjh.supabase.co',
        'sb_publishable_B4PJfqxKXXxVQLTnJete8w_LHUfT6-q',
        { auth: { storageKey: authStorage, detectSessionInUrl: false } }
      ).auth;
    }
    return client;
  }

  function demoSession(email) {
    try {
      if (email === undefined) return window.sessionStorage.getItem(demoStorage);
      if (email === '') window.sessionStorage.removeItem(demoStorage);
      else window.sessionStorage.setItem(demoStorage, email);
    } catch {
      return null;
    }
  }

  function updateButtons() {
    const seconds = Math.max(0, Math.ceil((nextSendAt - Date.now()) / 1000));
    startButton.disabled = busy;
    verifyButton.disabled = busy;
    changeEmailButton.disabled = busy;
    resendButton.disabled = busy || seconds > 0;
    resendButton.textContent = seconds ? resendLabel + ' (' + seconds + 's)' : resendLabel;
    signoutButton.disabled = busy;
  }

  function setBusy(value) {
    busy = value;
    updateButtons();
  }

  function stopTimer() {
    window.clearInterval(resendTimer);
    resendTimer = undefined;
  }

  function resetCodeForm() {
    stopTimer();
    selectedEmail = '';
    selectedName = '';
    nextSendAt = 0;
    codeInput.value = '';
    codeEmail.textContent = '';
    codeForm.hidden = true;
    startForm.hidden = false;
    updateButtons();
  }

  function showAccount(email) {
    resetCodeForm();
    accountEmail.textContent = email;
    panel.hidden = true;
    account.hidden = false;
  }

  function describeSendError(error) {
    if (error?.status === 429 || error?.code === 'over_email_send_rate_limit') {
      return 'Too many attempts. Wait a moment and try again.';
    }
    return isSignup
      ? 'Couldn’t send a code. Check your email address and try again.'
      : 'Couldn’t send a code. Check your email address or use Sign up if you’re new.';
  }

  async function sendCode(email, name) {
    if (busy) return;
    setBusy(true);
    setStatus(demo ? 'Preparing the preview code…' : 'Sending your code…');
    try {
      if (!demo) {
        const options = { shouldCreateUser: isSignup };
        if (isSignup) {
          if (signupAttempt?.email !== email) {
            signupAttempt = { email, id: window.crypto.randomUUID() };
          }
          // Supabase stores this marker only when creating the account.
          options.data = { website_signup_attempt_id: signupAttempt.id };
          if (name) options.data.full_name = name;
        }
        const auth = await getAuth();
        const { error } = await auth.signInWithOtp({ email, options });
        if (error) {
          setStatus(describeSendError(error), 'error');
          return;
        }
      }
      selectedEmail = email;
      selectedName = name;
      nextSendAt = Date.now() + resendDelay;
      stopTimer();
      resendTimer = window.setInterval(() => {
        updateButtons();
        if (Date.now() >= nextSendAt) stopTimer();
      }, 1000);
      codeInput.value = '';
      codeEmail.textContent = email;
      startForm.hidden = true;
      codeForm.hidden = false;
      setStatus(demo ? 'Use 123456 to continue in preview.' : 'Check your inbox for the sign-in code.', 'success');
      codeInput.focus();
    } catch {
      setStatus('Couldn’t connect to the sign-in service. Try again.', 'error');
    } finally {
      setBusy(false);
    }
  }

  startForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (busy) return;
    const email = emailInput.value.trim().toLowerCase();
    const name = nameInput?.value.trim() ?? '';
    if (!email || !emailInput.validity.valid || email.length > 254) {
      setStatus('Enter a valid email address.', 'error');
      emailInput.focus();
      return;
    }
    if (demo && !demoEmail.test(email)) {
      setStatus('Use an example.com email address in preview, like customer@example.com.', 'error');
      emailInput.focus();
      return;
    }
    if (name.length > 100 || /[\u0000-\u001F\u007F]/u.test(name)) {
      setStatus('Enter a name with 100 characters or fewer.', 'error');
      nameInput.focus();
      return;
    }
    void sendCode(email, name);
  });

  resendButton.addEventListener('click', () => {
    if (selectedEmail && Date.now() >= nextSendAt) void sendCode(selectedEmail, selectedName);
  });

  changeEmailButton.addEventListener('click', () => {
    if (busy) return;
    resetCodeForm();
    setStatus('');
    emailInput.focus();
  });

  codeForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (busy || !selectedEmail) return;
    const token = codeInput.value.trim();
    if (!/^\d{6,10}$/.test(token)) {
      setStatus('Enter the code from your email.', 'error');
      codeInput.focus();
      return;
    }

    setBusy(true);
    setStatus('Verifying your code…');
    try {
      let email = selectedEmail;
      let message = demo ? 'You’re signed in to the preview.' : 'You’re signed in.';
      if (demo) {
        if (token !== '123456') {
          setStatus('That preview code is incorrect. Try 123456.', 'error');
          return;
        }
        demoSession(email);
      } else {
        const auth = await getAuth();
        const { data, error } = await auth.verifyOtp({ email, token, type: 'email' });
        if (error || !data?.session || !data.user?.email) {
          const invalidCode = error?.code === 'otp_expired' || error?.status === 403;
          setStatus(invalidCode
            ? 'That code is invalid or has expired. Request a new one.'
            : 'Couldn’t verify the code. Check it and try again.', 'error');
          return;
        }
        email = data.user.email;
        if (isSignup) {
          const createdThisTime = signupAttempt?.id &&
            data.user.user_metadata?.website_signup_attempt_id === signupAttempt.id;
          message = createdThisTime
            ? 'Your account is ready. You’re signed in.'
            : 'This email already has an account. You’re signed in to it.';
        }
      }
      signupAttempt = undefined;
      showAccount(email);
      setStatus(message, 'success');
    } catch {
      setStatus('Couldn’t connect to the sign-in service. Try again.', 'error');
    } finally {
      setBusy(false);
    }
    if (!account.hidden) signoutButton.focus();
  });

  signoutButton.addEventListener('click', async () => {
    if (busy) return;
    setBusy(true);
    try {
      if (demo) {
        demoSession('');
      } else {
        const auth = await getAuth();
        const { error } = await auth.signOut({ scope: 'local' });
        if (error) {
          setStatus('Couldn’t sign out. Try again.', 'error');
          return;
        }
      }
      accountEmail.textContent = '';
      account.hidden = true;
      panel.hidden = false;
      setStatus('You’re signed out.', 'success');
      emailInput.focus();
    } catch {
      setStatus('Couldn’t sign out. Try again.', 'error');
    } finally {
      setBusy(false);
    }
  });

  async function restoreAccount() {
    setBusy(true);
    try {
      if (demo) {
        const email = demoSession();
        if (email && demoEmail.test(email)) showAccount(email);
        return;
      }
      const auth = await getAuth();
      const { data, error } = await auth.getSession();
      if (error || !data?.session) return;
      const { data: verified, error: verifyError } = await auth.getUser();
      if (!verifyError && verified?.user?.email) showAccount(verified.user.email);
    } catch {
      setStatus('Couldn’t load the sign-in service. Refresh the page to try again.', 'error');
    } finally {
      setBusy(false);
    }
  }

  void restoreAccount();
})();