import { useState, useEffect } from "react";
import BookCard from "./BookCard.jsx";
import AddCard from "./AddCard.jsx";
import Modal from "./Modal.jsx";
import BookDetails from "./BookDetails.jsx";
import books from "../../data/books.json";

export default function BookGrid({ loans = [], onViewChange }) {
  // Load books from localStorage or initialize with books.json
  const loadBooksFromStorage = () => {
    const storedBooks = localStorage.getItem("booksList");
    if (storedBooks) {
      return JSON.parse(storedBooks);
    }
    return books.map((book) => ({ ...book, selected: false }));
  };

  // Initialize books with selected property set to false
  const [booksList, setBooksList] = useState(loadBooksFromStorage);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [filterText, setFilterText] = useState("");
  const [selectedBookForDetails, setSelectedBookForDetails] = useState(null);

  // Save to localStorage whenever booksList changes
  useEffect(() => {
    localStorage.setItem("booksList", JSON.stringify(booksList));
  }, [booksList]);

  const handleAddClick = () => {
    setEditingBook(null);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setEditingBook(null);
  };

  const handleModalSubmit = (bookData) => {
    if (editingBook !== null) {
      // Update existing book
      setBooksList(
        booksList.map((book, i) => {
          if (i === editingBook) {
            return { ...book, ...bookData, selected: false };
          }
          return book;
        })
      );
    } else {
      // Add new book with selected: false
      const newBook = {
        ...bookData,
        selected: false,
      };
      setBooksList([...booksList, newBook]);
    }
    setIsModalOpen(false);
    setEditingBook(null);
  };

  const handleDeleteClick = () => {
    // Delete the selected book
    setBooksList(booksList.filter((book) => !book.selected));
  };

  const handleUpdateClick = () => {
    // Find the selected book index
    const selectedIndex = booksList.findIndex((book) => book.selected);
    if (selectedIndex !== -1) {
      setEditingBook(selectedIndex);
      setIsModalOpen(true);
    }
  };

  // Filter books based on filterText (search by title or subtitle)
  const filteredBooks = booksList.filter((book) => {
    if (!filterText) return true;
    const searchText = filterText.toLowerCase();
    return (
      book.title?.toLowerCase().includes(searchText) ||
      book.subtitle?.toLowerCase().includes(searchText) ||
      book.author?.toLowerCase().includes(searchText)
    );
  });

  const handleBookClick = (index) => {
    setBooksList(
      booksList.map((book, i) => {
        if (i === index) {
          // Toggle the clicked book's selected state
          return { ...book, selected: !book.selected };
        } else {
          // Deselect all other books (only one can be selected at a time)
          return { ...book, selected: false };
        }
      })
    );
  };

  // Helper function to check if a book is on loan
  const isBookOnLoan = (book) => {
    return loans.some(loan => {
      if (book.isbn13 && loan.bookIsbn13) {
        return loan.bookIsbn13 === book.isbn13;
      }
      return loan.bookTitle === book.title;
    });
  };

  const handleViewDetails = (book) => {
    setSelectedBookForDetails(book);
  };

  const handleDismissDetails = () => {
    setSelectedBookForDetails(null);
  };

  // If a book is selected for details, show the details view
  if (selectedBookForDetails) {
    return (
      <main className="content">
        <BookDetails 
          book={selectedBookForDetails} 
          onDismiss={handleDismissDetails}
          onViewSimilarBook={handleViewDetails}
        />
      </main>
    );
  }

  return (
    <main className="content">
      {/* Button to switch to loan management */}
      <div style={{ marginBottom: "1rem", padding: "0 1rem" }}>
        <button 
          onClick={onViewChange}
          style={{
            padding: "0.75rem 1.5rem",
            fontSize: "1rem",
            fontWeight: "600",
            backgroundColor: "var(--accent)",
            color: "#fff",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            boxShadow: "0 4px 12px rgba(167, 139, 250, 0.3)",
            transition: "all 0.15s ease",
          }}
          onMouseOver={(e) => {
            e.target.style.transform = "translateY(-1px)";
            e.target.style.boxShadow = "0 6px 16px rgba(167, 139, 250, 0.4)";
          }}
          onMouseOut={(e) => {
            e.target.style.transform = "translateY(0)";
            e.target.style.boxShadow = "0 4px 12px rgba(167, 139, 250, 0.3)";
          }}
        >
          Loan Management
        </button>
      </div>

      {/* Filter input */}
      <div style={{ marginBottom: "1rem", padding: "0 1rem" }}>
        <input
          type="text"
          placeholder="Filter by title, subtitle, or author..."
          value={filterText}
          onChange={(e) => setFilterText(e.target.value)}
          style={{
            width: "100%",
            padding: "0.5rem",
            fontSize: "1rem",
            border: "1px solid #ccc",
            borderRadius: "4px",
          }}
        />
      </div>

      <div className="grid">
        {/* Add button = its own column in the grid */}
        <AddCard onClick={handleAddClick} />
        
        {/* Update and Delete buttons */}
        <button onClick={handleUpdateClick}>Update</button>
        <button onClick={handleDeleteClick}>Delete</button>

        {/* Render filtered list */}
        {filteredBooks.map((book) => {
          // Find original index in booksList for proper selection handling
          const originalIndex = booksList.findIndex((b) => {
            // Use isbn13 for matching if available
            if (book.isbn13 && b.isbn13) {
              return b.isbn13 === book.isbn13;
            }
            // For books without isbn13, use object reference or title+author
            return b === book || (b.title === book.title && (!book.author || b.author === book.author));
          });
          const bookId = book.isbn13 ?? `book-${originalIndex}`;
          return (
            <BookCard
              key={bookId}
              book={book}
              isSelected={book.selected}
              isOnLoan={isBookOnLoan(book)}
              onClick={() => handleBookClick(originalIndex)}
              onViewDetails={() => handleViewDetails(book)}
            />
          );
        })}
      </div>
      <Modal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        onSubmit={handleModalSubmit}
        bookToEdit={editingBook !== null ? booksList[editingBook] : null}
      />
    </main>
  );
}
