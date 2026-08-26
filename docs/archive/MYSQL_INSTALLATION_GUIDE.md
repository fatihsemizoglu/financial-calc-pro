# MySQL Kurulum Rehberi - Windows 11

## 1. MySQL İndirme ve Kurulum

### Adım 1: MySQL Installer İndirme

1. https://dev.mysql.com/downloads/installer/ adresine gidin
2. **mysql-installer-community-8.0.x.x.msi** dosyasını indirin (≈435 MB)

### Adım 2: MySQL Kurulumu

1. İndirilen .msi dosyasını çalıştırın
2. **Developer Default** veya **Full** seçeneğini seçin
3. Kurulum sihirbazını takip edin
4. **Root şifresi** oluşturun ve güvenli bir yerde saklayın
5. Kurulum tamamlanana kadar bekleyin

### Adım 3: MySQL Servisini Başlatma

```cmd
# MySQL servisini başlat
net start mysql

# veya MySQL Workbench üzerinden start edebilirsiniz
```

---

## 2. MySQL Workbench Kurulumu (Önerilen)

MySQL Workbench, veritabanı yönetimi için görsel bir arayüz sağlar:

1. Aynı installer'dan **MySQL Workbench** seçin
2. Kurulumu tamamlayın
3. MySQL Workbench'i açın
4. **Local MySQL Connection**'a tıklayın
5. Root şifrenizi girin

---

## 3. Veritabanı Oluşturma

### MySQL Workbench ile:

1. **Navigator** panelinde **Schemas** sekmesine gidin
2. Boş alana sağ tıklayın
3. **Create Schema** seçin
4. Schema name: `financial_calc_pro`
5. **Apply** butonuna tıklayın

### Komut Satırı ile:

```cmd
# MySQL'e bağlan
mysql -u root -p

# Veritabanı oluştur
CREATE DATABASE financial_calc_pro;

# Çıkış
EXIT;
```

---

## 4. Migration Scripti Çalıştırma

### MySQL Workbench ile:

1. `financial_calc_pro` veritabanını seçin
2. **File** → **Open SQL Script**
3. `database/migrations/001_initial.sql` dosyasını seçin
4. **Execute** (▶️) butonuna tıklayın

### Komut Satırı ile:

```cmd
# Migration scriptini çalıştır
mysql -u root -p financial_calc_pro < database/migrations/001_initial.sql
```

---

## 5. .env Dosyası Oluşturma

```cmd
# .env.example'i .env olarak kopyala
cp .env.example .env
```

`.env` dosyasını düzenleyin:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=sizin_root_sifreniz
DB_NAME=financial_calc_pro
```

---

## 6. Uygulamayı Başlatma

```bash
# Bağımlılıkları yükle
npm install

# Geliştirme modunda başlat
npm run dev
```

---

## 7. Sorun Giderme

### "Access denied for user" hatası:

- MySQL şifrenizi kontrol edin
- MySQL servisinin çalıştığını doğrulayın: `net start mysql`

### "Can't connect to MySQL server" hatası:

- MySQL servisinin çalıştığını kontrol edin
- Port 3306'un açık olduğunu doğrulayın

### "Unknown database" hatası:

- Veritabanının oluşturulduğunu kontrol edin
- `SHOW DATABASES;` komutu ile listeyi görün

---

## 8. MySQL Servisini Durdurma/Başlatma

```cmd
# Servisi durdur
net stop mysql

# Servisi başlat
net start mysql
```

---

## 9. Yedekleme ve Geri Yükleme

### Yedekleme:

```cmd
mysqldump -u root -p financial_calc_pro > backup.sql
```

### Geri Yükleme:

```cmd
mysql -u root -p financial_calc_pro < backup.sql
```
