const WA = "918800002250";
const customer = window.pixel3dCustomer;
function $(i){return document.getElementById(i)}
$("order-details-form").addEventListener("submit", (event) => event.preventDefault());
function inr(n){return "₹"+Number(n).toLocaleString("en-IN")}
var hi="https://wa.me/"+WA+"?text="+encodeURIComponent("Hi Bhavesh, I saw your website pixel3d.studio.");
["wa2"].forEach(function(i){var e=$(i);e.href=hi;e.target="_blank";e.rel="noopener"});
const packageNames = ["Starter", "Business", "Premium"];
const demoOptions = { prices: { Starter: 5000, Business: 9000, Premium: 15000 } };
let pv = 0, pn = "Business", pc = 50;
let checkout;
let accountId;
let referral = null;
function savingFor(name) {
  return referral?.available > 0 ? Math.round(checkout.prices[name] / 20) : 0;
}
function netPrice(name) { return checkout.prices[name] - savingFor(name); }
function setRewards(value) {
  referral = value;
  window.pixel3dReferrals?.setAccount(value);
}

let accountVersion = 0;
let enquiryId;
let enquirySaved = false;
let ownedEnquiry = false;
let checkoutAttempt;
let savingEnquiry = false;
const orderConsent = $("order-consent");
let approvedOrder;

// Approval lives only in this page and covers the details the customer reviewed.
function orderScope() {
  return JSON.stringify([accountId, pn, pv, pc, $("wn").value, $("wb").value,
    $("wp").value, $("wm").value, window.pixel3dReferrals?.incoming() || null]);
}
function hasOrderPermission() {
  return orderConsent.checked && approvedOrder === orderScope();
}
function updateOrderButtons() {
  orderConsent.disabled = savingEnquiry || ownedEnquiry;
  const blocked = savingEnquiry || (!ownedEnquiry && !hasOrderPermission());
  $("n3").disabled = blocked || (ownedEnquiry && checkoutAttempt.intent !== "pay_now");
  $("wo").disabled = blocked || ownedEnquiry;
  $("payment-back").disabled = savingEnquiry || ownedEnquiry;
}
function clearOrderPermission() {
  if (ownedEnquiry) return;
  approvedOrder = undefined;
  orderConsent.checked = false;
  updateOrderButtons();
}
orderConsent.addEventListener("change", () => {
  if (!checkout || ownedEnquiry || savingEnquiry || !$("p3").classList.contains("show")) return;
  approvedOrder = orderConsent.checked ? orderScope() : undefined;
  updateOrderButtons();
});
$("order-details-form").addEventListener("input", clearOrderPermission);
window.addEventListener("pagehide", clearOrderPermission);
window.addEventListener("hashchange", () => {
  if (approvedOrder && !hasOrderPermission()) clearOrderPermission();
});
function now(){return Math.round(pv*pc/100)}
function show(n,ns){
for(var i=1;i<=4;i++){$("p"+i).classList.toggle("show",i===n)}
document.querySelectorAll(".st").forEach(function(e,i){e.classList.toggle("on",i+1===n);e.classList.toggle("done",i+1<n)});
if(!ns)$("order").scrollIntoView({behavior:"smooth",block:"start"});
}
function sum(){
if (!checkout) return;
var n = now();
const saved = savingFor(pn);
$("list-row").hidden = $("discount-row").hidden = !saved;
$("list-price").textContent = inr(pv + saved);
$("discount-price").textContent = "−" + inr(saved);
$("s0").textContent=pn;$("s1").textContent=inr(pv);$("s2").textContent=inr(n);$("s3").textContent=inr(pv-n);$("amt").textContent=inr(n);
}
function prepareOrderLinks(freeDemo) {
const n = now();
const saved = savingFor(pn);
const q = new URLSearchParams({ pa: checkout.upi_id, pn: checkout.payee, am: n, cu: "INR", tn: "pixel3d.studio " + pn });
var nm=$("wn").value.trim()||"-",bz=$("wb").value.trim()||"-",dt=$("wm").value.trim()||"-";
var ref=enquiryId ? "\nOrder reference: "+enquiryId : "";
if (saved) ref += "\nReferral discount (5%): " + inr(saved) + "\nNet package total: " + inr(pv);
if (freeDemo) {
  $("enquiry-whatsapp-link").href="https://wa.me/"+WA+"?text="+encodeURIComponent("Hi Bhavesh, I want to order a 3D website.\n\nPackage: "+pn+" ("+inr(pv)+")\nName: "+nm+"\nBusiness: "+bz+"\nDetails: "+dt+""+ref+"\n\nI will pay after I see the free demo.");
  return;
}
$("upiBtn").href="upi://pay?"+q;$("gp").href="tez://upi/pay?"+q;$("pp").href="phonepe://pay?"+q;$("pm").href="paytmmp://pay?"+q;
$("shot").href="https://wa.me/"+WA+"?text="+encodeURIComponent("Hi Bhavesh, I have made the payment for my 3D website.\n\nPackage: "+pn+"\nName: "+nm+"\nBusiness: "+bz+"\nAmount paid: "+inr(n)+(pc<100?" (50% advance)":" (full payment)")+""+ref+"\n\nI am sharing the screenshot here.");
}
function pick(box, update) {
  const choices = box.querySelectorAll(".pk");
  choices.forEach((choice) => {
    choice.setAttribute("aria-pressed", String(choice.classList.contains("sel")));

    function selectChoice() {
      if (!checkout || savingEnquiry || ownedEnquiry) return;
      if (!choice.classList.contains("sel")) clearOrderPermission();
      choices.forEach((option) => {
        const selected = option === choice;
        option.classList.toggle("sel", selected);
        option.setAttribute("aria-pressed", String(selected));
      });
      update(choice);
      sum();
    }

    choice.addEventListener("click", selectChoice);
    choice.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        selectChoice();
      }
    });
  });
}
pick($("pkgs"), (choice) => { pn = choice.dataset.n; pv = netPrice(pn); });
pick($("pts"),function(c){pc=+c.dataset.pc});
$("n1").addEventListener("click", () => { if (checkout) show(2); });
function whatsappNumber() {
  return $("wp").value.trim().replace(/[\s()-]/g, "");
}

