const express = require('express');
const router = express.Router();
const { crawlProduct } = require('../services/crawler');
const { generateAICopy } = require('../services/aiCopy');
const { generateNaverExcel } = require('../services/excelGenerator');

router.post('/crawl', async (req, res) => {
  const { url } = req.body;
  if (!url) return res.status(400).json({ error: 'URL이 필요합니다.' });

  try {
    const productData = await crawlProduct(url);
    res.json({ success: true, data: productData });
  } catch (err) {
    console.error('크롤링 오류:', err.message);
    if (err.response) {
      console.error('HTTP 상태:', err.response.status, '| URL:', url);
    }
    res.status(500).json({ error: `크롤링 실패: ${err.message}` });
  }
});

router.post('/generate-copy', async (req, res) => {
  const { productData } = req.body;
  if (!productData) return res.status(400).json({ error: '상품 데이터가 필요합니다.' });

  try {
    const aiData = await generateAICopy(productData);
    res.json({ success: true, data: aiData });
  } catch (err) {
    console.error('AI 카피 생성 오류:', err.message);
    res.status(500).json({ error: `AI 카피 생성 실패: ${err.message}` });
  }
});

router.post('/process', async (req, res) => {
  const { url } = req.body;
  if (!url) return res.status(400).json({ error: 'URL이 필요합니다.' });

  try {
    const crawledData = await crawlProduct(url);
    const aiData = await generateAICopy(crawledData);
    const merged = { ...crawledData, ...aiData };
    res.json({ success: true, data: merged });
  } catch (err) {
    console.error('처리 오류:', err.message);
    res.status(500).json({ error: `처리 실패: ${err.message}` });
  }
});

router.post('/download-excel', async (req, res) => {
  const { products } = req.body;
  if (!products || !Array.isArray(products) || products.length === 0) {
    return res.status(400).json({ error: '상품 데이터가 필요합니다.' });
  }

  try {
    const buffer = generateNaverExcel(products);
    const filename = encodeURIComponent('네이버_대량등록.xlsx');
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename*=UTF-8''${filename}`);
    res.send(buffer);
  } catch (err) {
    console.error('엑셀 생성 오류:', err.message);
    res.status(500).json({ error: `엑셀 생성 실패: ${err.message}` });
  }
});

module.exports = router;
