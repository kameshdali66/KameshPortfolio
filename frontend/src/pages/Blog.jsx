import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getBlogPosts } from '../context/ApiContext'
import LoadingSpinner from '../components/LoadingSpinner'

const Blog = () => {
  useEffect(() => {
    document.title = 'Blog | Kamesh Dali'
  }, [])

  const { data: posts = [], isLoading } = useQuery({
    queryKey: ['blog'],
    queryFn: () => getBlogPosts().then(res => res.data),
  })

  if (isLoading) return <LoadingSpinner />

  return (
    <div className="min-h-screen py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold mb-8 text-center">Blog</h1>

        <div className="space-y-8">
          {posts.map((post) => (
            <Link
              key={post.id}
              to={`/blog/${post.id}`}
              className="block card hover:border-accent-primary"
            >
              <h2 className="text-2xl font-semibold mb-2">{post.title}</h2>
              <p className="text-slate-400 mb-4">{post.excerpt || post.content?.substring(0, 200)}...</p>
              <div className="flex items-center gap-4 text-sm text-slate-500">
                <span>{new Date(post.published_at).toLocaleDateString()}</span>
                <span>•</span>
                <span>{post.read_time_minutes} min read</span>
              </div>
            </Link>
          ))}
          {posts.length === 0 && (
            <p className="text-slate-500 text-center">No blog posts yet</p>
          )}
        </div>
      </div>
    </div>
  )
}

export default Blog