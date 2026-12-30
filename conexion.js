// Conexión con la base de datos. Se rellena UNA vez. Las tres son claves PÚBLICAS: pueden verse sin peligro.
// Nunca pegues aquí la clave «secret» ni «service_role» de Supabase, ni la clave secreta de Turnstile.
window.CONEXION = {
  url: 'https://lpkczugqakdnevpplvzd.supabase.co',            // Project Settings > API: https://xxxxxxxx.supabase.co
  clavePublica: 'sb_publishable_FY_OmL6PvCveCeyO_fM59w_UYzyaaAl',     // Project Settings > API Keys: «publishable» (sb_publishable_…)
  turnstile: '0x4AAAAAAHKKtiZSCjpPnVG6' // Cloudflare > Turnstile > tu widget > Site Key
};
