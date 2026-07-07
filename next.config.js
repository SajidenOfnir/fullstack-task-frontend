/** @type {import('next').NextConfig} */
const nextConfig = {
  // @hello-pangea/dnd has known double-invoke quirks under React StrictMode
  // in dev; disabling it is a deliberate call to keep drag-and-drop reliable.
  reactStrictMode: false,
};

module.exports = nextConfig;
