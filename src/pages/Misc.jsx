import { useEffect } from 'react';
import DocPage from '../components/DocPage.jsx';
import { Link, useRouter } from '../router.jsx';
import { sitemapGroups, sitemapPages } from '../routes.js';

export function Sitemap() {
  return (
    <DocPage title="Sitemap" lead="Every page on SNAIRK. There aren't many." crumbs={[['/', 'Home']]} current="Sitemap">
      {sitemapGroups.map(([id, heading]) => (
        <section key={id} className="sitemap-group">
          <h2>{heading}</h2>
          <div className="hub">
            {sitemapPages
              .filter((p) => p.group === id)
              .map((p) => (
                <Link key={p.path} href={p.path}>
                  <strong>{p.label}</strong>
                  <span>{p.blurb}</span>
                </Link>
              ))}
          </div>
        </section>
      ))}
      <p style={{ marginTop: 32 }}>
        Looking for the machine-readable version? It&apos;s at <a href="/sitemap.xml">/sitemap.xml</a>.
      </p>
    </DocPage>
  );
}

export function NotFound() {
  return (
    <DocPage title="Page not found" lead="That page doesn't exist. Neither does a useful answer, but at least this one is honest." crumbs={[['/', 'Home']]} current="404">
      <p>
        <Link href="/">Back to the snairk</Link> · <Link href="/sitemap/">Sitemap</Link>
      </p>
    </DocPage>
  );
}

// /changelog/ is a stub that sends visitors to /changelogs/ (the built page also has a meta refresh).
export function Redirect({ to }) {
  const { navigate } = useRouter();
  useEffect(() => navigate(to, { replace: true }), [navigate, to]);
  return (
    <DocPage title="Redirecting…" crumbs={[['/', 'Home']]} current="Redirecting">
      <p>
        Taking you to <Link href={to}>{to}</Link>.
      </p>
    </DocPage>
  );
}
