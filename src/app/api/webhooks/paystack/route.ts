import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';

export async function POST(req: Request) {
  try {
    // Initialize a Supabase admin client to bypass RLS when updating credits from a webhook
    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL || '',
      process.env.SUPABASE_SERVICE_ROLE_KEY || ''
    );

    const rawBody = await req.text();
    const signature = req.headers.get('x-paystack-signature');

    const isDev = process.env.NODE_ENV === 'development';
    if (!isDev) {
      const hash = crypto
        .createHmac('sha512', process.env.PAYSTACK_SECRET_KEY || '')
        .update(rawBody)
        .digest('hex');

      if (hash !== signature) {
        return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
      }
    }

    const event = JSON.parse(rawBody);

    // Handle successful charge
    if (event.event === 'charge.success') {
      const { reference, metadata, amount } = event.data;

      const userId = metadata?.user_id;
      const planName = metadata?.plan_name;
      const creditsToAdd = metadata?.credits_added || 1;
      const checkoutType = metadata?.checkout_type;
      const vin1 = metadata?.vin1;
      const vin2 = metadata?.vin2;

      if (!userId) {
        console.error('Paystack webhook: missing user_id in metadata');
        return NextResponse.json({ error: 'Missing user_id' }, { status: 400 });
      }

      // IDEMPOTENCY: Check if this reference has already been processed
      const { data: existingTx } = await supabaseAdmin
        .from('transactions')
        .select('id')
        .eq('reference', reference)
        .maybeSingle();

      if (existingTx) {
        // Already processed — return 200 to prevent Paystack retries
        return NextResponse.json({ message: 'Already processed' });
      }

      // Record the transaction securely
      await supabaseAdmin.from('transactions').insert({
        user_id: userId,
        reference: reference,
        plan_name: planName || 'Unknown Plan',
        amount: amount / 100, // Convert back from kobo
        credits_added: creditsToAdd,
        status: 'completed',
      });

      // Handle comparison checkout type
      if (checkoutType === 'compare' && vin1 && vin2) {
        // Create placeholder reports for both VINs
        const [{ data: reportA }, { data: reportB }] = await Promise.all([
          supabaseAdmin.from('reports').insert({
            user_id: userId,
            vin: vin1,
            full_data: { unlocked: true, type: 'battle' }
          }).select().single(),
          supabaseAdmin.from('reports').insert({
            user_id: userId,
            vin: vin2,
            full_data: { unlocked: true, type: 'battle' }
          }).select().single()
        ]);

        // Create the comparison battle record
        await supabaseAdmin.from('comparisons').insert({
          user_id: userId,
          vin_a: vin1,
          vin_b: vin2,
          report_a_id: reportA?.id || null,
          report_b_id: reportB?.id || null,
          status: 'completed'
        });
      } else {
        // Regular credit purchase — add credits using service_role
        // (RPC is now locked to service_role only)
        await supabaseAdmin.rpc('increment_user_credits', {
          p_user_id: userId,
          p_amount: creditsToAdd
        });
      }
    }

    return NextResponse.json({ message: 'Webhook processed successfully' });
  } catch (error) {
    console.error('Paystack webhook error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
