# A Tavola: design upgrades plan

**Update 11 Dec 2026: everything marked Next below is now built and live.**
- Exception: `logo-full.png` still says the old name "Tavola", so the correct wordmark is used instead.
- New tabs: Today · Menu · Rewards · Orders · Profile.
- Sample data still to confirm before launch: the schedule spots, point values, calories and the truck phone number.

## 1. New ways to use the pictures and illustrations

- **Done.** Each screen has one "hero" image: welcome = truck, home = burrata bowl, ticket = flat truck, group = truck scene, thank you = truck with foods.
- **Done.** The offer is a red card with a food photo sticking out of it. The photo breaks the card edge, so it reads as a real object.
- **Next.** Category chips on the menu get a small cut-out icon: rigatoni photo for Pasta, panino for Panini, pizza drawing for a future pizza day.
- **Next.** Empty states each get their own drawing: empty bag = food row, no orders yet = spaghetti, no group yet = truck scene, offline = flat truck.
- **Next.** The loyalty card's free pasta (stamp 10) shows the rigatoni photo instead of an empty circle, so people see the prize.
- **Next.** Dish page hero: dishes with a photo show it on a plain circle of colour instead of the drawn plate.

## 2. Shapes, separation and negative space

- Keep **one coloured block per screen**. Everything else sits on the plain cream background, with no box around it.
- Photo cut-outs always **break the edge** of their card (offer, lunch card). The overhang keeps the photo apart from the card.
- Use 24 px between groups and 8 to 12 px inside a group, so sections read apart without dividing lines.
- Leave the top third of the welcome and thank-you screens open around the logo and headline. Don't add more stickers there.
- The tilted pieces (green pill, tomato, pizza) use the CSS `rotate` property. Their tilt survives animation and never clashes with movement.

## 3. Entrance animations (Anime.js) — Done

Rules followed:
- Each screen plays its entrance only **once per visit**, so screens opened often stay instant.
- The "ready" ticket and the thank-you screen replay every time; they are the reward moments.
- Fully off when the phone asks for reduced motion, and skipped if Anime.js fails to load.
- Only `opacity` and `transform` move, using one ease-out curve and one "drive" curve for trucks.

```js
const EO='cubicBezier(.23,1,.32,1)', DRIVE='cubicBezier(.32,.72,0,1)';
const rise=(t,d=60)=>({targets:t,opacity:[0,1],translateY:[14,0],delay:anime.stagger(d),
  complete:a=>a.animatables.forEach(x=>x.target.style.transform='')});
const pop=t=>({targets:t,opacity:[0,1],translateY:['-50%','-50%'],rotate:[-22,-6],scale:[.8,1],duration:700});

// Welcome: text cascades, chips pop, truck drives in, offer rises, photo spins into place
anime.timeline({easing:EO,duration:520})
  .add(rise('.wel .pill,.wel .logo,.wel .kick,.wel h1,.wel>p'))
  .add({targets:'.wel .chips button',opacity:[0,1],scale:[.9,1],delay:anime.stagger(50)},'-=320')
  .add({targets:'.wel .truck',opacity:[0,1],translateX:['-45%',0],duration:900,easing:DRIVE},'-=300')
  .add(rise('.wel .offer'),'-=500')
  .add(pop('.wel .offer>img'),'-=420');

// Ticket turns "ready": small spring pop
anime({targets:'.ticket',opacity:[0,1],scale:[.92,1],duration:620,easing:'spring(1,90,12,0)'});
```

Also animated:
- **Home:** the cards rise, then the dishes stagger in.
- **Onboarding:** each slide's drawing scales in and its tomato and pizza drop in.
- **Group:** the truck scene drives in.
- **Ticket:** the "Where" truck drives in.
- **Thank you:** the truck drives in, then the text rises.

## 4. Where every image goes

