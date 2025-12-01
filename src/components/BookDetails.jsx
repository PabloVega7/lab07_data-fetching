import { useState, useEffect } from "react";
import BookCard from "./BookCard.jsx";

export default function BookDetails({ book, onDismiss, onViewSimilarBook }) {
  const [bookDetails, setBookDetails] = useState(null);
  const [similarBooks, setSimilarBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBookDetails = async () => {
      if (!book.isbn13) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        // Fetch book details
        const detailsResponse = await fetch(
          `https://api.itbook.store/1.0/books/${book.isbn13}`
        );
        if (!detailsResponse.ok) {
          throw new Error("Failed to fetch book details");
        }
        const detailsData = await detailsResponse.json();
        setBookDetails(detailsData);

        // Fetch similar books based on title, author, or publisher
        // Try multiple search queries to find similar books
        const searchQueries = [];
        if (detailsData.publisher) {
          searchQueries.push(detailsData.publisher);
        }
        if (detailsData.authors) {
          searchQueries.push(detailsData.authors.split(",")[0].trim());
        }
        if (book.title) {
          searchQueries.push(book.title.split(" ")[0]);
        }
        
        // Use the first available query, or default to "javascript"
        const searchQuery = searchQueries[0] || "javascript";
        const searchResponse = await fetch(
          `https://api.itbook.store/1.0/search/${encodeURIComponent(searchQuery)}`
        );
        if (searchResponse.ok) {
          const searchData = await searchResponse.json();
          // Filter out the current book and limit to 6 similar books
          const filtered = searchData.books
            ?.filter((b) => b.isbn13 !== book.isbn13)
            .slice(0, 6) || [];
          setSimilarBooks(filtered);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchBookDetails();
  }, [book.isbn13, book.title]);

  const coverImage = book.image || book.url;
  const displayDetails = bookDetails || book;

  return (
    <div className="book-details">
      <div className="book-details__header">
        <h2>Book Details</h2>
        <button className="book-details__dismiss" onClick={onDismiss}>
          ×
        </button>
      </div>

      {loading ? (
        <div className="book-details__loading">Loading book details...</div>
      ) : error ? (
        <div className="book-details__error">Error: {error}</div>
      ) : (
        <>
          <div className="book-details__content">
            <div className="book-details__cover">
              <img src={coverImage} alt={displayDetails.title} />
            </div>
            <div className="book-details__info">
              <h1 className="book-details__title">{displayDetails.title}</h1>
              {displayDetails.subtitle && (
                <h2 className="book-details__subtitle">
                  {displayDetails.subtitle}
                </h2>
              )}
              <div className="book-details__meta">
                {displayDetails.authors && (
                  <div className="book-details__field">
                    <strong>Author(s):</strong> {displayDetails.authors}
                  </div>
                )}
                {displayDetails.publisher && (
                  <div className="book-details__field">
                    <strong>Publisher:</strong> {displayDetails.publisher}
                  </div>
                )}
                {displayDetails.year && (
                  <div className="book-details__field">
                    <strong>Publication Year:</strong> {displayDetails.year}
                  </div>
                )}
                {displayDetails.pages && (
                  <div className="book-details__field">
                    <strong>Pages:</strong> {displayDetails.pages}
                  </div>
                )}
                {displayDetails.price && (
                  <div className="book-details__field">
                    <strong>Price:</strong> {displayDetails.price}
                  </div>
                )}
                {displayDetails.isbn13 && (
                  <div className="book-details__field">
                    <strong>ISBN-13:</strong> {displayDetails.isbn13}
                  </div>
                )}
                {displayDetails.isbn && (
                  <div className="book-details__field">
                    <strong>ISBN:</strong> {displayDetails.isbn}
                  </div>
                )}
              </div>
              {displayDetails.desc && (
                <div className="book-details__description">
                  <strong>Description:</strong>
                  <p>{displayDetails.desc}</p>
                </div>
              )}
              {displayDetails.url && (
                <a
                  href={displayDetails.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="book-details__link"
                >
                  View on IT Book Store
                </a>
              )}
            </div>
          </div>

          {similarBooks.length > 0 && (
            <div className="book-details__similar">
              <h3>Similar Books</h3>
              <div className="book-details__similar-grid">
                {similarBooks.map((similarBook) => (
                  <BookCard
                    key={similarBook.isbn13}
                    book={similarBook}
                    isSelected={false}
                    onClick={() => {}}
                    onViewDetails={onViewSimilarBook ? () => onViewSimilarBook(similarBook) : undefined}
                  />
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

