export type ControlsState = {
  camera: boolean;
  microphone: boolean;
};

export type ControlsAction = {
  type: string;
  payload: boolean;
};

export const controlsReducer = (
  state: ControlsState,
  action: ControlsAction,
): ControlsState => {
  switch (action.type) {
    case "TOGGLE_CAMERA":
      return {
        ...state,
        camera: action.payload,
      };
    case "TOGGLE_MICROPHONE":
      return {
        ...state,
        microphone: action.payload,
      };
    default:
      return state;
  }
};
