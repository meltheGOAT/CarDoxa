// Declare Deno global to fix TypeScript errors in VS Code (Next.js doesn't include Deno types by default)
declare const Deno: any;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

/**
 * ClearVin Edge Function
 *
 * Supports three actions:
 *   1. "preview"  → GET /rest/vendor/preview?vin=...
 *      Returns lightweight JSON with vinSpec, recalls, auction count, preview image.
 *
 *   2. "report_html" → GET /rest/vendor/report?vin=...&format=html
 *      Returns full vehicle history as an HTML string.
 *
 *   3. "report_pdf"  → GET /rest/vendor/report?vin=...&format=pdf
 *      Returns full vehicle history as a base64-encoded PDF.
 *
 *   4. "refetch"  → GET /rest/vendor/report?reportId=...&format=html
 *      Re-downloads a previously purchased report (no credit consumed).
 *
 * Required Supabase secret: CLEARVIN_API_KEY
 * (for test: use the test JWT token provided by ClearVin)
 */

Deno.serve(async (req: Request) => {
  // CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const { vin, action = "preview", reportId, locale } = body;

    // Validate inputs
    if (!vin && !reportId) {
      return new Response(
        JSON.stringify({ status: "error", message: "VIN or reportId is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (vin && (typeof vin !== "string" || vin.length !== 17)) {
      return new Response(
        JSON.stringify({ status: "error", message: "VIN must be exactly 17 characters" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const CLEARVIN_API_KEY = Deno.env.get("CLEARVIN_API_KEY");
    if (!CLEARVIN_API_KEY) {
      console.error("CLEARVIN_API_KEY is not set in Supabase secrets");
      return new Response(
        JSON.stringify({ status: "error", message: "Service configuration error" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const authHeaders = {
      Authorization: `Bearer ${CLEARVIN_API_KEY}`,
    };

    let url: string;
    let responseType: "json" | "html" | "pdf" = "json";

    switch (action) {
      case "preview":
        url = `https://www.clearvin.com/rest/vendor/preview?vin=${vin}`;
        responseType = "json";
        break;

      case "report_html":
        url = `https://www.clearvin.com/rest/vendor/report?vin=${vin}&format=html`;
        if (locale) url += `&locale=${locale}`;
        responseType = "html";
        break;

      case "report_pdf":
        url = `https://www.clearvin.com/rest/vendor/report?vin=${vin}&format=pdf`;
        if (locale) url += `&locale=${locale}`;
        responseType = "pdf";
        break;

      case "refetch":
        if (!reportId) {
          return new Response(
            JSON.stringify({ status: "error", message: "reportId is required for refetch" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
        url = `https://www.clearvin.com/rest/vendor/report?reportId=${reportId}&format=html`;
        responseType = "html";
        break;

      default:
        return new Response(
          JSON.stringify({ status: "error", message: `Unknown action: ${action}` }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
    }

    console.log(`ClearVin request: action=${action}, vin=${vin || "N/A"}, reportId=${reportId || "N/A"}`);

    const response = await fetch(url, {
      method: "GET",
      headers: authHeaders,
    });

    // Handle ClearVin error responses
    if (!response.ok) {
      let errorBody: any;
      try {
        errorBody = await response.json();
      } catch {
        errorBody = { message: `HTTP ${response.status}: ${response.statusText}` };
      }
      console.error("ClearVin API error:", response.status, errorBody);
      return new Response(
        JSON.stringify({
          status: "error",
          message: errorBody?.message || "ClearVin API request failed",
          httpStatus: response.status,
        }),
        {
          status: response.status === 404 ? 404 : 502,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Process based on response type
    if (responseType === "json") {
      const data = await response.json();
      return new Response(JSON.stringify({ status: "ok", ...data }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (responseType === "html") {
      const html = await response.text();
      return new Response(
        JSON.stringify({ status: "ok", html }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (responseType === "pdf") {
      // Convert PDF binary to base64 for JSON transport
      const buffer = await response.arrayBuffer();
      const uint8 = new Uint8Array(buffer);
      let binary = "";
      for (let i = 0; i < uint8.length; i++) {
        binary += String.fromCharCode(uint8[i]);
      }
      const base64 = btoa(binary);

      return new Response(
        JSON.stringify({ status: "ok", pdf: base64 }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Shouldn't reach here
    return new Response(
      JSON.stringify({ status: "error", message: "Unexpected response type" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("ClearVin function error:", error);
    const message = error instanceof Error ? error.message : "Unknown error occurred";
    return new Response(
      JSON.stringify({ status: "error", message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
