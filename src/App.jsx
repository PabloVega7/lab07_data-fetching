import { useState, useEffect } from "react";
import Header from "./components/Header.jsx";
import BookGrid from "./components/BookGrid.jsx";
import LoanManagement from "./components/LoanManagement.jsx";
import Footer from "./components/Footer.jsx";
import "./App.css";

export default function App() {
  const [currentView, setCurrentView] = useState("books"); // "books" or "loans"
  const [loans, setLoans] = useState([]);

  // Load loans from localStorage on mount
  useEffect(() => {
    const storedLoans = localStorage.getItem("loansList");
    if (storedLoans) {
      setLoans(JSON.parse(storedLoans));
    }
  }, []);

  // Save loans to localStorage whenever loans change
  useEffect(() => {
    localStorage.setItem("loansList", JSON.stringify(loans));
  }, [loans]);

  return (
    <>
      <Header title="Book Catalog Lab07 / Data Fetching" />
      {currentView === "books" ? (
        <BookGrid 
          loans={loans}
          onViewChange={() => setCurrentView("loans")}
        />
      ) : (
        <LoanManagement 
          loans={loans}
          setLoans={setLoans}
          onViewChange={() => setCurrentView("books")}
        />
      )}
      <Footer />
    </>
  );
}
