import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { CommentForm } from '@/components/posts/comment-form'
import { RealtimeComments } from '@/components/posts/realtime-comments'
import { LikeButton } from '@/components/posts/like-button'

interface PostPageProps {
    params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: PostPageProps):
    Promise<Metadata> {
    const { slug } = await params
    const supabase = await createClient()

    const { data: post } = await supabase
        .from('posts')
        .select('title, excerpt')
        .eq('slug', slug)
        .eq('status', 'published')
        .single()

    return {
        title: post?.title || 'Bài viết',
        description: post?.excerpt || '',
    }
}

export default async function PostPage({ params }: PostPageProps) {
    const { slug } = await params
    const supabase = await createClient()

    // Lấy bài viết 
    const { data: post, error } = await supabase
        .from('posts')
        .select(` 
      *, 
      profiles ( 
        display_name, 
        avatar_url 
      ) 
    `)
        .eq('slug', slug)
        .eq('status', 'published')
        .single()

    if (error || !post) {
        notFound()
    }

    // Lấy comments 
    const { data: comments } = await supabase
        .from('comments')
        .select(` 
      *, 
      profiles ( 
        display_name, 
        avatar_url 
      ) 
    `)
        .eq('post_id', post.id)
        .order('created_at', { ascending: true })

    // Lấy số lượng Likes 
    const { count: likesCount } = await supabase
        .from('likes')
        .select('*', { count: 'exact', head: true })
        .eq('post_id', post.id)

    // Kiểm tra user đã đăng nhập chưa 
    const { data: { user } } = await supabase.auth.getUser()

    // Kiểm tra user đã like bài này chưa 
    let isLiked = false
    if (user) {
        const { data: likeData } = await supabase
            .from('likes')
            .select('*')
            .eq('post_id', post.id)
            .eq('user_id', user.id)
            .single()
        isLiked = !!likeData
    }

    return (
        <main className="max-w-3xl mx-auto px-4 py-8">
            <article>
                <header className="mb-8">
                    <h1 className="text-4xl font-bold mb-4">{post.title}</h1>

                    <div className="flex justify-between items-center text-gray-500">
                        <div className="flex items-center gap-4">
                            <span>Bởi {post.profiles?.display_name || 'Ẩn danh'}</span>
                            <span>•</span>
                            <time suppressHydrationWarning>
                                {post.published_at
                                    ? new Date(post.published_at).toLocaleDateString('vi-VN', {
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric',
                                    })
                                    : ''}
                            </time>
                        </div>

                        {/* Nút Like */}
                        <LikeButton
                            postId={post.id}
                            initialLikes={likesCount || 0}
                            isLikedInitial={isLiked}
                            userId={user?.id}
                        />
                    </div>
                </header>

                {post.image_url && (
                    <div className="mb-8 overflow-hidden rounded-xl">
                        <img 
                            src={post.image_url} 
                            alt={post.title} 
                            className="w-full h-auto object-cover max-h-[400px]" 
                        />
                    </div>
                )}

                <div className="prose prose-lg max-w-none mb-12">
                    {post.content?.split('\n').map((paragraph: string, index: number) => (
                        <p key={index}>{paragraph}</p>
                    ))}
                </div>
            </article>

            {/* Comments Section */}
            <section className="border-t pt-8">
                <h2 className="text-2xl font-bold mb-6">
                    Bình luận ({comments?.length || 0})
                </h2>

                {user ? (
                    <div className="mb-8">
                        <CommentForm postId={post.id} />
                    </div>
                ) : (
                    <p className="text-gray-500 mb-8">
                        Vui lòng{' '}
                        <a href="/login" className="text-blue-600 hover:text-blue-500">
                            đăng nhập
                        </a>
                        {' '}để bình luận.
                    </p>
                )}

                <RealtimeComments postId={post.id} initialComments={comments || []} />
            </section>
        </main>
    )
}