export type TripPlan = Record<string, any>;

export type GenerateTripInput = {
	destination: string;
	startDate: string;
	endDate: string;
	budget: string;
	peopleCount: string;
	preferences: string;
};

export async function generateTripPlan(input: GenerateTripInput): Promise<TripPlan> {
	const apiKey = import.meta.env.VITE_OPENAI_API_KEY as string | undefined;
	const baseUrl = (import.meta.env.VITE_OPENAI_BASE_URL as string | undefined) || 'https://api.openai.com/v1';
	const model = (import.meta.env.VITE_OPENAI_MODEL as string | undefined) || 'gpt-4o-mini';
	if (!apiKey) {
		throw new Error('缺少 OpenAI API Key，请在环境变量中设置 VITE_OPENAI_API_KEY');
	}

	const system = '你是旅行规划助手。请根据用户输入生成中文行程与预算，输出严格的 JSON，字段包含 day1, day2, ...、每天天的“交通”、“住宿”、“景点”(数组)、“餐厅”(数组)、以及顶层“总预算”。';
	const userPrompt = `请根据以下信息生成行程：
- 目的地: ${input.destination}
- 出发日期: ${input.startDate}
- 返回日期: ${input.endDate}
- 预算: ${input.budget}
- 人数: ${input.peopleCount}
- 偏好: ${input.preferences}

只输出 JSON，不要任何额外文本。示例结构：
{
  "day1": { "交通": "...", "住宿": "...", "景点": ["..."], "餐厅": ["..."] },
  "day2": { "交通": "...", "住宿": "...", "景点": ["..."], "餐厅": ["..."] },
  "总预算": "xxxx 元"
}`;

	const res = await fetch(`${baseUrl}/chat/completions`, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			Authorization: `Bearer ${apiKey}`,
		},
		body: JSON.stringify({
			model,
			messages: [
				{ role: 'system', content: system },
				{ role: 'user', content: userPrompt },
			],
			temperature: 0.7,
		}),
	});
	if (!res.ok) {
		const text = await res.text();
		throw new Error(`生成失败：${res.status} ${text}`);
	}
	const data = await res.json();
	const content: string = data?.choices?.[0]?.message?.content || '';

	// 尝试提取 JSON
	let jsonText = content.trim();
	// 去除可能的代码块符号
	if (jsonText.startsWith('```')) {
		const match = jsonText.match(/```(?:json)?\s*([\s\S]*?)```/);
		if (match) {
			jsonText = match[1].trim();
		}
	}
	try {
		return JSON.parse(jsonText);
	} catch {
		// 尝试用大括号范围提取
		const m = jsonText.match(/\{[\s\S]*\}$/);
		if (m) {
			return JSON.parse(m[0]);
		}
		throw new Error('返回格式不是有效 JSON');
	}
}



