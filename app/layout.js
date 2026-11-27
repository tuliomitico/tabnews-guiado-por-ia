export const metadata = {
  title: "TabNews",
  description: "Conteúdos para quem trabalha com Programação e Tecnologia.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
