# Account Management System

Complete guide for using the multi-account browser session manager.

## Overview

This application allows you to manage multiple website accounts with persistent browser sessions. Each account runs in its own isolated browser with saved cookies, localStorage, and login state - just like using multiple browser profiles.

## Key Features

### 🔐 Persistent Sessions
- Sessions are saved automatically
- Cookies and localStorage persist between sessions
- Auto-login on subsequent launches
- Session data stored locally and securely

### 👥 Multiple Accounts
- Manage unlimited accounts
- Each account in separate browser instance
- Run multiple accounts simultaneously
- No interference between accounts

### 🔒 Secure Storage
- Passwords encrypted with AES-256
- Credentials stored locally only
- Encryption key generated per installation
- Data never leaves your machine

### 🌐 Browser Features
- Full browser functionality
- Manual login support
- Session detection
- Cookie management
- LocalStorage preservation

## Getting Started

### Installation

```bash
# Install dependencies
npm install

# Install browser
npx playwright install chromium

# Run the application
npm start
```

### Adding Your First Account

1. **Click "Add Account"** button
2. **Fill in the form:**
   - **Account Name**: A friendly name (e.g., "Work Twitter")
   - **Website URL**: The login page URL
   - **Username/Email**: Your account username
   - **Password**: Your account password
3. **Click "Add Account"**

The account will be saved and ready to use!

### Opening an Account

1. **Find your account** in the list
2. **Click the green "Start" button**
3. The browser will open automatically

**First Time:**
- Browser opens to the website
- You'll need to login manually
- After login, the session is saved automatically
- Browser stays open for you to use

**Subsequent Times:**
- Browser opens with your session restored
- You're automatically logged in
- Continue where you left off!

## How It Works

### Session Persistence

Each account has its own session storage directory:
```
sessions/
├── account-1/
│   ├── cookies.json
│   ├── localStorage/
│   └── sessionStorage/
├── account-2/
└── account-3/
```

When you open an account:
1. Browser launches with account's session directory
2. Cookies and storage are loaded
3. Website recognizes you as logged in
4. You can use the browser normally

### Login Detection

The system automatically detects if you're logged in by:
- Checking for session cookies
- Looking for logout buttons
- Detecting URL redirects
- Checking for profile elements

If not logged in:
- Browser opens for manual login
- System waits for you to login
- Detects successful login automatically
- Saves session for next time

### Security

**Encryption:**
- Passwords encrypted with AES-256-CBC
- Unique encryption key per installation
- Key stored securely in `data/.key`

**Local Storage:**
- All data stays on your computer
- No cloud sync
- No external connections
- Full privacy

**File Permissions:**
- Restricted file permissions on sensitive data
- Only accessible by your user account

## Using the Application

### Control Panel

**Add Account:**
- Creates new account with credentials
- Opens browser for initial login

**Open All:**
- Opens all accounts simultaneously
- Each in separate browser window

**Close All:**
- Closes all running browser sessions
- Sessions are preserved

### Account Cards

Each account shows:
- **Name**: Your friendly account name
- **Status**: Idle/Running/Completed/Error
- **URL**: Website address
- **Progress**: Current operation progress
- **Console**: Real-time logs

### Account Controls

**Start Button** (Green)
- Opens browser with this account
- Restores saved session
- Loads website automatically

**Stop Button** (Red)
- Closes the browser window
- Saves current session state

**Reset Button** (Yellow)
- Clears saved session data
- Deletes cookies and storage
- Next login will be fresh
- Use if you want to re-login

**Delete Button** (Gray)
- Removes account completely
- Deletes credentials
- Deletes session data
- Cannot be undone

## Advanced Usage

### Managing Multiple Sessions

You can run unlimited accounts simultaneously:

```
Account 1: Twitter - Work
Account 2: Twitter - Personal
Account 3: Facebook - Business
Account 4: Instagram - Brand
```

Each runs independently with its own:
- Cookies
- LocalStorage
- SessionStorage
- Login state

### Session Reset

If you need to re-login (e.g., password changed):

1. Click "Reset" button on account
2. Confirm the action
3. Session data is cleared
4. Click "Start" to login again

### Manual Browser Interaction

While an account is running:
- Use the browser normally
- Navigate to any page
- Interact with the website
- Make changes
- Everything is saved automatically

### Keyboard Shortcuts

The browser supports all normal shortcuts:
- `Ctrl+T`: New tab
- `Ctrl+W`: Close tab
- `Ctrl+Shift+T`: Reopen closed tab
- `Ctrl+R`: Refresh page
- `F11`: Fullscreen
- And all standard browser shortcuts

## Data Storage

### Directory Structure

```
/your-app/
├── sessions/           # Browser session data
│   ├── account-1/
│   ├── account-2/
│   └── account-3/
├── data/              # Application data
│   ├── accounts.json  # Encrypted credentials
│   └── .key          # Encryption key
└── screenshots/       # Optional screenshots
```

