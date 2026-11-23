# Mobile App Troubleshooting Guide

## Quick Checklist

### ✅ Prerequisites
- [ ] XAMPP Apache is running (green in XAMPP Control Panel)
- [ ] Phone and computer on same Wi-Fi network
- [ ] IP address in `constants/config.ts` matches your current IP
- [ ] Database has data (test in browser first)

### ✅ Test API in Browser
Before testing the mobile app, verify the API works:

```
http://10.129.38.132/Resource%20Booking/API's/api.php?table=resources&action=list
```

**Expected result:** JSON response with `"success": true` and array of resources

If this doesn't work:
1. Check Apache is running in XAMPP
2. Verify the path is correct
3. Check database connection in `Functions/functions.php`

### ✅ Check Your IP Address
Your computer's IP might have changed:

```powershell
ipconfig
```

Look for **Wi-Fi** adapter → **IPv4 Address**

If different from `10.129.38.132`, update `constants/config.ts`:
```typescript
const COMPUTER_LAN_IP = 'YOUR.NEW.IP.HERE';
```

### ✅ Phone on Same Network
Your phone must be on the **same Wi-Fi** as your computer.

On your phone, check Wi-Fi settings:
- Should show same network name as computer
- IP should be in same range (e.g., 10.129.38.xxx)

## Common Errors & Solutions

### Error: "Could not connect to development server"

**Solution 1: Use Tunnel Mode**
```powershell
npx expo start --tunnel
```
This works even on different networks but is slower.

**Solution 2: Use LAN Mode with Correct IP**
```powershell
npx expo start --lan
```
Faster but requires same Wi-Fi network.

### Error: "Network error" or "Failed to fetch"

**Check:**
1. Apache running? (XAMPP Control Panel)
2. Firewall blocking? (Windows Defender Firewall → Allow Node.js)
3. IP address changed? (Run `ipconfig` and update config)

**Test:**
```powershell
cd "c:\xampp\htdocs\Resource Booking\Mobile_Version"
node test-api.js
```

Should show:
```
✓ Resources Response: SUCCESS
  Resources count: 10
```

### Error: "No resources found" (but API has data)

This means the app is running but not parsing data correctly.

**Solution:**
1. Check `services/api.ts` has response transformations
2. Clear Metro cache: `npx expo start --clear`
3. Reload app on phone (shake device → Reload)

### Error: "Unable to resolve react-native-web"

**Solution:**
```powershell
npm install
```

### App crashes on launch

**Solution:**
1. Close Expo Go completely
2. Clear Metro bundler cache:
   ```powershell
   npx expo start --clear
   ```
3. Reopen app

### Login/Register not working

**Check:**
1. Database has `users` table
2. API auth endpoint works:
   ```javascript
   // Test in browser console or Postman:
   fetch('http://10.129.38.132/Resource%20Booking/API\'s/api.php?table=auth&action=login', {
     method: 'POST',
     headers: { 'Content-Type': 'application/json' },
     body: JSON.stringify({ 
       email: 'test@example.com', 
       password: 'test123' 
     })
   })
   ```

### Bookings not showing

**Check:**
1. User is logged in (check Home screen shows user name)
2. Database has bookings for that user
3. Test API:
   ```
   http://10.129.38.132/Resource%20Booking/API's/api.php?table=bookings&action=list&user_id=1
   ```

## Performance Issues

### App is slow to load

**Solution:**
1. Use LAN mode instead of tunnel: `npx expo start --lan`
2. Make sure on same Wi-Fi network
3. Check computer isn't on VPN

### Images/Assets not loading

**Solution:**
```powershell
npx expo start --clear
```

## Database Issues

### No data showing (API returns empty array)

**Check database has data:**

1. Open phpMyAdmin: `http://localhost/phpmyadmin`
2. Select `resource_booking_system` database
3. Check tables have data:
   - `resources` - should have items
   - `bookings` - will be empty until first booking
   - `users` - will be empty until first registration

**Insert test data if needed:**
```sql
INSERT INTO resources 
(category_id, title, author, resource_type, quantity, available_quantity, location, status)
VALUES 
(1, 'Test Book', 'Test Author', 'BOOK', 1, 1, 'Library', 'AVAILABLE');
```

## Network Debugging

### Find your computer's IP
```powershell
ipconfig
```
Look for **Wireless LAN adapter Wi-Fi** → **IPv4 Address**

### Check if phone can reach computer
On your phone's browser, visit:
```
http://YOUR.COMPUTER.IP/
```
Should show XAMPP dashboard

### Test API from phone browser
On your phone's browser:
```
http://YOUR.COMPUTER.IP/Resource%20Booking/API's/api.php?table=resources&action=list
```
Should show JSON with resources

## Reset Everything

If nothing works, nuclear option:

```powershell
cd "c:\xampp\htdocs\Resource Booking\Mobile_Version"

# Clear all caches
Remove-Item -Recurse -Force node_modules
Remove-Item -Recurse -Force .expo

# Reinstall
npm install

# Clear and restart
npx expo start --clear --lan
```

## Still Stuck?

1. Check `API_INTEGRATION_FIXED.md` for what was fixed
2. Verify all files in "Files Modified" section are updated
3. Make sure you're testing on a real device or properly configured emulator
4. Check that Apache and MySQL are both running in XAMPP

## Success Indicators

When everything works, you should see:

1. **Home Screen:**
   - User's name at top
   - Resource counts showing numbers (not 0)
   - Quick action buttons

2. **Browse Screen:**
   - List of resources with titles, authors, locations
   - Green "AVAILABLE" badges
   - Search bar working
   - Filters working

3. **Bookings Screen:**
   - Empty state if no bookings
   - List of bookings with dates/times if user has made bookings

4. **Profile Screen:**
   - User info displayed
   - Logout button works
