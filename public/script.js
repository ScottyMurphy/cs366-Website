const cartKey = 'riverline-chad-shad-quantity';
const variants = {
  bone: {
    name: 'Bone',
    model: 'SKGBCHS180BON',
    photos: ['images/chad-shad-main.png', 'images/chad-shad-angle.jpg']
  },
  gizzardshad: {
    name: 'Gizzard Shad',
    model: 'SKGBCHS180GZS',
    photos: ['images/gizzardshad-main.jpg', 'images/gizzardshad-alt1.jpg']
  },
  threadfinshad: {
    name: 'Threadfin Shad',
    model: 'SKGBCHS180TDF',
    photos: ['images/threadfinshad-main.jpg', 'images/threadfinshad-alt1.jpg']
  }
};
const unitPrice = 32;
const maxQuantity = 5;
const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const cartItems = document.getElementById('cart-items');
const checkoutItems = document.getElementById('checkout-items');
const emptyCart = document.getElementById('empty-cart');
const quantity = document.getElementById('quantity');
const decreaseQuantity = document.getElementById('decrease-quantity');
const increaseQuantity = document.getElementById('increase-quantity');
const subtotal = document.getElementById('subtotal');
const lineTotal = document.getElementById('line-total');
const orderTotal = document.getElementById('order-total');
const rewardsBanner = document.getElementById('rewards-banner');
const rewardsSubtotal = document.getElementById('rewards-subtotal');
const rewardsCredit = document.getElementById('rewards-credit');
const rewardsAfter = document.getElementById('rewards-after');
const examplePointsCredit = 25;
const fulfillmentOptions = document.getElementById('fulfillment');
const fulfillmentLabels = document.querySelectorAll('[data-fulfillment-label]');
const contributionOptions = document.getElementById('contribution-options');
const contributionRow = document.getElementById('contribution-row');
const contributionAmount = document.getElementById('contribution-amount');
const allowedContributions = ['none', 'round-up', '1', '5', '10'];
const status = document.getElementById('cart-status');
const cartCounts = document.querySelectorAll('[data-cart-count]');
const itemCount = document.getElementById('cart-item-count');
const cartName = document.getElementById('cart-name');
const cartPhoto = document.getElementById('cart-photo');
const defaultColor = 'threadfinshad';
let count = 0;
let color = defaultColor;
let fulfillment = 'shipping';
let contribution = 'none';

function productName(variant) {
  return `Spro KGB Chad Shad Swimbait - 7-1/8" - ${variant.name}`;
}

function readCart() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(cartKey));
    const savedCount = saved?.count ?? saved;
    fulfillment = saved?.fulfillment === 'pickup' && savedCount > 0 ? 'pickup' : 'shipping';
    contribution = savedCount > 0 && allowedContributions.includes(saved?.contribution) ? saved.contribution : 'none';
    color = Object.hasOwn(variants, saved?.color) ? saved.color : (savedCount > 0 ? 'bone' : defaultColor);
    return Number.isInteger(savedCount) && savedCount >= 0 && savedCount <= maxQuantity ? savedCount : 0;
  } catch {
    return count;
  }
}

function saveCart() {
  try {
    sessionStorage.setItem(cartKey, JSON.stringify({ count, color, fulfillment, contribution }));
    return true;
  } catch {
    return false;
  }
}

function orderAmounts() {
  const productTotal = count * unitPrice;
  const donation = contribution === 'round-up' ? Math.ceil(productTotal) - productTotal : Number(contribution) || 0;
  return { productTotal, donation };
}

function renderCart() {
  cartCounts.forEach((badge) => {
    badge.textContent = count;
  });

  if (cartItems) {
    const variant = variants[color];
    cartName.textContent = productName(variant);
    cartPhoto.src = variant.photos[0];
    cartPhoto.alt = `Chad Shad swimbait in ${variant.name}`;
    itemCount.textContent = count === 1 ? '1 item' : `${count} items`;
    cartItems.hidden = count === 0;
    emptyCart.hidden = count > 0;
    quantity.value = count || 1;
    decreaseQuantity.disabled = count <= 1;
    increaseQuantity.disabled = count >= maxQuantity;
    const { productTotal, donation } = orderAmounts();
    subtotal.textContent = currency.format(productTotal);
    lineTotal.textContent = subtotal.textContent;
    orderTotal.textContent = currency.format(productTotal + donation);
    const credit = Math.min(productTotal, examplePointsCredit);
    rewardsBanner.hidden = count === 0;
    rewardsSubtotal.textContent = subtotal.textContent;
    rewardsCredit.textContent = credit > 0 ? `−${currency.format(credit)}` : currency.format(0);
    rewardsAfter.textContent = currency.format(productTotal - credit);
    contributionRow.hidden = contribution === 'none';
    contributionAmount.textContent = currency.format(donation);
    contributionOptions.querySelector(`[value="${contribution}"]`).checked = true;
    fulfillmentOptions.querySelector(`[value="${fulfillment}"]`).checked = true;
    fulfillmentLabels.forEach((label) => {
      label.textContent = fulfillment === 'pickup' ? 'Pickup' : 'Shipping';
    });
  }
}