| Image | Now | Next |
|---|---|---|
| logo-wordmark.png | Welcome, home, receipt, login | — |
| logo-full.png | not used | Big logo on the sign-in screen |
| ill-truck.webp (awning) | Welcome | "Where's the truck" page header |
| ill-truck-flat.webp | Onboarding 1, ticket "Where" | Offline / closed-today state |
| ill-truck-scene.webp | Group order header | Weekly schedule page |
| ill-truck-foods.webp | Thank you | Rewards page header |
| ill-food-row.webp | Empty bag | Menu header strip |
| ill-panini / ill-spaghetti | Onboarding 2 and 3 | "No orders yet" empty state |
| ill-tomato / ill-pizza / ill-oil | Onboarding stickers, sign-in | Category chip icons, reward items |
| petals.webp | Offer card texture | Rewards progress card texture |
| ph-rigatoni.webp | Rigatoni dish | — |
| ph-rigatoni-top.webp | Welcome offer, lunch card | Free-pasta stamp |
| ph-panino.webp | Focaccia mortadella | — |
| ph-panino-tray.webp | Home offer | "Your usual" reorder card |
| hero-bowl.jpg | Home "Lunch at…" card | — |
| deco-sprig-*.png | Home, receipt, orders | — |
| pattern.jpg | not used | Staff screen header strip |
| bg-*.png | only bg-soft (empty checkout) | Keep unused: the app stays plain cream by design |
| 20% badge (image 18) | not used | Not needed: the live offer card replaces it |
| food combo with "TAVOLA" truck (image 19) | not used | Only if redrawn with the correct name "A Tavola" |

## 5. Mobbin gaps: original list, expanded

1. **Points and rewards page.**
   - Original idea: a progress bar and a ladder of free items (sweetgreen, Taco Bell).
   - Upgrades:
     - Turn the 10 stamps into points, 1 € = 10 points.
     - Rewards: drink 200, dessert 400, free pasta 1000.
     - Show "next reward in X points" on the home card and after paying.
2. **"Your promos" list.**
   - Original idea: every offer in one place, each with an "Applied" button (Shake Shack).
   - Upgrades:
     - Show an expiry date on each offer.
     - Show a "1 offer available" hint at checkout.
     - Auto-apply the best offer.
3. **"Where's the truck" page.**
   - Original idea: a map and a week schedule (Chick-fil-A, Honest Greens).
   - Upgrades:
     - Monday to Friday spots, with a "Tomorrow we're at…" line on home.
     - "Notify me when you're near my office".
     - Add it to the calendar.
4. **"New and popular" row.**
   - Original idea: big photo cards on home (Taco Bell, Honest Greens).
   - Upgrades:
     - Swipeable photo cards with a quick add button.
     - A "Dish of the day" badge.
5. **Profile page.**
   - Original idea: saved cards, notification settings and delete account.
   - Upgrades:
     - Allergen preferences that filter the menu.
     - Saved company details for VAT invoices.
6. **Refer a friend.**
   - Original idea: from Taco Bell.
   - Upgrades: a colleague gets 20% off and you get 200 points. This fits the group orders.

## Post-review: ideas from the screenshot kit you sent

These came up after looking at the kit (orange "foodi" screens). Only the ideas are reused, never its look or name.

- **Food preference bubbles at sign-up.** "Choose your food" with tappable bubbles (pasta, panini, veggie, no pork…) personalises the home row.
- **Saved places** (their "My address"): A Tavola is pickup only, so this becomes **saved offices**. It drives the "truck near you" alert.
- **Search bar with filter** on the menu: veggie, under 10 €, no gluten.
- **Favourites grid** with a heart on each photo card, plus a Favourites tab.
- **Countdown on the offer:** "Ends Friday" (their "offer ends soon").
- **Calories and the "extras with prices" list** on the dish page. We have extras; calories would be new. Values must come from the kitchen, never invented.
- **Live status card** with map, time window and a call button (their "In process 15–20 min"). Our ticket could add "Ready in about 8 min" and a call-the-truck button.
- **Success screen with a summary table** (their "Congratulations"): our thank-you screen could add pickup time, items and points earned.
- **Saved payment cards screen** ("My card") inside the profile.
- **Settings screen** with notification toggles: SMS, WhatsApp, email, offers.
- **Staff earnings view** (their "Earnings" bar chart): the staff screen could show today's sales by hour and the busiest slot.
- **Centre cart button in the tab bar**: we use a bottom bag bar instead. Keep ours; it shows the price.
- **Skipped:** passwords and the "set password" screens (A Tavola signs in with a code, no password), and delivery addresses (pickup only).
