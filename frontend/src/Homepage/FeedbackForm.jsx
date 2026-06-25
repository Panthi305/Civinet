import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom"; // ✅ import navigate
import "./FeedbackForm.css";

const API_BASE_URL = "http://localhost:5000/api";

const FeedbackForm = () => {
  const navigate = useNavigate(); // ✅ initialize navigate
  const [userEmail, setUserEmail] = useState("");
  const [rating, setRating] = useState(0);
  const [comments, setComments] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const email = localStorage.getItem("email");
    const token = localStorage.getItem("token");

    if (!token) {
      setError("You must be logged in to submit feedback.");
      // Optionally redirect to login if not logged in
      navigate("/login");
    } else {
      setUserEmail(email);
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (rating < 1 || rating > 5) {
      setError("Please provide a rating between 1 and 5.");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `${API_BASE_URL}/citizen/feedback`,
        {
          email: userEmail,
          rating,
          comments
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMessage("Thank you for your feedback!");

      // Reset form fields
      setRating(0);
      setComments("");

      // ✅ Redirect to homepage after short delay (1s)
      setTimeout(() => navigate("/"), 1000);

    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || "Failed to submit feedback.");
    }
  };

  return (
    <div className="feedback-container">
      <h2>Submit Feedback</h2>
      {error && <p className="error-msg">{error}</p>}
      {message && <p className="success-msg">{message}</p>}
      <form className="feedback-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Rating:</label>
          <div className="rating-stars">
            {[1,2,3,4,5].map((num) => (
              <span
                key={num}
                className={num <= rating ? "star filled" : "star"}
                onClick={() => setRating(num)}
              >★</span>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label>Comments:</label>
          <textarea
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            placeholder="Share your experience..."
          />
        </div>

        <button type="submit" className="submit-btn">Submit Feedback</button>
      </form>
    </div>
  );
};

export default FeedbackForm;
