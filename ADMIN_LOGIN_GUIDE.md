# 🔐 Admin Login Troubleshooting Guide

## ✅ **Default Credentials**

```
Username: admin
Password: admin123
```

## 🌐 **Login URL**

```
http://localhost:3000/admin
```

---

## 🛠️ **Step-by-Step Solution**

### **Step 1: Check Server Status**

Make sure your development server is running:

```bash
npm run dev
```

### **Step 2: Verify Database Connection**

Check if MySQL is running and accessible:

```bash
mysql -u fatihs55 -p
# Enter password: Fatihs55.?
```

### **Step 3: Check Database**

```sql
USE financialcalc;
SHOW TABLES;
```

### **Step 4: Create Admin User (Choose One Method)**

#### **Method A: SQL Script (Recommended)**

```bash
mysql -u fatihs55 -p financialcalc < create_admin_user.sql
```

#### **Method B: Node.js Script**

```bash
node create_admin.js
```

#### **Method C: Manual MySQL**

```sql
USE financialcalc;

-- Create users table if it doesn't exist
CREATE TABLE IF NOT EXISTS `users` (
  `id` varchar(36) NOT NULL,
  `username` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`)
);

-- Insert admin user
INSERT INTO users (id, username, password, created_at)
VALUES ('admin-user-12345', 'admin', 'admin123', NOW());

-- Verify
SELECT * FROM users WHERE username = 'admin';
```

---

## 🔍 **Troubleshooting**

### **Problem 1: "Invalid Credentials" Error**

**Solution:**

1. Check if admin user exists:

```sql
SELECT * FROM users WHERE username = 'admin';
```

2. If no results, run the admin creation script
3. Restart your development server

### **Problem 2: Database Connection Error**

**Solution:**

1. Verify MySQL is running:

```bash
# Windows
net start mysql

# Or check MySQL service in Services
```

2. Check database credentials in `.env` file

### **Problem 3: "Cannot GET /admin" Error**

**Solution:**

1. Make sure Vite development server is running
2. Clear browser cache
3. Check if route exists in your router configuration

### **Problem 4: Server Not Starting**

**Solution:**

1. Check for syntax errors in your code
2. Verify all dependencies are installed:

```bash
npm install
```

3. Check console for error messages

---

## 🧪 **Testing**

### **Test 1: Quick File Check**

```bash
node test_admin_login.js
```

### **Test 2: Database Test**

```sql
USE financialcalc;
SELECT COUNT(*) as user_count FROM users;
```

### **Test 3: Manual API Test**

Open browser console and test:

```javascript
fetch('/api/admin/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ username: 'admin', password: 'admin123' }),
})
  .then((res) => res.json())
  .then((data) => console.log(data));
```

---

## 📋 **Complete Checklist**

- [ ] Development server running (`npm run dev`)
- [ ] MySQL database running
- [ ] Database `financialcalc` exists
- [ ] Users table exists
- [ ] Admin user created in database
- [ ] Browser cache cleared
- [ ] Correct login URL: `http://localhost:3000/admin`
- [ ] Correct credentials: `admin` / `admin123`

---

## 🆘 **Still Having Issues?**

### **Quick Reset**

1. Stop the server (Ctrl+C)
2. Delete and recreate admin user:

```bash
node create_admin.js
```

3. Start server again:

```bash
npm run dev
```

### **Database Reset**

```sql
DROP TABLE IF EXISTS users;
-- Then run the admin creation script again
```

### **Environment Check**

```bash
cat .env
```

---

## 📞 **Support**

If you're still having issues:

1. **Check the server console** for error messages
2. **Check the browser console** for JavaScript errors
3. **Verify database connection** with manual MySQL commands
4. **Test with the manual API call** above

**Expected Result:**

```json
{
  "success": true,
  "user": {
    "id": "admin-user-12345",
    "username": "admin"
  }
}
```

---

## 🎯 **Summary**

The admin login should work with:

- **URL:** `http://localhost:3000/admin`
- **Username:** `admin`
- **Password:** `admin123`

If it doesn't work, the most common issues are:

1. **Admin user not created** → Run `node create_admin.js`
2. **Database not connected** → Check MySQL and `.env` file
3. **Server not running** → Run `npm run dev`
