
import { useEffect, useRef, useState } from "react";

const GOOGLE_SCRIPT_URL =
  "https://accounts.google.com/gsi/client";

export default function GoogleSignInButton({
  onSuccess,
  onError,
  disabled = false
}) {
  const buttonRef = useRef(null);
  const [scriptReady, setScriptReady] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const initializeGoogle = () => {
      if (!window.google?.accounts?.id || !active) {
        return;
      }

      const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

      if (!clientId) {
        setError("Google Client ID is not configured.");
        return;
      }

      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async (response) => {
          if (!response.credential) {
            onError?.("Google did not return a valid credential.");
            return;
          }

          try {
            setError("");
            await onSuccess(response.credential);
          } catch (err) {
            onError?.(
              err.response?.data?.message ||
              "Google authentication failed."
            );
          }
        }
      });

      if (buttonRef.current) {
        buttonRef.current.innerHTML = "";

        window.google.accounts.id.renderButton(
          buttonRef.current,
          {
            theme: "outline",
            size: "large",
            shape: "rectangular",
            text: "continue_with",
            width: 320,
            logo_alignment: "left"
          }
        );
      }

      setScriptReady(true);
    };

    const existingScript = document.getElementById(
      "google-identity-services"
    );

    if (window.google?.accounts?.id) {
      initializeGoogle();
    } else if (existingScript) {
      existingScript.addEventListener("load", initializeGoogle);
    } else {
      const script = document.createElement("script");

      script.id = "google-identity-services";
      script.src = GOOGLE_SCRIPT_URL;
      script.async = true;
      script.defer = true;
      script.onload = initializeGoogle;
      script.onerror = () => {
        setError("Unable to load Google Sign-In.");
      };

      document.head.appendChild(script);
    }

    return () => {
      active = false;
      existingScript?.removeEventListener("load", initializeGoogle);
    };
  }, [onSuccess, onError]);

  return (
    <div className="w-full">
      <div
        ref={buttonRef}
        className={`flex min-h-11 justify-center ${
          disabled || !scriptReady
            ? "pointer-events-none opacity-50"
            : ""
        }`}
      />

      {error && (
        <p className="mt-3 text-center text-xs text-red-600">
          {error}
        </p>
      )}

      {!scriptReady && !error && (
        <p className="mt-3 text-center text-xs text-[#77736c]">
          Loading Google Sign-In...
        </p>
      )}
    </div>
  );
}
