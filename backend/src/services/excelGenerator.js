const XLSX = require('xlsx');

function generateNaverExcel(products) {
  const headers = [
    '카테고리명',
    '상품명',
    '판매가',
    '재고수량',
    '대표이미지',
    '추가이미지1',
    '추가이미지2',
    '추가이미지3',
    '상세설명',
    '배송방법',
    '배송비',
    '브랜드',
    '제조사',
    '원산지',
    '검색태그',
  ];

  const rows = products.map((p) => {
    const images = p.images || [];
    return [
      p.category || '',
      p.productName || p.title || '',
      p.sellingPrice || '',
      100,
      images[0] || '',
      images[1] || '',
      images[2] || '',
      images[3] || '',
      p.description || '',
      '택배',
      3000,
      p.brand || '',
      p.brand || '',
      p.origin || '국내산',
      Array.isArray(p.keywords) ? p.keywords.join(',') : (p.keywords || ''),
    ];
  });

  const wsData = [headers, ...rows];
  const ws = XLSX.utils.aoa_to_sheet(wsData);

  ws['!cols'] = [
    { wch: 20 },
    { wch: 50 },
    { wch: 10 },
    { wch: 8 },
    { wch: 60 },
    { wch: 60 },
    { wch: 60 },
    { wch: 60 },
    { wch: 80 },
    { wch: 10 },
    { wch: 8 },
    { wch: 15 },
    { wch: 15 },
    { wch: 10 },
    { wch: 60 },
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, '상품목록');

  return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
}

module.exports = { generateNaverExcel };
