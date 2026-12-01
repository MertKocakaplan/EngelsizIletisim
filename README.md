# Engelsiz İletişim

Konuşma ve işitme engelli bireylerin çevreleriyle iletişim kurmasını kolaylaştıran bir web uygulaması. Yazılanı sesli okur, söyleneni yazıya döker ve farklı dilde konuşan biriyle anlaşmak için anında çeviri yapar.

![Engelsiz İletişim ekranı](docs/screenshot.jpg)

## Özellikler

- **Yazıdan sese:** yazdığınız metni seçtiğiniz dilde, ayarlanabilir hız ve ses düzeyiyle seslendirir (Google Cloud Text-to-Speech).
- **Sesten yazıya:** karşınızdakinin konuşmasını metne dönüştürür, böylece okuyarak takip edebilirsiniz (tarayıcının konuşma tanıma özelliği).
- **Çeviri:** metni ya da konuşmayı 12 dil arasında çevirir; çeviri, yazmayı bıraktığınızda kendiliğinden yapılır ve sonuç seslendirilebilir (Google Cloud Translation).
- **Hızlı yanıtlar:** "Yardıma ihtiyacım var", "Bir ambulans çağırabilir misiniz?", "Sizi anlamadım" gibi sık kullanılan cümleler tek dokunuşla hazır.

## Kurulum

Node.js 20.19 veya üstü gerekir.

```bash
npm install
cp .env.example .env    # ardından .env içine Google Cloud API anahtarınızı yazın
npm run dev             # http://localhost:5173
```

Üretim için `npm run build` komutu `dist/` klasörünü oluşturur; bu klasör herhangi bir statik barındırma hizmetinde yayınlanabilir.

### Google Cloud API anahtarı

Google Cloud Console'da bir proje açıp **Cloud Text-to-Speech API** ve **Cloud Translation API** hizmetlerini etkinleştirin, ardından bir API anahtarı oluşturun.

Anahtar tarayıcıya gönderilen koda gömülür, yani sayfayı açan herkes görebilir. Bu yüzden anahtarı Google Cloud Console'da mutlaka kısıtlayın:

- **API kısıtlaması:** yalnızca yukarıdaki iki API.
- **Uygulama kısıtlaması:** HTTP yönlendirenleri (ör. `http://localhost:5173/*` ve yayınladığınız alan adı).

`.env` dosyası `.gitignore` içindedir; anahtarı depoya eklemeyin.

## Tarayıcı desteği

Konuşma tanıma Web Speech API'nin `webkitSpeechRecognition` arayüzünü kullanır; Chrome ve Edge'de çalışır, Firefox'ta desteklenmez. Seslendirme ve çeviri tüm güncel tarayıcılarda çalışır.

## Teknolojiler

React 19, Vite, Axios, Web Speech API, Google Cloud Text-to-Speech ve Translation API.
