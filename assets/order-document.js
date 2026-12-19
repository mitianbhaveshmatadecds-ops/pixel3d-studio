(() => {
  'use strict';

  // One-page, text-selectable A4 PDF with embedded drawing commands and standard fonts.
  // Only the customer-visible order snapshot is used. No owner billing action is triggered.
  function create(order, demo) {
    const { id, service, total_amount: total, verified_paid_amount: paid, payment_percent: percent } = order;
    const discount = order.discount_amount ?? 0;
    if (!/^[a-z\d-]{1,64}$/i.test(id) || !['Starter', 'Business', 'Premium'].includes(service) ||
        !Number.isSafeInteger(total) || total <= 0 || !Number.isSafeInteger(paid) ||
        !Number.isSafeInteger(discount) || discount < 0 || !Number.isSafeInteger(total + discount) ||
        paid < 0 || paid > total || ![50, 100].includes(percent)) throw new Error('Invalid order');
    const inr = (n) => 'INR ' + n.toLocaleString('en-IN');
    const date = (d) => new Intl.DateTimeFormat('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata'
    }).format(d);

    const ink = '0.08 0.07 0.17', violet = '0.36 0.19 0.73', lilac = '0.94 0.92 1';
    const grey = '0.31 0.28 0.41', white = '1 1 1', green = '0.04 0.39 0.26';
    const commands = [];
    function rect(x, y, w, h, colour) {
      commands.push(colour + ' rg ' + [x, 842 - y - h, w, h].join(' ') + ' re f');
    }
    function text(value, x, y, size, colour = ink, font = 'R') {
      // Limit the stream to ASCII so byte offsets and escaped string boundaries are exact.
      const safe = String(value).replace(/[^\x20-\x7e]/g, ' ').replace(/[\\()]/g, '\\$&');
      commands.push('BT /' + font + ' ' + size + ' Tf ' + colour + ' rg ' + x + ' ' +
        (842 - y) + ' Td (' + safe + ') Tj ET');
    }
    rect(0, 0, 595, 9, violet);
    rect(0, 9, 595, 150, ink);
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 3; col++) {
        if (row === 0 || row === 2 || col === 0 || (col === 2 && row === 1)) {
          rect(42 + col * 7, 33 + row * 7, 6, 6, row === 3 ? '0.7 0.6 1' : white);
        }
      }
    }
    text('Pixel3D Studio', 74, 52, 16, white, 'B');
    text(demo ? 'DEMO / SAMPLE ONLY' : 'ORDER ESTIMATE', 419, 52, 11, lilac, 'B');
    text('Pro forma invoice', 42, 117, 34, white, 'B');
    text('GENERATED IN INDIA', 419, 96, 9, lilac, 'B');
    text(date(new Date()), 419, 116, 13, white, 'B');
    text('ORDER REFERENCE', 42, 202, 10, violet, 'B');
    text(id, 42, 225, 10, ink, 'M');
    text('REQUESTED', 42, 274, 10, violet, 'B');
    text(date(new Date(order.created_at)), 42, 296, 13, ink, 'B');
    text('PAYMENT PLAN', 311, 274, 10, violet, 'B');
    text(percent === 50 ? '50% advance' : 'Full payment', 311, 296, 13, ink, 'B');
    rect(42, 331, 511, 40, lilac);
    text('WEBSITE PACKAGE', 57, 356, 10, violet, 'B');
    text('AMOUNT', 380, 356, 10, violet, 'B');
    text(service + ' website' + (discount ? ' / Original price' : ''), 57, 400, 14, ink, 'B');
    text(inr(total + discount), 380, 400, 14, ink, 'B');
    if (discount) {
      text('5% referral discount', 57, 431, 13, green);
      text('- ' + inr(discount), 380, 431, 14, green, 'B');
      text('Net amount', 57, 462, 14, ink, 'B');
      text(inr(total), 380, 462, 14, ink, 'B');
    }
    const offsetY = discount ? 46 : 0;
    rect(42, 434 + offsetY, 511, 1, lilac);
    text('Verified payments', 57, 464 + offsetY, 14, grey);
    text(inr(paid), 380, 464 + offsetY, 14, green, 'B');
    rect(42, 489 + offsetY, 511, 58, ink);
    text(discount ? 'Remaining balance' : 'Remaining at package price', 57, 524 + offsetY, 15, white, 'B');
    text(inr(total - paid), 380, 524 + offsetY, 16, white, 'B');
    text('About this document', 42, 611, 14, ink, 'B');
    text('This estimate uses the order total and verified payments shown in your dashboard.', 42, 637, 11, grey);
    text('It is not a final invoice, tax invoice or payment receipt. The final quote may change.', 42, 656, 11, grey);
    text('For an issued bill, contact Pixel3D Studio with your order reference.', 42, 675, 11, grey);
    if (demo) text('DEMO ONLY   /   Sample order and amounts. No payment is due.', 42, 717, 12, violet, 'B');
    rect(42, 768, 511, 1, lilac);
    text('Pixel3D Studio', 42, 793, 12, violet, 'B');
    text('Pune, India', 42, 811, 10, grey);
    text('01 / 01', 503, 798, 11, grey, 'M');

    const content = commands.join('\n') + '\n';
    const objects = [
      '<< /Type /Catalog /Pages 2 0 R >>',
      '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /R 4 0 R /B 5 0 R /M 6 0 R >> >> /Contents 7 0 R >>',
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>',
      '<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>',
      '<< /Length ' + content.length + ' >>\nstream\n' + content + 'endstream'
    ];
    let doc = '%PDF-1.4\n';
    const offsets = ['0000000000 65535 f \n'];
    objects.forEach((object, index) => {
      offsets.push(String(doc.length).padStart(10, '0') + ' 00000 n \n');
      doc += (index + 1) + ' 0 obj\n' + object + '\nendobj\n';
    });
    const offset = doc.length;
    doc += 'xref\n0 ' + offsets.length + '\n' + offsets.join('') +
      'trailer\n<< /Size ' + offsets.length + ' /Root 1 0 R >>\nstartxref\n' + offset + '\n%%EOF\n';
    return new Blob([doc], { type: 'application/pdf' });
  }

  function download(order, demo) {
    const url = URL.createObjectURL(create(order, demo));
    const link = document.createElement('a');
    try {
      link.href = url;
      link.download = 'Pixel3D-' + (demo ? 'DEMO-' : '') + 'Pro-Forma-' + order.id + '.pdf';
      document.body.append(link);
      link.click();
    } finally {
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
    }
  }
  window.pixel3dOrderDocument = Object.freeze({ download });
})();
