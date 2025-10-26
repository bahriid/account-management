/**
 * Automation Worker - Account Session Manager
 * Handles individual browser accounts with persistent sessions
 * Each instance manages one browser session with saved cookies and storage
 */

const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

class AutomationWorker {
  constructor(task, eventCallback) {
    this.task = task;
    this.eventCallback = eventCallback; // Callback to send events to manager
    this.browser = null;
    this.context = null;
    this.page = null;
    this.isRunning = false;

    // Session storage path for this account
    this.userDataDir = path.join(process.cwd(), 'sessions', `account-${this.task.id}`);
  }

  /**
   * Start the browser with persistent session
   */
  async start() {
    this.isRunning = true;

    try {
      this.log('Initializing account session...');

      // Ensure user data directory exists
      if (!fs.existsSync(this.userDataDir)) {
        fs.mkdirSync(this.userDataDir, { recursive: true });
        this.log('Creating new session storage');
      } else {
        this.log('Loading existing session...');
      }

      this.updateProgress(10);

      // Launch browser with persistent context
      this.browser = await chromium.launchPersistentContext(this.userDataDir, {
        headless: false,
        viewport: { width: 1280, height: 720 },
        args: [
          '--start-maximized',
          '--disable-blink-features=AutomationControlled'
        ],
        // Make browser look more like a real user
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      });

      this.updateProgress(20);
      this.log('Browser session loaded');

      // Get the first page (or create new one)
      const pages = this.browser.pages();
      if (pages.length > 0) {
        this.page = pages[0];
      } else {
        this.page = await this.browser.newPage();
      }

      this.updateProgress(30);

      // Check if we need to login
      const isLoggedIn = await this.checkLoginStatus();

      if (!isLoggedIn) {
        this.log('Not logged in. Starting login process...');
        await this.performLogin();
      } else {
        this.log('Already logged in! Session restored from previous session.');
        this.updateProgress(80);
      }

      // Navigate to the main URL
      this.log(`Opening ${this.task.url}...`);
      await this.page.goto(this.task.url, {
        waitUntil: 'domcontentloaded',
        timeout: 30000
      });

      this.updateProgress(90);

      // Get page title
      const title = await this.page.title();
      this.log(`Page loaded: "${title}"`);

      this.updateProgress(100);
      this.log('Account session is active and ready!');

      // Keep the browser open - don't close it
      // The user can interact with it freely
      this.log('Browser remains open for manual use');

      // Notify completion (but keep browser running)
      this.eventCallback(this.task.id, { type: 'completed' });

    } catch (error) {
      this.log(`Error: ${error.message}`);
      this.eventCallback(this.task.id, {
        type: 'error',
        message: error.message
      });
      await this.cleanup();
    }
  }

  /**
   * Check if user is already logged in
   * This is a simple check - you can customize based on your website
   */
  async checkLoginStatus() {
    try {
      // Check if we have cookies saved
      const cookies = await this.browser.cookies();

      if (cookies.length === 0) {
        return false; // No cookies, definitely not logged in
      }

      // Try to navigate to the URL and check for common login indicators
      await this.page.goto(this.task.url, {
        waitUntil: 'domcontentloaded',
        timeout: 15000
      });

      this.updateProgress(50);

      // Wait a moment for any redirects
      await this.sleep(1500);

      // Check current URL - if redirected to login page
      const currentUrl = this.page.url();
      if (currentUrl.includes('/login') || currentUrl.includes('/signin') || currentUrl.includes('/auth')) {
        return false;
      }

      // Check for common logged-in indicators (you can customize this)
      try {
        // Use Promise.race to timeout element searches quickly
        const hasLogoutButton = await Promise.race([
          this.page.$('a[href*="logout"], button:has-text("Logout"), button:has-text("Sign out")').then(el => el !== null),
          this.sleep(1000).then(() => false)
        ]).catch(() => false);

        const hasProfileMenu = await Promise.race([
          this.page.$('[data-testid="user-menu"], .user-profile, .profile-menu, .account-menu').then(el => el !== null),
          this.sleep(1000).then(() => false)
        ]).catch(() => false);

        return hasLogoutButton || hasProfileMenu || cookies.length > 5;
      } catch (elementError) {
        // If we can't find elements but have cookies and aren't on login page, assume logged in
        return cookies.length > 5;
      }

    } catch (error) {
      this.log(`Login check failed: ${error.message}`);
      return false;
    }
  }

