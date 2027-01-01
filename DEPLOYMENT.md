# GPA Nepal — supervised release checklist

Target: `gpa.monsoonghimire.com.np`  
Separate repository: `monsoonghimire/gpa-nepal`  
Release: 1.1.0 (January 1, 2027)

## 1. Before publication
- [x] User-approved v0.5 design retained.
- [x] Calculation unit/regression tests and static build/CSP checks.
- [x] PDF generation validated with example content and visually inspected.
- [ ] Verify source-data limitations are acceptable for initial public release. SEE is a common subject subset, BLE local values differ, NEB non-credit/technical/other curricula not automatically supported.
- [x] RC1 browser smoke checks at desktop and mobile widths passed, including a browser-generated PDF download.
- [ ] RC2 theme and dropdown regression checks (see latest GitHub Actions run).
- [ ] Manually review the candidate on your actual device before publishing.
- [x] Public repository visibility approved by Monsoon.
- [ ] Decide licensing with Monsoon. No license has been assigned, and no user grade sheet, credentials, or private data should be committed.
- [ ] Review the published preview before changing DNS.

## 2. GitHub repository (owner approves)
The separate public repository named `gpa-nepal` has been created with owner approval. Do not alter the portfolio's existing
repository. GitHub Free supports Pages for public repositories; private repository
Pages availability depends on the plan. A public repository exposes its source
code; public Pages hosting is separate from the GitHub repository visibility.

Upload the complete source folder (including hidden CI and Jekyll configuration
files), not the outer ZIP. If using Git locally:
```bash
git init -b main
git add .
git commit -m "Prepare GPA Nepal 1.0 release candidate"
git remote add origin https://github.com/monsoonghimire/gpa-nepal.git
git push -u origin main
```
Only run the push after repository creation, approval, and authentication.
The quality-check workflow runs on pushes and pull requests; it does not deploy.

## 3. Quality checks
```bash
npm test
npm run check:release
npm install --no-save --no-package-lock playwright@1.62.1
npx playwright install chromium
npm run test:browser
```
Playwright is developer-only tooling, not a dependency needed by users of the website.
Locally activate a simple development server with `python3 -m http.server 8000`.
For an offline HTML preview run `python3 build_preview.py`.

## 4. Pages and domain — only after publication approval
1. Follow GitHub's official Pages domain verification instructions. If the existing
   apex domain is already verified, confirm that the account owns its immediate
   subdomain as well. Do not modify the portfolio's existing records.
2. In the new repo's Settings → Pages, select Deploy from a branch, `main` / root,
   after CI passes. Verify the default Pages address; do not claim it exists beforehand.
3. Set the Pages custom domain to `gpa.monsoonghimire.com.np`.
4. In the existing Cloudflare zone for `monsoonghimire.com.np`, add only the new
   `gpa` record, after checking it does not already exist:
   
   | Type | Name | Value |
   |---|---|---|
   | CNAME | gpa | monsoonghimire.github.io |
   
   Use DNS-only initially to simplify GitHub domain and certificate validation.
   Do not include the repository name in the CNAME target; do not alter the apex
   or existing portfolio DNS. Avoid wildcard records.
5. Verify domain resolution, wait for GitHub's certificate issuance, then enforce HTTPS.
   Check tablet and phone views, calculation behavior, accessible keyboard navigation,
   downloadable PDFs, link destinations, and theme contrast on the deployed host.
6. After owner approval, tag the validated release `v1.0.0` and update the version metadata.
   If anything fails, hold release or disable the new site's Pages publishing. Do not
   remove or change unrelated domain records.

## Official documentation
- GitHub Pages publishing: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
- Domain management: https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site
- Domain verification: https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages

## v1.1 hosting and SEO
GitHub Pages publishes the main branch at the existing custom HTTPS domain. Keep the existing CNAME and DNS setup unchanged. Before updating main, run the full quality workflow on a release branch.
Regenerate pages with `npm run build:pages` and confirm all four canonical URLs in `sitemap.xml`.
After deployment, check the homepage and examination pages, robots.txt and sitemap.xml over HTTPS. Verify the GPA-specific property in Google Search Console, submit the sitemap, and inspect each public URL. Indexing and ranking are not guaranteed. Preserve the homepage Google site verification meta tag; it proves ownership of the HTTPS URL-prefix property without changing any DNS records.
- Google SEO Starter Guide: https://developers.google.com/search/docs/fundamentals/seo-starter-guide
- Sitemap documentation: https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap
- Search Console: https://search.google.com/search-console
