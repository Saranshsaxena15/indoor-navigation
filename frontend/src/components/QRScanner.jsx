import { useEffect, useRef, useState } from "react";
import { Html5Qrcode, Html5QrcodeSupportedFormats } from "html5-qrcode";

const SCANNER_ELEMENT_ID = "qr-reader";
const SCAN_COOLDOWN_MS = 1800;

export function QRScanner({ onScan, compact = false }) {
  const scannerRef = useRef(null);
  const onScanRef = useRef(onScan);
  const isMountedRef = useRef(true);
  const isStartingRef = useRef(false);
  const isProcessingRef = useRef(false);
  const lastScanRef = useRef({ text: "", timestamp: 0 });
  const [enabled, setEnabled] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [scannerMessage, setScannerMessage] = useState("Camera scanner is off.");

  useEffect(() => {
    onScanRef.current = onScan;
  }, [onScan]);

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!enabled) {
      setScannerMessage("Camera scanner is off.");
      return undefined;
    }

    let cancelled = false;

    const startScanner = async () => {
      if (scannerRef.current || isStartingRef.current) {
        return;
      }

      isStartingRef.current = true;
      setScannerMessage("Starting camera...");

      const scanner = new Html5Qrcode(SCANNER_ELEMENT_ID);
      scannerRef.current = scanner;

      const startWithDevice = async (cameraConfig) => {
        await scanner.start(
          cameraConfig,
          {
            fps: 10,
            qrbox: { width: 220, height: 220 },
            formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
            aspectRatio: 1,
          },
          async (decodedText) => {
            const now = Date.now();
            if (
              isProcessingRef.current ||
              (lastScanRef.current.text === decodedText &&
                now - lastScanRef.current.timestamp < SCAN_COOLDOWN_MS)
            ) {
              return;
            }

            lastScanRef.current = { text: decodedText, timestamp: now };
            isProcessingRef.current = true;
            setIsProcessing(true);
            setScannerMessage("QR detected. Updating your start point...");

            try {
              await onScanRef.current(decodedText);
              if (isMountedRef.current) {
                setScannerMessage("Start point updated. You can scan another QR.");
              }
            } catch (_error) {
              if (isMountedRef.current) {
                setScannerMessage("QR detected, but the start point could not be updated.");
              }
            } finally {
              isProcessingRef.current = false;
              if (isMountedRef.current) {
                setIsProcessing(false);
              }
            }
          },
          () => {}
        );
      };

      try {
        try {
          await startWithDevice({ facingMode: "environment" });
        } catch (_environmentError) {
          const cameras = await Html5Qrcode.getCameras();
          if (!cameras.length) {
            throw new Error("No camera found on this device.");
          }

          const preferredCamera = cameras.find((camera) =>
            /back|rear|environment/i.test(camera.label)
          );
          await startWithDevice((preferredCamera ?? cameras[0]).id);
        }

        if (!cancelled && isMountedRef.current) {
          setScannerMessage("Point the camera at a QR code.");
        }
      } catch (error) {
        if (!cancelled && isMountedRef.current) {
          setScannerMessage(error.message || "Unable to start the camera scanner.");
        }

        if (scannerRef.current) {
          await scannerRef.current.clear().catch(() => {});
          scannerRef.current = null;
        }
      } finally {
        isStartingRef.current = false;
      }
    };

    startScanner();

    return () => {
      cancelled = true;

      const stopScanner = async () => {
        if (!scannerRef.current) {
          return;
        }

        const activeScanner = scannerRef.current;
        scannerRef.current = null;

        try {
          if (activeScanner.isScanning) {
            await activeScanner.stop();
          }
        } catch (_error) {
          // Ignore stop errors during teardown.
        }

        await activeScanner.clear().catch(() => {});
      };

      stopScanner();
    };
  }, [enabled]);

  return (
    <div className={compact ? "qr-compact" : "panel"}>
      <div className="panel-header">
        <h3>QR Start Position</h3>
        <button type="button" onClick={() => setEnabled((current) => !current)}>
          {enabled ? "Stop Scanner" : "Start Scanner"}
        </button>
      </div>
      <p className="muted">
        QR payload format: <code>{"{\"nodeId\":\"cse_lab_1\"}"}</code>
      </p>
      {enabled ? (
        <>
          <div id={SCANNER_ELEMENT_ID} className={compact ? "qr-compact-reader" : undefined} />
          <p className="status-inline">{scannerMessage}</p>
        </>
      ) : (
        <div className={compact ? "qr-compact-placeholder" : "placeholder"}>{scannerMessage}</div>
      )}
    </div>
  );
}
