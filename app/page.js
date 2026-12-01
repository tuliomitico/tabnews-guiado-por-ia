import ConfettiCelebration from "./components/ConfettiCelebration";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";

const TABNEWS_CONTENTS_API_URL =
  "https://www.tabnews.com.br/api/v1/contents?strategy=new&page=1&per_page=1";
const TABNEWS_OFFICIAL_URL = "https://www.tabnews.com.br";

async function fetchTotalPublishedContents() {
  try {
    const response = await fetch(TABNEWS_CONTENTS_API_URL, {
      cache: "no-store",
    });

    if (!response.ok) {
      return null;
    }

    const totalRowsHeader = response.headers.get("x-pagination-total-rows");
    if (!totalRowsHeader) {
      return null;
    }

    const parsedTotal = Number.parseInt(totalRowsHeader, 10);
    return Number.isFinite(parsedTotal) ? parsedTotal : null;
  } catch {
    return null;
  }
}

export default async function HomePage() {
  const totalPublishedContents = await fetchTotalPublishedContents();
  const formattedTotal =
    totalPublishedContents !== null
      ? new Intl.NumberFormat("pt-BR").format(totalPublishedContents)
      : "Indisponível no momento";

  return (
    <main className={styles.container}>
      <ConfettiCelebration />

      <section className={styles.card}>
        <span className={styles.badge}>Em Construção</span>

        <h1 className={styles.title}>TabNews</h1>

        <p className={styles.description}>
          Estamos neste exato momento reconstruindo o TabNews, um lugar na
          internet para quem trabalha com tecnologia e precisa consumir
          conteúdos com valor concreto
        </p>

        <div className={styles.metricBox}>
          <span className={styles.metricLabel}>
            Total de conteúdos publicados no TabNews
          </span>
          <strong className={styles.metricValue}>{formattedTotal}</strong>
        </div>

        <a
          href={TABNEWS_OFFICIAL_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.link}
        >
          Acessar o site oficial do TabNews
        </a>
      </section>
    </main>
  );
}
