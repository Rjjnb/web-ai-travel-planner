import { useEffect, useMemo, useRef, useState } from 'react';
import AMapLoader from '@amap/amap-jsapi-loader';

type TripMapProps = {
	tripData: Record<string, any> | null;
	className?: string;
	highlightedDayKey?: string | null;
};

type GeoPoint = { lng: number; lat: number; name: string; dayKey: string };

const dayColors = [
	'#ef4444', // red-500
	'#3b82f6', // blue-500
	'#10b981', // emerald-500
	'#f59e0b', // amber-500
	'#8b5cf6', // violet-500
	'#ec4899', // pink-500
	'#22c55e', // green-500
	'#06b6d4', // cyan-500
];

export default function TripMap({ tripData, className, highlightedDayKey }: TripMapProps) {
	const containerRef = useRef<HTMLDivElement | null>(null);
	const mapRef = useRef<any>(null);
	const [error, setError] = useState<string | null>(null);
	const [loading, setLoading] = useState(false);

	const dayKeys = useMemo(() => {
		if (!tripData) return [];
		return Object.keys(tripData)
			.filter((k) => /^day\d+$/i.test(k))
			.sort((a, b) => {
				const na = parseInt(a.replace(/^\D+/g, ''), 10);
				const nb = parseInt(b.replace(/^\D+/g, ''), 10);
				return na - nb;
			});
	}, [tripData]);

	useEffect(() => {
		const key = import.meta.env.VITE_AMAP_KEY as string | undefined;
		if (!key) {
			setError('缺少高德地图密钥，请设置环境变量 VITE_AMAP_KEY');
			return;
		}
		let destroyed = false;
		setError(null);
		setLoading(true);
		AMapLoader.load({
			key,
			version: '2.0',
		})
			.then((AMap) => {
				if (destroyed) return;
				const map = new AMap.Map(containerRef.current as HTMLElement, {
					resizeEnable: true,
					viewMode: '2D',
					zoom: 11,
				});
				mapRef.current = map;
				AMap.plugin(['AMap.ToolBar', 'AMap.Scale', 'AMap.Geocoder', 'AMap.Driving', 'AMap.Walking'], () => {
					map.addControl(new AMap.ToolBar());
					map.addControl(new AMap.Scale());
				});
			})
			.catch((e) => {
				setError(e?.message || '地图加载失败');
			})
			.finally(() => setLoading(false));

		return () => {
			destroyed = true;
			if (mapRef.current) {
				mapRef.current.destroy();
				mapRef.current = null;
			}
		};
	}, []);

	useEffect(() => {
		const map = mapRef.current;
		if (!map) return;
		// 清理覆盖物
		map.clearMap();
		if (!tripData || dayKeys.length === 0) return;

		const run = async () => {
			try {
				const AMap = (window as any).AMap;
				const geocoder = new AMap.Geocoder();

				const allPoints: GeoPoint[] = [];
				const bounds = new AMap.Bounds();

				for (let idx = 0; idx < dayKeys.length; idx++) {
					const dayKey = dayKeys[idx];
					const baseColor = dayColors[idx % dayColors.length];
					const isHighlighted = highlightedDayKey ? highlightedDayKey === dayKey : false;
					const color = baseColor;
					const day = tripData[dayKey] || {};
					const spots: string[] = Array.isArray(day['景点']) ? day['景点'] : [];
					const pointsForDay: GeoPoint[] = [];

					for (const name of spots) {
						const coord: GeoPoint | null = await new Promise((resolve) => {
							geocoder.getLocation(name, (status: string, result: any) => {
								if (status === 'complete' && result?.geocodes?.length > 0) {
									const loc = result.geocodes[0].location;
									resolve({ lng: loc.lng, lat: loc.lat, name, dayKey });
								} else {
									resolve(null);
								}
							});
						});
						if (coord) {
							pointsForDay.push(coord);
							allPoints.push(coord);
						}
					}

					// 标记
					pointsForDay.forEach((p, i) => {
						const marker = new AMap.Marker({
							position: [p.lng, p.lat],
							title: p.name,
							offset: new AMap.Pixel(-10, -10),
							content: `
								<div style="background:${color};width:${isHighlighted ? 24 : 20}px;height:${isHighlighted ? 24 : 20}px;border-radius:9999px;border:2px solid white;box-shadow:0 0 0 1px rgba(0,0,0,0.15);display:flex;align-items:center;justify-content:center;color:white;font-size:11px;${!isHighlighted ? 'opacity:.9' : ''}">
									${i + 1}
								</div>
							`,
						});
						const info = new AMap.InfoWindow({
							content: `<div style="min-width:160px;"><strong>${p.name}</strong><br/>行程：${p.dayKey}</div>`,
							offset: new AMap.Pixel(0, -20),
						});
						marker.on('click', () => info.open(map, marker.getPosition()));
						marker.on('mouseover', () => info.open(map, marker.getPosition()));
						marker.on('mouseout', () => info.close());
						map.add(marker);
						bounds.extend([p.lng, p.lat]);
					});

					// 简单路径规划（两点以上）
					if (pointsForDay.length >= 2) {
						const path = pointsForDay.map((p) => [p.lng, p.lat]);
						const polyline = new AMap.Polyline({
							path,
							strokeColor: color,
							strokeWeight: isHighlighted ? 6 : 4,
							strokeOpacity: isHighlighted ? 1 : 0.7,
						});
						map.add(polyline);
					}
				}

				if (allPoints.length > 0) {
					map.setFitView();
				}
			} catch (e: any) {
				setError(e?.message || '地图绘制失败');
			}
		};
		run();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [tripData, dayKeys.join(',')]);

	const missingKey = error && /高德地图密钥/.test(error);

	return (
		<div className={className}>
			{missingKey ? (
				<div className="w-full h-[420px] md:h-[520px] rounded-lg border border-dashed border-gray-300 bg-white flex items-center justify-center text-center p-6 shadow-sm">
					<div className="space-y-3">
						<p className="text-gray-700 font-medium">需要配置高德地图密钥</p>
						<p className="text-sm text-gray-500">请在项目根目录创建/更新 .env.local 并添加：</p>
						<pre className="text-xs bg-gray-50 border border-gray-200 rounded px-3 py-2 text-left">
VITE_AMAP_KEY=你的高德Web Key
						</pre>
						<p className="text-xs text-gray-500">保存后重新运行开发服务器（npm run dev）。</p>
					</div>
				</div>
			) : (
				<div className="w-full h-[420px] md:h-[520px] rounded-lg border border-gray-200 overflow-hidden bg-gray-100 shadow-sm" ref={containerRef} />
			)}
			{loading && <p className="mt-2 text-sm text-gray-500">地图加载中...</p>}
			{!missingKey && error && <p className="mt-2 text-sm text-red-600">{error}</p>}
		</div>
	);
}


