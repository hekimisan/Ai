# Şimdi - Eğitim Takip Uygulaması

İslami eğitimciler için öğrenci takip sistemi (Android/iOS Mobil Uygulama)

## 📋 Özellikler

- ✅ Öğrenci Yönetimi (CRUD)
- ✅ Dinamik Ezber Programları
- ✅ Kuran Okuma Takibi
- ✅ Yazı Ödevleri (Dosya Yükleme)
- ✅ Risale Okumaları
- ✅ Günlük Yoklama Sistemi
- ✅ İstatistikler & Raporlar
- ✅ Çevrimdışı Çalışma Hazır

## 🛠 Teknolojiler

**Backend:**
- Python 3.9+
- FastAPI
- MongoDB
- Motor (Async MongoDB Driver)

**Frontend:**
- React Native (Expo)
- TypeScript
- React Query
- Zustand
- MMKV Storage
- Gifted Charts

## 📦 Kurulum

### Gereksinimler

- Node.js 18+ ve Yarn
- Python 3.9+
- MongoDB 5.0+

### Backend Kurulumu

```bash
# Backend klasörüne gidin
cd backend

# Virtual environment oluşturun
python -m venv venv

# Windows
venv\Scripts\activate
# Mac/Linux
source venv/bin/activate

# Paketleri yükleyin
pip install -r requirements.txt

# MongoDB'yi başlatın (ayrı terminal)
mongod

# Backend'i çalıştırın
uvicorn server:app --host 0.0.0.0 --port 8001 --reload
```

Backend şu adreste çalışacak: `http://localhost:8001`

### Frontend Kurulumu

```bash
# Frontend klasörüne gidin
cd frontend

# Paketleri yükleyin
yarn install

# Expo'yu başlatın
yarn start

# Veya direkt Android/iOS
yarn android  # Android için
yarn ios      # iOS için (Mac gerekli)
```

### Environment Variables

**backend/.env:**
```
MONGO_URL="mongodb://localhost:27017"
DB_NAME="simdi_egitim_db"
```

**frontend/.env:**
```
EXPO_PUBLIC_BACKEND_URL=http://localhost:8001
```

## 🚀 Kullanım

1. Backend'i çalıştırın (`uvicorn server:app --reload`)
2. Frontend'i çalıştırın (`yarn start`)
3. Expo Go uygulamasını telefonunuza indirin
4. QR kodu tarayın veya emülatör kullanın

## 📱 Mobil Test

### Expo Go ile Test (Tavsiye Edilen)

