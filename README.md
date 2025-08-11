# 📈 Stock Prediction Portal

Bu proje, kullanıcıdan alınan hisse senedi sembolüne göre **Yahoo Finance** üzerinden geçmiş fiyat verilerini çekip teknik analiz grafiklerini ve **LSTM tabanlı fiyat tahminini** gösteren bir web uygulamasıdır.

**Özellikler:**
- Son 10 yıllık fiyat verilerini otomatik çekme
- Closing Price, 100 DMA, 200 DMA grafiklerini oluşturma
- LSTM modeli ile fiyat tahmini yapma
- MSE, RMSE, R² gibi değerlendirme metriklerini hesaplama
- Django REST Framework (Backend) + React (Frontend) entegrasyonu

**Teknolojiler:**
- Backend: Django REST Framework, yfinance, matplotlib, scikit-learn, TensorFlow/Keras
- Frontend: React, Axios, Tailwind CSS

---
