# Resmi Gazete Gözetleyen

## 🎯 Proje Genel Bakış

**Resmi Gazete Gözetleyen**, Türkiye'nin resmi gazete yayınlarından gelen tapu kayıt verilerini işlemek ve görselleştirmek için tasarlanmış özelleşmiş bir CBS (Coğrafi Bilgi Sistemi) aracıdır. Proje, koordinat sistemi dönüşümleri ve Türkiye'nin resmi tapu kayıt duyurularından gelen kadastral sınırlar ile mülkiyet bilgilerinin interaktif görselleştirmesi üzerine odaklanmaktadır.

## 🚀 Projenin Amaçları ve Hedefleri

Bu proje aşağıdaki konularda kapsamlı bir çözüm sunmaktadır:

1. **Tapu Kayıt Verisi İşleme**: Resmi gazete yayınlarından gelen Türk kadastral verilerini içeren GeoJSON dosyalarını otomatik olarak işler
2. **Koordinat Sistemi Dönüşümü**: Çeşitli Türk koordinat sistemleri (ITRF96, ED50) ile WGS84 arasında evrensel uyumluluk için dönüşüm yapar
3. **İnteraktif Görselleştirme**: Dönüştürülmüş kadastral sınırları keşfetmek için web tabanlı harita görüntüleyicisi sağlar
4. **Veri Standardizasyonu**: Farklı veri kaynakları arasında tutarlı koordinat referans sistemleri sağlar

"Resmi Gazete Gözetleyen" adı, Türkiye'nin resmi gazetesinde yayınlanan tapu kayıt verilerini izleme ve işleme temel işlevini belirtmektedir.

## Örnek Akış

https://github.com/user-attachments/assets/39bc60aa-72ed-42af-9541-aeb13df06b03

## 🛠 Temel Yetenekler ve İç Araçlar

### 1. Koordinat Dönüşüm Motoru (`index.js`)

**Ana İşlev**: Türk izdüşüm koordinat sistemlerini WGS84'e dönüştürür

**Temel Özellikler**:
- **Çoklu Datum Desteği**: Hem ITRF96 hem de ED50 datum dönüşümlerini destekler
- **Bölge Tabanlı İşleme**: Tüm Türk UTM bölgelerini destekler (DOM 27, 30, 33, 36, 39, 42, 45)
- **Akıllı Projeksiyon Tespiti**: Projeksiyon dizelerinden DOM değerlerini otomatik olarak çıkarır
- **Toplu İşleme**: Birden fazla GeoJSON dosyasını aynı anda işler
- **Geometri Koruma**: Dönüşüm sırasında poligon ve çoklu-poligon yapılarını korur
- **Nokta Üretimi**: Referans için her poligon halkası için başlangıç noktaları oluşturur

**Desteklenen Koordinat Sistemleri**:
```
ITRF96 Bölgeleri: EPSG:7931-7937 (DOM 27-45)
ED50 Bölgeleri:   EPSG:2319-2325 (DOM 27-45)
Hedef:            EPSG:4326 (WGS84)
```

**İşleme İş Akışı**:
1. JSON dosyaları için `./input` klasörünü tarar
2. Özellik özelliklerinden projeksiyon bilgilerini çıkarır
3. DOM ve datum'a dayalı uygun EPSG kodunu belirler
4. proj4 kütüphanesini kullanarak tüm koordinatları dönüştürür
5. Özelliklere dönüşüm meta verilerini ekler
6. İşlenmiş dosyaları `./output` klasörüne kaydeder

### 2. İnteraktif Harita Görüntüleyicisi (`geojson-map-viewer.js`)

**Ana İşlev**: Web tabanlı GeoJSON görselleştirme ve keşif aracı

**Temel Özellikler**:
- **Özellik-özellik Navigasyon**: Bireysel kadastral parselleri gezin
- **Toplu Görselleştirme**: Tüm özellikleri aynı anda görüntüler
- **Özellik Denetleyicisi**: Tüm özellik niteliklerini gösteren detaylı özellik paneli
- **Dosya Yükleme**: Sürükle-bırak GeoJSON dosya yükleme
- **Duyarlı Tasarım**: Farklı ekran boyutlarına uyum sağlar
- **Navigasyon Kontrolleri**: Önceki/Sonraki düğmeleri ve doğrudan indeks atlama

