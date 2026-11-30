export const USER_ROLES = ['admin', 'cliente', 'externo'];

export const ADMIN_ROUTES = [
  '/locales',
  '/personal',
  '/eventos',
  '/cotizaciones',
  '/mis-cotizaciones',
  '/aprobar-pagos',
  '/inventario',
  '/vehiculos',
  '/servicios',
];

export const CLIENTE_ROUTES = [
  '/locales',
  '/cotizaciones',
  '/mis-cotizaciones',
  '/eventos',
  '/servicios',
];

export const EXTERNO_RUTES = [
  '/locales',
  '/personal',
  '/eventos',
  '/cotizaciones',
  '/mis-cotizaciones',
  '/aprobar-pagos',
  '/inventario',
  '/vehiculos',
  '/servicios',
];

export const isValidRole = (role) => USER_ROLES.includes(role);

export const isRouteAllowed = (role, route) => {
  if (route === '/' || route === '/userHome') return true;
  if (role === 'admin') return ADMIN_ROUTES.includes(route);
  if (role === 'cliente') return CLIENTE_ROUTES.includes(route);
  if (role === 'externo') return EXTERNO_RUTES.includes(route);
  return false;
};

export const getHomeRoute = (role) => (role === 'admin' ? '/' : '/userHome');