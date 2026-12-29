import type { MicrophoneCheckStatus } from "../../types.ts";

function stopStreamTracks(stream: MediaStream | null | undefined): void {
  if (!stream) return;
  for (const track of stream.getTracks()) {
    try {
      track.stop();
    } catch {}
  }
}

export function classifyMicrophoneError(error: unknown): MicrophoneCheckStatus {
  const name =
    typeof error === "object" && error !== null && "name" in error
      ? String((error as { name?: unknown }).name)
      : "";
  if (
    name === "NotFoundError" ||
    name === "DevicesNotFoundError" ||
    name === "OverconstrainedError"
  ) {
    return "no_device";
  }
  if (
    name === "NotAllowedError" ||
    name === "PermissionDeniedError" ||
    name === "SecurityError"
  ) {
    return "blocked";
  }
  return "blocked";
}

export async function checkMicrophoneAccess(): Promise<MicrophoneCheckStatus> {
  if (
    typeof navigator === "undefined" ||
    !navigator.mediaDevices ||
    typeof navigator.mediaDevices.getUserMedia !== "function"
  ) {
    return "no_device";
  }

  try {
    if (typeof navigator.mediaDevices.enumerateDevices === "function") {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const audioInputs = devices.filter((device) => device.kind === "audioinput");
      if (devices.length > 0 && audioInputs.length === 0) {
        return "no_device";
      }
      if (audioInputs.some((device) => device.label.trim() !== "")) {
        return "ready";
      }
    }

    if (
      typeof navigator.permissions !== "undefined" &&
      typeof navigator.permissions.query === "function"
    ) {
      try {
        const status = await navigator.permissions.query({
          name: "microphone" as PermissionName,
        });
        if (status.state === "granted") {
          return "ready";
        }
        if (status.state === "denied") {
          return "blocked";
        }
        return "prompt";
      } catch {}
    }

    return "prompt";
  } catch {
    return "prompt";
  }
}

export async function requestMicrophonePermission(): Promise<MicrophoneCheckStatus> {
  if (
    typeof navigator === "undefined" ||
    !navigator.mediaDevices ||
    typeof navigator.mediaDevices.getUserMedia !== "function"
  ) {
    return "no_device";
  }

  let stream: MediaStream | null = null;
  try {
    if (typeof navigator.mediaDevices.enumerateDevices === "function") {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const audioInputs = devices.filter((device) => device.kind === "audioinput");
      if (devices.length > 0 && audioInputs.length === 0) {
        return "no_device";
      }
    }

    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    return "ready";
  } catch (error) {
    return classifyMicrophoneError(error);
  } finally {
    stopStreamTracks(stream);
  }
}