$("n2").addEventListener("click", function () {
  if (!checkout) return;
  if (!$("wn").value.trim() || !$("wb").value.trim()) {
    $("e2").textContent = "Please enter your name and business name.";
    return;
  }
  if (!/^\+?[0-9]{7,15}$/.test(whatsappNumber())) {
    $("wp").setAttribute("aria-invalid", "true");
    $("e2").textContent = "Please enter a valid WhatsApp number.";
    $("wp").focus();
    return;
  }
  $("e2").textContent = "";
  clearOrderPermission();
  sum();
  show(3);
});

async function saveEnquiry(intent) {
  if (!hasOrderPermission()) throw new Error("permission_required");
  const attempt = { id: enquiryId, service: pn, price: pv, percent: pc, customerId: accountId, intent };
  const code = window.pixel3dReferrals?.incoming() || null;
  checkoutAttempt ??= attempt;
  if (checkoutAttempt.intent !== intent || checkoutAttempt.service !== pn ||
      checkoutAttempt.percent !== pc || checkoutAttempt.price !== pv) {
    throw new Error("checkout_options_changed");
  }
  if (customer.demo) {
    if (customer.demoSession() !== attempt.customerId) throw new Error("checkout_session_changed");
    window.pixel3dDemoRewards.place(attempt.customerId, {
      id: attempt.id, created_at: new Date().toISOString(), service: attempt.service, status: "new",
      total_amount: attempt.price, verified_paid_amount: 0, payment_percent: attempt.percent, order_intent: intent,
      discount_amount: savingFor(attempt.service)
    }, code);
    if (code) $("demo-advance").hidden = false;
    return;
  }

  const details = $("wm").value.trim();
  const baseMessage = "Business: " + $("wb").value.trim() + (details ? "\nDetails: " + details : "");
  const args = {
    p_enquiry_id: attempt.id,
    p_customer_name: $("wn").value.trim(),
    p_phone: whatsappNumber(),
    p_service: attempt.service,
    p_message: baseMessage,
    p_payment_percent: attempt.percent,
    p_order_intent: intent,
    p_total_amount: attempt.price
  };

  const client = await customer.getClient();
  const { data: session, error: sessionError } = await client.auth.getSession();
  if (sessionError || !checkout || accountId !== attempt.customerId || session.session?.user.id !== attempt.customerId) {
    throw new Error("checkout_session_changed");
  }
  // Store this order and its permission together. Never retry via a legacy API.
  if (!hasOrderPermission() || enquiryId !== attempt.id) throw new Error("permission_required");
  const { data, error } = await client.rpc("create_pixel3d_customer_order_v3", {
    ...args, p_referral_code: referral ? code : null,
    p_consent: true, p_notice_version: "2026-12-20.1"
  });
  if (error || data !== attempt.id) throw error || new Error("checkout_id_mismatch");
}

