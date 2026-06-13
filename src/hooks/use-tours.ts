import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

export type Tour = {
  id: string;
  lead_id: string | null;
  property_id: string | null;
  agent_id: string | null;
  tour_date: string;
  status: string | null;
  notes: string | null;
  lead_name?: string | null;
  property_title?: string | null;
};

export function useTours() {
  return useQuery({
    queryKey: ["tours"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("scheduled_tours")
        .select(
          `id,lead_id,property_id,agent_id,tour_date,status,notes,
           leads(first_name,last_name),
           properties(title)`,
        )
        .order("tour_date", { ascending: true });
      if (error) throw error;
      return ((data ?? []) as any[]).map((t) => ({
        ...t,
        lead_name: t.leads
          ? `${t.leads.first_name ?? ""} ${t.leads.last_name ?? ""}`.trim()
          : null,
        property_title: t.properties?.title ?? null,
      })) as Tour[];
    },
  });
}
