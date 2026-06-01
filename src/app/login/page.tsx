'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { Mail, Lock, User, Sparkles, LogIn, Heart } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()
  const supabase = createClient()

  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [nickname, setNickname] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess(null)

    if (!email || !password) {
      setError('请填入所有必需字段')
      setLoading(false)
      return
    }

    try {
      if (isLogin) {
        // Login Flow
        const { error: loginError } = await supabase.auth.signInWithPassword({
          email,
          password,
        })

        if (loginError) {
          setError(loginError.message === 'Invalid login credentials' ? '邮箱或密码不正确' : loginError.message)
          setLoading(false)
          return
        }

        setSuccess('登录成功！正在跳转...')
        setTimeout(() => {
          router.push('/')
          router.refresh()
        }, 1000)
      } else {
        // Signup Flow
        if (!nickname.trim()) {
          setError('请输入您在留言板显示的昵称')
          setLoading(false)
          return
        }

        const { data, error: signupError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              nickname: nickname.trim(),
            },
          },
        })

        if (signupError) {
          setError(signupError.message)
          setLoading(false)
          return
        }

        // Check if session is already created (email confirmation is off)
        if (data.session) {
          setSuccess('注册并登录成功！正在跳转...')
          setTimeout(() => {
            router.push('/')
            router.refresh()
          }, 1000)
        } else {
          setSuccess('注册成功！请登录以继续。')
          setIsLogin(true)
          setLoading(false)
        }
      }
    } catch (err: any) {
      setError(err?.message || '发生未知错误，请重试')
      setLoading(false)
    }
  }

  return (
    <main className="flex-1 flex flex-col items-center justify-center p-4 relative overflow-hidden bg-stone-50 select-none">
      {/* Background Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] max-w-[600px] max-h-[600px] rounded-full bg-rose-200/30 blur-[80px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] max-w-[600px] max-h-[600px] rounded-full bg-indigo-200/20 blur-[80px] pointer-events-none" />

      {/* Main Container */}
      <div className="w-full max-w-[440px] z-10">
        {/* Title Brand */}
        <div className="text-center mb-8 flex flex-col items-center">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-rose-400 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-rose-200 mb-3 animate-bounce-gentle">
            <Heart className="w-6 h-6 fill-white" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-rose-500 to-indigo-600 bg-clip-text text-transparent font-display">
            我们班的留言板
          </h1>
          <p className="text-stone-500 text-sm mt-1">
            Our Class Guestbook • 院系心声实时互动
          </p>
        </div>

        {/* Card */}
        <div className="glass-card rounded-3xl p-8 border border-white/60">
          {/* Tab Selection */}
          <div className="flex bg-stone-100/80 p-1.5 rounded-2xl mb-8 relative border border-stone-200/40">
            <button
              type="button"
              onClick={() => { setIsLogin(true); setError(null); }}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-xl transition-all duration-300 flex items-center justify-center gap-1.5 ${
                isLogin
                  ? 'bg-white text-stone-900 shadow-sm'
                  : 'text-stone-500 hover:text-stone-800'
              }`}
            >
              <LogIn className="w-4 h-4" />
              同学登录
            </button>
            <button
              type="button"
              onClick={() => { setIsLogin(false); setError(null); }}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-xl transition-all duration-300 flex items-center justify-center gap-1.5 ${
                !isLogin
                  ? 'bg-white text-stone-900 shadow-sm'
                  : 'text-stone-500 hover:text-stone-800'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              新同学注册
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Nickname (Register Only) */}
            {!isLogin && (
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-stone-500 uppercase tracking-wider block">
                  留言板昵称
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-stone-400 pointer-events-none">
                    <User className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    required
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    placeholder="例如：张三、小明同学"
                    maxLength={15}
                    className="w-full pl-10 pr-4 py-3 rounded-2xl glass-input text-sm text-stone-800 placeholder-stone-400 font-medium"
                  />
                </div>
              </div>
            )}

            {/* Email */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-500 uppercase tracking-wider block">
                电子邮箱
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-stone-400 pointer-events-none">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@university.edu"
                  className="w-full pl-10 pr-4 py-3 rounded-2xl glass-input text-sm text-stone-800 placeholder-stone-400 font-medium"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-500 uppercase tracking-wider block">
                登录密码
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-stone-400 pointer-events-none">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="输入不少于6位的密码"
                  minLength={6}
                  className="w-full pl-10 pr-4 py-3 rounded-2xl glass-input text-sm text-stone-800 placeholder-stone-400 font-medium"
                />
              </div>
            </div>

            {/* Status Messages */}
            {error && (
              <div className="text-xs font-semibold text-rose-500 bg-rose-50/70 border border-rose-100 p-3.5 rounded-2xl text-center animate-pulse-subtle">
                {error}
              </div>
            )}
            {success && (
              <div className="text-xs font-semibold text-emerald-600 bg-emerald-50/70 border border-emerald-100 p-3.5 rounded-2xl text-center">
                {success}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 bg-gradient-to-r from-rose-400 via-rose-500 to-indigo-500 text-white font-bold text-sm rounded-2xl shadow-lg hover:shadow-xl hover:opacity-95 active:scale-[0.98] transition-all duration-200 disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : isLogin ? (
                <>
                  <LogIn className="w-4 h-4" />
                  进入留言板
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  即刻创建账户
                </>
              )}
            </button>
          </form>
        </div>

        {/* Footer Meta */}
        <p className="text-center text-xs text-stone-400 mt-6 select-none">
          © {new Date().getFullYear()} 我们班的留言板. All rights reserved.
        </p>
      </div>
    </main>
  )
}
