from flask import Flask, request, jsonify
from tensorflow.keras.applications.mobilenet_v2 import preprocess_input
from flask_cors import CORS
import tensorflow as tf
import numpy as np
from PIL import Image
import json

app = Flask(__name__)
CORS(app)

# Load trained model
model = tf.keras.models.load_model("waste_model.keras")

# Load class names
with open("class_names.json", "r") as f:
    class_names = json.load(f)

IMG_SIZE = (160, 160)


@app.route("/")
def home():
    return "GreenEarth AI Python AI Service is running!"


@app.route("/predict", methods=["POST"])
def predict():

    if "image" not in request.files:
        return jsonify({"error": "No image uploaded"}), 400

    try:
        file = request.files["image"]

        image = Image.open(file).convert("RGB")
        image = image.resize(IMG_SIZE)

        image_array = np.array(image).astype("float32")
        image_array = np.expand_dims(image_array, axis=0)
        image_array = preprocess_input(image_array)

        prediction = model.predict(
            image_array,
            verbose=0
        )[0]

        index = int(np.argmax(prediction))
        confidence = float(prediction[index]) * 100

        waste_type = class_names[index]

        display_names = {
            "e_waste": "E-Waste",
            "glass": "Glass",
            "metal": "Metal",
            "organic": "Organic",
            "paper": "Paper",
            "plastic": "Plastic"
        }

        return jsonify({
            "wasteType": display_names[waste_type],
            "confidence": f"{confidence:.2f}%",
            "message": "Image classified successfully by AI."
        })

    except Exception as error:
        print("Prediction Error:", error)

        return jsonify({
            "error": str(error)
        }), 500


if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=8000,
        debug=True
    )