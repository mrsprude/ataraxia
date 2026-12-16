/** @type {import('next').NextConfig} */
const nextConfig = {
  // Só no desenvolvimento: encaminha /api/* para o servidor Python local
  // (python3 dev_api.py). Em produção a Vercel serve os arquivos de api/ diretamente.
  async rewrites() {
    if (process.env.NODE_ENV === "production") return [];
    return [{ source: "/api/:caminho*", destination: "http://127.0.0.1:8000/api/:caminho*" }];
  },
};
export default nextConfig;
