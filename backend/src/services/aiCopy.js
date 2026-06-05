const Anthropic = require('@anthropic-ai/sdk');

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

async function generateAICopy(productData) {
  const prompt = `당신은 네이버 스마트스토어 상품 등록 전문가이자 카피라이터입니다.
도매 상품 정보를 보고 소매 판매용으로 최적화된 매력적인 상품 정보를 작성해주세요.

[원본 상품 정보]
- 상품명: ${productData.title || '(미상)'}
- 도매가: ${productData.price ? productData.price + '원' : '(미상)'}
- 카테고리: ${productData.category || '(미상)'}
- 상품 설명: ${productData.description || '(없음)'}

[작성 요청]
다음 JSON 형식으로만 응답해주세요. 코드 블록 없이 순수 JSON만 반환하세요:
{
  "productName": "최적화된 상품명 (40자 이내, SEO 키워드 포함, 소비자 구매 욕구 자극)",
  "description": "상세 설명 (500자 이내, 상품 특징과 장점 중심으로 소비자 감성 자극)",
  "sellingPrice": 판매가격(숫자만, 도매가 대비 30~50% 마진 적용, 모를 경우 0),
  "category": "네이버 카테고리명",
  "keywords": ["검색태그1", "검색태그2", "검색태그3", "검색태그4", "검색태그5", "검색태그6", "검색태그7", "검색태그8", "검색태그9", "검색태그10"],
  "brand": "브랜드명 (알 수 없으면 빈 문자열)",
  "origin": "원산지 (알 수 없으면 \"국내산\")"
}`;

  const message = await client.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 2048,
    messages: [
      {
        role: 'user',
        content: prompt,
      },
    ],
  });

  const textBlock = message.content.find((b) => b.type === 'text');
  if (!textBlock) throw new Error('AI 응답에서 텍스트를 찾을 수 없습니다.');

  const raw = textBlock.text.trim();
  const jsonMatch = raw.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('AI 응답에서 JSON을 파싱할 수 없습니다.');

  return JSON.parse(jsonMatch[0]);
}

module.exports = { generateAICopy };
