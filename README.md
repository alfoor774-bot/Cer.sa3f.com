# cer-sa3f — دليل النشر السريع (5 دقائق)

## 1. إعداد Supabase (قاعدة البيانات + التخزين مجاناً)
1. أنشئ مشروعاً جديداً في https://supabase.com
2. من **Storage** أنشئ Bucket جديد باسم `cer-sa3f-files` وفعّل خيار **Public bucket**.
3. من **Project Settings → Database** انسخ `DATABASE_URL` (Connection Pooling) و`DIRECT_URL` (Direct Connection).
4. من **Project Settings → API** انسخ `Project URL` و`service_role` key.

## 2. رفع المشروع إلى GitHub ونشره على Vercel
1. فك ضغط هذا الملف وارفعه إلى مستودع جديد في GitHub.
2. ادخل إلى https://vercel.com واضغط **Add New Project** واختر المستودع.
3. أضف متغيرات البيئة الموجودة في `.env.example` (وضع في `NEXT_PUBLIC_APP_URL` رابط Vercel الذي سيظهر لك مثل `https://cer-sa3f.vercel.app`، أو نطاقك الخاص لاحقاً).
4. اضغط **Deploy**.
5. لإنشاء الجداول في Supabase لأول مرة، نفّذ محلياً مرة واحدة بعد وضع `.env`:
   ```bash
   npm install
   npx prisma db push
   ```

## 3. ربط نطاق مخصص (اختياري)
بعد شراء النطاق `cer-sa3f.com`، أضفه من **Vercel → Settings → Domains** وحدّث `NEXT_PUBLIC_APP_URL=https://cer-sa3f.com` ثم أعد النشر.
