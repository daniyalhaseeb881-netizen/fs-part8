import { useState } from 'react'
import { useMutation } from '@apollo/client'
import { ALL_AUTHORS, ALL_BOOKS, CREATE_BOOK } from '../queries'

const updateBookCache = (cache, query, addedBook) => {
  const existing = cache.readQuery(query)
  if (!existing) return

  const alreadyExists = existing.allBooks.some(
    (b) => b.title === addedBook.title
  )
  if (alreadyExists) return

  cache.writeQuery({
    ...query,
    data: {
      allBooks: existing.allBooks.concat(addedBook),
    },
  })
}

const NewBook = ({ show, setError }) => {
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [published, setPublished] = useState('')
  const [genre, setGenre] = useState('')
  const [genres, setGenres] = useState([])

  const [createBook] = useMutation(CREATE_BOOK, {
    refetchQueries: [{ query: ALL_AUTHORS }],
    onError: (error) => {
      setError(error.message)
    },
    update: (cache, response) => {
      const addedBook = response.data.addBook
      updateBookCache(
        cache,
        { query: ALL_BOOKS, variables: { genre: null } },
        addedBook
      )
      updateBookCache(cache, { query: ALL_BOOKS }, addedBook)
      addedBook.genres.forEach((g) => {
        updateBookCache(
          cache,
          { query: ALL_BOOKS, variables: { genre: g } },
          addedBook
        )
      })
    },
  })

  if (!show) {
    return null
  }

  const submit = async (event) => {
    event.preventDefault()

    try {
      await createBook({
        variables: {
          title,
          author,
          published: Number(published),
          genres,
        },
      })
    } catch (e) {
      // handled by onError
    }

    setTitle('')
    setPublished('')
    setAuthor('')
    setGenres([])
    setGenre('')
  }

  const addGenre = () => {
    if (genre.trim()) {
      setGenres(genres.concat(genre.trim()))
      setGenre('')
    }
  }

  return (
    <div>
      <form onSubmit={submit}>
        <div>
          <label htmlFor="title">title</label>{' '}
          <input
            id="title"
            value={title}
            onChange={({ target }) => setTitle(target.value)}
          />
        </div>
        <div>
          <label htmlFor="author">author</label>{' '}
          <input
            id="author"
            value={author}
            onChange={({ target }) => setAuthor(target.value)}
          />
        </div>
        <div>
          <label htmlFor="published">published</label>{' '}
          <input
            id="published"
            type="number"
            value={published}
            onChange={({ target }) => setPublished(target.value)}
          />
        </div>
        <div>
          <label htmlFor="genre">genre</label>{' '}
          <input
            id="genre"
            value={genre}
            onChange={({ target }) => setGenre(target.value)}
          />
          <button onClick={addGenre} type="button">
            add genre
          </button>
        </div>
        <div>genres: {genres.join(' ')}</div>
        <button type="submit">create book</button>
      </form>
    </div>
  )
}

export default NewBook