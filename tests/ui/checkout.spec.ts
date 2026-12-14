import { expect, test } from '../../fixtures/test-fixtures';
import { CartPage } from '../../pages/CartPage';
import { InventoryPage } from '../../pages/InventoryPage';
import { checkoutData, products } from '../../utils/testData';

const [backpack, bikeLight, boltShirt] = products;

/** Adds the given products, opens the cart and clicks Checkout. */
async function goToCheckout(inventory: InventoryPage, cart: CartPage, names: string[]): Promise<void> {
  for (const name of names) {
    await inventory.addToCart(name);
  }
  await inventory.openCart();
  await cart.checkout();
}

test.describe('Checkout - positive', { tag: '@positive' }, () => {
  test('user can complete an order end to end', { tag: '@smoke' }, async ({
    loggedInInventory,
    cartPage,
    checkoutPage,
  }) => {
    await goToCheckout(loggedInInventory, cartPage, [backpack.name]);

    const { firstName, lastName, postalCode } = checkoutData.valid;
    await checkoutPage.fillInformation(firstName, lastName, postalCode);
    await checkoutPage.expectOnOverview();
    await checkoutPage.finish();

    await checkoutPage.expectOrderComplete();
  });

  test('order with several products lists all of them on the overview', async ({
    loggedInInventory,
    cartPage,
    checkoutPage,
  }) => {
    const chosen = [backpack.name, bikeLight.name, boltShirt.name];
    await goToCheckout(loggedInInventory, cartPage, chosen);

    const { firstName, lastName, postalCode } = checkoutData.valid;
    await checkoutPage.fillInformation(firstName, lastName, postalCode);

    const listed = await checkoutPage.overviewItemNames.allTextContents();
    expect(listed.sort()).toEqual([...chosen].sort());
  });

  test('order summary totals are calculated correctly', async ({
    loggedInInventory,
    cartPage,
    checkoutPage,
  }) => {
    await goToCheckout(loggedInInventory, cartPage, [backpack.name, bikeLight.name, boltShirt.name]);

    const { firstName, lastName, postalCode } = checkoutData.valid;
    await checkoutPage.fillInformation(firstName, lastName, postalCode);

    const { subtotal, tax, total } = await checkoutPage.getTotals();
    expect(subtotal).toBeCloseTo(backpack.price + bikeLight.price + boltShirt.price, 2);
    expect(tax).toBeCloseTo(subtotal * 0.08, 2);
    expect(total).toBeCloseTo(subtotal + tax, 2);
  });

  for (const variant of checkoutData.validVariants) {
    test(`accepts ${variant.label}`, async ({ loggedInInventory, cartPage, checkoutPage }) => {
      await goToCheckout(loggedInInventory, cartPage, [backpack.name]);
      await checkoutPage.fillInformation(variant.firstName, variant.lastName, variant.postalCode);
      await checkoutPage.expectOnOverview();
    });
  }

  test('cart is emptied after a completed order', async ({
    loggedInInventory,
    cartPage,
    checkoutPage,
  }) => {
    await goToCheckout(loggedInInventory, cartPage, [backpack.name]);

    const { firstName, lastName, postalCode } = checkoutData.valid;
    await checkoutPage.fillInformation(firstName, lastName, postalCode);
    await checkoutPage.finish();
    await checkoutPage.expectOrderComplete();

    await loggedInInventory.expectCartCount(0);
  });

  test('"Back Home" after an order returns to the product list', async ({
    loggedInInventory,
    cartPage,
    checkoutPage,
  }) => {
    await goToCheckout(loggedInInventory, cartPage, [backpack.name]);

    const { firstName, lastName, postalCode } = checkoutData.valid;
    await checkoutPage.fillInformation(firstName, lastName, postalCode);
    await checkoutPage.finish();
    await checkoutPage.backHomeButton.click();

    await loggedInInventory.expectLoaded();
  });
});

test.describe('Checkout - negative', { tag: '@negative' }, () => {
  for (const scenario of checkoutData.invalid) {
    test(`validation error: ${scenario.label}`, async ({ loggedInInventory, cartPage, checkoutPage }) => {
      await goToCheckout(loggedInInventory, cartPage, [backpack.name]);

      await checkoutPage.fillInformation(scenario.firstName, scenario.lastName, scenario.postalCode);
      await checkoutPage.expectError(scenario.error ?? '');
    });
  }

  test('validation error can be dismissed', async ({ loggedInInventory, cartPage, checkoutPage }) => {
    await goToCheckout(loggedInInventory, cartPage, [backpack.name]);
    await checkoutPage.fillInformation('', '', '');
    await checkoutPage.dismissError();
  });

  test('user stays on step one after a validation error', async ({
    page,
    loggedInInventory,
    cartPage,
    checkoutPage,
  }) => {
    await goToCheckout(loggedInInventory, cartPage, [backpack.name]);
    await checkoutPage.fillInformation('', '', '');
    await expect(page).toHaveURL(/checkout-step-one\.html/);
  });

  test('cancelling on the information step returns to the cart', async ({
    loggedInInventory,
    cartPage,
    checkoutPage,
  }) => {
    await goToCheckout(loggedInInventory, cartPage, [backpack.name]);
    await checkoutPage.cancel();

    await cartPage.expectLoaded();
    await expect(cartPage.items).toHaveCount(1);
  });

  test('cancelling on the overview returns to the product list and keeps the cart', async ({
    loggedInInventory,
    cartPage,
    checkoutPage,
  }) => {
    await goToCheckout(loggedInInventory, cartPage, [backpack.name]);

    const { firstName, lastName, postalCode } = checkoutData.valid;
    await checkoutPage.fillInformation(firstName, lastName, postalCode);
    await checkoutPage.cancel();

    await loggedInInventory.expectLoaded();
    await loggedInInventory.expectCartCount(1);
  });
});
