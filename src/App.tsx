import { useRef, useState } from "react";
import { CameraAnchorDistance, CameraAnchorHorizontal, Uneeq } from "uneeq-js";
import "./App.css";

function App() {
  const avatarVideoRef = useRef<HTMLDivElement>(null);
  const messageHandlerRef = useRef<(msg: any) => void>((msg) =>
    console.log("Message:", msg)
  );
  const [uneeqInstance, setUneeqInstance] = useState<Uneeq | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  const initSession = async () => {
    if (!avatarVideoRef.current) {
      console.error("Avatar video ref not available");
      return;
    }

    try {
      // Fetch the session token
      const response = await fetch(
        "https://api.uneeq.io/session-service/v1/create-session",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            personaId: "2a2afafc-d338-47f7-9502-e3c53392087c",
          }),
        }
      );

      const data = await response.json();
      console.log("Data:", data);
      const token = data.token;
      console.log("Token:", token);

      if (!token) {
        console.error("Failed to get session token");
        return;
      }

      // Initialize Uneeq
      const uneeq = new Uneeq({
        personaId: "2a2afafc-d338-47f7-9502-e3c53392087c",
        connectionUrl: "https://api.uneeq.io",
        messageHandler: (msg) => messageHandlerRef.current(msg),
        speechRecognitionLocales: "en-US,es-MX",
        sessionToken: token,
        cameraAnchorHorizontal: CameraAnchorHorizontal.Left,
        cameraAnchorDistance: CameraAnchorDistance.LooseCloseUp,
        sessionId: "1234567890",
        // @ts-expect-error - Layout mode is not defined in the UneeqConfig interface
        layoutMode: "contained",
        containedElementIdName: "uneeqContainedLayout",
      });

      setUneeqInstance(uneeq);
      uneeq.init();
      setIsInitialized(true);
      console.log("Uneeq initialized successfully");
    } catch (error) {
      console.error("Error initializing session:", error);
    }
  };

  const endSession = () => {
    if (uneeqInstance) {
      try {
        uneeqInstance.endSession();
        setUneeqInstance(null);
        setIsInitialized(false);
        console.log("Session ended");
      } catch (error) {
        console.error("Error ending session:", error);
      }
    }
  };

  return (
    <div className="app">
      <div
        className="uneeqContainedLayout"
        ref={avatarVideoRef}
        style={{ width: "800px", height: "600px" }}
        id="uneeqContainedLayout"
      ></div>
      <div className="button-container">
        <button
          onClick={initSession}
          disabled={isInitialized}
          className="control-button"
        >
          Init Session
        </button>
        <button
          onClick={endSession}
          disabled={!isInitialized}
          className="control-button"
        >
          End Session
        </button>
      </div>
    </div>
  );
}

export default App;
