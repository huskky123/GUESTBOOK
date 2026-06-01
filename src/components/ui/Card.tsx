'use client'

import { useState } from 'react'
import { Heart, Trash2 } from 'lucide-react'

interface CardProps {
  id: string
  userId: string
  currentUserId: string
  nickname: string
  content: string
  createdAt: string
  likesCount: number
  isLiked: boolean
  onLikeToggle: () => Promise<void>
  onDelete: () => Promise<void>
}

export default function Card({
  id,
  userId,
  currentUserId,
  nickname,
  content,
  createdAt,
  likesCount,
  isLiked,
  onLikeToggle,
  onDelete,
}: CardProps) {
  const [likeLoading, setLikeLoading] = useState(false)
  const [deleteLoading, setDeleteLoading] = useState(false)

  // Generate consistent premium gradient avatar based on userId
  const getAvatarGradient = (seed: string) => {
    const gradients = [
      'from-rose-400 to-orange-300',
      'from-indigo-400 to-cyan-400',
      'from-emerald-400 to-teal-300',
      'from-purple-400 to-pink-300',
      'from-amber-400 to-red-400',
      'from-fuchsia-400 to-purple-600',
    ]
    let hash = 0
    const str = seed || 'default'
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash)
    }
    const index = Math.abs(hash) % gradients.length
    return gradients[index]
  }

  // Format date to YYYY.MM.DD
  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr)
      const yyyy = date.getFullYear()
      const mm = String(date.getMonth() + 1).padStart(2, '0')
      const dd = String(date.getDate()).padStart(2, '0')
      return `${yyyy}.${mm}.${dd}`
    } catch {
      return dateStr
    }
  }

  const handleLike = async () => {
    if (likeLoading) return
    setLikeLoading(true)
    try {
      await onLikeToggle()
    } finally {
      setLikeLoading(false)
    }
  }

  const handleDelete = async () => {
    if (deleteLoading) return
    if (confirm('确定要删除这条留言吗？此操作无法撤销。')) {
      setDeleteLoading(true)
      try {
        await onDelete()
      } finally {
        setDeleteLoading(false)
      }
    }
  }

  const isOwner = userId === currentUserId
  const firstLetter = nickname ? nickname.charAt(0).toUpperCase() : 'U'

  return (
    <article className="glass-card rounded-2xl p-5 border border-white/60 select-none flex flex-col justify-between min-h-[140px] relative overflow-hidden group">
      {/* Header Info */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3">
          {/* Custom Gradient Avatar */}
          <div
            className={`w-9 h-9 rounded-xl bg-gradient-to-tr ${getAvatarGradient(
              userId
            )} flex items-center justify-center text-white font-bold text-sm shadow-inner shadow-black/10`}
          >
            {firstLetter}
          </div>
          <div>
            <h3 className="font-semibold text-stone-800 text-sm">{nickname}</h3>
            <time className="text-[10px] font-semibold text-stone-400 block tracking-wider mt-0.5">
              {formatDate(createdAt)}
            </time>
          </div>
        </div>

        {/* Delete button (Owner only) */}
        {isOwner && (
          <button
            onClick={handleDelete}
            disabled={deleteLoading}
            className="p-1.5 rounded-lg text-stone-400 hover:text-rose-500 hover:bg-rose-50/50 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all duration-200 disabled:opacity-30"
            title="删除留言"
          >
            {deleteLoading ? (
              <div className="w-3.5 h-3.5 border border-rose-500 border-t-transparent rounded-full animate-spin" />
            ) : (
              <Trash2 className="w-3.5 h-3.5" />
            )}
          </button>
        )}
      </div>

      {/* Main content body */}
      <p className="text-stone-700 text-sm leading-relaxed font-medium mb-4 whitespace-pre-wrap break-words">
        {content}
      </p>

      {/* Footer Like Action */}
      <div className="flex items-center justify-end">
        <button
          onClick={handleLike}
          disabled={likeLoading}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all duration-300 active:scale-90 ${
            isLiked
              ? 'bg-rose-50/80 text-rose-500 hover:bg-rose-100/80 border border-rose-200/30'
              : 'text-stone-400 hover:text-rose-500 hover:bg-rose-50/30 border border-transparent'
          }`}
        >
          <Heart
            className={`w-4 h-4 transition-transform duration-300 ${
              isLiked ? 'fill-rose-500 scale-110' : 'group-hover:scale-105'
            }`}
          />
          <span>{likesCount}</span>
        </button>
      </div>
    </article>
  )
}
