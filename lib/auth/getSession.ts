import { cache } from "react";
import { auth } from "@/lib/auth/full";

export const getSession = cache(async () => {
  return auth();
});
