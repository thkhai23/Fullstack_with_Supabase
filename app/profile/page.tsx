import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { ProfileForm } from '@/components/profile/profile-form'

export const dynamic = 'force-dynamic'

export default async function ProfilePage() {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    // Lấy thông tin profile từ bảng profiles 
    const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

    // Nếu chưa có profile, tạo một đối tượng mặc định với ID của user 
    const displayProfile = profile || {
        id: user.id,
        display_name: '',
        avatar_url: '',
        updated_at: new Date().toISOString(),
    }

    return (
        <main className="max-w-2xl mx-auto px-4 py-12">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Hồ sơ cá nhân</h1>
                <p className="text-gray-600">Thông tin cá nhân và cài đặt tài khoản của bạn.</p>
            </div>

            {/* Profile Overview Card */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-8">
                <div className="h-32 bg-gradient-to-r from-blue-500 to-indigo-600"></div>
                <div className="px-6 pb-6">
                    <div className="relative flex justify-between items-end -mt-12 mb-6">
                        <div className="p-1 bg-white rounded-full">
                            {displayProfile.avatar_url ? (
                                <img 
                                    src={displayProfile.avatar_url} 
                                    alt="Avatar" 
                                    key={displayProfile.avatar_url}
                                    className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-sm"
                                />
                            ) : (
                                <div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center text-gray-400 border-4 border-white shadow-sm">
                                    <svg className="w-12 h-12" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                                    </svg>
                                </div>
                            )}
                        </div>
                    </div>
                    
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">
                            {displayProfile.display_name || 'Chưa đặt tên hiển thị'}
                        </h2>
                        <p className="text-gray-500">{user.email}</p>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold mb-6 border-b pb-4">Chỉnh sửa hồ sơ</h3>
                <ProfileForm 
                    key={displayProfile.updated_at} 
                    profile={displayProfile as any} 
                />
            </div>

            <div className="mt-8 p-4 bg-gray-50 rounded-lg border border-gray-200">
                <p className="text-xs text-gray-400 font-mono">User ID: {user.id}</p>
            </div>
        </main>
    )
}
