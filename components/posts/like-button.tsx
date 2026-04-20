'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

interface LikeButtonProps {
    postId: string
    initialLikes: number
    isLikedInitial: boolean
    userId?: string
}

export function LikeButton({ postId, initialLikes, isLikedInitial, userId }: LikeButtonProps) {
    const supabase = createClient()
    const router = useRouter()
    const [likesCount, setLikesCount] = useState(initialLikes)
    const [isLiked, setIsLiked] = useState(isLikedInitial)
    const [loading, setLoading] = useState(false)

    const handleLike = async () => {
        if (!userId) {
            router.push('/login')
            return
        }

        setLoading(true)
        try {
            if (isLiked) {
                // Unlike 
                const { error } = await supabase
                    .from('likes')
                    .delete()
                    .eq('post_id', postId)
                    .eq('user_id', userId)

                if (error) throw error
                setLikesCount(prev => prev - 1)
                setIsLiked(false)
            } else {
                // Like 
                const { error } = await supabase
                    .from('likes')
                    .insert({
                        post_id: postId,
                        user_id: userId,
                    })

                if (error) throw error
                setLikesCount(prev => prev + 1)
                setIsLiked(true)
            }
            router.refresh()
        } catch (err) {
            console.error('Error liking post:', err)
        } finally {
            setLoading(false)
        }
    }

    return (
        <button
            onClick={handleLike}
            disabled={loading}
            className={`flex items-center gap-2 px-4 py-2 rounded-full border transition-all ${
                isLiked 
                ? 'bg-red-50 border-red-200 text-red-600' 
                : 'bg-white border-gray-200 text-gray-600 hover:border-red-200 hover:text-red-600'
            }`}
        >
            <svg 
                xmlns="http://www.w3.org/2000/svg" 
                fill={isLiked ? "currentColor" : "none"} 
                viewBox="0 0 24 24" 
                strokeWidth={1.5} 
                stroke="currentColor" 
                className="w-5 h-5"
            >
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
            </svg>
            <span className="font-medium">{likesCount}</span>
            <span>{isLiked ? 'Đã thích' : 'Thích'}</span>
        </button>
    )
}