**Kullanıcı Arayüzü Bileşenleri**:
- OpenStreetMap karoları ile interaktif Leaflet haritası
- Navigasyon düğmeleri ile kontrol paneli
- GeoJSON verilerini yüklemek için dosya girişi
- Özellik meta verilerini görüntüleyen özellikler paneli
- İndeks görüntüleme ve özelliğe-atlama işlevselliği

### 3. İl Arama Sistemi (`csvLookup.csv`)

**Ana İşlev**: Türk idari bölümleri ve koordinat bölgeleri için referans tablosu

**Veri Yapısı**:
- İl adları (İL)
- 3° DOM bölge atamaları
- ITRF96 EPSG kodları
- ED50 EPSG kodları

Bu arama tablosu, Türkiye'nin 81 ili boyunca koordinat dönüşümleri için doğru bölge atamasını sağlar.

### 4. Gemini AI Prompt Sistemi (`geminiPrompt.txt`)

**Ana İşlev**: PDF'lerden GeoJSON çıkarma için Gemini AI talimatları

**Özellikler**:
- **Otomatik Veri Çıkarma**: Resmi Gazete PDF'lerinden kadastral veri çıkarma
- **Yapılandırılmış Çıktı**: Standart GeoJSON formatında sonuç üretme
- **Koordinat Sistemi Tanıma**: ITRF96, ED50 datum ve projeksiyon bilgilerini çıkarma
- **Sınır Noktası İşleme**: Poligon sınır noktalarını doğru sırayla organize etme
- **İl Bazlı DOM Referansı**: 81 il için DOM bölge bilgileri içerir

**Kullanım Amacı**:
Türkiye Cumhurbaşkanlığı kararnamelerinde yayınlanan orman sınırlarından çıkarılan alanların PDF'lerini işlemek ve GeoJSON formatına dönüştürmek için Gemini AI'ya verilen detaylı talimatlar içerir.

### 5. Web Arayüzü (`index.html`)

**Ana İşlev**: Kullanıma hazır, tam özellikli GeoJSON görüntüleyici arayüzü

**Özellikler**:
- **Hazır Kullanım**: Kurulum gerektirmeden doğrudan tarayıcıda çalışır
- **Sezgisel Arayüz**: Kullanıcı dostu kontrol paneli ve navigasyon
- **Dosya Yükleme**: Sürükle-bırak veya dosya seçici ile GeoJSON yükleme
- **Özellik Gezintisi**: Parsel parsel gezinme ve özellik detayları
- **Duyarlı Tasarım**: Farklı ekran boyutlarına uyum sağlar
- **Entegre Leaflet Haritası**: OpenStreetMap karoları ile interaktif harita

**Arayüz Bileşenleri**:
- **Sol Üst**: Dosya yükleme alanı
- **Sağ Üst**: Navigasyon kontrol paneli (Önceki/Sonraki, Atlama, Katman seçimi)
- **Ana Alan**: İnteraktif Leaflet haritası
- **Alt Panel**: Seçili parselin detaylı özellik bilgileri

## 📚 Teknik Arka Plan

### Koordinat Sistemleri ve Kavramlar

#### 🌍 **DOM (Dilim Orta Meridyeni)**
DOM, Türkiye'nin coğrafi koordinat sisteminde kullanılan **Dilim Orta Meridyeni**'ni ifade eder. Türkiye, coğrafi konumu nedeniyle 7 farklı UTM dilimine ayrılmıştır:
- **DOM 27**: Türkiye'nin batı bölgeleri (İzmir, Balıkesir, vb.)
- **DOM 30**: Batı-orta bölgeler (İstanbul, Bursa, Ankara, vb.)  
- **DOM 33**: Orta bölgeler (Konya, Kastamonu, vb.)
- **DOM 36**: Orta-doğu bölgeler (Kayseri, Samsun, vb.)
- **DOM 39**: Doğu bölgeleri (Erzurum, Malatya, vb.)
- **DOM 42**: Doğu sınır bölgeleri (Kars, Van, vb.)
- **DOM 45**: En doğu bölgeler (Hakkari, Iğdır)

