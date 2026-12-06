const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

module.exports = async function handler(req, res) {
    res.setHeader('Content-Type', 'application/json');

    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Método no permitido' });
    }

    try {
        if (!supabaseUrl || !supabaseAnonKey) {
            return res.status(500).json({ error: 'Faltan variables de Supabase en el servidor.' });
        }

        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'No autorizado' });
        }

        const token = authHeader.split(' ')[1];
        const authClient = createClient(supabaseUrl, supabaseAnonKey);
        const { data: { user }, error: userError } = await authClient.auth.getUser(token);

        if (userError || !user) {
            return res.status(401).json({ error: 'Usuario no autenticado' });
        }

        if (!supabaseServiceRoleKey) {
            return res.status(404).json({ error: 'Endpoint admin no configurado' });
        }

        const adminClient = createClient(supabaseUrl, supabaseServiceRoleKey);

        await adminClient.from('daily_log').delete().eq('user_id', user.id);
        await adminClient.from('scan_history').delete().eq('user_id', user.id);
        await adminClient.from('profiles').delete().eq('id', user.id);

        const { error: deleteUserError } = await adminClient.auth.admin.deleteUser(user.id);
        if (deleteUserError) {
            return res.status(500).json({ error: deleteUserError.message });
        }

        return res.status(200).json({ success: true });
    } catch (err) {
        console.error('Error eliminando cuenta:', err);
        return res.status(500).json({ error: err.message || 'Error interno al eliminar cuenta.' });
    }
};
