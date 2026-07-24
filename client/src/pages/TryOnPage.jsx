import { useEffect, useRef, useState } from "react";
import { getPoseLandmarker } from "../lib/poseDetector";
import { computeTopPlacement } from "../lib/overlayMath";
import api from "../api/axios";

function TryOnPage() {
  const [userPhoto, setUserPhoto] = useState(null);
  const [closetItems, setClosetItems] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [status, setStatus] = useState("Upload your photo and pick an item");

  const imgRef = useRef(null);
  const canvasRef = useRef(null);
  const landmarksRef = useRef(null);

  useEffect(() => {
    api.get("/closet").then(({ data }) => setClosetItems(data.filter((i) => i.category === "top")));
  }, []);

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUserPhoto(URL.createObjectURL(file));
    landmarksRef.current = null;
  };

  const handlePhotoLoad = async () => {
    setStatus("Detecting body...");
    const landmarker = await getPoseLandmarker();
    const result = landmarker.detect(imgRef.current);

    if (!result.landmarks?.length) {
      setStatus("No person detected — try a clearer full-body photo");
      return;
    }

    landmarksRef.current = result.landmarks[0];
    setStatus("Body detected. Pick an item to try on.");
    drawOverlay();
  };

  const drawOverlay = async () => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img || !landmarksRef.current) return;

    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    if (!selectedItem) return;

    const placement = computeTopPlacement(landmarksRef.current, canvas.width, canvas.height);

    const garmentImg = new Image();
    garmentImg.crossOrigin = "anonymous";
    garmentImg.src = selectedItem.imageUrl;
    await new Promise((resolve) => {
      garmentImg.onload = resolve;
    });

    ctx.globalAlpha = 0.92;
    ctx.drawImage(garmentImg, placement.x, placement.y, placement.width, placement.height);
    ctx.globalAlpha = 1;
  };

  useEffect(() => {
    drawOverlay();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedItem]);

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 px-6 py-8 flex flex-col items-center gap-4">
      <h1 className="text-xl font-semibold">Try It On</h1>
      <p className="text-neutral-400 text-sm">{status}</p>

      <input type="file" accept="image/*" onChange={handlePhoto} className="text-sm" />

      <div className="flex gap-6 flex-wrap justify-center">
        <div>
          {userPhoto && (
            <img ref={imgRef} src={userPhoto} onLoad={handlePhotoLoad} alt="you" className="hidden" />
          )}
          <canvas ref={canvasRef} className="max-w-sm border border-neutral-800 rounded-lg" />
        </div>

        <div className="flex flex-col gap-2 w-40">
          <p className="text-xs text-neutral-500 uppercase tracking-wide">Your tops</p>
          {closetItems.map((item) => (
            <button
              key={item._id}
              onClick={() => setSelectedItem(item)}
              className={`border rounded-lg overflow-hidden ${
                selectedItem?._id === item._id ? "border-neutral-100" : "border-neutral-800"
              }`}
            >
              <img src={item.imageUrl} alt={item.name} className="w-full h-20 object-cover" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default TryOnPage;