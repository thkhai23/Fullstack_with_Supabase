'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Post, PostStatus } from '@/types/database'

interface PostFormProps {
    post?: Post
}

export function PostForm({ post }: PostFormProps) {
    const router = useRouter()
    const supabase = createClient()
    const isEditing = !!post

    const [title, setTitle] = useState(post?.title || '')
    const [content, setContent] = useState(post?.content || '')
    const [excerpt, setExcerpt] = useState(post?.excerpt || '')
    const [status, setStatus] = useState<PostStatus>(post?.status || 'draft')
    const [imageUrl, setImageUrl] = useState(post?.image_url || '')
    const [uploading, setUploading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [loading, setLoading] = useState(false)

    const handleUpload = async (e: any) => {
        try {
            setUploading(true)
            const file = e.target.files[0]
            if (!file) return

            const fileName = `${Date.now()}-${file.name}`
            const { error: uploadError } = await supabase.storage
                .from('post-images')
                .upload(fileName, file)

            if (uploadError) throw uploadError

            const { data } = supabase.storage
                .from('post-images')
                .getPublicUrl(fileName)

            console.log('Image URL:', data.publicUrl)
            setImageUrl(data.publicUrl)
        } catch (err: any) {
            alert('Upload lỗi: ' + err.message)
        } finally {
            setUploading(false)
        }
    }

    const generateSlug = (text: string) => {
        return text
            .toLowerCase()
            .replace(/[^\w ]+/g, '')
            .replace(/ +/g, '-')
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError(null)
        setLoading(true)

        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) {
                setError('Bạn cần đăng nhập để thực hiện thao tác này')
                return
            }

            const slug = generateSlug(title)
            const postData: any = {
                title,
                content,
                excerpt,
                status,
                slug,
                image_url: imageUrl,
                author_id: user.id,
            }

            if (status === 'published' && (!post || post.status === 'draft')) {
                postData.published_at = new Date().toISOString()
            }

            if (isEditing) {
                const { error } = await supabase
                    .from('posts')
                    .update(postData)
                    .eq('id', post.id)
                if (error) throw error
                alert('Cập nhật thành công!')
            } else {
                const { error } = await supabase
                    .from('posts')
                    .insert(postData)
                if (error) throw error
                alert('Tạo bài viết thành công!')
            }

            router.push('/dashboard')
            router.refresh()
        } catch (err: any) {
            setError(err.message || 'Có lỗi xảy ra.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
                <div className="bg-red-50 text-red-500 p-3 rounded-md text-sm">
                    {error}
                </div>
            )}

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ảnh đại diện bài viết
                </label>
                <div className="flex items-center gap-4">
                    <input 
                        type="file" 
                        onChange={handleUpload} 
                        accept="image/*"
                        className="text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                    />
                    {uploading && <span className="text-sm text-gray-500">Đang tải...</span>}
                </div>
                {imageUrl && (
                    <div className="mt-4">
                        <img src={imageUrl} alt="Preview" className="w-40 h-24 object-cover rounded-md border" />
                    </div>
                )}
            </div>

            <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-700">Tiêu đề *</label>
                <input
                    id="title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                />
            </div>

            <div>
                <label htmlFor="excerpt" className="block text-sm font-medium text-gray-700">Tóm tắt</label>
                <input
                    id="excerpt"
                    type="text"
                    value={excerpt}
                    onChange={(e) => setExcerpt(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
                />
            </div>

            <div>
                <label htmlFor="content" className="block text-sm font-medium text-gray-700">Nội dung</label>
                <textarea
                    id="content"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    rows={10}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm font-mono"
                />
            </div>

            <div>
                <label htmlFor="status" className="block text-sm font-medium text-gray-700">Trạng thái</label>
                <select
                    id="status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as PostStatus)}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
                >
                    <option value="draft">Bản nháp</option>
                    <option value="published">Xuất bản</option>
                </select>
            </div>

            <div className="flex justify-end gap-4">
                <button type="button" onClick={() => router.back()} className="px-4 py-2 text-gray-700">Hủy</button>
                <button
                    type="submit"
                    disabled={loading || uploading}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                >
                    {loading ? 'Đang lưu...' : isEditing ? 'Cập nhật' : 'Tạo bài viết'}
                </button>
            </div>
        </form>
    )
}