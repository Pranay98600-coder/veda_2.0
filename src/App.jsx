import React, { useContext } from "react";
import "./App.css";
import vedaMale from "./assets/veda_male.png";
import loadimg from "./assets/load.gif";
import responseGif from "./assets/response.gif";
import { dataContext } from "./context/UserContext";
import logo from "./assets/logo.png";

const App = () => {
  const { startListening, stopSpeech, status, responseText, countdown } =
    useContext(dataContext);

  const showResponsePanel =
    Boolean(responseText) || status === "waiting" || status === "processing" || status === "speaking";
  const canStartListening =
    status !== "listening" &&
    status !== "waiting" &&
    status !== "processing" &&
    status !== "speaking";

  return (
    <div className="app root">
      <header className="app-header">
        <div className="brand-left">
          <img src={logo} alt="logo" className="brand-logo" />
          <div>
            <div className="brand-title">VEDA 2.0</div>
            <div className="brand-sub">AI Voice Assistant</div>
          </div>
        </div>
      </header>

      <main className="main-content">
        <section className="veda-hero" aria-label="Veda assistant">
          <div className="avatar-visual">
            <img src={vedaMale} alt="Veda" className="avatar-img" />
            {(status === "listening" ||
              status === "waiting" ||
              status === "processing") && (
              <img src={loadimg} alt="listening" className="state-gif" />
            )}
            {status === "speaking" && (
              <img src={responseGif} alt="speaking" className="state-gif" />
            )}
          </div>

          <div className="intro">
            <div className="intro-title">Hi! myself Veda 2.0</div>
            <div className="intro-sub">Your Advance AI assistant</div>
          </div>

          <div className="controls">
            {canStartListening ? (
              <button
                type="button"
                className="mic-button"
                onClick={startListening}
                aria-label="Start listening"
              >
                <span className="mic-icon">🎙</span>
                <span className="mic-text">Click to Speak</span>
              </button>
            ) : (
              <div className="list-block">
                <div className="status-line">
                  {status === "listening" && "Listening..."}
                  {status === "waiting" && `Processing in ${countdown}s...`}
                  {status === "processing" && "Processing..."}
                  {status === "speaking" && "Speaking..."}
                </div>
              </div>
            )}
          </div>
        </section>

        {showResponsePanel && (
          <aside className="response-panel" aria-label="Veda response panel">
            <div className="response-card">
              <div className="response-top">
                <div className="response-title">Veda&apos;s Response</div>
                <div className="response-status">
                  <span className={`status-dot ${status || "idle"}`} />
                  <span className="status-text">
                    {status === "listening" && "Listening..."}
                    {status === "waiting" && `Processing in ${countdown}s...`}
                    {status === "processing" && "Thinking..."}
                    {status === "speaking" && "Speaking..."}
                    {status === "stopped" && "Stopped"}
                    {status === "idle" && "Ready"}
                  </span>
                </div>
              </div>

              <div className="response-body" tabIndex={0}>
                <div className="response-text">{responseText || ""}</div>
              </div>

              <div className="response-actions">
                {status === "speaking" ? (
                  <button
                    className="stop-button"
                    onClick={stopSpeech}
                    aria-label="Stop speaking"
                  >
                    ■ Stop
                  </button>
                ) : null}
              </div>
            </div>
          </aside>
        )}
      </main>
    </div>
  );
};

export default App;
