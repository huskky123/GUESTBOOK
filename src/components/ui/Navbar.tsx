'use client'

import { Heart, LogOut, MessageSquare, User } from 'lucide-react'

interface NavbarProps {
  tab: 'all' | 'my'
  setTab: (tab: 'all' | 'my') => void
  nickname: string
  onLogout: () => Promise<void>
}

export default function Navbar({ tab, setTab, nickname, onLogout }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b border-stone-200/30 select-none">
      <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
        {/* LOGO */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-rose-400 to-indigo-500 flex items-center justify-center text-white shadow-sm shadow-rose-200/50">
            <Heart className="w-4 h-4 fill-white" />
          </div>
          <span className="font-display font-extrabold text-lg bg-gradient-to-r from-rose-500 to-indigo-600 bg-clip-text text-transparent">
            班级留言板
          </span>
        </div>

        {/* User profile & Logout */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-1.5 bg-stone-100 px-3 py-1.5 rounded-full border border-stone-200/40 text-stone-600 text-xs font-semibold">
            <User className="w-3.5 h-3.5 text-stone-400" />
            <span>{nickname || '小可爱'}</span>
          </div>
          <button
            onClick={onLogout}
            title="退出登录"
            className="p-2 rounded-xl text-stone-400 hover:text-rose-500 hover:bg-rose-50/50 transition-all duration-200 active:scale-95 border border-transparent hover:border-rose-100/50"
          >
            <LogOut className="w-4.5 h-4.5" />
          </button>
        </div>
      </div>

      {/* Tabs segment */}
      <div className="max-w-2xl mx-auto px-4 pb-2">
        <div className="flex bg-stone-100/70 p-1 rounded-xl border border-stone-200/30 w-full">
          <button
            onClick={() => setTab('all')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all duration-200 flex items-center justify-center gap-1.5 ${
              tab === 'all'
                ? 'bg-white text-stone-900 shadow-sm border border-stone-200/30'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            全部院系留言
          </button>
          <button
            onClick={() => setTab('my')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all duration-200 flex items-center justify-center gap-1.5 ${
              tab === 'my'
                ? 'bg-white text-stone-900 shadow-sm border border-stone-200/30'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            我发表的留言
          </button>
        </div>
      </div>
    </header>
  )
}
