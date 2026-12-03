from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pathlib import Path
from PIL import Image
import numpy as np
import tensorflow as tf
import io

app = FastAPI(title="KrishiNetra API")

# Public demo API: allow any origin for v1. Tighten to the website's
# domain (e.g. https://krishinetra.vercel.app) once it is live.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["POST", "GET"],
    allow_headers=["*"],
)

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "model" / "crop_disease_model.h5"
MAX_UPLOAD_BYTES = 10 * 1024 * 1024  # 10 MB

class_names = [
    "Pepper Bacterial Spot",
    "Pepper Healthy",
    "Potato Early Blight",
    "Potato Late Blight",
    "Potato Healthy",
    "Tomato Early Blight",
    "Tomato Late Blight",
    "Tomato Healthy"
]

TREATMENTS = {
    "Tomato Early Blight": {
        "en": "Use Mancozeb fungicide and remove infected leaves.",
        "hi": "मैनकोजेब फफूंदनाशक का उपयोग करें और संक्रमित पत्तियां हटा दें।"
    },
    "Tomato Late Blight": {
        "en": "Apply copper-based fungicide and improve airflow.",
        "hi": "कॉपर आधारित फफूंदनाशक का छिड़काव करें और वायु प्रवाह बढ़ाएं।"
    },
    "Tomato Healthy": {
        "en": "No disease detected. Maintain proper irrigation.",
        "hi": "कोई बीमारी नहीं है। नियमित सिंचाई बनाए रखें।"
    },
    "Potato Early Blight": {
        "en": "Use chlorothalonil fungicide and crop rotation.",
        "hi": "क्लोरोथैलोनिल फफूंदनाशक का उपयोग करें और फसल चक्र अपनाएं।"
    },
    "Potato Late Blight": {
        "en": "Use metalaxyl fungicide and avoid leaf wetness.",
        "hi": "मेटालैक्सिल फफूंदनाशक का उपयोग करें और पत्तियों को गीला न रखें।"
    },
    "Potato Healthy": {
        "en": "Crop is healthy.",
        "hi": "फसल स्वस्थ है।"
    },
    "Pepper Bacterial Spot": {
        "en": "Use copper spray and remove infected plants.",
        "hi": "कॉपर स्प्रे का उपयोग करें और संक्रमित पौधों को हटा दें।"
    },
    "Pepper Healthy": {
        "en": "Crop is healthy.",
        "hi": "फसल स्वस्थ है।"
    }
}

model = None
try:
    model = tf.keras.models.load_model(str(MODEL_PATH))
    print("Model loaded successfully")
except Exception as e:
    print(f"Model not loaded ({e}). Prediction will be disabled.")


@app.get("/")
def home():
    return {"message": "KrishiNetra API running"}


@app.post("/predict")
async def predict(file: UploadFile = File(...), lang: str = "en"):

    image_bytes = await file.read()

    if len(image_bytes) == 0:
        raise HTTPException(status_code=400, detail="Empty file")
    if len(image_bytes) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="Image too large (max 10 MB)")

    try:
        image = Image.open(io.BytesIO(image_bytes))
        image.load()
    except Exception:
        raise HTTPException(status_code=400, detail="Uploaded file is not a valid image")

    # convert("RGB") handles PNGs with transparency and grayscale images,
    # which would otherwise arrive as 4- or 1-channel arrays.
    image = image.convert("RGB").resize((224, 224))

    image_array = np.array(image) / 255.0
    image_array = np.expand_dims(image_array, axis=0)

    if model is None:
        return {"error": "Model not trained yet"}

    predictions = model.predict(image_array)[0]

    top3_idx = predictions.argsort()[-3:][::-1]

    results = []

    for idx in top3_idx:
        disease = class_names[idx]

        treatment = TREATMENTS.get(disease, {}).get(lang, "No treatment info available")

        results.append({
            "disease": disease,
            "confidence": float(predictions[idx] * 100),
            "treatment": treatment
        })

    return {
        "predictions": results
    }