#### 📐 **ITRF96 (International Terrestrial Reference Frame 1996)**
ITRF96, modern ve yüksek hassasiyetli bir **jeodezik datum**dır:
- **GPS ile uyumlu**: Günümüz GPS sistemleri ile doğrudan uyumludur
- **Yüksek hassasiyet**: Santimetre seviyesinde konum belirleme
- **Türkiye standardı**: 2005 sonrası Türkiye'de resmi olarak kullanılır
- **Küresel referans**: Dünya genelinde kullanılan modern standart

#### 🗺️ **ED50 (European Datum 1950)**
ED50, eski Avrupa koordinat sistemidir:
- **Tarihi kullanım**: 1950'lerden 2005'e kadar Türkiye'de kullanıldı
- **Bölgesel datum**: Avrupa kıtası için optimize edilmiş
- **Düşük hassasiyet**: ITRF96'ya göre daha az hassas
- **Eski haritalar**: Mevcut eski kadastral haritaların çoğu ED50 tabanlıdır

#### 🌐 **WGS84 (World Geodetic System 1984)**
WGS84, dünya genelinde kullanılan **evrensel koordinat sistemi**dir:
- **GPS standardı**: Tüm GPS uyduları WGS84 kullanır
- **Küresel uyumluluk**: Dünyanın her yerinde aynı referans sistemi
- **Web haritaları**: Google Maps, OpenStreetMap gibi tüm web haritaları WGS84 kullanır
- **Enlem-Boylam**: Bildiğimiz klasik enlem-boylam koordinatları (Latitude-Longitude)
- **EPSG:4326**: Resmi EPSG kodu
- **Pratik kullanım**: Mobil uygulamalar, navigasyon sistemleri için ideal

**Neden WGS84 Kullanıyoruz?**
- **Evrensel standart**: Dünya genelinde kabul görmüş tek koordinat sistemi
- **Web uyumluluğu**: Tüm modern web harita servisleri WGS84 bekler
- **GPS entegrasyonu**: Akıllı telefonlar ve GPS cihazları ile doğrudan uyumlu
- **Paylaşım kolaylığı**: Koordinatlar dünya genelinde anlaşılır
- **Gelecek garantisi**: Uzun vadede desteklenmeye devam edecek standart

#### 📋 **CSV Lookup Tablosu Amacı**
`csvLookup.csv` dosyası şu amaçlarla kullanılır:
- **Otomatik Bölge Tespiti**: Her il için hangi DOM bölgesinin kullanılacağını belirler
- **EPSG Kod Eşleştirmesi**: ITRF96 ve ED50 için doğru EPSG kodlarını sağlar
- **Hata Önleme**: Yanlış koordinat sistemi seçimini engeller
- **Standartlaştırma**: 81 il için tutarlı projeksiyon uygulaması

**Örnek Kullanım:**
```
İl: ANKARA → DOM: 33 → ITRF96: EPSG:7933 → ED50: EPSG:2321
İl: İSTANBUL → DOM: 30 → ITRF96: EPSG:7932 → ED50: EPSG:2320
```

### Neden Koordinat Dönüşümü Gerekli?

1. **Tarihsel Geçiş**: Eski veriler ED50, yeni veriler ITRF96 kullanır
2. **GPS Uyumluluğu**: Modern cihazlar WGS84/ITRF96 bekler
3. **Harita Entegrasyonu**: Web haritaları WGS84 koordinat sistemi kullanır
4. **Hassasiyet**: ITRF96 daha yüksek konum hassasiyeti sağlar
5. **Standartlaştırma**: Farklı kaynaklardan gelen verileri birleştirir

## 📊 Veri İşleme Hattı

### Giriş Veri Formatı
Sistem aşağıdaki yapıya sahip GeoJSON dosyalarını bekler:

```json
{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "properties": {
        "province": "KASTAMONU",
        "district": "MERKEZ", 
        "neighborhood_village": "HALİFE",
        "block": "A",
        "parcel": "",
        "original_datum": "ITRF-96",
        "original_projection": "UTM 3 derece, D.O.M.: 33",
        "coordinate_note": "Koordinatlar [Y, X] sırasındadır..."
      },
      "geometry": {
        "type": "Polygon",
        "coordinates": [[[x, y], [x, y], ...]]
      }
    }
  ]
}
```

### Çıkış Veri Geliştirmesi
İşlenmiş dosyalar ek meta veriler içerir:

