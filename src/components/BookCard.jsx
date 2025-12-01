export default function BookCard({ book, isSelected, isOnLoan = false, onClick, onViewDetails }) {
  const { title, author, url, image, price, isbn13 } = book;
  // For new books: url is the cover image. For existing books: image is the cover, url is details link
  const coverImage = author ? url : image;
  const detailsUrl = isbn13 ? `https://itbook.store/books/${isbn13}` : (author ? url : "#");

  const handleCardClick = () => {
    onClick();
  };

  const handleViewDetails = (e) => {
    e.stopPropagation();
    if (onViewDetails) {
      onViewDetails();
    }
  };

  return (
    // force the "loaded" state so the body is visible
    <article
      className={`card is-loaded ${isSelected ? "selected" : ""}`}
      onClick={handleCardClick}
      style={{ cursor: "pointer" }}>
      <div className="card__media">
        <img src={coverImage} alt={title} />
      </div>

      <div className="card__body">
        <h2 className="card__title" title={title}>
          {title}
        </h2>
        {/* Show author if available, otherwise show price for existing books */}
        <p className="card__meta">{author || price}</p>
        {isOnLoan && (
          <p style={{ 
            margin: "8px 0 0", 
            fontSize: "0.85rem", 
            color: "#ef4444", 
            fontWeight: "600" 
          }}>
            On Loan
          </p>
        )}
      </div>

      {isbn13 && onViewDetails && (
        <button
          className="card__link"
          onClick={handleViewDetails}
          style={{
            margin: "10px 16px 16px",
            padding: "10px 12px",
            textAlign: "center",
            borderRadius: "12px",
            textDecoration: "none",
            background: "linear-gradient(180deg, var(--accent-2), var(--accent))",
            color: "#fff",
            fontWeight: "600",
            border: "0",
            boxShadow: "0 6px 14px rgba(167, 139, 250, 0.35)",
            transition: "transform 0.15s ease, box-shadow 0.15s ease, filter 0.15s ease",
            display: "block",
            marginTop: "auto",
            cursor: "pointer",
            width: "calc(100% - 32px)",
            fontFamily: "inherit",
            fontSize: "inherit"
          }}>
          View details
        </button>
      )}
      {isbn13 && !onViewDetails && (
        <a
          className="card__link"
          href={detailsUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}>
          View details
        </a>
      )}
    </article>
  );
}
