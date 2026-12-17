# TRA hafif sürüm

[Ana proje](../README.md) · [Katılım başvurusu](../docs/KATILIM.md)

> TRA is a free, open-source browser game set in İzmir. Deliver parcels along the waterfront or explore the city on your own. Volunteers can contribute code, maps, art and local speech.

**Türkiye'nin açık kaynak açık dünyası**

Alsancak Garı'nın önünde bir kurye vardiyasına başlıyorsun. İlk üç paket Gar çevresindeki sokaklardan çıkıyor, teslimatlar Gar'a, 1472 İş Hanı'na ve Liman Önü'ne gidiyor. Beş dakikan var. Sonraki siparişler seni Kıbrıs Şehitleri'ne, Kültürpark kapılarına, Kordon'a ve Konak'a götürür. Acele etmek istemiyorsan G ile geziye çık.

![TRA sürüş ekranı](docs/gorseller/surus.webp)

## Geniş İzmir

Harita artık ana oyunun [t38 kutusunu](../docs/GENIS_IZMIR.md) kapsıyor: Konak'tan Kordon boyunca liman önüne, Alsancak Garı, Kıbrıs Şehitleri, aradaki bulvarlar ve doğuda Kültürpark'ın Lozan, Montrö ve 9 Eylül kapıları. Ana oyun mesafeleri kısaltır. Hafif sürüm aynı sokakları gerçek ölçüde, 3,2 × 4,2 km'lik bir alanda çizer.

