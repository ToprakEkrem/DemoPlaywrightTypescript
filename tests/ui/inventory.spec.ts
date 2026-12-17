import { test, expect } from '@fixtures/index';
import { products } from '@data/products';
import { isSorted } from '@helpers/arrayHelpers';

test.describe('Inventory', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  test('shows all products', { tag: ['@smoke', '@mobile'] }, async ({ inventoryPage }) => {
    await expect(inventoryPage.items).toHaveCount(6);
    await expect(inventoryPage.item(products.backpack)).toBeVisible();
  });

  test.describe('sorting', { tag: '@regression' }, () => {
    test('by price low to high', async ({ inventoryPage }) => {
      await inventoryPage.sortBy('lohi');
      expect(isSorted(await inventoryPage.getItemPrices(), 'asc')).toBe(true);
    });

    test('by price high to low', async ({ inventoryPage }) => {
      await inventoryPage.sortBy('hilo');
      expect(isSorted(await inventoryPage.getItemPrices(), 'desc')).toBe(true);
    });

    test('by name Z to A', async ({ inventoryPage }) => {
      await inventoryPage.sortBy('za');
      expect(isSorted(await inventoryPage.getItemNames(), 'desc')).toBe(true);
    });
  });

  test('adding and removing products updates the cart badge', { tag: '@regression' }, async ({ inventoryPage }) => {
    await inventoryPage.addToCart(products.backpack, products.bikeLight);
    await expect(inventoryPage.header.cartBadge).toHaveText('2');

    await inventoryPage.removeFromCart(products.backpack);
    await expect(inventoryPage.header.cartBadge).toHaveText('1');
  });
});
