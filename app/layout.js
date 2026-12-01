import "./globals.css";

export const metadata = {
  title: "TabNews — Em Construção",
  description: "Conteúdos para quem trabalha com Programação e Tecnologia.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
