import { expect, Locator, Page } from '@playwright/test';

export class ProductDetailPage {
  readonly name: Locator;
  readonly price: Locator;
  readonly description: Locator;
  readonly addToCartButton: Locator;
  readonly backButton: Locator;

  constructor(private readonly page: Page) {
    this.name = page.getByTestId('inventory-item-name');
    this.price = page.getByTestId('inventory-item-price');
    this.description = page.getByTestId('inventory-item-desc');
    this.addToCartButton = page.getByRole('button', { name: 'Add to cart' });
    this.backButton = page.getByTestId('back-to-products');
  }

  async expectProduct(name: string, price: number): Promise<void> {
    await expect(this.page).toHaveURL(/inventory-item\.html/);
    await expect(this.name).toHaveText(name);
    await expect(this.price).toHaveText(`$${price}`);
    await expect(this.description).not.toBeEmpty();
  }

  async addToCart(): Promise<void> {
    await this.addToCartButton.click();
  }

  async goBack(): Promise<void> {
    await this.backButton.click();
  }
}
