import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const RoleEnum = z.enum([
  "system_admin", "dept_head", "college_dean", "academic_vp",
  "admin_unit", "central_dean", "admin_vp",
  "research_unit", "research_director", "research_vp", "strategic_exec",
]);
const WingEnum = z.enum(["academic", "admin", "research"]);

async function assertAdmin(supabase: any, userId: string) {
  const { data: roleRow, error } = await supabase
    .from("user_roles").select("role")
    .eq("user_id", userId).eq("role", "system_admin").maybeSingle();
  if (error) throw new Error(error.message);
  if (!roleRow) throw new Error("Only the System Admin can perform this action.");
}

const CreateUserInput = z.object({
  email: z.string().trim().email().max(255),
  password: z.string().min(8).max(72),
  name: z.string().trim().min(1).max(120),
  role: RoleEnum,
  wing: WingEnum.nullable().optional(),
  unit: z.string().trim().max(160).default(""),
  avatar: z.string().trim().max(4).default(""),
});

export const createUserByAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => CreateUserInput.parse(data))
  .handler(async ({ data, context }) => {

    const { supabase, userId } = context;
    await assertAdmin(supabase, userId);
    const avatar = data.avatar || data.name.trim().slice(0, 2).toUpperCase();
    const { data: createdUser, error } = await supabase.rpc('rpc_create_user', {
      new_email: data.email,
      new_password: data.password,
      new_name: data.name,
      new_role: data.role,
      new_wing: data.wing ?? null,
      new_unit: data.unit,
      new_avatar: avatar
    });
    if (error) throw new Error(error.message);
    return createdUser;
  });

const UpdateUserInput = z.object({
  id: z.string().uuid(),
  email: z.string().trim().email().max(255).optional(),
  name: z.string().trim().min(1).max(120),
  role: RoleEnum,
  wing: WingEnum.nullable().optional(),
  unit: z.string().trim().max(160).default(""),
  avatar: z.string().trim().max(4).default(""),
  password: z.string().min(8).max(72).optional().or(z.literal("")),
});

export const updateUserByAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => UpdateUserInput.parse(data))
  .handler(async ({ data, context }) => {

    const { supabase, userId } = context;
    await assertAdmin(supabase, userId);
    const avatar = data.avatar || data.name.trim().slice(0, 2).toUpperCase();
    const { data: updatedUser, error } = await supabase.rpc('rpc_update_user', {
      target_user_id: data.id,
      new_email: data.email || null,
      new_name: data.name,
      new_role: data.role,
      new_wing: data.wing ?? null,
      new_unit: data.unit,
      new_avatar: avatar,
      new_password: data.password || null
    });
    if (error) throw new Error(error.message);
    return updatedUser;
  });

const DeleteUserInput = z.object({ id: z.string().uuid() });
export const getUserEmailByAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    await assertAdmin(supabase, userId);
    const { data: profile, error } = await supabase
      .from("profiles")
      .select("email")
      .eq("id", data.id)
      .single();
    if (error) throw new Error(error.message);
    return { email: profile?.email };
  });
export const deleteUserByAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => DeleteUserInput.parse(data))
  .handler(async ({ data, context }) => {

    const { supabase, userId } = context;
    await assertAdmin(supabase, userId);
    if (data.id === userId) throw new Error("You cannot delete your own account.");
    const { data: deletedUser, error } = await supabase.rpc('rpc_delete_user', {
      target_user_id: data.id
    });
    if (error) throw new Error(error.message);
    return deletedUser;
  });

// ----- System Admin Privileges -----

// Return a submitted plan/report back to draft for editing
export const returnSubmittedPlan = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z.object({
      planId: z.string().uuid(),
      comment: z.string().trim().max(500).optional()
    }).parse(data)
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    await assertAdmin(supabase, userId);

    const { data: profile } = await supabase
      .from("profiles")
      .select("name")
      .eq("id", userId)
      .maybeSingle();
    const authorName = profile?.name || "System Admin";

    const updates = { status: "draft", updated_at: new Date().toISOString() };
    const { error } = await supabase.from("plans").update(updates).eq("id", data.planId);
    if (error) throw new Error(error.message);

    if (data.comment) {
      const { error: commentErr } = await supabase.from("plan_comments").insert({
        plan_id: data.planId,
        author_id: userId,
        author_name: authorName,
        text: data.comment
      });
      if (commentErr) throw new Error(commentErr.message);
    }

    return { ok: true };
  });

// Return a submitted quarterly report back to draft for editing
export const returnSubmittedReport = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z.object({
      planId: z.string().uuid(),
      comment: z.string().trim().max(500).optional()
    }).parse(data)
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    await assertAdmin(supabase, userId);

    const { data: profile } = await supabase
      .from("profiles")
      .select("name")
      .eq("id", userId)
      .maybeSingle();
    const authorName = profile?.name || "System Admin";

    const updates = { report_status: "draft", updated_at: new Date().toISOString() };
    const { error } = await supabase.from("plans").update(updates).eq("id", data.planId);
    if (error) throw new Error(error.message);

    if (data.comment) {
      const { error: commentErr } = await supabase.from("plan_comments").insert({
        plan_id: data.planId,
        author_id: userId,
        author_name: authorName,
        text: data.comment
      });
      if (commentErr) throw new Error(commentErr.message);
    }

    return { ok: true };
  });

// Generate a consolidated report (PDF or CSV) from approved plans of subordinate units
export const generateConsolidatedReport = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z.object({
      format: z.enum(["pdf", "csv"]).default("pdf"),
      fiscalYear: z.string().optional(),
      wing: z.string().optional()
    }).parse(data)
  )
  .handler(async ({ data, context }) => {
    const { supabase, user } = context;
    const allowedRoles = ["system_admin", "college_dean", "dept_head", "central_dean", "academic_vp", "admin_vp"];
    if (!allowedRoles.includes(user.role)) {
      throw new Error("You do not have permission to generate consolidated reports.");
    }
    const scopeWing = data.wing || user.wing;
    let query = supabase
      .from("plans")
      .select("*, unitName, fiscalYear, quarter, keyActivityId, activities")
      .eq("status", "approved");
    if (scopeWing) query = query.eq("wing", scopeWing);
    if (data.fiscalYear) query = query.eq("fiscalYear", data.fiscalYear);
    const { data: plans, error } = await query;
    if (error) throw new Error(error.message);
    // Front‑end will turn JSON into PDF/CSV as needed
    return { format: data.format, plans };
  });

// ----- End of System Admin Privileges -----
