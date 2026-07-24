import { useRef, useState } from "react";
import { getPoseLandmarker } from "../lib/poseDetector";

function PoseTestPage() {
  const imgRef = useRef(null);
  const canvasRef = useRef(null);
  const [imageSrc, setImageSrc] = useState(null);
  const [status, setStatus] = useState("Upload a photo to test detection");

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageSrc(URL.createObjectURL(file));
    setStatus("Image loaded — running detection...");
  };

  const handleImageLoad = async () => {
    try {
      const landmarker = await getPoseLandmarker();
      const result = landmarker.detect(imgRef.current);

      const canvas = canvasRef.current;
      const img = imgRef.current;
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (!result.landmarks || result.landmarks.length === 0) {
        setStatus("No person detected — try a clearer full-body photo");
        return;
      }

      const points = result.landmarks[0];
      ctx.fillStyle = "#22c55e";
      points.forEach((pt) => {
        ctx.beginPath();
        ctx.arc(pt.x * canvas.width, pt.y * canvas.height, 5, 0, 2 * Math.PI);
        ctx.fill();
      });

      setStatus(`Detected ${points.length} landmarks`);
    } catch (err) {
      setStatus(`Detection failed: ${err.message}`);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 px-6 py-8 flex flex-col items-center gap-4">
      <h1 className="text-xl font-semibold">Pose Detection Test</h1>
      <p className="text-neutral-400 text-sm">{status}</p>

      <input type="file" accept="image/*" onChange={handleFile} className="text-sm" />

      <div className="relative">
        {imageSrc && (
          <img
            ref={imgRef}
            src={imageSrc}
            onLoad={handleImageLoad}
            alt="uploaded"
            className="max-w-md hidden"
          />
        )}
        <canvas ref={canvasRef} className="max-w-md border border-neutral-800 rounded-lg" />
      </div>
    </div>
  );
}

export default PoseTestPage;