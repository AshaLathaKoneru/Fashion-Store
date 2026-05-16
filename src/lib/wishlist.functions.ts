import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const toggleWishlist = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ productId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: existing } = await supabase
      .from("wishlists")
      .select("id")
      .eq("user_id", userId)
      .eq("product_id", data.productId)
      .maybeSingle();
    if (existing) {
      await supabase.from("wishlists").delete().eq("id", existing.id);
      return { wishlisted: false };
    }
    const { error } = await supabase
      .from("wishlists")
      .insert({ user_id: userId, product_id: data.productId });
    if (error) throw new Error(error.message);
    return { wishlisted: true };
  });

export const getMyWishlist = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const { data, error } = await supabase
      .from("wishlists")
      .select("product_id, products(*)")
      .eq("user_id", userId);
    if (error) throw new Error(error.message);
    return { items: data ?? [] };
  });
