import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { getPoseLandmarker } from "../lib/poseDetector";
import { computeTopPlacement } from "../lib/overlayMath";
import { estimateSize } from "../lib/sizeEstimator";
import Navbar from "../components/Navbar";
import useAuthStore from "../store/authStore";
import HeightPrompt from "../components/HeightPrompt";
import { computeBodyProportions } from "../lib/bodyProportions";
import BodyMannequin3D from "../components/BodyMannequin3D";


function TryOnPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const product = location.state?.product;

  const [userPhoto, setUserPhoto] = useState(null);
  const [status, setStatus] = useState("Upload a full-body photo to try this on");
  const [sizeResult, setSizeResult] = useState(null);

  const user = useAuthStore((s) => s.user);
  const [heightCm, setHeightCm] = useState(user?.heightCm || null);

  const imgRef = useRef(null);
  const canvasRef = useRef(null);
  const landmarksRef = useRef(null);
  const [proportions, setProportions] = useState(null);
  const [show3DFit, setShow3DFit] = useState(false);

  // No product in state means someone navigated here directly (e.g. refreshed
  // the page) — send them back to the catalog rather than showing a broken page.
  useEffect(() => {
    if (!product) {
      navigate("/");
    }
  }, [product, navigate]);

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUserPhoto(URL.createObjectURL(file));
    landmarksRef.current = null;
    setSizeResult(null);
  };

  const handlePhotoLoad = async () => {
  setStatus("Detecting body...");
  const landmarker = await getPoseLandmarker();
  const result = landmarker.detect(imgRef.current);

  if (!result.landmarks?.length) {
    setStatus("No person detected — try a clearer, front-facing full-body photo");
    return;
  }

  landmarksRef.current = result.landmarks[0];
  setStatus("Body detected");
  await drawOverlay();

  if (result.worldLandmarks?.length) {
    setProportions(computeBodyProportions(result.worldLandmarks[0]));
  }

  if (heightCm && product?.category === "top") {
    const canvas = canvasRef.current;
    const estimate = estimateSize(result.landmarks[0], canvas.width, canvas.height, heightCm);
    setSizeResult(estimate);
  }
};

  const drawOverlay = async () => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img || !landmarksRef.current || !product) return;

    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    const placement = computeTopPlacement(landmarksRef.current, canvas.width, canvas.height);

    const garmentImg = new Image();
    garmentImg.crossOrigin = "anonymous";
    garmentImg.src = product.imageUrl;
    await new Promise((resolve, reject) => {
      garmentImg.onload = resolve;
      garmentImg.onerror = reject;
    });

    ctx.globalAlpha = 0.92;
    ctx.drawImage(garmentImg, placement.x, placement.y, placement.width, placement.height);
    ctx.globalAlpha = 1;
  };

  if (!product) return null; // redirecting via the effect above

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100">
      <Navbar />
      <div className="px-6 py-8 max-w-3xl mx-auto flex flex-col items-center gap-4">
        <h1 className="text-xl font-semibold">Try On: {product.name}</h1>
        <p className="text-neutral-400 text-sm">{status}</p>

        {!heightCm && <HeightPrompt onSaved={(h) => setHeightCm(h)} />}

        <input type="file" accept="image/*" onChange={handlePhoto} className="text-sm" />

        <div className="relative">
          {userPhoto && (
            <img ref={imgRef} src={userPhoto} onLoad={handlePhotoLoad} alt="you" className="hidden" />
          )}
          <canvas ref={canvasRef} className="max-w-md border border-neutral-800 rounded-lg" />
        </div>

        {sizeResult && !sizeResult.error && (
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-3 text-sm text-center">
            <p>Recommended Size: <span className="font-semibold">{sizeResult.recommendedSize}</span></p>
            <p className="text-neutral-400">Confidence: {sizeResult.confidence}%</p>
          </div>
        )}
        {sizeResult?.error && <p className="text-amber-400 text-sm">{sizeResult.error}</p>}

        {proportions && (
  <div className="w-full max-w-md">
    <button onClick={() => setShow3DFit(!show3DFit)} className="btn-secondary text-xs mb-2">
      {show3DFit ? "Hide 3D Fit Preview" : "View 3D Fit Preview"}
    </button>

    {show3DFit && (
      <>
        <BodyMannequin3D proportions={proportions} garmentImageUrl={product.imageUrl} category={product.category} />
        <p className="text-xs opacity-50 font-mono mt-2 text-center">
          Proportional 3D preview scaled to your detected measurements — not a photo of you.
        </p>
      </>
    )}
  </div>
)}

        <p className="text-xs text-neutral-600 text-center max-w-sm">
          This is a 2D preview positioned using your body landmarks — not a physics-based garment fit.
        </p>
      </div>
    </div>
  );
}

export default TryOnPage;