function renderCheckout() {
  if (!checkoutItems) return;

  checkoutItems.hidden = count === 0;
  document.getElementById('checkout-empty').hidden = count > 0;
  if (count === 0) return;

  const { productTotal, donation } = orderAmounts();
  const variant = variants[color];
  const pickup = fulfillment === 'pickup';
  document.getElementById('checkout-shipping').hidden = pickup;
  document.getElementById('checkout-pickup').hidden = !pickup;
  document.getElementById('checkout-method').textContent = pickup ? 'Pickup' : 'Shipping';
  document.getElementById('checkout-delivery-title').textContent = pickup ? 'Pickup' : 'Shipping';
  document.getElementById('checkout-delivery-service').textContent = pickup ? 'Store pickup' : 'Standard shipping';
  document.getElementById('checkout-delivery-description').textContent = pickup
    ? 'Collect your items at the store.'
    : 'Delivery to the shipping address above.';
  document.getElementById('checkout-name').textContent = productName(variant);
  document.getElementById('checkout-photo').src = '/' + variant.photos[0];
  document.getElementById('checkout-quantity').textContent = count;
  document.getElementById('checkout-subtotal').textContent = currency.format(productTotal);
  document.getElementById('checkout-contribution').hidden = contribution === 'none';
  document.getElementById('checkout-contribution-amount').textContent = currency.format(donation);
  document.getElementById('checkout-total').textContent = currency.format(productTotal + donation);
}

if (checkoutItems) {
  const requiredAddressFields = checkoutItems.querySelectorAll('.checkout-address :is(input, select, textarea)[required]');
  const requiredCheckoutFields = checkoutItems.querySelectorAll(':is(input, select, textarea)[data-checkout-field]');
  const checkoutRecordStatus = document.getElementById('checkout-record-status');
  const saveAndReturnButton = checkoutItems.querySelector('[data-save-and-return]');

  function findFirstInvalidField(fields) {
    return Array.from(fields).find((field) => {
      if (field.closest('[hidden]')) return false;
      if (typeof field.value === 'string' && field.required && field.value.trim() === '') {
        field.setCustomValidity('Please fill out this field.');
        return true;
      }
      field.setCustomValidity('');
      return !field.checkValidity();
    });
  }

  checkoutItems.querySelectorAll('[data-checkout-next]').forEach((button) => {
    button.addEventListener('click', () => {
      const nextId = button.dataset.checkoutNext;
      const reviewingOrder = nextId === 'checkout-summary-title';
      const fields = reviewingOrder ? requiredCheckoutFields : requiredAddressFields;
      const invalidField = findFirstInvalidField(fields);
      if (invalidField) {
        const closedDetails = invalidField.closest('details:not([open])');
        if (closedDetails) closedDetails.open = true;
        invalidField.focus();
        invalidField.reportValidity();
        return;
      }

      const next = document.getElementById(nextId);
      if (reviewingOrder) {
        next.focus();
      } else {
        next.open = true;
        next.querySelector('summary').focus();
      }
    });
  });

  if (saveAndReturnButton) {
    saveAndReturnButton.addEventListener('click', async () => {
      const invalidField = findFirstInvalidField(requiredCheckoutFields);
      if (invalidField) {
        const closedDetails = invalidField.closest('details:not([open])');
        if (closedDetails) closedDetails.open = true;
        invalidField.focus();
        invalidField.reportValidity();
        return;
      }

      const selections = Object.fromEntries(Array.from(requiredCheckoutFields, (field) => [
        field.dataset.checkoutField,
        field.closest('[hidden]') ? null : field.value.trim()
      ]));

      saveAndReturnButton.disabled = true;
      checkoutRecordStatus.textContent = 'Saving...';
      try {
        const response = await fetch('/checkout-records', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fulfillment, selections })
        });
        if (!response.ok) throw new Error('Checkout selections could not be saved');
        sessionStorage.removeItem(cartKey);
        window.location.href = '/thanks.html';
      } catch {
        checkoutRecordStatus.textContent = 'Could not save the details. Try again.';
        checkoutRecordStatus.focus();
        saveAndReturnButton.disabled = false;
      }
    });
  }
}