  /**
   * Perform login using stored credentials
   * This is a generic implementation - customize for your specific website
   */
  async performLogin() {
    try {
      this.log('Navigating to website...');
      await this.page.goto(this.task.url, {
        waitUntil: 'domcontentloaded',
        timeout: 30000
      });

      this.updateProgress(40);

      // Wait a bit for page to fully load
      await this.sleep(2000);

      this.log('Please login manually in the browser...');
      this.log('Waiting for login to complete...');

      // Generic approach: Wait for URL to change or for common logged-in indicators
      // The user can login manually, and we'll detect when it's done

      let loginSuccess = false;
      const startUrl = this.page.url();

      // Wait up to 5 minutes for user to login
      for (let i = 0; i < 300; i++) {
        await this.sleep(1000);

        try {
          const currentUrl = this.page.url();

          // Check if we're no longer on a login page
          if (currentUrl !== startUrl &&
              !currentUrl.includes('/login') &&
              !currentUrl.includes('/signin') &&
              !currentUrl.includes('/auth')) {
            loginSuccess = true;
            break;
          }

          // Try to find logout button (with error handling for navigation)
          try {
            const hasLogoutButton = await Promise.race([
              this.page.$('a[href*="logout"], button:has-text("Logout"), button:has-text("Sign out")').then(el => el !== null),
              this.sleep(500).then(() => false)
            ]);

            if (hasLogoutButton) {
              loginSuccess = true;
              break;
            }
          } catch (e) {
            // Ignore errors during element checks (likely due to navigation)
            // Continue checking in next iteration
          }

          // Log progress every 10 seconds
          if (i % 10 === 0 && i > 0) {
            this.log(`Still waiting for login... (${i}s elapsed)`);
          }

        } catch (error) {
          // If page is navigating, just continue
          if (error.message.includes('Execution context was destroyed')) {
            await this.sleep(1000);
            continue;
          }
          throw error;
        }
      }

      if (loginSuccess) {
        this.log('Login detected! Session saved.');
        this.updateProgress(70);

        // Wait a bit for session to fully save
        await this.sleep(2000);

        // Take a screenshot (optional)
        try {
          const screenshotDir = path.join(process.cwd(), 'screenshots');
          if (!fs.existsSync(screenshotDir)) {
            fs.mkdirSync(screenshotDir, { recursive: true });
          }

          await this.page.screenshot({
            path: path.join(screenshotDir, `${this.task.id}-logged-in.png`)
          });
          this.log('Screenshot saved');
        } catch (screenshotError) {
          // Screenshot is optional, don't fail if it errors
          this.log('Screenshot skipped');
        }

      } else {
        throw new Error('Login timeout - please try again');
      }

    } catch (error) {
      this.log(`Login error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Stop the automation (close browser)
   */
  async stop() {
    this.isRunning = false;
    this.log('Closing browser session...');
    await this.cleanup();
  }

  /**
   * Clean up browser resources
   * Note: Session data is preserved in userDataDir
   */
  async cleanup() {
    try {
      if (this.page) {
        // Don't close page, just null the reference
        this.page = null;
      }
      if (this.browser) {
        await this.browser.close();
        this.browser = null;
        this.context = null;
      }
      this.log('Browser closed (session preserved)');
    } catch (error) {
      console.error('Cleanup error:', error);
    }
  }

  /**
   * Send log message
   * @param {string} message
   */
  log(message) {
    this.eventCallback(this.task.id, {
      type: 'log',
      message: message
    });
  }

  /**
   * Update task progress
   * @param {number} progress - Progress percentage (0-100)
   */
  updateProgress(progress) {
    this.eventCallback(this.task.id, {
      type: 'progress',
      progress: progress
    });
  }

  /**
   * Sleep utility
   * @param {number} ms - Milliseconds to sleep
   */
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Get session info
   */
  async getSessionInfo() {
    if (!this.browser) {
      return null;
    }

    try {
      const cookies = await this.browser.cookies();
      return {
        cookieCount: cookies.length,
        userDataDir: this.userDataDir,
        isActive: this.isRunning
      };
    } catch (error) {
      return null;
    }
  }

  /**
   * Clear session (delete saved data)
   */
  async clearSession() {
    this.log('Clearing session data...');

    // Close browser first
    if (this.browser) {
      await this.cleanup();
    }

    // Delete session directory
    if (fs.existsSync(this.userDataDir)) {
      fs.rmSync(this.userDataDir, { recursive: true, force: true });
      this.log('Session data cleared');
    }
  }
}

module.exports = AutomationWorker;
