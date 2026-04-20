'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function ForgotPasswordPage() {
    const supabase = createClient()

    const [email, setEmail] = useState('')
    const [message, setMessage] = useState('')
    const [loading, setLoading] = useState(false)

    const handleReset = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setMessage('')

        const { error } = await supabase.auth.resetPasswordForEmail(email, {
            redirectTo: 'http://localhost:3000/update-password'
        })

        if (error) {
            setMessage('❌ ' + error.message)
        } else {
            setMessage('✅ Đã gửi email reset mật khẩu!')
        }

        setLoading(false)
    }

    return (
        <div className="p-10 max-w-md mx-auto">
            <h1 className="text-xl font-bold mb-4">Quên mật khẩu</h1>

            <form onSubmit={handleReset}>
                <input
                    type="email"
                    placeholder="Nhập email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="border p-2 w-full mb-4"
                    required
                />

                <button
                    type="submit"
                    disabled={loading}
                    className="bg-blue-500 text-white p-2 w-full"
                >
                    {loading ? 'Đang gửi...' : 'Gửi link reset'}
                </button>
            </form>

            {message && <p className="mt-4">{message}</p>}
        </div>
    )
}