<img src="public/favicon.svg" width="64" height="64" alt="">

# Pare Tools

The landing page for my small tools, at [pare.tools](https://pare.tools). It covers Pare Calendar, Pare Bus and InvoiceThing.

It is a static [Astro](https://astro.build) site. The app examples on the page use sample data.

```sh
pnpm install
pnpm dev      # http://localhost:4321
pnpm build    # type check, then build to dist/
```

- `src/site.ts` holds the invoice tool's name and address, ready for its rebrand. Update this README at the same time.
- `src/components/Hero.astro` holds the opening sentence and its animation. Without scripts, or with reduced motion on, the page opens on the short sentence.
- `src/demos.ts` draws the app examples, both at build time and in the browser.
