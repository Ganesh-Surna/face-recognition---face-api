import React, { useRef, useState, useCallback } from "react";
import Webcam from "react-webcam";

const videoConstraints = {
  width: 480,
  height: 360,
  facingMode: "user",
};

const WebcamCapture = ({ onCapture }) => {
  const webcamRef = useRef(null);
  const [preview, setPreview] = useState(null);

  const handleCapture = useCallback(() => {
    if (!webcamRef.current) return;
    const imageSrc = webcamRef.current.getScreenshot();
    if (imageSrc) {
      setPreview(imageSrc);
      onCapture(imageSrc);
    }
  }, [onCapture]);

  return (
    <div className="webcam-wrapper">
      <Webcam
        audio={false}
        ref={webcamRef}
        screenshotFormat="image/jpeg"
        videoConstraints={videoConstraints}
        className="webcam"
      />
      <button type="button" className="btn primary" onClick={handleCapture}>
        Capture
      </button>
      {preview && (
        <div className="preview">
          <p>Captured image:</p>
          <img src={preview} alt="Captured" />
        </div>
      )}
    </div>
  );
};

export default WebcamCapture;

