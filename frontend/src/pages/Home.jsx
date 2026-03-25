import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getSkills, getExperience, getProjects } from '../context/ApiContext'
import LoadingSpinner from '../components/LoadingSpinner'

/**
 * Safely parse a JSON string, returning fallback on error.
 */
function safeJsonParse(str, fallback = []) {
  try {
    return JSON.parse(str || JSON.stringify(fallback))
  } catch {
    return fallback
  }
}

const Home = () => {
  useEffect(() => {
    document.title = 'Kamesh Dali — Senior Java Engineer & Interview Coach'
  }, [])

  const { data: skills = [], isLoading: skillsLoading } = useQuery({
    queryKey: ['skills'],
    queryFn: () => getSkills().then(res => res.data),
  })

  const { data: experience = [], isLoading: expLoading } = useQuery({
    queryKey: ['experience'],
    queryFn: () => getExperience().then(res => res.data),
  })

  const { data: projects = [], isLoading: projLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: () => getProjects().then(res => res.data),
  })

  const featuredProjects = projects.slice(0, 4)
  const isLoading = skillsLoading || expLoading || projLoading

  if (isLoading) return <LoadingSpinner />

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="py-20 md:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Hi, I'm <span className="text-accent-cyan">Kamesh Dali</span>
            </h1>
            <p className="text-xl text-slate-400 mb-8 max-w-2xl mx-auto">
              Senior Java Backend Engineer specializing in Spring Boot, PostgreSQL, and building scalable APIs.
              I also help fellow engineers prepare for interviews and career growth.
            </p>
            <div className="flex justify-center gap-4">
              <Link to="/projects" className="btn-primary">
                View Projects
              </Link>
              <Link to="/booking" className="btn-secondary">
                Book a Session
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-16 bg-bg-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold mb-8 text-center">About Me</h2>
          <div className="max-w-3xl mx-auto text-slate-400 space-y-4">
            <p>
              I'm a backend engineer with expertise in Java 8+, Spring Boot, and PostgreSQL.
              I've spent years building robust REST APIs and microservices for enterprise applications.
            </p>
            <p>
              Beyond coding, I'm passionate about helping other engineers grow. I offer
              interview preparation sessions and career counseling for technical professionals.
            </p>
            <p>
              Currently working on GenAI projects and exploring the intersection of
              AI agents with enterprise software development.
            </p>
          </div>
        </div>
      </section>

      {/* Skills Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold mb-8 text-center">Skills</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {skills.map((skill) => (
              <div key={skill.id} className="card text-center">
                <span className="text-accent-cyan font-medium">{skill.name}</span>
                <p className="text-xs text-slate-500 mt-1">{skill.category}</p>
              </div>
            ))}
            {skills.length === 0 && (
              <p className="text-slate-500 text-center col-span-4">No skills added yet</p>
            )}
          </div>
        </div>
      </section>

      {/* Experience Section */}
      <section className="py-16 bg-bg-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold mb-8 text-center">Experience</h2>
          <div className="max-w-3xl mx-auto space-y-6">
            {experience.map((exp) => (
              <div key={exp.id} className="card">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-100">{exp.role}</h3>
                    <p className="text-accent-cyan">{exp.company}</p>
                  </div>
                  <span className="text-sm text-slate-500">
                    {exp.start_date} - {exp.end_date || 'Present'}
                  </span>
                </div>
                <p className="text-slate-400 text-sm">{exp.description}</p>
              </div>
            ))}
            {experience.length === 0 && (
              <p className="text-slate-500 text-center">No experience added yet</p>
            )}
          </div>
        </div>
      </section>

      {/* Featured Projects */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-3xl font-bold">Featured Projects</h2>
            <Link to="/projects" className="text-accent-cyan hover:underline">
              View All →
            </Link>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProjects.map((project) => (
              <div key={project.id} className="card">
                {project.image_url && (
                  <img
                    src={project.image_url}
                    alt={project.title}
                    className="w-full h-40 object-cover rounded-lg mb-4"
                  />
                )}
                <h3 className="text-lg font-semibold mb-2">{project.title}</h3>
                <p className="text-slate-400 text-sm mb-3 line-clamp-2">{project.description}</p>
                <div className="flex flex-wrap gap-2">
                  {safeJsonParse(project.tech_stack).map((tech, idx) => (
                    <span key={idx} className="text-xs bg-bg-elevated px-2 py-1 rounded">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            ))}
            {projects.length === 0 && (
              <p className="text-slate-500 text-center col-span-4">No projects yet</p>
            )}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-bg-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">Let's Work Together</h2>
          <p className="text-slate-400 mb-8 max-w-xl mx-auto">
            Need help with your next project or want to prepare for your next interview?
            Book a session with me.
          </p>
          <div className="flex justify-center gap-4">
            <Link to="/contact" className="btn-primary">
              Contact Me
            </Link>
            <Link to="/booking" className="btn-secondary">
              Book a Session
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Home