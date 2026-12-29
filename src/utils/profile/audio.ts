import type { AudioPreferences } from "../../types.ts";

export const AUDIO_PREFS_STORAGE_KEY = "boraduo.audio.preferences";
export const DEFAULT_DEVICE_ID = "default";

export interface AudioDeviceOption {
  value: string;
  label: string;
}

export interface AudioDevicesSnapshot {
  inputs: AudioDeviceOption[];
  outputs: AudioDeviceOption[];
  permissionNeeded: boolean;
  supportsOutputSelection: boolean;
}

export function loadAudioPreferences(): AudioPreferences {
  if (typeof window === "undefined") {
    return {};
  }
  try {
    const raw = window.localStorage.getItem(AUDIO_PREFS_STORAGE_KEY);
    if (!raw) {
      return {};
    }
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      return {};
    }
    const record = parsed as Record<string, unknown>;
    return {
      ...(typeof record.inputDeviceId === "string" && record.inputDeviceId
        ? { inputDeviceId: record.inputDeviceId }
        : {}),
      ...(typeof record.outputDeviceId === "string" && record.outputDeviceId
        ? { outputDeviceId: record.outputDeviceId }
        : {}),
    };
  } catch {
    return {};
  }
}

export function saveAudioPreferences(prefs: AudioPreferences): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(AUDIO_PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {}
}

export async function enumerateAudioDevices(labels: {
  systemDefault: string;
  microphonePrefix: string;
  speakerPrefix: string;
}): Promise<AudioDevicesSnapshot> {
  const defaultOption: AudioDeviceOption = {
    value: DEFAULT_DEVICE_ID,
    label: labels.systemDefault,
  };

  const supportsOutputSelection =
    typeof HTMLMediaElement !== "undefined" &&
    typeof (HTMLMediaElement.prototype as { setSinkId?: unknown }).setSinkId ===
      "function";

  if (
    typeof navigator === "undefined" ||
    !navigator.mediaDevices ||
    typeof navigator.mediaDevices.enumerateDevices !== "function"
  ) {
    return {
      inputs: [defaultOption],
      outputs: [defaultOption],
      permissionNeeded: false,
      supportsOutputSelection,
    };
  }

  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    const audioInputs = devices.filter((d) => d.kind === "audioinput");
    const audioOutputs = devices.filter((d) => d.kind === "audiooutput");

    const hasUnlabeledInputs =
      audioInputs.length > 0 && audioInputs.every((d) => !d.label);

    const inputs: AudioDeviceOption[] = [
      defaultOption,
      ...audioInputs
        .filter((d) => d.deviceId && d.deviceId !== DEFAULT_DEVICE_ID)
        .map((d, index) => ({
          value: d.deviceId,
          label: d.label || `${labels.microphonePrefix} ${index + 1}`,
        })),
    ];

    const outputs: AudioDeviceOption[] = supportsOutputSelection
      ? [
          defaultOption,
          ...audioOutputs
            .filter((d) => d.deviceId && d.deviceId !== DEFAULT_DEVICE_ID)
            .map((d, index) => ({
              value: d.deviceId,
              label: d.label || `${labels.speakerPrefix} ${index + 1}`,
            })),
        ]
      : [defaultOption];

    return {
      inputs,
      outputs,
      permissionNeeded: hasUnlabeledInputs,
      supportsOutputSelection,
    };
  } catch {
    return {
      inputs: [defaultOption],
      outputs: [defaultOption],
      permissionNeeded: true,
      supportsOutputSelection,
    };
  }
}
