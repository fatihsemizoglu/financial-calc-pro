@echo off
echo MySQL yetkilendirmesi düzeltiliyor...
echo.
echo MySQL sifrenizi girmeniz istenecek (root kullanici sifresi)
echo.
mysql -u root -p -e "GRANT ALL PRIVILEGES ON financialcalc.* TO 'fatihs55'@'localhost'; FLUSH PRIVILEGES;"
echo.
echo Yetkilendirme tamamlandi!
echo.
pause
