import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";

export type DashboardStats = {
  totalLeads: number;
  myLeads: number;
  toursToday: number;
  deals: number;
};

export function useDashboard() {
  const { user } = useAuth();
  return useQuery<DashboardStats>({
    queryKey: ["dashboard", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      const todayEnd = new Date();
      todayEnd.setHours(23, 59, 59, 999);

      const [total, mine, tours, deals] = await Promise.all([
        supabase.from("leads").select("id", { count: "exact", head: true }),
        supabase
          .from("leads")
          .select("id", { count: "exact", head: true })
          .eq("assigned_agent", user!.id),
        supabase
          .from("scheduled_tours")
          .select("id", { count: "exact", head: true })
          .gte("tour_date", todayStart.toISOString())
          .lte("tour_date", todayEnd.toISOString()),
        supabase.from("deals").select("id", { count: "exact", head: true }),
      ]);

      return {
        totalLeads: total.count ?? 0,
        myLeads: mine.count ?? 0,
        toursToday: tours.count ?? 0,
        deals: deals.count ?? 0,
      };
    },
  });
}
