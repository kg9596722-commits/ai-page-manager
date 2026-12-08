const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, X-App-Code"
};
function json(data, status=200) {
  return new Response(JSON.stringify(data), {status, headers:{...cors,"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"}});
}
export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null,{headers:cors});
    const url = new URL(request.url);
    if (url.pathname === "/health" && request.method === "GET") {
      if (!env.APP_ACCESS_CODE) return json({ok:false,error:"APP_ACCESS_CODE secret is not configured"},500);
      if (request.headers.get("X-App-Code") !== env.APP_ACCESS_CODE) return json({ok:false,error:"Access code ভুল।"},401);
      return json({ok:true,service:"AI Page Manager API"});
    }
    if (url.pathname !== "/api/generate" || request.method !== "POST") return json({error:"Not found"},404);
    if (!env.APP_ACCESS_CODE || request.headers.get("X-App-Code") !== env.APP_ACCESS_CODE) return json({error:"Access code ভুল।"},401);
    if (!env.GEMINI_API_KEY) return json({error:"Cloudflare-এ GEMINI_API_KEY Secret সেট করা হয়নি।"},500);
    let input;
    try { input = await request.json(); } catch { return json({error:"Invalid JSON"},400); }
    const mode = ["post","reel","ideas","reply"].includes(input.mode) ? input.mode : "post";
    const topic = String(input.topic || "").trim().slice(0,2000);
    const audience = String(input.audience || "বাংলাভাষী Facebook ব্যবহারকারী").slice(0,300);
    const tone = String(input.tone || "আকর্ষণীয় ও স্বাভাবিক").slice(0,100);
    if (!topic) return json({error:"কনটেন্টের বিষয় লিখুন।"},400);

    const tasks = {
      post:"একটি Facebook পোস্ট তৈরি করো। শুরুতে শক্তিশালী কিন্তু সত্যনিষ্ঠ Hook, সহজ ভাষায় মূল লেখা, শেষে স্বাভাবিক Call to Action এবং ৫-৮টি প্রাসঙ্গিক হ্যাশট্যাগ দাও।",
      reel:"৩০-৪৫ সেকেন্ডের Reels স্ক্রিপ্ট তৈরি করো। Hook, দৃশ্যভিত্তিক স্ক্রিপ্ট, Voice-over, অন-স্ক্রিন টেক্সট ও শেষের CTA আলাদা করে দাও।",
      ideas:"এই বিষয়কে কেন্দ্র করে ১০টি আলাদা Facebook পোস্ট/ভিডিও আইডিয়া দাও। প্রতিটির সঙ্গে Hook ও ফরম্যাট উল্লেখ করো।",
      reply:"একটি ভদ্র, সংক্ষিপ্ত ও প্রাসঙ্গিক Facebook কমেন্টের উত্তর তৈরি করো। তথ্য জানা না থাকলে বানিয়ে উত্তর দেবে না।"
    };
    const prompt = `তুমি AI Page Manager, একজন দক্ষ বাংলা Social Media Content Assistant। পেজে সব ধরনের কনটেন্ট প্রকাশ হতে পারে।\nকাজ: ${tasks[mode]}\nবিষয়/ইনপুট: ${topic}\nটার্গেট অডিয়েন্স: ${audience}\nটোন: ${tone}\nনিয়ম: স্বাভাবিক বাংলা ব্যবহার করো; মিথ্যা তথ্য, ভুয়া দাবি, engagement bait, ঘৃণা বা কপিরাইট লঙ্ঘন উৎসাহিত করবে না; তথ্য অনিশ্চিত হলে যাচাইয়ের নোট দেবে; ফলাফল পরিষ্কারভাবে সাজাবে।`;

    const model = env.GEMINI_MODEL || "gemini-2.5-flash";
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`;
    let upstream;
    try {
      upstream = await fetch(endpoint, {
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({contents:[{role:"user",parts:[{text:prompt}]}],generationConfig:{temperature:0.8,maxOutputTokens:1800}})
      });
    } catch { return json({error:"Gemini API-তে সংযোগ করা যায়নি। পরে চেষ্টা করো।"},502); }
    const result = await upstream.json().catch(()=>({}));
    if (!upstream.ok) {
      const msg = result?.error?.message || "Gemini API request failed";
      return json({error:msg},upstream.status);
    }
    const text = (result.candidates?.[0]?.content?.parts || []).map(p=>p.text || "").join("\n").trim();
    if (!text) return json({error:"AI কোনো লেখা ফেরত দেয়নি। Safety block বা model response পরীক্ষা করো।"},502);
    return json({text,model});
  }
};
