import { Button, CloseIcon } from "@atoms";
import { DeviceSelectField, type DeviceOption } from "@molecules/FormFields";
import { useI18n } from "@i18n";
import type { RoomDeviceSnapshot } from "@/types";
import { cn } from "@utils/cn";
import { SYSTEM_DEFAULT_DEVICE_ID } from "@utils/room";

export interface RoomDevicesPopoverProps {
  open: boolean;
  devices: RoomDeviceSnapshot;
  selectedMicId: string;
  selectedOutputId: string;
  selectedCameraId: string;
  isMinor: boolean;
  onSelectMic: (deviceId: string) => void;
  onSelectOutput: (deviceId: string) => void;
  onSelectCamera: (deviceId: string) => void;
  onClose: () => void;
  className?: string;
}

export function RoomDevicesPopover({
  open,
  devices,
  selectedMicId,
  selectedOutputId,
  selectedCameraId,
  isMinor,
  onSelectMic,
  onSelectOutput,
  onSelectCamera,
  onClose,
  className,
}: RoomDevicesPopoverProps) {
  const { t } = useI18n();

  if (!open) {
    return null;
  }

  const micOptions: DeviceOption[] = [
    {
      value: SYSTEM_DEFAULT_DEVICE_ID,
      label: t.room.stage.devicesSystemDefault,
    },
    ...devices.audioInputs.map((d) => ({ value: d.id, label: d.label })),
  ];

  const outputOptions: DeviceOption[] = [
    {
      value: SYSTEM_DEFAULT_DEVICE_ID,
      label: t.room.stage.devicesSystemDefault,
    },
    ...devices.audioOutputs.map((d) => ({ value: d.id, label: d.label })),
  ];

  const cameraOptions: DeviceOption[] =
    devices.videoInputs.length > 0
      ? devices.videoInputs.map((d) => ({ value: d.id, label: d.label }))
      : [
          {
            value: SYSTEM_DEFAULT_DEVICE_ID,
            label: t.room.stage.devicesCameraUnavailable,
          },
        ];

  return (
    <div
      role="dialog"
      aria-label={t.room.stage.devicesTitle}
      className={cn(
        "w-[340px] max-w-[calc(100vw-24px)] p-5 rounded-xl bg-surface border border-blob shadow-calm flex flex-col gap-4 max-[768px]:fixed max-[768px]:inset-x-3 max-[768px]:bottom-24 max-[768px]:w-auto max-[768px]:z-40",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="m-0 font-ui text-base font-bold text-white">
          {t.room.stage.devicesTitle}
        </h3>
        <button
          type="button"
          onClick={onClose}
          aria-label={t.modal.closeAria}
          className="inline-flex items-center justify-center w-8 h-8 rounded-sm bg-transparent border border-blob text-muted cursor-pointer hover:text-white hover:border-muted"
        >
          <CloseIcon size={16} />
        </button>
      </div>

      <div className="flex flex-col gap-3">
        <DeviceSelectField
          label={t.room.stage.devicesMicLabel}
          options={micOptions}
          value={selectedMicId}
          onChange={(e) => onSelectMic(e.target.value)}
        />

        <DeviceSelectField
          label={t.room.stage.devicesOutputLabel}
          options={outputOptions}
          value={selectedOutputId}
          disabled={!devices.supportsOutputSelection && devices.audioOutputs.length === 0}
          onChange={(e) => onSelectOutput(e.target.value)}
        />

        {!isMinor && (
          <DeviceSelectField
            label={t.room.stage.devicesCameraLabel}
            options={cameraOptions}
            value={selectedCameraId}
            disabled={devices.videoInputs.length === 0}
            onChange={(e) => onSelectCamera(e.target.value)}
          />
        )}
      </div>

      <div className="flex justify-end pt-1">
        <Button variant="primary" size="sm" onClick={onClose}>
          {t.room.stage.devicesDoneAction}
        </Button>
      </div>
    </div>
  );
}
