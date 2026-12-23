# DayKosh · Vercel वर वेबसाइट कशी प्रकाशित करायची

सध्या DayKosh ची वेबसाइट [या पत्त्यावर](https://daykosh.mistywaterbuck32.chatgpt.site/) चालते. हा स्वतंत्र Vercel प्रोजेक्ट पुढे होस्टिंग बदलताना वापरता येईल. यात होमपेज, १० फीचर गाइड्स, Privacy Policy, Terms of Use, डेटा हटवण्याच्या सूचना, permissions आणि support अशी १६ पानं आहेत.

## १. Vercel वर पहिलं deployment

1. ZIP extract कर. ज्या फोल्डरमध्ये `vercel.json`, `build.mjs` आणि `site` दिसतात तिथे terminal उघड. Node.js आणि npm लागेल.
2. खालील commands क्रमाने चालव. पहिली command Vercel login साठी आहे. दुसरी वेबसाइट प्रकाशित करते.

```sh
npx vercel@latest login
npx vercel@latest --prod
```

3. स्वतःचं personal account निवड. योग्य DayKosh project आधी असेल तर तोच निवड. नवीन project करत असशील तर नाव `daykosh` ठेव आणि directory म्हणून `./` निवड. Vercel ने दिलेला actual production URL वापर. नावाच्या उपलब्धतेनुसार पत्ता वेगळा येऊ शकतो.
4. GitHub मधून करायचं असल्यास हेच files स्वतःच्या repository मध्ये ठेव. Vercel मधील [New Project](https://vercel.com/new) मधून ती import कर. Framework Preset साठी Other निवड. Build Command `node build.mjs` आणि Output Directory `dist` आहेत. `site` ला project root बनवू नकोस.
5. Production URL वर खालील paths उघडून बघ. सगळ्या pages सार्वजनिकपणे login शिवाय उघडल्या पाहिजेत.

| वापर | URL चा शेवटचा भाग |
| --- | --- |
| Privacy Policy | `/privacy-policy` |
| Terms of Use | `/terms` |
| Support | `/support` |
| Data deletion | `/data-deletion` |
| Permissions | `/permissions` |
| Google sitemap | `/sitemap.xml` |
| Crawler instructions | `/robots.txt` |

## २. Google Search Console

1. [Search Console](https://search.google.com/search-console) उघड. Add property निवडून URL prefix मध्ये नवीन HTTPS URL शेवटी `/` सह दे.
2. HTML tag पर्याय निवड. Google ने दिलेल्या tag मधील फक्त `content` चं मूल्य Vercel च्या Project Settings → Environment Variables मध्ये `GOOGLE_SITE_VERIFICATION` या नावाने Production साठी ठेव. संपूर्ण HTML tag टाकू नकोस.
3. पुन्हा deploy कर. Verification tag नवीन homepage वर दिसल्यावर Search Console मध्ये Verify कर. Verification झाल्यानंतरही tag कायम ठेव.
4. Sitemaps मध्ये `sitemap.xml` एकदाच submit कर. URL Inspection मध्ये homepage तपासून Test live URL आणि Request indexing वापर. Google ने request स्वीकारल्यावर Pages आणि Performance reports मधून progress पाहता येईल.

## ३. पुढे स्वतःचा domain घेतल्यावर

1. Vercel project मधील Settings → Domains उघडून domain जोड. Vercel ने दाखवलेले DNS records तुझ्या registrar कडे भर. HTTPS चालू झाल्याची खात्री कर.
2. Production environment मध्ये `SITE_URL` ला स्वतःचा संपूर्ण HTTPS पत्ता दे. उदाहरण म्हणून `https://planner.example` हा नमुना आहे. तिथे स्वतःचा खरा पत्ता वापर. पुन्हा deploy कर.
3. प्रत्येक पानाचा canonical URL, social sharing tags, structured data, robots.txt आणि sitemap नवीन पत्त्यावर बदलतात. `SITE_URL` रिकामा असेल तर build Vercel चा `VERCEL_PROJECT_PRODUCTION_URL` वापरतो. Vercel preview builds वर noindex असतो.
4. जुना पत्ता तुझ्या नियंत्रणात असेल तिथे प्रत्येक जुन्या पानावरून त्याच नवीन page वर कायमस्वरूपी redirect ठेव. एकाच content चे दोन स्वतंत्र canonical domains टाळ. Store listing, app settings, portfolio आणि social bio मध्ये नवीन links वापर. नवीन Search Console property verify करून sitemap submit कर.
5. रिलीजपूर्वी actual app मध्ये वापरलेले SDKs, permissions, backups, exports, network calls आणि contact details तपास. Privacy Policy, Google Play Data safety आणि Apple App Privacy यांमध्ये तेच प्रत्यक्ष वर्तन नमूद कर. अॅपमध्येही Privacy Policy ची link दे.

## ४. पुढचे बदल

`site/` मधील HTML, CSS, JavaScript आणि assets हे मूळ files आहेत. `dist/` प्रत्येक build ला तयार होतो. त्यात हाताने बदल करू नकोस. `node build.mjs` चालवल्यावर canonical आणि internal files तपासले जातात. नवीन पान टाकल्यास त्याचा path `site/sitemap.xml` मध्ये जोड. पानात महत्त्वाचा बदल केल्यावरच त्याची lastmod तारीख बदल.

## अधिकृत माहिती

- [Vercel deployment](https://vercel.com/docs/cli/deploy)
- [Vercel custom domains](https://vercel.com/docs/domains/working-with-domains/add-a-domain)
- [Google verification](https://support.google.com/webmasters/answer/9008080)
- [Google sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- [Google indexing requests](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl)
- [Google Play User Data](https://support.google.com/googleplay/android-developer/answer/10144311)
- [Apple App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/#privacy)
