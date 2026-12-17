# Birsen Kimya — corporate draft
Interactive three-language website: index.html. Authorized management: yonetim.html. Original corporate website is not affected. Do not include private service keys or customer data here.

- Public first-slide WebP variants reduce image transfer, and offscreen background images are deferred until near the viewport. The original high-resolution factory image remains available.
- Public asset caching is scope-specific. Navigations, administrator scripts and API/form traffic remain network-only. Update version query parameters when static files change.
- Product search loads only the requested language's public product index. The six categories and original product pages remain intact.
- SEO static entry pages in seo/ and sitemap.xml are draft-only. The production domain and approved content must be reviewed before enabling indexing. Regenerate after editorial updates with Python and lxml: `python tools/build-seo.py --published-edits public-edits.json`. Only public website edits may be used as input.
- Archive catalog PDF is the existing 20-page 2023 catalogue. QR points to this draft catalog page and must be regenerated for the final public hostname.
- Site Health is a read-only local public-content scan accessible after the existing admin sign-in. It lists external links for manual verification and checks core files via HTTP on demand.
- Analytics uses the existing authenticated API client. Only consented page views are recorded. No visitor ID or IP is stored by this application. Browser region preference is not true geolocation. Supabase enforces editor-only access to reports; anonymous users can insert limited view records only.
