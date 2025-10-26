# Custom Automation Examples

This file contains examples of custom automation scripts you can implement in `src/automation/automationWorker.js`.

## Example 1: Form Filling Automation

```javascript
async fillFormAutomation() {
  try {
    this.log('Starting form filling automation...');

    // Navigate to form page
    await this.page.goto('https://example.com/contact-form');
    this.updateProgress(20);

    // Fill in form fields
    this.log('Filling name field...');
    await this.page.fill('#name', 'John Doe');

    this.log('Filling email field...');
    await this.page.fill('#email', 'john@example.com');

    this.log('Filling message...');
    await this.page.fill('#message', 'This is an automated message');

    this.updateProgress(60);

    // Select from dropdown
    await this.page.selectOption('#country', 'USA');

    // Check a checkbox
    await this.page.check('#terms');

    this.updateProgress(80);

    // Submit form
    this.log('Submitting form...');
    await this.page.click('button[type="submit"]');

    // Wait for success message
    await this.page.waitForSelector('.success-message');
    this.log('Form submitted successfully!');

    this.updateProgress(100);
  } catch (error) {
    this.log(`Error: ${error.message}`);
    throw error;
  }
}
```

## Example 2: Data Scraping

```javascript
async scrapeDataAutomation() {
  try {
    this.log('Starting data scraping...');

    await this.page.goto('https://example.com/products');
    this.updateProgress(20);

    // Wait for products to load
    await this.page.waitForSelector('.product-item');
    this.log('Products loaded');

    this.updateProgress(40);

    // Extract product data
    const products = await this.page.$$eval('.product-item', items => {
      return items.map(item => ({
        name: item.querySelector('.product-name')?.textContent,
        price: item.querySelector('.product-price')?.textContent,
        rating: item.querySelector('.rating')?.textContent
      }));
    });

    this.updateProgress(70);

    // Log results
    this.log(`Found ${products.length} products`);
    products.forEach((product, index) => {
      this.log(`${index + 1}. ${product.name} - ${product.price}`);
    });

    // Save to file
    const fs = require('fs');
    const path = require('path');
    const outputDir = path.join(process.cwd(), 'output');

    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    fs.writeFileSync(
      path.join(outputDir, `products-${Date.now()}.json`),
      JSON.stringify(products, null, 2)
    );

    this.log('Data saved to output folder');
    this.updateProgress(100);

  } catch (error) {
    this.log(`Error: ${error.message}`);
    throw error;
  }
}
```

## Example 3: Login and Navigation

```javascript
async loginAutomation() {
  try {
    this.log('Navigating to login page...');
    await this.page.goto('https://example.com/login');
    this.updateProgress(10);

    // Fill credentials
    this.log('Entering credentials...');
    await this.page.fill('#username', 'myusername');
    await this.page.fill('#password', 'mypassword');
    this.updateProgress(30);

    // Click login
    this.log('Logging in...');
    await this.page.click('button#login');

    // Wait for dashboard
    await this.page.waitForSelector('.dashboard', { timeout: 10000 });
    this.log('Login successful!');
    this.updateProgress(50);

    // Navigate to profile
    this.log('Navigating to profile...');
    await this.page.click('a[href="/profile"]');
    await this.page.waitForLoadState('networkidle');
    this.updateProgress(70);

    // Extract profile info
    const userName = await this.page.textContent('.profile-name');
    const userEmail = await this.page.textContent('.profile-email');

    this.log(`User: ${userName}`);
    this.log(`Email: ${userEmail}`);

    // Take screenshot of profile
    await this.page.screenshot({
      path: `screenshots/profile-${Date.now()}.png`
    });

    this.log('Screenshot captured');
    this.updateProgress(100);

  } catch (error) {
    this.log(`Error: ${error.message}`);
    throw error;
  }
}
```

## Example 4: Testing Multiple Pages

