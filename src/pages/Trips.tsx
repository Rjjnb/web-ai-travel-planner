import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../contexts/AuthContext';

type TripRow = {
	id: string;
	user_id: string;
	inputs: any;
	plan: any;
	created_at: string;
};

export default function Trips() {
	const { user } = useAuth();
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [rows, setRows] = useState<TripRow[]>([]);
	const [openId, setOpenId] = useState<string | null>(null);

	useEffect(() => {
		if (!user) {
			setLoading(false);
			return;
		}
		const load = async () => {
			setError(null);
			setLoading(true);
			const { data, error: err } = await supabase
				.from('trips')
				.select('*')
				.order('created_at', { ascending: false });
			if (err) setError(err.message);
			setRows((data as any) || []);
			setLoading(false);
		};
		load();
	}, [user]);

	if (!user) {
		return (
			<div className="max-w-6xl mx-auto px-4 py-8">
				<h1 className="text-2xl font-semibold text-gray-800 mb-4">我的行程</h1>
				<p className="text-gray-600">请先登录查看已保存的行程。</p>
			</div>
		);
	}

	return (
		<div className="max-w-6xl mx-auto px-4 py-8">
			<h1 className="text-2xl font-semibold text-gray-800 mb-4">我的行程</h1>
			{loading && <p className="text-gray-600">加载中...</p>}
			{error && <p className="text-red-600 text-sm mb-4">{error}</p>}
			{!loading && rows.length === 0 && (
				<p className="text-gray-600">还没有保存的行程。</p>
			)}
			<div className="grid grid-cols-1 gap-4">
				{rows.map((r) => {
					const created = new Date(r.created_at).toLocaleString();
					const inputs = r.inputs || {};
					const isOpen = openId === r.id;
					const plan = r.plan || {};
					const dayKeys = Object.keys(plan).filter((k) => /^day\d+$/i.test(k));
					const budget = plan['总预算'] || plan['预算'];
					return (
						<div key={r.id} className="bg-white border border-gray-200 rounded-lg shadow-sm">
							<div className="flex items-center justify-between p-4">
								<div>
									<p className="font-medium text-gray-800">
										{inputs.destination || '未填写目的地'} · {inputs.startDate || '-'} → {inputs.endDate || '-'}
									</p>
									<p className="text-xs text-gray-500">{created}</p>
								</div>
								<div className="flex items-center gap-3">
									{budget ? <span className="text-sm text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">总预算 {String(budget)}</span> : null}
									<button
										className="text-sm px-3 py-1.5 rounded-md border border-gray-300 hover:bg-gray-50"
										onClick={() => setOpenId(isOpen ? null : r.id)}
									>
										{isOpen ? '收起' : '查看'}
									</button>
								</div>
							</div>
							{isOpen && (
								<div className="p-4 border-t border-gray-200">
									<div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3 text-sm text-gray-700">
										<p><span className="text-gray-500">人数：</span>{inputs.peopleCount || '-'}</p>
										<p><span className="text-gray-500">偏好：</span>{inputs.preferences || '-'}</p>
									</div>
									<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
										{dayKeys.map((k, idx) => {
											const day = plan[k] || {};
											const spots: string[] = Array.isArray(day['景点']) ? day['景点'] : [];
											const restaurants: string[] = Array.isArray(day['餐厅']) ? day['餐厅'] : [];
											const badge = ['bg-red-500','bg-blue-500','bg-emerald-500','bg-amber-500','bg-violet-500','bg-pink-500'][idx % 6];
											return (
												<div key={k} className="bg-white border border-gray-200 rounded-md p-3 shadow-sm">
													<div className="flex items-center gap-2 mb-2">
														<span className={`inline-block w-2.5 h-2.5 rounded-full ${badge}`} />
														<h3 className="font-semibold text-gray-800">{k}</h3>
													</div>
													<div className="text-sm text-gray-700 space-y-1">
														{day['交通'] && <p><span className="text-gray-500">交通：</span>{day['交通']}</p>}
														{day['住宿'] && <p><span className="text-gray-500">住宿：</span>{day['住宿']}</p>}
														{spots.length > 0 && <p><span className="text-gray-500">景点：</span>{spots.join('、')}</p>}
														{restaurants.length > 0 && <p><span className="text-gray-500">餐厅：</span>{restaurants.join('、')}</p>}
													</div>
												</div>
											);
										})}
									</div>
								</div>
							)}
						</div>
					);
				})}
			</div>
		</div>
	);
}


