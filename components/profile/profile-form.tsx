'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Profile } from '@/types/database'

interface ProfileFormProps {
    profile: Profile
}

export function ProfileForm({ profile }: ProfileFormProps) {
    const router = useRouter()
    const supabase = createClient()
    const [loading, setLoading] = useState(false)
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
    
    const [displayName, setDisplayName] = useState(profile.display_name || '')
    const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url || '')

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setMessage(null)

        try {
            const { error } = await supabase
                .from('profiles')
                .upsert({
                    id: profile.id,
                    display_name: displayName,
                    avatar_url: avatarUrl,
                    updated_at: new Date().toISOString(),
                })

            if (error) throw error
            setMessage({ type: 'success', text: 'Cập nhật thông tin thành công!' })
            router.refresh()
        } catch (err: any) {
            setMessage({ type: 'error', text: err.message || 'Có lỗi xảy ra khi cập nhật' })
        } finally {
            setLoading(false)
        }
    }

    return (
        <form onSubmit={handleUpdate} className="space-y-6 bg-white p-6 rounded-lg shadow border border-gray-200">
            {message && (
                <div className={`p-4 rounded-md text-sm ${
                    message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                }`}>
                    {message.text}
                </div>
            )}

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tên hiển thị
                </label>
                <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Nhập tên hiển thị của bạn"
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    URL Ảnh đại diện
                </label>
                <input
                    type="text"
                    value={avatarUrl}
                    onChange={(e) => setAvatarUrl(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    placeholder="https://example.com/avatar.jpg"
                />
                {avatarUrl && (
                    <div className="mt-2">
                        <p className="text-xs text-gray-500 mb-1">Xem trước:</p>
                        <img 
                            src={avatarUrl} 
                            alt="Avatar preview" 
                            className="w-16 h-16 rounded-full object-cover border border-gray-200"
                            onError={(e) => (e.currentTarget.style.display = 'none')}
                        />
                    </div>
                )}
            </div>

            <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
                {loading ? 'Đang lưu...' : 'Lưu thay đổi'}
            </button>
        </form>
    )
}
