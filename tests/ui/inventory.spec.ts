import { expect, test } from '../../fixtures/test-fixtures';
import { products } from '../../utils/testData';

const [backpack] = products;

test.describe('Product list - positive', { tag: '@positive' }, () => {
  test('shows all products', { tag: '@smoke' }, async ({ loggedInInventory }) => {
    await expect(loggedInInventory.items).toHaveCount(products.length);

    const names = await loggedInInventory.getProductNames();
    expect(names.sort()).toEqual(products.map((p) => p.name).sort());
  });

  for (const product of products) {
    test(`shows correct price for "${product.name}"`, async ({ loggedInInventory }) => {
      const card = loggedInInventory.items.filter({ hasText: product.name });
      await expect(card.getByTestId('inventory-item-price')).toHaveText(`$${product.price}`);
    });
  }

  test('sorts by name A to Z', async ({ loggedInInventory }) => {
    await loggedInInventory.sortBy('az');
    const names = await loggedInInventory.getProductNames();
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
  });

  test('sorts by name Z to A', async ({ loggedInInventory }) => {
    await loggedInInventory.sortBy('za');
    const names = await loggedInInventory.getProductNames();
    expect(names).toEqual([...names].sort((a, b) => b.localeCompare(a)));
  });

  test('sorts by price low to high', async ({ loggedInInventory }) => {
    await loggedInInventory.sortBy('lohi');
    const prices = await loggedInInventory.getProductPrices();
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  test('sorts by price high to low', async ({ loggedInInventory }) => {
    await loggedInInventory.sortBy('hilo');
    const prices = await loggedInInventory.getProductPrices();
    expect(prices).toEqual([...prices].sort((a, b) => b - a));
  });

  test('opens the product details page', async ({ loggedInInventory, productDetailPage }) => {
    await loggedInInventory.openProductDetails(backpack.name);
    await productDetailPage.expectProduct(backpack.name, backpack.price);
  });

  test('"Back to products" returns to the list', async ({ loggedInInventory, productDetailPage }) => {
    await loggedInInventory.openProductDetails(backpack.name);
    await productDetailPage.goBack();
    await loggedInInventory.expectLoaded();
  });

  test('adds a product to the cart from its details page', async ({
    loggedInInventory,
    productDetailPage,
  }) => {
    await loggedInInventory.openProductDetails(backpack.name);
    await productDetailPage.addToCart();
    await loggedInInventory.expectCartCount(1);
  });
});

test.describe('Product list - negative', { tag: '@negative' }, () => {
  test('cart badge is hidden when the cart is empty', async ({ loggedInInventory }) => {
    await loggedInInventory.expectCartCount(0);
  });

  test('the same product cannot be added twice from the list', async ({ loggedInInventory }) => {
    await loggedInInventory.addToCart(backpack.name);

    const card = loggedInInventory.items.filter({ hasText: backpack.name });
    await expect(card.getByRole('button', { name: 'Add to cart' })).toHaveCount(0);
    await expect(card.getByRole('button', { name: 'Remove' })).toBeVisible();
    await loggedInInventory.expectCartCount(1);
  });

  for (const option of ['az', 'za', 'lohi', 'hilo'] as const) {
    test(`sorting "${option}" does not drop any product`, async ({ loggedInInventory }) => {
      await loggedInInventory.sortBy(option);
      await expect(loggedInInventory.items).toHaveCount(products.length);
    });
  }
});