async function continueOrder(freeDemo) {
  if (!checkout || savingEnquiry) return;
  if (!ownedEnquiry && (!hasOrderPermission() || !$("p3").classList.contains("show"))) {
    clearOrderPermission();
    $("enquiry-status").textContent = "Review the order and tick the permission box to continue.";
    orderConsent.focus();
    return;
  }
  const activeAccount = accountId;
  const intent = freeDemo ? "free_demo" : "pay_now";
  if (ownedEnquiry && checkoutAttempt.intent !== intent) return;
  enquiryId ??= crypto.randomUUID();
  sum();
  const status = $("enquiry-status");
  const link = $("enquiry-whatsapp-link");
  link.hidden = true;
  status.textContent = "";

  const activeId = enquiryId;
  const sameAccount = () => checkout && accountId === activeAccount && enquiryId === activeId;

  if (!enquirySaved) {
    savingEnquiry = true;
    updateOrderButtons();
    status.textContent = "Saving your enquiry...";
    try {
      await saveEnquiry(intent);
      if (!sameAccount()) return;
      ownedEnquiry = true;
      enquirySaved = true;
      approvedOrder = undefined;
      window.pixel3dReferrals?.clear();
      if (referral) window.pixel3dReferrals?.setAccount({
        ...referral, first_order: false, available: Math.max(0, referral.available - 1)
      });
    } catch (error) {
      if (!sameAccount()) return;
      if (!hasOrderPermission()) clearOrderPermission();
      status.textContent = error?.message === "permission_required"
        ? "Review the order and tick the permission box to continue."
        : error?.code === "PT429" || error?.message === "order_rate_limited"
        ? "Too many new orders. Wait 10 minutes, then try again."
        : error?.message === "referral_unavailable"
        ? "This invite is not valid for this order. Go back and untick the referral code."
        : error?.message === "checkout_price_changed"
        ? "Your price has changed. Reload and review the new total before paying."
        : error?.message === "checkout_options_changed" || error?.message === "checkout_session_changed"
        ? "Please restore your original selections, or reload to start a new checkout."
        : "Could not save your enquiry. Please try again.";
      return;
    } finally {
      if (sameAccount()) {
        savingEnquiry = false;
        updateOrderButtons();
      }
    }
    status.textContent = "";
  }

  if (customer.demo) {
    status.textContent = "Preview order saved. No payment or WhatsApp message was sent.";
    if (ownedEnquiry) {
      link.href = customer.route("dashboard.html");
      link.removeAttribute("target");
      link.textContent = "Open my dashboard";
      link.hidden = false;
    }
    return;
  }

  prepareOrderLinks(freeDemo);
  if (freeDemo) {
    link.hidden = false;
    status.textContent = "Demo requested. Opening the optional WhatsApp draft shares your name, business, project details and order summary with WhatsApp. You decide whether to send it.";
    return;
  }

  $("payment-dashboard-note").hidden = !ownedEnquiry;
  $("qrimg").src = checkout.qr_data;
  show(4);
}

