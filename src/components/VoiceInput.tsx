import { useEffect, useRef, useState } from 'react';

type VoiceInputProps = {
	onResult: (text: string) => void;
	className?: string;
};

type RecognitionType = typeof window extends any
	? (Window & typeof globalThis & {
			SpeechRecognition?: any;
			webkitSpeechRecognition?: any;
	  })['SpeechRecognition']
	: any;

export default function VoiceInput({ onResult, className }: VoiceInputProps) {
	const SpeechRecognition: RecognitionType =
		(typeof window !== 'undefined' &&
			((window as any).SpeechRecognition ||
				(window as any).webkitSpeechRecognition)) ||
		null;

	const [supported] = useState<boolean>(!!SpeechRecognition);
	const [listening, setListening] = useState(false);
	const [interimText, setInterimText] = useState('');
	const [error, setError] = useState<string | null>(null);
	const recognitionRef = useRef<any | null>(null);

	useEffect(() => {
		if (!supported) return;
		const rec = new (SpeechRecognition as any)();
		rec.lang = 'zh-CN'; // default to Chinese; adjust if needed
		rec.continuous = true;
		rec.interimResults = true;

		rec.onstart = () => {
			setError(null);
		};
		rec.onerror = (e: any) => {
			setError(e?.error || '语音识别出错');
		};
		rec.onresult = (event: any) => {
			let interim = '';
			let finalText = '';
			for (let i = event.resultIndex; i < event.results.length; ++i) {
				const transcript = event.results[i][0].transcript;
				if (event.results[i].isFinal) {
					finalText += transcript;
				} else {
					interim += transcript;
				}
			}
			if (interim) setInterimText(interim);
			if (finalText) {
				setInterimText('');
				onResult(finalText);
			}
		};
		rec.onend = () => {
			setListening(false);
		};

		recognitionRef.current = rec;
		return () => {
			try {
				rec.onresult = null;
				rec.onend = null;
				rec.onerror = null;
				rec.stop?.();
			} catch {}
			recognitionRef.current = null;
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [supported]);

	const toggle = () => {
		if (!supported) return;
		const rec = recognitionRef.current;
		if (!rec) return;
		if (listening) {
			rec.stop();
			setListening(false);
		} else {
			setError(null);
			setInterimText('');
			try {
				rec.start();
				setListening(true);
			} catch (e: any) {
				setError(e?.message || '无法启动语音识别');
			}
		}
	};

	if (!supported) {
		return (
			<div className={className}>
				<p className="text-sm text-red-600">当前浏览器不支持语音识别</p>
			</div>
		);
	}

	return (
		<div className={className}>
			<div className="flex items-center gap-3">
				<button
					type="button"
					onClick={toggle}
					className={`h-12 w-12 rounded-full flex items-center justify-center border transition-colors ${
						listening
							? 'bg-red-500 border-red-600 text-white hover:bg-red-600'
							: 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
					}`}
					style={{
						// Fallback inline styles in case Tailwind isn't active
						width: 48,
						height: 48,
						borderRadius: 9999,
						border: '1px solid #e5e7eb',
						backgroundColor: listening ? '#ef4444' : undefined,
						color: listening ? '#ffffff' : undefined,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
					}}
					aria-pressed={listening}
					aria-label={listening ? '停止语音识别' : '开始语音识别'}
				>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						viewBox="0 0 24 24"
						fill="currentColor"
						className="h-6 w-6"
					>
						{listening ? (
							<path d="M6 6h12v12H6z" />
						) : (
							<path d="M12 15a3 3 0 0 0 3-3V7a3 3 0 0 0-6 0v5a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 14 0h-2zM11 19h2v3h-2z" />
						)}
					</svg>
				</button>
				<div className="flex-1 min-h-[3rem] px-3 py-2 rounded-md border bg-white text-sm text-gray-700">
					{interimText ? (
						<span className="italic text-gray-500">{interimText}</span>
					) : (
						<span className="text-gray-400 select-none">语音识别文本将显示在此</span>
					)}
				</div>
			</div>
			{error && <p className="mt-2 text-sm text-red-600">{error}</p>}
		</div>
	);
}



