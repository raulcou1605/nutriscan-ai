<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>NutriScan AI</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <!-- Ícono profesional para la pestaña del navegador -->
    <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 512 512'%3E%3Crect width='512' height='512' rx='112' fill='%2310b981'/%3E%3Ctext x='50%25' y='55%25' font-size='280' font-family='Arial, sans-serif' font-weight='bold' fill='white' text-anchor='middle' dominant-baseline='middle'%3EN%3C/text%3E%3C/svg%3E">
    
    <!-- Ícono para dispositivos móviles y Apple -->
    <link rel="apple-touch-icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 512 512'%3E%3Crect width='512' height='512' rx='112' fill='%2310b981'/%3E%3Ctext x='50%25' y='55%25' font-size='280' font-family='Arial, sans-serif' font-weight='bold' fill='white' text-anchor='middle' dominant-baseline='middle'%3EN%3C/text%3E%3C/svg%3E">
    
    <!-- Enlace al manifiesto de la PWA -->
    <link rel="manifest" href="manifest.json">
    <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
    <!-- Librería para exportar reportes a PDF -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js"></script>
</head>
<body class="bg-slate-50 min-h-screen text-slate-800 flex flex-col items-center justify-between pb-8">

    <!-- CONTENEDOR DE AUTENTICACIÓN -->
    <div id="auth-container" class="w-full max-w-md bg-white p-8 rounded-2xl shadow-xl my-auto m-4">
        <h1 class="text-2xl font-bold text-center text-emerald-600 mb-2">NutriScan AI</h1>
        <p class="text-center text-slate-500 mb-6 text-sm">Inicia sesión para gestionar tus escaneos y tu cuenta PRO.</p>
        
        <form id="auth-form" class="space-y-4">
            <div>
                <label class="block text-xs font-semibold uppercase text-slate-600 mb-1">Correo electrónico</label>
                <input type="email" id="auth-email" required class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none">
            </div>
            <div>
                <label class="block text-xs font-semibold uppercase text-slate-600 mb-1">Contraseña</label>
                <input type="password" id="auth-password" required class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none">
            </div>
            <button type="submit" id="auth-btn" class="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 rounded-xl transition shadow-lg shadow-emerald-600/20">Iniciar Sesión / Registrarse</button>
        </form>
        <p id="auth-error" class="text-red-500 text-xs text-center mt-3 hidden"></p>
    </div>

    <!-- CONTENEDOR PRINCIPAL DE LA PWA -->
    <div id="app-container" class="w-full max-w-md hidden flex flex-col items-center">
        
        <!-- BARRA SUPERIOR VERDE -->
        <div class="w-full bg-gradient-to-r from-emerald-500 to-teal-500 p-6 rounded-b-3xl shadow-lg flex justify-between items-center text-white mb-6">
            <div class="flex items-center space-x-2">
                <svg class="w-5 h-5 text-amber-300 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
                <span id="status-badge" class="text-sm font-bold">Escaneos de hoy: Verificando...</span>
            </div>
            <button onclick="logout()" class="text-xs bg-black/20 hover:bg-black/30 px-3 py-1.5 rounded-full transition">Salir</button>
        </div>

        <div class="w-full px-4 space-y-6">
            <!-- TARJETA PRINCIPAL DE ESCANEO -->
            <div class="bg-white p-6 rounded-3xl shadow-xl border border-slate-100 text-center space-y-6">
                
                <div class="w-16 h-16 mx-auto bg-emerald-500 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/30">
                    <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                </div>

                <div>
                    <h2 class="text-lg font-bold text-slate-800">Sube o fotografía tu producto</h2>
                    <p class="text-xs text-slate-400 mt-1">Identifica cualquier alimento, lata o etiqueta</p>
                </div>

                <!-- SELECTOR DE MODO DE ESCANEO (Exclusivo PRO para Plato Preparado) -->
                <div class="flex bg-slate-100 p-1 rounded-xl text-xs font-semibold">
                    <button id="mode-product" onclick="setScanMode('product')" class="flex-1 py-2 rounded-lg bg-white text-emerald-600 shadow-sm transition">🏷️ Producto / Etiqueta</button>
                    <button id="mode-dish" onclick="setScanMode('dish')" class="flex-1 py-2 rounded-lg text-slate-500 transition">🍽️ Plato / Menú PRO</button>
                </div>

                <!-- CAMPO OPCIONAL DE NOMBRE DEL PLATILLO -->
                <div id="dish-name-container" class="hidden text-left bg-emerald-50/70 p-3 rounded-xl border border-emerald-200 space-y-1">
                    <label for="dish-name-input" class="block text-[11px] font-bold text-emerald-800">
                        🍽️ Nombre del platillo (opcional, mejora la precisión)
                    </label>
                    <input type="text" id="dish-name-input" placeholder="Ej. Chiles en nogada, mole poblano, enchiladas..." 
                           class="w-full text-xs rounded-lg border border-emerald-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500">
                </div>

                <div class="grid grid-cols-2 gap-3">
                    <button onclick="triggerCamera()" class="flex items-center justify-center space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 px-4 rounded-xl shadow-md transition text-sm">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                        <span>Cámara</span>
                    </button>
                    <button onclick="triggerGallery()" class="flex items-center justify-center space-x-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-3 px-4 rounded-xl transition text-sm border border-slate-200">
                        <svg class="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                        <span>Galería</span>
                    </button>
                </div>

                <input type="file" id="file-input" accept="image/*" class="hidden" onchange="handleImage(event)">
                <input type="file" id="camera-input" accept="image/*" capture="environment" class="hidden" onchange="handleImage(event)">

                <button onclick="document.getElementById('camera-input').click()" class="w-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold py-3 rounded-xl transition text-xs border border-slate-200 flex items-center justify-center space-x-2">
                    <svg class="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"/></svg>
                    <span>Analizar con IA Real</span>
                </button>

                <!-- BOTÓN PARA ACCEDER AL MODO VERSUS (PRO) -->
                <div class="pt-2 border-t border-slate-100">
                    <button onclick="toggleVersusMode()" class="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-semibold py-2.5 rounded-xl transition text-xs shadow-md flex items-center justify-center gap-1.5">
                        ⚡ Modo Versus (Comparar 2 Productos) <span class="bg-white/25 px-1.5 py-0.5 rounded text-[9px] uppercase">PRO</span>
                    </button>
                </div>
            </div>

            <!-- PANEL DE PERFIL DE SALUD (PRO) -->
            <div id="health-profile-card" class="w-full bg-white rounded-2xl shadow-sm border border-slate-200 p-4 text-left">
                <button type="button" onclick="toggleCollapsibleSection('health-profile-body', 'health-toggle-icon', this)"
                        aria-expanded="false" aria-controls="health-profile-body"
                        class="w-full flex items-center justify-between gap-2 text-left">
                    <span class="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                        🩺 Perfil de Salud Personalizado
                        <span class="text-[10px] uppercase tracking-wider bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-semibold">PRO</span>
                    </span>
                    <span id="health-toggle-icon" class="text-xs text-slate-400 transition-transform duration-200">▼</span>
                </button>

                <div id="health-profile-body" class="hidden pt-3 mt-3 border-t border-slate-100">
                    <!-- Vista para usuarios GRATUITOS -->
                    <div id="health-pro-locked" class="text-xs text-slate-500 bg-slate-50 p-3 rounded-xl border border-dashed border-slate-300">
                        Configura alergias, diabetes, hipertensión u objetivos físicos para recibir alertas personalizadas en cada escaneo. 
                        <button onclick="window.location.href=STRIPE_LINK" class="text-emerald-600 font-semibold underline ml-1">Desbloquear con PRO</button>
                    </div>

                    <!-- Formulario activo para usuarios PRO -->
                    <div id="health-pro-form" class="hidden space-y-3 mt-2">
                        <div>
                            <label class="block text-xs font-medium text-slate-600 mb-1">Objetivo principal</label>
                            <select id="health-goal" class="w-full text-sm rounded-lg border border-slate-300 p-2 bg-white focus:outline-none focus:border-emerald-500">
                                <option value="general">Alimentación balanceada (General)</option>
                                <option value="perdida_peso">Déficit calórico / Bajar de peso</option>
                                <option value="ganancia_muscular">Alto en proteína / Ganar músculo</option>
                                <option value="diabetes">Control de glucosa / Bajo en azúcar</option>
                                <option value="hipertension">Control de presión / Bajo en sodio</option>
                                <option value="keto">Dieta Cetogénica (Keto / Low Carb)</option>
                            </select>
                        </div>

                        <div>
                            <label class="block text-xs font-medium text-slate-600 mb-1">Alergias o ingredientes a evitar</label>
                            <input type="text" id="health-notes" placeholder="Ej. Gluten, lactosa, cacahuate, edulcorantes..." 
                                   class="w-full text-sm rounded-lg border border-slate-300 p-2 focus:outline-none focus:border-emerald-500">
                        </div>

                        <button id="save-health-btn" onclick="saveHealthProfile()" 
                                class="w-full bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold py-2.5 rounded-lg transition">
                            Guardar preferencias de salud
                        </button>
                        <p id="health-save-msg" class="text-xs text-emerald-600 text-center hidden">¡Perfil actualizado!</p>

                        <!-- SECCIÓN PARA VER Y GESTIONAR PREFERENCIAS GUARDADAS -->
                        <div class="w-full bg-white p-5 rounded-2xl shadow-sm border border-slate-200 mt-4">
                            <h3 class="text-sm font-bold text-slate-800 mb-3">📋 Tus Alergias e Ingredientes Bloqueados</h3>
                            
                            <!-- Contenedor dinámico de la lista -->
                            <div id="health-preferences-list" class="space-y-2 max-h-40 overflow-y-auto text-xs text-slate-600 mb-3">
                                <!-- Los elementos guardados se cargarán aquí automáticamente -->
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- CONTENEDOR OCULTO DEL MODAL / VISTA VERSUS -->
            <div id="versus-container" class="w-full bg-white p-6 rounded-3xl shadow-xl border border-indigo-100 hidden space-y-4 text-left">
                <div class="flex justify-between items-center">
                    <h3 class="text-sm font-bold text-indigo-900 flex items-center gap-1">⚡ Comparador Versus</h3>
                    <button onclick="toggleVersusMode()" class="text-xs text-slate-400 hover:underline">Cerrar</button>
                </div>
                <p class="text-xs text-slate-500">Sube la foto de los dos productos que deseas comparar cara a cara:</p>

                <div class="grid grid-cols-2 gap-3">
                    <div class="border border-dashed border-indigo-300 p-3 rounded-xl text-center cursor-pointer bg-indigo-50/50" onclick="document.getElementById('file-versus-1').click()">
                        <img id="preview-v1" class="w-full h-24 object-cover rounded-lg mb-1 hidden" alt="Producto A">
                        <span id="label-v1" class="text-[11px] font-semibold text-indigo-600">+ Foto Producto A</span>
                    </div>
                    <div class="border border-dashed border-indigo-300 p-3 rounded-xl text-center cursor-pointer bg-indigo-50/50" onclick="document.getElementById('file-versus-2').click()">
                        <img id="preview-v2" class="w-full h-24 object-cover rounded-lg mb-1 hidden" alt="Producto B">
                        <span id="label-v2" class="text-[11px] font-semibold text-indigo-600">+ Foto Producto B</span>
                    </div>
                </div>

                <input type="file" id="file-versus-1" accept="image/*" class="hidden" onchange="handleVersusImage(1, event)">
                <input type="file" id="file-versus-2" accept="image/*" class="hidden" onchange="handleVersusImage(2, event)">

                <button id="btn-run-versus" onclick="runVersusComparison()" disabled class="w-full bg-slate-300 text-white font-semibold py-3 rounded-xl transition text-xs shadow-sm cursor-not-allowed">
                    Analizar y Comparar
                </button>
            </div>

            <!-- RESULTADO DEL VERSUS -->
            <div id="versus-result-box" class="w-full bg-white p-6 rounded-3xl shadow-xl hidden space-y-4 border border-indigo-100 text-left">
                <div class="bg-indigo-50 border border-indigo-200 p-3 rounded-2xl text-center">
                    <span class="text-[10px] font-bold uppercase tracking-wider text-indigo-600">🏆 Opción Ganadora Recomendada</span>
                    <h2 id="vs-winner-name" class="text-base font-bold text-indigo-900 mt-0.5"></h2>
                    <p id="vs-winner-reason" class="text-xs text-slate-600 mt-1"></p>
                </div>

                <div class="grid grid-cols-2 gap-2 text-xs">
                    <div class="bg-slate-50 p-3 rounded-xl border border-slate-200">
                        <span id="vs-p1-name" class="font-bold text-slate-800 block mb-1"></span>
                        <div id="vs-p1-score" class="font-bold"></div>
                    </div>
                    <div class="bg-slate-50 p-3 rounded-xl border border-slate-200">
                        <span id="vs-p2-name" class="font-bold text-slate-800 block mb-1"></span>
                        <div id="vs-p2-score" class="font-bold"></div>
                    </div>
                </div>

                <p id="vs-summary" class="text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-200"></p>
            </div>

            <div id="loading" class="hidden text-center text-emerald-600 font-medium text-sm animate-pulse">Analizando producto con IA...</div>

            <!-- RESULTADOS DETALLADOS CON IMAGEN -->
            <div id="result-box" class="w-full bg-white p-6 rounded-3xl shadow-xl hidden space-y-4 border border-slate-100 text-left">
                <!-- Miniatura de la foto -->
                <div class="w-full h-48 bg-slate-100 rounded-2xl overflow-hidden shadow-inner flex items-center justify-center">
                    <img id="res-img" src="" alt="Producto escaneado" class="w-full h-full object-cover">
                </div>

                <div class="flex justify-between items-start">
                    <div>
                        <span id="res-category" class="text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider"></span>
                        <h2 id="res-name" class="text-lg font-bold text-slate-900 mt-1"></h2>
                    </div>
                    <div id="res-score-badge" class="px-3 py-1 rounded-xl text-white font-bold text-sm"></div>
                </div>

                <div id="seals-container" class="flex flex-wrap gap-1.5"></div>

                <div class="space-y-1">
                    <h4 class="text-xs font-bold uppercase text-rose-600">Ingredientes a considerar:</h4>
                    <ul id="harmful-list" class="text-xs text-slate-600 space-y-1"></ul>
                </div>

                <div class="space-y-1">
                    <h4 class="text-xs font-bold uppercase text-emerald-600">Puntos favorables:</h4>
                    <ul id="benefits-list" class="text-xs text-slate-600 space-y-1"></ul>
                </div>

                <!-- SECCIÓN DE ALTERNATIVAS SALUDABLES (EXCLUSIVO PRO) -->
                <div id="alternatives-section" class="space-y-1 hidden">
                    <h4 class="text-xs font-bold uppercase text-indigo-600">💡 Alternativas más saludables sugeridas:</h4>
                    <ul id="alternatives-list" class="text-xs text-slate-600 space-y-1 bg-indigo-50/50 p-3 rounded-xl border border-indigo-100"></ul>
                </div>

                <!-- Botón para registrar el producto escaneado en el diario (Exclusivo PRO) -->
                <div id="log-action-container" class="pt-2">
                    <button onclick="addToDailyLog()" class="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-xl transition text-xs shadow-md flex items-center justify-center gap-1.5">
                        ➕ Agregar a mi consumo de hoy (Diario PRO)
                    </button>
                </div>
                <p id="res-summary" class="text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-200"></p>
            </div>

            <!-- SECCIÓN DE HISTORIAL PRO -->
            <div id="history-section" class="w-full bg-white p-4 rounded-2xl shadow-sm border border-slate-200 hidden">
                <div class="flex items-center justify-between gap-2">
                    <button type="button" onclick="toggleCollapsibleSection('history-body', 'history-toggle-icon', this)"
                            aria-expanded="false" aria-controls="history-body"
                            class="flex-1 flex items-center justify-between gap-2 text-left">
                        <span class="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                            📜 Historial de Escaneos PRO <span class="text-[10px] text-slate-400 font-normal">(Toca para ver detalles)</span>
                        </span>
                        <span id="history-toggle-icon" class="text-xs text-slate-400 transition-transform duration-200">▼</span>
                    </button>
                    <button type="button" onclick="loadScanHistory()" class="text-xs text-emerald-600 font-semibold hover:underline shrink-0">Actualizar</button>
                </div>
                <div id="history-body" class="hidden pt-3 mt-3 border-t border-slate-100">
                    <div id="history-list" class="space-y-2 max-h-60 overflow-y-auto text-xs text-slate-600">
                        <!-- Los elementos se cargarán dinámicamente aquí -->
                    </div>
                </div>
            </div>

            <!-- SECCIÓN DE DIARIO DE CONSUMO Y REPORTE (PRO) -->
            <div id="daily-log-section" class="w-full bg-white p-4 rounded-2xl shadow-sm border border-slate-200 mt-4 hidden">
                <div class="flex items-center justify-between gap-2">
                    <button type="button" onclick="toggleCollapsibleSection('daily-log-body', 'daily-log-toggle-icon', this)"
                            aria-expanded="false" aria-controls="daily-log-body"
                            class="flex-1 flex items-center justify-between gap-2 text-left">
                        <span class="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                            🍎 Mi Diario de Consumo de Hoy
                        </span>
                        <span id="daily-log-toggle-icon" class="text-xs text-slate-400 transition-transform duration-200">▼</span>
                    </button>
                    <button type="button" onclick="resetDailyLog()" class="text-xs text-rose-500 font-semibold hover:underline shrink-0">Reiniciar Día</button>
                </div>

                <div id="daily-log-body" class="hidden pt-3 mt-3 border-t border-slate-100">
                    <div id="daily-items-list" class="space-y-2 max-h-48 overflow-y-auto text-xs text-slate-600 mb-4">
                        <!-- Se cargan dinámicamente -->
                    </div>

                    <button type="button" onclick="generateDailyReport()" class="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-xl transition text-xs shadow-md flex items-center justify-center gap-1.5">
                        📊 Generar Reporte y Recomendaciones en PDF
                    </button>
                </div>
            </div>

            <!-- SECCIÓN DE MI CUENTA (CORREO, CAMBIAR CONTRASEÑA Y ELIMINAR CUENTA) -->
            <div id="account-settings-section" class="w-full bg-white p-4 rounded-2xl shadow-sm border border-slate-200 text-left">
                <button type="button" onclick="toggleAccountSection()" aria-expanded="false" aria-controls="account-settings-body"
                        class="w-full flex items-center justify-between gap-2 text-left">
                    <span class="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                        👤 Mi Cuenta y Seguridad
                    </span>
                    <span class="flex items-center gap-2">
                        <span id="account-plan-badge" class="text-[10px] uppercase tracking-wider bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-semibold">FREE</span>
                        <span id="account-toggle-icon" class="text-xs text-slate-400 transition-transform duration-200">▼</span>
                    </span>
                </button>

                <div id="account-settings-body" class="hidden space-y-4 pt-4 mt-3 border-t border-slate-100">
                    <div class="bg-slate-50 p-3 rounded-xl border border-slate-100">
                        <span class="block text-[10px] font-bold uppercase text-slate-400">Correo electrónico registrado</span>
                        <span id="account-email-display" class="text-xs font-semibold text-slate-800 break-all">Cargando...</span>
                    </div>

                    <!-- Cambiar contraseña -->
                    <form id="change-password-form" onsubmit="handleChangePassword(event)" class="space-y-2.5 pt-1">
                        <div class="flex items-center justify-between gap-2">
                            <label for="new-password-input" class="block text-xs font-semibold text-slate-700">Cambiar contraseña</label>
                            <button type="button" id="toggle-password-visibility-btn" onclick="togglePasswordVisibility()"
                                    class="text-[11px] font-semibold text-emerald-600 hover:text-emerald-700">
                                👁️ Mostrar contraseñas
                            </button>
                        </div>
                        <input type="password" id="new-password-input" minlength="6" required placeholder="Nueva contraseña (mínimo 6 caracteres)"
                               oninput="checkPasswordMatchLive()"
                               class="w-full text-xs rounded-xl border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500">
                        <input type="password" id="confirm-password-input" minlength="6" required placeholder="Confirmar nueva contraseña"
                               oninput="checkPasswordMatchLive()"
                               class="w-full text-xs rounded-xl border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500">
                        <p id="password-match-status" class="text-[11px] hidden"></p>
                        <button type="submit" id="change-password-btn"
                                class="w-full bg-slate-800 hover:bg-slate-900 text-white font-semibold py-2.5 rounded-xl transition text-xs">
                            Actualizar contraseña
                        </button>
                        <p id="password-feedback" class="text-xs hidden"></p>
                    </form>

                    <!-- Eliminar cuenta -->
                    <div class="pt-3 border-t border-slate-100 space-y-2">
                        <p class="text-[11px] text-slate-500">Eliminar tu cuenta borrará tu perfil, historial y diario en la app.</p>
                        <button type="button" onclick="openDeleteAccountModal()"
                                class="w-full bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 font-semibold py-2.5 rounded-xl transition text-xs">
                            🗑️ Eliminar cuenta
                        </button>
                    </div>
                </div>
            </div>

            <!-- REPORTAR PROBLEMA Y SUGERENCIAS DE MEJORA -->
            <div id="feedback-section" class="w-full bg-white p-4 rounded-2xl shadow-sm border border-slate-200 text-left">
                <button type="button" onclick="toggleCollapsibleSection('feedback-body', 'feedback-toggle-icon', this)"
                        aria-expanded="false" aria-controls="feedback-body"
                        class="w-full flex items-center justify-between gap-2 text-left">
                    <span class="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                        💬 Reportar Problema o Sugerencia
                    </span>
                    <span id="feedback-toggle-icon" class="text-xs text-slate-400 transition-transform duration-200">▼</span>
                </button>

                <div id="feedback-body" class="hidden pt-3 mt-3 border-t border-slate-100">
                    <form id="feedback-form" onsubmit="handleFeedbackSubmit(event)" class="space-y-3">
                        <div>
                            <label for="feedback-type" class="block text-xs font-semibold text-slate-700 mb-1">Tipo de mensaje</label>
                            <select id="feedback-type" required
                                    class="w-full text-xs rounded-xl border border-slate-300 px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500">
                                <option value="bug">🐛 Reportar un problema</option>
                                <option value="suggestion">💡 Sugerencia de mejora</option>
                            </select>
                        </div>

                        <div>
                            <label for="feedback-message" class="block text-xs font-semibold text-slate-700 mb-1">Describe lo ocurrido o tu idea</label>
                            <textarea id="feedback-message" rows="3" minlength="10" required
                                      placeholder="Ej. Al escanear una etiqueta con poca luz no cargó el resultado / Sería útil filtrar el historial..."
                                      class="w-full text-xs rounded-xl border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"></textarea>
                        </div>

                        <button type="submit" id="submit-feedback-btn"
                                class="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-xl transition text-xs shadow-sm">
                            Enviar mensaje
                        </button>
                        <p id="feedback-status" class="text-xs hidden"></p>
                    </form>
                </div>
            </div>

            <!-- GESTIÓN DE SUSCRIPCIÓN EN STRIPE (AL FINAL, SOLO PRO) -->
            <div id="stripe-manage-section" class="w-full bg-white p-4 rounded-2xl shadow-sm border border-slate-200 text-center hidden">
                <button onclick="openStripePortal()" class="text-xs text-rose-500 font-medium hover:underline">
                    Gestionar o cancelar suscripción en Stripe
                </button>
            </div>
        </div>
    </div>

    <!-- MODAL DE LÍMITE ALCANZADO / PAGO -->
    <div id="paywall-modal" class="fixed inset-0 bg-black/60 hidden items-center justify-center p-4 z-50">
        <div class="bg-white max-w-sm w-full p-6 rounded-2xl text-center space-y-4 shadow-2xl">
            <h3 class="text-xl font-bold text-slate-800">¡Límite diario alcanzado!</h3>
            <p class="text-xs text-slate-600">Has consumido tus 3 escaneos gratuitos de hoy. Pásate a NutriScan PRO para escaneos ilimitados por solo $35 MXN/mes.</p>
            <button onclick="subscribePRO()" class="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 rounded-xl transition shadow-lg shadow-emerald-600/30">Suscribirse a PRO ($35 MXN/mo)</button>
            <button onclick="closePaywall()" class="text-xs text-slate-400 hover:underline">Cerrar</button>
        </div>
    </div>

    <!-- MODAL PARA CONFIRMAR NOMBRE DEL PLATILLO TRAS TOMAR LA FOTO -->
    <div id="dish-prompt-modal" class="fixed inset-0 bg-black/60 hidden flex items-center justify-center p-4 z-50">
        <div class="bg-white max-w-sm w-full p-6 rounded-2xl space-y-4 shadow-2xl text-left">
            <div class="w-full h-36 bg-slate-100 rounded-xl overflow-hidden">
                <img id="dish-modal-preview" src="" alt="Vista previa del platillo" class="w-full h-full object-cover">
            </div>
            <div>
                <h3 class="text-base font-bold text-slate-800">🍽️ ¿Qué platillo es?</h3>
                <p class="text-xs text-slate-500 mt-0.5">Escribe el nombre para que la IA identifique sus ingredientes exactos y porciones.</p>
            </div>
            <input type="text" id="dish-modal-input" placeholder="Ej. Chiles en nogada, pozole rojo..." 
                   class="w-full text-sm rounded-xl border border-slate-300 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500">
            <div class="flex gap-2">
                <button onclick="confirmDishAnalysis()" class="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-xl transition text-xs shadow-md">
                    Analizar Platillo
                </button>
                <button onclick="cancelDishAnalysis()" class="bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold px-4 py-2.5 rounded-xl transition text-xs">
                    Cancelar
                </button>
            </div>
        </div>
    </div>

    <!-- MODAL DE CONFIRMACIÓN PARA ELIMINAR CUENTA -->
    <div id="delete-account-modal" class="fixed inset-0 bg-black/60 hidden flex items-center justify-center p-4 z-50">
        <div class="bg-white max-w-sm w-full p-6 rounded-2xl space-y-4 shadow-2xl text-left">
            <div>
                <h3 class="text-base font-bold text-rose-600">⚠️ Eliminar cuenta</h3>
                <p class="text-xs text-slate-600 mt-1">Esta acción eliminará tus datos guardados en NutriScan AI y cerrará tu sesión. Escribe <strong>ELIMINAR</strong> para confirmar.</p>
            </div>
            <input type="text" id="delete-confirm-input" placeholder="Escribe ELIMINAR"
                   class="w-full text-xs rounded-xl border border-slate-300 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-rose-500">
            <div class="flex gap-2">
                <button type="button" id="confirm-delete-account-btn" onclick="confirmDeleteAccount()"
                        class="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-semibold py-2.5 rounded-xl transition text-xs shadow-md">
                    Confirmar eliminación
                </button>
                <button type="button" onclick="closeDeleteAccountModal()"
                        class="bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold px-4 py-2.5 rounded-xl transition text-xs">
                    Cancelar
                </button>
            </div>
        </div>
    </div>

    <!-- MODAL DE REPORTE PDF -->
    <div id="pdf-report-modal" class="fixed inset-0 bg-black/60 hidden items-center justify-center p-4 z-50 overflow-y-auto">
        <div class="bg-white max-w-lg w-full p-6 rounded-2xl space-y-4 shadow-2xl relative my-8">
            <div class="flex justify-between items-center border-b pb-3">
                <h3 class="text-base font-bold text-slate-900">📄 Reporte Nutricional Diario</h3>
                <button onclick="closeReportModal()" class="text-xs text-slate-400 hover:underline">Cerrar</button>
            </div>

            <div id="report-content-printable" class="space-y-4 text-xs text-slate-700 bg-white p-2">
                <div class="flex justify-between items-center bg-slate-50 p-3 rounded-xl border">
                    <div>
                        <h4 class="font-bold text-slate-800 text-sm">NutriScan AI - Resumen de Consumo</h4>
                        <p id="report-date" class="text-slate-400 text-[10px]"></p>
                    </div>
                    <div id="report-avg-badge" class="px-3 py-1.5 rounded-xl text-white font-bold text-sm"></div>
                </div>

                <div>
                    <h4 class="font-bold uppercase text-indigo-600 mb-1">Diagnóstico de la IA:</h4>
                    <p id="report-diagnosis" class="bg-indigo-50/50 p-3 rounded-xl border border-indigo-100 text-slate-700"></p>
                </div>

                <div>
                    <h4 class="font-bold uppercase text-indigo-600 mb-1">Recomendaciones personalizadas:</h4>
                    <div id="report-recommendations" class="space-y-2"></div>
                </div>

                <div>
                    <h4 class="font-bold uppercase text-slate-600 mb-1">Alimentos registrados hoy:</h4>
                    <ul id="report-items-list" class="space-y-1 bg-slate-50 p-3 rounded-xl border"></ul>
                </div>
            </div>

            <div class="flex gap-2 pt-2">
                <button onclick="downloadPDF()" class="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 rounded-xl transition text-xs shadow-md">
                    📥 Descargar Reporte en PDF
                </button>
                <button onclick="closeReportModal()" class="bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold px-4 py-3 rounded-xl transition text-xs">
                    Cerrar
                </button>
            </div>
        </div>
    </div>

    <script>
        const SUPABASE_URL = "https://wintikgwqjkapubzojzl.supabase.co";
        const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndpbnRpa2d3cWprYXB1YnpvanpsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ1MDY4NjcsImV4cCI6MjExMDA4Mjg2N30.stWdAZkWI1SErIyIUWXsEBZVjGv6pyTfnFryfq-50v0";
        
        const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        const STRIPE_LINK = "https://buy.stripe.com/14AaEZeoG9Ww3Mgeu3bEA01";

        let currentUser = null;
        let userHealthProfile = { goal: 'general', notes: '' };
        window.isUserPro = false;
        let userHistoryData = [];
        let currentScanMode = 'product'; // 'product' o 'dish'
        
        // Variables para el modo Versus
        let imageVersus1 = null;
        let imageVersus2 = null;

        window.addEventListener('DOMContentLoaded', async () => {
            const urlParams = new URLSearchParams(window.location.search);
            if (urlParams.get('pro') === 'success') {
                const session = (await supabaseClient.auth.getSession()).data.session;
                if (session) {
                    await supabaseClient.from('profiles').update({ is_pro: true }).eq('id', session.user.id);
                }
                window.history.replaceState({}, document.title, window.location.pathname);
                alert("¡Suscripción PRO activada con éxito!");
            }

            const { data: { session } } = await supabaseClient.auth.getSession();
            if (session) {
                currentUser = session.user;
                showApp();
            }
        });

        document.getElementById('auth-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('auth-email').value;
            const password = document.getElementById('auth-password').value;
            const errEl = document.getElementById('auth-error');
            errEl.classList.add('hidden');

            let res = await supabaseClient.auth.signInWithPassword({ email, password });
            if (res.error) {
                res = await supabaseClient.auth.signUp({ email, password });
            }

            if (res.error) {
                errEl.textContent = res.error.message;
                errEl.classList.remove('hidden');
            } else {
                currentUser = res.data.user;
                showApp();
            }
        });

        // Función para cargar las preferencias guardadas del usuario actual
        async function loadHealthPreferences() {
            if (!currentUser) return;

            const listEl = document.getElementById('health-preferences-list');
            if (!listEl) return;

            const { data, error } = await supabaseClient
                .from('profiles')
                .select('health_notes')
                .eq('id', currentUser.id)
                .single();

            if (error) {
                console.error("Error al cargar preferencias:", error);
                return;
            }

            const rawNotes = (data && data.health_notes) ? data.health_notes : '';
            const items = rawNotes
                .split(',')
                .map(s => s.trim())
                .filter(Boolean);

            if (items.length === 0) {
                listEl.innerHTML = `<p class="text-slate-400 text-center py-2">No tienes alergias o ingredientes bloqueados guardados.</p>`;
                return;
            }

            listEl.innerHTML = items.map((item, idx) => `
                <div class="p-2 bg-slate-50 rounded-xl border border-slate-100 flex justify-between items-center">
                    <span class="font-medium text-slate-700">🚫 ${item}</span>
                    <button onclick="removeHealthPreference(${idx})" class="text-rose-500 hover:text-rose-700 font-bold px-2 py-1 text-xs transition">
                        ✕ Eliminar
                    </button>
                </div>
            `).join('');
        }

        async function removeHealthPreference(indexToRemove) {
            if (!currentUser) return;
            if (!confirm("¿Estás seguro de eliminar este elemento de tus restricciones?")) return;

            const { data, error: fetchError } = await supabaseClient
                .from('profiles')
                .select('health_notes')
                .eq('id', currentUser.id)
                .single();

            if (fetchError) {
                alert("No se pudo leer el perfil: " + fetchError.message);
                return;
            }

            const items = ((data && data.health_notes) || '')
                .split(',')
                .map(s => s.trim())
                .filter(Boolean);

            items.splice(indexToRemove, 1);
            const updatedNotes = items.join(', ');

            const { error } = await supabaseClient
                .from('profiles')
                .update({ health_notes: updatedNotes })
                .eq('id', currentUser.id);

            if (!error) {
                const notesInput = document.getElementById('health-notes');
                if (notesInput) notesInput.value = updatedNotes;
                if (typeof userHealthProfile === 'object' && userHealthProfile) {
                    userHealthProfile.notes = updatedNotes;
                }
                loadHealthPreferences();
            } else {
                alert("No se pudo eliminar el elemento: " + error.message);
            }
        }

        async function showApp() {
            document.getElementById('auth-container').classList.add('hidden');
            document.getElementById('app-container').classList.remove('hidden');

            const { data } = await supabaseClient.from('profiles').select('*').eq('id', currentUser.id).single();
            if (data) {
                window.isUserPro = data.is_pro || false;

                const badge = document.getElementById('status-badge');
                if (data.is_pro) {
                    badge.textContent = "Plan PRO: Escaneos Ilimitados";
                } else {
                    badge.textContent = `Escaneos de hoy: ${3 - (data.scans_today || 0)} restantes`;
                }

                setupHealthProfileUI(data);

                if (typeof loadHealthPreferences === 'function') {
                    loadHealthPreferences();
                }

                if (window.isUserPro) {
                    loadScanHistory();
                }
            }

            updateAccountInfoUI();
        }

        async function logout() {
            await supabaseClient.auth.signOut();
            window.location.reload();
        }

        // Control de selección de modo (Restringido para usuarios gratuitos)
        function setScanMode(mode) {
            if (mode === 'dish' && !window.isUserPro) {
                document.getElementById('paywall-modal').classList.remove('hidden');
                return;
            }

            currentScanMode = mode;
            const btnProd = document.getElementById('mode-product');
            const btnDish = document.getElementById('mode-dish');
            const dishNameContainer = document.getElementById('dish-name-container');

            if (mode === 'product') {
                btnProd.className = "flex-1 py-2 rounded-lg bg-white text-emerald-600 shadow-sm transition";
                btnDish.className = "flex-1 py-2 rounded-lg text-slate-500 transition";
                if (dishNameContainer) dishNameContainer.classList.add('hidden');
            } else {
                btnDish.className = "flex-1 py-2 rounded-lg bg-white text-emerald-600 shadow-sm transition";
                btnProd.className = "flex-1 py-2 rounded-lg text-slate-500 transition";
                if (dishNameContainer) dishNameContainer.classList.remove('hidden');
            }
        }

        // Funciones del Modo Versus
        function toggleVersusMode() {
            if (!window.isUserPro) {
                document.getElementById('paywall-modal').classList.remove('hidden');
                return;
            }
            const container = document.getElementById('versus-container');
            container.classList.toggle('hidden');
        }

        function compressImageFile(file, maxWidth = 1024, quality = 0.75) {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => {
                    const img = new Image();
                    img.onload = () => {
                        let width = img.width;
                        let height = img.height;

                        if (width > maxWidth) {
                            height = Math.round((height * maxWidth) / width);
                            width = maxWidth;
                        }

                        const canvas = document.createElement('canvas');
                        canvas.width = width;
                        canvas.height = height;
                        const ctx = canvas.getContext('2d');
                        ctx.drawImage(img, 0, 0, width, height);

                        const dataUrl = canvas.toDataURL('image/jpeg', quality);
                        resolve({
                            dataUrl,
                            base64: dataUrl.split(',')[1],
                            mime: 'image/jpeg'
                        });
                    };
                    img.onerror = () => reject(new Error("No se pudo procesar la imagen."));
                    img.src = reader.result;
                };
                reader.onerror = () => reject(new Error("No se pudo leer el archivo."));
                reader.readAsDataURL(file);
            });
        }

        async function handleVersusImage(slot, event) {
            const file = event.target.files[0];
            if (!file) return;

            try {
                const compressed = await compressImageFile(file);

                if (slot === 1) {
                    imageVersus1 = { base64: compressed.base64, mime: compressed.mime };
                    const p1 = document.getElementById('preview-v1');
                    p1.src = compressed.dataUrl;
                    p1.classList.remove('hidden');
                    document.getElementById('label-v1').classList.add('hidden');
                } else {
                    imageVersus2 = { base64: compressed.base64, mime: compressed.mime };
                    const p2 = document.getElementById('preview-v2');
                    p2.src = compressed.dataUrl;
                    p2.classList.remove('hidden');
                    document.getElementById('label-v2').classList.add('hidden');
                }

                if (imageVersus1 && imageVersus2) {
                    const btn = document.getElementById('btn-run-versus');
                    btn.disabled = false;
                    btn.className = "w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-xl transition text-xs shadow-md cursor-pointer";
                }
            } catch (err) {
                alert(err.message);
            }
        }

        async function runVersusComparison() {
            if (!imageVersus1 || !imageVersus2) return;

            document.getElementById('loading').classList.remove('hidden');
            document.getElementById('versus-result-box').classList.add('hidden');

            const session = (await supabaseClient.auth.getSession()).data.session;
            const token = session?.access_token;

            try {
                const response = await fetch('/api/compare', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        image1Base64: imageVersus1.base64,
                        mimeType1: imageVersus1.mime,
                        image2Base64: imageVersus2.base64,
                        mimeType2: imageVersus2.mime,
                        healthProfile: userHealthProfile
                    })
                });

                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Error en la comparación');

                const c = data.comparison;
                document.getElementById('vs-winner-name').textContent = c.winner;
                document.getElementById('vs-winner-reason').textContent = c.reason;

                document.getElementById('vs-p1-name').textContent = c.product1.name;
                document.getElementById('vs-p1-score').innerHTML = `Puntuación: <span class="px-2 py-0.5 rounded text-white ${c.product1.scoreBg}">${c.product1.score}/100</span>`;

                document.getElementById('vs-p2-name').textContent = c.product2.name;
                document.getElementById('vs-p2-score').innerHTML = `Puntuación: <span class="px-2 py-0.5 rounded text-white ${c.product2.scoreBg}">${c.product2.score}/100</span>`;

                document.getElementById('vs-summary').textContent = c.summary;
                document.getElementById('versus-result-box').classList.remove('hidden');
                document.getElementById('versus-container').classList.add('hidden');
                
                loadScanHistory();
            } catch (err) {
                alert("Error: " + err.message);
            } finally {
                document.getElementById('loading').classList.add('hidden');
            }
        }

        function triggerCamera() {
            document.getElementById('camera-input').click();
        }

        function triggerGallery() {
            document.getElementById('file-input').click();
        }

        let pendingDishCompressed = null;

        async function handleImage(event) {
            const file = event.target.files[0];
            if (!file) return;

            try {
                const compressed = await compressImageFile(file, 1024, 0.75);
                event.target.value = '';

                if (currentScanMode === 'dish') {
                    const prefilledName = (document.getElementById('dish-name-input')?.value || '').trim();
                    if (prefilledName) {
                        await executeImageAnalysis(compressed, prefilledName);
                    } else {
                        pendingDishCompressed = compressed;
                        document.getElementById('dish-modal-preview').src = compressed.dataUrl;
                        document.getElementById('dish-modal-input').value = '';
                        document.getElementById('dish-prompt-modal').classList.remove('hidden');
                        setTimeout(() => document.getElementById('dish-modal-input').focus(), 100);
                    }
                    return;
                }

                await executeImageAnalysis(compressed, '');
            } catch (err) {
                alert("Error: " + err.message);
            }
        }

        async function confirmDishAnalysis() {
            if (!pendingDishCompressed) return;
            const dishName = (document.getElementById('dish-modal-input').value || '').trim();
            const compressed = pendingDishCompressed;
            pendingDishCompressed = null;
            document.getElementById('dish-prompt-modal').classList.add('hidden');
            await executeImageAnalysis(compressed, dishName);
        }

        function cancelDishAnalysis() {
            pendingDishCompressed = null;
            document.getElementById('dish-prompt-modal').classList.add('hidden');
        }

        async function executeImageAnalysis(compressed, dishName = '') {
            document.getElementById('loading').classList.remove('hidden');
            document.getElementById('result-box').classList.add('hidden');
            document.getElementById('res-img').src = compressed.dataUrl;

            try {
                const session = (await supabaseClient.auth.getSession()).data.session;
                const token = session?.access_token;

                const response = await fetch('/api/analyze', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        imageBase64: compressed.base64,
                        mimeType: compressed.mime,
                        healthProfile: (window.isUserPro || false) ? userHealthProfile : null,
                        scanMode: currentScanMode,
                        dishName: currentScanMode === 'dish' ? dishName : ''
                    })
                });

                const data = await response.json();

                if (response.status === 429) {
                    document.getElementById('paywall-modal').classList.remove('hidden');
                    return;
                }

                if (!response.ok) throw new Error(data.error || 'Error al analizar');

                renderAnalysis(data.analysis, compressed.dataUrl);

                if (currentScanMode === 'dish' && document.getElementById('dish-name-input')) {
                    document.getElementById('dish-name-input').value = '';
                }

                if (!data.is_pro) {
                    document.getElementById('status-badge').textContent = `Escaneos de hoy: ${3 - data.scans_today} restantes`;
                } else {
                    loadScanHistory();
                }
            } catch (err) {
                alert("Error: " + err.message);
            } finally {
                document.getElementById('loading').classList.add('hidden');
            }
        }

        function renderAnalysis(a, imgSrc) {
            if (imgSrc) {
                document.getElementById('res-img').src = imgSrc;
            } else {
                document.getElementById('res-img').src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23cbd5e1'%3E%3Cpath d='M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z'/%3E%3C/svg%3E";
            }

            document.getElementById('res-name').textContent = a.product_name || a.name;
            
            const catEl = document.getElementById('res-category');
            const categoryText = a.category || '';
            const categoryClass = a.category_class || a.categoryClass || 'bg-slate-100 text-slate-800';
            catEl.textContent = categoryText;
            catEl.className = `text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${categoryClass}`;

            const scoreBadge = document.getElementById('res-score-badge');
            const scoreVal = a.score;
            const scoreBg = a.score_bg || a.scoreBg || (scoreVal > 70 ? 'bg-emerald-500' : scoreVal > 40 ? 'bg-amber-500' : 'bg-rose-500');
            scoreBadge.textContent = `${scoreVal}/100`;
            scoreBadge.className = `px-3 py-1 rounded-xl text-white font-bold text-sm ${scoreBg}`;

            document.getElementById('seals-container').innerHTML = (a.seals || []).map(s => `<span class="bg-red-50 text-red-700 border border-red-200 text-[10px] font-bold px-2 py-0.5 rounded">${s}</span>`).join('');
            document.getElementById('harmful-list').innerHTML = (a.harmful || []).map(h => `<li>• <b>${h.name}:</b> ${h.damage}</li>`).join('');
            document.getElementById('benefits-list').innerHTML = (a.benefits || []).map(b => `<li>• ${b.text}</li>`).join('');
            
            // Renderizar alternativas saludables si existen (PRO)
            const altSection = document.getElementById('alternatives-section');
            const altList = document.getElementById('alternatives-list');
            if (a.alternatives && a.alternatives.length > 0) {
                altList.innerHTML = a.alternatives.map(alt => `<li>• <b>${alt.name}:</b> ${alt.reason}</li>`).join('');
                altSection.classList.remove('hidden');
            } else {
                altSection.classList.add('hidden');
            }

            document.getElementById('res-summary').textContent = a.summary;
            document.getElementById('result-box').classList.remove('hidden');

            document.getElementById('result-box').scrollIntoView({ behavior: 'smooth' });
        }

        function subscribePRO() {
            window.location.href = STRIPE_LINK;
        }

        async function openStripePortal() {
            const session = (await supabaseClient.auth.getSession()).data.session;
            if (!session) {
                alert("Por favor inicia sesión de nuevo.");
                return;
            }

            const response = await fetch('/api/create-portal-session', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${session.access_token}`
                }
            });

            const data = await response.json();
            if (data.url) {
                window.location.href = data.url;
            } else {
                alert(data.error || 'No se pudo abrir el portal de gestión.');
            }
        }

        function closePaywall() {
            document.getElementById('paywall-modal').classList.add('hidden');
        }

        // ==========================================
        // PERFIL DE SALUD (PRO)
        // ==========================================
        function setupHealthProfileUI(profile) {
            const lockedBox = document.getElementById('health-pro-locked');
            const proForm = document.getElementById('health-pro-form');
            const stripeSection = document.getElementById('stripe-manage-section');

            if (profile && profile.is_pro) {
                lockedBox.classList.add('hidden');
                proForm.classList.remove('hidden');
                if (stripeSection) stripeSection.classList.remove('hidden');

                userHealthProfile.goal = profile.health_goal || 'general';
                userHealthProfile.notes = profile.health_notes || '';

                document.getElementById('health-goal').value = userHealthProfile.goal;
                document.getElementById('health-notes').value = userHealthProfile.notes;
            } else {
                lockedBox.classList.remove('hidden');
                proForm.classList.add('hidden');
                if (stripeSection) stripeSection.classList.add('hidden');
            }
        }

        async function saveHealthProfile() {
            if (!currentUser) return;
            const btn = document.getElementById('save-health-btn');
            const msg = document.getElementById('health-save-msg');
            
            const goal = document.getElementById('health-goal').value;
            const notes = document.getElementById('health-notes').value.trim();

            btn.disabled = true;
            btn.textContent = 'Guardando...';

            const { error } = await supabaseClient
                .from('profiles')
                .update({ health_goal: goal, health_notes: notes })
                .eq('id', currentUser.id);

            btn.disabled = false;
            btn.textContent = 'Guardar preferencias de salud';

            if (!error) {
                userHealthProfile = { goal, notes };
                msg.classList.remove('hidden');
                setTimeout(() => msg.classList.add('hidden'), 2500);
                if (typeof loadHealthPreferences === 'function') {
                    loadHealthPreferences();
                }
            } else {
                alert('Error al guardar el perfil de salud.');
            }
        }

        // ==========================================
        // HISTORIAL DE ESCANEOS PRO
        // ==========================================
        async function loadScanHistory() {
            if (!currentUser || !window.isUserPro) return;

            const historySection = document.getElementById('history-section');
            const historyList = document.getElementById('history-list');
            
            historySection.classList.remove('hidden');

            const { data, error } = await supabaseClient
                .from('scan_history')
                .select('*')
                .eq('user_id', currentUser.id)
                .order('created_at', { ascending: false })
                .limit(10);

            if (error) {
                console.error('Error cargando historial:', error);
                return;
            }

            userHistoryData = data || [];

            if (userHistoryData.length === 0) {
                historyList.innerHTML = `<p class="text-slate-400 text-center py-2">Aún no tienes productos escaneados en tu historial.</p>`;
                return;
            }

            historyList.innerHTML = userHistoryData.map((item, index) => `
                <div onclick="selectHistoryItem(${index})" class="p-3 bg-slate-50 hover:bg-emerald-50 cursor-pointer rounded-xl border border-slate-100 flex justify-between items-center transition">
                    <div>
                        <span class="font-bold text-slate-800">${item.product_name}</span>
                        <p class="text-[10px] text-slate-400">${new Date(item.created_at).toLocaleDateString()} - <span class="uppercase">${item.category || ''}</span></p>
                    </div>
                    <div class="flex items-center gap-2">
                        <span class="px-2 py-1 rounded-lg text-white font-bold text-xs ${item.score > 70 ? 'bg-emerald-500' : item.score > 40 ? 'bg-amber-500' : 'bg-rose-500'}">
                            ${item.score}/100
                        </span>
                        <svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>
                    </div>
                </div>
            `).join('');
        }

        function selectHistoryItem(index) {
            const item = userHistoryData[index];
            if (!item) return;
            renderAnalysis(item, null);
        }

        let lastAnalyzedProduct = null;

        const originalRenderAnalysis = renderAnalysis;
        renderAnalysis = function(a, imgSrc) {
            originalRenderAnalysis(a, imgSrc);
            lastAnalyzedProduct = a;
            
            const logContainer = document.getElementById('log-action-container');
            if (window.isUserPro) {
                logContainer.classList.remove('hidden');
            } else {
                logContainer.classList.add('hidden');
            }
        };

        const originalShowApp = showApp;
        showApp = async function() {
            await originalShowApp();
            if (window.isUserPro) {
                loadDailyLog();
            }
        };

        async function addToDailyLog() {
            if (!currentUser || !lastAnalyzedProduct) return;

            const { error } = await supabaseClient.from('daily_log').insert({
                user_id: currentUser.id,
                product_name: lastAnalyzedProduct.product_name || lastAnalyzedProduct.name,
                category: lastAnalyzedProduct.category,
                score: lastAnalyzedProduct.score,
                seals: lastAnalyzedProduct.seals || []
            });

            if (error) {
                alert("Error al agregar al diario: " + error.message);
            } else {
                alert("¡Producto agregado a tu consumo de hoy!");
                loadDailyLog();
            }
        }

        async function loadDailyLog() {
            if (!currentUser || !window.isUserPro) return;

            const section = document.getElementById('daily-log-section');
            const listEl = document.getElementById('daily-items-list');
            section.classList.remove('hidden');

            const { data, error } = await supabaseClient
                .from('daily_log')
                .select('*')
                .eq('user_id', currentUser.id)
                .order('created_at', { ascending: false });

            if (error) {
                console.error("Error cargando diario:", error);
                return;
            }

            if (!data || data.length === 0) {
                listEl.innerHTML = `<p class="text-slate-400 text-center py-2">No tienes alimentos registrados en tu consumo de hoy.</p>`;
                return;
            }

            listEl.innerHTML = data.map(item => `
                <div class="p-2.5 bg-slate-50 rounded-xl border border-slate-100 flex justify-between items-center">
                    <div>
                        <span class="font-bold text-slate-800">${item.product_name}</span>
                        <p class="text-[10px] text-slate-400">Puntuación: ${item.score}/100</p>
                    </div>
                    <button onclick="removeDailyItem('${item.id}')" class="text-rose-500 hover:text-rose-700 font-bold px-2 py-1 text-xs">
                        ✕ Quitar
                    </button>
                </div>
            `).join('');
        }

        async function removeDailyItem(id) {
            const { error } = await supabaseClient.from('daily_log').delete().eq('id', id);
            if (!error) {
                loadDailyLog();
            } else {
                alert("No se pudo eliminar el elemento.");
            }
        }

        async function resetDailyLog() {
            if (!confirm("¿Estás seguro de reiniciar tu consumo de hoy? Se borrarán todos los elementos registrados.")) return;

            const { error } = await supabaseClient.from('daily_log').delete().eq('user_id', currentUser.id);
            if (!error) {
                loadDailyLog();
                alert("Diario reiniciado con éxito.");
            } else {
                alert("Error al reiniciar el diario.");
            }
        }

        async function generateDailyReport() {
            const session = (await supabaseClient.auth.getSession()).data.session;
            if (!session) return;

            document.getElementById('loading').classList.remove('hidden');

            try {
                const response = await fetch('/api/generate-report', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${session.access_token}`
                    }
                });

                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Error al generar reporte');

                document.getElementById('report-date').textContent = `Fecha: ${new Date().toLocaleDateString()}`;
                
                const avgBadge = document.getElementById('report-avg-badge');
                avgBadge.textContent = `${data.averageScore}/100 Promedio`;
                avgBadge.className = `px-3 py-1.5 rounded-xl text-white font-bold text-sm ${data.averageScore > 70 ? 'bg-emerald-500' : data.averageScore > 40 ? 'bg-amber-500' : 'bg-rose-500'}`;

                document.getElementById('report-diagnosis').textContent = data.aiReport.diagnosis;

                const recsContainer = document.getElementById('report-recommendations');
                recsContainer.innerHTML = data.aiReport.recommendations.map(r => `
                    <div class="bg-indigo-50/40 p-2.5 rounded-lg border border-indigo-100">
                        <strong class="text-indigo-900 block mb-0.5">• ${r.title}</strong>
                        <span class="text-slate-600">${r.detail}</span>
                    </div>
                `).join('');

                const itemsList = document.getElementById('report-items-list');
                itemsList.innerHTML = data.items.map(i => `<li>• ${i.product_name} (${i.score}/100)</li>`).join('');

                document.getElementById('pdf-report-modal').classList.remove('hidden');
            } catch (err) {
                alert("Error: " + err.message);
            } finally {
                document.getElementById('loading').classList.add('hidden');
            }
        }

        function closeReportModal() {
            document.getElementById('pdf-report-modal').classList.add('hidden');
        }

        function downloadPDF() {
            const element = document.getElementById('report-content-printable');
            
            if (!element) {
                alert("No se encontró el contenido del reporte.");
                return;
            }

            const clone = element.cloneNode(true);
            const container = document.createElement('div');
            container.style.position = 'absolute';
            container.style.left = '-9999px';
            container.style.top = '0';
            container.style.width = '700px';
            container.style.backgroundColor = '#ffffff';
            container.style.padding = '20px';
            container.appendChild(clone);
            document.body.appendChild(container);

            const opt = {
                margin:       10,
                filename:     `NutriScan_Reporte_${new Date().toISOString().split('T')[0]}.pdf`,
                image:        { type: 'jpeg', quality: 0.98 },
                html2canvas:  { 
                    scale: 2, 
                    useCORS: true,
                    logging: false,
                    letterRendering: true
                },
                jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
            };

            html2pdf().from(container).set(opt).save().then(() => {
                document.body.removeChild(container);
            }).catch(err => {
                console.error("Error al generar PDF:", err);
                if (document.body.contains(container)) {
                    document.body.removeChild(container);
                }
                alert("Hubo un error al generar el PDF.");
            });
        }

        // ==========================================
        // MI CUENTA: VER CORREO, CONTRASEÑA Y ELIMINAR
        // ==========================================
        function toggleCollapsibleSection(bodyId, iconId, btnEl) {
            const bodyEl = document.getElementById(bodyId);
            const iconEl = document.getElementById(iconId);
            if (!bodyEl) return;

            const isHidden = bodyEl.classList.contains('hidden');
            if (isHidden) {
                bodyEl.classList.remove('hidden');
                if (iconEl) iconEl.style.transform = 'rotate(180deg)';
                if (btnEl) btnEl.setAttribute('aria-expanded', 'true');
            } else {
                bodyEl.classList.add('hidden');
                if (iconEl) iconEl.style.transform = 'rotate(0deg)';
                if (btnEl) btnEl.setAttribute('aria-expanded', 'false');
            }
        }

        function toggleAccountSection() {
            const btnEl = document.querySelector('[aria-controls="account-settings-body"]');
            toggleCollapsibleSection('account-settings-body', 'account-toggle-icon', btnEl);
        }

        function updateAccountInfoUI() {
            const emailEl = document.getElementById('account-email-display');
            const badgeEl = document.getElementById('account-plan-badge');
            if (emailEl) {
                emailEl.textContent = (currentUser && currentUser.email) ? currentUser.email : 'No disponible';
            }
            if (badgeEl) {
                if (window.isUserPro) {
                    badgeEl.textContent = 'PRO';
                    badgeEl.className = 'text-[10px] uppercase tracking-wider bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-semibold';
                } else {
                    badgeEl.textContent = 'FREE';
                    badgeEl.className = 'text-[10px] uppercase tracking-wider bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-semibold';
                }
            }
        }

        function togglePasswordVisibility() {
            const newInput = document.getElementById('new-password-input');
            const confirmInput = document.getElementById('confirm-password-input');
            const btn = document.getElementById('toggle-password-visibility-btn');
            if (!newInput || !confirmInput) return;

            const showText = newInput.type === 'password';
            const nextType = showText ? 'text' : 'password';
            newInput.type = nextType;
            confirmInput.type = nextType;

            if (btn) {
                btn.textContent = showText ? '🙈 Ocultar contraseñas' : '👁️ Mostrar contraseñas';
            }
        }

        function checkPasswordMatchLive() {
            const newInput = document.getElementById('new-password-input');
            const confirmInput = document.getElementById('confirm-password-input');
            const statusEl = document.getElementById('password-match-status');
            if (!newInput || !confirmInput || !statusEl) return;

            const v1 = newInput.value;
            const v2 = confirmInput.value;

            if (!v1 && !v2) {
                statusEl.classList.add('hidden');
                statusEl.textContent = '';
                return;
            }

            statusEl.classList.remove('hidden', 'text-emerald-600', 'text-rose-600');
            if (!v2) {
                statusEl.textContent = 'Escribe la misma contraseña en ambos campos para confirmar.';
                statusEl.classList.add('text-slate-500');
                return;
            }

            if (v1 === v2) {
                statusEl.textContent = '✓ Las contraseñas coinciden.';
                statusEl.classList.add('text-emerald-600');
            } else {
                statusEl.textContent = '✕ Las contraseñas aún no coinciden.';
                statusEl.classList.add('text-rose-600');
            }
        }

        async function handleChangePassword(event) {
            event.preventDefault();
            const newPass = document.getElementById('new-password-input').value;
            const confirmPass = document.getElementById('confirm-password-input').value;
            const feedbackEl = document.getElementById('password-feedback');
            const btn = document.getElementById('change-password-btn');

            feedbackEl.classList.remove('hidden', 'text-emerald-600', 'text-rose-600');

            if (newPass.length < 6) {
                feedbackEl.textContent = 'La contraseña debe tener al menos 6 caracteres.';
                feedbackEl.classList.add('text-rose-600');
                return;
            }

            if (newPass !== confirmPass) {
                feedbackEl.textContent = 'Las contraseñas no coinciden.';
                feedbackEl.classList.add('text-rose-600');
                return;
            }

            btn.disabled = true;
            btn.textContent = 'Actualizando...';

            try {
                const { error } = await supabaseClient.auth.updateUser({ password: newPass });
                if (error) throw error;

                document.getElementById('new-password-input').value = '';
                document.getElementById('confirm-password-input').value = '';
                checkPasswordMatchLive();
                feedbackEl.textContent = '¡Contraseña actualizada con éxito!';
                feedbackEl.classList.add('text-emerald-600');
            } catch (err) {
                feedbackEl.textContent = 'Error al cambiar contraseña: ' + err.message;
                feedbackEl.classList.add('text-rose-600');
            } finally {
                btn.disabled = false;
                btn.textContent = 'Actualizar contraseña';
            }
        }

        function openDeleteAccountModal() {
            document.getElementById('delete-confirm-input').value = '';
            document.getElementById('delete-account-modal').classList.remove('hidden');
        }

        function closeDeleteAccountModal() {
            document.getElementById('delete-account-modal').classList.add('hidden');
        }

        async function confirmDeleteAccount() {
            const inputVal = (document.getElementById('delete-confirm-input').value || '').trim();
            if (inputVal !== 'ELIMINAR') {
                alert('Escribe ELIMINAR en mayúsculas para confirmar.');
                return;
            }

            const btn = document.getElementById('confirm-delete-account-btn');
            btn.disabled = true;
            btn.textContent = 'Eliminando...';

            try {
                const session = (await supabaseClient.auth.getSession()).data.session;
                const token = session?.access_token;

                const response = await fetch('/api/delete-account', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (!response.ok && response.status !== 404) {
                    const errData = await response.json().catch(() => ({}));
                    throw new Error(errData.error || 'No se pudo completar la eliminación de la cuenta.');
                }

                if (response.status === 404 && currentUser) {
                    await supabaseClient.from('daily_log').delete().eq('user_id', currentUser.id);
                    await supabaseClient.from('scan_history').delete().eq('user_id', currentUser.id);
                    await supabaseClient.from('profiles').delete().eq('id', currentUser.id);
                }

                await supabaseClient.auth.signOut();
                alert('Tu cuenta y datos asociados han sido eliminados.');
                window.location.reload();
            } catch (err) {
                alert('Error: ' + err.message);
                btn.disabled = false;
                btn.textContent = 'Confirmar eliminación';
            }
        }

        // ==========================================
        // REPORTAR PROBLEMA O SUGERENCIA DE MEJORA
        // ==========================================
        async function handleFeedbackSubmit(event) {
            event.preventDefault();
            const typeEl = document.getElementById('feedback-type');
            const msgEl = document.getElementById('feedback-message');
            const btn = document.getElementById('submit-feedback-btn');
            const statusEl = document.getElementById('feedback-status');

            if (!typeEl || !msgEl || !statusEl) return;

            const feedbackType = typeEl.value;
            const message = msgEl.value.trim();

            statusEl.classList.remove('hidden', 'text-emerald-600', 'text-rose-600');

            if (message.length < 10) {
                statusEl.textContent = 'Escribe al menos 10 caracteres para dar más contexto.';
                statusEl.classList.add('text-rose-600');
                return;
            }

            if (btn) {
                btn.disabled = true;
                btn.textContent = 'Enviando...';
            }

            try {
                const session = (await supabaseClient.auth.getSession()).data.session;
                const token = session?.access_token;

                const response = await fetch('/api/feedback', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
                    },
                    body: JSON.stringify({
                        type: feedbackType,
                        message,
                        email: currentUser?.email || null,
                        userId: currentUser?.id || null
                    })
                });

                const data = await response.json().catch(() => ({}));
                if (!response.ok) {
                    throw new Error(data.error || 'No se pudo enviar el correo directamente.');
                }

                msgEl.value = '';
                statusEl.textContent = feedbackType === 'bug'
                    ? '¡Gracias! Tu reporte de problema fue enviado directamente al correo.'
                    : '¡Gracias! Tu sugerencia de mejora fue enviada directamente al correo.';
                statusEl.classList.add('text-emerald-600');
            } catch (err) {
                statusEl.textContent = 'Error al enviar al correo: ' + err.message;
                statusEl.classList.add('text-rose-600');
            } finally {
                if (btn) {
                    btn.disabled = false;
                    btn.textContent = 'Enviar mensaje';
                }
            }
        }
    </script>
</body>
</html>
