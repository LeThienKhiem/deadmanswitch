import { Resend } from "npm:resend";
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

type ProfileRow = {
  id: string;
  email: string | null;
  emergency_name: string | null;
  emergency_email: string | null;
  checkin_period_hours: number | null;
  last_checkin_at: string | null;
  status: string | null;
};

type RescuerRow = {
  id: string;
  expo_push_token: string | null;
};

const resend = new Resend(Deno.env.get("RESEND_API_KEY") ?? "");
const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
const supabaseServiceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: {
    persistSession: false,
  },
});

function isOverdue(profile: ProfileRow, now: Date): boolean {
  if (!profile.last_checkin_at || !profile.checkin_period_hours) {
    return false;
  }

  const lastCheckin = new Date(profile.last_checkin_at);
  if (Number.isNaN(lastCheckin.getTime())) {
    return false;
  }

  const dueAt = new Date(lastCheckin.getTime());
  dueAt.setHours(dueAt.getHours() + profile.checkin_period_hours);
  return now.getTime() > dueAt.getTime();
}

function isValidExpoPushToken(token: string): boolean {
  return token.startsWith("ExponentPushToken[") || token.startsWith("ExpoPushToken[");
}

async function sendPushNotification(token: string, message: string) {
  const response = await fetch("https://exp.host/--/api/v2/push/send", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      to: token,
      sound: "default",
      title: "AppAlive Alert",
      body: message,
    }),
  });

  const data = await response.json();
  const status = data?.data?.[0]?.status;
  return response.ok && status === "ok";
}

serve(async () => {
  if (!supabaseUrl || !supabaseServiceRoleKey) {
    return new Response(
      JSON.stringify({ error: "Missing Supabase env vars" }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }

  const { data, error } = await supabase
    .from("profiles")
    .select(
      "id,email,emergency_name,emergency_email,checkin_period_hours,last_checkin_at,status",
    )
    .eq("status", "safe");

  if (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }

  const now = new Date();
  let sentCount = 0;

  for (const profile of data ?? []) {
    if (!profile.emergency_email) continue;
    if (!isOverdue(profile, now)) continue;

    const { data: rescuer, error: rescuerError } = await supabase
      .from("profiles")
      .select("id,expo_push_token")
      .eq("email", profile.emergency_email)
      .maybeSingle<RescuerRow>();

    if (rescuerError) {
      console.error("Rescuer lookup error:", rescuerError);
    }

    const userEmail = profile.email || "User";
    const pushMessage = `ALERT: ${userEmail} is overdue. Please check on them!`;
    let notificationSent = false;

    if (rescuer?.expo_push_token && isValidExpoPushToken(rescuer.expo_push_token)) {
      try {
        notificationSent = await sendPushNotification(
          rescuer.expo_push_token,
          pushMessage,
        );
        if (notificationSent) {
          console.log("Push Notification sent");
        } else {
          console.warn("Push Notification failed");
        }
      } catch (err) {
        console.error("Push Notification error:", err);
      }
    }

    if (!notificationSent) {
      if (!Deno.env.get("RESEND_API_KEY")) {
        console.error("Missing RESEND_API_KEY, cannot send email");
        continue;
      }

      const displayName = profile.emergency_name || profile.email || "User";
      const subject = `URGENT: ${displayName} has stopped checking in`;
      const html = `
        <div style="font-family: -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Helvetica, Arial, sans-serif; color: #111;">
          <h2 style="margin: 0 0 12px;">Urgent Alert</h2>
          <p style="margin: 0 0 8px;">
            ${displayName} has not checked in within the expected time window.
          </p>
          <p style="margin: 0;">
            Please try to contact them and ensure they are safe.
          </p>
        </div>
      `;

      const { error: sendError } = await resend.emails.send({
        from: "onboarding@resend.dev",
        to: profile.emergency_email,
        subject,
        html,
      });

      if (sendError) {
        console.error("Resend error:", sendError);
        continue;
      }

      console.log("Email sent");
    }

    const { error: updateError } = await supabase
      .from("profiles")
      .update({ status: "alerted" })
      .eq("id", profile.id);

    if (updateError) {
      console.error("Failed to update status:", updateError);
      continue;
    }

    sentCount += 1;
  }

  return new Response(
    JSON.stringify({ sent: sentCount }),
    { status: 200, headers: { "Content-Type": "application/json" } },
  );
});
