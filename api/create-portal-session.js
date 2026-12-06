const { createClient } = require('@supabase/supabase-js');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

module.exports = async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Método no permitido' });
    }

    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'No autorizado' });
        }

        const token = authHeader.split(' ')[1];
        const supabase = createClient(supabaseUrl, supabaseAnonKey, {
            global: { headers: { Authorization: `Bearer ${token}` } }
        });

        const { data: { user }, error: userError } = await supabase.auth.getUser(token);
        if (userError || !user) {
            return res.status(401).json({ error: 'Usuario no autenticado' });
        }

        // Buscar el customer_id de Stripe guardado en Supabase cuando pagaron
        const { data: profile } = await supabase
            .from('profiles')
            .select('stripe_customer_id')
            .eq('id', user.id)
            .single();

        let customerId = profile && profile.stripe_customer_id ? profile.stripe_customer_id : null;

        // Si no está guardado aún en el perfil, buscar en Stripe por el correo del usuario autenticado
        if (!customerId && user.email) {
            const customers = await stripe.customers.list({
                email: user.email,
                limit: 1
            });

            if (customers.data && customers.data.length > 0) {
                customerId = customers.data[0].id;

                // Intentar guardar el customer_id en profiles para futuras visitas
                await supabase
                    .from('profiles')
                    .update({ stripe_customer_id: customerId })
                    .eq('id', user.id);
            }
        }

        if (!customerId) {
            return res.status(400).json({ error: 'No se encontró un registro de pago asociado a este usuario. Si es una cuenta de prueba sin pago en Stripe, no tiene suscripción que gestionar.' });
        }

        // Crear la sesión del Portal de Stripe
        const session = await stripe.billingPortal.sessions.create({
            customer: customerId,
            return_url: `${req.headers.origin}/?pro=success`,
        });

        return res.status(200).json({ url: session.url });

    } catch (err) {
        console.error('Error creando portal:', err);
        return res.status(500).json({ error: err.message });
    }
};
