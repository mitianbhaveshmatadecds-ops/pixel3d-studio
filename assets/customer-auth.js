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
  const previewNote = document.querySelector('#auth-preview-note');
  const startButton = startForm.querySelector('button[type="submit"]');
  const verifyButton = codeForm.querySelector('button[type="submit"]');
  const resendLabel = resendButton.textContent.trim();
  const isSignup = mode === 'signup';
  const consent = document.querySelector('#auth-consent');
  const consentRow = consent?.closest('.auth-consent');
  const receiptRetry = document.querySelector('#auth-receipt-retry');
  const noticeVersion = '2026-12-20.1';
  let pendingReceipt;

  const customer = window.pixel3dCustomer;
  const { demo, demoSession } = customer;
  const resendDelay = 60_000;
  const next = new URLSearchParams(location.search).get("next");
  const returnSection = next === "order" || next === "refer" ? next : "";
  const demoEmail = /^[^\s@]+@example\.com$/i;
  previewNote.hidden = !demo;
  document.querySelectorAll('[data-auth-switch]').forEach((link) => {
    link.href = customer.route(link.getAttribute('href') + (returnSection ? '?next=' + returnSection : ''));
  });

  let selectedEmail = '';
  let selectedName = '';
  let signupAttempt;
  let resendTimer;
  let nextSendAt = 0;
  let retryAfter = 0;
  let busy = false;
  let approvedSignup;

  const setStatus = (message, state = 'info') => {
    status.textContent = message;
    status.dataset.state = state;
  };

  async function getAuth() {
    return (await customer.getClient()).auth;
  }

  function signupDetails() {
    return { email: emailInput.value.trim().toLowerCase(), name: nameInput.value.trim() };
  }

  // The checkbox is local. Only a verified new signup submits a permission receipt.
  function permitted(email, name) {
    if (!isSignup) return true;
    if (!approvedSignup || !consent?.checked) return false;
    const details = signupDetails();
    return approvedSignup.email === details.email && approvedSignup.name === details.name &&
      (email === undefined || (email === details.email && name === details.name));
  }

  function clearPermission() {
    approvedSignup = undefined;
    if (consent) consent.checked = false;
  }

  function requirePermission(email, name) {
    if (permitted(email, name)) return true;
    clearPermission();
    setStatus('Please confirm your permission to continue.', 'error');
    updateButtons();
    consent?.focus();
    return false;
  }

  function updateButtons() {
    const seconds = Math.max(0, Math.ceil((Math.max(nextSendAt, retryAfter) - Date.now()) / 1000));
    const throttled = Date.now() < retryAfter;
    const blocked = busy || throttled || !permitted();
    startButton.disabled = blocked;
    verifyButton.disabled = blocked;
    changeEmailButton.disabled = busy;
    resendButton.disabled = blocked || seconds > 0;
    resendButton.textContent = seconds ? resendLabel + ' (' + seconds + 's)' : resendLabel;
  }

  function setBusy(value) {
    busy = value;
    if (isSignup) {
      nameInput.readOnly = emailInput.readOnly = busy;
      if (consent) consent.disabled = busy;
    }
    updateButtons();
  }

  if (isSignup) {
    clearPermission();
    consent?.addEventListener('change', () => {
      approvedSignup = consent.checked ? signupDetails() : undefined;
      updateButtons();
    });
    for (const input of [emailInput, nameInput]) {
      input.addEventListener('input', () => {
        clearPermission();
        updateButtons();
      });
    }
  }

  function stopTimer() {
    window.clearInterval(resendTimer);
    resendTimer = undefined;
  }

  function startTimer() {
    stopTimer();
    resendTimer = window.setInterval(() => {
      updateButtons();
      if (Date.now() >= Math.max(nextSendAt, retryAfter)) stopTimer();
    }, 1000);
  }

  function rateLimited(error) {
    if (error?.status !== 429 && !['over_request_rate_limit', 'over_email_send_rate_limit'].includes(error?.code)) return false;
    retryAfter = Date.now() + resendDelay;
    startTimer();
    setStatus('Too many attempts. Wait at least a minute and try again.', 'error');
    return true;
  }

  function resetCodeForm() {
    if (Date.now() >= retryAfter) stopTimer();
    selectedEmail = '';
    selectedName = '';
    nextSendAt = 0;
    codeInput.value = '';
    codeEmail.textContent = '';
    codeForm.hidden = true;
    startForm.hidden = false;
    clearPermission();
    if (consentRow) startButton.before(consentRow);
    updateButtons();
  }

  function openDashboard(arrival = '') {
    stopTimer();
    window.location.replace(customer.route(returnSection ? 'index.html#' + returnSection : 'dashboard.html' + arrival));
  }

  function describeSendError(error) {
    return isSignup
      ? 'Couldn’t send a code. Check your email address and try again.'
      : 'Couldn’t send a code. Check your email address or choose Create an account if you’re new.';
  }

  async function sendCode(email, name) {
    if (busy || Date.now() < retryAfter || !requirePermission(email, name)) return;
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
          options.data = { website_signup_attempt_id: signupAttempt.id, website_signup_notice: noticeVersion };
          if (name) options.data.full_name = name;
        }
        const auth = await getAuth();
        if (!requirePermission(email, name)) return;
        const { error } = await auth.signInWithOtp({ email, options });
        if (error) {
          if (!rateLimited(error)) setStatus(describeSendError(error), 'error');
          return;
        }
      }
      if (!requirePermission(email, name)) return;
      selectedEmail = email;
      selectedName = name;
      nextSendAt = Date.now() + resendDelay;
      startTimer();
      codeInput.value = '';
      codeEmail.textContent = email;
      if (consentRow) verifyButton.before(consentRow);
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

  // A lost response can be retried without requesting another email or using the OTP again.
  async function saveSignupReceipt() {
    const pending = pendingReceipt;
    if (!pending) return;
    receiptRetry.hidden = true;
    codeForm.hidden = true;
    stopTimer();
    setStatus('Saving your permission…');
    try {
      const client = await customer.getClient();
      const session = await client.auth.getSession();
      if (pending !== pendingReceipt) return;
      if (session.error || session.data?.session?.user?.id !== pending.userId) throw new Error('Session changed');
      const { data, error } = await client.rpc('record_pixel3d_signup_permission', {
        p_attempt_id: pending.attempt, p_consent: true, p_notice_version: noticeVersion
      });
      if (pending !== pendingReceipt) return;
      if (error || !data) throw new Error('Permission unavailable');
      pendingReceipt = signupAttempt = undefined;
      openDashboard('#account-created');
    } catch {
      if (pending !== pendingReceipt) return;
      setStatus('Email verified. We could not confirm that your permission was saved. Retry here or contact the studio.', 'error');
      receiptRetry.hidden = false;
    }
  }
  receiptRetry?.addEventListener('click', async () => {
    if (busy || !pendingReceipt) return;
    setBusy(true);
    try { await saveSignupReceipt(); } finally { setBusy(false); }
  });

  codeForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (busy || !selectedEmail || Date.now() < retryAfter || !requirePermission(selectedEmail, selectedName)) return;
    const token = codeInput.value.trim();
    if (!/^\d{6,10}$/.test(token)) {
      setStatus('Enter the code from your email.', 'error');
      codeInput.focus();
      return;
    }

    setBusy(true);
    codeInput.value = '';
    setStatus('Verifying your code…');
    try {
      const email = selectedEmail;
      let arrival = isSignup ? '#account-created' : '';
      if (demo) {
        if (token !== '123456') {
          setStatus('That preview code is incorrect. Try 123456.', 'error');
          return;
        }
        demoSession(email);
      } else {
        const auth = await getAuth();
        if (!requirePermission(email, selectedName)) return;
        const { data, error } = await auth.verifyOtp({ email, token, type: 'email' });
        if (rateLimited(error)) return;
        if (error || !data?.session || !data.user?.email) {
          const invalidCode = error?.code === 'otp_expired' || error?.status === 403;
          setStatus(invalidCode
            ? 'That code is invalid or has expired. Request a new one.'
            : 'Couldn’t verify the code. Check it and try again.', 'error');
          return;
        }
        if (isSignup) {
          const createdThisTime = signupAttempt?.id &&
            data.user.user_metadata?.website_signup_attempt_id === signupAttempt.id;
          if (createdThisTime) {
            if (!requirePermission(email, selectedName)) return;
            pendingReceipt = { userId: data.user.id, attempt: signupAttempt.id };
            await saveSignupReceipt();
            return;
          }
          arrival = '#existing-account';
        }
      }
      signupAttempt = undefined;
      setStatus(returnSection === 'refer' ? 'Opening your referrals...' : returnSection === 'order' ? 'Opening your plans...' : 'Opening your dashboard...', 'success');
      openDashboard(arrival);
    } catch {
      setStatus('Couldn’t connect to the sign-in service. Try again.', 'error');
    } finally {
      setBusy(false);
    }
  });

  async function restoreAccount() {
    setBusy(true);
    try {
      if (demo) {
        const email = demoSession();
        if (email && demoEmail.test(email)) openDashboard();
        return;
      }
      const auth = await getAuth();
      const { data, error } = await auth.getSession();
      if (error || !data?.session) return;
      const { data: verified, error: verifyError } = await auth.getUser();
      if (!verifyError && verified?.user?.email && verified.user.email_confirmed_at &&
          verified.user.id === data.session.user.id) openDashboard();
    } catch {
      setStatus('Couldn’t load the sign-in service. Refresh the page to try again.', 'error');
    } finally {
      setBusy(false);
    }
  }

  window.addEventListener('pagehide', () => {
    pendingReceipt = undefined;
    stopTimer();
    clearPermission();
    codeInput.value = '';
    codeEmail.textContent = '';
    startForm.reset();
    selectedEmail = selectedName = '';
    signupAttempt = undefined;
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) location.reload();
  });
  void restoreAccount();
})();
