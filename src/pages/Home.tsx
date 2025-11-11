import { useAuth } from '../contexts/AuthContext';
import { useMemo, useState } from 'react';
import VoiceInput from '../components/VoiceInput';
import TripPlanner from '../components/TripPlanner';
import TripMap from '../components/TripMap';
import sampleTrip from '../sampleData/sampleTrip';

export default function Home() {
	const { user } = useAuth();
	const [text, setText] = useState('');
	const [planJson, setPlanJson] = useState<Record<string, any> | null>(null);
	const [highlightDay, setHighlightDay] = useState<string | null>(null);

	const supported = useMemo(() => {
		if (typeof window === 'undefined') return false;
		return !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);
	}, []);

	return (
		<div className="min-h-[60vh] bg-gray-50">
			<div className="max-w-6xl mx-auto px-4 py-6">
				<div className="mb-6">
					<h1 className="text-2xl font-semibold text-gray-800">智能旅行规划首页</h1>
					<p className="text-gray-600">{user ? `当前登录：${user.email}` : '当前未登录'}</p>
				</div>

				<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
					<div className="space-y-4">
						<div className="space-y-2">
							<label className="block text-sm text-gray-700">输入或语音识别结果</label>
							<input
								type="text"
								value={text}
								onChange={(e) => setText(e.target.value)}
								placeholder="可以手动输入，或使用语音输入"
								className="w-full px-3 py-2 rounded-md border shadow-sm bg-white focus:outline-none focus:ring-2 focus:ring-gray-300"
							/>
						</div>
						<div className="space-y-2">
							{supported ? (
								<VoiceInput
									onResult={(finalText) => setText((prev) => (prev ? `${prev}${finalText}` : finalText))}
								/>
							) : (
								<p className="text-sm text-red-600">当前浏览器不支持语音识别</p>
							)}
						</div>
						<div className="pt-4 border-t border-gray-200">
							<h2 className="text-lg font-semibold text-gray-800 mb-3">行程规划</h2>
							<TripPlanner travelInput={text} onGenerated={setPlanJson} mode="form" />
						</div>
					</div>

					<div className="space-y-4">
						<div>
							<h2 className="text-lg font-semibold text-gray-800 mb-3">行程地图</h2>
							<TripMap tripData={planJson ?? sampleTrip} highlightedDayKey={highlightDay} />
						</div>
						<div className="pt-2">
							<h2 className="text-lg font-semibold text-gray-800 mb-3">行程卡片</h2>
							<TripPlanner
								mode="cards"
								valuePlan={planJson ?? sampleTrip}
								onHighlightDay={setHighlightDay}
							/>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}


