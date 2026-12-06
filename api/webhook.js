import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const supabaseAdmin = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
);

export const config = {
    api: {
        bodyParser: false,
    },
};

async function readRawBody(req) {
    const chunks = [];
    for await (const chunk of req) {
        chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
    }
    return Buffer.concat(chunks);
}

export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).send('Method Not Allowed');
    }

    const sig = req.headers['stripe-signature'];
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    let event;
    try {
        const rawBody = await readRawBody(req);
        event = stripe.webhooks.constructEvent(rawBody, sig, webhookSecret);
    } catch (err) {
        console.error('Firma de webhook inválida:', err.message);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    try {
        if (event.type === 'checkout.session.completed') {
            const session = event.data.object;
            const userId = session.client_reference_id;
            const stripeCustomerId = session.customer || null;

            if (userId) {
                const { error } = await supabaseAdmin
                    .from('profiles')
                    .update({
                        is_pro: true,
                        stripe_customer_id: stripeCustomerId,
                    })
                    .eq('id', userId);

                if (error) {
                    console.error('Error actualizando perfil en Supabase:', error);
                    return res.status(500).json({ error: 'Database update failed' });
                }
            }
        }

        if (event.type === 'customer.subscription.deleted') {
            const subscription = event.data.object;
            const stripeCustomerId = subscription.customer;

            if (stripeCustomerId) {
                await supabaseAdmin
                    .from('profiles')
                    .update({ is_pro: false })
                    .eq('stripe_customer_id', stripeCustomerId);
            }
        }

        return res.status(200).json({ received: true });
    } catch (err) {
        console.error('Error procesando evento de Stripe:', err);
        return res.status(500).json({ error: 'Internal server error' });
    }
}
