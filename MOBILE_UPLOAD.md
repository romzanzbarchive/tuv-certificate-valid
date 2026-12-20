# মোবাইল থেকে GitHub-এ আপলোড

## ১. ZIP খুলুন
- Android: Files by Google বা ফাইল ম্যানেজারে `certificate-verification.zip` খুলে Extract করুন।
- iPhone: Files অ্যাপে ZIP-এ ট্যাপ করুন, তারপর ফোল্ডারটি খুলুন।

## ২. রিপোজিটরি বানান
1. ব্রাউজারে github.com খুলে লগইন করুন।
2. **New repository** চাপুন, নাম দিন `certificate-verification`, **Public** বা **Private** বেছে নিন।
3. **Create repository** চাপুন।

## ৩. মূল ফাইলগুলো আপলোড করুন
1. রিপোজিটরি পেজে **Add file → Upload files** চাপুন।
2. ব্রাউজারে "Desktop site" চালু করুন (মেনু থেকে), যাতে আপলোড বাটন ঠিকমতো দেখা যায়।
3. ফোল্ডার থেকে ফাইলগুলো সিলেক্ট করুন: `404.html`, `card.html`, `card.js`, `index.html`, `README.md`, `script.js`, `style.css`, `vercel.json`, `.gitignore`।
   - `.gitignore` ফাইল না দেখালে নিচের ধাপ ৪ দেখুন।
4. **Commit changes** চাপুন।

## ৪. লুকানো ফাইল: `.gitignore` ও GitHub Actions
ফোনের ফাইল পিকারে নাম-দেওয়া ফাইল (যেমন `.gitignore`) বা `.github` ফোল্ডার দেখা না গেলে এভাবে বানান:
1. রিপোজিটরিতে **Add file → Create new file** চাপুন।
2. নাম লিখুন `.gitignore`, তারপর ZIP থেকে ফাইলটি খুলে ভেতরের লেখা কপি করে পেস্ট করুন।
3. Commit করুন।

GitHub Actions-এর জন্য নাম লিখুন `.github/workflows/validate-cards.yml` (স্ল্যাশ দিলে GitHub নিজে ফোল্ডার বানায়), তারপর `.github/workflows/validate-cards.yml` ফাইলের লেখা পেস্ট করুন। Commit করুন।

## ৫. কার্ড ফোল্ডার: `cards/`, `scripts/`, `templates/`
ফোল্ডার আলাদাভাবে বানানোর দরকার নেই। নাম লিখে ফাইল তৈরি করলেই ফোল্ডার হয়ে যায়:
1. **Add file → Create new file** চাপুন।
2. নাম লিখুন `cards/11223344.json`, তারপর JSON-এর লেখা পেস্ট করুন। Commit করুন।
3. একই ভাবে `cards/index.json`, `scripts/validate-cards.js`, `templates/card-template.json` যোগ করুন।
   - ফাইলগুলো বড় হলে বা ফোনে আপলোড না হলে Upload files-এর ভেতরে ফোল্ডারে ঢুকে আপলোড করুন।

## ৬. যাচাই
- **Actions** ট্যাবে গিয়ে "Validate cards" সবুজ হয়েছে কিনা দেখুন।
- Vercel ড্যাশবোর্ডে ডিপ্লয় সফল হয়েছে কিনা দেখুন।
- ব্রাউজারে `https://আপনার-সাইট.vercel.app/card/11223344` খুলুন।

## টিপস
- Vercel-এর সাথে GitHub যুক্ত করতে প্রথমবার ডেস্কটপ সাইটে যাওয়া সহজ।
- কার্ড যোগ বা বদল করা ফোন থেকেও সম্ভব: ফাইল খুলুন → পেন্সিল আইকন → বদলান → Commit।
