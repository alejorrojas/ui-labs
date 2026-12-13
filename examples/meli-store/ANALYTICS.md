# Analytics (PostHog)

Invisible instrumentation for the Mercado Libre replica. No visual changes: a client provider, a few render-nothing mount trackers, and `data-*` attributes.

- Code: `src/lib/analytics.ts` (init, identity, `track()`), `src/components/analytics/AnalyticsProvider.tsx` (pageviews, click delegation, banner impressions), `src/components/analytics/TrackOnMount.tsx` (mount events).
- Config: `.env.local` with `NEXT_PUBLIC_POSTHOG_KEY` and `NEXT_PUBLIC_POSTHOG_HOST` (see `.env.example`). Without a key, tracking is a no-op.

## posthog-js config

| option | value | why |
|---|---|---|
| `autocapture` | `false` | only the events below |
| `capture_pageview` | `false` | `$pageview` is captured manually on every App Router navigation |
| `person_profiles` | `'identified_only'` | profiles only for `?uid=` visitors |
| `opt_out_useragent_filter` | `true` | **required for bots**: posthog-js drops headless/bot user agents by default |
| `request_batching` | `false` | each event is sent immediately, so a bot that closes the browser fast loses nothing |
| `capture_dead_clicks`, `enable_heatmaps` | `false` | keep the stream clean |

Session recording and web vitals follow the PostHog project settings.

## Identity

- Open any page with `?uid=<id>` (optionally `&persona=<name>`) -> `posthog.identify(uid, { persona })`.
- The uid (and persona) is also saved in `localStorage` (`meli_uid`, `meli_persona`), so later navigations and reloads without the query param stay identified.
- A different `uid` in the same browser calls `posthog.reset()` first, then identifies as the new user.
- No `uid` -> PostHog anonymous id (no person profile).
- Use a fresh browser context per simulated user.
- Debug: add `?ph_debug=1` to turn on `posthog.debug()`. `window.posthog` is exposed.

## Events

| event | properties | when |
|---|---|---|
| `$pageview` | `$current_url` | every route change (initial load included) |
| `home_viewed` | `{}` | home `/` mount |
| `banner_viewed` | `banner_id`, `position` (0-based) | hero banner seen: the first one (`hero-0`) on load, others when 50% visible. Once per banner per visit to home |
| `banner_clicked` | `banner_id` | click on `[data-track="hero-banner"]` |
| `category_clicked` | `category` | click on `[data-track="category"]` |
| `product_clicked` | `product_id`, `source` (`home_carousel` / `related` / `other`), `position` (0-based, when known) | click on `[data-track="product-link"]` |
| `product_viewed` | `product_id`, `title`, `category`, `price` | `/p/[id]` mount |
| `buy_clicked` | `product_id`, `price` | click on `[data-track="buy-now"]` ("Comprar ahora") |
| `purchase_completed` | `product_id`, `price`, `category` | `/compra-realizada?id=<product_id>` mount |

`category` on product events is the top-level category (`categoryPath[0]`), which matches the home category names. `price` is a number in ARS.

## Stable selectors

| selector | where | extra attributes |
|---|---|---|
| `[data-track="product-link"]` | every product card/link (`<a href="/p/<id>">`) | `data-product-id`, `data-source`, `data-position` (carousels and related), `data-carousel` (`offers` / `bestsellers`, home only) |
| `[data-track="category"]` | 33 category entries on home (`href="#"`, no navigation) | `data-category` |
| `[data-track="hero-banner"]` | 8 hero banners on home (`href="#"`, no navigation) | `data-banner-id` (`hero-0` .. `hero-7`), `data-position` |
| `[data-track="buy-now"]` | main buy button on `/p/[id]` | `data-product-id`, `data-price` |

Only `hero-0` is visible in the hero carousel (the carousel has no JS sliding). The other banners and many category columns are clipped, so a bot should click them with `force: true` or go to the URL directly.

Where product links appear:
- Home "Ofertas" carousel (`data-source="home_carousel"`, `data-carousel="offers"`): MLA1000001, MLA1000002, MLA1000003, MLA1000004, MLA1000005, MLA1000006, MLA1000007, MLA1000008, MLA1000010, MLA1000011, MLA1000012, MLA1000013
- Home "Más vendidos" carousel (`data-source="home_carousel"`, `data-carousel="bestsellers"`): MLA1000013 .. MLA1000024
- Home "Porque te interesa" card (`data-source="other"`): MLA1000001
- Product page "Productos relacionados" (`data-source="related"`): 4 products, same category first
- `/compra-realizada` "Ver producto" button (`data-source="other"`)

## Bot funnel

1. `goto /?uid=<id>&persona=<name>` -> `$identify`, `$pageview`, `home_viewed`, `banner_viewed(hero-0)`
2. optional: click `[data-track="hero-banner"]`, `[data-track="category"]` (stay on home)
3. click `[data-track="product-link"][data-source="home_carousel"][data-product-id="MLA1000001"]` -> `product_clicked`, then `/p/MLA1000001` -> `$pageview`, `product_viewed`
4. optional: click `[data-track="product-link"][data-source="related"]` -> another product page
5. click `[data-track="buy-now"]` -> `buy_clicked`, client-side navigation to `/compra-realizada?id=<id>` -> `$pageview`, `purchase_completed`

