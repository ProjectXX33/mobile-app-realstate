import { useInfiniteQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

const PAGE = 20;

export type Property = {
  id: string;
  title: string | null;
  price: number | null;
  area_sqft: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  property_type: string | null;
  listing_type: string | null;
  status: string | null;
  primary_image: string | null;
  city: string | null;
  area: string | null;
};

export type PropertyKind = "resale" | "broker" | "project";

export function useProperties(kind: PropertyKind, search = "") {
  return useInfiniteQuery({
    queryKey: ["properties", kind, search],
    initialPageParam: 0,
    queryFn: async ({ pageParam }) => {
      let q = supabase
        .from("properties")
        .select(
          "id,title,price,area_sqft,bedrooms,bathrooms,property_type,listing_type,status,primary_image,city,area",
        )
        .order("created_at", { ascending: false })
        .range(pageParam * PAGE, pageParam * PAGE + PAGE - 1);
      if (kind === "resale") q = q.eq("listing_type", "resale");
      if (kind === "broker") q = q.eq("listing_type", "broker");
      if (kind === "project") q = q.eq("listing_type", "project");
      if (search.trim()) q = q.ilike("title", `%${search.trim()}%`);
      const { data, error } = await q;
      if (error) throw error;
      return (data ?? []) as Property[];
    },
    getNextPageParam: (last, all) =>
      last.length < PAGE ? undefined : all.length,
  });
}
