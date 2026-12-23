import os
import httpx
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.staticfiles import StaticFiles

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
IMAGE_MODEL = os.getenv("IMAGE_MODEL", "gpt-image-1.5")
app = FastAPI(title="PhotoPerfect AI")

@app.post("/api/generate")
async def generate(
    image: UploadFile = File(...),
    prompt: str = Form(...),
    mode: str = Form("precision"),
    strength: int = Form(35),
    variations: int = Form(2),
    preserve_details: bool = Form(True),
    photorealism: bool = Form(True),
):
    if not OPENAI_API_KEY:
        raise HTTPException(503, "Image generation is not configured. Add OPENAI_API_KEY to your server environment.")
    if mode not in ("precision", "creative"):
        raise HTTPException(400, "Invalid generation mode.")
    if not image.content_type or not image.content_type.startswith("image/"):
        raise HTTPException(400, "Please upload a valid image.")
    raw = await image.read()
    if len(raw) > 20 * 1024 * 1024:
        raise HTTPException(413, "Please use an image smaller than 20 MB.")
    instructions = (
        "Edit the supplied photograph. "
        + ("PRECISION MODE: make only the requested changes. Preserve all unmentioned objects, people, "
           "faces, geometry, composition, camera viewpoint, background and lighting as faithfully as possible. "
           "Do not add, remove or redesign anything unless requested. " if mode == "precision" else
           "CREATIVE MODE: use the supplied photograph as the visual reference. You may make a stronger "
           "coherent transformation while retaining the recognizable subject and photographic plausibility. ")
        + f"Requested edit: {prompt}. Editing strength target: {max(5,min(100,strength))}/100. "
        + ("Preserve all details not explicitly mentioned. " if preserve_details else "")
        + ("Prioritize natural photorealistic textures, perspective, shadows and lighting. " if photorealism else "")
        + "Avoid unintended artifacts, duplicated objects, malformed text and inconsistent perspective."
    )
    headers = {"Authorization": f"Bearer {OPENAI_API_KEY}"}
    files = {"image": (image.filename or "photo.png", raw, image.content_type)}
    data = {"model": IMAGE_MODEL, "prompt": instructions, "n": str(max(1, min(4, variations)))}
    async with httpx.AsyncClient(timeout=300) as client:
        try:
            response = await client.post(
                "https://api.openai.com/v1/images/edits",
                headers=headers, data=data, files=files
            )
        except httpx.RequestError as exc:
            raise HTTPException(502, f"Could not reach image service: {exc}") from exc
    if response.status_code >= 400:
        try:
            detail = response.json().get("error", {}).get("message", "Image service request failed.")
        except Exception:
            detail = "Image service request failed."
        raise HTTPException(response.status_code, detail)
    payload = response.json()
    images = []
    for item in payload.get("data", []):
        if item.get("b64_json"):
            images.append("data:image/png;base64," + item["b64_json"])
        elif item.get("url"):
            images.append(item["url"])
    return {"images": images}

@app.get("/health")
async def health():
    return {"ok": True, "configured": bool(OPENAI_API_KEY), "model": IMAGE_MODEL}

app.mount("/", StaticFiles(directory="public", html=True), name="public")