$("demo-advance").addEventListener("click", () => {
  if (!customer.demo || !ownedEnquiry) return;
  window.pixel3dDemoRewards.advance(accountId, enquiryId);
  $("demo-advance").hidden = true;
  $("enquiry-status").textContent = "Demo advance verified. Sign in as the referrer in this tab to see 5% off.";
});
$("n3").addEventListener("click", () => continueOrder(false));
$("wo").addEventListener("click", () => continueOrder(true));
document.querySelectorAll("[data-go]").forEach(function(b){b.addEventListener("click",function(){
  if (savingEnquiry) return;
  clearOrderPermission();
  show(+b.dataset.go);
})});
["wn","wb"].forEach(function(i){$(i).addEventListener("input",function(){$("e2").textContent="";sum()})});
$("wp").addEventListener("input", function () {
  this.removeAttribute("aria-invalid");
  $("e2").textContent = "";
});
$("wm").addEventListener("input",sum);
$("cp").addEventListener("click",function(){
if (!checkout?.upi_id) return;
var b=this;
try{navigator.clipboard.writeText(checkout.upi_id).then(function(){b.textContent="Copied!"},function(){b.textContent="Copy it from above"})}catch(e){b.textContent="Copy it from above"}
setTimeout(function(){b.textContent="Copy UPI ID"},2500);
});
function showAccountLinks(signedIn) {
  $("customer-create-link").hidden = signedIn;
  $("customer-signin-link").hidden = signedIn;
  $("checkout-signin-note").hidden = signedIn;
  $("customer-dashboard-link").hidden = !signedIn;
  $("checkout-dashboard-note").hidden = !signedIn;
}

function resetCheckout() {
  setRewards(null);
  $("referral-saving").hidden = $("demo-advance").hidden = true;
  $("list-price").textContent = $("discount-price").textContent = "";
  $("checkout-flow").hidden = true;
  $("checkout-retry").hidden = true;
  checkout = accountId = enquiryId = checkoutAttempt = undefined;
  enquirySaved = ownedEnquiry = savingEnquiry = false;
  pn = "Business";
  pc = 50;
  pv = 0;

  $("order-details-form").reset();
  $("wp").removeAttribute("aria-invalid");
  $("payment-dashboard-note").hidden = true;
  $("enquiry-whatsapp-link").hidden = true;
  $("enquiry-whatsapp-link").setAttribute("target", "_blank");
  $("enquiry-whatsapp-link").textContent = "Open WhatsApp draft";
  $("qrimg").removeAttribute("src");
  $("cp").textContent = "Copy UPI ID";
  clearOrderPermission();
  for (const id of ["upiBtn", "gp", "pp", "pm", "shot", "enquiry-whatsapp-link"]) $(id).removeAttribute("href");
  for (const id of ["checkout-status", "e2", "enquiry-status", "payment-upi-id", "payment-payee", "s0", "s1", "s2", "s3", "amt"]) $(id).textContent = "";
  for (const card of document.querySelectorAll("#pkgs .pk, #pts .pk")) {
    const selected = card.dataset.n === pn || Number(card.dataset.pc) === pc;
    card.classList.toggle("sel", selected);
    card.setAttribute("aria-pressed", String(selected));
    const price = card.querySelector(".pr");
    if (price) price.textContent = "";
  }
  show(1, true);
}

function revealCheckout(id, options, rewards) {
  setRewards(rewards);
  accountId = id;
  checkout = options;
  pv = netPrice(pn);
  $("referral-saving").hidden = !savingFor(pn);
  for (const card of document.querySelectorAll("#pkgs .pk")) {
    const name = card.dataset.n;
    const price = card.querySelector(".pr");
    price.textContent = inr(netPrice(name));
    if (savingFor(name)) {
      const original = document.createElement("del");
      original.textContent = inr(options.prices[name]);
      price.prepend(original);
    }
  }
  $("payment-upi-id").textContent = options.upi_id || "";
  $("payment-payee").textContent = options.payee || "";
  $("checkout-status").textContent = "";
  $("checkout-retry").hidden = true;
  sum();
  $("checkout-flow").hidden = false;
}

function validOptions(options) {
  return options && packageNames.every((name) =>
    Number.isSafeInteger(options.prices?.[name]) && options.prices[name] > 0) &&
    /^[\w.-]+@[\w.-]+$/.test(options.upi_id) &&
    typeof options.payee === "string" && options.payee.trim() &&
    /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(options.qr_data);
}

