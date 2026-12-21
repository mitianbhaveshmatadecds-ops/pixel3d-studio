# Pixel3D Studio

Interactive websites and apps by Bhavesh Matade in Pune, India. The public site uses HTML, CSS and JavaScript on GitHub Pages. Supabase handles customer authentication and signed-in order operations.

## Local preview

Run `python -m http.server 8176 --bind 127.0.0.1` from this directory. Open [the homepage](http://127.0.0.1:8176/) or [the dashboard with sample orders](http://127.0.0.1:8176/dashboard.html?preview=1).

On loopback, default demo sign-in uses `customer@example.com` and the sample code `123456`. Use one tab to keep the demo session. Both checkout options save a local sample. They do not submit a real order or start payment. Ordinary contact, social and feedback links still go to external services. Avoid sharing a localhost invite with a client because it only works on the same computer.

## Site guide

- The homepage has a draggable WebGL sculpture, a static fallback image, reduced motion support, mobile navigation and a light or dark theme. Hindi and English controls cover the main page, checkout, login, signup and customer dashboard. The concept sites, privacy notice and PDF estimate are in English.
- The five interactive examples are Brew & Bean Café, IronPulse Fitness, Aurum Jewels, Northline Workplace and Business Analytics. These use sample content. The service menu covers 3D websites, e-commerce, restaurant QR menus, business dashboards and mobile apps.
- Tech Explained plays three studio videos on demand. The social link points to [@pixel3d.stdio](https://www.instagram.com/pixel3d.stdio/).
- Ask Pixel matches English, Hinglish and Hindi questions to studio FAQ answers on the device. It cannot read customer accounts, contact people or confirm payments. Chat clears on close.
- Referral codes are linked to signed-in accounts on the server. This tab retains an incoming code during sign-in. Only a new customer who opts in on their first order can credit the referring account. Their first verified payment, including a 50% advance, earns the referrer 5% off their next order. A free demo alone does not qualify. The server automatically applies one available reward per order. Rewards cannot be combined.
- For portfolio publication, verify a completed project privately and get explicit permission for the exact public credit, URL or text. Add only the approved public fields to the lists in `assets/public-work.js`. Empty lists stay hidden. Never put customer records, proof of purchase or internal notes there.
- Feedback and query buttons use the existing Google Forms. Support and service links let visitors initiate a WhatsApp conversation.

## Customer flows

Guests can browse the portfolio. Website package pricing and UPI options come from the authenticated checkout. Signing in through the demo section returns the customer to the plans. Regular sign-in opens the dashboard. Select Starter, Business or Premium, provide contact details and choose the free-demo or pay-now route. Final pricing is confirmed with the studio.

The dashboard displays order status and studio-verified payments. The downloadable pro forma PDF is a current estimate, with the remaining amount calculated at package price. Ask the studio for the final issued bill or receipt. Completed orders include a feedback link.

## Website permission records

Apply `supabase/migrations/20261220010000_pixel3d_permission_receipts.sql` after the earlier migrations and before publishing this frontend. Keep privileged credentials out of this repository. The English notice and both checkboxes use version `2026-12-20.1`. Preserve older notice versions when updating the wording.

Verified website signups submit a receipt after OTP verification. A failed confirmation offers a retry in the same tab. Existing account sign-ins do not create a new receipt. Checkout v3 saves each order and its receipt in one transaction. The older mobile APIs remain unchanged, so the history covers the updated website only. Never infer agreement from an existing account or order.

Signed-in customers can view and withdraw their own permissions. Authorized database administrators should review withdrawals in `pixel3d_web_private.permission_receipts` before using customer information for the withdrawn purpose. Withdrawal records the time and requires manual follow-up for work and email processing. It does not modify payments or cancel orders. Receipts are removed with their associated account or order.

## Credits

© Pixel3D Studio. See [LICENSE](LICENSE), the [Manrope license](assets/fonts/Manrope-LICENSE.txt) and the [Supabase client license](assets/supabase-LICENSE).
