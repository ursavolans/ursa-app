// Server functions for Shopping item photos (#72): upload, lazy read, and retire.
import { createMiddleware, createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { recordId } from "~/data/collections";
import { MAX_SHOPPING_PHOTO_DATA } from "~/lib/shopping";
import { getShoppingPhoto, retireShoppingPhoto, saveShoppingPhoto } from "~/server/shopping-photos";

const shortErrors = createMiddleware({ type: "function" }).server(async ({ next }) => {
  try {
    return await next();
  } catch (e) {
    if (e instanceof z.ZodError) throw new Error("invalid");
    console.error("shopping-photo:", e);
    throw new Error("server_error");
  }
});

const photoData = z
  .string()
  .regex(/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/)
  .max(MAX_SHOPPING_PHOTO_DATA);

export const getShoppingPhotoFn = createServerFn({ method: "GET" })
  .middleware([shortErrors])
  .validator(z.object({ id: recordId }).strict())
  .handler(({ data }) => getShoppingPhoto(data.id));

export const saveShoppingPhotoFn = createServerFn({ method: "POST" })
  .middleware([shortErrors])
  .validator(z.object({ id: recordId, data: photoData }).strict())
  .handler(({ data }) => saveShoppingPhoto(data.id, data.data));

export const retireShoppingPhotoFn = createServerFn({ method: "POST" })
  .middleware([shortErrors])
  .validator(z.object({ id: recordId }).strict())
  .handler(({ data }) => retireShoppingPhoto(data.id));
