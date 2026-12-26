export default function VoiceTest() {
  function bolo() {
    const u = new SpeechSynthesisUtterance('Namaste, main NovaBank se bol raha hoon');
    u.lang = 'hi-IN';
    window.speechSynthesis.speak(u);
  }

  return (
    <button type="button" className="brutal-btn btn-yellow" onClick={bolo}>
      🔊 AI bole
    </button>
  );
}