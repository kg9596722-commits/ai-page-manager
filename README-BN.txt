AI PAGE MANAGER — PHASE 1 STARTER
=================================

এই ZIP-এ আছে:
- index.html: Android-friendly PWA interface
- manifest.webmanifest: Installable app metadata
- sw.js: Offline shell cache
- icon.svg: App icon
- worker.js: Gemini API-র নিরাপদ backend

গুরুত্বপূর্ণ:
এটি Phase 1 starter। Facebook Page-এ পোস্ট করা, Inbox/Comment automation, analytics ও scheduling এখনো যুক্ত হয়নি।
কোনো AI ভাইরাল হওয়ার নিশ্চয়তা দিতে পারে না।
Gemini API free tier-এ সীমা থাকতে পারে। API key frontend/GitHub-এ কখনো রাখবে না।

A. FRONTEND HOST — GitHub Pages
1. GitHub-এ লগইন করো: https://github.com
2. New repository তৈরি করো: ai-page-manager
3. Public নির্বাচন করো (GitHub Free-তে Pages-এর জন্য public repo সহজতম)।
4. ZIP extract করে ভেতরের সব ফাইল repository-র root-এ upload করো।
5. Commit changes করো।
6. Repository > Settings > Pages।
7. Build and deployment > Deploy from a branch।
8. Branch: main, Folder: /(root), Save।
9. কিছুক্ষণ পরে Pages URL পাওয়া যাবে।
10. Android Chrome-এ URL খোলো > ⋮ > Add to Home screen / Install app।

B. GEMINI API KEY
1. https://aistudio.google.com/app/apikey খোলো।
2. Google account দিয়ে sign in করো।
3. API key তৈরি করো।
4. Key কপি করে ব্যক্তিগতভাবে রাখো। কাউকে পাঠাবে না।
5. Free tier availability, model access ও rate limit account/region অনুযায়ী বদলাতে পারে।

C. CLOUDFLARE WORKER BACKEND
1. https://dash.cloudflare.com/ এ sign in করো।
2. Workers & Pages > Create > Worker > Deploy।
3. Worker তৈরি হলে Edit code খোলো।
4. default code মুছে এই ZIP-এর worker.js-এর সম্পূর্ণ কোড paste করো।
5. Save and Deploy।
6. Worker > Settings > Variables and Secrets-এ যাও।
7. Add > Secret:
   Name: GEMINI_API_KEY
   Value: তোমার Gemini API key
8. আরেকটি Secret তৈরি করো:
   Name: APP_ACCESS_CODE
   Value: নিজের বানানো দীর্ঘ, অনুমান করা কঠিন access code
9. চাইলে Text variable:
   Name: GEMINI_MODEL
   Value: gemini-2.5-flash
10. Save/Deploy করো।
11. Worker URL হবে এমন: https://your-worker-name.your-subdomain.workers.dev

D. APP CONNECT
1. GitHub Pages-এর অ্যাপ URL খোলো।
2. Settings section-এ Worker URL বসাও।
3. Cloudflare-এ তৈরি APP_ACCESS_CODE বসাও।
4. Save Settings চাপো।
5. Test Connection চাপো।
6. Backend connected দেখালে AI Content Studio-তে গিয়ে বিষয় লিখে Generate চাপো।

TROUBLESHOOTING
- Access code ভুল: Cloudflare Secret-এর সঙ্গে অ্যাপের code মিলাও।
- GEMINI_API_KEY missing: Secret name ঠিক আছে কি না দেখো।
- 404: Worker URL-এর শেষে অতিরিক্ত path যোগ কোরো না।
- 400/403 model/API error: Google AI Studio-তে model availability এবং API key status পরীক্ষা করো।
- 429: Free tier rate limit বা quota শেষ হতে পারে; পরে চেষ্টা করো।
- Pages update না হলে কয়েক মিনিট অপেক্ষা করে refresh করো।

SECURITY
- Gemini key শুধু Cloudflare Secret-এ থাকবে।
- APP_ACCESS_CODE ব্যক্তিগত রাখবে।
- Worker URL ও access code অন্যকে দেবে না।
- Production পর্যায়ে rate limiting এবং stronger authentication যোগ করা উচিত।
