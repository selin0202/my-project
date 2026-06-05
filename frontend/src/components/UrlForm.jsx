import React, { useState } from 'react';

export default function UrlForm({ onProcess, loading }) {
  const [url, setUrl] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!url.trim()) return;
    onProcess(url.trim());
  };

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      <div style={styles.inputRow}>
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="도매 사이트 상품 URL을 붙여넣으세요 (예: https://www.도매꾹.co.kr/...)"
          style={styles.input}
          disabled={loading}
          required
        />
        <button type="submit" style={styles.button} disabled={loading || !url.trim()}>
          {loading ? '처리 중...' : '원클릭 등록 시작'}
        </button>
      </div>
      <p style={styles.hint}>
        지원: 일반 쇼핑몰, 도매꾹, AliExpress, 1688 등 대부분의 도매 사이트
      </p>
    </form>
  );
}

const styles = {
  form: {
    width: '100%',
  },
  inputRow: {
    display: 'flex',
    gap: '12px',
    width: '100%',
  },
  input: {
    flex: 1,
    padding: '14px 18px',
    fontSize: '15px',
    border: '2px solid #e2e8f0',
    borderRadius: '10px',
    outline: 'none',
    transition: 'border-color 0.2s',
    background: '#fff',
  },
  button: {
    padding: '14px 28px',
    fontSize: '15px',
    fontWeight: '700',
    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    color: '#fff',
    border: 'none',
    borderRadius: '10px',
    whiteSpace: 'nowrap',
    transition: 'opacity 0.2s, transform 0.1s',
  },
  hint: {
    marginTop: '8px',
    fontSize: '13px',
    color: '#718096',
  },
};