### Account Data Format

Stored in `data/accounts.json`:
```json
{
  "account-1": {
    "id": "account-1",
    "name": "My Account",
    "url": "https://example.com",
    "username": "user@email.com",
    "password": "encrypted_password_here",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "lastUsed": "2024-01-02T00:00:00.000Z"
  }
}
```

### Session Data

Playwright stores session data including:
- Cookies
- LocalStorage
- SessionStorage
- IndexedDB
- WebSQL
- Cache Storage
- Service Workers

## Troubleshooting

### Account Won't Login

**Problem**: Browser opens but doesn't login automatically

**Solutions**:
1. Click "Reset" to clear session
2. Login manually in the browser
3. Wait for automatic detection
4. Check internet connection
5. Verify website is accessible

### Session Not Persisting

**Problem**: Have to login every time

**Solutions**:
1. Don't use incognito/private mode
2. Check if website blocks automation
3. Ensure browser closes normally (use Stop button)
4. Check disk space for session storage
5. Try resetting and re-logging in

### Multiple Accounts Interfering

**Problem**: Accounts affecting each other

**This shouldn't happen!** Each account has completely isolated storage. If it does:
1. Check account IDs are different
2. Restart the application
3. Clear all sessions and re-login
4. Report as a bug

### Can't Open Browser

**Problem**: Error when starting account

**Solutions**:
1. Check Playwright is installed: `npx playwright --version`
2. Install browsers: `npx playwright install chromium`
3. Check no other instance is running
4. Restart the application
5. Check error logs in console

### Forgot Password

**Problem**: Can't access account credentials

**Solution**: Passwords are encrypted and not directly viewable. To update:
1. Delete the account
2. Create new account with same name
3. Use new password

### Session Corrupted

**Problem**: Browser crashes or acts strange

**Solution**:
1. Click "Reset" on the account
2. Delete session folder manually: `sessions/account-X/`
3. Re-login fresh

## Best Practices

### Security

✅ **Do:**
- Use strong, unique passwords
- Keep the encryption key safe
- Don't share `data/.key` file
- Backup `data/` folder securely
- Use on trusted computers only

❌ **Don't:**
- Don't commit `data/` or `sessions/` to git
- Don't share account credentials
- Don't use on public computers
- Don't disable encryption

### Performance

✅ **Tips:**
- Close unused accounts to free memory
- Run maximum 5-10 accounts simultaneously
- Use SSD for faster session loading
- Restart app periodically for best performance

### Organization

✅ **Naming:**
- Use clear account names: "Twitter - Work"
- Include platform and purpose
- Keep names unique and descriptive

✅ **Management:**
- Delete unused accounts
- Reset sessions periodically
- Keep credentials updated
- Monitor account status

## FAQ

**Q: Is my data safe?**
A: Yes! Passwords are encrypted with AES-256, and all data stays on your computer.

**Q: Can I use this for any website?**
A: Yes! It works with any website that uses cookies for authentication.

**Q: How many accounts can I add?**
A: Unlimited! Limited only by your computer's resources.

**Q: Does this work offline?**
A: You need internet to access websites, but the app itself works offline.

**Q: Can I export my accounts?**
A: You can backup the `data/` folder, but passwords are tied to the encryption key.

**Q: Will websites detect automation?**
A: The browser is configured to avoid detection, but some sites may still detect it.

**Q: Can I use extensions?**
A: Not by default, but you can modify the code to load extensions.

**Q: How much disk space do sessions use?**
A: Typically 50-200MB per account, depending on website usage.

**Q: Can I sync across computers?**
A: Not built-in, but you could sync `data/` and `sessions/` folders manually.

**Q: What if I lose the encryption key?**
A: You'll lose access to encrypted passwords. Keep backups!

## Technical Details

### Browser Engine
- Uses Chromium via Playwright
- Persistent browser context
- Full Chrome DevTools Protocol support

### Session Storage
- Native browser profile format
- LevelDB for IndexedDB
- SQLite for cookies
- JSON for localStorage

### Encryption
- Algorithm: AES-256-CBC
- Key derivation: Random 256-bit key
- IV: Random per encryption
- Format: `IV:EncryptedData` (hex)

## Support

For issues:
1. Check this documentation
2. Review console logs
3. Check `sessions/` folder permissions
4. Verify browser installation
5. Create GitHub issue with details

## Updates

### Version 2.0
- ✅ Multi-account management
- ✅ Persistent sessions
- ✅ Encrypted credential storage
- ✅ Session reset functionality
- ✅ Auto-login detection

## License

MIT License - See LICENSE file

---

**Need help?** Check the main [README.md](README.md) or open an issue on GitHub!
