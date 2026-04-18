const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

interface AuctionResult {
  platform: string;
  found: boolean;
  url: string | null;
  message: string;
}

async function checkCopart(vin: string): Promise<AuctionResult> {
  // Always use the VIN search results page URL
  const searchUrl = `https://www.copart.com/lotSearchResults?free=true&query=${vin}`;

  try {
    // Copart public search API (best-effort; still may change)
    const apiUrl = 'https://www.copart.com/public/lots/search';
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: vin,
        filter: {},
        sort: null,
        page: 0,
        size: 25,
        watchListOnly: false,
        freeFormSearch: true,
      }),
    });

    if (!response.ok) {
      return {
        platform: 'Copart',
        found: false,
        url: searchUrl,
        message: 'No auction records found.',
      };
    }

    const data = await response.json();

    const content = data?.data?.results?.content;
    const items: unknown[] = Array.isArray(content) ? content : [];

    // IMPORTANT: Copart search may return loosely-related results.
    // Only claim "found" when the returned lot explicitly contains the exact VIN.
    const vinUpper = vin.toUpperCase();

    const exactVinMatch = items.some((item: any) => {
      const candidate =
        item?.vin ??
        item?.lotDetails?.vin ??
        item?.lotDetails?.VIN ??
        item?.vehicle?.vin;

      return typeof candidate === 'string' && candidate.toUpperCase() === vinUpper;
    });

    return {
      platform: 'Copart',
      found: exactVinMatch,
      url: searchUrl,
      message: exactVinMatch ? 'Auction record found.' : 'No auction records found.',
    };
  } catch (error) {
    console.error('Copart check error:', error);
    return {
      platform: 'Copart',
      found: false,
      url: searchUrl,
      message: 'No auction records found.',
    };
  }
}

async function checkIAAI(vin: string): Promise<AuctionResult> {
  // Always use the VIN search results page URL
  const searchUrl = `https://www.iaai.com/Search?Keyword=${vin}`;

  try {
    const response = await fetch(searchUrl, {
      method: 'GET',
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml',
      },
    });

    if (!response.ok) {
      return {
        platform: 'IAAI',
        found: false,
        url: searchUrl,
        message: 'No auction records found.',
      };
    }

    const html = await response.text();

    // If we get blocked by bot protection, don't claim a match.
    const blockedPatterns = [
      'Pardon Our Interruption',
      'Sorry to interrupt',
      'please stand by',
      'cookies and JavaScript are enabled',
    ];

    if (blockedPatterns.some((p) => html.toLowerCase().includes(p.toLowerCase()))) {
      return {
        platform: 'IAAI',
        found: false,
        url: searchUrl,
        message: 'No auction records found.',
      };
    }

    const noResultsPatterns = [
      'No vehicles found',
      '0 Results',
      'no-results',
      'No results found',
      'Your search returned 0 results',
      'No items found for the search criteria specified',
    ];

    const hasNoResults = noResultsPatterns.some((pattern) =>
      html.toLowerCase().includes(pattern.toLowerCase())
    );

    if (hasNoResults) {
      return {
        platform: 'IAAI',
        found: false,
        url: searchUrl,
        message: 'No auction records found.',
      };
    }

    // Only claim "found" when VIN appears AND there is an explicit listing identifier nearby.
    const vinUpper = vin.toUpperCase();
    const htmlUpper = html.toUpperCase();

    const vinIndex = htmlUpper.indexOf(vinUpper);
    const vinAppears = vinIndex !== -1;

    if (!vinAppears) {
      return {
        platform: 'IAAI',
        found: false,
        url: searchUrl,
        message: 'No auction records found.',
      };
    }

    const windowStart = Math.max(0, vinIndex - 500);
    const windowEnd = Math.min(htmlUpper.length, vinIndex + 500);
    const contextWindow = htmlUpper.slice(windowStart, windowEnd);

    const listingTokens = ['STOCK #', 'STOCK #:', 'LOT #', 'DATA-STOCK-NUMBER'];
    const hasListingTokenNearby = listingTokens.some((t) => contextWindow.includes(t));

    const found = hasListingTokenNearby;

    return {
      platform: 'IAAI',
      found,
      url: searchUrl,
      message: found ? 'Auction record found.' : 'No auction records found.',
    };
  } catch (error) {
    console.error('IAAI check error:', error);
    return {
      platform: 'IAAI',
      found: false,
      url: searchUrl,
      message: 'No auction records found.',
    };
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { vin } = await req.json();

    if (!vin || typeof vin !== 'string' || vin.length !== 17) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Invalid VIN. Must be 17 characters.',
        }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    console.log('Checking auction listings for VIN:', vin);

    const [copartResult, iaaiResult] = await Promise.all([
      checkCopart(vin),
      checkIAAI(vin),
    ]);

    const results = [copartResult, iaaiResult];

    console.log('Auction check results:', results);

    return new Response(JSON.stringify({ success: true, results }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Auction check error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Failed to check auction listings';
    return new Response(JSON.stringify({ success: false, error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
