import { useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getBlogPost } from '../context/ApiContext'
import LoadingSpinner from '../components/LoadingSpinner'

const BlogPost = () => {
  const { id } = useParams()

  const { data: post, isLoading, isError } = useQuery({
    queryKey: ['blog', id],
    queryFn: () => getBlogPost(id).then(res => res.data),
  })

  useEffect(() => {
    if (post) {
      document.title = `${post.title} | Kamesh Dali`
    }
  }, [post])

  if (isLoading) return <LoadingSpinner />

  if (isError || !post) {
    return (
      <div className="min-h-screen py-16 flex flex-col items-center justify-center">
        <p className="text-slate-500 mb-4">Post not found</p>
        <Link to="/blog" className="text-accent-cyan hover:underline">
          ← Back to Blog
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/blog" className="text-accent-cyan hover:underline mb-8 inline-block">
          ← Back to Blog
        </Link>

        <article>
          <h1 className="text-4xl font-bold mb-4">{post.title}</h1>

          <div className="flex items-center gap-4 text-slate-500 mb-8">
            <span>{new Date(post.published_at).toLocaleDateString()}</span>
            <span>•</span>
            <span>{post.read_time_minutes} min read</span>
          </div>

          <div className="prose prose-invert max-w-none">
            {post.content.split('\n').map((paragraph, idx) => (
              paragraph ? (
                <p key={idx} className="text-slate-300 mb-4 leading-relaxed">
                  {paragraph}
                </p>
              ) : (
                <br key={idx} />
              )
            ))}
          </div>
        </article>
      </div>
    </div>
  )
}

export default BlogPost