```json
{
  "properties": {
    // Orijinal özellikler korunur
    "transformed": true,
    "original_epsg": "7933",
    "target_epsg": "4326"
  }
}
```

## 🔧 Teknik Mimari

### Bağımlılıklar
- **proj4**: Koordinat sistemi dönüşümleri
- **@turf/turf**: Jeouzamsal analiz yardımcı programları
- **axios**: Veri getirme için HTTP istemcisi
- **csv-parser**: CSV dosya işleme
- **@maptiler/client**: Harita karo hizmetleri
- **Leaflet**: İnteraktif web haritalama

### Dosya Yapısı
```
resmi-gazete-gözetleyen/
├── index.js                 # Ana dönüşüm motoru
├── index.html              # Web arayüzü giriş noktası
├── geojson-map-viewer.js   # İnteraktif harita görüntüleyici sınıfı
├── csvLookup.csv           # İl-bölge arama tablosu
├── package.json            # Node.js bağımlılıkları
├── output/                 # İşlenmiş GeoJSON dosyaları
│   ├── 20220105-8.json    # Dönüştürülmüş kadastral veri
│   ├── 20240628-2.json    # (Tarihe göre birden fazla dosya)
│   └── ...
└── favicon.png            # Web arayüzü ikonu
```

## 🔄 Tam İş Akışı Diagramı

Aşağıdaki diyagram, PDF'den görselleştirmeye kadar olan tam süreci göstermektedir:

```mermaid
flowchart TD
    A[📄 Resmi Gazete PDF Dosyası<br/>Presidential Decree PDF] --> B{📏 PDF Boyutu<br/>PDF Size Check}
    
    B -->|Büyük PDF<br/>Large PDF<br/>&gt;20 sayfa| C[✂️ PDF'i Böl<br/>Split PDF<br/>~20 sayfa/bölüm]
    B -->|Küçük PDF<br/>Small PDF<br/>&lt;20 sayfa| D[🤖 Gemini AI'ya Yükle<br/>Upload to Gemini AI]
    
    C --> D
    
    D --> E[📋 geminiPrompt.txt İçeriğini<br/>Gemini'ye Yapıştır<br/>Paste geminiPrompt.txt to Gemini]
    
    E --> F[⚙️ Gemini AI İşleme<br/>Gemini AI Processing<br/>PDF'den GeoJSON çıkarma]
    
    F --> G[💾 GeoJSON Dosyası Al<br/>Get GeoJSON File<br/>YYYYMMDD-N.json formatında]
    
    G --> H[📂 ./input Dizinine Kaydet<br/>Save to ./input Directory]
    
    H --> I[⚡ Koordinat Dönüşümü<br/>Run Coordinate Transformation<br/>node index.js]
    
    I --> J[🔄 İşleme Süreci<br/>Processing Pipeline<br/>ITRF96/ED50 → WGS84]
    
    J --> K[📁 ./output Dizinine Kaydet<br/>Save to ./output Directory<br/>Dönüştürülmüş GeoJSON]
    
    K --> L[🌐 Web Arayüzünü Aç<br/>Open Web Interface<br/>index.html]
    
    L --> M[📤 Dosya Yükle<br/>Upload File<br/>./output'tan işlenmiş dosya seç]
    
    M --> N[🗺️ İnteraktif Görselleştirme<br/>Interactive Visualization<br/>Harita üzerinde kadastral sınırlar]
    
    N --> O[🔍 Keşfet<br/>Explore<br/>Parsel parsel gezin<br/>Özellik detaylarını görün]

    style A fill:#e1f5fe
    style G fill:#c8e6c9
    style K fill:#c8e6c9
    style N fill:#fff3e0
    style O fill:#fff3e0
```

## 🚀 Kullanım Talimatları

### 1. Kurulum
```bash
npm install
```

### 2. PDF'den GeoJSON Çıkarma (Gemini AI ile)
```bash
# 1. Resmi Gazete PDF dosyanızı hazırlayın
# 2. PDF 20 sayfadan fazlaysa, daha küçük parçalara bölün
# 3. Gemini AI'ya gidin (https://gemini.google.com)
# 4. PDF dosyasını Gemini'ye yükleyin
# 5. geminiPrompt.txt içeriğini kopyalayıp Gemini'ye yapıştırın
# 6. Gemini'nin ürettiği GeoJSON çıktısını kopyalayın
# 7. YYYYMMDD-N.json formatında ./input dizinine kaydedin
```

