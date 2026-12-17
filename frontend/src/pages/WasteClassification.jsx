import { useState } from "react";

function WasteClassification() {
  const [file, setFile] = useState(null);
  const [image, setImage] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleImageChange = (event) => {
    const selectedFile = event.target.files[0];

    if (selectedFile) {
      setFile(selectedFile);
      setImage(URL.createObjectURL(selectedFile));
      setResult(null);
    }
  };

  const classifyWaste = async () => {
    if (!file) {
      alert("Please choose a waste image first.");
      return;
    }

    setLoading(true);
    setResult(null);

    const formData = new FormData();
    formData.append("image", file);

    try {
      const response = await fetch("http://localhost:5000/classify", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        setResult(data.result || data);
      } else {
        alert(data.message || "Waste classification failed.");
      }
    } catch (error) {
      console.error("Classification error:", error);
      alert("Unable to connect to the backend.");
    } finally {
      setLoading(false);
    }
  };

  // Disposal tips based on waste type
  const getDisposalTip = (wasteType) => {
    const type = wasteType?.toLowerCase();

    if (type?.includes("plastic")) {
      return "♻️ Clean and dry the plastic item and place it in the recyclable waste bin.";
    }

    if (type?.includes("paper")) {
      return "📄 Keep paper dry and place it in the paper recycling bin.";
    }

    if (type?.includes("glass")) {
      return "🍾 Handle glass carefully and place it in the glass recycling collection.";
    }

    if (type?.includes("metal")) {
      return "🔩 Separate metal items and send them to a recycling centre.";
    }

    if (type?.includes("organic")) {
      return "🌱 Place organic waste in the wet-waste bin or use it for composting.";
    }

    if (
      type?.includes("e-waste") ||
      type?.includes("ewaste") ||
      type?.includes("electronic")
    ) {
      return "💻 Do not put e-waste in regular bins. Send it to an authorized e-waste collection centre.";
    }

    return "♻️ Please dispose of this waste according to your local waste management guidelines.";
  };

  return (
    <div className="waste-page">
      <h1>♻️ Waste Classification</h1>

      <p>
        Upload an image of waste and GreenEarth AI will identify the waste
        category.
      </p>

      <div className="upload-box">
        <input
          type="file"
          accept="image/*"
          onChange={handleImageChange}
        />

        {image && (
          <div className="preview">
            <h3>Selected Image</h3>

            <img
              src={image}
              alt="Waste preview"
              style={{
                width: "300px",
                maxHeight: "300px",
                objectFit: "cover",
                borderRadius: "10px",
              }}
            />

            <br />

            <button
              onClick={classifyWaste}
              disabled={loading}
            >
              {loading ? "🔄 Classifying..." : "🔍 Classify Waste"}
            </button>
          </div>
        )}

        {result && (
          <div className="result-box">
            <h2>
              ✅ Waste Type:{" "}
              {result.wasteType || result.class || "Unknown"}
            </h2>

            {result.confidence && (
              <p>
                <strong>Confidence:</strong> {result.confidence}
              </p>
            )}

            {result.message && <p>{result.message}</p>}

            <div className="disposal-tip">
              <h3>♻️ Disposal Recommendation</h3>

              <p>
                {getDisposalTip(
                  result.wasteType || result.class
                )}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default WasteClassification;