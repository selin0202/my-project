import React, { useState } from 'react';
import axios from 'axios';

export default function DownloadButton({ products }) {
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    if (!products || products.length === 0) return;
    setDownloading(true);

    try {
      const response = await axios.post(
        '/api/download-excel',
        { products },
        { responseType: 'blob' }
      );

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', '네이버_대량등록.xlsx');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert('엑셀 다운로드에 실패했습니다. 다시 시도해주세요.');
      console.error(err);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div style={styles.wrapper}>
      <button onClick={handleDownload} disabled={downloading || !products?.length} style={styles.button}>
        {downloading ? (
          <>잠시만 기다려주세요...</>
        ) : (
          <>네이버 대량등록 엑셀 다운로드 ({products?.length || 0}개 상품)</>
        )}
      </button>
      <p style={styles.hint}>
        다운로드 후 네이버 스마트스토어 → 상품관리 → 상품 일괄등록에서 파일을 업로드하세요.
      </p>
    </div>
  );
}

const styles = {
  wrapper: {
    textAlign: 'center',
    marginTop: '24px',
  },
  button: {
    padding: '16px 40px',
    fontSize: '16px',
    fontWeight: '700',
    background: 'linear-gradient(135deg, #059669, #10b981)',
    color: '#fff',
    border: 'none',
    borderRadius: '12px',
    boxShadow: '0 4px 14px rgba(16, 185, 129, 0.4)',
    transition: 'opacity 0.2s, transform 0.1s',
  },
  hint: {
    marginTop: '10px',
    fontSize: '13px',
    color: '#718096',
  },
};
