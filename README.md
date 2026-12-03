# Skraldespand-dashboard på Netlify

1. Læg mappen i et GitHub-repo, og vælg i Netlify "Add new site → Import from Git". (Eller: `npx netlify-cli deploy --prod`.)
2. Site configuration → Environment variables: `API_KEY` (til ESP32) og `ADMIN_PASSWORD` (til dashboardet).
3. Test: curl -X POST https://DIT-SITE.netlify.app/api/report -H "X-API-Key: ..." -H "Content-Type: application/json" -d '{"id":"SP-001","fill":100}'
