import { useState, useRef } from 'react';

export default function BeanScanner({ onBeanFound }) {
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  // Convert file to base64
  const toBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result.split(',')[1]);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  // Handle photo upload
  const handlePhoto = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setScanning(true);
    setError(null);

    try {
      const image = await toBase64(file);
      const res = await fetch('/api/bean-scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image, mediaType: file.type }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      onBeanFound(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setScanning(false);
    }
  };

  // Handle barcode input
  const handleBarcode = async (e) => {
    const barcode = e.target.value.trim();
    if (barcode.length < 8) return; // wait for full barcode

    setScanning(true);
    setError(null);

    try {
      const res = await fetch('/api/bean-scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ barcode }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      onBeanFound(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setScanning(false);
    }
  };

  return (
    <div className="bean-scanner">
      <h3>Scan Your Bag</h3>

      {/* Photo upload */}
      <button
        onClick={() => fileInputRef.current.click()}
        disabled={scanning}
      >
        {scanning ? 'Scanning...' : '📷 Photo of Bag'}
      </button>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment" // opens camera on mobile
        onChange={handlePhoto}
        style={{ display: 'none' }}
      />

      {/* Barcode input */}
      <input
        type="text"
        placeholder="Or enter/scan barcode"
        onChange={handleBarcode}
        disabled={scanning}
      />

      {error && <p className="error">{error}</p>}
    </div>
  );
}