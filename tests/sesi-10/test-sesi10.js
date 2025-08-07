const { Builder, By, until } = require('selenium-webdriver');
const assert = require('assert');
const chrome = require('selenium-webdriver/chrome');

describe('SauceDemo Test Suite', function () {
    let driver;
    let options;

    // Hook: dijalankan sekali sebelum semua test case
    before(async function () {
        options = new chrome.Options();
        options.addArguments('--incognito');
    });

    // Hook: dijalankan sebelum setiap test case
    beforeEach(async function () {
        driver = await new Builder()
            .forBrowser('chrome')
            .setChromeOptions(options)
            .build();
        await driver.get('https://www.saucedemo.com');
    });

    // Hook: dijalankan setelah setiap test case
    afterEach(async function () {
        if (driver) {
            await driver.quit();
        }
    });

    // Hook: dijalankan sekali setelah semua test selesai
    after(function () {
        console.log('Semua test telah selesai dijalankan.');
    });

    it('Visit SauceDemo dan cek page title + login + sort', async function () {
        const title = await driver.getTitle();
        assert.strictEqual(title, 'Swag Labs');

        await driver.findElement(By.css('[data-test="username"]')).sendKeys('standard_user');
        await driver.findElement(By.css('[data-test="password"]')).sendKeys('secret_sauce');
        await driver.findElement(By.className('submit-button')).click();

        const buttonCart = await driver.wait(
            until.elementLocated(By.css('[data-test="shopping-cart-link"]')),
            10000
        );
        await driver.wait(until.elementIsVisible(buttonCart), 10000);

        assert.strictEqual(await buttonCart.isDisplayed(), true);

        const logoText = await driver.findElement(By.className('app_logo')).getText();
        assert.strictEqual(logoText, 'Swag Labs');

        // Sort by price low to high
        const sortDropdown = await driver.findElement(By.css('[data-test="product-sort-container"]'));
        await sortDropdown.click();
        const optionLowToHigh = await driver.findElement(By.xpath('//option[text()="Price (low to high)"]'));
        await optionLowToHigh.click();

        await driver.sleep(10000); // wait for UI
    });

    it('Urutkan produk dari harga terendah dan tambahkan semua ke keranjang', async function () {
        // Login
        await driver.findElement(By.css('[data-test="username"]')).sendKeys('standard_user');
        await driver.findElement(By.css('[data-test="password"]')).sendKeys('secret_sauce');
        await driver.findElement(By.css('[data-test="login-button"]')).click();

        await driver.wait(until.elementLocated(By.className('inventory_list')), 10000);

        // Sort price low to high
        const sortDropdown = await driver.findElement(By.css('[data-test="product-sort-container"]'));
        await sortDropdown.click();
        const optionLowToHigh = await driver.findElement(By.xpath('//option[text()="Price (low to high)"]'));
        await optionLowToHigh.click();

        await driver.sleep(10000);

        // Tambahkan semua produk
        const allAddButtons = await driver.findElements(By.css('button.btn_inventory'));
        for (let btn of allAddButtons) {
            await btn.click();
        }

        // Verifikasi badge jumlah produk
        const cartBadge = await driver.findElement(By.className('shopping_cart_badge'));
        const badgeText = await cartBadge.getText();
        assert.strictEqual(parseInt(badgeText), allAddButtons.length);

        // Masuk ke keranjang
        await driver.findElement(By.css('.shopping_cart_link')).click();
        await driver.wait(until.elementLocated(By.className('cart_list')), 10000);

        const cartItems = await driver.findElements(By.className('inventory_item_name'));
        const productNames = [];
        for (let item of cartItems) {
            productNames.push(await item.getText());
        }

        console.log('Produk berhasil ditambahkan ke keranjang:');
        console.log(productNames);
        assert.strictEqual(productNames.length, allAddButtons.length);
    });

});
