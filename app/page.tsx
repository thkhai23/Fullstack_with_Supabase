import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'

export default async function HomePage({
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

  // Lấy bài viết đã publish, kèm thông tin author và tổng số lượng 
  const { data: posts, error, count } = await supabase
    .from('posts')
    .select(` 
      *, 
      profiles ( 
        display_name, 
        avatar_url 
      ) 
    `, { count: 'exact' })
    .eq('status', 'published')
    .order('published_at', { ascending: false })
    .range(from, to)

  if (error) {
    console.error('Error fetching posts:', error)
  }

  const totalPages = count ? Math.ceil(count / pageSize) : 0

  return (
    <main className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Bài viết mới nhất</h1>

      {posts && posts.length > 0 ? (
        <div className="space-y-6">
          {posts.map((post) => (
            <article
              key={post.id}
              className="bg-white p-6 rounded-lg shadow border border-gray-200"
            >
              <Link href={`/posts/${post.slug}`}>
                <h2 className="text-2xl font-semibold hover:text-blue-600 transition-colors">
                  {post.title}
                </h2>
              </Link>

              {post.excerpt && (
                <p className="text-gray-600 mt-2">{post.excerpt}</p>
              )}

              <div className="flex items-center gap-4 mt-4 text-sm text-gray-500">
                <span>
                  Bởi {post.profiles?.display_name || 'Ẩn danh'}
                </span>
                <span>•</span>
                <time suppressHydrationWarning>
                  {post.published_at
                    ? new Date(post.published_at).toLocaleDateString('vi-VN')
                    : ''}
                </time>
              </div>
            </article>
          ))}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-12">
              <Link
                href={`/?page=${currentPage - 1}`}
                className={`px-4 py-2 border rounded-md ${currentPage <= 1 ? 'pointer-events-none opacity-50' : 'hover:bg-gray-50'
                  }`}
              >
                Trước
              </Link>

              <div className="flex gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <Link
                    key={p}
                    href={`/?page=${p}`}
                    className={`w-10 h-10 flex items-center justify-center border rounded-md ${currentPage === p ? 'bg-blue-600 text-white border-blue-600' : 'hover:bg-gray-50'
                      }`}
                  >
                    {p}
                  </Link>
                ))}
              </div>

              <Link
                href={`/?page=${currentPage + 1}`}
                className={`px-4 py-2 border rounded-md ${currentPage >= totalPages ? 'pointer-events-none opacity-50' : 'hover:bg-gray-50'
                  }`}
              >
                Sau
              </Link>
            </div>
          )}
        </div>
      ) : (
        <p className="text-center text-gray-500 py-12">Chưa có bài viết nào.</p>
      )}
    </main>
  )
}