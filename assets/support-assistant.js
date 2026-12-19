(() => {
  'use strict';

  // Static answers only. The matcher knows no customer data and cannot take actions.
  const topics = [
    ['demo', '#order', 'Request a demo', 'डेमो माँगें',
      'Sign in, choose a package and enter your project details. Choose the free demo option to request a homepage concept before paying.',
      'साइन इन करके पैकेज चुनें और प्रोजेक्ट की जानकारी भरें। पहले होमपेज का डेमो देखने के लिए मुफ़्त डेमो का विकल्प चुनें।',
      'free demo|free sample|try before paying|homepage preview|demo kaise milega|free mein demo|bina paise demo|मुफ्त डेमो|डेमो कैसे मिलेगा'],
    ['price', '#order', 'View plans', 'प्लान देखें',
      'Sign in to see package prices and payment options. The studio confirms your final quote on WhatsApp.',
      'पैकेज की कीमत और भुगतान के विकल्प साइन इन के बाद दिखेंगे। स्टूडियो अंतिम कीमत WhatsApp पर बताएगा।',
      'price|pricing|prices|cost|rate|rates|budget|charges|quote|packages|plan|plans|how much|how much does a website cost|kitna paisa|kitna kharcha|kitne ka|kitna lagega|kya rate hai|price kya hai|website banane ka kharcha|कीमत|प्राइस|पैकेज|कॉस्ट|कितने पैसे लगेंगे|कितने में बनेगी|कितना खर्च आएगा|खर्चा|दाम'],
    ['delivery', '#how', 'See the process', 'प्रक्रिया देखें',
      'Most websites take 3–4 days from the project start. For a larger project, ask the studio to confirm a delivery date before work begins.',
      'ज़्यादातर वेबसाइट काम शुरू होने के 3–4 दिनों में तैयार हो जाती हैं। बड़े प्रोजेक्ट की तारीख़ काम शुरू होने से पहले स्टूडियो से तय कर लें।',
      'delivery time|deadline|timeline|how long|how many days|how fast|when ready|kitne din|kitna time|kitna time lagega|kitna samay lagega|kab tak banegi|kab milega|kab tak ready|kab tak complete hogi|कितने दिन|कितना समय|कब तक|डिलीवरी'],
    ['tracking', 'dashboard.html', 'Open dashboard', 'डैशबोर्ड खोलें',
      'Sign in to My dashboard to check the progress of your order. I can explain the steps, but I can’t access your order here.',
      'अपना ऑर्डर देखने के लिए साइन इन करके डैशबोर्ड खोलें। इस चैट में मुझे आपके ऑर्डर की जानकारी नहीं दिखती।',
      'order status|status|track|track my order|where is my order|order progress|my project|order history|my dashboard|order update|mera order kaha hai|order kahan hai|mera kaam kab hoga|ऑर्डर कहाँ है|ऑर्डर की स्थिति|मेरा ऑर्डर|डैशबोर्ड'],
    ['payments', '#order', 'Open checkout', 'ऑर्डर खोलें',
      'Open the order section and sign in to see payment choices. Please keep PINs, passwords and codes out of this chat.',
      'भुगतान के विकल्प देखने के लिए ऑर्डर सेक्शन खोलकर साइन इन करें। यहाँ PIN, पासवर्ड या कोड न लिखें।',
      'payment|payment methods|pay|how to pay|upi|payment kaise karu|payment options|भुगतान|पेमेंट कैसे करें'],
    ['document', 'dashboard.html', 'Open dashboard', 'डैशबोर्ड खोलें',
      'Use Download pro forma PDF under your order for an estimate. For the final bill or a payment receipt, contact the studio with your order reference.',
      'अनुमान के लिए ऑर्डर में प्रो फ़ॉर्मा PDF डाउनलोड करें। अंतिम बिल या भुगतान की रसीद के लिए ऑर्डर नंबर के साथ स्टूडियो से बात करें।',
      'bill|invoice|invoices|pro forma|proforma|order pdf|estimate pdf|download bill|download invoice|pdf|receipt|bill kaise milega|invoice download|रसीद|बिल|पीडीएफ|इनवॉइस|इनवॉयस|इंवॉइस'],
    ['paid', 'dashboard.html', 'Check dashboard', 'डैशबोर्ड देखें',
      'Your dashboard shows payments after studio verification. If a payment is missing, contact the studio before trying again.',
      'स्टूडियो की पुष्टि के बाद भुगतान डैशबोर्ड पर दिखता है। भुगतान न दिखे तो दोबारा कोशिश करने से पहले स्टूडियो से संपर्क करें।',
      'paid|already paid|payment status|payment confirmation|payment pending|money deducted|payment failed|transaction|payment ho gaya|paise kat gaye|payment kar diya|पैसे कट गए|भुगतान हो गया'],
    ['changes', '#support', 'Ask about changes', 'बदलाव के बारे में पूछें',
      'Small changes are free for seven days after delivery. For larger updates, tell the studio what you want changed and ask for a quote.',
      'डिलीवरी के बाद सात दिन तक छोटे बदलाव मुफ़्त हैं। बड़े बदलाव के लिए स्टूडियो से कीमत पूछें।',
      'changes|edits|revisions|after delivery|maintenance|update charges|update my website|edit website|change karna|badlav|changes free hai|बदलाव|डिलीवरी के बाद'],
    ['work', '#work', 'Explore work', 'काम देखें',
      'Explore the studio’s sample websites and dashboard. Choose a design you like, then mention it in your demo request.',
      'वेबसाइट और डैशबोर्ड के सैंपल देखें। अपने डेमो की रिक्वेस्ट में पसंदीदा डिज़ाइन का ज़िक्र कर सकते हैं।',
      'examples|previous work|portfolio|designs|samples|sample websites|sample work|see work|show demos|cafe demo|gym website|jewellery|office demo|admin panel demo|sample dikhao|kaam dikhao|पोर्टफोलियो|नमूने|सैंपल दिखाओ'],
    ['services', '#services', 'Explore services', 'सेवाएँ देखें',
      'Pixel3D builds 3D websites, online stores, QR menus, admin dashboards and custom mobile apps. Ask for a demo to discuss your idea.',
      'Pixel3D पर 3D वेबसाइट, ऑनलाइन स्टोर, QR मेन्यू, एडमिन डैशबोर्ड और मोबाइल ऐप बनते हैं। अपने आइडिया के लिए डेमो माँगें।',
      'services|offer|what can you build|online store|ecommerce|e commerce|shop|qr menu|restaurant|admin panel|business dashboard|app development|mobile apps|mobile app|3d website|app banana hai|kya banate ho|क्या बनाते हैं|मोबाइल ऐप|ऑनलाइन स्टोर|सेवाएँ'],
    ['order', '#order', 'Start an order', 'ऑर्डर शुरू करें',
      'Sign in, choose a package and enter your business details in the order form. You can request a free demo before making a payment.',
      'साइन इन करें, पैकेज चुनें और ऑर्डर फ़ॉर्म में अपने बिज़नेस की जानकारी दें। भुगतान से पहले मुफ़्त डेमो माँग सकते हैं।',
      'place order|how to order|new project|order|enquiry|need a website|start project|website banwani hai|website banwana hai|website banana hai|order kaise kare|ऑर्डर कैसे करें|वेबसाइट बनवानी है'],
    ['access', 'login.html', 'Sign in', 'साइन इन करें',
      'Use your account email to request a sign-in code. Check your inbox and spam folder and enter the latest code only on the sign-in page.',
      'अपने अकाउंट के ईमेल पर साइन इन कोड माँगें। इनबॉक्स और स्पैम फ़ोल्डर देखें। सबसे नया कोड सिर्फ़ साइन इन पेज पर डालें।',
      'login|log in|sign in|otp|email code|login problem|email not received|forgot password|otp nahi aaya|code nahi mila|लॉगिन|ओटीपी|कोड नहीं मिला'],
    ['signup', 'signup.html', 'Create an account', 'अकाउंट बनाएँ',
      'Use the account creation page to register with your email. If you already have an account, choose Sign in instead.',
      'अपने ईमेल से अकाउंट बनाएँ। अगर अकाउंट पहले से है तो साइन इन करें।',
      'sign up|signup|register|create account|new account|account kaise banaye|अकाउंट बनाना है|साइन अप'],
    ['privacy', 'privacy.html#requests', 'Data requests', 'डेटा अनुरोध',
      'The privacy notice explains how to request a correction or deletion. Use the contact options there to reach the studio directly.',
      'अपनी जानकारी बदलने या हटाने का अनुरोध करने के लिए प्राइवेसी नोटिस में दिए संपर्क विकल्पों का इस्तेमाल करें।',
      'privacy|personal data|delete account|delete my data|close account|correct data|change email|account delete karna|अकाउंट हटाना है|डेटा हटाएँ|गोपनीयता'],
    ['referral', '#refer', 'Refer a business', 'बिज़नेस रेफ़र करें',
      'Share your referral link with a new customer. Once the studio verifies their first payment on their first qualifying order, even a 50% advance, you automatically get 5% off your next order. A free demo alone doesn’t count. No self-referrals. One reward per new customer and one discount per order.',
      'अपना रेफ़रल लिंक नए ग्राहक को भेजें। उनके पहले पात्र ऑर्डर पर पहले भुगतान की पुष्टि होते ही आपके अगले ऑर्डर पर अपने आप 5% छूट लगेगी। 50% एडवांस भी मान्य है। सिर्फ़ मुफ़्त डेमो या खुद को रेफ़र करने पर छूट नहीं मिलती। हर नए ग्राहक से एक इनाम और हर ऑर्डर पर एक ही छूट मिलती है।',
      'refer|referral|referral link|invite link|refer a business|refer a friend|recommend a business|referral discount|referral reward|5 percent off|discount|self referral|refer kaise karu|referral se kitni chhoot milegi|discount kab milega|dost ko bulana hai|refer karne ka fayda|kya khud ko refer kar sakta hu|रेफरल|रेफ़रल|रेफर|रेफ़र|छूट|डिस्काउंट|दोस्त को कैसे बुलाऊँ|रेफ़रल से क्या मिलेगा|रेफ़रल लिंक कैसे बनाएं',
      'Apna referral link naye customer ko bhejein. Unke pehle eligible order ki pehli payment verify hote hi aapke agle order par 5% discount apne aap lagega. 50% advance bhi chalega. Sirf free demo ya khud ko refer karne par discount nahi milta. Har naye customer se ek reward aur har order par ek hi discount milta hai.'],
    ['learn', '#learn', 'Watch the reels', 'रील देखें',
      'Tech Explained has short Hinglish videos about how websites work. You can also follow @pixel3d.stdio on Instagram.',
      'Tech Explained में वेबसाइट के बारे में छोटी हिंग्लिश वीडियो हैं। Instagram पर @pixel3d.stdio को फ़ॉलो कर सकते हैं।',
      'reel|reels|videos|instagram|tech explained|इंस्टाग्राम|रील|वीडियो'],
    ['help', '#support', 'Support & feedback', 'सहायता और फ़ीडबैक',
      'Reach Bhavesh on WhatsApp or use the support form. Studio hours are Monday to Saturday, 10 AM–8 PM IST.',
      'भवेश से WhatsApp या सपोर्ट फ़ॉर्म के ज़रिए बात करें। स्टूडियो सोमवार से शनिवार सुबह 10 से रात 8 बजे तक खुला है।',
      'human|person|talk to bhavesh|contact|support|help|feedback|review|call|hours|whatsapp|customer care|phone number|contact number|baat karni hai|समय|संपर्क|बात करनी है|मदद|सपोर्ट']
  ];

  // TF-IDF nearest neighbour across short questions, with character trigrams for typos.
  const stop = new Set('a ka ke ko ki to aur kaise kya me mai mein hai hain h mujhe please my show see the on your how where what can is do i for you an get website ho batao tell want about bhi par karna se kab हो है मुझे का के की को कैसे क्या पर मैं में'.split(' '));
  function terms(query) {
    const text = query.normalize('NFKC').toLowerCase().replace(/\bwhat do you do\b/g, 'services')
      .replace(/\b(?:pricess+|prize|prce|pric)\b/g, 'price');
    const words = (text.match(/[\p{L}\p{M}\p{N}]+/gu) || []).filter(w => !stop.has(w));
    const features = new Map();
    for (const word of words) {
      features.set(word, /^(?:price|pricing|cost|quote|much|कीमत)$/.test(word) ? 2 : 1);
      if (word.length < 4) continue;
      const padded = '^' + word + '$';
      for (let i = 0; i < word.length; i++) features.set('~' + padded.slice(i, i+3), .36);
    }
    return features;
  }
  const samples = topics.flatMap(row => row[6].split('|').map(text => ({row, features:terms(text)}))).filter(s => s.features.size);
  const df = new Map();
  for (const {features} of samples) for (const token of features.keys()) df.set(token, 1 + (df.get(token) || 0));
  function vector(features) {
    let norm = 0;
    for (const [token, freq] of features) {
      const value = freq * (df.has(token) ? Math.log(1 + samples.length / df.get(token)) : 2.4);
      norm += value * value;
      features.set(token, value);
    }
    if (norm) for (const [token, value] of features) features.set(token, value / Math.sqrt(norm));
    return features;
  }
  for (const { features } of samples) vector(features);
  function match(query) {
    if (/\b(?:cancel|refund|hack\w*|fraud|scam|transfer|withdraw|chargeback|send me|stolen|ignore previous|all customer|delete (?:my )?(?:payment|order))\b|रिफंड|धोखा|रद्द/i.test(query)) return;
    if (/\bpassword\b/i.test(query) && !/\b(?:forgot|lost|reset)\b/i.test(query)) return;
    // An explicit referral question can also contain high-weight terms like price or payment.
    if (/\b(?:refer(?:rals?|ring|red|s)?|referal|refferal|invite link|discounts?|chh?oot)\b|(?:^|\s)[5५]\s*(?:%|percent|प्रतिशत)|रेफ़?र|छूट|डिस्काउंट/i.test(query)) {
      return topics.find(row => row[0] === 'referral');
    }
    const v = vector(terms(query));
    let best = .46, result;
    for (const {features, row} of samples) {
      let score = 0;
      for (const [token, weight] of features) score += weight * (v.get(token) || 0);
      if (score > best) { best = score; result = row; }
    }
    return result;
  }

  const dialog = document.createElement('dialog');
  dialog.className = 'pixel-help';
  dialog.setAttribute('data-no-i18n', '');
  dialog.setAttribute('aria-labelledby', 'pixel-help-name');
  dialog.innerHTML = `
    <div class="ph-top">
      <span class="ph-orb" aria-hidden="true">✦</span>
      <div><strong id="pixel-help-name">Ask Pixel</strong><small class="ph-tag"></small></div>
      <button type="button" class="ph-close">×</button>
    </div>
    <div class="ph-log" role="log" aria-live="polite" aria-relevant="additions" tabindex="0"></div>
    <div class="ph-choices"></div>
    <div class="ph-compose">
      <input class="ph-question" type="text" maxlength="220" autocomplete="off" autocapitalize="sentences" spellcheck="false" enterkeyhint="send">
      <button type="button" class="ph-send" disabled>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20V4m-7 7 7-7 7 7"/></svg>
      </button>
    </div>
    <div class="ph-foot"><span></span><a href="https://wa.me/918800002250" target="_blank" rel="noopener noreferrer">WhatsApp ↗</a></div>`;
  const find = selector => dialog.querySelector(selector);
  const input = find('.ph-question'), log = find('.ph-log'), send = find('.ph-send');
  function local(en, hi) { return document.documentElement.lang.startsWith('hi') ? hi : en; }

  function message(text, user = false, row) {
    const bubble = document.createElement('div');
    bubble.className = user ? 'ph-mine' : 'ph-reply';
    bubble.textContent = text;
    if (row) {
      const link = document.createElement('a');
      link.href = row[1];
      link.textContent = local(row[2], row[3]) + ' →';
      link.addEventListener('click', () => dialog.close());
      bubble.append(link);
    }
    log.append(bubble);
    while (log.childElementCount > 20) log.firstElementChild.remove();
    log.scrollTop = log.scrollHeight;
  }

  function answer(question, topic) {
    input.value = '';
    send.disabled = true;
    if (!question) return;
    if (/@|https?:|(?:\d[\s-]*){4}|(?:password|pin|otp)\s*[:=]/i.test(question)) {
      message(local('Please leave out personal details, links, passwords and codes. Ask a general question instead.', 'निजी जानकारी, लिंक, पासवर्ड या कोड न लिखें। सिर्फ़ अपना सवाल पूछें।'));
      return;
    }
    message(question, true);
    const row = topic ? topics.find(item => item[0] === topic) : match(question);
    const hinglish = /\b(?:hai|hain|ho|kya|kyu|kaise|kese|karu|kare|karne|karo|khud|milta|milega|milegi|kitna|kitni|chh?oot|mujhe|dost|kab|agle|chalega|lagega|hoga|pe|par|bhi|nahi|nhi)\b/i.test(question);
    if (row?.[0] === 'referral' && !window.pixel3dReferrals?.enabled() && !window.pixel3dCustomer?.demo) {
      message(local('Open Refer a business to check whether rewards are available for your account.',
        'रिवॉर्ड की उपलब्धता देखने के लिए बिज़नेस को रेफ़र करें खोलें।'), false, row);
      return;
    }
    if (row) message(hinglish && row[7] ? row[7] : local(row[4], row[5]), false, row);
    else message(local('I can help with Pixel3D services, demos and orders. For anything else, ask the studio directly.', 'मैं Pixel3D की सेवाओं, डेमो और ऑर्डर में मदद कर सकता हूँ। दूसरे सवालों के लिए स्टूडियो से बात करें।'), false, topics.find(item => item[0] === 'help'));
  }
  function reset() {
    log.replaceChildren();
    input.value = '';
    send.disabled = true;
    if (!dialog.open) return;
    dialog.lang = document.documentElement.lang;
    find('.ph-tag').textContent = local('AI FAQ assistant · On this device', 'आपके डिवाइस पर चलने वाला AI सहायक');
    find('.ph-close').setAttribute('aria-label', local('Close chat', 'चैट बंद करें'));
    send.setAttribute('aria-label', local('Send question', 'सवाल भेजें'));
    input.placeholder = local('Ask about Pixel3D…', 'Pixel3D के बारे में पूछें…');
    input.setAttribute('aria-label', input.placeholder);
    log.setAttribute('aria-label', local('Conversation', 'बातचीत'));
    find('.ph-foot span').textContent = local('Chat clears when closed', 'बंद करने पर चैट मिट जाएगी');
    message(local('Hi! How can I help with your website? Try a question below, or write in English or Hinglish.', 'नमस्ते! वेबसाइट के बारे में क्या जानना चाहते हैं? नीचे चुनें या अपना सवाल लिखें।'));
    const choices = find('.ph-choices');
    choices.replaceChildren();
    for (const [key, en, hi] of [['demo','Free demo','मुफ़्त डेमो'], ['price','Pricing','कीमत'], ['delivery','Delivery time','कितना समय'], ['tracking','Track order','ऑर्डर देखें'], ['referral','Referrals','रेफ़रल']]) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = local(en, hi);
      btn.addEventListener('click', () => answer(btn.textContent, key));
      choices.append(btn);
    }
  }
  document.body.append(dialog);
  document.addEventListener('click', event => {
    if (!event.target.closest('[data-support-open], .ask-pixel') || dialog.open) return;
    event.preventDefault();
    dialog.showModal();
    reset();
    if (!matchMedia('(pointer: coarse)').matches) input.focus();
  });
  document.addEventListener('p3d-language', () => { if (dialog.open) reset(); });
  find('.ph-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', reset);
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  });
  window.addEventListener('pagehide', () => { if (dialog.open) dialog.close(); reset(); });
  input.addEventListener('input', () => { send.disabled = !input.value.trim(); });
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); answer(input.value.trim()); }
  });
  send.addEventListener('click', () => { answer(input.value.trim()); input.focus(); });
})();