| Alsancak Garı | Kıbrıs Şehitleri, kuzey ucu |
|---|---|
| ![Gar binası ve önündeki cadde](docs/gorseller/alsancak-gari.webp) | ![Yaya caddesinde kafeler ve yayalar](docs/gorseller/kibris-sehitleri-kuzey.webp) |
| **Kültürpark, Lozan Kapısı** | **Kordon'un liman ucu** |
| ![Lozan Kapısı ve Şair Eşref Bulvarı](docs/gorseller/kulturpark-lozan-kapisi.webp) | ![Kordon'un kuzey ucunda kafeler ve körfez](docs/gorseller/kordon-liman-ucu.webp) |

Sekiz adlı durak ana oyunla aynı yol düğümlerinde: Alsancak Garı, Liman Önü, üç Kültürpark kapısı, 1472 İş Hanı, 1476 Otopark Girişi ve 1469 Kitapçısı. Askeri parsellerin yalnız dış çizgisi var, içlerinden hiçbir ayrıntı veriye girmez. Oyunda duvarla çevrili boş alan olarak görünürler.

## Trafik kuralları

Ana oyundaki kurallar burada da geçerli. Her ışıklı yaklaşımda dur çizgisi ve yaya geçidi var.

| Durum | Sonuç |
|---|---|
| Kırmızıda kavşağa girmek | 90 TL ceza. Çizginin içinden geçmek, sağından ya da solundan dolanmak, kaldırımdan girmek ve sağa dönmek aynı sayılır. |
| Yeşilde ya da sarıda girmek | Ceza yok. İçerideyken ışığın kırmızıya dönmesi de ceza getirmez. |
| Aynı geçiş | Tek ceza. Kavşaktan çıkıp yeniden girersen ikinci ceza gelir. |
| Yayaya çarpmak | 600 TL ceza. |
| Yayaya yol vermek | Kırmızıda çizgide durup geçitteki yayayı beklersen 10 TL bonus. Her geçit bir kez öder. |
| İhlalsiz teslimat | 30 TL bonus. Ceza aldıysan o paketin bonusu yanar. |

Otomatik sürüş kırmızıda durur, sarıda yetişemeyecekse bekler, geçitteki yayaya ve öndeki araca yol verir. Bakiye eksiye düşebilir. Yayında oyunun önüne ana menüdeki 18+ onayı ve kural kartı gelir. Yerelde bu ekran yoktur, kurallar aynıdır.

## Yerelde oyna

Python 3 ve WebGL 2 destekli bir masaüstü tarayıcı yeterli. Bu klasörde (`lite/`) çalıştır.

```sh
python3 tools/serve.py
```

[Oyunu aç](http://127.0.0.1:8764/) · [Otomatik demoyu izle](http://127.0.0.1:8764/?demo=1) · [Gece gezisi](http://127.0.0.1:8764/?view=352&night=1)

Sunucuyu Ctrl+C ile kapatabilirsin. Oyun `public/` altında statik çalışır. Hazır dosyalar için `python3 -m http.server 8764 --bind 127.0.0.1 --directory public` da yeterli. HTML dosyasına çift tıklayınca tarayıcı modül ve veri isteklerini engelleyebilir. Oynamak için npm, Blender, hesap veya harita servisi gerekmez.

| Tuş | İşlev |
|---|---|
| W / yukarı | Gaz |
| A, D / sol, sağ | Dön |
| S / aşağı | Fren, durduktan sonra geri git |
| Shift | Kay |
| Boşluk | Otomatik sürüşü aç veya kapat |
| T | Gece ve gündüz arasında geç |
| C | Kamerayı değiştir, gezide sürüşe dön |
| M / H | Mini haritayı / arayüzü göster veya gizle |
| G | Geziye çık, sonraki durağa geç |
| P / Esc | Duraklat veya devam et |

Dokunmatik ekranda gaz, fren ve dönüş düğmeleri görünür. Gaz ile yönü iki parmakla aynı anda basılı tutabilirsin. Parmak kalkınca, dokunuş iptal olunca veya sayfa odağı gidince basılı giriş sıfırlanır. Masaüstünde bu düğmeler görünmez; klavye aynı kalır.

Ses ilk tuşla veya tıklamayla açılır. Hedefle aranda bina yoksa 7,5 metreye yaklaşınca paket kendiliğinden alınır veya teslim edilir. Durman gerekmez. Üç teslimattan sonra normal vardiyada yeni siparişler gelir, demo biter.

| Kordon | Kıbrıs Şehitleri Caddesi |
|---|---|
| ![Kordon boyunca kafeler ve trafik](docs/gorseller/kordon.webp) | ![Yaya caddesi ve vitrinler](docs/gorseller/kibris-sehitleri.webp) |
| **Sokak kafesi** | **Konak** |
| ![Kafede oturan müşteriler](docs/gorseller/kafe-masalar.webp) | ![Konak Saat Kulesi](docs/gorseller/konak.webp) |

Yukarıdaki dört geniş İzmir karesi ve sürüş karesi hafif sürümden. Bu tablodaki dört kare İzmir Kurye tarayıcı sürümünden. Harita © [OpenStreetMap katkıda bulunanları](https://www.openstreetmap.org/copyright). [Modeller ve dokular](public/assets/LISANSLAR.md) kendi lisanslarını korur.

## Nereye gidiyoruz?

İlk sahne İzmir'de Konak'tan Alsancak Limanı'nın önüne ve Kültürpark'a kadar uzanıyor. Oyun şimdilik tek kişilik. Amacımız farklı şehirleri, şiveleri ve gündelik konuşma biçimlerini yerel katkılarla oyuna taşımak. Uzun vadede bütün Türkiye'yi gezmek, birlikte oynamak ve oyun içinde bir meslekte ilerlemek istiyoruz. [Yol haritasında](../ROADMAP.md) hangi işin neye bağlı olduğunu anlattık.

TRA gönüllülerle yürür ve oynamak ücretsizdir. Katkı için ücret ödenmez. İlk katkın bir tabelayı düzeltmek, bir hatayı yeniden üretmek ya da bir test yazmak olabilir. [İlk işler](../docs/ILK_ISLER.md) içinden birini seçip [katkı rehberini](../CONTRIBUTING.md) oku. GitHub için planlanan adres `github.com/traturkiye/tra`. Depo açılınca fikirler Discussions, hatalar ve görevler Issues üzerinden izlenecek.

## Başka bir şehri nasıl üretirim?

[OpenStreetMap](https://www.openstreetmap.org/copyright) verisini [Overpass](https://wiki.openstreetmap.org/wiki/Overpass_API) ile küçük bir kutudan al. Aşağıdaki Karşıyaka denemesinde sınırlar güney, batı, kuzey, doğu sırasındadır. Parantezler değişkenleri bu çalışmaya özel tutar.

```sh
(
  export TRA_CITY=karsiyaka TRA_BBOX=38.45,27.09,38.47,27.12
  python3 tools/build_map.py && python3 tools/build_detail.py
)
```

Çıktılar `public/data/karsiyaka.json` ve `public/data/karsiyaka_detay.json`. Ana sorgu `tools/.cache/` altında bölgeye göre saklanır. Yenilemek için ilk komuta `--force` ekle. İkinci komut ek verileri ayrıca ister ve istersen ilk argüman olarak daha önce indirdiğin ham ek yanıtı okur. Karşı kıyı gerekiyorsa aynı biçimde `TRA_COAST` tanımla. Küçük alanla başla, yoğun saatlerde aynı sorguyu tekrar tekrar gönderme.

Değişkenler olmadan komutlar İzmir dosyalarını geniş kutuyla (güney 38,411, batı 27,121, kuzey 38,449, doğu 27,158) yeniden yazar. Ayrı dal kullan. İzmir'in zorunlu simgeleri, Gar, Kültürpark veya adlı durakların yol düğümleri eksikse ana araç yazmayı durdurur. İzmir'de koordinat başlangıcı 38,4270, 27,1380 noktasında sabittir. Ham Overpass yanıtları `tools/.cache/` altında kalır ve depoya girmez. Güncel OSM kayıtları bu sürümle aynı olmayabilir. Yeni JSON üretmek şehir seçimi eklemez. Kıyı yönü, sınırlar, başlangıç, simgeler ve teslimat durakları için [şehir uyarlaması](docs/MIMARI.md) gerekir. Türetilmiş veriyi ODbL ile paylaş ve ekrandaki atfı koru.

## Lisanslar ve proje düzeni

- TRA kodu [MIT](LICENSE). Üçüncü taraf yazılımların bildirimleri [vendor](public/vendor/) altında.
- © [OpenStreetMap katkıda bulunanları](https://www.openstreetmap.org/copyright). [İzmir](public/data/izmir.json) ve [ayrıntı katmanı](public/data/izmir_detay.json) [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) ile paylaşılır. İki dosya birlikte 2,93 MB, gzip ile 0,80 MB. [Ölçüm ve gerekçe](kontrol/OYNANIS.md#harita-verisi).
- [Dosya bazında lisanslar](public/assets/LISANSLAR.md) · [Ölçüler](public/assets/OLCULER.md) · [Hassas içerik](../docs/HASSAS_ICERIK.md)

[Oynanış testleri](kontrol/OYNANIS.md) · [Yönetim](../GOVERNANCE.md) · [Davranış kuralları](../CODE_OF_CONDUCT.md) · [Şive paketleri](../docs/SIVE_PAKETI.md) · [Yayın planı](../deploy/README.md)
