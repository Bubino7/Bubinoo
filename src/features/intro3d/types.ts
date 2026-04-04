export type IntroState = "introAnimation" | "idle" | "awaitingChoice" | "shotInProgress" | "saveMoment" | "transitionToHome" | "done";
export type KickDirection = "left" | "right" | null;

export interface IntroContextType {
  state: IntroState;
  setState: (state: IntroState) => void;
  direction: KickDirection;
  setDirection: (direction: KickDirection) => void;
}
