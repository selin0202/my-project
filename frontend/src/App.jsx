import React, { useState } from 'react';
import axios from 'axios';
import UrlForm from './components/UrlForm';
import ProductPreview from './components/ProductPreview';
import DownloadButton from './components/DownloadButton';

const STEPS = {
  IDLE: 'idle',
  CRAWLING: 'crawling',
  GENERATING: 'generating',
  DONE: 'done',
  ERROR: 'error',
};

export default function App() {
  const [step, setStep] = useState(STEPS.IDLE);
  const [product, setProduct] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const handleProcess = async (url) => {
    setStep(STEPS.CRAWLING);
    setProduct(null);
    setErrorMsg('');

    try {
      setStep(STEPS.CRAWLING);
      const crawlRes = await axios.post('/api/crawl', { url });
      const crawledData = crawlRes.data.data;

      setStep(STEPS.GENERATING);
      const copyRes = await axios.post('/api/generate-copy', { productData: crawledData });
      const aiData = copyRes.data.data;

      const merged = { ...crawledData, ...aiData };
      setProduct(merged);
      setStep(STEPS.DONE);
    } catch (err) {
      const msg = err.response?.data?.error || err.message || '알 수 없는 오류가 발생했습니다.';
      setErrorMsg(msg);
      setStep(STEPS.ERROR);
    }
  };

  const isLoading = step === STEPS.CRAWLING || step === STEPS.GENERATING;

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div style={styles.headerInner}>
          <h1 style={styles.logo}>원클릭 스마트스토어 등록</h1>
          <p style={styles.subtitle}>도매 URL 하나로 AI가 자동 작성 → 네이버 대량등록 엑셀 즉시 다운로드</p>
        </div>
      </header>

      <main style={styles.main}>
        <div style={styles.container}>
          <section style={styles.card}>
            <UrlForm onProcess={handleProcess} loading={isLoading} />

            {isLoading && (
              <div style={styles.progressBox}>
                <div style={styles.spinner} />
                <span style={styles.progressText}>
                  {step === STEPS.CRAWLING ? '상품 정보 수집 중...' : 'AI가 카피 작성 중...'}
                </span>
                <p style={styles.progressSub}>
                  {step === STEPS.GENERATING && 'Claude AI가 최적화된 상품명, 설명, 키워드를 작성하고 있습니다.'}
                </p>
              </div>
            )}

            {step === STEPS.ERROR && (
              <div style={styles.errorBox}>
                <strong>오류 발생</strong>
                <p>{errorMsg}</p>
              </div>
            )}
          </section>

          {step === STEPS.DONE && product && (
            <>
              <ProductPreview product={product} />
              <DownloadButton products={[product]} />
            </>
          )}
        </div>
      </main>

      <footer style={styles.footer}>
        <p>Powered by Claude AI · 네이버 스마트스토어 대량등록 포맷 지원</p>
      </footer>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    background: '#f0f4f8',
  },
  header: {
    background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
    color: '#fff',
    padding: '40px 20px',
  },
  headerInner: {
    maxWidth: '900px',
    margin: '0 auto',
    textAlign: 'center',
  },
  logo: {
    fontSize: '28px',
    fontWeight: '800',
    marginBottom: '8px',
  },
  subtitle: {
    fontSize: '15px',
    opacity: 0.85,
  },
  main: {
    flex: 1,
    padding: '32px 20px',
  },
  container: {
    maxWidth: '900px',
    margin: '0 auto',
  },
  card: {
    background: '#fff',
    borderRadius: '16px',
    padding: '32px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
  },
  progressBox: {
    marginTop: '24px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '12px',
    padding: '24px',
    background: '#f7f7ff',
    borderRadius: '12px',
  },
  spinner: {
    width: '36px',
    height: '36px',
    border: '4px solid #e0e7ff',
    borderTop: '4px solid #6366f1',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
  },
  progressText: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#4f46e5',
  },
  progressSub: {
    fontSize: '13px',
    color: '#718096',
    textAlign: 'center',
  },
  errorBox: {
    marginTop: '20px',
    padding: '16px 20px',
    background: '#fff5f5',
    border: '1px solid #fed7d7',
    borderRadius: '10px',
    color: '#c53030',
  },
  footer: {
    textAlign: 'center',
    padding: '20px',
    fontSize: '13px',
    color: '#a0aec0',
  },
};
