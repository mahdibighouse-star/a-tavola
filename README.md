# A Tavola

Order-ahead web app for **A Tavola**, an Italian lunch food truck. Customers open a link (nothing to download), pick lunch and a pickup time, pay online or at the truck, then show a QR ticket. Staff see and manage orders on their own screen.

**Live:** https://a-tavola-nu.vercel.app · staff view: https://a-tavola-nu.vercel.app/#staff

> Prototype: menu, prices, location, company details and the VAT rate are samples or placeholders.

## What's inside

- Menu, dish options, bag and checkout with pickup slots
- Onboarding: welcome, 3 intro slides, then sign-in
- Sign-in with a one-time code by SMS, WhatsApp or email, or Apple / Google (simulated), then a first-name step
- Express Apple Pay checkout (simulated)
- Pay online or on the card terminal at the truck
- QR pickup ticket and a "ready" message (text, WhatsApp or email, simulated)
- Group orders: one person pays, one labelled bag per colleague
- VAT receipt, which can be turned into a company invoice
- Staff view (`#staff`): order queue with timers, find by code, sold-out switches

## Run it locally

```bash
python3 -m http.server 5179 --directory prototype
```

Then open http://localhost:5179 (staff view: http://localhost:5179/#staff).

## Deploy

Static site, no build. Vercel serves the `prototype/` folder (see `vercel.json`).
