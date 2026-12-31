# Design

- **As on the screen.** The view uses `splitBuyNow` and `groupWishlist`, so groups and order match Shopping.
- **One tool for both lists.** An agent that is about to add an item sees at once whether it is on the other list.
- **Bought items are limited to 50.** They stay until the owner clears them and may become many.
- **Read on its own.** `loadShopping` stands apart from `loadAgentData`, which every other tool calls.
