import React, { useState } from "react";
import axios from "axios";
import "./App.css";
import { LANGUAGES, TARGET_LANGUAGES } from "./languages";
import { QUICK_RESPONSES } from "./quickResponses";

function App() {
  const [communicationText, setCommunicationText] = useState("");
  const [translationSourceText, setTranslationSourceText] = useState("");
  const [translatedText, setTranslatedText] = useState("");
  const [language, setLanguage] = useState("tr-TR");
  const [targetLanguage, setTargetLanguage] = useState("en");
  const [speed, setSpeed] = useState(1);
  const [volume, setVolume] = useState(1);
  const [listening, setListening] = useState(false);
  const [translationListening, setTranslationListening] = useState(false);
  const [menuOpen, setMenuOpen] = useState(true);

  const handleQuickResponse = (response) => {
    setCommunicationText(response);
    setTranslationSourceText(response);
    handleTranslate(response);
  };

  const handleSpeechToText = (target) => {
    if (!("webkitSpeechRecognition" in window)) {
      alert("Tarayıcınız ses tanıma özelliğini desteklemiyor.");
      return;
    }

    const recognition = new window.webkitSpeechRecognition();
    recognition.lang = target === "translation" ? language : language; // Kaynak dile göre algılama
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () =>
      target === "translation" ? setTranslationListening(true) : setListening(true);

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      if (target === "translation") {
        setTranslationSourceText(transcript);
        handleTranslate(transcript); // Sesli yazma sonrası çeviri
      } else {
        setCommunicationText(transcript);
      }
    };

    recognition.onerror = () =>
      target === "translation" ? setTranslationListening(false) : setListening(false);

    recognition.onend = () =>
      target === "translation" ? setTranslationListening(false) : setListening(false);

    recognition.start();
  };

  const handleTextToSpeech = async (textToSpeak, langCode) => {
    if (!textToSpeak) {
      alert("Lütfen bir metin girin!");
      return;
    }

    try {
      const response = await axios.post(
        `https://texttospeech.googleapis.com/v1/text:synthesize?key=${process.env.REACT_APP_GOOGLE_API_KEY}`,
        {
          input: { text: textToSpeak },
          voice: { languageCode: langCode, ssmlGender: "NEUTRAL" },
          audioConfig: { audioEncoding: "MP3", speakingRate: speed, volumeGainDb: volume - 1 },
        }
      );

      const audioContent = response.data.audioContent;
      const audioBlob = new Blob([Uint8Array.from(atob(audioContent), (c) => c.charCodeAt(0))], { type: "audio/mp3" });
      const audioUrl = URL.createObjectURL(audioBlob);

      const audio = new Audio(audioUrl);
      audio.volume = volume;
      audio.play();
    } catch (error) {
      alert("Seslendirme sırasında bir hata oluştu!");
    }
  };

  const handleTranslate = async (inputText) => {
    if (!inputText) {
      alert("Lütfen bir metin girin!");
      return;
    }

    try {
      const response = await axios.post(
        `https://translation.googleapis.com/language/translate/v2?key=${process.env.REACT_APP_GOOGLE_API_KEY}`,
        {
          q: inputText,
          target: targetLanguage,
        }
      );

      const translated = response.data.data.translations[0].translatedText;
      setTranslatedText(translated);
    } catch (error) {
      alert("Çeviri sırasında bir hata oluştu!");
    }
  };

  return (
    <div className="App">
      {/* Hızlı Cümleler Menüsü */}
      <div className={`side-menu ${menuOpen ? "open" : "closed"}`}>
        <div className="quick-responses">
          {QUICK_RESPONSES.map((response, index) => (
            <button
              key={index}
              onClick={() => handleQuickResponse(response)}
              className="quick-response-button"
            >
              {response}
            </button>
          ))}
        </div>
      </div>

      {/* Menü Aç/Kapa Butonu */}
      <button
        className={`menu-toggle ${menuOpen ? "menu-open" : ""}`}
        onClick={() => setMenuOpen(!menuOpen)}
      >
        {menuOpen ? "❌" : "☰"}
      </button>

      {/* Üst Kısım: İletişim Aracı */}
      <div className="top-half">
        <h1>İletişim Aracı</h1>
        <textarea
          placeholder="Metin girin veya mikrofondan konuşun..."
          value={communicationText}
          onChange={(e) => setCommunicationText(e.target.value)}
        ></textarea>
        <div className="controls">
          <label>
            Dil:
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="buttons">
          <button onClick={() => handleSpeechToText("communication")}>
            {listening ? "Dinleniyor..." : "Konuş ve Metin Dönüştür"}
          </button>
          <button onClick={() => handleTextToSpeech(communicationText, language)}>
            Metni Seslendir
          </button>
        </div>
      </div>

      {/* Alt Kısım: Çeviri Hizmeti */}
      <div className="bottom-half">
        <h1>Çeviri Hizmeti</h1>
        <div className="translation-container">
          <textarea
            placeholder="Kaynak metni buraya girin..."
            value={translationSourceText}
            onChange={(e) => {
              setTranslationSourceText(e.target.value);
              handleTranslate(e.target.value);
            }}
          ></textarea>
          <textarea
            placeholder="Çevrilen metin burada görünecek..."
            value={translatedText}
            readOnly
          ></textarea>
        </div>
        <div className="controls">
          <label>
            Kaynak Dil:
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Hedef Dil:
            <select
              value={targetLanguage}
              onChange={(e) => setTargetLanguage(e.target.value)}
            >
              {TARGET_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="buttons">
          <button onClick={() => handleSpeechToText("translation")}>
            {translationListening ? "Dinleniyor..." : "Konuş ve Çevir"}
          </button>
          <button onClick={() => handleTextToSpeech(translatedText, targetLanguage)}>
            Çeviriyi Seslendir
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
