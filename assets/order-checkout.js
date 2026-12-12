var WA="918800002250",UPI="bhaveshmatade951@nyes";
function $(i){return document.getElementById(i)}
$("order-details-form").addEventListener("submit", (event) => event.preventDefault());
function inr(n){return "₹"+Number(n).toLocaleString("en-IN")}
var hi="https://wa.me/"+WA+"?text="+encodeURIComponent("Hi Bhavesh, I saw your website pixel3d.studio.");
["wa2","wa3"].forEach(function(i){var e=$(i);e.href=hi;e.target="_blank";e.rel="noopener"});
var pv=12000,pn="Business",pc=50;
const SUPABASE_URL = "https://xyaovspizvfyphemgbjh.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_B4PJfqxKXXxVQLTnJete8w_LHUfT6-q";
let enquiryClient;
let enquiryId;
let enquirySaved = false;
let ownedEnquiry = false;
let checkoutAttempt;
let savingEnquiry = false;
let whatsappOrderUrl;
function now(){return Math.round(pv*pc/100)}
function show(n,ns){
for(var i=1;i<=4;i++){$("p"+i).classList.toggle("show",i===n)}
document.querySelectorAll(".st").forEach(function(e,i){e.classList.toggle("on",i+1===n);e.classList.toggle("done",i+1<n)});
if(!ns)$("order").scrollIntoView({behavior:"smooth",block:"start"});
}
function sum(){
var n=now(),q="pa="+UPI+"&pn="+encodeURIComponent("Bhavesh Matade")+"&am="+n+"&cu=INR&tn="+encodeURIComponent("pixel3d.studio "+pn);
$("s0").textContent=pn;$("s1").textContent=inr(pv);$("s2").textContent=inr(n);$("s3").textContent=inr(pv-n);$("amt").textContent=inr(n);
$("upiBtn").href="upi://pay?"+q;$("gp").href="tez://upi/pay?"+q;$("pp").href="phonepe://pay?"+q;$("pm").href="paytmmp://pay?"+q;
var nm=$("wn").value.trim()||"-",bz=$("wb").value.trim()||"-",dt=$("wm").value.trim()||"-";
var ref=enquiryId ? "\nOrder reference: "+enquiryId : "";
whatsappOrderUrl="https://wa.me/"+WA+"?text="+encodeURIComponent("Hi Bhavesh, I want to order a 3D website.\n\nPackage: "+pn+" ("+inr(pv)+")\nName: "+nm+"\nBusiness: "+bz+"\nDetails: "+dt+""+ref+"\n\nI will pay after I see the free demo.");
$("shot").href="https://wa.me/"+WA+"?text="+encodeURIComponent("Hi Bhavesh, I have made the payment for my 3D website.\n\nPackage: "+pn+"\nName: "+nm+"\nBusiness: "+bz+"\nAmount paid: "+inr(n)+(pc<100?" (50% advance)":" (full payment)")+""+ref+"\n\nI am sharing the screenshot here.");
}
function pick(box, update) {
  const choices = box.querySelectorAll(".pk");
  choices.forEach((choice) => {
    choice.setAttribute("aria-pressed", String(choice.classList.contains("sel")));

    function selectChoice() {
      if (savingEnquiry || ownedEnquiry) return;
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
pick($("pkgs"),function(c){pv=+c.dataset.v;pn=c.dataset.n});
pick($("pts"),function(c){pc=+c.dataset.pc});
$("n1").addEventListener("click",function(){sum();show(2)});
function whatsappNumber() {
  return $("wp").value.trim().replace(/[\s()-]/g, "");
}

$("n2").addEventListener("click", function () {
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
  sum();
  show(3);
});

async function saveEnquiry(openWhatsApp) {
  const customer = window.pixel3dCustomer;
  const intent = openWhatsApp ? "free_demo" : "pay_now";
  const details = $("wm").value.trim();
  const row = {
    id: enquiryId,
    customer_name: $("wn").value.trim(),
    phone: whatsappNumber(),
    service: pn,
    message: "Business: " + $("wb").value.trim() + (details ? "\nDetails: " + details : ""),
    status: "new"
  };

  if (!checkoutAttempt) {
    let customerId;
    if (!customer.demo) {
      const client = await customer.getClient();
      const { data, error } = await client.auth.getSession();
      if (error) throw error;
      customerId = data.session?.user.id;
    }
    checkoutAttempt = { intent, service: pn, price: pv, percent: pc, customerId };
  }
  if (checkoutAttempt.intent !== intent || checkoutAttempt.service !== pn ||
      checkoutAttempt.percent !== pc || checkoutAttempt.price !== pv) {
    throw new Error("checkout_options_changed");
  }

  if (customer.demo) {
    const email = customer.demoSession();
    if (email) customer.demoOrders(email, {
      id: enquiryId, created_at: new Date().toISOString(), service: pn, status: "new",
      total_amount: pv, verified_paid_amount: 0, payment_percent: pc, order_intent: intent
    });
    return Boolean(email);
  }

  if (checkoutAttempt.customerId) {
    const client = await customer.getClient();
    const session = await client.auth.getSession();
    if (session.error || session.data.session?.user.id !== checkoutAttempt.customerId) {
      throw new Error("checkout_session_changed");
    }
    const { data, error } = await client.rpc("create_pixel3d_customer_order", {
      p_enquiry_id: row.id,
      p_customer_name: row.customer_name,
      p_phone: row.phone,
      p_service: row.service,
      p_message: row.message,
      p_payment_percent: pc,
      p_order_intent: intent,
      p_total_amount: pv
    });
    if (error || data !== enquiryId) throw error || new Error("checkout_id_mismatch");
    return true;
  }

  enquiryClient ??= window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
  });
  const { error } = await enquiryClient.from("customer_enquiries").insert(row);
  if (error && !(error.code === "23505" && error.message?.includes("customer_enquiries_pkey"))) {
    throw error;
  }
  return false;
}

async function continueOrder(openWhatsApp) {
  if (savingEnquiry) return;
  if (ownedEnquiry && checkoutAttempt.intent !== (openWhatsApp ? "free_demo" : "pay_now")) return;
  enquiryId ??= crypto.randomUUID();
  sum();
  const status = $("enquiry-status");
  const link = $("enquiry-whatsapp-link");
  const orderUrl = whatsappOrderUrl;
  link.hidden = true;
  status.textContent = "";

  // Open the tab on the click so an awaited save cannot trigger a popup blocker.
  const demo = window.pixel3dCustomer.demo;
  const draft = openWhatsApp && !demo ? window.open("about:blank", "_blank") : null;
  if (draft) draft.opener = null;

  if (!enquirySaved) {
    savingEnquiry = true;
    $("n3").disabled = $("wo").disabled = $("payment-back").disabled = true;
    status.textContent = "Saving your enquiry...";
    try {
      ownedEnquiry = await saveEnquiry(openWhatsApp);
      enquirySaved = true;
    } catch (error) {
      if (draft && !draft.closed) draft.close();
      console.error("Enquiry save failed", error?.code || error?.name);
      status.textContent = error?.message === "checkout_options_changed" || error?.message === "checkout_session_changed"
        ? "Please restore your original selections, or reload to start a new checkout."
        : "Could not save your enquiry. Please try again.";
      return;
    } finally {
      savingEnquiry = false;
      $("n3").disabled = ownedEnquiry && checkoutAttempt.intent !== "pay_now";
      $("wo").disabled = ownedEnquiry && checkoutAttempt.intent !== "free_demo";
      $("payment-back").disabled = ownedEnquiry;
    }
    status.textContent = "";
  }

  if (demo) {
    status.textContent = "Preview order saved. No payment or WhatsApp message was sent.";
    if (ownedEnquiry) {
      link.href = "dashboard.html";
      link.removeAttribute("target");
      link.textContent = "Open my dashboard";
      link.hidden = false;
    }
    return;
  }

  if (openWhatsApp) {
    if (draft && !draft.closed) {
      draft.location.replace(orderUrl);
    } else {
      link.href = orderUrl;
      link.hidden = false;
      status.textContent = "Enquiry saved. Use the link below to open WhatsApp.";
    }
    return;
  }

  $("payment-dashboard-note").hidden = !ownedEnquiry;
  const image = $("qrimg");
  if (!image.src) image.src = image.dataset.src;
  show(4);
}

$("n3").addEventListener("click", () => continueOrder(false));
$("wo").addEventListener("click", () => continueOrder(true));
document.querySelectorAll("[data-go]").forEach(function(b){b.addEventListener("click",function(){show(+b.dataset.go)})});
["wn","wb"].forEach(function(i){$(i).addEventListener("input",function(){$("e2").textContent="";sum()})});
$("wp").addEventListener("input", function () {
  this.removeAttribute("aria-invalid");
  $("e2").textContent = "";
});
$("wm").addEventListener("input",sum);
$("cp").addEventListener("click",function(){
var b=this;
try{navigator.clipboard.writeText(UPI).then(function(){b.textContent="Copied!"},function(){b.textContent="Copy it from above"})}catch(e){b.textContent="Copy it from above"}
setTimeout(function(){b.textContent="Copy UPI ID"},2500);
});
window.addEventListener("DOMContentLoaded", async () => {
  const customer = window.pixel3dCustomer;
  const accountLinks = ["customer-create-link", "customer-signin-link", "customer-dashboard-link",
    "checkout-signin-link", "checkout-dashboard-link", "payment-dashboard-link"];
  for (const id of accountLinks) $(id).href = customer.route($(id).getAttribute("href"));

  function showAccountLinks(signedIn) {
    $("customer-create-link").hidden = signedIn;
    $("customer-signin-link").hidden = signedIn;
    $("checkout-signin-note").hidden = signedIn;
    $("customer-dashboard-link").hidden = !signedIn;
    $("checkout-dashboard-note").hidden = !signedIn;
  }

  function refreshDemoLinks() {
    showAccountLinks(Boolean(customer.demoSession()));
  }

  if (customer.demo) {
    refreshDemoLinks();
    window.addEventListener("pageshow", refreshDemoLinks);
    return;
  }

  try {
    const { auth } = await customer.getClient();
    let accountCheck = 0;
    async function verifyAccount(session) {
      const check = ++accountCheck;
      if (!session) {
        showAccountLinks(false);
        return;
      }
      try {
        const { data, error } = await auth.getUser();
        if (check === accountCheck) showAccountLinks(!error && Boolean(data?.user?.email));
      } catch {
        if (check === accountCheck) showAccountLinks(false);
      }
    }
    auth.onAuthStateChange((event, session) => {
      if (!session) void verifyAccount(null);
      else if (event === "INITIAL_SESSION" || event === "SIGNED_IN") {
        window.setTimeout(() => void verifyAccount(session), 0);
      }
    });
    window.addEventListener("pageshow", async (event) => {
      if (!event.persisted) return;
      const { data, error } = await auth.getSession();
      void verifyAccount(error ? null : data?.session);
    });
  } catch {
    showAccountLinks(false);
  }
});
sum();show(1,true);
