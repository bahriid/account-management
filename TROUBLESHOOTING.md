# Troubleshooting Guide

Common issues and solutions for the Account Manager application.

## Navigation Errors

### Error: "Execution context was destroyed"

**Full Error:**
```
page.$: Execution context was destroyed, most likely because of a navigation
```

**What it means:**
This happens when the page navigates (changes URL) while the app is trying to check for elements on the page.

**Why it happens:**
- Website redirects during login
- Page auto-refreshes
- JavaScript navigation on the page
- Fast navigation while checking login status

**Solution:**
✅ **Already Fixed!** The latest version handles this automatically.

The app now:
- Catches navigation errors gracefully
- Retries element checks after navigation
- Uses timeouts for element searches
- Continues checking even if navigation occurs

**If you still see this error:**
1. Update to the latest code
2. The error message is informational - session is still preserved
3. Just try starting the account again

## Login Detection Issues

### Problem: "Login timeout - please try again"

**Cause:** App couldn't detect successful login within 5 minutes

**Solutions:**
1. **Make sure you actually logged in** - Complete the full login process
2. **Navigate away from login page** - After logging in, click on something or go to homepage
3. **Wait for redirect** - Some sites redirect after login, wait for it to complete
4. **Check for 2FA** - Complete two-factor authentication if required
5. **Manual verification:**
   - After login, wait 5-10 seconds
   - Make sure you see your profile or dashboard
   - The app looks for URL changes and logout buttons

### Problem: "Not detecting I'm logged in"

**Symptoms:** Browser opens but says "not logged in" even though you are

**Diagnosis:**
The app checks these things:
1. ✅ Cookies exist (5+ cookies usually means logged in)
2. ✅ Current URL doesn't contain `/login`, `/signin`, `/auth`
3. ✅ Can find logout button or profile menu

**Solutions:**
1. **Check the URL** - Make sure URL changed after login
2. **Look for logout button** - There should be a "Logout" or "Sign out" button visible
3. **Clear and retry:**
   ```
   Click "Reset" button → Click "Start" → Login again
   ```
4. **For specific websites** - You may need to customize detection logic

### Problem: "Session not persisting"

**Symptoms:** Have to login every time you open the account

**Common Causes:**
1. ❌ Browser closed before session saved
2. ❌ Website uses additional security
3. ❌ Cookies expired
4. ❌ Website detected automation

**Solutions:**

**1. Close properly:**
- Use "Stop" button instead of closing window directly
- Wait a few seconds after login before closing
- Let the app save the session

**2. Check session directory:**
```bash
# Should exist after first login
sessions/account-X/
```

**3. Website-specific issues:**
- Some sites (banks, etc.) don't allow persistent sessions
- Check if site works with "Remember me" in normal browser
- Try incognito vs normal mode comparison

**4. Clear and re-login:**
```
Click "Reset" → Start fresh → Login carefully → Let it fully complete
```

## Browser Launch Errors

### Error: "Browser not found" or "Executable not found"

**Cause:** Playwright browser not installed

**Solution:**
```bash
# Install Chromium
npx playwright install chromium

# Verify installation
npx playwright --version
```

**If still failing:**
```bash
# Clear cache and reinstall
npx playwright uninstall chromium
npx playwright install chromium
```

### Error: "Failed to launch browser"

**Possible causes:**

**1. Port already in use:**
- Another instance is running
- Solution: Close all other browser instances or restart app

**2. Permissions issue (Linux/Mac):**
```bash
chmod +x ~/.cache/ms-playwright/chromium-*/chrome-linux/chrome
```

**3. Missing dependencies (Linux):**
```bash
# Ubuntu/Debian
sudo apt-get install libgtk-3-0 libnotify4 libnss3 libxss1 libxtst6 xdg-utils libatspi2.0-0 libdrm2 libgbm1 libxcb-dri3-0

# Or use Playwright to install dependencies
npx playwright install-deps chromium
```

**4. Antivirus blocking:**
- Add exception for Node.js
- Add exception for Playwright browser
- Add exception for app directory

## Account Management Issues

### Problem: "Can't add account"

**Error messages:**

