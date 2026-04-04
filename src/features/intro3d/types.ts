export type IntroState =
  | "introAnimation"
  | "idle"
  | "awaitingChoice"
  | "shotInProgress"
  | "saveMoment"
  | "missMoment"
  | "missCover"
  | "transitionToHome"
  | "done";
export type KickDirection = "left" | "right" | "missLeft" | "missRight" | "missOverLeft" | "missOverRight" | null;

export interface IntroContextType {
  state: IntroState;
  setState: (state: IntroState) => void;
  direction: KickDirection;
  setDirection: (direction: KickDirection) => void;
}
