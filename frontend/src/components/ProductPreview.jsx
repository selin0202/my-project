import React from 'react';

export default function ProductPreview({ product }) {
  if (!product) return null;

  const { productName, title, description, sellingPrice, price, category, keywords, images, brand, origin } = product;

  return (
    <div style={styles.card}>
      <h2 style={styles.sectionTitle}>상품 미리보기</h2>
      <div style={styles.grid}>
        <div style={styles.imageSection}>
          {images && images.length > 0 ? (
            <div>
              <img src={images[0]} alt="대표 이미지" style={styles.mainImage} onError={(e) => { e.target.style.display = 'none'; }} />
              {images.length > 1 && (
                <div style={styles.thumbnails}>
                  {images.slice(1, 4).map((src, i) => (
                    <img key={i} src={src} alt={`추가 이미지 ${i + 1}`} style={styles.thumb} onError={(e) => { e.target.style.display = 'none'; }} />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div style={styles.noImage}>이미지 없음</div>
          )}
        </div>

        <div style={styles.infoSection}>
          <Field label="AI 최적화 상품명" value={productName || title} highlight />
          <Field label="원본 상품명" value={title} small />
          <Field label="카테고리" value={category} />
          <div style={styles.priceRow}>
            <Field label="판매가" value={sellingPrice ? `${Number(sellingPrice).toLocaleString()}원` : '-'} highlight />
            <Field label="도매가" value={price ? `${Number(price).toLocaleString()}원` : '-'} small />
          </div>
          {brand && <Field label="브랜드" value={brand} />}
          {origin && <Field label="원산지" value={origin} />}
        </div>
      </div>

      <div style={styles.descSection}>
        <div style={styles.fieldLabel}>AI 작성 상세 설명</div>
        <p style={styles.descText}>{description}</p>
      </div>

      {keywords && keywords.length > 0 && (
        <div style={styles.keywordsSection}>
          <div style={styles.fieldLabel}>검색 태그</div>
          <div style={styles.tags}>
            {keywords.map((kw, i) => (
              <span key={i} style={styles.tag}>{kw}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, value, highlight, small }) {
  if (!value) return null;
  return (
    <div style={{ marginBottom: '12px' }}>
      <div style={styles.fieldLabel}>{label}</div>
      <div style={{ fontSize: highlight ? '16px' : small ? '13px' : '14px', fontWeight: highlight ? '700' : '400', color: highlight ? '#4f46e5' : '#4a5568' }}>
        {value}
      </div>
    </div>
  );
}

const styles = {
  card: {
    background: '#fff',
    borderRadius: '16px',
    padding: '28px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
    marginTop: '24px',
  },
  sectionTitle: {
    fontSize: '18px',
    fontWeight: '700',
    marginBottom: '20px',
    color: '#1a202c',
    paddingBottom: '12px',
    borderBottom: '2px solid #e2e8f0',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: '280px 1fr',
    gap: '24px',
    marginBottom: '20px',
  },
  imageSection: {},
  mainImage: {
    width: '100%',
    borderRadius: '10px',
    objectFit: 'cover',
    maxHeight: '280px',
    border: '1px solid #e2e8f0',
  },
  thumbnails: {
    display: 'flex',
    gap: '8px',
    marginTop: '8px',
  },
  thumb: {
    width: '70px',
    height: '70px',
    objectFit: 'cover',
    borderRadius: '6px',
    border: '1px solid #e2e8f0',
  },
  noImage: {
    width: '100%',
    height: '200px',
    background: '#f7fafc',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#a0aec0',
    fontSize: '14px',
  },
  infoSection: {},
  priceRow: {
    display: 'flex',
    gap: '24px',
  },
  fieldLabel: {
    fontSize: '11px',
    fontWeight: '600',
    color: '#a0aec0',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    marginBottom: '4px',
  },
  descSection: {
    background: '#f7fafc',
    borderRadius: '10px',
    padding: '16px',
    marginBottom: '16px',
  },
  descText: {
    fontSize: '14px',
    color: '#4a5568',
    lineHeight: '1.7',
    whiteSpace: 'pre-wrap',
  },
  keywordsSection: {},
  tags: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
    marginTop: '4px',
  },
  tag: {
    background: '#ede9fe',
    color: '#5b21b6',
    padding: '4px 12px',
    borderRadius: '20px',
    fontSize: '13px',
    fontWeight: '500',
  },
};
