import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';

export async function POST(req: Request) {
  try {
    // Initialize a Supabase admin client to bypass RLS when updating credits from a webhook
    // Initialized inside the handler to prevent Next.js build errors if env vars are missing at build time
    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL || '',
      process.env.SUPABASE_SERVICE_ROLE_KEY || ''
    );

    const rawBody = await req.text();
    const signature = req.headers.get('x-paystack-signature');

    // Verify Paystack Signature
    const hash = crypto
      .createHmac('sha512', process.env.PAYSTACK_SECRET_KEY || '')
      .update(rawBody)
      .digest('hex');

    if (hash !== signature) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
    }

    const event = JSON.parse(rawBody);

    // Handle successful charge
    if (event.event === 'charge.success') {
      const { reference, metadata, amount, customer } = event.data;
      
      // Look up the transaction by reference (if you stored it during initialization)
      // Or extract user_id and plan details from custom_fields/metadata if passed
      const userId = metadata?.user_id;
      const planName = metadata?.plan_name;
      const creditsToAdd = metadata?.credits_added || 1;

      if (userId) {
        // Record the transaction securely
        await supabaseAdmin.from('transactions').insert({
          user_id: userId,
          plan_name: planName || 'Unknown Plan',
          amount: amount / 100, // Convert back from kobo
          credits_added: creditsToAdd,
          status: 'completed',
          reference: reference
        });

        // Add credits to the user's profile
        const { data: profile } = await supabaseAdmin
          .from('profiles')
          .select('remaining_checks')
          .eq('user_id', userId)
          .single();

        if (profile) {
          await supabaseAdmin
            .from('profiles')
            .update({ remaining_checks: (profile.remaining_checks || 0) + creditsToAdd })
            .eq('user_id', userId);
        }
      }
    }

    return NextResponse.json({ message: 'Webhook processed successfully' });
  } catch (error) {
    console.error('Paystack webhook error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
