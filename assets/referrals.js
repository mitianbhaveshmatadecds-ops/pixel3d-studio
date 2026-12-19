(() => {
  "use strict";

  // Only an account summary may supply a share code. The server checks the
  // referral and applies rewards. The browser only passes along an invitation.
  const panel = document.getElementById("refer");
  const consent = document.getElementById("referral-consent");
  const key = "p3d-invite";
  const valid = value => typeof value === "string" && /^PX-[A-Z0-9]{10}$/.test(value);
  const count = value => Number.isSafeInteger(value) && value >= 0 ? value : null;
  const tr = (en, hi) => document.documentElement.lang.split("-")[0] === "hi" ? hi : en;
  let account = null;
  let code = "";
  let optIn, consentText, inviteCode;
  let refreshPanel = () => {};

  function element(tag, name, parent) {
    const node = document.createElement(tag);
    node.className = name;
    parent.append(node);
    return node;
  }

  function remember(value) {
    code = value;
    if (optIn) optIn.checked = false;
    try {
      if (code) sessionStorage.setItem(key, code);
      else sessionStorage.removeItem(key);
    } catch { /* An invitation can still be used on the current page. */ }
  }
  function clear() {
    remember("");
    if (consent) {
      consent.hidden = true;
      inviteCode.textContent = "";
    }
  }
  function eligible() {
    return account?.first_order === true && valid(code) && code !== account.code;
  }
  function incoming() {
    return eligible() && optIn?.checked ? code : null;
  }

  function showConsent() {
    if (!consent) return;
    consent.hidden = !eligible();
    if (consent.hidden) optIn.checked = false;
    inviteCode.textContent = consent.hidden ? "" : code;
    consentText.textContent = tr(
      "Use this invite code (optional). After my first verified payment, the person who referred me will get 5% off their next order.",
      "इस आमंत्रण कोड का इस्तेमाल करें (वैकल्पिक)। मेरे पहले भुगतान की पुष्टि होने पर मुझे रेफ़र करने वाले व्यक्ति को उनके अगले ऑर्डर पर 5% की छूट मिलेगी।"
    );
  }

  function setAccount(summary) {
    const next = summary === null ? null : valid(summary?.code) && typeof summary.first_order === "boolean" ? {
      code: summary.code,
      first_order: summary.first_order,
      available: count(summary.available),
      pending: count(summary.pending)
    } : false;
    if (optIn && account?.code !== next?.code) optIn.checked = false;
    account = next;
    if (account?.code === code) clear();
    showConsent();
    refreshPanel();
  }

  if (consent) {
    consent.setAttribute("data-no-i18n", "");
    const label = element("label", "invite-optin", consent);
    optIn = element("input", "invite-check", label);
    optIn.type = "checkbox";
    optIn.autocomplete = "off";
    const copy = element("span", "invite-note", label);
    consentText = element("span", "invite-note-text", copy);
    copy.append(" ");
    inviteCode = element("strong", "invite-note-code", copy);
  }

  function receive() {
    if (!location.hash.startsWith("#invite=")) return;
    const candidate = location.hash.slice(8);
    remember(valid(candidate) && candidate !== account?.code ? candidate : "");
    try { history.replaceState(history.state, "", location.pathname + location.search); } catch {}
    showConsent();
  }
  function restore() {
    try {
      const value = sessionStorage.getItem(key);
      code = valid(value) ? value : "";
    } catch { /* Keep the in-memory code. */ }
    if (optIn) optIn.checked = false;
    receive();
    showConsent();
  }

  window.pixel3dReferrals = Object.freeze({ setAccount, incoming, clear, enabled: () => Boolean(account) });
  restore();
  window.addEventListener("hashchange", receive);
  window.addEventListener("pageshow", event => {
    if (event.persisted) restore();
  });
  document.addEventListener("p3d-language", () => {
    showConsent();
    refreshPanel();
  });
  if (!panel) return;

  panel.setAttribute("data-no-i18n", "");
  const card = element("div", "invite-card", panel);
  const intro = element("div", "invite-intro", card);
  const caption = element("div", "invite-kicker", intro);
  const title = element("h2", "invite-title", intro);
  const explain = element("p", "invite-description", intro);
  const limits = element("p", "invite-limits", intro);
  const controls = element("div", "invite-controls", card);
  const counts = element("div", "invite-counts", controls);
  const ready = element("span", "invite-ready", counts);
  const waiting = element("span", "invite-waiting", counts);
  const redeem = element("a", "invite-redeem", controls);
  redeem.href = "#order";
  const field = element("input", "invite-url", controls);
  field.readOnly = true;
  field.type = "text";
  field.addEventListener("click", () => field.select());
  const row = element("div", "invite-buttons", controls);
  const login = element("a", "invite-primary", row);
  const signup = element("a", "invite-secondary", row);
  login.href = "login.html?next=refer";
  signup.href = "signup.html?next=refer";
  const copyButton = element("button", "invite-copy invite-primary", row);
  const shareButton = element("button", "invite-share invite-secondary", row);
  copyButton.type = shareButton.type = "button";
  const status = element("p", "invite-message", controls);
  status.setAttribute("role", "status");

  function link() {
    if (!account) return "";
    try {
      const url = new URL("./", location.href);
      if (url.protocol !== "https:" && url.protocol !== "http:") return "";
      url.hash = "invite=" + account.code;
      return url.href;
    } catch { return ""; }
  }
  refreshPanel = () => {
    caption.textContent = tr("Refer a business", "बिज़नेस को रेफ़र करें");
    panel.setAttribute("aria-label", caption.textContent);
    title.textContent = tr("Get 5% off your next order", "अपने अगले ऑर्डर पर 5% की छूट पाएँ");
    explain.textContent = tr(
      "Share your link with a new customer. If they use your code on their first order, you earn a discount when we verify their first payment. A 50% advance counts. A free demo alone doesn’t.",
      "नए ग्राहक को अपना लिंक भेजें। वे अपने पहले ऑर्डर में आपका कोड जोड़ें तो उनके पहले भुगतान की पुष्टि के बाद आपको छूट मिलेगी। 50% एडवांस भी मान्य है। सिर्फ़ फ़्री डेमो से छूट नहीं मिलती।"
    );
    limits.textContent = tr(
      "One reward per new customer. We automatically apply one 5% discount per future order. Discounts can’t be combined.",
      "हर नए ग्राहक के लिए एक बार छूट मिलेगी। अगले ऑर्डर पर एक 5% की छूट अपने आप लागू होगी। दो छूट एक साथ नहीं मिलेंगी।"
    );
    // During rollout, a guest cannot be promised a reward before the server confirms availability.
    if (!account && !window.pixel3dCustomer?.demo) {
      title.textContent = account === null ? tr("Invite a business", "बिज़नेस को आमंत्रित करें")
        : tr("Referrals are not available yet", "रेफ़रल अभी उपलब्ध नहीं हैं");
      explain.textContent = account === null
        ? tr("Sign in to check referral availability and see your rewards.", "रेफ़रल की उपलब्धता और अपने रिवॉर्ड देखने के लिए लॉग इन करें।")
        : tr("You can still explore our work and request a free demo.", "आप हमारे डेमो देख सकते हैं और फ़्री डेमो माँग सकते हैं।");
      limits.textContent = "";
    }
    login.textContent = tr("Sign in", "साइन इन करें");
    signup.textContent = tr("Create an account", "खाता बनाएँ");
    login.hidden = signup.hidden = account !== null;
    const url = link();
    counts.hidden = !url || account.available === null || account.pending === null;
    ready.textContent = counts.hidden ? "" : tr("Available", "उपलब्ध") + " · " + account.available;
    waiting.textContent = counts.hidden ? "" : tr("Pending", "लंबित") + " · " + account.pending;
    redeem.hidden = !url || !account.available;
    redeem.textContent = tr("Order with 5% off →", "5% छूट के साथ ऑर्डर करें →");
    field.value = url;
    field.hidden = copyButton.hidden = !url;
    field.setAttribute("aria-label", tr("Your referral link", "आपका रेफ़रल लिंक"));
    copyButton.textContent = tr("Copy invite link", "लिंक कॉपी करें");
    shareButton.textContent = tr("Share", "शेयर करें");
    shareButton.hidden = !url || typeof navigator.share !== "function";
    status.textContent = url
      ? tr("Your code", "आपका कोड") + " · " + account.code
      : account === null
        ? tr("Sign in to get your invite link and see your rewards.", "अपना लिंक और छूट देखने के लिए साइन इन करें।")
        : tr("Referrals are currently unavailable. You can still place an order.", "अभी रेफ़रल उपलब्ध नहीं है। आप फिर भी ऑर्डर कर सकते हैं।");
  };

  copyButton.addEventListener("click", async () => {
    const url = link();
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      if (url === link()) status.textContent = tr("Invite link copied.", "लिंक कॉपी हो गया।");
    } catch {
      if (url !== link()) return;
      field.focus();
      field.select();
      status.textContent = tr("Select and copy the link above.", "ऊपर वाला लिंक चुनकर कॉपी करें।");
    }
  });
  shareButton.addEventListener("click", async () => {
    const url = link();
    if (!url || !navigator.share) return;
    try {
      await navigator.share({ title: "Pixel3D Studio", text: tr("Explore a free website demo", "वेबसाइट का फ़्री डेमो देखें"), url });
    } catch (error) {
      if (error?.name !== "AbortError" && url === link()) status.textContent = tr("Use Copy invite link to share.", "लिंक कॉपी करके शेयर करें।");
    }
  });
  refreshPanel();
  panel.hidden = false;
})();
