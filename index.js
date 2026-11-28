const express = require('express');
const path = require('path');
const fs = require('node:fs');

const app = express();
const PORT = process.env.PORT || 4000;

const publicDirectory = path.join(__dirname, 'public');
const checkoutCsvPath = path.join(__dirname, 'checkout-records.csv');

const checkoutFields = [
  'shipping_first_name',
  'shipping_last_name',
  'shipping_country',
  'shipping_street',
  'shipping_city',
  'shipping_state',
  'shipping_zip',
  'contact_email',
  'payment_name',
  'payment_reference',
  'payment_expiration',
  'billing_street',
  'billing_city',
  'billing_state',
  'billing_zip'
];

function escapeCsvValue(value) {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function sendNotFound(_request, response) {
  response.status(404).sendFile(path.join(publicDirectory, '404.html'));
}

app.get('/404.html', sendNotFound);

app.post('/checkout-records', express.json({ limit: '4kb' }), (request, response) => {
  const { fulfillment, selections } = request.body ?? {};
  if (
    !['shipping', 'pickup'].includes(fulfillment) ||
    Object.keys(request.body).length !== 2 ||
    !selections ||
    typeof selections !== 'object' ||
    Object.keys(selections).length !== checkoutFields.length
  ) {
    return response.sendStatus(400);
  }

  const values = checkoutFields.map((field) => {
    const value = selections[field];

    if (fulfillment === 'pickup' && field.startsWith('shipping_')) {
      return value === null || value === '' ? '' : undefined;
    }

    if (typeof value === 'string') {
      const trimmed = value.trim();
      return trimmed.length > 0 && trimmed.length <= 200 ? trimmed : undefined;
    }

    return undefined;
  });

  if (values.includes(undefined)) {
    return response.sendStatus(400);
  }

  const fd = fs.openSync(checkoutCsvPath, 'a+');
  try {
    const header = fs.fstatSync(fd).size === 0 ? ['fulfillment', ...checkoutFields].join(',') + '\r\n' : '';
    const row = [fulfillment, ...values].map(escapeCsvValue).join(',');
    fs.appendFileSync(fd, header + row + '\r\n', 'utf8');
  } finally {
    fs.closeSync(fd);
  }

  response.sendStatus(204);
});

app.use(express.static(publicDirectory));
app.use(sendNotFound);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});