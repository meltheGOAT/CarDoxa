// @ts-nocheck - This file runs in Deno (Supabase Edge Functions), not Node.js.
// VS Code's TypeScript server does not understand Deno globals (Deno.serve, Deno.env, jsr:, npm: imports).
// These are valid at runtime. Deploy with: supabase functions deploy fetch-report
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";


const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

/**
 * Secure Report Fetching Edge Function
 *
 * This function atomically:
 *   1. Verifies the user is authenticated
 *   2. Checks if the user already purchased this report
 *   3. Deducts 1 credit only if NOT already purchased
 *   4. Fetches the full HTML report from ClearVin
 *   5. Saves the report to the user's account (including html)
 *   6. Refunds the credit if the ClearVin API call fails
 *
 * Required secrets: CLEARVIN_API_KEY, SUPABASE_SERVICE_ROLE_KEY
 */
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const { vin, format = "html" } = body;

    // Validate VIN
    const VIN_REGEX = /^[A-HJ-NPR-Z0-9]{17}$/;
    if (!vin || !VIN_REGEX.test(vin)) {
      return new Response(
        JSON.stringify({ status: "error", error: "invalid_vin", message: "Invalid VIN format" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Get user from JWT
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ status: "error", error: "login_required", message: "Authentication required" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Create a client with the user's JWT to get their identity
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const { data: { user }, error: authError } = await userClient.auth.getUser();
    if (authError || !user) {
      return new Response(
        JSON.stringify({ status: "error", error: "login_required", message: "Invalid or expired session" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Use service_role client for privileged operations
    const adminClient = createClient(supabaseUrl, supabaseServiceKey);

    // Check if user already has a purchased report for this VIN
    const { data: existingReports, error: reportsError } = await adminClient
      .from("reports")
      .select("id, full_data")
      .eq("user_id", user.id)
      .eq("vin", vin)
      .order("created_at", { ascending: false });

    if (reportsError) {
      console.error("Error fetching existing reports:", reportsError);
    }

    // Find any report that has hasFullReport === true
    const existingReport = existingReports?.find(
      (r) => (r.full_data as any)?.hasFullReport === true
    );

    // Check if any report already has the html stored
    const reportWithHtml = existingReports?.find(
      (r) => (r.full_data as any)?.hasFullReport === true && (r.full_data as any)?.html
    );

    const alreadyPurchased = !!existingReport;
    const storedHtml = reportWithHtml ? (reportWithHtml.full_data as any)?.html : null;

    // If already purchased and HTML is stored, return it immediately (only for HTML requests)
    if (alreadyPurchased && storedHtml && format !== "pdf") {
      let finalHtml = storedHtml;
      let isOldJson = false;
      let reportIdFromLegacy = null;
      try {
        const parsed = JSON.parse(storedHtml);
        if (parsed && typeof parsed === "object") {
          if (parsed.result?.html_report) {
            finalHtml = parsed.result.html_report;
            reportIdFromLegacy = parsed.result.id;
            isOldJson = true;
          } else if (parsed.html) {
            finalHtml = parsed.html;
            reportIdFromLegacy = parsed.report_id || parsed.reportId;
            isOldJson = true;
          }
        }
      } catch (e) {
        // Already plain HTML, keep as is
      }

      if (isOldJson && existingReport) {
        // Backfill the corrected HTML and report_id to the database so it's clean for future checks
        try {
          await adminClient.from("reports").update({
            full_data: {
              ...(existingReport.full_data as any),
              html: finalHtml,
              report_id: reportIdFromLegacy || (existingReport.full_data as any).report_id || null,
            }
          }).eq("id", existingReport.id);
          console.log(`Successfully backfilled clean HTML and report_id for report: ${existingReport.id}`);
        } catch (updateError) {
          console.error("Failed to backfill clean HTML/report_id (non-fatal):", updateError);
        }
      }

      return new Response(
        JSON.stringify({ status: "ok", html: finalHtml }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Deduct credits only if NOT already purchased
    if (!alreadyPurchased) {
      // Atomically deduct credit (returns false if insufficient)
      const { data: hasCredits, error: rpcError } = await adminClient.rpc(
        "decrement_user_credits",
        { p_user_id: user.id, p_amount: 1 }
      );

      if (rpcError || !hasCredits) {
        return new Response(
          JSON.stringify({ status: "error", error: "no_credits", message: "Insufficient credits" }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }

    // Fetch report from ClearVin
    const CLEARVIN_API_KEY = Deno.env.get("CLEARVIN_API_KEY");
    if (!CLEARVIN_API_KEY) {
      // Refund credit only if we deducted it
      if (!alreadyPurchased) {
        await adminClient.rpc("increment_user_credits", { p_user_id: user.id, p_amount: 1 });
      }
      return new Response(
        JSON.stringify({ status: "error", error: "api_error", message: "Service configuration error" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const reportFormat = format === "pdf" ? "pdf" : "html";
    let clearVinUrl = `https://www.clearvin.com/rest/vendor/report?vin=${vin}&format=${reportFormat}`;

    // Use Free Re-fetch (Full Report ID API) if a report_id exists from a previous purchase
    const reportId = existingReport ? (existingReport.full_data as any)?.report_id : null;
    if (alreadyPurchased && reportId) {
      clearVinUrl = `https://www.clearvin.com/rest/vendor/report?reportId=${reportId}&format=${reportFormat}`;
      console.log(`Using Report ID for free re-fetch: ${reportId}`);
    }

    const cvResponse = await fetch(clearVinUrl, {
      method: "GET",
      headers: { Authorization: `Bearer ${CLEARVIN_API_KEY}` },
    });

    if (!cvResponse.ok) {
      // Refund credit only if we deducted it
      if (!alreadyPurchased) {
        await adminClient.rpc("increment_user_credits", { p_user_id: user.id, p_amount: 1 });
      }
      console.error("ClearVin API error:", cvResponse.status, cvResponse.statusText);
      return new Response(
        JSON.stringify({ status: "error", error: "api_error", message: "Failed to fetch report from ClearVin" }),
        { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Process response based on format
    let responseData: Record<string, any>;

    if (reportFormat === "pdf") {
      const buffer = await cvResponse.arrayBuffer();
      const uint8 = new Uint8Array(buffer);
      let binary = "";
      for (let i = 0; i < uint8.length; i++) {
        binary += String.fromCharCode(uint8[i]);
      }
      const base64 = btoa(binary);
      responseData = { status: "ok", pdf: base64 };
    } else {
      const cvJson = await cvResponse.json();
      if (cvJson?.status === "ok" && cvJson?.result?.html_report) {
        responseData = { status: "ok", html: cvJson.result.html_report, reportId: cvJson.result.id };
      } else {
        // Refund credit only if we deducted it
        if (!alreadyPurchased) {
          await adminClient.rpc("increment_user_credits", { p_user_id: user.id, p_amount: 1 });
        }
        console.error("ClearVin HTML report missing or error status:", cvJson);
        return new Response(
          JSON.stringify({ status: "error", error: "api_error", message: "Failed to parse report HTML from ClearVin" }),
          { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }

    // Save report/update database
    if (alreadyPurchased && existingReport) {
      // Update existing report with HTML (legacy backfill)
      try {
        await adminClient.from("reports").update({
          full_data: {
            ...(existingReport.full_data as any),
            html: responseData.html || (existingReport.full_data as any).html || null,
          }
        }).eq("id", existingReport.id);
      } catch (updateError) {
        console.error("Failed to update report with HTML (non-fatal):", updateError);
      }
    } else {
      // Try to get vehicle specifications from free Preview API if not provided in request body
      let make = body.make || "N/A";
      let model = body.model || "N/A";
      let year = body.year || "N/A";
      let clearVinPreview = body.clearVinPreview || null;
      let decodedInfo = body.decodedInfo || null;

      if (make === "N/A" || model === "N/A" || year === "N/A" || !clearVinPreview) {
        try {
          const previewUrl = `https://www.clearvin.com/rest/vendor/preview?vin=${vin}`;
          const previewRes = await fetch(previewUrl, {
            method: "GET",
            headers: { Authorization: `Bearer ${CLEARVIN_API_KEY}` },
          });
          if (previewRes.ok) {
            const previewData = await previewRes.json();
            if (previewData?.status === "ok" && previewData?.result) {
              const spec = previewData.result.vinSpec || {};
              make = spec.make || make;
              model = spec.model || model;
              year = spec.year || year;
              clearVinPreview = previewData.result;
              decodedInfo = {
                make: spec.make || "N/A",
                model: spec.model || "N/A",
                year: spec.year || "N/A",
                trim: spec.trim || "N/A",
                engine: spec.engine || "N/A",
                style: spec.style || "N/A",
                madeIn: spec.madeIn || "N/A",
                msrp: spec.msrp || "N/A",
                invoice: spec.invoice || "N/A",
                country: spec.madeIn || "N/A",
                manufacturer: spec.make || "N/A",
                vehicleType: spec.style || "N/A",
                engineType: spec.engine || "N/A",
                bodyStyle: spec.style || "N/A",
              };
            }
          }
        } catch (previewErr) {
          console.error("Failed to fetch preview details in fetch-report (non-fatal):", previewErr);
        }
      }

      // Save report to the user's account
      try {
        await adminClient.from("reports").insert({
          user_id: user.id,
          vin: vin,
          make: make,
          model: model,
          year: year,
          full_data: {
            specs: decodedInfo,
            rawResults: body.rawResults || [],
            recalls: body.recalls || (clearVinPreview?.recalls || []),
            auctions: body.auctions || [],
            clearvin_preview: clearVinPreview,
            previewImageURL: clearVinPreview?.previewImageURL || null,
            auctionHistoryRecords: clearVinPreview?.auctionHistoryRecords || 0,
            hasFullReport: true,
            html: responseData.html || null,
            report_id: responseData.reportId || null,
          },
        });
      } catch (saveError) {
        console.error("Failed to save report to DB (non-fatal):", saveError);
      }

      // Record the transaction
      try {
        await adminClient.from("transactions").insert({
          user_id: user.id,
          plan_name: "Full Report",
          amount: 0,
          credits_added: -1,
          status: "completed",
        });
      } catch (txError) {
        console.error("Failed to record transaction (non-fatal):", txError);
      }
    }

    return new Response(
      JSON.stringify(responseData),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("fetch-report error:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ status: "error", error: "api_error", message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
