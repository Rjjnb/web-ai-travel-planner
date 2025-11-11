import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabaseClient';

export default function Navbar() {
	const { user } = useAuth();
	const navigate = useNavigate();

	const handleLogout = async () => {
		await supabase.auth.signOut();
		navigate('/');
	};

	return (
		<nav className="w-full bg-white/80 backdrop-blur border-b border-gray-200 sticky top-0 z-30">
			<div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
				<Link to="/" className="text-lg font-semibold text-gray-900 tracking-tight">
					智能旅行规划
				</Link>
				<div className="flex items-center gap-3">
					{user && (
						<Link
							to="/trips"
							className="hidden sm:inline px-3 py-1.5 rounded-md border text-sm text-gray-700 hover:bg-gray-50 shadow-sm"
						>
							我的行程
						</Link>
					)}
					{user ? (
						<>
							<span className="hidden sm:inline text-sm text-gray-600">
								欢迎, {user.email}
							</span>
							<button
								onClick={handleLogout}
								className="px-3 py-1.5 rounded-md bg-gray-900 text-white text-sm hover:bg-gray-800 shadow-sm"
							>
								登出
							</button>
						</>
					) : (
						<>
							<Link
								to="/login"
								className="px-3 py-1.5 rounded-md border text-sm text-gray-700 hover:bg-gray-50 shadow-sm"
							>
								登录
							</Link>
							<Link
								to="/register"
								className="px-3 py-1.5 rounded-md bg-gray-900 text-white text-sm hover:bg-gray-800 shadow-sm"
							>
								注册
							</Link>
						</>
					)}
				</div>
			</div>
		</nav>
	);
}


