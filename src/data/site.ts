export const site = {
  name: 'David González',
  domain: 'dazalez.dev',
  github: 'https://github.com/dazalez',
  // Correo público de contacto. Sin él, `npm run build` falla a propósito.
  email: 'contacto@dazalez.dev',
};

if (import.meta.env.PROD && !site.email) {
  throw new Error('Falta el correo de contacto: rellena `email` en src/data/site.ts');
}
