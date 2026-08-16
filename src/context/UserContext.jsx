import React, { createContext, useState, useRef, useEffect } from "react";
import main from "../gemini";

export const dataContext = createContext();

export const UserContext = ({ children }) => {
  const [speaking, setSpeaking] = useState(false); // overall active state
  const [voice, setVoice] = useState("Click Here 🎙️");
  const [response, setResponse] = useState(false);

  const [status, setStatus] = useState('idle'); // idle, listening, waiting, processing, speaking, stopped
  const [responseText, setResponseText] = useState('');
  const [countdown, setCountdown] = useState(0);

  const recognitionRef = useRef(null);
  const listeningRef = useRef(false);
  const processedTranscriptRef = useRef("");
  const speakingRef = useRef(false);
  const utteranceRef = useRef(null);

  // Identity command patterns and exact responses
  const identityResponses = [
    {
      patterns: ["who are you", "who are you?", "what are you", "what are you?", "what is your name", "what's your name"],
      response: "My name is Veda, an AI assistant created by Pranay Salunkhe.",
    },
  ];
  const creatorResponses = [
    {
      patterns: ["who created you", "who made you", "who is your creator", "who developed you", "who built you"],
      response: "I was created by Pranay Salunkhe.",
    },
  ];
  const modelResponse = {
    patterns: ["which model do you use", "what ai model do you use", "what model are you using", "which ai are you using"],
    response: "I use OpenRouter's free AI model routing to generate my responses.",
  };

  // Initialize SpeechRecognition once
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.warn("SpeechRecognition not supported in this browser");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-US";

    recognition.onstart = () => {
      listeningRef.current = true;
      setStatus('listening');
      setVoice("Listening...");
      setResponse(false);
      setCountdown(0);
    };

    recognition.onresult = (e) => {
      // Use the final result only
      const results = e.results;
      const last = results[results.length - 1];
      const transcript = (last && last[0] && last[0].transcript) ? String(last[0].transcript).trim() : "";
      if (!transcript) return;

      // If same as last processed, ignore; otherwise update and start/reset countdown
      if (processedTranscriptRef.current === transcript) {
        return;
      }
      processedTranscriptRef.current = transcript;

      setVoice(transcript);
      startProcessingCountdown();
    };

    recognition.onend = () => {
      listeningRef.current = false;
      // Do not auto-restart. Keep status as-is unless idle.
      if (!speakingRef.current && status === 'listening') {
        setStatus('idle');
        setSpeaking(false);
      }
    };

    recognition.onerror = (err) => {
      console.error('recognition error', err && err.error ? err.error : err);
      listeningRef.current = false;
      setSpeaking(false);
    };

    recognitionRef.current = recognition;

    return () => {
      try {
        recognition.onstart = null;
        recognition.onresult = null;
        recognition.onend = null;
        recognition.onerror = null;
        recognition.stop();
      } catch (e) {}
      recognitionRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function aiResponse(prompt) {
    try {
      setResponse(false);
      setSpeaking(true);
      speakingRef.current = true;
      // Do not cancel synthesis here; cancellation should only occur when
      // the user explicitly interrupts (e.g., via the mic button).
      let text = await main(prompt);
      if (typeof text !== "string") text = String(text ?? "");
      let newText = text
        ?.replace(/\*\*/g, "")
        ?.replace(/\*/g, "")
        ?.replace(/Google/gi, "Pranay Salunkhe");

      setVoice(newText);
      setResponse(true);
      setResponseText(newText);
      speak(newText);
    } catch (err) {
      console.error("aiResponse error:", err);
      const msg = err?.message || "Something went wrong with the AI service.";
      setVoice(msg);
      setResponse(true);
      setResponseText(msg);
      speak(msg);
    }
  }

  function speak(text) {
    const synth = window.speechSynthesis;
    // If synthesis is already active, do not queue another utterance
    if (synth.speaking || synth.pending) {
      console.warn('speak(): synthesis already active; skipping new utterance');
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.volume = 1;
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.lang = "en-US";

    utterance.onstart = () => {
      speakingRef.current = true;
      setSpeaking(true);
      setStatus('speaking');
    };

    utterance.onend = () => {
      speakingRef.current = false;
      setSpeaking(false);
      setStatus('idle');
    };

    utterance.onerror = (e) => {
      const err = e && e.error ? e.error : (e && e.message) || 'unknown';
      if (err === 'interrupted') {
        // Expected when cancellation occurs; treat as clean stop.
        console.info('synthesis interrupted (expected during cancellation)');
      } else {
        console.error('synthesis error', e);
      }
      speakingRef.current = false;
      setSpeaking(false);
    };

    utteranceRef.current = utterance;
    synth.speak(utterance);
  }

    // Processing countdown (5s) management
    const countdownRef = useRef(null);
    function clearProcessingCountdown() {
      if (countdownRef.current) {
        clearInterval(countdownRef.current);
        countdownRef.current = null;
      }
      setCountdown(0);
    }

    function startProcessingCountdown() {
      // Cancel any existing countdown
      clearProcessingCountdown();
      setStatus('waiting');
      let secs = 5;
      setCountdown(secs);
      countdownRef.current = setInterval(() => {
        secs -= 1;
        setCountdown(secs);
        if (secs <= 0) {
          clearProcessingCountdown();
          // stop recognition and process
          try { recognitionRef.current && recognitionRef.current.stop(); } catch (e) {}
          proceedToProcess(processedTranscriptRef.current);
        }
      }, 1000);
    }

    const processingRef = useRef(false);
    async function proceedToProcess(transcript) {
      if (!transcript) {
        setStatus('idle');
        return;
      }
      if (processingRef.current) return;
      processingRef.current = true;
      setStatus('processing');
      const normalized = transcript.replace(/[?.!]/g, "").trim().toLowerCase();
      // Website shortcuts
      if (normalized.includes("open") && normalized.includes("youtube")) {
        const resp = "opening Youtube";
        window.open("https://www.youtube.com/", "_blank");
        setResponseText(resp);
        setVoice(resp);
        setResponse(true);
        speak(resp);
        processingRef.current = false;
        return;
      }
      if (normalized.includes("open") && normalized.includes("google")) {
        const resp = "opening google";
        window.open("https://www.google.com/?zx=1756125860911&no_sw_cr=1", "_blank");
        setResponseText(resp);
        setVoice(resp);
        setResponse(true);
        speak(resp);
        processingRef.current = false;
        return;
      }
      // Local identity handling
      if (identityResponses.some(item => matchPatterns(normalized, item.patterns))) {
        const resp = identityResponses[0].response;
        setResponseText(resp);
        setVoice(resp);
        setResponse(true);
        speak(resp);
        processingRef.current = false;
        return;
      }
      if (creatorResponses.some(item => matchPatterns(normalized, item.patterns))) {
        const resp = creatorResponses[0].response;
        setResponseText(resp);
        setVoice(resp);
        setResponse(true);
        speak(resp);
        processingRef.current = false;
        return;
      }
      if (matchPatterns(normalized, modelResponse.patterns)) {
        const resp = modelResponse.response;
        setResponseText(resp);
        setVoice(resp);
        setResponse(true);
        speak(resp);
        processingRef.current = false;
        return;
      }

      // Normal AI call
      try {
        await aiResponse(transcript);
      } finally {
        processingRef.current = false;
      }
    }

    function stopSpeech() {
      const synth = window.speechSynthesis;
      if (synth.speaking || synth.pending) {
        try { synth.cancel(); } catch (e) {}
        setStatus('stopped');
        speakingRef.current = false;
        setSpeaking(false);
      } else {
        setStatus('idle');
      }
    }

  function matchPatterns(text, patterns) {
    const normalized = text.replace(/[?.!]/g, "").trim().toLowerCase();
    return patterns.some((p) => normalized === p);
  }

  function takeCommand(command) {
    // Normalize
    const normalized = command.replace(/[?.!]/g, "").trim().toLowerCase();
    // Identity
    if (identityResponses.some(item => matchPatterns(normalized, item.patterns))) {
      const resp = identityResponses[0].response;
      setVoice(resp);
      setResponse(true);
      speak(resp);
      return;
    }
    if (creatorResponses.some(item => matchPatterns(normalized, item.patterns))) {
      const resp = creatorResponses[0].response;
      setVoice(resp);
      setResponse(true);
      speak(resp);
      return;
    }
    if (matchPatterns(normalized, modelResponse.patterns)) {
      const resp = modelResponse.response;
      setVoice(resp);
      setResponse(true);
      speak(resp);
      return;
    }

    // Website shortcuts (preserve behavior)
    if (normalized.includes("open") && normalized.includes("youtube")) {
      const resp = "opening Youtube";
      window.open("https://www.youtube.com/", "_blank");
      setVoice(resp);
      setResponse(true);
      speak(resp);
      return;
    }
    if (normalized.includes("open") && normalized.includes("google")) {
      const resp = "opening google";
      window.open("https://www.google.com/?zx=1756125860911&no_sw_cr=1", "_blank");
      setVoice(resp);
      setResponse(true);
      speak(resp);
      return;
    }

    // Otherwise call AI
    aiResponse(command);
  }

  function startListening() {
    // Guard: do not start if already listening, processing, or speaking
    if (listeningRef.current || processingRef.current || speakingRef.current) return;
    processedTranscriptRef.current = "";
    clearProcessingCountdown();
    setResponse(false);
    setVoice("Listening...");
    setResponseText('');
    setSpeaking(true);
    try {
      // If speech is active, cancel only because user explicitly requested mic
      try {
        const synth = window.speechSynthesis;
        if (synth.speaking || synth.pending) {
          synth.cancel();
        }
      } catch (e) {}
      recognitionRef.current && recognitionRef.current.start();
    } catch (e) {
      console.error('startListening error', e);
      setSpeaking(false);
      setStatus('idle');
    }
  }

  const value = {
    recognition: recognitionRef.current,
    startListening,
    stopSpeech,
    speaking,
    setSpeaking,
    status,
    voice,
    setVoice,
    response,
    setResponse,
    responseText,
    countdown,
  };
  return (
    <div>
      <dataContext.Provider value={value}>{children}</dataContext.Provider>
    </div>
  );
};
