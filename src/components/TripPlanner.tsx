import { FormEvent, useEffect, useMemo, useState } from 'react';
import { generateTripPlan, type GenerateTripInput, type TripPlan } from '../lib/ai';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabaseClient';

type TripPlannerProps = {
	travelInput?: string;
	onGenerated?: (plan: TripPlan) => void;
	mode?: 'full' | 'form' | 'cards';
	valuePlan?: TripPlan | null;
	onHighlightDay?: (dayKey: string | null) => void;
};

export default function TripPlanner({ travelInput, onGenerated, mode = 'full', valuePlan, onHighlightDay }: TripPlannerProps) {
	const { user } = useAuth();

	const [destination, setDestination] = useState('');
	const [startDate, setStartDate] = useState('');
	const [endDate, setEndDate] = useState('');
	const [budget, setBudget] = useState('');
	const [peopleCount, setPeopleCount] = useState('1');
	const [preferences, setPreferences] = useState('');

	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [plan, setPlan] = useState<TripPlan | null>(null);
	const [saving, setSaving] = useState(false);
	const totalBudget = useMemo(() => {
		if (!plan) return '';
		return plan['总预算'] || plan['预算'] || '';
	}, [plan]);

	// 简单支持用语音输入填充偏好字段（若表单为空时）
	useEffect(() => {
		if (!travelInput) return;
		if (!destination && !budget && !preferences) {
			setPreferences(travelInput);
		}
	}, [travelInput, destination, budget, preferences]);

	const onSubmit = async (e: FormEvent) => {
		e.preventDefault();
		setError(null);
		setLoading(true);
		setPlan(null);
		try {
			const input: GenerateTripInput = {
				destination,
				startDate,
				endDate,
				budget,
				peopleCount,
				preferences,
			};
			const result = await generateTripPlan(input);
			setPlan(result);
			onGenerated?.(result);
		} catch (err: any) {
			setError(err?.message || '生成失败');
		} finally {
			setLoading(false);
		}
	};

	const onSave = async () => {
		if (!user) {
			setError('请先登录再保存行程');
			return;
		}
		if (!plan) {
			setError('没有可保存的行程');
			return;
		}
		setError(null);
		setSaving(true);
		try {
			const { error: dbError } = await supabase.from('trips').insert({
				user_id: user.id,
				inputs: {
					destination,
					startDate,
					endDate,
					budget,
					peopleCount,
					preferences,
				},
				plan,
			});
			if (dbError) {
				throw dbError;
			}
		} catch (e: any) {
			setError(e?.message || '保存失败');
		} finally {
			setSaving(false);
		}
	};

	const dayKeys = useMemo(() => {
		if (!plan) return [];
		return Object.keys(plan)
			.filter((k) => /^day\d+$/i.test(k))
			.sort((a, b) => {
				const na = parseInt(a.replace(/^\D+/g, ''), 10);
				const nb = parseInt(b.replace(/^\D+/g, ''), 10);
				return na - nb;
			});
	}, [plan]);

	const renderForm = () => (
		<form onSubmit={onSubmit} className="space-y-4 bg-white p-6 rounded-lg shadow-sm border border-gray-200">
				<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
					<div>
						<label className="block text-sm text-gray-700 mb-1">目的地</label>
						<input
							type="text"
							value={destination}
							onChange={(e) => setDestination(e.target.value)}
							className="w-full px-3 py-2 rounded-md border bg-white focus:outline-none focus:ring-2 focus:ring-gray-300"
							placeholder="例如：上海"
						/>
					</div>
					<div>
						<label className="block text-sm text-gray-700 mb-1">预算（元）</label>
						<input
							type="text"
							value={budget}
							onChange={(e) => setBudget(e.target.value)}
							className="w-full px-3 py-2 rounded-md border bg-white focus:outline-none focus:ring-2 focus:ring-gray-300"
							placeholder="例如：10000"
						/>
					</div>
					<div>
						<label className="block text-sm text-gray-700 mb-1">出发日期</label>
						<input
							type="date"
							value={startDate}
							onChange={(e) => setStartDate(e.target.value)}
							className="w-full px-3 py-2 rounded-md border bg-white focus:outline-none focus:ring-2 focus:ring-gray-300"
						/>
					</div>
					<div>
						<label className="block text-sm text-gray-700 mb-1">返回日期</label>
						<input
							type="date"
							value={endDate}
							onChange={(e) => setEndDate(e.target.value)}
							className="w-full px-3 py-2 rounded-md border bg-white focus:outline-none focus:ring-2 focus:ring-gray-300"
						/>
					</div>
					<div>
						<label className="block text-sm text-gray-700 mb-1">人数</label>
						<input
							type="number"
							min={1}
							value={peopleCount}
							onChange={(e) => setPeopleCount(e.target.value)}
							className="w-full px-3 py-2 rounded-md border bg-white focus:outline-none focus:ring-2 focus:ring-gray-300"
						/>
					</div>
					<div className="md:col-span-2">
						<label className="block text-sm text-gray-700 mb-1">偏好（可由语音填充）</label>
						<textarea
							value={preferences}
							onChange={(e) => setPreferences(e.target.value)}
							className="w-full px-3 py-2 rounded-md border bg-white focus:outline-none focus:ring-2 focus:ring-gray-300"
							rows={3}
							placeholder="例如：美食、博物馆、亲子、节奏轻松等"
						/>
						{travelInput ? (
							<p className="mt-1 text-xs text-gray-500">来自语音输入：{travelInput}</p>
						) : null}
					</div>
				</div>

				<div className="flex items-center gap-3">
					<button
						type="submit"
						disabled={loading}
						className="px-4 py-2 rounded-md bg-gray-800 text-white hover:bg-gray-700 disabled:opacity-60"
					>
						{loading ? '生成中...' : '生成行程'}
					</button>
					<button
						type="button"
						onClick={onSave}
						disabled={!plan || saving}
						className="px-4 py-2 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-60"
					>
						{saving ? '保存中...' : '保存行程'}
					</button>
					{error && <span className="text-sm text-red-600">{error}</span>}
				</div>
			</form>
	);

	const cardsPlan = mode === 'cards' ? valuePlan : plan;
	const [expanded, setExpanded] = useState<Record<string, boolean>>({});

	const renderCards = () => {
		if (!cardsPlan) return null;
		const keys = Object.keys(cardsPlan)
			.filter((k) => /^day\d+$/i.test(k))
			.sort((a, b) => parseInt(a.replace(/^\D+/g, ''), 10) - parseInt(b.replace(/^\D+/g, ''), 10));
		const budgetText = cardsPlan['总预算'] || cardsPlan['预算'] || '';
		return (
			<div className="space-y-4">
				{budgetText ? (
					<div className="p-4 rounded-lg bg-yellow-50 border border-yellow-200 text-yellow-800 shadow-sm">
						总预算：{String(budgetText)}
					</div>
				) : null}
				<div className="grid grid-cols-1 gap-4">
					{keys.map((k, idx) => {
						const color = ['border-red-300', 'border-blue-300', 'border-emerald-300', 'border-amber-300', 'border-violet-300', 'border-pink-300'][idx % 6];
						const badge = ['bg-red-500', 'bg-blue-500', 'bg-emerald-500', 'bg-amber-500', 'bg-violet-500', 'bg-pink-500'][idx % 6];
						const day = (cardsPlan as any)[k] || {};
						const traffic = day['交通'];
						const hotel = day['住宿'];
						const spots: string[] = Array.isArray(day['景点']) ? day['景点'] : [];
						const restaurants: string[] = Array.isArray(day['餐厅']) ? day['餐厅'] : [];
						const isOpen = expanded[k] ?? true;
						return (
							<div
								key={k}
								className={`bg-white border ${color} rounded-lg p-4 shadow hover:shadow-md transition-shadow`}
								onMouseEnter={() => onHighlightDay?.(k)}
								onMouseLeave={() => onHighlightDay?.(null)}
								onClick={() => setExpanded((prev) => ({ ...prev, [k]: !isOpen }))}
								role="button"
								aria-expanded={isOpen}
							>
								<div className="flex items-center justify-between mb-2">
									<div className="flex items-center gap-2">
										<span className={`inline-block w-2.5 h-2.5 rounded-full ${badge}`} />
										<h3 className="font-semibold text-gray-800">{k}</h3>
									</div>
									<span className="text-xs text-gray-500">{isOpen ? '点击收起' : '点击展开'}</span>
								</div>
								{isOpen && (
									<div className="space-y-2 text-sm text-gray-700">
										{traffic && (
											<p>
												<span className="font-medium">交通：</span>
												{traffic}
											</p>
										)}
										{hotel && (
											<p>
												<span className="font-medium">住宿：</span>
												{hotel}
											</p>
										)}
										{spots.length > 0 && (
											<div>
												<p className="font-medium">景点：</p>
												<ul className="list-disc list-inside">
													{spots.map((s, i) => (
														<li key={i}>{s}</li>
													))}
												</ul>
											</div>
										)}
										{restaurants.length > 0 && (
											<div>
												<p className="font-medium">餐厅：</p>
												<ul className="list-disc list-inside">
													{restaurants.map((s, i) => (
														<li key={i}>{s}</li>
													))}
												</ul>
											</div>
										)}
									</div>
								)}
							</div>
						);
					})}
				</div>
			</div>
		);
	};

	if (mode === 'form') {
		return <div className="space-y-6">{renderForm()}</div>;
	}
	if (mode === 'cards') {
		return <div className="space-y-6">{renderCards()}</div>;
	}

	return (
		<div className="space-y-6">
			{renderForm()}
			{renderCards()}
		</div>
	);
}


