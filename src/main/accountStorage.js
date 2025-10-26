/**
 * Account Storage System
 * Securely stores account credentials locally
 * Uses simple encryption for password storage
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

class AccountStorage {
  constructor() {
    this.storageDir = path.join(process.cwd(), 'data');
    this.accountsFile = path.join(this.storageDir, 'accounts.json');
    this.encryptionKey = this.getOrCreateEncryptionKey();

    // Ensure storage directory exists
    if (!fs.existsSync(this.storageDir)) {
      fs.mkdirSync(this.storageDir, { recursive: true });
    }

    // Load accounts from file
    this.accounts = this.loadAccounts();
  }

  /**
   * Get or create encryption key for password encryption
   */
  getOrCreateEncryptionKey() {
    const keyFile = path.join(this.storageDir, '.key');

    if (!fs.existsSync(this.storageDir)) {
      fs.mkdirSync(this.storageDir, { recursive: true });
    }

    if (fs.existsSync(keyFile)) {
      return fs.readFileSync(keyFile, 'utf8');
    } else {
      // Generate a new encryption key
      const key = crypto.randomBytes(32).toString('hex');
      fs.writeFileSync(keyFile, key, { mode: 0o600 }); // Restrict file permissions
      return key;
    }
  }

  /**
   * Encrypt password
   */
  encrypt(text) {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(
      'aes-256-cbc',
      Buffer.from(this.encryptionKey.slice(0, 32)),
      iv
    );

    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');

    return iv.toString('hex') + ':' + encrypted;
  }

  /**
   * Decrypt password
   */
  decrypt(text) {
    try {
      const parts = text.split(':');
      const iv = Buffer.from(parts[0], 'hex');
      const encryptedText = parts[1];

      const decipher = crypto.createDecipheriv(
        'aes-256-cbc',
        Buffer.from(this.encryptionKey.slice(0, 32)),
        iv
      );

      let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
      decrypted += decipher.final('utf8');

      return decrypted;
    } catch (error) {
      console.error('Decryption error:', error);
      return null;
    }
  }

  /**
   * Load accounts from file
   */
  loadAccounts() {
    try {
      if (fs.existsSync(this.accountsFile)) {
        const data = fs.readFileSync(this.accountsFile, 'utf8');
        return JSON.parse(data);
      }
    } catch (error) {
      console.error('Error loading accounts:', error);
    }
    return {};
  }

  /**
   * Save accounts to file
   */
  saveAccounts() {
    try {
      fs.writeFileSync(
        this.accountsFile,
        JSON.stringify(this.accounts, null, 2),
        { mode: 0o600 }
      );
      return true;
    } catch (error) {
      console.error('Error saving accounts:', error);
      return false;
    }
  }

  /**
   * Save account credentials
   */
  saveAccount(accountId, credentials) {
    this.accounts[accountId] = {
      id: accountId,
      name: credentials.name,
      url: credentials.url,
      username: credentials.username,
      password: this.encrypt(credentials.password),
      createdAt: new Date().toISOString(),
      lastUsed: new Date().toISOString()
    };

    return this.saveAccounts();
  }

  /**
   * Get account credentials
   */
  getAccount(accountId) {
    const account = this.accounts[accountId];
    if (!account) {
      return null;
    }

    // Return account with decrypted password
    return {
      ...account,
      password: this.decrypt(account.password)
    };
  }

  /**
   * Get all accounts (without passwords)
   */
  getAllAccounts() {
    return Object.values(this.accounts).map(account => ({
      id: account.id,
      name: account.name,
      url: account.url,
      username: account.username,
      createdAt: account.createdAt,
      lastUsed: account.lastUsed
    }));
  }

  /**
   * Update last used timestamp
   */
  updateLastUsed(accountId) {
    if (this.accounts[accountId]) {
      this.accounts[accountId].lastUsed = new Date().toISOString();
      return this.saveAccounts();
    }
    return false;
  }

  /**
   * Delete account
   */
  deleteAccount(accountId) {
    if (this.accounts[accountId]) {
      delete this.accounts[accountId];
      return this.saveAccounts();
    }
    return false;
  }

  /**
   * Check if account exists
   */
  hasAccount(accountId) {
    return this.accounts[accountId] !== undefined;
  }

  /**
   * Get account count
   */
  getAccountCount() {
    return Object.keys(this.accounts).length;
  }
}

module.exports = AccountStorage;
