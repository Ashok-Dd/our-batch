"use client";

import { Confetti } from "@/components/Confetti";
import { Icon } from "@/components/Icon";
import { SirAvatar } from "@/components/landing/SirAvatar";
import { useSection } from "@/components/SectionProvider";
import type { RollState } from "@/hooks/useRollCall";

interface RollCallHudProps {
  roll: RollState;
  voiceOn: boolean;
  fast: boolean;
  paused: boolean;
  onToggleFast: () => void;
  onToggleVoice: () => void;
  onStop: () => void;
  onReplay: () => void;
}

/** Everything the attendance puts on screen: the 9:00 clock, Sir's speech bar with its controls, and the replay button. */
export function RollCallHud({ roll, voiceOn, fast, paused, onToggleFast, onToggleVoice, onStop, onReplay }: RollCallHudProps) {
  const { rollList } = useSection();
  const showClock = roll.phase !== "off" && roll.phase !== "calling" && roll.phase !== "finish" && roll.phase !== "leave";
  const showSir = roll.phase === "enter" || roll.phase === "greet" || roll.phase === "calling" || roll.phase === "finish" || roll.phase === "leave";

  return (
    <>
      {showClock && (
        <div className={`roll-clock ${roll.phase === "bell" ? "ringing" : ""}`} aria-live="polite">
          <Icon name="clock" /><strong>{roll.phase === "clock" ? `8:${String(roll.minute).padStart(2, "0")}` : "9:00"} AM</strong>
          {roll.phase === "bell" && <em>Ring ring!</em>}
        </div>
      )}
      {showSir && (
        <div className={`roll-hud ${roll.phase === "leave" ? "leaving" : ""}`} role="status" aria-live="polite">
          <span className="sir-badge"><SirAvatar /></span>
          <span className="sir-bubble">
            {roll.phase === "enter" && "…"}
            {roll.phase === "greet" && "Good morning, class! Attendance time."}
            {roll.phase === "calling" && (
              <>
                <small>Roll number</small>
                <strong>{rollList[roll.index].rollNumber}</strong>
                {roll.step === "reply" && !rollList[roll.index].student && <span className="roll-absent">Absent</span>}
                <i>{roll.index + 1} / {rollList.length}</i>
              </>
            )}
            {roll.phase === "finish" && "Full attendance today! Now go explore."}
            {roll.phase === "leave" && "See you all in class!"}
          </span>
          <button type="button" className="roll-fast" onClick={onToggleFast} aria-pressed={fast} aria-label="Double the roll call speed">{fast ? "2×" : "1×"}</button>
          <button type="button" className="roll-voice" onClick={onToggleVoice} aria-pressed={voiceOn} aria-label={voiceOn ? "Turn voices off" : "Turn voices on"}><Icon name={voiceOn ? "speaker" : "speakerOff"} /></button>
          <button type="button" className="roll-stop" onClick={onStop} aria-label="Stop roll call"><Icon name="stop" />Stop</button>
        </div>
      )}
      {roll.phase === "off" && !paused && (
        <button type="button" className="deck-btn hint roll-replay" onClick={onReplay}><Icon name="bell" />Attendance</button>
      )}
      {roll.phase === "finish" && <Confetti />}
    </>
  );
}
