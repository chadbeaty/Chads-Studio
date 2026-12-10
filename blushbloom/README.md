# Blush & Bloom (Shopify store)

Dropshipping store for an electric makeup brush cleaner, sold as the **Bloom Brush Spinner**. Store: https://blushandbloom.beauty (bought at Namecheap 2026-12-08; DNS on Namecheap BasicDNS: A @ 23.227.38.65, CNAME www shops.myshopify.com; email forwarding on; admin address fnkcuh-yt.myshopify.com) (Horizon theme, `gid://shopify/OnlineStoreTheme/193766457634`). Formerly planned as "Soft Reset" (videos in `../softreset/content/`).

## Product
- Shopify product `gid://shopify/Product/15477767602466`, handle `bloom-brush-spinner`.
- Bundle variants (owner, 2026-12-05): 1 Spinner $39.99 (compare-at $59.99, save 33%), 2 Spinners $69.99 ($119.98, save 41%), 3 Spinners $89.99 in Shopify as of 2026-12-08 ($179.97, save 50%). Each deal card shows its own discount. Unit cost $14.69 with free Choice shipping (seen 2026-12-10; earlier $16.74).
- Shipping (owner, 2026-12-08; times updated 2026-12-10): free on every US order, one rate only ("Free Standard Shipping", 8 to 15 business days, based on DSers showing AliExpress Selection to the US at about 13 days and $1.72 per order). The shop uses **market-driven shipping**: checkout rates live on the United States market (`marketUpdate` → `delivery.shipping`), not the delivery profile. Edits to the delivery profile save but do nothing at checkout.
- The product page opens on bundle 2 (2 Spinners) by default: `default_deal` on `bb-product` (owner, 2026-12-08).
- Supplier: AliExpress item 3256807188479654 (https://www.aliexpress.us/item/3256807188479654.html), color **"1500mAh pink1"** (the version with the pink collar stand), Choice item, about 22 sold as of 2026-12-10. Fulfilled through DSers (free plan; AliExpress account linked; shipping method AliExpress Selection to the US). Not a match: listings marked "No battery included" or without the collar stand. Map 2 and 3 Spinners with DSers bundle mapping (same item, quantity 2 or 3).

## Social
- Instagram: @theblushandbloom.beauty (new account made 2026-12-10, separate from the owner's personal accounts). Linked from the store footer (social-links block in `sections/footer-group.json`). Profile pictures: `logo/instagram-*.png` (rendered by `logo/render-instagram.cjs`); option 1 (blush) recommended.
- Brand email: hello@blushandbloom.beauty and chadbeaty@blushandbloom.beauty forward to the owner's Gmail (Namecheap Redirect Email).

## Images (`images/`)
Generated with Nano Banana 2.1 (Higgsfield) from the three product reference photos in `../softreset/content/product-refs/`. Full-size originals live in Shopify Files as `bb-0X-*.png`.

## Logo (`logo/`)
Drawn in code: `logo.html` (Bodoni Moda wordmark, rose italic ampersand, five-petal bloom), rendered by `node render.cjs` to `blush-bloom-logo.png` (plum, for light backgrounds) and `blush-bloom-logo-light.png` (for dark).

## Look
Layout follows the owner's reference store (countdown bar, gallery with dots, sale strip, benefit bullets, bundle deal cards, big add to cart, collapsible rows, sticky cart bar, image-and-text rows, wavy FAQ, scrolling ticker). Fonts: Bodoni Moda (headings), Jost (text). Palette: petal #FFF8F6, plum #3B1F2B, rose #B04F64, blush #F6DCDD.

Theme code: custom `bb-*` sections (`bb-product`, `bb-countdown`, `bb-image-text`, `bb-faq`, `bb-ticker`, `bb-compare`, plus home-page sections `bb-hero`, `bb-feature`, `bb-note`), snippets `bb-vars`, `bb-bloom`, `bb-icon`, `bb-wave`, stylesheet `assets/blush-bloom.css`. Home page (2026-12-05, owner asked for a basic brand home page): split hero with the counter photo, trust ticker, featured product card (live price and save %), "Hi, we're Blush & Bloom" brand note, gift image-text. The product page keeps the full sales layout.

## Honesty rules (kept on purpose)
- No made-up review counts, star ratings or "people viewing" counters. A star-rating block exists but is off until there are real reviews.
- Countdown runs to a real end date (setting on the bar) and hides after it. Set to Friday Dec 11, 2026, 11:59 pm Central, text "ends this Friday" (owner, 2026-12-10): change the text when the date passes.
- AI images and videos are product visuals, not customer photos or testimonials.
- 30-day money-back guarantee confirmed by the owner (2026-12-05). Refund and shipping policies still need to be pasted in by the owner (Settings > Policies): this connection lacks permission to write them. Text below.

## Policy text (paste into Shopify: Settings > Policies)

**Return and refund policy**
> 30-day money-back guarantee. If you're not happy with your Bloom Brush Spinner, email us within 30 days of delivery with your order number, and we'll make it right with a refund. Once your refund is approved, it goes back to your original payment method. Your bank or card company may take a few business days to show it. If your order arrives damaged or isn't what you ordered, email us a photo and we'll sort it out.

**Shipping policy**
> Free shipping on every order to the United States. Delivery takes 8 to 15 business days. You'll get a tracking link by email as soon as your order ships. Questions? Email us with your order number and we'll help.
