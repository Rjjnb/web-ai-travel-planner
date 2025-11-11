import { FormEvent, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useNavigate, Link } from 'react-router-dom';

export default function Register() {
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [error, setError] = useState<string | null>(null);
	const [loading, setLoading] = useState(false);
	const navigate = useNavigate();

	const onSubmit = async (e: FormEvent) => {
		e.preventDefault();
		setError(null);
		setLoading(true);
		const { error: err } = await supabase.auth.signUp({ email, password });
		setLoading(false);
		if (err) {
			setError(err.message);
			return;
		}
		// On email confirmation projects, sign-up may require verification.
		// We still redirect to home for this demo.
		navigate('/');
	};

	return (
		<div className="min-h-screen bg-gray-50">
			<div className="max-w-md mx-auto pt-16 px-4">
				<h1 className="text-2xl font-semibold text-gray-800 mb-6">注册</h1>
				<form onSubmit={onSubmit} className="space-y-4 bg-white p-6 rounded-lg shadow-sm border border-gray-200">
					<div>
						<label className="block text-sm text-gray-700 mb-1">邮箱</label>
						<input
							type="email"
							value={email}
							onChange={(e) => setEmail(e.target.value)}
							className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-gray-300"
							placeholder="you@example.com"
							required
						/>
					</div>
					<div>
						<label className="block text-sm text-gray-700 mb-1">密码</label>
						<input
							type="password"
							value={password}
							onChange={(e) => setPassword(e.target.value)}
							className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-gray-300"
							placeholder="至少 6 位"
							minLength={6}
							required
						/>
					</div>
					{error && <p className="text-sm text-red-600">{error}</p>}
					<button
						type="submit"
						disabled={loading}
						className="w-full px-4 py-2 rounded-md bg-gray-800 text-white hover:bg-gray-700 disabled:opacity-60"
					>
						{loading ? '注册中...' : '注册'}
					</button>
					<p className="text-sm text-gray-600">
						已有账号？<Link to="/login" className="text-gray-800 underline">去登录</Link>
					</p>
				</form>
			</div>
		</div>
	);
}



