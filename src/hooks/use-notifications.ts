import { useEffect, useState, useCallback, useMemo } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";

export type NotificationRow = {
  id: string;
  user_id: string;
  title: string | null;
  message: string | null;
  type: string | null;
  is_read: boolean | null;
  dismissed: boolean | null;
  created_at: string;
  lead_id: string | null;
  property_id: string | null;
  entity_type: string | null;
  entity_id: string | null;
};

const MAX_KEEP = 30;

export function useNotifications() {
  const { user } = useAuth();
  const [rows, setRows] = useState<NotificationRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(MAX_KEEP);
    setRows((data ?? []) as unknown as NotificationRow[]);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    if (!user) {
      setRows([]);
      setLoading(false);
      return;
    }
    load();

    // Suffix with a per-mount nonce so React 19 strict-mode double-mounts
    // each get their own channel object instead of fighting over the same
    // entry in Supabase's global channel registry.
    const channel = supabase
      .channel(`mobile-notifications-${user.id}-${Date.now()}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          const next = payload.new as unknown as NotificationRow;
          setRows((prev) => {
            if (prev.some((p) => p.id === next.id)) return prev;
            return [next, ...prev].slice(0, MAX_KEEP);
          });
        },
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          const next = payload.new as unknown as NotificationRow;
          setRows((prev) =>
            prev.map((r) => (r.id === next.id ? { ...r, ...next } : r)),
          );
        },
      )
      .on(
        "postgres_changes",
        {
          event: "DELETE",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          const gone = payload.old as { id: string };
          setRows((prev) => prev.filter((r) => r.id !== gone.id));
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, load]);

  const unreadCount = useMemo(
    () => rows.filter((r) => !r.is_read && !r.dismissed).length,
    [rows],
  );

  const markAllRead = useCallback(async () => {
    if (!user) return;
    await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("user_id", user.id)
      .eq("is_read", false);
  }, [user]);

  const markRead = useCallback(async (id: string) => {
    await supabase.from("notifications").update({ is_read: true }).eq("id", id);
  }, []);

  return { rows, loading, unreadCount, refresh: load, markAllRead, markRead };
}
