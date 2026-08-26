# 🔧 Server Issues Fix Guide

## 🚨 **Quick Fix for Console Errors**

### **Problem:** Development server running on wrong port and missing assets

**Current Errors:**

- Service Worker trying to fetch from port 5000 (should be 5173)
- Missing apple-touch-icon.png
- Missing logo.png
- Connection refused errors

---

## ⚡ **Quick Solution**

### **Step 1: Stop All Servers**

```bash
# Press Ctrl+C in all terminals
```

### **Step 2: Clear Cache**

```bash
# Clear browser cache
# Or use incognito/private mode

# Clear Vite cache
rm -rf node_modules/.vite
```

### **Step 3: Restart on Correct Port**

```bash
# Start development server
npm run dev
```

### **Step 4: Access on Correct URL**

```
# CORRECT URL (use this):
http://localhost:5173

# WRONG URL (don't use):
http://localhost:3000
http://localhost:5000
```

---

## 🔍 **Detailed Troubleshooting**

### **Check Current Server Status**

1. **Stop all terminals**
2. **Start fresh:**
   ```bash
   npm run dev
   ```
3. **Look for this output:**
   ```
   ➜  Local:   http://localhost:5173/
   ➜  Network: use --host to expose
   ```

### **If Port 5173 is Busy**

```bash
# Kill process using port 5173
npx kill-port 5173

# Or specify different port
npm run dev -- --port 3000
```

### **Fix Missing Assets**

✅ **Already Fixed:**

- Created `client/public/apple-touch-icon.png`
- Created `client/public/logo.png`
- Created `client/public/robots.txt`

---

## 🛠️ **Development Server Configuration**

### **Current Config (vite.config.ts)**

```typescript
server: {
  port: 5173,        // ✅ Correct port
  host: "localhost",
  fs: {
    strict: true,
    deny: ["**/.*"],
  },
}
```

### **Production Server (package.json)**

```json
{
  "scripts": {
    "dev": "cross-env NODE_ENV=development tsx server/index-dev.ts",
    "build": "vite build && esbuild server/index-prod.ts --platform=node --packages=external --bundle --format=esm --outfile=dist/index.js",
    "start": "cross-env NODE_ENV=production node dist/index.js"
  }
}
```

---

## 🌐 **URL Guide**

### **Development URLs**

```
✅ CORRECT:
http://localhost:5173          # Main app
http://localhost:5173/admin    # Admin panel
http://localhost:5173/blog     # Blog
http://localhost:5173/         # Homepage

❌ WRONG:
http://localhost:3000          # Wrong port
http://localhost:5000          # Wrong port
```

### **API Endpoints**

```
✅ CORRECT:
http://localhost:5173/api/categories
http://localhost:5173/api/calculations
http://localhost:5173/api/blog-posts
http://localhost:5173/api/admin/login
```

---

## 🧹 **Clean Restart Steps**

### **Complete Reset:**

```bash
# 1. Stop server (Ctrl+C)

# 2. Clear all caches
rm -rf node_modules/.vite
rm -rf dist
npm cache clean --force

# 3. Reinstall dependencies (optional)
npm install

# 4. Start fresh
npm run dev
```

### **Browser Reset:**

1. **Clear cache:** Ctrl+Shift+R (hard refresh)
2. **Incognito mode:** Ctrl+Shift+N
3. **Different browser:** Try Firefox/Chrome

---

## 🔧 **Alternative Solutions**

### **If Still Having Issues:**

#### **Option 1: Force Port**

```bash
npm run dev -- --port 3000
# Then access: http://localhost:3000
```

#### **Option 2: Different Host**

```bash
npm run dev -- --host
# Then access: http://YOUR_IP:5173
```

#### **Option 3: Check Firewall**

```bash
# Windows: Allow Node.js through firewall
# Mac/Linux: Usually not needed
```

---

## ✅ **Verification Checklist**

After restarting, check:

- [ ] Server running on port 5173
- [ ] No console errors about port 5000
- [ ] No missing asset errors
- [ ] Apple touch icon loads
- [ ] Logo loads
- [ ] Admin login works: http://localhost:5173/admin

---

## 🚨 **If Admin Login Still Issues**

**Complete Admin Setup:**

```bash
# 1. Ensure MySQL is running
# 2. Create admin user:
node create_admin.js

# 3. Login credentials:
Username: admin
Password: admin123

# 4. Access URL:
http://localhost:5173/admin
```

---

## 📞 **Final Commands**

**Quick Fix (Most Common):**

```bash
npm run dev
# Then go to: http://localhost:5173
```

**If That Doesn't Work:**

```bash
npm run dev -- --port 3000
# Then go to: http://localhost:3000
```

---

## 🎯 **Expected Result**

After following these steps, you should see:

1. ✅ Server starts without errors
2. ✅ Console shows: `Local: http://localhost:5173/`
3. ✅ Website loads without console errors
4. ✅ All assets load properly
5. ✅ Admin panel accessible

**The beautiful footer and homepage should be working perfectly!** 🌟
