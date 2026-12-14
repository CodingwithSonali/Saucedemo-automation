import { expect, test } from '../../fixtures/test-fixtures';
import { loginNegativeCases, users } from '../../utils/testData';

test.describe('Login - positive', { tag: '@positive' }, () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('standard user can log in', { tag: '@smoke' }, async ({ loginPage, inventoryPage }) => {
    await loginPage.login(users.standard.username, users.standard.password);
    await inventoryPage.expectLoaded();
  });

  test('problem user can log in', async ({ loginPage, inventoryPage }) => {
    await loginPage.login(users.problem.username, users.problem.password);
    await inventoryPage.expectLoaded();
  });

  test('performance glitch user can log in', async ({ loginPage, inventoryPage }) => {
    await loginPage.login(users.performanceGlitch.username, users.performanceGlitch.password);
    await inventoryPage.expectLoaded();
  });

  test('password field is masked', async ({ loginPage }) => {
    await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');
  });

  test('user can log out', async ({ loginPage, inventoryPage }) => {
    await loginPage.login(users.standard.username, users.standard.password);
    await inventoryPage.expectLoaded();
    await inventoryPage.logout();
    await loginPage.expectOnLoginPage();
  });
});

test.describe('Login - negative', { tag: '@negative' }, () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  for (const scenario of loginNegativeCases) {
    test(`rejects login: ${scenario.name}`, async ({ loginPage }) => {
      await loginPage.login(scenario.username, scenario.password);
      await loginPage.expectError(scenario.error);
      await loginPage.expectOnLoginPage();
    });
  }

  test('error message can be dismissed', async ({ loginPage }) => {
    await loginPage.login(users.invalid.username, users.invalid.password);
    await loginPage.dismissError();
  });

  const protectedPages = ['/inventory.html', '/cart.html', '/checkout-step-one.html'];
  for (const path of protectedPages) {
    test(`cannot open ${path} without logging in`, async ({ page, loginPage }) => {
      await page.goto(path);
      await loginPage.expectOnLoginPage();
      await loginPage.expectError(`You can only access '${path}' when you are logged in`);
    });
  }

  test('cannot open inventory after logging out', async ({ page, loginPage, inventoryPage }) => {
    await loginPage.login(users.standard.username, users.standard.password);
    await inventoryPage.expectLoaded();
    await inventoryPage.logout();

    await page.goto('/inventory.html');
    await loginPage.expectOnLoginPage();
  });
});