window.addEventListener('pageshow', () => {
  count = readCart();
  const url = new URL(window.location.href);

  if (cartItems && url.searchParams.get('deal') === 'chad-shad') {
    const selectedColor = url.searchParams.get('color');
    if (Object.hasOwn(variants, selectedColor)) {
      color = selectedColor;
    } else if (count === 0) {
      color = defaultColor;
    }
    const requestedQuantity = Number(url.searchParams.get('quantity'));
    count = Number.isInteger(requestedQuantity) && requestedQuantity >= 1 && requestedQuantity <= maxQuantity
      ? requestedQuantity
      : Math.max(count, 1);
    if (saveCart()) {
      url.searchParams.delete('deal');
      url.searchParams.delete('color');
      url.searchParams.delete('quantity');
      history.replaceState(null, '', url);
    }
  }

  renderCart();
  renderCheckout();
});

const dealBanner = document.getElementById('hot-deals-banner');
if (dealBanner) {
  const dismissBanner = dealBanner.querySelector('button');
  const bannerKey = 'tackle-shop-hot-deals-dismissed';

  window.addEventListener('pageshow', () => {
    try {
      if (sessionStorage.getItem(bannerKey) === 'yes') dealBanner.hidden = true;
    } catch {
      // The banner can still be closed when session storage is unavailable.
    }
  });

  dismissBanner.hidden = false;
  dismissBanner.addEventListener('click', () => {
    dealBanner.hidden = true;
    document.querySelector('.site-header .brand').focus();
    try {
      sessionStorage.setItem(bannerKey, 'yes');
    } catch {
      // Closing still works on this page.
    }
  });
}

const productPhoto = document.getElementById('product-photo');
if (productPhoto) {
  const thumbnails = document.querySelector('.thumbnails');
  const photoButtons = thumbnails.querySelectorAll('[data-photo]');
  const colorOptions = document.getElementById('color-options');
  const selectedColor = document.getElementById('selected-color');
  const heading = document.getElementById('product-name');
  const specName = document.getElementById('spec-name');
  const specPhoto = document.getElementById('spec-photo');
  const specColor = document.getElementById('spec-color');
  const specModel = document.getElementById('spec-model');
  const addToCart = document.getElementById('add-to-cart');
  const productQuantity = document.getElementById('product-quantity');
  const decreaseProductQuantity = document.getElementById('decrease-product-quantity');
  const increaseProductQuantity = document.getElementById('increase-product-quantity');
  const colorInputs = colorOptions.querySelectorAll('input[name="color"]');
  const relatedColors = document.querySelectorAll('[data-related-color]');

  function showPhoto(button) {
    productPhoto.src = button.dataset.photo;
    thumbnails.querySelector('[aria-pressed="true"]').setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-pressed', 'true');
  }

  function showColor(colorId) {
    const variant = variants[colorId];
    heading.textContent = productName(variant);
    specName.textContent = heading.textContent;
    specPhoto.src = variant.photos[0];
    selectedColor.textContent = variant.name;
    specColor.textContent = variant.name;
    specModel.textContent = variant.model;
    productPhoto.alt = `Chad Shad swimbait in ${variant.name}`;
    photoButtons.forEach((button, index) => {
      button.dataset.photo = variant.photos[index];
      button.querySelector('img').src = variant.photos[index];
    });
    showPhoto(photoButtons[0]);
    updateProductDeal(colorId);
    relatedColors.forEach((item) => {
      item.hidden = item.dataset.relatedColor === colorId;
    });
  }

  function updateProductDeal(colorId = colorOptions.querySelector(':checked').value) {
    const selectedQuantity = Number(productQuantity.value);
    decreaseProductQuantity.disabled = selectedQuantity <= 1;
    increaseProductQuantity.disabled = selectedQuantity >= maxQuantity;
    addToCart.href = `cart.html?deal=chad-shad&color=${colorId}&quantity=${selectedQuantity}`;
  }

  productQuantity.addEventListener('change', () => updateProductDeal());
  decreaseProductQuantity.addEventListener('click', () => {
    productQuantity.value = Number(productQuantity.value) - 1;
    updateProductDeal();
  });
  increaseProductQuantity.addEventListener('click', () => {
    productQuantity.value = Number(productQuantity.value) + 1;
    updateProductDeal();
  });

  thumbnails.hidden = false;
  colorOptions.disabled = false;
  photoButtons.forEach((button) => button.addEventListener('click', () => showPhoto(button)));
  colorOptions.addEventListener('change', (event) => showColor(event.target.value));
  const requestedColor = new URL(window.location.href).searchParams.get('color');
  const requestedInput = Array.from(colorInputs).find((input) => input.value === requestedColor);
  if (requestedInput) requestedInput.checked = true;
  showColor(colorOptions.querySelector(':checked').value);

  const description = document.getElementById('product-description');
  const toggle = document.getElementById('description-toggle');
  description.classList.add('description-preview');
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    const expanded = !description.classList.toggle('description-preview');
    toggle.setAttribute('aria-expanded', String(expanded));
    toggle.textContent = expanded ? 'Show less' : 'Show more';
  });
}
