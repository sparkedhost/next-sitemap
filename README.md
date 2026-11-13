# @sparkedhost/next-sitemap

A fork of [iamvishnusankar/next-sitemap](https://github.com/iamvishnusankar/next-sitemap) focused on the Next.js App Router.

## Changes from upstream

- Discovers App Router pages from build manifests, including dynamic routes through compiled `generateStaticParams` exports.
- Runs parameter generation in isolated workers with a configurable timeout. Set `discoverAppRoutes: false` to disable discovery or `appRouteDiscoveryTimeoutMs` to change the default 30-second timeout per dynamic page.
- Removes Pages Router support, legacy server-side response helpers, and automatic locale rewriting from Next.js i18n configuration.

## Install

```sh
npm install @sparkedhost/next-sitemap
```

The CLI command remains `next-sitemap`, and configuration still uses `next-sitemap.config.js`. Update package imports to `@sparkedhost/next-sitemap`.

Requires Node.js 18.17 or later. Run `next build` before generating sitemaps. Dynamic routes that cannot be enumerated through `generateStaticParams` can be supplied through `additionalPaths`.

## License

MIT. Original copyright notice is preserved in [LICENSE](./LICENSE).
