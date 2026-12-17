import { test, expect } from '@fixtures/index';
import { products } from '@data/products';
import { createCustomer } from '@helpers/dataFactory';
import { roundMoney, sum } from '@helpers/formatHelpers';

test.describe('Checkout', () => {
  test(
    'customer can order multiple products',
    { tag: ['@smoke', '@e2e'] },
    async ({ inventoryPage, cartPage, checkoutPage }) => {
      const order = [products.backpack, products.fleeceJacket];
      const customer = createCustomer();

      await test.step('add products to the cart', async () => {
        await inventoryPage.goto();
        await inventoryPage.addToCart(...order);
        await inventoryPage.header.openCart();
      });

      await test.step('verify cart contents', async () => {
        await cartPage.waitForLoaded();
        expect(await cartPage.getItemNames()).toEqual(order);
        await cartPage.checkout();
      });

      await test.step('fill in customer information', async () => {
        await checkoutPage.waitForLoaded();
        await checkoutPage.fillCustomerInfo(customer);
      });

      await test.step('verify the price summary', async () => {
        // allTextContents() does NOT auto-wait: first wait with a web-first assertion.
        await expect(checkoutPage.itemPrices).toHaveCount(order.length);
        const itemPrices = await checkoutPage.getItemPrices();
        const { subtotal, tax, total } = await checkoutPage.getSummary();

        expect(subtotal).toBe(sum(itemPrices));
        expect(total).toBe(roundMoney(subtotal + tax));
      });

      await test.step('finish the order', async () => {
        await checkoutPage.finish();
        await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
      });
    },
  );

  test('customer information is required', { tag: '@regression' }, async ({ checkoutPage }) => {
    await checkoutPage.goto();
    await checkoutPage.fillCustomerInfo(createCustomer({ firstName: '' }));

    await expect(checkoutPage.errorMessage).toContainText('First Name is required');
  });
});