const accountLinks = ["customer-create-link", "customer-signin-link", "customer-dashboard-link",
  "checkout-create-link", "checkout-signin-link", "checkout-dashboard-link", "payment-dashboard-link"];
for (const id of accountLinks) $(id).href = customer.route($(id).getAttribute("href"));

async function initializeCheckout() {
  if (customer.demo) {
    function refreshDemo() {
      const email = customer.demoSession();
      if (checkout && email === accountId) return;
      resetCheckout();
      showAccountLinks(Boolean(email));
      if (email) revealCheckout(email, demoOptions, window.pixel3dDemoRewards.summary(email));
    }
    refreshDemo();
    window.addEventListener("pageshow", refreshDemo);
    return;
  }

  const client = await customer.getClient();
  async function verifyAccount(session) {
    const version = ++accountVersion;
    if (!session || accountId !== session.user.id) resetCheckout();
    if (!session) {
      showAccountLinks(false);
      return;
    }
    const alreadyLoaded = Boolean(checkout);
    if (!alreadyLoaded) {
      showAccountLinks(false);
      $("checkout-status").textContent = "Checking your account...";
    }

    let verified = false;
    try {
      const { data, error } = await client.auth.getUser();
      if (version !== accountVersion) return;
      const user = data?.user;
      if (error || user?.id !== session.user.id || !user.email_confirmed_at) {
        resetCheckout();
        showAccountLinks(false);
        return;
      }
      verified = true;
      showAccountLinks(true);
      if (alreadyLoaded) {
        $("checkout-flow").hidden = false;
        return;
      }
      $("checkout-status").textContent = "Loading your plans...";
      const { data: options, error: loadError } = await client.rpc("get_pixel3d_checkout_options");
      if (version !== accountVersion) return;
      if (loadError || !validOptions(options)) throw loadError || new Error("invalid_checkout_options");
      const rewardResult = await client.rpc("get_pixel3d_referral_summary");
      if (version !== accountVersion) return;
      const rewards = rewardResult.data;
      const unavailable = ["PGRST202","42883"].includes(rewardResult.error?.code);
      if (!unavailable && (rewardResult.error || !Number.isSafeInteger(rewards?.available) ||
          rewards.available < 0 || !/^PX-[A-Z0-9]{10}$/.test(rewards.code))) {
        throw new Error("reward_status_unavailable");
      }
      revealCheckout(user.id, options, unavailable ? false : rewards);
    } catch {
      if (version !== accountVersion) return;
      resetCheckout();
      showAccountLinks(verified);
      $("checkout-status").textContent = "Checkout is temporarily unavailable. Please try again.";
      $("checkout-retry").hidden = false;
    }
  }

  async function refreshSession() {
    const request = ++accountVersion;
    try {
      const { data, error } = await client.auth.getSession();
      if (request === accountVersion) await verifyAccount(error ? null : data?.session);
    } catch {
      if (request === accountVersion) await verifyAccount(null);
    }
  }

  client.auth.onAuthStateChange((event, session) => {
    if (!session) {
      void verifyAccount(null);
    } else if (["INITIAL_SESSION", "SIGNED_IN", "USER_UPDATED"].includes(event)) {
      if (accountId !== session.user.id) {
        ++accountVersion;
        resetCheckout();
        showAccountLinks(false);
      }
      if (event !== "SIGNED_IN" || accountId !== session.user.id) {
        // Read the account outside the auth event callback.
        const scheduled = accountVersion;
        window.setTimeout(() => {
          if (scheduled === accountVersion) void verifyAccount(session);
        }, 0);
      }
    }
  });
  $("checkout-retry").addEventListener("click", () => void refreshSession());
  window.addEventListener("pagehide", () => {
    ++accountVersion;
    $("checkout-flow").hidden = true;
    showAccountLinks(false);
  });
  window.addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    $("checkout-flow").hidden = true;
    void refreshSession();
  });
}

show(1, true);
void initializeCheckout().catch(() => {
  resetCheckout();
  showAccountLinks(false);
  $("checkout-status").textContent = "Checkout is temporarily unavailable. Refresh to try again.";
});
