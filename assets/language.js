(() => {
  'use strict';
  // Translate only known interface copy. Never rebuild forms or send text to a service.
  const strings = {
  "Too many new orders. Wait 10 minutes, then try again.": "बहुत सारे नए ऑर्डर मिले हैं। 10 मिनट बाद दोबारा कोशिश करें।",
  "Too many attempts. Wait at least a minute and try again.": "बहुत सारी कोशिशें हुई हैं। कम से कम एक मिनट बाद दोबारा कोशिश करें।",
  "Please sign in again.": "कृपया दोबारा साइन इन करें।",
  "Work": "हमारा काम",
  "Services": "सेवाएँ",
  "Process": "प्रक्रिया",
  "Tech Reels": "टेक रील्स",
  "Support": "सहायता",
  "Refer a business": "बिज़नेस को रेफ़र करें",
  "Create an account": "अकाउंट बनाएँ",
  "Sign in": "लॉग इन",
  "Dashboard": "डैशबोर्ड",
  "Light mode": "लाइट मोड",
  "Dark mode": "डार्क मोड",
  "Design & development studio": "डिज़ाइन और डेवलपमेंट स्टूडियो",
  "We build": "हम बनाते हैं",
  "digital": "डिजिटल",
  "experiences.": "अनुभव।",
  "Interactive 3D websites, online stores and apps for businesses in Pune and beyond.": "पुणे और पूरे भारत के बिज़नेस के लिए इंटरैक्टिव 3D वेबसाइट, ऑनलाइन स्टोर और ऐप।",
  "Get Free Demo": "फ़्री डेमो लें",
  "Explore Our Work": "हमारा काम देखें",
  "Drag to rotate": "घुमाने के लिए खींचें",
  "Portfolio": "पोर्टफ़ोलियो",
  "Selected work": "चुनिंदा काम",
  "Open demo": "डेमो देखें",
  "Café · Interactive menu": "कैफ़े · इंटरैक्टिव मेन्यू",
  "Fitness · Memberships": "फ़िटनेस · मेंबरशिप",
  "Jewellery · Catalogue": "ज्वेलरी · कैटलॉग",
  "Corporate · Enquiries": "कॉर्पोरेट · पूछताछ",
  "Admin panel · Reports": "एडमिन पैनल · रिपोर्ट",
  "Interactive studio concepts. All business names and data are samples.": "ये हमारे इंटरैक्टिव डेमो हैं। सभी बिज़नेस नाम और डेटा उदाहरण हैं।",
  "Get a demo for your business": "अपने बिज़नेस के लिए डेमो लें",
  "What we build": "हमारी सेवाएँ",
  "Choose a service to see what’s included and discuss your project.": "सेवा चुनें, उसकी जानकारी देखें और अपने प्रोजेक्ट पर बात करें।",
  "Interactive 3D websites": "इंटरैक्टिव 3D वेबसाइट",
  "A mobile-friendly website with 3D visuals, contact forms and WhatsApp enquiries.": "3D विज़ुअल, संपर्क फ़ॉर्म और WhatsApp के साथ मोबाइल पर आसानी से चलने वाली वेबसाइट।",
  "Discuss on WhatsApp": "WhatsApp पर बात करें",
  "Explore demo": "डेमो देखें",
  "E-commerce websites": "ई-कॉमर्स वेबसाइट",
  "A searchable product catalogue, cart and checkout tailored to your shop.": "आपके स्टोर के लिए सर्च वाला प्रोडक्ट कैटलॉग, कार्ट और चेकआउट।",
  "View catalogue": "कैटलॉग देखें",
  "Restaurant QR menus": "रेस्टोरेंट के लिए QR मेन्यू",
  "A scannable menu with categories, item details and mobile ordering options.": "QR स्कैन करके मेन्यू, व्यंजनों की जानकारी और मोबाइल से ऑर्डर करने के विकल्प देखें।",
  "View menu concept": "मेन्यू का डेमो देखें",
  "Business admin dashboards": "बिज़नेस एडमिन डैशबोर्ड",
  "Track enquiries, orders and activity with charts and filters built around your workflow.": "चार्ट और फ़िल्टर से पूछताछ, ऑर्डर और काम की प्रगति देखें।",
  "Original price": "मूल कीमत",
  "5% referral discount": "रेफ़रल पर 5% की छूट",
  "Net amount": "छूट के बाद की राशि",
  "Remaining balance": "बाकी राशि",
  "Referral rewards": "रेफ़रल के इनाम",
  "Available 5% rewards": "5% छूट के उपलब्ध इनाम",
  "Pending referrals": "लंबित रेफ़रल",
  "View referral details": "रेफ़रल की जानकारी देखें",
  "5% off your next order": "आपके अगले ऑर्डर पर 5% की छूट",
  "Your 5% referral discount is applied automatically.": "आपके रेफ़रल की 5% छूट अपने आप लागू हो जाती है।",
  "This invite is not valid for this order. Go back and untick the referral code.": "यह निमंत्रण इस ऑर्डर के लिए मान्य नहीं है। पीछे जाकर रेफ़रल कोड का टिक हटा दें।",
  "Your price has changed. Reload and review the new total before paying.": "कीमत बदल गई है। पेज फिर से खोलें और भुगतान से पहले नई कुल राशि जाँचें।",
  "Opening referrals...": "रेफ़रल खोल रहे हैं...",
  "Demo only · Simulate a verified advance": "सिर्फ़ डेमो · सत्यापित अग्रिम भुगतान का उदाहरण देखें",
  "5% off": "5% की छूट",
  "Referral discount applied": "रेफ़रल की छूट लागू हो गई है",
  "Custom mobile apps": "कस्टम मोबाइल ऐप",
  "Plan the customer journey, prototype the key screens and build a mobile app for your business.": "ग्राहक की ज़रूरत के अनुसार स्क्रीन का डेमो और बिज़नेस के लिए मोबाइल ऐप बनवाएँ।",
  "From brief to launch": "आइडिया से लॉन्च तक",
  "Tell us your idea": "अपना आइडिया बताएँ",
  "Sign in, choose a website package and tell us what your business needs.": "लॉग इन करें, वेबसाइट पैकेज चुनें और अपनी ज़रूरत बताएँ।",
  "See a free demo": "फ़्री डेमो देखें",
  "Choose the pay-after-demo option to review a homepage concept before paying.": "पेमेंट से पहले होमपेज देखने के लिए डेमो के बाद भुगतान का विकल्प चुनें।",
  "Approve and go live": "मंज़ूरी दें और लाइव करें",
  "Most websites take 3–4 days once work starts. Small changes are free for 7 days after delivery.": "काम शुरू होने के बाद अक्सर 3–4 दिन लगते हैं। डिलीवरी के बाद 7 दिन तक छोटे बदलाव मुफ़्त हैं।",
  "Website plans": "वेबसाइट प्लान",
  "Get your free demo": "फ़्री डेमो लें",
  "Sign in to see pricing and payment options": "कीमत और भुगतान के विकल्प देखने के लिए लॉग इन करें",
  "Choose a package, request a free demo and track your order from your account.": "पैकेज चुनें, फ़्री डेमो माँगें और अकाउंट से अपना ऑर्डर ट्रैक करें।",
  "Retry loading plans": "प्लान फिर लोड करें",
  "Track new orders in": "नए ऑर्डर यहाँ देखें",
  "My dashboard": "मेरा डैशबोर्ड",
  "1 Package": "1 पैकेज",
  "2 Details": "2 जानकारी",
  "3 Payment": "3 भुगतान",
  "4 Pay": "4 पे करें",
  "Choose your package": "पैकेज चुनें",
  "1-page 3D website": "एक पेज की 3D वेबसाइट",
  "WhatsApp button": "WhatsApp बटन",
  "Ready in 3–4 days": "3–4 दिन में तैयार",
  "Most popular": "लोकप्रिय",
  "Up to 4 sections": "4 सेक्शन तक",
  "3D hero and animations": "3D डिज़ाइन और एनिमेशन",
  "Contact form and Maps": "संपर्क फ़ॉर्म और मैप",
  "Multi-page 3D website": "कई पेज की 3D वेबसाइट",
  "Product or menu showcase": "प्रोडक्ट या मेन्यू की गैलरी",
  "Domain setup help": "डोमेन सेटअप में मदद",
  "One-time starting prices. We confirm the final quote with you on WhatsApp.": "ये शुरुआती एकमुश्त कीमतें हैं। अंतिम कीमत WhatsApp पर तय होगी।",
  "Next": "आगे",
  "Your details": "आपकी जानकारी",
  "See how we use these details in our": "आपकी जानकारी का उपयोग समझने के लिए पढ़ें हमारी",
  "privacy notice": "प्राइवेसी सूचना",
  "Your name": "आपका नाम",
  "Business name and type": "बिज़नेस का नाम और प्रकार",
  "WhatsApp number": "WhatsApp नंबर",
  "What do you need? (optional)": "आपकी ज़रूरत (वैकल्पिक)",
  "Back": "पीछे",
  "Choose payment type": "भुगतान का तरीका चुनें",
  "Partial payment": "आंशिक भुगतान",
  "Pay 50% now and 50% on delivery.": "50% अभी और 50% डिलीवरी पर दें।",
  "Full payment": "पूरा भुगतान",
  "Pay 100% now.": "100% अभी दें।",
  "Package": "पैकेज",
  "Package total": "पैकेज की कीमत",
  "Pay now": "अभी भुगतान करें",
  "Balance on delivery": "डिलीवरी पर बाकी",
  "Order first, pay after free demo": "पहले ऑर्डर करें, फ़्री डेमो के बाद भुगतान करें",
  "Open WhatsApp": "WhatsApp खोलें",
  "Pay": "भुगतान",
  "Check that your UPI app shows": "भुगतान से पहले UPI ऐप में नाम जाँचें",
  "before you confirm.": "दिखना चाहिए।",
  "Open my UPI app": "UPI ऐप खोलें",
  "Or scan this QR code with any UPI app": "या किसी UPI ऐप से QR कोड स्कैन करें",
  "Copy UPI ID": "UPI आईडी कॉपी करें",
  "If an app button does not open, scan the QR or copy the UPI ID and paste it in your UPI app.": "ऐप न खुले तो QR स्कैन करें या UPI आईडी कॉपी करके ऐप में डालें।",
  "I have paid, send screenshot": "भुगतान कर दिया, स्क्रीनशॉट भेजें",
  "Check your balance in": "बाकी रकम देखें",
  "after the studio verifies your payment.": "में, स्टूडियो की पुष्टि के बाद।",
  "Tech education": "टेक सीखें",
  "Hinglish · 1 min": "हिंग्लिश · 1 मिनट",
  "English · 1 min": "अंग्रेज़ी · 1 मिनट",
  "Play Reel": "रील चलाएँ",
  "How does email verification work?": "ईमेल वेरिफ़िकेशन कैसे होता है?",
  "What happens when you sign up?": "साइन अप करने पर क्या होता है?",
  "What happens when you click a website?": "वेबसाइट पर क्लिक करने पर क्या होता है?",
  "Customer reviews": "ग्राहकों की राय",
  "Worked with us": "हमारे साथ काम किया है",
  "Share your experience with the studio. Reviews are checked against completed projects and published only with permission.": "अपना अनुभव बताएँ। हम पूरा हुआ प्रोजेक्ट जाँचने के बाद आपकी मंज़ूरी से ही रिव्यू प्रकाशित करेंगे।",
  "Leave a review": "रिव्यू दें",
  "Hi, I’m Bhavesh Matade": "नमस्ते, मैं Bhavesh Matade हूँ",
  "I run Pixel3D Studio in Pune and study Cyber and Digital Science. I work directly with you from the first demo to launch.": "मैं पुणे में Pixel3D Studio चलाता हूँ और साइबर और डिजिटल साइंस की पढ़ाई करता हूँ। पहले डेमो से लॉन्च तक मैं सीधे आपके साथ काम करता हूँ।",
  "Have a question": "कोई सवाल है",
  "Help before and after your website goes live.": "वेबसाइट लाइव होने से पहले और बाद में मदद पाएँ।",
  "Support hours: Mon–Sat, 10 AM–8 PM IST": "सोमवार से शनिवार, सुबह 10 से रात 8 बजे तक (भारतीय समय)",
  "Queries and feedback": "सवाल और सुझाव",
  "Ask Pixel": "Pixel से पूछें",
  "Question about your order, payment or website? Fill the support form and I will contact you on WhatsApp.": "ऑर्डर, भुगतान या वेबसाइट से जुड़ा सवाल है? सहायता फ़ॉर्म भरें। मैं WhatsApp पर संपर्क करूँगा।",
  "Customer Query / Support": "सहायता फ़ॉर्म",
  "Customer Feedback": "सुझाव दें",
  "How long does a website take?": "वेबसाइट बनने में कितना समय लगता है?",
  "Most websites are ready in 3–4 days after the project starts. For bigger projects I will tell you the exact date before we start.": "अधिकतर वेबसाइट 3–4 दिन में बन जाती हैं। बड़े प्रोजेक्ट के लिए शुरू करने से पहले तारीख बताऊँगा।",
  "Where can I see prices?": "कीमत कहाँ दिखेगी?",
  "Sign in to your account": "लॉग इन करें",
  "to view package prices and payment options.": "और पैकेज की कीमत और भुगतान के विकल्प देखें।",
  "Is the demo really free?": "क्या डेमो मुफ़्त है?",
  "Yes. Sign in and request a free demo of your 3D homepage.": "हाँ। लॉग इन करके 3D होमपेज का फ़्री डेमो माँगें।",
  "Can I ask for changes later?": "क्या बाद में बदलाव करवा सकते हैं?",
  "Yes. Small changes are free for 7 days after delivery. For bigger updates later, just message me for a quote.": "हाँ। डिलीवरी के बाद 7 दिन तक छोटे बदलाव मुफ़्त हैं। बड़े बदलाव की कीमत जानने के लिए मैसेज करें।",
  "Where is my order status?": "ऑर्डर की स्थिति कहाँ दिखेगी?",
  "Sign in and open My dashboard. Contact support if you need help with an order.": "लॉग इन करके मेरा डैशबोर्ड खोलें। ज़रूरत हो तो सहायता टीम से संपर्क करें।",
  "Contact us": "संपर्क करें",
  "Questions? Reach out directly.": "सवाल हैं? सीधे बात करें।",
  "Call": "कॉल",
  "Chat now": "अभी बात करें",
  "Email": "ईमेल",
  "Privacy notice": "प्राइवेसी सूचना",
  "Back to top ↑": "ऊपर जाएँ ↑",
  "Change email": "ईमेल बदलें",
  "Resend code": "कोड दोबारा भेजें",
  "Send sign-in code": "लॉग इन कोड भेजें",
  "Send verification code": "वेरिफ़िकेशन कोड भेजें",
  "Verify and continue": "पुष्टि करके आगे बढ़ें",
  "Verify and sign in": "पुष्टि करके लॉग इन करें",
  "Email code": "ईमेल कोड",
  "Email address": "ईमेल पता",
  "Full name": "पूरा नाम",
  "Enter the code for": "इस ईमेल पर आया कोड डालें",
  "Sign in to the studio": "स्टूडियो में लॉग इन करें",
  "Websites with depth.": "वेबसाइट का 3D अनुभव।",
  "Enter your details to get an email code. Already registered? Choose Sign in.": "ईमेल पर कोड पाने के लिए जानकारी भरें। पहले से अकाउंट है? लॉग इन करें।",
  "We’ll email you a one-time code to sign in.": "लॉग इन करने के लिए हम आपके ईमेल पर एक कोड भेजेंगे।",
  "Explore our interactive café, fitness and jewellery demos.": "कैफ़े, फ़िटनेस और ज्वेलरी के इंटरैक्टिव डेमो देखें।",
  "View demos": "डेमो देखें",
  "Demo preview. Try": "डेमो में ईमेल डालें",
  "with code": "और कोड डालें",
  "Enter a valid email address.": "सही ईमेल पता दर्ज करें।",
  "Use an example.com email address in preview, like customer@example.com.": "डेमो में example.com वाला ईमेल डालें, जैसे customer@example.com।",
  "Enter a name with 100 characters or fewer.": "नाम 100 अक्षर या उससे छोटा रखें।",
  "Verifying your code…": "कोड की जाँच हो रही है…",
  "Preparing the preview code…": "डेमो कोड तैयार हो रहा है…",
  "Sending your code…": "कोड भेज रहे हैं…",
  "Use 123456 to continue in preview.": "डेमो में आगे बढ़ने के लिए 123456 डालें।",
  "Check your inbox for the sign-in code.": "लॉग इन कोड के लिए अपना ईमेल देखें।",
  "Couldn’t connect to the sign-in service. Try again.": "लॉग इन सेवा से संपर्क नहीं हुआ। फिर कोशिश करें।",
  "Enter the code from your email.": "ईमेल पर आया कोड डालें।",
  "That preview code is incorrect. Try 123456.": "डेमो कोड गलत है। 123456 डालें।",
  "Couldn’t verify the code. Check it and try again.": "कोड की पुष्टि नहीं हुई। जाँचकर फिर कोशिश करें।",
  "Opening your plans...": "प्लान खुल रहे हैं…",
  "Opening your dashboard...": "डैशबोर्ड खुल रहा है…",
  "Couldn’t load the sign-in service. Refresh the page to try again.": "लॉग इन सेवा उपलब्ध नहीं है। पेज फिर लोड करें।",
  "Loading your dashboard…": "डैशबोर्ड लोड हो रहा है…",
  "Customer dashboard": "ग्राहक डैशबोर्ड",
  "Sign in to see your orders and payment updates.": "ऑर्डर और भुगतान की जानकारी के लिए लॉग इन करें।",
  "Demo preview · Sample data": "डेमो · उदाहरण के ऑर्डर",
  "My orders": "मेरे ऑर्डर",
  "Track your website requests and payments.": "अपनी वेबसाइट और भुगतान की स्थिति देखें।",
  "See packages": "पैकेज देखें",
  "Contact support": "सहायता लें",
  "Explore website demos": "वेबसाइट डेमो देखें",
  "Privacy and data requests": "प्राइवेसी और डेटा से जुड़े अनुरोध",
  "Refresh": "रीफ़्रेश करें",
  "Sign out": "लॉग आउट",
  "Your account": "आपका अकाउंट",
  "Need help?": "मदद चाहिए?",
  "No orders yet": "अभी कोई ऑर्डर नहीं है",
  "Choose a website package to start your first order.": "पहला ऑर्डर करने के लिए वेबसाइट पैकेज चुनें।",
  "Include your order reference when you contact the studio about an order or payment.": "ऑर्डर या भुगतान के बारे में संपर्क करते समय अपना ऑर्डर नंबर बताएँ।",
  "View pricing and payment options": "कीमत और भुगतान के विकल्प देखें",
  "Orders": "ऑर्डर",
  "In progress": "काम जारी है",
  "Total verified payments": "कुल सत्यापित भुगतान",
  "Request received": "अनुरोध मिला",
  "In discussion": "बातचीत जारी",
  "Approved": "मंज़ूर",
  "Completed": "पूरा हुआ",
  "Closed": "बंद",
  "Cancelled": "रद्द",
  "Status pending": "स्थिति की प्रतीक्षा",
  "Payment pending": "भुगतान बाकी",
  "Paid and verified": "भुगतान की पुष्टि हुई",
  "Part payment verified": "आंशिक भुगतान की पुष्टि हुई",
  "Pay after demo": "डेमो के बाद भुगतान",
  "Requested": "ऑर्डर की तारीख",
  "Payment plan": "भुगतान का तरीका",
  "50% advance": "50% अग्रिम",
  "Package price": "पैकेज की कीमत",
  "Verified paid": "सत्यापित भुगतान",
  "Remaining at package price": "पैकेज के अनुसार बाकी",
  "Ask about this order": "इस ऑर्डर के बारे में पूछें",
  "Project progress": "प्रोजेक्ट की प्रगति",
  "Download pro forma PDF": "प्रो फ़ॉर्मा PDF डाउनलोड करें",
  "Couldn’t prepare your PDF. Refresh your orders and try again.": "PDF तैयार नहीं हुई। ऑर्डर रीफ़्रेश करके फिर कोशिश करें।",
  "Orders updated.": "ऑर्डर अपडेट हो गए।",
  "You’re signed out.": "आप लॉग आउट हो गए हैं।",
  "Couldn’t sign out. Try again.": "लॉग आउट नहीं हुआ। फिर कोशिश करें।",
  "Welcome back.": "फिर से स्वागत है।",
  "Your account is ready. You’re signed in.": "अकाउंट तैयार है। आप लॉग इन हैं।",
  "This email already has an account. You’re signed in to it.": "इस ईमेल पर पहले से अकाउंट है। आपने उसमें लॉग इन किया है।",
  "Couldn’t load your orders. Try refreshing.": "ऑर्डर नहीं दिख सके। पेज रीफ़्रेश करें।",
  "Couldn’t load your session. Please try signing in again.": "सेशन नहीं मिला। फिर से लॉग इन करें।",
  "Please enter your name and business name.": "अपना और अपने बिज़नेस का नाम डालें।",
  "Please enter a valid WhatsApp number.": "सही WhatsApp नंबर डालें।",
  "Saving your enquiry...": "आपका अनुरोध सेव हो रहा है…",
  "Please restore your original selections, or reload to start a new checkout.": "वही विकल्प फिर चुनें या नए ऑर्डर के लिए पेज रीफ़्रेश करें।",
  "Could not save your enquiry. Please try again.": "अनुरोध सेव नहीं हुआ। फिर कोशिश करें।",
  "Preview order saved. No payment or WhatsApp message was sent.": "डेमो ऑर्डर सेव हुआ। भुगतान या WhatsApp मैसेज नहीं भेजा गया।",
  "Open my dashboard": "मेरा डैशबोर्ड खोलें",
  "Enquiry saved. Use the link below to open WhatsApp.": "अनुरोध सेव हुआ। नीचे के लिंक से WhatsApp खोलें।",
  "Checking your account...": "अकाउंट की जाँच हो रही है…",
  "Loading your plans...": "प्लान लोड हो रहे हैं…",
  "Checkout is temporarily unavailable. Please try again.": "चेकआउट अभी उपलब्ध नहीं है। फिर कोशिश करें।",
  "Checkout is temporarily unavailable. Refresh to try again.": "चेकआउट अभी उपलब्ध नहीं है। पेज रीफ़्रेश करें।",
  "Copied!": "कॉपी हुआ!",
  "Copy it from above": "ऊपर से कॉपी करें",
  "Menu": "मेन्यू",
  "Previous demo": "पिछला डेमो",
  "Next demo": "अगला डेमो",
  "Close video": "वीडियो बंद करें",
  "Main": "मुख्य",
  "Interactive sample websites": "इंटरैक्टिव वेबसाइट डेमो",
  "Interactive violet 3D sculpture. Drag or use arrow keys to rotate.": "बैंगनी 3D आकृति। घुमाने के लिए खींचें या तीर वाली कुंजी दबाएँ।",
  "e.g. Rahul Sharma": "जैसे राहुल शर्मा",
  "e.g. Sai Café, Pune": "जैसे साई कैफ़े, पुणे",
  "Colours, features, deadline…": "रंग, फीचर, समय सीमा…",
  "Too many attempts. Wait a moment and try again.": "बहुत बार कोशिश की गई। थोड़ी देर बाद फिर कोशिश करें।",
  "Couldn’t send a code. Check your email address and try again.": "कोड नहीं भेज सके। ईमेल पता जाँचकर फिर कोशिश करें।",
  "Couldn’t send a code. Check your email address or choose Create an account if you’re new.": "कोड नहीं भेज सके। ईमेल जाँचें या पहली बार आए हैं तो अकाउंट बनाएँ।",
  "That code is invalid or has expired. Request a new one.": "कोड गलत है या समय समाप्त हो गया है। नया कोड माँगें।",
  "Create account": "अकाउंट बनाएँ",
  "Sign up": "साइन अप",
  "Pixel3D Tech Explained": "Pixel3D के साथ टेक सीखें",
  "Pixel3D Studio home": "Pixel3D Studio होम",
  "Refer a friend": "दोस्त को आमंत्रित करें",
  "Request a demo": "डेमो माँगें"
};
  const button = document.querySelector('[data-lang]');
  const key = 'p3d-language';
  const originals = new WeakMap();
  const skip = 'script,style,textarea,svg,noscript,[data-lang],[data-no-i18n],#auth-code-email,#dashboard-email,#payment-upi-id,#payment-payee,#review-list,#client-work';
  let hindi = false;
  try { hindi = localStorage.getItem(key) === 'hi'; } catch {}
  function translation(s) {
    if (Object.hasOwn(strings, s)) return strings[s];
    if (/^Resend code \(\d+s\)$/.test(s)) return s.replace('Resend code','कोड दोबारा भेजें');
    if (/^Welcome, .+\.$/.test(s)) return s.replace('Welcome, ','स्वागत है, ');
    if (/^Order [A-Z0-9-]+$/.test(s)) return s.replace('Order ', 'ऑर्डर ');
    if (/^(Starter|Business|Premium) website$/.test(s)) return s.replace(' website',' वेबसाइट');
    return s;
  }
  function update(node) {
    if (!node.parentElement || node.parentElement.closest(skip)) return;
    const saved = originals.get(node);
    const raw = saved?.display === node.data ? saved.raw : node.data;
    const content = raw.trim();
    if (!content) return;
    const display = hindi ? raw.replace(content, () => translation(content)) : raw;
    if (node.data !== display) {
      originals.set(node, { raw, display });
      node.data = display;
    }
  }
  function scan(root) {
    if (root.nodeType === Node.TEXT_NODE) return update(root);
    if (root.nodeType !== Node.ELEMENT_NODE || root.closest(skip)) return;
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) update(walk.currentNode);
  }
  const labels = [];
  for (const el of document.querySelectorAll('[aria-label],[placeholder]')) {
    for (const attr of ['aria-label','placeholder']) {
      const raw = el.getAttribute(attr);
      if (raw && el !== button && !el.closest(skip) && Object.hasOwn(strings, raw)) labels.push({ el, attr, raw });
    }
  }
  function apply() {
    const lang = hindi ? 'hi' : 'en';
    document.documentElement.lang = lang;
    button.lang = hindi ? 'en' : 'hi';
    button.textContent = hindi ? 'EN' : 'हिंदी';
    button.setAttribute('aria-label', hindi ? 'Switch to English' : 'हिंदी में देखें');
    for (const {el, attr, raw} of labels) el.setAttribute(attr, hindi ? translation(raw) : raw);
    scan(document.body);
    document.dispatchEvent(new CustomEvent('p3d-language',{detail:{lang}}));
  }
  button.addEventListener('click', () => {
    hindi = !hindi;
    try { localStorage.setItem(key, hindi ? 'hi' : 'en'); } catch {}
    apply();
  });
  apply();
  // Checkout status, OTP timer and dashboard cards can arrive after page load.
  new MutationObserver(changes => {
    if (!hindi) return;
    for (const change of changes) {
      if (change.type === 'characterData') update(change.target);
      else change.addedNodes.forEach(scan);
    }
  }).observe(document.body, { childList:true, subtree:true, characterData:true });
})();
