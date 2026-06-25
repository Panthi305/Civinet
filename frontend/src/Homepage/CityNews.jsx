import React, { useState, useEffect } from "react";
import Slider from "react-slick";
import "./CityNews.css";
import { FaCalendarAlt } from "react-icons/fa";

// Import slick styles
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

const CityNews = () => {
  const [newsData, setNewsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchNews = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/news");
      if (!response.ok) throw new Error("Failed to fetch news");

      const data = await response.json();

      const transformedData = data.articles.map((article, index) => ({
        id: index + 1,
        title: article.title,
        excerpt: article.description || "",
        date: new Date(article.publishedAt).toLocaleDateString("en-IN", {
          year: "numeric",
          month: "long",
          day: "numeric",
        }),
        category: article.source.name || "General",
        image:
          article.urlToImage ||
          "https://via.placeholder.com/400x200?text=No+Image",
        url: article.url,
      }));

      setNewsData(transformedData);
      setLoading(false);
    } catch (error) {
      setError(error.message);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
    const intervalId = setInterval(() => {
      fetchNews();
    }, 60000);
    return () => clearInterval(intervalId);
  }, []);

  if (loading) return <p>Loading news...</p>;
  if (error) return <p>Error loading news: {error}</p>;

  // Carousel settings
  const settings = {
    dots: true,
    infinite: true,
    autoplay: true,
    autoplaySpeed: 4000,
    speed: 800,
    slidesToShow: 3,
    slidesToScroll: 1,
    arrows: true,
    responsive: [
      { breakpoint: 1024, settings: { slidesToShow: 2 } },
      { breakpoint: 768, settings: { slidesToShow: 1 } },
    ],
  };

  return (
    <section className="city-news">
      <div className="news-container">
        <h2 className="csection-title">City Updates</h2>
        <p className="csection-subtitle">
          Official announcements and public notices from your local government
        </p>

        <Slider {...settings} className="news-carousel">
          {newsData.map((news) => (
            <div key={news.id}>
              <a
                href={news.url}
                target="_blank"
                rel="noopener noreferrer"
                className="news-card-link"
                style={{ textDecoration: "none", color: "inherit" }}
              >
                <article className="news-card">
                  <div className="news-image">
                    <img src={news.image} alt={news.title} />
                    <span className="news-badge">{news.category}</span>
                  </div>
                  <div className="news-content">
                    <p className="news-date">
                      <FaCalendarAlt size={12} /> {news.date}
                    </p>
                    <h3 className="news-title">{news.title}</h3>
                    <p className="news-excerpt">{news.excerpt}</p>
                  </div>
                </article>
              </a>
            </div>
          ))}
        </Slider>
      </div>
    </section>
  );
};

export default CityNews;
