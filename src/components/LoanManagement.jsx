import { useState, useEffect } from "react";
import books from "../../data/books.json";

export default function LoanManagement({ loans, setLoans, onViewChange }) {
  const [borrower, setBorrower] = useState("");
  const [selectedBook, setSelectedBook] = useState("");
  const [loanPeriod, setLoanPeriod] = useState(1);

  // Load books from localStorage or initialize with books.json
  const loadBooksFromStorage = () => {
    const storedBooks = localStorage.getItem("booksList");
    if (storedBooks) {
      return JSON.parse(storedBooks);
    }
    return books.map((book) => ({ ...book, selected: false }));
  };

  const [booksList] = useState(loadBooksFromStorage);

  // Get books that are not on loan
  const availableBooks = booksList.filter((book) => {
    return !loans.some((loan) => {
      if (book.isbn13 && loan.bookIsbn13) {
        return loan.bookIsbn13 === book.isbn13;
      }
      return loan.bookTitle === book.title;
    });
  });

  // Check if all books are borrowed
  const allBooksBorrowed = availableBooks.length === 0;

  // Calculate due date based on loan period
  const calculateDueDate = (weeks) => {
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + weeks * 7);
    return dueDate.toLocaleDateString();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!borrower.trim() || !selectedBook) {
      return;
    }

    const book = booksList.find((b) => {
      if (b.isbn13) {
        return b.isbn13 === selectedBook;
      }
      return b.title === selectedBook;
    });

    if (book) {
      const newLoan = {
        id: Date.now(),
        borrower: borrower.trim(),
        bookTitle: book.title,
        bookIsbn13: book.isbn13 || null,
        loanPeriod: loanPeriod,
        dueDate: calculateDueDate(loanPeriod),
      };

      setLoans([...loans, newLoan]);
      setBorrower("");
      setSelectedBook("");
      setLoanPeriod(1);
    }
  };

  return (
    <main className="content">
      {/* Button to switch back to book listing */}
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
          Back to Book Listing
        </button>
      </div>

      <h2 style={{ padding: "0 1rem", marginBottom: "1.5rem", color: "var(--text)" }}>
        Loan Management System
      </h2>

      {/* Loan Form */}
      <div style={{ padding: "0 1rem", marginBottom: "2rem" }}>
        {allBooksBorrowed ? (
          <div
            style={{
              padding: "2rem",
              backgroundColor: "var(--card)",
              borderRadius: "16px",
              border: "1px solid var(--border)",
              textAlign: "center",
              boxShadow: "var(--shadow-sm)",
            }}
          >
            <p style={{ fontSize: "1.1rem", color: "var(--text)", fontWeight: "600", margin: 0 }}>
              All books have been borrowed.
            </p>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            style={{
              padding: "1.5rem",
              backgroundColor: "var(--card)",
              borderRadius: "16px",
              border: "1px solid var(--border)",
              boxShadow: "var(--shadow-sm)",
            }}
          >
            <h3 style={{ marginTop: 0, marginBottom: "1.5rem", color: "var(--text)" }}>
              Create a Book Loan
            </h3>

            <div style={{ marginBottom: "1.25rem" }}>
              <label
                htmlFor="borrower"
                style={{
                  display: "block",
                  marginBottom: "0.5rem",
                  color: "var(--text)",
                  fontWeight: "600",
                  fontSize: "0.95rem",
                }}
              >
                Borrower:
              </label>
              <input
                type="text"
                id="borrower"
                value={borrower}
                onChange={(e) => setBorrower(e.target.value)}
                required
                style={{
                  width: "100%",
                  padding: "0.75rem",
                  fontSize: "1rem",
                  border: "1px solid var(--border)",
                  borderRadius: "8px",
                  color: "var(--text)",
                  backgroundColor: "#fff",
                }}
              />
            </div>

            <div style={{ marginBottom: "1.25rem" }}>
              <label
                htmlFor="book"
                style={{
                  display: "block",
                  marginBottom: "0.5rem",
                  color: "var(--text)",
                  fontWeight: "600",
                  fontSize: "0.95rem",
                }}
              >
                Book:
              </label>
              <select
                id="book"
                value={selectedBook}
                onChange={(e) => setSelectedBook(e.target.value)}
                required
                style={{
                  width: "100%",
                  padding: "0.75rem",
                  fontSize: "1rem",
                  border: "1px solid var(--border)",
                  borderRadius: "8px",
                  color: "var(--text)",
                  backgroundColor: "#fff",
                }}
              >
                <option value="">Select a book...</option>
                {availableBooks.map((book) => (
                  <option
                    key={book.isbn13 || book.title}
                    value={book.isbn13 || book.title}
                  >
                    {book.title}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: "1.5rem" }}>
              <label
                htmlFor="loanPeriod"
                style={{
                  display: "block",
                  marginBottom: "0.5rem",
                  color: "var(--text)",
                  fontWeight: "600",
                  fontSize: "0.95rem",
                }}
              >
                Loan Period (weeks):
              </label>
              <input
                type="number"
                id="loanPeriod"
                min="1"
                max="4"
                value={loanPeriod}
                onChange={(e) => setLoanPeriod(parseInt(e.target.value) || 1)}
                required
                style={{
                  width: "100%",
                  padding: "0.75rem",
                  fontSize: "1rem",
                  border: "1px solid var(--border)",
                  borderRadius: "8px",
                  color: "var(--text)",
                  backgroundColor: "#fff",
                }}
              />
            </div>

            <button
              type="submit"
              style={{
                width: "100%",
                padding: "0.75rem",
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
              Create Loan
            </button>
          </form>
        )}
      </div>

      {/* Loaned Books List */}
      <div style={{ padding: "0 1rem" }}>
        <h3 style={{ marginBottom: "1rem", color: "var(--text)" }}>Loaned Books</h3>
        {loans.length === 0 ? (
          <div
            style={{
              padding: "2rem",
              backgroundColor: "var(--card)",
              borderRadius: "16px",
              border: "1px solid var(--border)",
              textAlign: "center",
              boxShadow: "var(--shadow-sm)",
            }}
          >
            <p style={{ fontSize: "1rem", color: "var(--text)", margin: 0 }}>
              No books are currently on loan.
            </p>
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gap: "1rem",
            }}
          >
            {loans.map((loan) => (
              <div
                key={loan.id}
                style={{
                  padding: "1.25rem",
                  backgroundColor: "var(--card)",
                  borderRadius: "16px",
                  border: "1px solid var(--border)",
                  boxShadow: "var(--shadow-sm)",
                }}
              >
                <p style={{ margin: "0 0 0.5rem", fontSize: "1rem", fontWeight: "600", color: "var(--text)" }}>
                  <strong>Borrower:</strong> {loan.borrower}
                </p>
                <p style={{ margin: "0 0 0.5rem", fontSize: "1rem", color: "var(--text)" }}>
                  <strong>Book:</strong> {loan.bookTitle}
                </p>
                <p style={{ margin: 0, fontSize: "1rem", color: "var(--text)" }}>
                  <strong>Due Date:</strong> {loan.dueDate}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

