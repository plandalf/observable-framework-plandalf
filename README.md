# Plandalf for Observable Framework

Setup guide with screenshots: https://plandalf.com/docs/frameworks/observable

Sellers need a [Plandalf account](https://plandalf.com). Free for your first $2k in sales.

The visitor's browser loads a script from Plandalf at `https://<host>/js/plandalf-sdk.js` asynchronously once on pages with elements, or everywhere if Load on every page is on. It can request Checkout and timer data. No server credentials or server requests to Plandalf are needed. Remove duplicate script tags. See https://plandalf.com/docs/help/troubleshooting#csp for content security policy settings.

## Options

Set Plandalf host to admin.plandalf.dev (default) or your subdomain of plandalf.dev. Deadline timers need your shop's own host. Default mode starts at Live and Load on every page starts off.

- Checkout link (link) accepts a pasted URL with the slug last or just the slug. Timer slug (timer) identifies a Deadline timer or applies one to a button. Use letters, digits, underscores and hyphens.
- Button text (label) defaults to Buy now. CSS class (className) defaults to plandalf-buy. Alignment (align) can be left, center or right.
- Opens as (frame) supports modal (Centred box), slideout (Panel from the side), bottom (Sheet from the bottom) or fullscreen (Full screen).
- Checkout size (size) can be standard, compact, wide or fullscreen.
- Shows as (timer frame) supports inline (In the page), bar (Floating bar) or banner (Strip at the top of the page).
- Mode (mode) can be live or test. Leave it out for the site default. Add your site's address in Plandalf under Settings > Advanced > Test domains and connect a Stripe test account. Without both the checkout is live even when you choose Test.

MIT licence. See LICENSE.

## Install and use

    npm install https://github.com/plandalf/observable-framework-plandalf/releases/download/v1.0.0/observable-framework-plandalf-1.0.0.tgz

In observablehq.config.js register the [Markdown hook](https://observablehq.com/framework/config#markdownIt). Keep your other configuration.

```js
import {plandalf} from 'observable-framework-plandalf'
export default {
  markdownIt: plandalf({host:'shop.plandalf.dev', mode:'live', loadOnEveryPage:false})
}
```

Use one fenced block per element in trusted Markdown. Build with observable build. The first example opens a Checkout, the second embeds it and the third shows time remaining.

````md
```plandalf
{"type":"buy","link":"course","label":"Enrol","frame":"modal","size":"standard","align":"left","timer":"spring"}
```

```plandalf
{"type":"inline","link":"course"}
```

```plandalf
{"type":"timer","timer":"spring","frame":"inline"}
```
````

For reactive display in a [JavaScript cell](https://observablehq.com/framework/imports), use the same host and mode. Dynamic inputs validate when the cell runs. Use fences for build-time validation.

```js
import {components} from "observable-framework-plandalf"
const {BuyButton, InlineCheckout, DeadlineTimer} = components({host:"shop.plandalf.dev",mode:"live"})
display(BuyButton({link:"course"}))
```

Remove cells, fences and the config hook before uninstalling. Run npm uninstall observable-framework-plandalf, delete the build output and .observablehq cache in your source folder, rebuild, replace deployed files and purge page caches.

Tested with Framework 1.13.4 on Node 24.15.0 using observable build. Tested 23 December 2026 in Chrome at 1280 and 390 wide with all three elements, and a button redrawn from a select input. Run npm test and npm run lint for source checks. No test payment.
