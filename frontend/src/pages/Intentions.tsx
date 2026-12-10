import { useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  Target,
  Plus,
  CalendarDays,
  Flag,
  X,
  CheckCircle2,
  Trash2,
  Search,
  ArrowUpDown,
  ListFilter,
  CircleAlert,
  ClipboardList,
} from 'lucide-react'

import {
  createIntention,
  deleteIntention,
  getIntentions,
  type Intention as ApiIntention,
  type Priority,
} from '../api/intentions'

import './Intentions.css'

type Status = 'Active'
type FilterStatus = 'All' | Status
type SortOption = 'newest' | 'priority'

interface Intention {
  id: number
  title: string
  description: string
  priority: Priority
  status: Status
  createdAt: number
}

const priorityWeight: Record<Priority, number> = {
  High: 3,
  Medium: 2,
  Low: 1,
}

function formatDate(date: string) {
  if (!date) return 'Unknown'

  return new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function mapIntention(item: ApiIntention): Intention {
  const normalizedPriority = ['High', 'Medium', 'Low'].includes(item.priority)
    ? (item.priority as Priority)
    : 'Medium'

  return {
    id: item.intention_id,
    title: item.title,
    description: item.description ?? '',
    priority: normalizedPriority,
    status: 'Active',
    createdAt: new Date(item.created_at).getTime(),
  }
}

function Intentions() {
  const [intentions, setIntentions] = useState<Intention[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [error, setError] = useState('')

  const [isModalOpen, setIsModalOpen] = useState(false)

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState<Priority>('Medium')

  const [searchQuery, setSearchQuery] = useState('')
  const [activeFilter, setActiveFilter] = useState<FilterStatus>('All')
  const [sortOption, setSortOption] = useState<SortOption>('newest')

  // Fetch intentions from backend
  useEffect(() => {
    let cancelled = false

    async function fetchIntentions() {
      try {
        const data = await getIntentions()

        if (!cancelled) {
          setIntentions(data.map(mapIntention))
          setError('')
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load intentions.',
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void fetchIntentions()

    return () => {
      cancelled = true
    }
  }, [])

  // Summary calculations
  const totalIntentions = intentions.length
  const activeIntentions = intentions.length
  const completedIntentions = 0
  const overdueIntentions = 0

  const completionPercentage =
    totalIntentions === 0
      ? 0
      : Math.round((completedIntentions / totalIntentions) * 100)

  // Search, filter and sort intentions
  const filteredIntentions = useMemo(() => {
    let result = intentions.filter((item) => {
      const matchesSearch =
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase())

      const matchesFilter =
        activeFilter === 'All' || item.status === activeFilter

      return matchesSearch && matchesFilter
    })

    result = [...result].sort((a, b) => {
      if (sortOption === 'priority') {
        return priorityWeight[b.priority] - priorityWeight[a.priority]
      }

      return b.createdAt - a.createdAt
    })

    return result
  }, [intentions, searchQuery, activeFilter, sortOption])

  const closeModal = () => {
    setIsModalOpen(false)
    setTitle('')
    setDescription('')
    setPriority('Medium')
  }

  const openAddModal = () => {
    setTitle('')
    setDescription('')
    setPriority('Medium')
    setError('')
    setIsModalOpen(true)
  }

  // Create intention through backend
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const trimmedTitle = title.trim()

    if (!trimmedTitle) return

    setSubmitting(true)
    setError('')

    try {
      const created = await createIntention({
        title: trimmedTitle,
        description: description.trim() || null,
        priority,
      })

      setIntentions((previous) => [
        mapIntention(created),
        ...previous,
      ])

      closeModal()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to create intention.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  // Delete intention through backend
  const handleDelete = async (id: number) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this intention? This action cannot be undone.',
    )

    if (!confirmed) return

    setDeletingId(id)
    setError('')

    try {
      await deleteIntention(id)

      setIntentions((previous) =>
        previous.filter((item) => item.id !== id),
      )
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to delete intention.',
      )
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="intentions-page">

      {/* Page heading */}
      <div className="intentions-header">
        <div>
          <span className="section-eyebrow">GOAL MANAGEMENT</span>
          <h2>My Intentions</h2>
          <p>Define your goals and stay focused on what matters.</p>
        </div>

        <button
          className="add-intention-button"
          type="button"
          onClick={openAddModal}
        >
          <Plus size={18} />
          Add Intention
        </button>
      </div>

      {/* Summary cards */}
      <div className="intention-summary-grid">

        <article className="intention-summary-card">
          <div className="summary-card-icon purple">
            <Target size={20} />
          </div>
          <span>Total Intentions</span>
          <h3>{totalIntentions}</h3>
        </article>

        <article className="intention-summary-card">
          <div className="summary-card-icon blue">
            <ClipboardList size={20} />
          </div>
          <span>Active Intentions</span>
          <h3>{activeIntentions}</h3>
        </article>

        <article className="intention-summary-card">
          <div className="summary-card-icon green">
            <CheckCircle2 size={20} />
          </div>
          <span>Completed Intentions</span>
          <h3>{completedIntentions}</h3>
        </article>

        <article className="intention-summary-card">
          <div className="summary-card-icon orange">
            <CircleAlert size={20} />
          </div>
          <span>Overdue Intentions</span>
          <h3>{overdueIntentions}</h3>
        </article>

      </div>

      {/* Completion progress */}
      <section className="intention-progress-card">
        <div className="progress-heading">
          <div>
            <h3>Overall Progress</h3>
            <p>Your intention completion rate</p>
          </div>

          <strong>{completionPercentage}%</strong>
        </div>

        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${completionPercentage}%` }}
          />
        </div>

        <span className="progress-caption">
          {completedIntentions} of {totalIntentions} intentions completed
        </span>
      </section>

      {/* Intentions section */}
      <section className="intentions-section">

        <div className="intentions-section-heading">
          <div>
            <h3>All Intentions</h3>
            <p>Manage your current goals and priorities.</p>
          </div>

          <span className="intention-result-count">
            {filteredIntentions.length} results
          </span>
        </div>

        {/* Search and filters */}
        <div className="intention-toolbar">

          <div className="intention-search">
            <Search size={18} />

            <input
              type="search"
              placeholder="Search intentions..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          </div>

          <div className="intention-toolbar-controls">

            <div className="intention-filter">
              <ListFilter size={16} />

              <select
                value={activeFilter}
                onChange={(event) =>
                  setActiveFilter(event.target.value as FilterStatus)
                }
                aria-label="Filter intentions"
              >
                <option value="All">All Intentions</option>
                <option value="Active">Active</option>
              </select>
            </div>

            <div className="intention-sort">
              <ArrowUpDown size={16} />

              <select
                value={sortOption}
                onChange={(event) =>
                  setSortOption(event.target.value as SortOption)
                }
                aria-label="Sort intentions"
              >
                <option value="newest">Recently Added</option>
                <option value="priority">Priority</option>
              </select>
            </div>

          </div>
        </div>

        {/* API error */}
        {error && (
          <div className="auth-error" role="alert">
            {error}
          </div>
        )}

        {/* Intentions list */}
        <div className="intentions-list">

          {loading ? (
            <div className="intentions-empty-state">
              <h3>Loading intentions...</h3>
              <p>Fetching your intentions from the database.</p>
            </div>
          ) : filteredIntentions.length > 0 ? (
            filteredIntentions.map((intention) => (
              <article
                className="intention-card"
                key={intention.id}
              >
                <div className="intention-card-main">

                  <div className="intention-card-icon">
                    <Target size={21} />
                  </div>

                  <div className="intention-card-content">

                    <div className="intention-title-row">
                      <h3>{intention.title}</h3>

                      <span className="intention-status active">
                        Active
                      </span>
                    </div>

                    <p className="intention-description">
                      {intention.description || 'No description provided.'}
                    </p>

                    <div className="intention-card-meta">

                      <span
                        className={`intention-priority ${intention.priority.toLowerCase()}`}
                      >
                        <Flag size={13} />
                        {intention.priority} Priority
                      </span>

                      <span className="intention-due-date">
                        <CalendarDays size={13} />
                        Created {formatDate(new Date(intention.createdAt).toISOString())}
                      </span>

                    </div>

                    <div className="intention-actions">

                      <button
                        className="delete-intention-button"
                        type="button"
                        onClick={() => void handleDelete(intention.id)}
                        disabled={deletingId === intention.id}
                      >
                        <Trash2 size={15} />
                        {deletingId === intention.id ? 'Deleting...' : 'Delete'}
                      </button>

                    </div>
                  </div>
                </div>
              </article>
            ))
          ) : (
            <div className="intentions-empty-state">
              <div className="empty-state-icon">
                <ClipboardList size={28} />
              </div>

              <h3>No intentions found</h3>

              <p>
                {searchQuery
                  ? 'Try changing your search term or filters.'
                  : 'Start by creating your first intention.'}
              </p>

              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                >
                  Clear Search
                </button>
              )}
            </div>
          )}

        </div>
      </section>

      {/* Add Modal */}
      {isModalOpen && (
        <div
          className="intention-modal-overlay"
          onClick={closeModal}
        >
          <div
            className="intention-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="intention-modal-title"
            onClick={(event) => event.stopPropagation()}
          >

            <div className="intention-modal-header">
              <div>
                <span className="section-eyebrow">NEW GOAL</span>

                <h2 id="intention-modal-title">
                  Add Intention
                </h2>
              </div>

              <button
                className="intention-modal-close"
                type="button"
                onClick={closeModal}
                aria-label="Close dialog"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <div className="intention-form-group">
                <label htmlFor="intention-title">Title</label>

                <input
                  id="intention-title"
                  type="text"
                  placeholder="What do you want to accomplish?"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  maxLength={200}
                  required
                />
              </div>

              <div className="intention-form-group">
                <label htmlFor="intention-description">
                  Description
                </label>

                <textarea
                  id="intention-description"
                  placeholder="Add some details about your goal..."
                  value={description}
                  onChange={(event) =>
                    setDescription(event.target.value)
                  }
                  rows={3}
                />
              </div>

              <div className="intention-form-group">
                <label htmlFor="intention-priority">
                  Priority
                </label>

                <select
                  id="intention-priority"
                  value={priority}
                  onChange={(event) =>
                    setPriority(event.target.value as Priority)
                  }
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>

              {error && (
                <div className="auth-error" role="alert">
                  {error}
                </div>
              )}

              <div className="intention-modal-actions">

                <button
                  className="intention-cancel-button"
                  type="button"
                  onClick={closeModal}
                  disabled={submitting}
                >
                  Cancel
                </button>

                <button
                  className="intention-save-button"
                  type="submit"
                  disabled={submitting}
                >
                  {submitting ? 'Saving...' : 'Save Intention'}
                </button>

              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}

export default Intentions