1. **Expo Go** uygulamasını indirin:
   - [Android - Play Store](https://play.google.com/store/apps/details?id=host.exp.exponent)
   - [iOS - App Store](https://apps.apple.com/app/expo-go/id982107779)

2. Terminal'de `yarn start` komutunu çalıştırın
3. Çıkan QR kodu Expo Go ile tarayın
4. Uygulama telefonunuzda açılacak

### Android Studio Emülatör

```bash
yarn android
```

### iOS Simulator (Sadece Mac)

```bash
yarn ios
```

## 📂 Proje Yapısı

```
simdi-egitim-app/
├── backend/
│   ├── server.py          # Ana backend kodu (500 satır)
│   ├── requirements.txt   # Python paketleri
│   └── .env              # Environment variables
│
├── frontend/
│   ├── app/              # Expo Router (file-based routing)
│   │   ├── (tabs)/       # Ana tab navigation
│   │   │   ├── index.tsx         # Ana Sayfa
│   │   │   ├── students.tsx      # Öğrenciler
│   │   │   ├── programs.tsx      # Ezber Programları
│   │   │   ├── attendance.tsx    # Yoklama
│   │   │   └── reports.tsx       # Raporlar
│   │   ├── student-detail.tsx    # Öğrenci Detay (1244 satır)
│   │   ├── add-student.tsx       # Öğrenci Ekle
│   │   ├── add-ezber-program.tsx # Program Ekle
│   │   ├── _layout.tsx   # Root layout
│   │   └── index.tsx     # Entry point
│   │
│   ├── utils/
│   │   ├── api.ts        # API client
│   │   └── storage.ts    # MMKV storage
│   │
│   ├── package.json
│   ├── app.json          # Expo config
│   ├── tsconfig.json
│   └── .env
│
└── README.md
```

## 🎨 Renkler & Tema

- **Ana Renk:** #2E7D32 (Yeşil - İslami tema)
- **Başarı:** #4CAF50
- **Uyarı:** #FF9800
- **Hata:** #F44336
- **İnfo:** #2196F3

## 🔧 API Endpoints

### Students
- `GET /api/students` - Tüm öğrenciler
- `GET /api/students/{id}` - Öğrenci detay
- `POST /api/students` - Öğrenci ekle
- `PUT /api/students/{id}` - Öğrenci güncelle
- `DELETE /api/students/{id}` - Öğrenci sil

### Ezber Programs
- `GET /api/ezber-programs` - Tüm programlar
- `POST /api/ezber-programs` - Program ekle
- `DELETE /api/ezber-programs/{id}` - Program sil

### Ezber Records
- `GET /api/ezber-records/student/{student_id}` - Öğrenci ezberleri
- `POST /api/ezber-records` - Ezber kaydı ekle
- `PUT /api/ezber-records/{id}` - Ezber güncelle
- `DELETE /api/ezber-records/{id}` - Ezber sil

### Quran Readings
- `GET /api/quran-readings/student/{student_id}`
- `POST /api/quran-readings`
- `DELETE /api/quran-readings/{id}`

### Homework
- `GET /api/homework/student/{student_id}`
- `POST /api/homework`
- `PUT /api/homework/{id}`
- `DELETE /api/homework/{id}`

### Risale Readings
- `GET /api/risale-readings/student/{student_id}`
- `POST /api/risale-readings`
- `DELETE /api/risale-readings/{id}`

### Attendance
- `GET /api/attendance/student/{student_id}`
- `GET /api/attendance/date/{date}`
- `POST /api/attendance`
- `DELETE /api/attendance/{id}`

### Statistics
- `GET /api/statistics/overview` - Genel istatistikler
- `GET /api/statistics/student/{student_id}` - Öğrenci istatistikleri

## 🧪 Test

Backend testleri başarıyla tamamlandı: **30/30 test geçti** ✅

## 📝 Notlar

- Backend MongoDB'ye bağlıdır - önce MongoDB'yi başlatın
- Frontend base64 formatında dosya yükleme kullanır
- Çevrimdışı çalışma için MMKV storage hazır (aktif edilebilir)
- Production için .env dosyalarını güvenli tutun

## 🐛 Sorun Giderme

### MongoDB Bağlantı Hatası
```bash
# MongoDB servisini kontrol edin
mongod --version

# MongoDB'yi başlatın
mongod
```

### Expo Build Hatası
```bash
# Cache'i temizleyin
yarn start --clear

# Node modules'u yeniden yükleyin
rm -rf node_modules
yarn install
```

### Backend Port 8001 Kullanımda
```bash
# Portu değiştirin
uvicorn server:app --port 8002

# frontend/.env'i güncelleyin
EXPO_PUBLIC_BACKEND_URL=http://localhost:8002
```

## 🤝 Katkıda Bulunma

1. Fork yapın
2. Feature branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Commit yapın (`git commit -m 'feat: Add amazing feature'`)
4. Push yapın (`git push origin feature/amazing-feature`)
5. Pull Request açın

## 📄 Lisans

Bu proje Emergent platform üzerinde geliştirilmiştir.

## 📞 Destek

Herhangi bir sorun için:
- Discord: https://discord.gg/VzKfwCXC4A
- Email: support@emergent.sh

---

**"Şimdi" Eğitim Takip Uygulaması** - İslami eğitimciler için öğrenci takip sistemi 🎓
