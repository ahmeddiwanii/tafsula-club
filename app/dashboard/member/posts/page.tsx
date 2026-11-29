"use client"

import { useEffect, useState } from "react"
import MemberLayout from "@/components/layout/member-layout"
import { PostsComponent } from "@/components/posts-component"
import {
  MemberEmpty,
  MemberLoading,
  MemberPageHeader,
  MemberPanel,
} from "@/components/member/ui"

interface Post {
  id: string
  title: string
  content: string
  imageUrl?: string
  status: string
  author: { id: string; name: string; email: string }
  createdAt: string
  taggedUserIds?: string
  comments?: { id: string; content: string; author: { id: string; name: string } }[]
  likes?: { userId: string }[]
}

export default function MemberPostsPage() {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)

  const fetchPosts = async () => {
    try {
      setLoading(true)
      const res = await fetch(`/api/posts?approved=true&limit=20`)
      const data = await res.json()
      setPosts(data.posts || [])
    } catch (error) {
      console.error("Error fetching posts:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPosts()
  }, [])

  return (
    <MemberLayout>
      <div className="mx-auto w-full max-w-4xl space-y-6 pb-12">
        <MemberPageHeader
          title="News"
          subtitle="Updates from your club — clear and easy to follow."
        />

        {loading ? (
          <MemberLoading />
        ) : posts.length === 0 ? (
          <MemberEmpty
            title="No news yet"
            body="When the bureau posts, it will show up here."
          />
        ) : (
          <MemberPanel>
            <PostsComponent posts={posts as any} onRefreshAction={fetchPosts} canApprove={false} />
          </MemberPanel>
        )}
      </div>
    </MemberLayout>
  )
}
