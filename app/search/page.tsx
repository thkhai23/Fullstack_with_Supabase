import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'

function highlight(text: string, keyword: string) {
    if (!keyword) return text
    const regex = new RegExp(`(${keyword})`, 'gi')
    return text.replace(regex, '<mark class="bg-yellow-200 text-black px-1 rounded">$1</mark>')
}

export default async function SearchPage({
    searchParams,
}: {
    searchParams: Promise<{ q?: string }>
}) {
    const params = await searchParams
    const query = params.q || ''
    const supabase = await createClient()

    let posts: any[] = []

    if (query) {
        const { data } = await supabase
            .from('posts')
            .select('*')
            .or(`title.ilike.%${query}%,content.ilike.%${query}%`)
            .order('created_at', { ascending: false })
        
        posts = data || []
    }

    return (
        <main className="max-w-4xl mx-auto px-4 py-12">
            <h1 className="text-3xl font-bold mb-8">
                {query ? `Kết quả tìm kiếm cho: "${query}"` : 'Vui lòng nhập từ khóa tìm kiếm'}
            </h1>

            <div className="space-y-8">
                {posts.length > 0 ? (
                    posts.map((post) => (
                        <article key={post.id} className="border-b pb-8">
                            <Link href={`/posts/${post.slug}`}>
                                <h2 
                                    className="text-2xl font-semibold mb-2 hover:text-blue-600 transition-colors"
                                    dangerouslySetInnerHTML={{
                                        __html: highlight(post.title, query),
                                    }}
                                />
                            </Link>
                            <p 
                                className="text-gray-600 line-clamp-3"
                                dangerouslySetInnerHTML={{
                                    __html: highlight(post.content || '', query),
                                }}
                            />
                            <div className="mt-4">
                                <Link href={`/posts/${post.slug}`} className="text-blue-600 text-sm font-medium hover:underline">
                                    Đọc tiếp →
                                </Link>
                            </div>
                        </article>
                    ))
                ) : (
                    query && <p className="text-gray-500">Không tìm thấy bài viết nào phù hợp.</p>
                )}
            </div>
        </main>
    )
}
