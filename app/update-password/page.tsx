'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function UpdatePasswordPage() {
    const supabase = createClient()

    const [password, setPassword] = useState('')
    const [confirm, setConfirm] = useState('')
    const [message, setMessage] = useState('')
    const [loading, setLoading] = useState(false)

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault()

        if (password !== confirm) {
            setMessage('❌ Mật khẩu không khớp')
            return
        }

        setLoading(true)
        setMessage('')

        const { error } = await supabase.auth.updateUser({
            password: password
        })

        if (error) {
            setMessage('❌ ' + error.message)
        } else {
            setMessage('✅ Đổi mật khẩu thành công!')
        }

        setLoading(false)
    }

    return (
        <div className="p-10 max-w-md mx-auto">
            <h1 className="text-xl font-bold mb-4">Đổi mật khẩu</h1>

            <form onSubmit={handleUpdate}>
                <input
                    type="password"
                    placeholder="Mật khẩu mới"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="border p-2 w-full mb-4"
                    required
                />

                <input
                    type="password"
                    placeholder="Nhập lại mật khẩu"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    className="border p-2 w-full mb-4"
                    required
                />

                <button
                    type="submit"
                    disabled={loading}
                    className="bg-green-500 text-white p-2 w-full"
                >
                    {loading ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}
                </button>
            </form>

            {message && <p className="mt-4">{message}</p>}
        </div>
    )
}