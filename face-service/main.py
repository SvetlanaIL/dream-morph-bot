from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import face_recognition
import cv2
import numpy as np
import logging

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')

app = FastAPI(title="Face Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
async def health():
    return {
        "status": "OK",
        "service": "Face Service"
    }

@app.post("/validate")
async def validate_selfie(file: UploadFile = File(...)):
    """Валидация селфи"""
    try:
        contents = await file.read()
        nparr = np.frombuffer(contents, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

        if img is None:
            return {"valid": False, "error": "Не удалось прочитать изображение"}

        rgb_image = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
        face_locations = face_recognition.face_locations(rgb_image, model="hog")

        if len(face_locations) == 0:
            return {
                "valid": False,
                "error": "Лицо не найдено 😢",
                "faces_count": 0,
                "quality": 0
            }

        if len(face_locations) > 1:
            return {
                "valid": False,
                "error": "Слишком много лиц 🤔",
                "faces_count": len(face_locations),
                "quality": 0
            }

        top, right, bottom, left = face_locations[0]
        bbox_area = (right - left) * (bottom - top)
        img_area = img.shape[0] * img.shape[1]
        quality = bbox_area / img_area

        return {
            "valid": quality > 0.1,
            "faces_count": len(face_locations),
            "quality": round(quality, 3),
            "message": "Селфи отлично! ✅" if quality > 0.1 else "Лицо слишком маленькое"
        }

    except Exception as e:
        logging.error(f"❌ Validate error: {e}")
        raise HTTPException(status_code=500, detail=str(e))
