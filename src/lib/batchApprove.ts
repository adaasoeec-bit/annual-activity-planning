import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

// Input: list of KPI (plan) IDs to approve, optional comment
const BatchApproveInput = z.object({
  kpiIds: z.array(z.string().uuid()),
  comment: z.string().trim().max(500).optional(),
});

export const batchApproveKPIs = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => BatchApproveInput.parse(data))
  .handler(async ({ data, context }) => {
    const { supabase, userId, user } = context; // user contains email/name etc.
    // Only privileged roles may batch‑approve. Adjust as needed.
    const allowedRoles = ["college_dean", "academic_vp", "admin_vp", "central_dean"];
    if (!allowedRoles.includes(user.role)) {
      throw new Error("You are not authorized to batch‑approve KPIs.");
    }

    // Approve selected KPIs
    const { error: approveErr } = await supabase
      .from("plans")
      .update({ status: "approved", approved_at: new Date().toISOString() })
      .in("id", data.kpiIds);
    if (approveErr) throw new Error(approveErr.message);

    // Add comment if provided (store in a JSONB column `comments` if exists)
    if (data.comment) {
      const commentEntry = {
        by: user.email || user.name || "system",
        at: new Date().toISOString(),
        text: data.comment,
      };
      // Append comment to each plan's comments array
      const { error: commentErr } = await supabase
        .from("plans")
        .update({ comments: supabase.raw(`array_append(comments, ${JSON.stringify(commentEntry)})`) })
        .in("id", data.kpiIds);
      if (commentErr) throw new Error(commentErr.message);
    }

    // For all other KPIs belonging to the same key_activity_id(s) as the approved ones,
    // set their status to "draft" (interpreted as zero / not planned).
    const { data: approvedPlans, error: fetchErr } = await supabase
      .from("plans")
      .select("key_activity_id, unit_name, fiscal_year, quarter")
      .in("id", data.kpiIds);
    if (fetchErr) throw new Error(fetchErr.message);

    for (const p of approvedPlans || []) {
      if (p.key_activity_id) {
        const { error: zeroErr } = await supabase
          .from("plans")
          .update({ status: "draft" })
          .eq("key_activity_id", p.key_activity_id)
          .eq("unit_name", p.unit_name)
          .eq("fiscal_year", p.fiscal_year)
          .eq("quarter", p.quarter)
          .not("id", "in", `(${data.kpiIds.join(',')})`);
        if (zeroErr) throw new Error(zeroErr.message);
      }
    }

    return { ok: true };
  });
