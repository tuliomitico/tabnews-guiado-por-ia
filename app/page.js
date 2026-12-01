import { Suspense } from "react";
import ConfettiCelebration from "./components/ConfettiCelebration";
import styles from "./page.module.css";

export const revalidate = 60;

const TABNEWS_CONTENTS_API_URL =
  "https://www.tabnews.com.br/api/v1/contents?strategy=new&page=1&per_page=1";
const TABNEWS_OFFICIAL_URL = "https://www.tabnews.com.br";
const FETCH_TIMEOUT_MS = 5000;

const numberFormatter = new Intl.NumberFormat("pt-BR");

async function fetchTotalPublishedContents() {
  try {
    const response = await fetch(TABNEWS_CONTENTS_API_URL, {
      next: { revalidate },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });

    const totalRowsHeader = response.ok
      ? response.headers.get("x-pagination-total-rows")
      : null;

    await response.body?.cancel();

    if (!totalRowsHeader) {
      return null;
    }

    const parsedTotal = Number.parseInt(totalRowsHeader, 10);
    return Number.isFinite(parsedTotal) ? parsedTotal : null;
  } catch {
    return null;
  }
}

async function PublishedContentsCount() {
  const totalPublishedContents = await fetchTotalPublishedContents();
  const formattedTotal =
    totalPublishedContents !== null
      ? numberFormatter.format(totalPublishedContents)
      : "Indisponível no momento";

  return <strong className={styles.metricValue}>{formattedTotal}</strong>;
}

function PublishedContentsFallback() {
  return (
    <strong
      className={`${styles.metricValue} ${styles.metricFallback}`}
      aria-busy="true"
    >
      Carregando...
    </strong>
  );
}

export default function HomePage() {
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
          <Suspense fallback={<PublishedContentsFallback />}>
            <PublishedContentsCount />
          </Suspense>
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
