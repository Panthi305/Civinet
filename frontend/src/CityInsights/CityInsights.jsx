import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { MapContainer, TileLayer, GeoJSON } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css";
import "./CityInsights.css";
import Navbar from "../Navbar/Navbar";
import Footer from "../Footer/Footer";

export default function CityInsights() {
  const { cityName } = useParams();
  const navigate = useNavigate();

  const [geoJsonData, setGeoJsonData] = useState(null);
  const [infoData, setInfoData] = useState(null);
  const geoJsonLayer = useRef(null);

  useEffect(() => {
    fetch("http://localhost:5000/api/gujarat-geojson")
      .then((res) => res.json())
      .then((data) => setGeoJsonData(data))
      .catch((err) => console.error("Failed to load GeoJSON", err));
  }, []);

  useEffect(() => {
    const endpoint = cityName
      ? `http://localhost:5000/api/city-insights/${cityName}`
      : "http://localhost:5000/api/state-insights/gujarat";
    setInfoData(null);
    fetch(endpoint)
      .then((res) => res.json())
      .then((data) => setInfoData(data))
      .catch((err) => console.error("Failed to load data", err));
  }, [cityName]);

  const geoJsonStyle = {
    fillColor: "#6baed6",
    weight: 2,
    opacity: 1,
    color: "white",
    dashArray: "3",
    fillOpacity: 0.7,
  };

  const highlightFeature = (e) => {
    const layer = e.target;
    layer.setStyle({ weight: 5, color: "#666", fillOpacity: 0.9 });
    layer.bringToFront();
  };

  const resetHighlight = (e) => {
    geoJsonLayer.current.resetStyle(e.target);
  };

  const onEachFeature = (feature, layer) => {
    const districtName =
      feature.properties.Name ||
      feature.properties.District ||
      feature.properties.NAME ||
      feature.properties.name ||
      feature.properties.district ||
      feature.properties.DISTRICT;

    if (districtName) {
      layer.bindTooltip(districtName, { sticky: true });
      layer.on({
        mouseover: highlightFeature,
        mouseout: resetHighlight,
        click: () =>
          navigate(
            `/city-insights/${encodeURIComponent(
              districtName.toLowerCase()
            )}`
          ),
      });
    }
  };

  const handleDoubleClick = (url) => {
    if (url) {
      window.open(url, "_blank");
    }
  };

  const mapCenter = [22.2587, 71.1924];

  return (
    <>
      <Navbar />
      <div className="dashboard">
        <div className="map-section">
          <h1 className="map-title">Gujarat Map</h1>
          {geoJsonData ? (
            <MapContainer center={mapCenter} zoom={7} className="map-container">
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution="&copy; OpenStreetMap contributors"
              />
              <GeoJSON
                data={geoJsonData}
                style={geoJsonStyle}
                onEachFeature={onEachFeature}
                ref={geoJsonLayer}
              />
            </MapContainer>
          ) : (
            <p className="loading-text">Loading map...</p>
          )}
        </div>

        <div className="info-section">
          {cityName && cityName.trim() !== "" && (
            <Link to="/city-insights" className="back-link">
              ← Back to Gujarat Overview
            </Link>
          )}

          {infoData ? (
            infoData.error ? (
              <p className="error-text">{infoData.error}</p>
            ) : (
              <>
                <h2 className="insights-title">Insights for {infoData.city || infoData.state}</h2>

                {/* --- General --- */}
                <div className="section">
                  <h3 className="isection-title">General</h3>
                  <div className="cards-row">
                    <div className="card" onDoubleClick={() => handleDoubleClick(infoData.general?.population?.source?.url)}>
                      <span className="card-label">Population:</span>
                      <span className="card-value">
                        {infoData.general?.population?.total?.toLocaleString() || "-"}
                      </span>
                    </div>
                    <div className="card" onDoubleClick={() => handleDoubleClick(infoData.general?.area_km2?.source?.url)}>
                      <span className="card-label">Area:</span>
                      <span className="card-value">
                        {infoData.general?.area_km2?.value || "-"} km²
                      </span>
                    </div>
                    <div className="card" onDoubleClick={() => handleDoubleClick(infoData.general?.literacy_rate_percent?.source?.url)}>
                      <span className="card-label">Literacy:</span>
                      <span className="card-value">
                        {infoData.general?.literacy_rate_percent?.value || "-"}%
                      </span>
                    </div>
                  </div>

                  <div className="chart-box" onDoubleClick={() => handleDoubleClick(infoData.charts?.age_distribution?.source?.url)}>
                    <h4 className="chart-title">Age Distribution</h4>
                    {infoData.charts?.age_distribution?.image ? (
                      <img
                        src={infoData.charts.age_distribution.image}
                        alt="Age Distribution"
                        className="chart-image"
                      />
                    ) : (
                      <p>Loading chart...</p>
                    )}
                  </div>
                </div>

                {/* --- Economy --- */}
                <div className="section">
                  <h3 className="isection-title">Economy</h3>
                  <div className="cards-row">
                    <div className="card" onDoubleClick={() => handleDoubleClick(infoData.general?.gdp_usd_billion?.source?.url)}>
                      <span className="card-label">GDP (2023):</span>
                      <span className="card-value">
                        ${infoData.general?.gdp_usd_billion?.["2023"] || "-"}B
                      </span>
                    </div>
                    <div className="card" onDoubleClick={() => handleDoubleClick(infoData.general?.unemployment_rate_percent?.source?.url)}>
                      <span className="card-label">Unemployment:</span>
                      <span className="card-value">
                        {infoData.general?.unemployment_rate_percent?.["2023"] || "-"}%
                      </span>
                    </div>
                  </div>

                  <div className="chart-box" onDoubleClick={() => handleDoubleClick(infoData.charts?.gdp_trend?.source?.url)}>
                    <h4 className="chart-title">GDP Trend</h4>
                    {infoData.charts?.gdp_trend?.image ? (
                      <img
                        src={infoData.charts.gdp_trend.image}
                        alt="GDP Trend"
                        className="chart-image"
                      />
                    ) : (
                      <p>Loading chart...</p>
                    )}
                  </div>

                  <div className="chart-box" onDoubleClick={() => handleDoubleClick(infoData.charts?.unemployment_trend?.source?.url)}>
                    <h4 className="chart-title">Unemployment Trend</h4>
                    {infoData.charts?.unemployment_trend?.image ? (
                      <img
                        src={infoData.charts.unemployment_trend.image}
                        alt="Unemployment Trend"
                        className="chart-image"
                      />
                    ) : (
                      <p>Loading chart...</p>
                    )}
                  </div>
                </div>

                {/* --- Environment --- */}
                <div className="section">
                  <h3 className="isection-title">Environment</h3>
                  <div className="cards-row">
                    <div className="card" onDoubleClick={() => handleDoubleClick(infoData.environment?.air_quality?.source?.url)}>
                      <span className="card-label">Avg AQI:</span>
                      <span className="card-value">
                        {infoData.environment?.air_quality?.average_aqi || "-"}
                      </span>
                    </div>
                    <div className="card" onDoubleClick={() => handleDoubleClick(infoData.environment?.water?.source?.url)}>
                      <span className="card-label">Water Supply (LPCD):</span>
                      <span className="card-value">
                        {infoData.environment?.water?.supply_lpcd || "-"}
                      </span>
                    </div>
                    <div className="card" onDoubleClick={() => handleDoubleClick(infoData.environment?.waste_management?.source?.url)}>
                      <span className="card-label">Waste Collection (%):</span>
                      <span className="card-value">
                        {infoData.environment?.waste_management?.collection_efficiency_percent || "-"}
                      </span>
                    </div>
                  </div>

                  <div className="chart-box" onDoubleClick={() => handleDoubleClick(infoData.charts?.air_quality_trend?.source?.url)}>
                    <h4 className="chart-title">Air Quality Trend</h4>
                    {infoData.charts?.air_quality_trend?.image ? (
                      <img
                        src={infoData.charts.air_quality_trend.image}
                        alt="Air Quality Trend"
                        className="chart-image"
                      />
                    ) : (
                      <p>Loading chart...</p>
                    )}
                  </div>
                </div>

                {/* --- Transport --- */}
                <div className="section">
                  <h3 className="isection-title">Transport</h3>
                  <div className="cards-row">
                    <div className="card" onDoubleClick={() => handleDoubleClick(infoData.transport?.source?.url)}>
                      <span className="card-label">Public Transport Coverage (%):</span>
                      <span className="card-value">
                        {infoData.transport?.public_transport_coverage_percent || "-"}
                      </span>
                    </div>
                    <div className="card" onDoubleClick={() => handleDoubleClick(infoData.transport?.fleet?.metro_km?.source?.url)}>
                      <span className="card-label">Metro KM:</span>
                      <span className="card-value">
                        {infoData.transport?.fleet?.metro_km?.value || "-"}
                      </span>
                    </div>
                    <div className="card" onDoubleClick={() => handleDoubleClick(infoData.transport?.source?.url)}>
                      <span className="card-label">Buses:</span>
                      <span className="card-value">
                        {infoData.transport?.fleet?.buses || "-"}
                      </span>
                    </div>
                  </div>

                  <div className="chart-box" onDoubleClick={() => handleDoubleClick(infoData.charts?.commute_modes?.source?.url)}>
                    <h4 className="chart-title">Commute Modes</h4>
                    {infoData.charts?.commute_modes?.image ? (
                      <img
                        src={infoData.charts.commute_modes.image}
                        alt="Commute Modes"
                        className="chart-image"
                      />
                    ) : (
                      <p>Loading chart...</p>
                    )}
                  </div>
                </div>

                {/* --- Safety --- */}
                <div className="section">
                  <h3 className="isection-title">Safety</h3>
                  <div className="cards-row">
                    <div className="card" onDoubleClick={() => handleDoubleClick(infoData.safety?.crime_index?.source?.url)}>
                      <span className="card-label">Crime Index (2023):</span>
                      <span className="card-value">
                        {infoData.safety?.crime_index?.["2023"] || "-"}
                      </span>
                    </div>
                    <div className="card" onDoubleClick={() => handleDoubleClick(infoData.safety?.safety_index?.source?.url)}>
                      <span className="card-label">Safety Index (2023):</span>
                      <span className="card-value">
                        {infoData.safety?.safety_index?.["2023"] || "-"}
                      </span>
                    </div>
                  </div>

                  <div className="chart-box" onDoubleClick={() => handleDoubleClick(infoData.charts?.crime_breakdown?.source?.url)}>
                    <h4 className="chart-title">Crime Breakdown</h4>
                    {infoData.charts?.crime_breakdown?.image ? (
                      <img
                        src={infoData.charts.crime_breakdown.image}
                        alt="Crime Breakdown"
                        className="chart-image"
                      />
                    ) : (
                      <p>Loading chart...</p>
                    )}
                  </div>
                </div>

                {/* --- Infrastructure --- */}
                <div className="section">
                  <h3 className="isection-title">Infrastructure</h3>
                  <div className="cards-row">
                    <div className="card" onDoubleClick={() => handleDoubleClick(infoData.infrastructure?.hospitals?.source?.url)}>
                      <span className="card-label">Hospitals:</span>
                      <span className="card-value">
                        Public {infoData.infrastructure?.hospitals?.public || "-"} | Private {infoData.infrastructure?.hospitals?.private || "-"}
                      </span>
                    </div>
                    <div className="card" onDoubleClick={() => handleDoubleClick(infoData.infrastructure?.schools?.source?.url)}>
                      <span className="card-label">Schools:</span>
                      <span className="card-value">
                        Govt {infoData.infrastructure?.schools?.government || "-"} | Private {infoData.infrastructure?.schools?.private || "-"}
                      </span>
                    </div>
                    <div className="card" onDoubleClick={() => handleDoubleClick(infoData.infrastructure?.source?.url)}>
                      <span className="card-label">Parks:</span>
                      <span className="card-value">
                        {infoData.infrastructure?.parks || "-"}
                      </span>
                    </div>
                    <div className="card" onDoubleClick={() => handleDoubleClick(infoData.infrastructure?.source?.url)}>
                      <span className="card-label">Libraries:</span>
                      <span className="card-value">
                        {infoData.infrastructure?.libraries || "-"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* --- Budget --- */}
                <div className="section">
                  <h3 className="isection-title">Budget</h3>
                  <div className="cards-row">
                    <div className="card" onDoubleClick={() => handleDoubleClick(infoData.budget?.yearly_trends_inr_crore?.source?.url)}>
                      <span className="card-label">Total Budget (2023):</span>
                      <span className="card-value">
                        ₹{infoData.budget?.yearly_trends_inr_crore?.["2023"] || "-"} Cr
                      </span>
                    </div>
                  </div>

                  <div className="chart-box" onDoubleClick={() => handleDoubleClick(infoData.charts?.allocation_breakdown?.source?.url)}>
                    <h4 className="chart-title">Allocation Breakdown</h4>
                    {infoData.charts?.allocation_breakdown?.image ? (
                      <img
                        src={infoData.charts.allocation_breakdown.image}
                        alt="Allocation Breakdown"
                        className="chart-image"
                      />
                    ) : (
                      <p>Loading chart...</p>
                    )}
                  </div>
                </div>

                {/* --- Liveability --- */}
                <div className="section">
                  <h3 className="isection-title">Liveability</h3>
                  <div className="cards-row">
                    <div className="card" onDoubleClick={() => handleDoubleClick(infoData.liveability_index?.source?.url)}>
                      <span className="card-label">Index (2023):</span>
                      <span className="card-value">
                        {infoData.liveability_index?.["2023"] || "-"}
                      </span>
                    </div>
                  </div>
                </div>
              </>
            )
          ) : (
            <p className="loading-text">Loading data...</p>
          )}
        </div>
      </div>
      <Footer />
    </>
  );
}