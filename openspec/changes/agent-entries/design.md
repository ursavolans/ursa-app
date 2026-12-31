# Design

- **Own module.** `server/agent-entries.ts` holds the new entries; `agent-write.ts` stays with tasks and habits. Drafts pass the same Zod schemas as the forms, always for the owner.
- **Lists in one call.** A shopping list usually comes as a whole, so both list tools take 1–100 items. One insert statement adds all or none, so a repeated call after an error leaves no half of a list.
- **Two tools for one table.** `Buy now` has sections and `Wishlist` has categories. Separate tools leave no contradictory fields to refuse.
- **Nothing guessed about money.** The form proposes EUR, monthly and a date in 30 days, which the owner sees before saving. An agent has no such look, so price, currency, cycle and next renewal are required. Status and reminder keep the defaults of the form.
- **Adding only.** The answer holds what was just added. The tool descriptions say that the lists cannot be read, so that an agent does not add the same entry twice to check it.
- **Risk.** Without reading, an agent cannot see a duplicate that the owner has already added.
