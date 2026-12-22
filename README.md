# TAJ FURN FURNITURE

## Computer par chalana
ZIP extract karein, phir index.html par double-click (internet on rahe).
Admin pages: admin/dashboard.html (local par password nahi maangta).

## Vercel par host karna
1. github.com par nayi repository banayein aur is folder ki saari files upload karein (index.html root mein ho).
2. vercel.com > Add New > Project > repository Import karein. Framework Preset: Other. Build command khali.
3. Environment Variables: ADMIN_USER aur ADMIN_PASSWORD (apni marzi ka, strong). Phir Deploy.
4. Variables baad mein badlein to Redeploy karein.

## Admin login
https://aapki-site.vercel.app/admin  (browser ID/password maangega)

## SEO
1. python set_domain.py https://aapki-site.vercel.app  (phir files dobara GitHub par daalein)
2. search.google.com/search-console mein site add karein aur sitemap.xml submit karein.
3. Google Business Profile par dukaan register karein (local search ke liye sabse zaroori).

## Abhi kya kaam nahi karta
- Admin ke buttons/forms data save nahi karte; database (jaise Firebase ya Supabase) chahiye.
- Newsletter form email save nahi karta.
