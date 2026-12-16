/**
 * Determina si el acceso a VICE Admin Studio (`/admin`) está permitido en el entorno actual.
 *
 * En desarrollo (`import.meta.env.DEV === true`), el panel demo local permanece operativo
 * para administrar el catálogo en navegador (`vice_admin_catalog_v1`).
 * En producción (`isDevEnvironment === false`), el acceso queda bloqueado hasta contar
 * con autenticación y autorización reales en servidor (Better Auth + RBAC en Hito 2.0).
 */
export function canAccessAdminStudio(isDevEnvironment: boolean): boolean {
  return isDevEnvironment === true;
}
