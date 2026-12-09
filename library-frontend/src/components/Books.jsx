import { useState } from 'react'
import { useQuery } from '@apollo/client/react'
import { ALL_BOOKS } from '../queries'

const Books = ({ show }) => {
  const [selectedGenre, setSelectedGenre] = useState(null)

  const allBooksResult = useQuery(ALL_BOOKS, {
    variables: { genre: null },
  })

  const filteredBooksResult = useQuery(ALL_BOOKS, {
    variables: { genre: selectedGenre },
  })

  if (!show) {
    return null
  }

  if (allBooksResult.loading || filteredBooksResult.loading) {
    return <div>loading...</div>
  }

  const allBooks = allBooksResult.data?.allBooks || []
  const books = filteredBooksResult.data?.allBooks || []
  const genres = [...new Set(allBooks.flatMap((b) => b.genres))]

  return (
    <div>
      <h2>books</h2>

      {selectedGenre && (
        <p>
          in genre <b>{selectedGenre}</b>
        </p>
      )}

      <table>
        <tbody>
          <tr>
            <th></th>
            <th>author</th>
            <th>published</th>
          </tr>
          {books.map((b) => (
            <tr key={b.title}>
              <td>{b.title}</td>
              <td>{b.author.name}</td>
              <td>{b.published}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div>
        {genres.map((g) => (
          <button key={g} onClick={() => setSelectedGenre(g)}>
            {g}
          </button>
        ))}
        <button onClick={() => setSelectedGenre(null)}>all genres</button>
      </div>
    </div>
  )
}

export default Books