import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { PostList } from '@/components/dashboard/post-list'

export default async function DashboardPage({
    searchParams,
}: {
    searchParams: Promise<{ page?: string }>
}) {
    const params = await searchParams
    const currentPage = Number(params.page) || 1
    const pageSize = 5
    const from = (currentPage - 1) * pageSize
    const to = from + pageSize - 1

    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    // Lấy tất cả bài viết của user (kể cả draft) kèm tổng số lượng 
    const { data: posts, error, count } = await supabase
        .from('posts')
        .select('*', { count: 'exact' })
        .eq('author_id', user.id)
        .order('created_at', { ascending: false })
        .range(from, to)

    if (error) {
        console.error('Error fetching posts:', error)
    }

    const totalPages = count ? Math.ceil(count / pageSize) : 0

    return (
        <main className="max-w-4xl mx-auto px-4 py-8">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold">Bài viết của tôi</h1>
                <Link
                    href="/dashboard/new"
                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                >
                    + Viết bài mới
                </Link>
            </div>

            {posts && posts.length > 0 ? (
                <>
                    <PostList posts={posts} />

                    {/* Pagination UI */}
                    {totalPages > 1 && (
                        <div className="flex justify-center items-center gap-2 mt-12">
                            <Link
                                href={`/dashboard?page=${currentPage - 1}`}
                                className={`px-4 py-2 border rounded-md bg-white ${currentPage <= 1 ? 'pointer-events-none opacity-50' : 'hover:bg-gray-50'
                                    }`}
                            >
                                Trước
                            </Link>

                            <div className="flex gap-1">
                                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                                    <Link
                                        key={p}
                                        href={`/dashboard?page=${p}`}
                                        className={`w-10 h-10 flex items-center justify-center border rounded-md ${currentPage === p ? 'bg-blue-600 text-white border-blue-600' : 'bg-white hover:bg-gray-50'
                                            }`}
                                    >
                                        {p}
                                    </Link>
                                ))}
                            </div>

                            <Link
                                href={`/dashboard?page=${currentPage + 1}`}
                                className={`px-4 py-2 border rounded-md bg-white ${currentPage >= totalPages ? 'pointer-events-none opacity-50' : 'hover:bg-gray-50'
                                    }`}
                            >
                                Sau
                            </Link>
                        </div>
                    )}
                </>
            ) : (
                <div className="text-center py-12 bg-gray-50 rounded-lg">
                    <p className="text-gray-500 mb-4">Bạn chưa có bài viết nào.</p>
                    <Link
                        href="/dashboard/new"
                        className="text-blue-600 hover:text-blue-500"
                    >
                        Viết bài đầu tiên →
                    </Link>
                </div>
            )}
        </main>
    )
}