import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { logout } from '@/app/actions/auth'

export async function Header() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    return (
        <header className="bg-white shadow">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    <Link href="/" className="text-xl font-bold text-gray-900">
                        Simple Blog
                    </Link>

                    {/* Search Form */}
                    <div className="flex-1 max-w-sm mx-4">
                        <form action="/search" className="relative">
                            <input
                                name="q"
                                type="text"
                                placeholder="Tìm kiếm bài viết..."
                                className="w-full pl-4 pr-10 py-1.5 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                            />
                            <button
                                type="submit"
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-blue-600"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
                                </svg>
                            </button>
                        </form>
                    </div>

                    <nav className="flex items-center gap-4">
                        <Link href="/" className="text-gray-600 hover:text-gray
900">
                            Trang chủ
                        </Link>

                        {user ? (
                            <>
                                <Link
                                    href="/dashboard"
                                    className="text-gray-600 hover:text-gray-900"
                                >
                                    Dashboard
                                </Link>
                                <Link
                                    href="/profile"
                                    className="text-gray-600 hover:text-gray-900"
                                >
                                    Hồ sơ
                                </Link>
                                <form action={logout}>
                                    <button
                                        type="submit"
                                        className="text-gray-600 hover:text-gray-900"
                                    >
                                        Đăng xuất
                                    </button>
                                </form>
                            </>
                        ) : (
                            <>
                                <Link
                                    href="/login"
                                    className="text-gray-600 hover:text-gray-900"
                                >
                                    Đăng nhập
                                </Link>
                                <Link
                                    href="/register"
                                    className="bg-blue-600 text-white px-4 py-2 rounded-md 
hover:bg-blue-700"
                                >
                                    Đăng ký
                                </Link>
                            </>
                        )}
                    </nav>
                </div>
            </div>
        </header>
    )
} 