```javascript
async multiPageTest() {
  try {
    const pages = [
      'https://example.com/page1',
      'https://example.com/page2',
      'https://example.com/page3'
    ];

    const results = [];

    for (let i = 0; i < pages.length; i++) {
      const url = pages[i];
      this.log(`Testing page ${i + 1}/${pages.length}: ${url}`);

      await this.page.goto(url);
      await this.page.waitForLoadState('networkidle');

      // Check page load time
      const loadTime = await this.page.evaluate(() => {
        return performance.timing.loadEventEnd - performance.timing.navigationStart;
      });

      // Get page title
      const title = await this.page.title();

      // Check for errors
      const hasErrors = await this.page.$('.error') !== null;

      results.push({
        url,
        title,
        loadTime: `${loadTime}ms`,
        hasErrors
      });

      this.log(`✓ ${title} - Load time: ${loadTime}ms`);

      this.updateProgress(((i + 1) / pages.length) * 100);
    }

    // Save results
    const fs = require('fs');
    fs.writeFileSync(
      `output/page-test-${Date.now()}.json`,
      JSON.stringify(results, null, 2)
    );

    this.log('All pages tested successfully!');

  } catch (error) {
    this.log(`Error: ${error.message}`);
    throw error;
  }
}
```

## Example 5: File Download

```javascript
async downloadFileAutomation() {
  try {
    this.log('Setting up download...');

    // Set download path
    const downloadPath = require('path').join(process.cwd(), 'downloads');
    const fs = require('fs');

    if (!fs.existsSync(downloadPath)) {
      fs.mkdirSync(downloadPath, { recursive: true });
    }

    // Create browser context with download path
    const context = this.browser.contexts()[0];

    this.log('Navigating to download page...');
    await this.page.goto('https://example.com/downloads');
    this.updateProgress(30);

    // Listen for download
    const downloadPromise = this.page.waitForEvent('download');

    this.log('Clicking download button...');
    await this.page.click('a.download-link');

    const download = await downloadPromise;
    this.updateProgress(60);

    // Save file
    const fileName = download.suggestedFilename();
    const filePath = require('path').join(downloadPath, fileName);
    await download.saveAs(filePath);

    this.log(`File downloaded: ${fileName}`);
    this.updateProgress(100);

  } catch (error) {
    this.log(`Error: ${error.message}`);
    throw error;
  }
}
```

## Example 6: Infinite Scroll

```javascript
async infiniteScrollAutomation() {
  try {
    this.log('Loading page with infinite scroll...');
    await this.page.goto('https://example.com/feed');
    this.updateProgress(10);

    let itemCount = 0;
    const maxScrolls = 5;

    for (let i = 0; i < maxScrolls; i++) {
      // Get current item count
      const currentCount = await this.page.$$eval('.feed-item', items => items.length);

      this.log(`Scroll ${i + 1}/${maxScrolls}: ${currentCount} items loaded`);

      // Scroll to bottom
      await this.page.evaluate(() => {
        window.scrollTo(0, document.body.scrollHeight);
      });

      // Wait for new items to load
      await this.page.waitForTimeout(2000);

      itemCount = currentCount;
      this.updateProgress(((i + 1) / maxScrolls) * 90);
    }

    this.log(`Total items loaded: ${itemCount}`);
    this.updateProgress(100);

  } catch (error) {
    this.log(`Error: ${error.message}`);
    throw error;
  }
}
```

## How to Use These Examples

1. Open `src/automation/automationWorker.js`
2. Find the `start()` method
3. Replace or add your custom automation code
4. Call your custom method from the `start()` method

Example:
```javascript
async start() {
  this.isRunning = true;

  try {
    this.log('Initializing browser...');

    this.browser = await chromium.launch({
      headless: false
    });

    const context = await this.browser.newContext();
    this.page = await context.newPage();

    // Call your custom automation
    await this.scrapeDataAutomation(); // or any other method

    await this.cleanup();
    this.eventCallback(this.task.id, { type: 'completed' });

  } catch (error) {
    this.log(`Error: ${error.message}`);
    await this.cleanup();
    throw error;
  }
}
```

## Tips

- Always add progress updates with `this.updateProgress(percentage)`
- Use `this.log(message)` to send logs to the UI
- Handle errors with try/catch blocks
- Clean up resources in the `cleanup()` method
- Test with headless: false first, then switch to true for production

## More Resources

- [Playwright API Documentation](https://playwright.dev/docs/api/class-page)
- [Selectors Guide](https://playwright.dev/docs/selectors)
- [Best Practices](https://playwright.dev/docs/best-practices)
