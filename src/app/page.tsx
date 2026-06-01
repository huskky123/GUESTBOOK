'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import Navbar from '@/components/ui/Navbar'
import Card from '@/components/ui/Card'
import InputArea from '@/components/ui/InputArea'
import { Heart, MessageSquare, Sparkles } from 'lucide-react'
import confetti from 'canvas-confetti'

interface DisplayPost {
  id: string
  userId: string
  nickname: string
  content: string
  createdAt: string
  likesCount: number
  isLiked: boolean
}

export default function GuestbookPage() {
  const router = useRouter()
  const supabase = createClient()

  const [userId, setUserId] = useState<string | null>(null)
  const [nickname, setNickname] = useState('同学')
  const [posts, setPosts] = useState<DisplayPost[]>([])
  const [tab, setTab] = useState<'all' | 'my'>('all')
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  // Fetch posts and current user profile
  const fetchGuestbooks = useCallback(async (currentUserId: string) => {
    try {
      const { data, error } = await supabase
        .from('guestbooks')
        .select(`
          id,
          content,
          created_at,
          user_id,
          profiles (
            nickname,
            avatar_url
          ),
          likes (
            user_id
          )
        `)
        .is('deleted_at', null)
        .order('created_at', { ascending: false })

      if (error) throw error

      const formatted: DisplayPost[] = (data || []).map((post: any) => {
        const postLikes = post.likes || []
        return {
          id: post.id,
          content: post.content,
          createdAt: post.created_at,
          userId: post.user_id,
          nickname: post.profiles?.nickname || '匿名的同学',
          likesCount: postLikes.length,
          isLiked: postLikes.some((like: any) => like.user_id === currentUserId),
        }
      })
      setPosts(formatted)
    } catch (err: any) {
      console.error('Error fetching guestbooks:', err)
      setErrorMsg('留言板内容加载失败，请刷新页面')
    }
  }, [supabase])

  // Initialize and check auth
  useEffect(() => {
    const initApp = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        router.push('/login')
        return
      }

      setUserId(user.id)

      // Fetch user profile info
      const { data: profile } = await supabase
        .from('profiles')
        .select('nickname')
        .eq('id', user.id)
        .single()

      const nameVal =
        profile?.nickname ||
        user.user_metadata?.nickname ||
        user.email?.split('@')[0] ||
        '同学'
      setNickname(nameVal)

      await fetchGuestbooks(user.id)
      setLoading(false)
    }

    initApp()
  }, [router, supabase, fetchGuestbooks])

  // Set up Realtime subscriptions for dynamic updates
  useEffect(() => {
    if (!userId) return

    const channel = supabase
      .channel('guestbook_realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'guestbooks' },
        () => {
          fetchGuestbooks(userId)
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'likes' },
        () => {
          fetchGuestbooks(userId)
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [userId, supabase, fetchGuestbooks])

  // Handle Logout action
  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  // Handle Submitting a post
  const handlePublish = async (contentStr: string) => {
    if (!userId) return
    try {
      const { error } = await supabase.from('guestbooks').insert({
        user_id: userId,
        content: contentStr,
      })

      if (error) throw error

      // Dynamic success confetti interaction
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.8 },
        colors: ['#fb7185', '#6366f1', '#38bdf8', '#34d399', '#fbbf24'],
      })

      await fetchGuestbooks(userId)
    } catch (err: any) {
      alert(err.message || '发布失败，请重试')
    }
  }

  // Handle like toggle with Optimistic UI updates
  const handleLikeToggle = async (postId: string, currentlyLiked: boolean) => {
    if (!userId) return

    // Optimistically update local posts list state
    setPosts((prevPosts) =>
      prevPosts.map((post) => {
        if (post.id === postId) {
          return {
            ...post,
            isLiked: !currentlyLiked,
            likesCount: currentlyLiked ? post.likesCount - 1 : post.likesCount + 1,
          }
        }
        return post
      })
    )

    try {
      if (currentlyLiked) {
        // Remove like record
        const { error } = await supabase
          .from('likes')
          .delete()
          .eq('user_id', userId)
          .eq('guestbook_id', postId)

        if (error) throw error
      } else {
        // Add like record
        const { error } = await supabase.from('likes').insert({
          user_id: userId,
          guestbook_id: postId,
        })

        if (error) throw error

        // Small heart particle effect
        const randomX = Math.random() * 0.4 + 0.3
        confetti({
          particleCount: 8,
          spread: 30,
          origin: { x: randomX, y: 0.6 },
          colors: ['#f43f5e', '#fb7185'],
        })
      }
    } catch (err: any) {
      console.error('Like toggle failed, reverting state:', err)
      // Revert optimistic update on failure
      setPosts((prevPosts) =>
        prevPosts.map((post) => {
          if (post.id === postId) {
            return {
              ...post,
              isLiked: currentlyLiked,
              likesCount: currentlyLiked ? post.likesCount + 1 : post.likesCount - 1,
            }
          }
          return post
        })
      )
      alert('操作失败，请重试')
    }
  }

  // Handle Soft Delete
  const handleDeletePost = async (postId: string) => {
    if (!userId) return
    try {
      const { error } = await supabase
        .from('guestbooks')
        .update({ deleted_at: new Date().toISOString() })
        .eq('id', postId)

      if (error) throw error

      // Remove immediately from UI
      setPosts((prevPosts) => prevPosts.filter((post) => post.id !== postId))
    } catch (err: any) {
      alert(err.message || '删除失败，请重试')
    }
  }

  // Filter posts based on active tab selection
  const filteredPosts = posts.filter((post) => {
    if (tab === 'my') {
      return post.userId === userId
    }
    return true
  })

  // Skeleton Loader for smooth initial page loads
  const renderSkeletons = () => (
    <div className="space-y-4">
      {[1, 2, 3].map((n) => (
        <div
          key={n}
          className="bg-white/60 border border-white/40 rounded-2xl p-5 min-h-[140px] animate-pulse flex flex-col justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-stone-200" />
            <div className="space-y-2 flex-1">
              <div className="h-4 bg-stone-200 rounded w-1/4" />
              <div className="h-3 bg-stone-200 rounded w-1/6" />
            </div>
          </div>
          <div className="space-y-2 my-4">
            <div className="h-3.5 bg-stone-200 rounded w-full" />
            <div className="h-3.5 bg-stone-200 rounded w-5/6" />
          </div>
          <div className="flex justify-end">
            <div className="h-7 bg-stone-200 rounded-full w-12" />
          </div>
        </div>
      ))}
    </div>
  )

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col pb-[90px]">
      {/* Dynamic Header */}
      {!loading && userId && (
        <Navbar
          tab={tab}
          setTab={setTab}
          nickname={nickname}
          onLogout={handleLogout}
        />
      )}

      {/* Main Board Feed */}
      <main className="flex-1 w-full max-w-2xl mx-auto px-4 py-6">
        {loading ? (
          renderSkeletons()
        ) : errorMsg ? (
          <div className="text-center py-12 text-rose-500 font-semibold glass-card rounded-2xl p-8 border border-rose-100/40">
            {errorMsg}
          </div>
        ) : filteredPosts.length === 0 ? (
          // Empty State view
          <div className="text-center py-16 px-6 glass-card rounded-3xl border border-white/60 flex flex-col items-center select-none">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-rose-100 to-indigo-100 flex items-center justify-center text-rose-400 mb-4 animate-bounce-gentle border border-stone-200/20">
              <MessageSquare className="w-6 h-6 stroke-[1.5]" />
            </div>
            <h3 className="font-semibold text-stone-700 text-base mb-1 font-display">
              {tab === 'my' ? '你还没有发表过留言哦' : '留言板上还没有留言'}
            </h3>
            <p className="text-xs text-stone-400 max-w-xs leading-relaxed">
              {tab === 'my'
                ? '快在下方输入框写下你的第一条温情留言吧，向大家问个好！'
                : '每个精彩的故事都始于一句简单的问候。成为第一个留下印记的人吧！'}
            </p>
          </div>
        ) : (
          // Posts stream feed
          <div className="space-y-4">
            {filteredPosts.map((post) => (
              <Card
                key={post.id}
                id={post.id}
                userId={post.userId}
                currentUserId={userId || ''}
                nickname={post.nickname}
                content={post.content}
                createdAt={post.createdAt}
                likesCount={post.likesCount}
                isLiked={post.isLiked}
                onLikeToggle={() => handleLikeToggle(post.id, post.isLiked)}
                onDelete={() => handleDeletePost(post.id)}
              />
            ))}
          </div>
        )}
      </main>

      {/* Sticky footer input editor */}
      {!loading && userId && <InputArea onSubmit={handlePublish} />}
    </div>
  )
}