**"Please fill in all fields"**
- Make sure all fields have values
- Username/Email cannot be empty
- Password cannot be empty
- URL must be valid (start with http:// or https://)

**"Account creation failed"**
- Check console for specific error
- Try restarting the application
- Check disk space for credential storage

### Problem: "Can't delete account"

**If delete button doesn't work:**
1. Stop the account first (if running)
2. Wait a few seconds
3. Try delete again
4. Restart app if needed

**Manual cleanup:**
```bash
# Delete session manually
rm -rf sessions/account-X/

# Edit accounts.json to remove entry
# Located in: data/accounts.json
```

### Problem: "Lost password"

**Unfortunately:**
- Passwords are encrypted and not directly viewable
- Encryption is one-way for security

**Solution:**
1. Delete the account
2. Create new account with same name
3. Enter password again

**Backup strategy:**
- Keep passwords in a password manager
- Or backup `data/.key` and `data/accounts.json` together

## Session/Storage Issues

### Problem: "Session directory not created"

**Check:**
```bash
# Should exist after first start
ls sessions/
```

**If missing:**
1. Check disk space
2. Check write permissions on app directory
3. Run app with proper permissions
4. Check error logs in console

### Problem: "Encryption error"

**Symptoms:**
- Can't read saved accounts
- Error about decryption failing

**Causes:**
- `data/.key` file deleted or corrupted
- `data/accounts.json` corrupted
- Permission issues

**Solutions:**

**If you have backup:**
```bash
# Restore from backup
cp backup/data/.key data/.key
cp backup/data/accounts.json data/accounts.json
```

**If no backup:**
```bash
# Start fresh (LOSES ALL SAVED PASSWORDS)
rm -rf data/
# Restart app - new encryption key will be generated
```

### Problem: "Sessions taking too much space"

**Each session can be 50-200MB**

**Solutions:**

**1. Delete unused accounts**
- Use "Delete" button in app

**2. Manual cleanup:**
```bash
# See sizes
du -sh sessions/*

# Delete specific session
rm -rf sessions/account-X/
```

**3. Periodic cleanup:**
```bash
# Delete all sessions (keeps accounts, just need to re-login)
rm -rf sessions/
mkdir sessions
```

## Performance Issues

### Problem: "App slow or laggy"

**Common causes:**

**1. Too many accounts running:**
- Close unused accounts
- Run max 5-10 simultaneously
- More accounts = more memory usage

**2. Low system resources:**
- Check RAM usage (each browser = ~200-500MB)
- Check CPU usage
- Close other applications

**3. Session storage on HDD:**
- Move app to SSD for better performance
- Session loading is I/O intensive

### Problem: "Browser runs slowly"

**Solutions:**

**1. Close tabs in browser:**
- Only keep necessary tabs open
- Each tab uses memory

**2. Restart browser:**
- Click "Stop" then "Start" again
- Fresh browser instance

**3. Clear session:**
- Click "Reset" to start fresh
- Reduces accumulated cache/cookies

## Error Log Interpretation

### Reading Console Logs

**Log Levels:**
- `INFO` - Normal operation
- `ERROR` - Something failed

**Common messages:**

```
"Initializing account session..."
✅ Normal - Starting up

"Loading existing session..."
✅ Normal - Found saved session

"Creating new session storage"
✅ Normal - First time login

"Not logged in. Starting login process..."
✅ Normal - Need to login

"Already logged in! Session restored..."
✅ Good! - Auto-logged in

"Login detected! Session saved."
✅ Good! - Login successful

"Browser closed (session preserved)"
✅ Normal - Clean shutdown

"Login timeout - please try again"
❌ Issue - Login took too long or failed

"Execution context was destroyed"
⚠️ Warning - Navigation happened, usually harmless
```

## Website-Specific Issues

### Social Media Sites

**Twitter/X:**
- May require phone verification
- 2FA must be completed during login
- Session usually persists well

**Facebook:**
- May require verification on new browser
- Check for "This is my browser" checkbox
- Complete security checks during first login

**Instagram:**
- May require phone verification
- "Save login info" helps
- Clear session if acting weird

### Banking/Financial Sites

**Warning:** Many don't support persistent sessions for security

**Issues:**
- Re-authentication required often
- Device fingerprinting
- IP address checks

**Recommendation:**
- Not ideal for banking sites
- Use manual browser instead
- Consider security implications

## Getting More Help

### Enable Debug Mode

**View detailed logs:**
1. Open application
2. Press `Ctrl+Shift+I` (or `Cmd+Option+I` on Mac)
3. Click "Console" tab
4. Look for error messages
5. Screenshot and report issues

### Collect Information

When reporting bugs, include:
1. Operating system and version
2. Node.js version (`node --version`)
3. Playwright version (`npx playwright --version`)
4. Error message (full text)
5. Console logs (if possible)
6. Steps to reproduce

### Reset Everything

**Nuclear option** - Start completely fresh:

```bash
# 1. Close application

# 2. Delete all data
rm -rf sessions/
rm -rf data/
rm -rf screenshots/

# 3. Restart application

# 4. Re-add accounts
```

**Note:** This deletes all accounts and sessions!

## Prevention Tips

### Best Practices

1. **Close properly:**
   - Use "Stop" button
   - Don't kill process
   - Wait for "Browser closed" message

2. **Complete logins:**
   - Finish entire login flow
   - Wait for redirect
   - Complete 2FA/verification
   - Let detection complete

3. **Regular maintenance:**
   - Restart app weekly
   - Clear old screenshots
   - Delete unused accounts
   - Update Node.js/Playwright

4. **Backup important data:**
   ```bash
   # Backup credentials (includes encryption key!)
   cp -r data/ backup_data/
   ```

5. **Monitor disk space:**
   - Sessions grow over time
   - Screenshots accumulate
   - Check regularly

## Still Having Issues?

1. ✅ Check this troubleshooting guide
2. ✅ Review [ACCOUNT_MANAGEMENT.md](ACCOUNT_MANAGEMENT.md)
3. ✅ Check [README.md](README.md)
4. ✅ Look for similar issues on GitHub
5. ✅ Create new issue with details

**Remember:** Most issues are solved by:
- Restarting the app
- Clearing session (Reset button)
- Re-logging in carefully
- Updating dependencies

Good luck! 🚀
