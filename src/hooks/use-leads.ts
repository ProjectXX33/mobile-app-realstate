import { useInfiniteQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

const PAGE = 25;

export type Lead = {
  id: string;
  first_name: string | null;
  last_name: string | null;
  phone: string | null;
  email: string | null;
  status: string | null;
  source: string | null;
  budget: number | null;
  created_at: string;
  assigned_agent: string | null;
};

type Filters = { search?: string; status?: string | null };

export function useLeads(filters: Filters = {}) {
  return useInfiniteQuery({
    queryKey: ["leads", filters],
    initialPageParam: 0,
    queryFn: async ({ pageParam }) => {
      let q = supabase
        .from("leads")
        .select("*")
        .order("created_at", { ascending: false })
        .range(pageParam * PAGE, pageParam * PAGE + PAGE - 1);
      if (filters.status) q = q.eq("status", filters.status);
      if (filters.search) {
        const s = filters.search.trim();
        q = q.or(
          `first_name.ilike.%${s}%,last_name.ilike.%${s}%,phone.ilike.%${s}%,email.ilike.%${s}%`,
        );
      }
      const { data, error } = await q;
      if (error) throw error;
      return (data ?? []) as Lead[];
    },
    getNextPageParam: (last, all) =>
      last.length < PAGE ? undefined : all.length,
  });
}
