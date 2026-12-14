import { expect, test } from '../../fixtures/test-fixtures';
import { products } from '../../utils/testData';

const [backpack, bikeLight] = products;

test.describe('Cart - positive', { tag: '@positive' }, () => {
  test('adding a product updates the cart badge', { tag: '@smoke' }, async ({ loggedInInventory }) => {
    await loggedInInventory.addToCart(backpack.name);
    await loggedInInventory.expectCartCount(1);
  });

  test('cart badge counts multiple products', async ({ loggedInInventory }) => {
    await loggedInInventory.addToCart(backpack.name);
    await loggedInInventory.addToCart(bikeLight.name);
    await loggedInInventory.expectCartCount(2);
  });

  test('removing a product from the list clears the badge', async ({ loggedInInventory }) => {
    await loggedInInventory.addToCart(backpack.name);
    await loggedInInventory.removeFromCart(backpack.name);
    await loggedInInventory.expectCartCount(0);
  });

  test('cart page lists the added products', async ({ loggedInInventory, cartPage }) => {
    await loggedInInventory.addToCart(backpack.name);
    await loggedInInventory.addToCart(bikeLight.name);
    await loggedInInventory.openCart();

    await cartPage.expectLoaded();
    expect((await cartPage.getItemNames()).sort()).toEqual([backpack.name, bikeLight.name].sort());
  });

  test('each cart item has quantity 1', async ({ loggedInInventory, cartPage }) => {
    await loggedInInventory.addToCart(backpack.name);
    await loggedInInventory.openCart();
    await expect(cartPage.items.getByTestId('item-quantity')).toHaveText('1');
  });

  test('removing a product on the cart page keeps the others', async ({ loggedInInventory, cartPage }) => {
    await loggedInInventory.addToCart(backpack.name);
    await loggedInInventory.addToCart(bikeLight.name);
    await loggedInInventory.openCart();

    await cartPage.removeItem(backpack.name);
    await expect(cartPage.items).toHaveCount(1);
    expect(await cartPage.getItemNames()).toEqual([bikeLight.name]);
  });

  test('"Continue Shopping" returns to the product list', async ({ loggedInInventory, cartPage }) => {
    await loggedInInventory.openCart();
    await cartPage.continueShopping();
    await loggedInInventory.expectLoaded();
  });

  test('cart keeps its items when navigating back and forth', async ({ loggedInInventory, cartPage }) => {
    await loggedInInventory.addToCart(backpack.name);
    await loggedInInventory.openCart();
    await cartPage.continueShopping();

    await loggedInInventory.expectCartCount(1);
    await loggedInInventory.openCart();
    await expect(cartPage.items).toHaveCount(1);
  });
});

test.describe('Cart - negative', { tag: '@negative' }, () => {
  test('a new cart is empty', async ({ loggedInInventory, cartPage }) => {
    await loggedInInventory.openCart();
    await cartPage.expectLoaded();
    await expect(cartPage.items).toHaveCount(0);
  });

  test('removing every item leaves an empty cart and no badge', async ({ loggedInInventory, cartPage }) => {
    await loggedInInventory.addToCart(backpack.name);
    await loggedInInventory.addToCart(bikeLight.name);
    await loggedInInventory.openCart();

    await cartPage.removeItem(backpack.name);
    await cartPage.removeItem(bikeLight.name);

    await expect(cartPage.items).toHaveCount(0);
    await loggedInInventory.expectCartCount(0);
  });
});