### 3. Veri İşleme (Koordinat Dönüşümü)
```bash
# Giriş GeoJSON dosyalarını ./input dizinine yerleştirin
npm start
# veya
node index.js
```

### 4. Web Görselleştirme
```bash
# index.html dosyasını web tarayıcısında açın
open index.html
# veya dosyayı doğrudan tarayıcıya sürükleyin
```

**Kullanım:**
1. Tarayıcıda açılan arayüzde sol üst köşedeki dosya seçici ile GeoJSON dosyası yükleyin
2. ./output dizininden işlenmiş dosyalardan birini seçin
3. Sağ üst köşedeki kontrol paneli ile özellikler arasında gezinin:
   - **Önceki/Sonraki** düğmeleri ile parsel parsel gezin
   - **"Go to"** alanına numara girerek belirli bir parsele atlayın
   - **"Display as single layer"** seçeneği ile tüm parselleri aynı anda görüntüleyin
4. Alt panelde seçili parselin detaylı özelliklerini görüntüleyin

### 5. Programatik API Kullanımı (İsteğe Bağlı)
Eğer özel bir web uygulaması geliştiriyorsanız, GeoJSONMapViewer sınıfını doğrudan kullanabilirsiniz:

```javascript
// Harita görüntüleyicisini başlat
const viewer = new GeoJSONMapViewer("map-container-id", {
  center: [39.9334, 32.8597], // Ankara koordinatları
  zoom: 6
});

// GeoJSON dosyası yükle
viewer.loadGeoJSON("./output/20240628-2.json");
```

**Not**: Çoğu kullanıcı için hazır `index.html` arayüzü yeterlidir ve herhangi bir kod yazmaya gerek yoktur.

## 📈 Veri Kaynakları ve Bağlam

Proje, Türkiye'nin **Resmi Gazete**'sinden gelen kadastral verileri işler ve aşağıdakileri yayınlar:
- Tapu kayıt sınır değişiklikleri
- Yeni kadastral araştırmalar
- Mülkiyet sınır düzeltmeleri
- İdari sınır güncellemeleri

Her JSON dosyası `YYYYAAGG-N.json` formatında adlandırılır ve şunları belirtir:
- Resmi gazetenin yayın tarihi
- Duyurunun sıra numarası

## 🎯 Kullanım Durumları

1. **Tapu Kayıt İzleme**: Zaman içinde kadastral sınır değişikliklerini takip edin
2. **CBS Veri Entegrasyonu**: Uluslararası CBS platformlarında kullanım için Türk koordinat sistemlerini dönüştürün
3. **Mülkiyet Araştırması**: Belirli arsa parsellerini görselleştirin ve analiz edin
4. **İdari Analiz**: İdari sınır değişikliklerini inceleyin
5. **Surveying Referansı**: Surveying profesyonelleri için koordinat dönüşüm hizmetleri sağlayın

## 🔮 Gelecekteki Geliştirmeler

Proje mimarisi potansiyel uzantıları destekler:
- Gerçek zamanlı resmi gazete izleme
- Devlet API'lerinden otomatik veri getirme
- Gelişmiş uzamsal analiz araçları
- Çok dil desteği
- Geçmiş takip için veritabanı entegrasyonu
- Dışa aktarma yetenekleri (KML, Shapefile, vb.)

## 📝 Teknik Notlar

- **Koordinat Sırası**: Giriş koordinatları [Y, X] sırasındadır (UTM formatı)
- **Dönüşüm Doğruluğu**: Kesin dönüşümler için resmi EPSG parametrelerini kullanır
- **Hata İşleme**: Eksik veya hatalı projeksiyon verilerini zarif bir şekilde işler
- **Performans**: Büyük poligon veri kümelerini işlemek için optimize edilmiştir
- **Tarayıcı Uyumluluğu**: ES6+ desteği olan modern tarayıcılar gereklidir

## 🤝 Katkıda Bulunma

Bu araç, resmi kadastral verilerin doğru koordinat dönüşümleri ve sezgisel görselleştirmesi sağlayarak Türk CBS ve surveying topluluğuna hizmet etmektedir.