Shortcut: `goto /p/<id>?uid=...` or `goto /compra-realizada?id=<id>&uid=...` works directly (any page accepts `uid`). `/compra-realizada` without a valid `id` is a 404.

## Product ids by category

**Electrodomésticos y Aires Ac.**

| product_id | title | price |
|---|---|---|
| `MLA1000001` | Molinillo de café semillas y especias Yelmo Mo-7100 150w Acero Inoxida | 33994.99 |
| `MLA1000004` | Molinillo De Café Eléctrico Atma Mc8115 150w Acero Inoxidable | 27999 |
| `MLA1000005` | Molinillo De Café Peabody Pe-mc9100 200w Negro | 38499 |
| `MLA1000007` | Cafetera Express Peabody Pe-ce4501 20 Bar Acero Inoxidable | 219999 |
| `MLA1000008` | Cafetera De Filtro Atma Ca8143 1.25 L Negra | 54999 |
| `MLA1000009` | Cafetera Nespresso Essenza Mini C30 Automática Negra | 189999 |
| `MLA1000022` | Freidora De Aire Philco Pfa3000 5.5 L Digital Negra | 119999 |
| `MLA1000023` | Pava Eléctrica Atma Pe5022 1.7 L Acero Inoxidable Corte Mate | 32999 |
| `MLA1000024` | Licuadora Oster Blstmg 1.5 L 600w Vaso De Vidrio | 74999 |
| `MLA1000025` | Aire Acondicionado Split Frío/calor BGH 3000 Frigorías Silent Air | 899999 |

**Alimentos y Bebidas**

| product_id | title | price |
|---|---|---|
| `MLA1000002` | Poroto Aduki Yin Yang 500 Gr | 4250 |
| `MLA1000011` | Café En Grano Cabrales Tostado Natural 1 Kg | 32490 |

**Accesorios para Vehículos**

| product_id | title | price |
|---|---|---|
| `MLA1000003` | Kit Cubiertas Rinaldi Moto 275-18 + 300-17 Delantera Trasera | 89999 |

**Hogar, Muebles y Jardín**

| product_id | title | price |
|---|---|---|
| `MLA1000006` | Molinillo Manual De Café Cerámico Ajustable Acero Inoxidable | 18990 |
| `MLA1000010` | Cafetera Italiana Moka Bialetti Express 6 Tazas Aluminio | 64500 |
| `MLA1000026` | Silla Gamer Ergonómica Reclinable Con Almohadones Negra Y Roja | 189999 |
| `MLA1000027` | Sillón 3 Cuerpos Chenille Gris Patas De Madera | 459999 |

**Celulares y Teléfonos**

| product_id | title | price |
|---|---|---|
| `MLA1000012` | Samsung Galaxy A56 5g 256 Gb Awesome Graphite 8 Gb Ram | 749999 |
| `MLA1000013` | Motorola Moto G85 5g 256 Gb Azul Cobalto 8 Gb Ram | 429999 |

**Electrónica, Audio y Video**

| product_id | title | price |
|---|---|---|
| `MLA1000014` | Smart Tv Samsung 55" Crystal Uhd 4k Un55du7000 Tizen | 699999 |
| `MLA1000015` | Smart Tv TCL 43" Full Hd Google Tv L43s5400 | 379999 |
| `MLA1000016` | Auriculares Inalámbricos JBL Tune 520bt Bluetooth Negro | 69999 |
| `MLA1000017` | Parlante JBL Flip 6 Portátil Bluetooth Resistente Al Agua Negro | 189999 |
| `MLA1000020` | Smartwatch Xiaomi Redmi Watch 5 Active 2'' Negro | 54999 |
| `MLA1000021` | Cámara De Seguridad Wifi Tp-link Tapo C200 360° Full Hd | 39999 |

**Computación**

| product_id | title | price |
|---|---|---|
| `MLA1000018` | Notebook Lenovo Ideapad Slim 3 15.6'' Ryzen 5 16gb 512gb Ssd | 899999 |

**Consolas y Videojuegos**

| product_id | title | price |
|---|---|---|
| `MLA1000019` | Joystick Inalámbrico Sony Dualsense Ps5 Midnight Black | 119999 |

**Herramientas**

| product_id | title | price |
|---|---|---|
| `MLA1000028` | Taladro Percutor Inalámbrico Black+decker 20v 2 Baterías Maletín | 129999 |

**Deportes y Fitness**

| product_id | title | price |
|---|---|---|
| `MLA1000029` | Pelota De Fútbol Adidas Tango N°5 Blanca | 49999 |

**Belleza y Cuidado Personal**

| product_id | title | price |
|---|---|---|
| `MLA1000030` | Set De Maquillaje Maybelline Máscara Sky High + Labial Superstay | 36999 |

## Run

```bash
cd demos/meli-product
cp .env.example .env.local   # then set the real key
npx -y pnpm@10.11.1 install
npx -y pnpm@10.11.1 dev --port 3000
```

Check events: open `http://localhost:3000/?uid=test-1&persona=tester&ph_debug=1` and watch the console, or PostHog > Activity.
