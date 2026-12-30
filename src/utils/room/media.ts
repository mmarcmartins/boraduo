import type { RoomDeviceOption, RoomDeviceSnapshot } from "../../types";

export const SYSTEM_DEFAULT_DEVICE_ID = "default";

export async function enumerateRoomDevices(labels: {
  micFallback: string;
  speakerFallback: string;
  cameraFallback: string;
}): Promise<RoomDeviceSnapshot> {
  if (
    typeof navigator === "undefined" ||
    !navigator.mediaDevices ||
    typeof navigator.mediaDevices.enumerateDevices !== "function"
  ) {
    return {
      audioInputs: [],
      audioOutputs: [],
      videoInputs: [],
      supportsOutputSelection: false,
    };
  }

  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    const audioInputs: RoomDeviceOption[] = [];
    const audioOutputs: RoomDeviceOption[] = [];
    const videoInputs: RoomDeviceOption[] = [];

    for (const device of devices) {
      if (!device.deviceId) continue;
      if (device.kind === "audioinput") {
        audioInputs.push({
          id: device.deviceId,
          label:
            device.label.trim() ||
            `${labels.micFallback} ${audioInputs.length + 1}`,
        });
      } else if (device.kind === "audiooutput") {
        audioOutputs.push({
          id: device.deviceId,
          label:
            device.label.trim() ||
            `${labels.speakerFallback} ${audioOutputs.length + 1}`,
        });
      } else if (device.kind === "videoinput") {
        videoInputs.push({
          id: device.deviceId,
          label:
            device.label.trim() ||
            `${labels.cameraFallback} ${videoInputs.length + 1}`,
        });
      }
    }

    const supportsOutputSelection =
      typeof HTMLMediaElement !== "undefined" &&
      "setSinkId" in HTMLMediaElement.prototype;

    return {
      audioInputs,
      audioOutputs,
      videoInputs,
      supportsOutputSelection,
    };
  } catch {
    return {
      audioInputs: [],
      audioOutputs: [],
      videoInputs: [],
      supportsOutputSelection: false,
    };
  }
}

export async function requestCameraStream(
  deviceId?: string,
): Promise<MediaStream | null> {
  if (
    typeof navigator === "undefined" ||
    !navigator.mediaDevices ||
    typeof navigator.mediaDevices.getUserMedia !== "function"
  ) {
    return null;
  }

  try {
    const videoConstraint: boolean | MediaTrackConstraints =
      deviceId && deviceId !== SYSTEM_DEFAULT_DEVICE_ID
        ? { deviceId: { exact: deviceId } }
        : true;
    return await navigator.mediaDevices.getUserMedia({
      video: videoConstraint,
      audio: false,
    });
  } catch {
    return null;
  }
}

export function stopStreamTracks(stream: MediaStream | null): void {
  if (!stream) return;
  for (const track of stream.getTracks()) {
    track.stop();
  }
}
