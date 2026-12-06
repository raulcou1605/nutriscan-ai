const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
const groqApiKey = process.env.GROQ_API_KEY;

module.exports = async function handler(req, res) {
    res.setHeader('Content-Type', 'application/json');

    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Método no permitido' });
    }

    try {
        if (!supabaseUrl || !supabaseAnonKey || !groqApiKey) {
            return res.status(500).json({ error: 'Faltan variables de entorno en Vercel.' });
        }

        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'Sesión inválida o expirada.' });
        }

        const token = authHeader.split(' ')[1];
        const supabase = createClient(supabaseUrl, supabaseAnonKey, {
            global: { headers: { Authorization: `Bearer ${token}` } }
        });

        const { data: { user }, error: userError } = await supabase.auth.getUser(token);
        if (userError || !user) {
            return res.status(401).json({ error: 'Usuario no autenticado.' });
        }

        let { data: profile, error: profileError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', user.id)
            .maybeSingle();

        if (!profile) {
            const { data: newProfile, error: createError } = await supabase
                .from('profiles')
                .upsert([{ id: user.id, is_pro: false, scans_today: 0 }])
                .select()
                .single();
            
            if (createError) {
                return res.status(500).json({ error: 'Error al inicializar el perfil en la base de datos: ' + createError.message });
            }
            profile = newProfile;
        }

        const { imageBase64, mimeType, healthProfile, scanMode, dishName, productName, category, offContext } = req.body;
        const cleanProductName = typeof productName === 'string' ? productName.trim() : '';
        const cleanCategory = typeof category === 'string' ? category.trim() : '';
        const cleanOffContext = typeof offContext === 'string' ? offContext.trim() : '';
        const hasImage = Boolean(imageBase64);
        const hasTextProduct = Boolean(cleanProductName || cleanOffContext);

        if (!hasImage && !hasTextProduct) {
            return res.status(400).json({ error: 'No se proporcionó ninguna imagen ni datos del producto.' });
        }

        if (scanMode === 'dish' && !profile.is_pro) {
            return res.status(403).json({ error: 'El modo de platos preparados es exclusivo para usuarios PRO.' });
        }

        if (!profile.is_pro) {
            const today = new Date().toISOString().split('T')[0];
            const lastScanDate = profile.last_scan_date ? profile.last_scan_date.split('T')[0] : '';
            let scansToday = profile.scans_today || 0;

            if (lastScanDate !== today) {
                scansToday = 0;
            }

            if (scansToday >= 3) {
                return res.status(429).json({ error: 'Límite diario alcanzado', scans_today: scansToday });
            }

            await supabase
                .from('profiles')
                .update({ 
                    scans_today: scansToday + 1, 
                    last_scan_date: new Date().toISOString() 
                })
                .eq('id', user.id);
            
            profile.scans_today = scansToday + 1;
        }

        let analysisGoalText = "";
        if (scanMode === 'dish') {
            const cleanDishName = typeof dishName === 'string' ? dishName.trim() : '';
            const dishHint = cleanDishName
                ? ` El usuario indica que el platillo es: "${cleanDishName}". Usa este nombre como referencia principal para identificar los ingredientes tradicionales, preparación típica y valores nutricionales reales, complementándolo con lo que se observa en la imagen (porción, acompañamientos, salsas o cobertura).`
                : '';
            analysisGoalText = `Analiza este plato de comida preparado o menú de restaurante.${dishHint} Estima visualmente las porciones, calorías aproximadas y distribución de macronutrientes.`;
        } else if (!hasImage && hasTextProduct) {
            analysisGoalText = `Analiza este producto alimenticio empacado a partir de sus datos de catálogo y nutrición (sin fotografía): Nombre="${cleanProductName}", Categoría="${cleanCategory || 'Producto Empacado'}", Datos nutricionales/contexto="${cleanOffContext}". REGLA ESTRICTA DE ALÉRGENOS E INGREDIENTES: Basa "harmful" y las alertas de alérgenos ÚNICAMENTE en los ingredientes, datos nutricionales y texto proporcionados. NO inventes ni asumas alérgenos (como harina, trigo, gluten, cacahuate o frutos secos) si no están respaldados por los datos enviados o si contradicen la información del producto; si falta la lista de ingredientes o no hay evidencia de un alérgeno, indícalo con cautela sin afirmar que "contiene" algo que no consta. Usa el mismo criterio estricto de puntuación (0 a 100) que usarías al ver su etiqueta en foto: penaliza alto sodio/sal, salsas botaneras/ultraprocesadas, azúcares añadidos y grasas saturadas.`;
        } else {
            analysisGoalText = `Analiza esta etiqueta o producto alimenticio empacado. REGLA ESTRICTA DE ALÉRGENOS: Reporta ingredientes dañinos o alérgenos SOLO si son visibles o legibles en la imagen o están explícitamente respaldados; no inventes alérgenos no respaldados por la evidencia.`;
        }

        let personalizationPrompt = "";
        let proAlternativesInstruction = "";
        
        if (profile.is_pro) {
            proAlternativesInstruction = `\n  "alternatives": [{"name": "Nombre de la alternativa comercial en México o casera", "reason": "Por qué es una mejor opción"}],`;
            if (healthProfile) {
                personalizationPrompt = `
    CONTEXTO MÉDICO Y OBJETIVO DEL USUARIO (PRIORIDAD ALTA):
    - Objetivo nutricional: ${healthProfile.goal}
    - Alergias o restricciones estrictas: ${healthProfile.notes || "Ninguna especificada"}
    
    INSTRUCCIÓN ADICIONAL: Evalúa el contenido específicamente bajo este perfil. Solo marca una alerta por alérgeno si existe evidencia real en los datos/imagen del producto (nunca lo inventes ni contradigas una descripción explícita de ausencia). Si contradice su objetivo nutricional (por ejemplo, azúcar, grasas saturadas o exceso de sodio según su meta), refléjalo con claridad y adapta las alternativas sugeridas a este perfil.`;
            }
        } else {
            proAlternativesInstruction = `\n  "alternatives": [],`;
        }

        const userContentParts = [
            {
                type: 'text',
                text: `${analysisGoalText} Devuelve EXCLUSIVAMENTE un objeto JSON válido (sin texto adicional, sin bloques de código markdown como \`\`\`) con esta estructura exacta:
{
  "name": "Nombre del producto",
  "category": "Categoría (ej. Ultraprocesado, Saludable, Bebida)",
  "categoryClass": "bg-red-100 text-red-800",
  "score": 75,
  "scoreBg": "bg-amber-500",
  "seals": ["Exceso Sodio", "Exceso Azúcares"],
  "harmful": [{"name": "Ingrediente o componente real del producto", "damage": "Efecto negativo respaldado por los datos o etiqueta"}],
  "benefits": [{"text": "Punto favorable"}],${proAlternativesInstruction}
  "summary": "Resumen breve del análisis general."
}${personalizationPrompt}`
            }
        ];

        if (hasImage) {
            userContentParts.push({
                type: 'image_url',
                image_url: {
                    url: `data:${mimeType || 'image/jpeg'};base64,${imageBase64}`
                }
            });
        }

        const groqResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${groqApiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: 'qwen/qwen3.8-27b',
                messages: [
                    {
                        role: 'user',
                        content: userContentParts
                    }
                ],
                temperature: 0.1,
                max_tokens: 900
            })
        });

        const groqData = await groqResponse.json();
        if (!groqResponse.ok) {
            return res.status(500).json({ error: groqData.error?.message || 'Error en Groq API.' });
        }

        let rawContent = (groqData.choices?.[0]?.message?.content || '').trim();
        rawContent = rawContent.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
        rawContent = rawContent.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/\s*```$/i, '').trim();

        const firstBrace = rawContent.indexOf('{');
        const lastBrace = rawContent.lastIndexOf('}');
        if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
            rawContent = rawContent.slice(firstBrace, lastBrace + 1);
        }

        const analysis = JSON.parse(rawContent);

        if (profile.is_pro) {
            await supabase.from('scan_history').insert({
                user_id: user.id,
                product_name: analysis.name || analysis.product_name || 'Plato / Producto analizado',
                category: analysis.category,
                score: analysis.score,
                summary: analysis.summary,
                seals: analysis.seals,
                harmful: analysis.harmful,
                benefits: analysis.benefits,
                category_class: analysis.categoryClass,
                score_bg: analysis.scoreBg
            });
        }

        return res.status(200).json({
            success: true,
            analysis,
            is_pro: profile.is_pro,
            scans_today: profile.scans_today
        });

    } catch (err) {
        console.error('Error crítico:', err);
        return res.status(500).json({ error: err.message || 'Error interno en el servidor.' });
    }
};
