import { useState } from "react";
import { useI18n } from "../../../i18n";
import {
  Avatar,
  BrandLogo,
  Button,
  GameChip,
  ICON_NAMES,
  Icon,
  LanguageSwitcher,
  OAuthButton,
  StatusBadge,
  Tooltip,
  type IconName,
} from "../../atoms";
import {
  DeviceSelectField,
  MatchButton,
  NumberField,
  SearchAutocompleteField,
  SwapDuoButton,
  SystemAlert,
  TextAreaField,
  TextField,
  type MatchButtonState,
  type SearchAutocompleteOption,
} from "../../molecules";
import { HeaderAuth } from "../HeaderAuth";
import { HeaderLoggedOut } from "../HeaderLoggedOut";
import { Modal } from "../Modal";
import { RoomControlBar, type CameraControlState } from "../RoomControlBar";
import { RoomHUD } from "../RoomHUD";
import { StackedWindow } from "../StackedWindow";

const PALETTE_SWATCHES = [
  { name: "bg", hex: "#221D1D", token: "var(--color-bg)" },
  { name: "blob", hex: "#393A3E", token: "var(--color-blob)" },
  { name: "surface", hex: "#23262D", token: "var(--color-surface)" },
  { name: "surfaceAlt", hex: "#282828", token: "var(--color-surface-alt)" },
  { name: "inputBg", hex: "#252728", token: "var(--color-input-bg)" },
  { name: "buttonBg", hex: "#383A3D", token: "var(--color-button-bg)" },
  { name: "pink", hex: "#FF2261", token: "var(--color-pink)" },
  { name: "pinkDark", hex: "#AC2147", token: "var(--color-pink-dark)" },
  { name: "beige", hex: "#EDCFAA", token: "var(--color-beige)" },
  { name: "beigeLight", hex: "#FFF2D7", token: "var(--color-beige-light)" },
  { name: "gold", hex: "#FECF8F", token: "var(--color-gold)" },
  { name: "blue", hex: "#4CA9FF", token: "var(--color-blue)" },
  { name: "lime", hex: "#D0F119", token: "var(--color-lime)" },
  { name: "white", hex: "#FFFFFF", token: "var(--color-white)" },
  { name: "muted", hex: "#C4C4C4", token: "var(--color-muted)" },
  { name: "mutedLight", hex: "#D9D9D9", token: "var(--color-muted-light)" },
  { name: "black", hex: "#000000", token: "var(--color-black)" },
] as const;

const ICON_COLOR_MAP: Record<IconName, string> = {
  microphone: "var(--color-white)",
  muted: "var(--color-white)",
  devices: "var(--color-beige)",
  camera: "var(--color-blue)",
  "camera-off": "var(--color-white)",
  "minor-warning": "var(--color-beige)",
  heart: "var(--color-pink)",
  swap: "var(--color-beige)",
  report: "var(--color-pink)",
  copy: "var(--color-blue)",
  search: "var(--color-white)",
  security: "var(--color-blue)",
  "stripe-external": "var(--color-beige)",
};

const GAME_OPTIONS: SearchAutocompleteOption[] = [
  { id: "valorant", label: "Valorant" },
  { id: "lol", label: "League of Legends" },
  { id: "cs2", label: "CS2" },
  { id: "apex", label: "Apex Legends" },
  { id: "overwatch", label: "Overwatch 2" },
  { id: "rocket-league", label: "Rocket League" },
];

const MIC_OPTIONS = [
  { value: "default", label: "HyperX QuadCast (Default)" },
  { value: "headset", label: "Logitech G Pro X Headset" },
  { value: "builtin", label: "MacBook Pro Microphone" },
];

const NEXT_MATCH_STATE: Record<MatchButtonState, MatchButtonState> = {
  disabled: "default",
  default: "waiting",
  waiting: "matched",
  matched: "default",
};

const sectionClass = "flex flex-col gap-5";
const sectionHeadingClass =
  "flex items-center gap-3 font-ui text-lg font-bold text-white before:content-[''] before:w-[4px] before:h-[22px] before:rounded-pill before:bg-pink before:shrink-0";
const sectionSublabelClass =
  "font-ui text-xs font-semibold tracking-[0.04em] text-beige";
const sectionCaptionClass = "font-ui text-xs text-beige mb-2";
const rowClass = "flex flex-wrap items-center gap-3";
const demoBoxClass =
  "flex flex-col gap-3 p-4 rounded-lg bg-surface border border-blob";
const headerFrameClass =
  "rounded-lg border border-blob overflow-hidden bg-bg";
const controlStackItemClass = "flex flex-col gap-2";
const formsGridClass = "grid grid-cols-2 gap-5 max-[768px]:grid-cols-1";

export function DesignSystemShowcase() {
  const { t } = useI18n();

  const [isLoadingDemo, setIsLoadingDemo] = useState(false);
  const [loadingTriggerCount, setLoadingTriggerCount] = useState(0);

  const [liveMuted, setLiveMuted] = useState(false);
  const [liveDevicesOpen, setLiveDevicesOpen] = useState(false);
  const [liveCamera, setLiveCamera] = useState<CameraControlState>("off");
  const [liveMatch, setLiveMatch] = useState<MatchButtonState>("default");
  const [liveSwaps, setLiveSwaps] = useState(7);

  const [selectedGames, setSelectedGames] = useState<
    SearchAutocompleteOption[]
  >([GAME_OPTIONS[0], GAME_OPTIONS[1], GAME_OPTIONS[2]]);
  const [roomCodeInput, setRoomCodeInput] = useState("BD-000XXX");
  const [ageInput, setAgeInput] = useState("22");
  const [bioInput, setBioInput] = useState(
    "Main Sentinel no Valorant, jogo ranked à noite sem tilt.",
  );
  const [selectedMic, setSelectedMic] = useState("default");

  const [modalOpen, setModalOpen] = useState(false);
  const [rateLimitVisible, setRateLimitVisible] = useState(true);
  const [alertFeedback, setAlertFeedback] = useState<string | null>(null);

  const handleLoadingDemo = () => {
    setIsLoadingDemo(true);
    setLoadingTriggerCount((count) => count + 1);
    window.setTimeout(() => {
      setIsLoadingDemo(false);
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-bg text-white pb-12">
      <div className="sticky top-0 z-[var(--z-sticky)] flex items-center justify-between gap-4 py-4 px-6 bg-bg border-b border-blob max-[768px]:flex-wrap max-[768px]:py-3 max-[768px]:px-4">
        <div className="flex items-center gap-4 min-w-0">
          <BrandLogo size="sm" />
          <span
            className="w-px h-6 bg-blob shrink-0 max-[768px]:hidden"
            aria-hidden="true"
          />
          <h1 className="font-ui text-md font-bold text-white whitespace-nowrap overflow-hidden text-ellipsis max-[768px]:hidden">
            {t.showcase.pageTitle}
          </h1>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <StatusBadge tone="beige">{t.showcase.paletteBadge}</StatusBadge>
          <LanguageSwitcher />
        </div>
      </div>

      <main className="max-w-[1320px] mx-auto my-0 p-6 flex flex-col gap-10 max-[768px]:p-4 max-[768px]:gap-8">
        <section className={sectionClass} id="palette">
          <h2 className={sectionHeadingClass}>{t.showcase.sectionPalette}</h2>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3">
            {PALETTE_SWATCHES.map((swatch) => (
              <div
                key={swatch.name}
                className="flex items-center gap-3 p-3 rounded-md bg-surface border border-blob"
              >
                <span
                  className="w-[34px] h-[34px] rounded-sm border border-white/16 shrink-0"
                  style={{ backgroundColor: swatch.token }}
                  aria-hidden="true"
                />
                <div className="flex flex-col min-w-0">
                  <span className="font-ui text-xs font-bold text-white">
                    {swatch.name}
                  </span>
                  <span className="font-ui text-[0.7rem] text-muted">
                    {swatch.hex}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <h3 className={sectionSublabelClass}>{t.showcase.typographyTitle}</h3>
          <div className="grid grid-cols-3 gap-4 max-[768px]:grid-cols-1">
            <div className="flex flex-col gap-2 p-4 rounded-lg bg-surface border border-blob">
              <span className="font-display text-[1.15rem] text-beige">
                BORADUO
              </span>
              <span className="font-ui text-xs text-muted">
                --font-display • Press Start 2P (400)
              </span>
            </div>
            <div className="flex flex-col gap-2 p-4 rounded-lg bg-surface border border-blob">
              <span className="font-sans text-[1.15rem] font-semibold text-white">
                Encontre seu duo perfeito
              </span>
              <span className="font-ui text-xs text-muted">
                --font-sans • Poppins (300, 400, 600)
              </span>
            </div>
            <div className="flex flex-col gap-2 p-4 rounded-lg bg-surface border border-blob">
              <span className="font-ui text-[1.15rem] font-bold text-blue">
                18:42 • Sala BD-9K4M2P
              </span>
              <span className="font-ui text-xs text-muted">
                --font-ui • Inter (400, 500, 600, 700)
              </span>
            </div>
          </div>
        </section>

        <section className={sectionClass} id="icons">
          <h2 className={sectionHeadingClass}>{t.showcase.sectionIcons}</h2>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(112px,1fr))] gap-3">
            {ICON_NAMES.map((name) => (
              <div
                key={name}
                className="flex flex-col items-center gap-2 py-4 px-2 rounded-lg bg-surface border border-blob text-center"
              >
                <span
                  className="inline-flex items-center justify-center w-10 h-10 rounded-pill bg-bg border border-white/8"
                  style={{ color: ICON_COLOR_MAP[name] }}
                >
                  <Icon name={name} size={20} />
                </span>
                <span className="font-ui text-[0.72rem] font-medium text-muted-light">
                  {t.icons[name]}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className={sectionClass} id="buttons">
          <h2 className={sectionHeadingClass}>{t.showcase.sectionButtons}</h2>

          <div className={rowClass}>
            <Button variant="primary">{t.buttons.primary}</Button>
            <Button variant="solid-pink">{t.buttons.solidPink}</Button>
            <Button variant="beige">{t.buttons.beige}</Button>
            <Button variant="secondary">{t.buttons.secondary}</Button>
            <Button variant="danger">{t.buttons.danger}</Button>
            <Button variant="disabled">{t.buttons.disabled}</Button>
            <Button variant="ghost">{t.buttons.ghost}</Button>
            <OAuthButton provider="google" />
            <OAuthButton provider="discord" />
          </div>

          <div className={demoBoxClass}>
            <span className={sectionSublabelClass}>
              {t.showcase.loadingDemoTitle}
            </span>
            <div className={rowClass}>
              <Button
                variant="primary"
                loading={isLoadingDemo}
                onClick={handleLoadingDemo}
                data-testid="loading-demo-btn"
              >
                {t.showcase.loadingDemoTrigger}
              </Button>
              <StatusBadge tone="blue" dot>
                {t.showcase.loadingDemoClicks} {loadingTriggerCount}
              </StatusBadge>
            </div>
          </div>

          <div className="grid grid-cols-[1.35fr_1fr] gap-6 max-[1024px]:grid-cols-1">
            <div className={demoBoxClass}>
              <span className={sectionSublabelClass}>
                {t.showcase.matchStatesLabel}
              </span>
              <div className={rowClass}>
                <MatchButton state="disabled" />
                <MatchButton state="default" />
                <MatchButton state="waiting" />
                <MatchButton state="matched" />
              </div>
            </div>

            <div className={demoBoxClass}>
              <span className={sectionSublabelClass}>
                {t.showcase.swapStatesLabel}
              </span>
              <div className={rowClass}>
                <SwapDuoButton state={{ status: "disabled", remaining: 7 }} />
                <SwapDuoButton state={{ status: "default", remaining: 7 }} />
                <SwapDuoButton
                  state={{
                    status: "exhausted",
                    remaining: 0,
                    sublabelKind: "counter",
                  }}
                />
              </div>
            </div>
          </div>
        </section>

        <section className={sectionClass} id="headers">
          <h2 className={sectionHeadingClass}>{t.showcase.sectionHeaders}</h2>

          <div>
            <p className={sectionCaptionClass}>{t.showcase.headerVariantA}</p>
            <div className={headerFrameClass}>
              <HeaderLoggedOut showSignOut />
            </div>
          </div>

          <div>
            <p className={sectionCaptionClass}>{t.showcase.headerVariantB}</p>
            <div className={headerFrameClass}>
              <HeaderAuth
                balance={{ status: "active", tokens: 2, savedSeconds: 760 }}
                user={{ nickname: "feaven", avatarVariant: "default" }}
              />
            </div>
          </div>

          <div>
            <p className={sectionCaptionClass}>{t.showcase.headerVariantC}</p>
            <div className={headerFrameClass}>
              <HeaderAuth
                balance={{ status: "zero" }}
                user={{ nickname: "feaven", avatarVariant: "default" }}
              />
            </div>
          </div>

          <div>
            <p className={sectionCaptionClass}>{t.showcase.hudVariantA}</p>
            <div className={headerFrameClass}>
              <RoomHUD
                mode="searching"
                elapsedLabel="12:40"
                swapsRemaining={7}
              />
            </div>
          </div>

          <div>
            <p className={sectionCaptionClass}>{t.showcase.hudVariantB}</p>
            <div className={headerFrameClass}>
              <RoomHUD
                mode="active"
                games={["Valorant"]}
                roomCode="BD-9K4M2P"
                elapsedLabel="18:42"
                swapsRemaining={7}
              />
            </div>
          </div>

          <div className="flex flex-col gap-6">
            <div className={controlStackItemClass}>
              <p className={sectionCaptionClass}>{t.showcase.controlBarA}</p>
              <RoomControlBar
                muted={false}
                devicesOpen={false}
                cameraState="off"
                matchState="disabled"
                swapState={{ status: "disabled", remaining: 7 }}
                exitVariant="cancel-search"
              />
            </div>

            <div className={controlStackItemClass}>
              <p className={sectionCaptionClass}>{t.showcase.controlBarB}</p>
              <RoomControlBar
                muted={false}
                devicesOpen={false}
                cameraState="off"
                matchState="default"
                swapState={{ status: "default", remaining: 7 }}
                exitVariant="leave"
              />
            </div>

            <div className={controlStackItemClass}>
              <p className={sectionCaptionClass}>{t.showcase.controlBarC}</p>
              <RoomControlBar
                muted={true}
                devicesOpen={true}
                cameraState="on"
                matchState="matched"
                swapState={{ status: "default", remaining: 7 }}
                exitVariant="leave"
              />
            </div>

            <div className={`${controlStackItemClass} pt-10`}>
              <p className={sectionCaptionClass}>{t.showcase.controlBarD}</p>
              <RoomControlBar
                muted={false}
                devicesOpen={false}
                cameraState="minor-disabled"
                defaultShowCameraTooltip={true}
                matchState="waiting"
                swapState={{
                  status: "exhausted",
                  remaining: 0,
                  sublabelKind: "token",
                }}
                exitVariant="leave"
              />
            </div>

            <div className={controlStackItemClass}>
              <p className={sectionCaptionClass}>
                {t.showcase.controlBarInteractive}
              </p>
              <RoomControlBar
                muted={liveMuted}
                onToggleMute={() => setLiveMuted((prev) => !prev)}
                devicesOpen={liveDevicesOpen}
                onToggleDevices={() => setLiveDevicesOpen((prev) => !prev)}
                cameraState={liveCamera}
                onToggleCamera={() =>
                  setLiveCamera((prev) => (prev === "on" ? "off" : "on"))
                }
                matchState={liveMatch}
                onMatchClick={() =>
                  setLiveMatch((prev) => NEXT_MATCH_STATE[prev])
                }
                swapState={
                  liveSwaps > 0
                    ? { status: "default", remaining: liveSwaps }
                    : {
                        status: "exhausted",
                        remaining: 0,
                        sublabelKind: "token",
                      }
                }
                onSwapClick={() =>
                  setLiveSwaps((prev) => (prev > 0 ? prev - 1 : 0))
                }
                exitVariant="leave"
                onExitClick={() => setModalOpen(true)}
              />
            </div>
          </div>
        </section>

        <section className={sectionClass} id="forms">
          <h2 className={sectionHeadingClass}>{t.showcase.sectionForms}</h2>

          <div className={formsGridClass}>
            <div className={demoBoxClass}>
              <SearchAutocompleteField
                label={t.showcase.formGamesLabel}
                options={GAME_OPTIONS}
                selected={selectedGames}
                onChange={setSelectedGames}
              />

              <TextField
                label={t.showcase.formErrorLabel}
                value={roomCodeInput}
                onChange={(event) => setRoomCodeInput(event.target.value)}
                error={
                  roomCodeInput.trim() === "BD-000XXX"
                    ? t.showcase.formErrorMessage
                    : undefined
                }
              />

              <NumberField
                label={t.showcase.formAgeLabel}
                min={13}
                max={99}
                value={ageInput}
                onChange={(event) => setAgeInput(event.target.value)}
              />
            </div>

            <div className={demoBoxClass}>
              <TextAreaField
                label={t.showcase.formBioLabel}
                value={bioInput}
                onChange={(event) => setBioInput(event.target.value)}
              />

              <DeviceSelectField
                label={t.showcase.formMicLabel}
                options={MIC_OPTIONS}
                value={selectedMic}
                onChange={(event) => setSelectedMic(event.target.value)}
              />
            </div>
          </div>

          <div className={formsGridClass}>
            <div className={demoBoxClass}>
              <span className={sectionSublabelClass}>
                Avatars (Initials & Default) • S / M / L
              </span>
              <div className={rowClass}>
                <Avatar variant="initials" nickname="feaven" size="sm" />
                <Avatar
                  variant="initials"
                  nickname="Kael BR"
                  size="md"
                  ringTone="lime"
                />
                <Avatar
                  variant="initials"
                  nickname="feaven"
                  size="lg"
                  ringTone="blue"
                />
                <Avatar variant="default" size="sm" />
                <Avatar variant="default" size="md" ringTone="blue" />
                <Avatar variant="default" size="lg" ringTone="beige" />
              </div>

              <span className={sectionSublabelClass}>
                GameChips & StatusBadges
              </span>
              <div className={rowClass}>
                <GameChip label="Valorant" variant="beige" />
                <GameChip label="LoL" variant="dark" />
                <StatusBadge tone="beige">Troca grátis</StatusBadge>
                <StatusBadge tone="pink">Mais escolhido</StatusBadge>
                <StatusBadge tone="gold">Melhor valor</StatusBadge>
                <StatusBadge tone="blue">Só voz</StatusBadge>
                <StatusBadge tone="blue" dot>
                  Pausado
                </StatusBadge>
                <StatusBadge tone="pink">Erro 500</StatusBadge>
              </div>
            </div>

            <div className={demoBoxClass}>
              <span className={sectionSublabelClass}>
                Modal / Bottom Sheet & Tooltip
              </span>
              <div className={rowClass}>
                <Button variant="primary" onClick={() => setModalOpen(true)}>
                  {t.showcase.openModalBtn}
                </Button>
                <Tooltip content={t.showcase.tooltipText} placement="top">
                  {(triggerProps) => (
                    <Button variant="secondary" {...triggerProps}>
                      {t.showcase.tooltipTrigger}
                    </Button>
                  )}
                </Tooltip>
              </div>

              <StackedWindow>
                <div className={rowClass}>
                  <div>
                    <h3 className="font-ui text-sm font-bold text-white">
                      {t.showcase.stackedTitle}
                    </h3>
                    <p className="font-sans text-xs text-muted leading-[1.5]">
                      {t.showcase.stackedBody}
                    </p>
                  </div>
                </div>
              </StackedWindow>
            </div>
          </div>
        </section>

        <section className={sectionClass} id="alerts">
          <h2 className={sectionHeadingClass}>{t.showcase.sectionAlerts}</h2>

          <div
            className="flex items-center justify-between flex-wrap gap-3 py-3 px-4 rounded-md bg-surface border border-blob font-ui text-xs text-muted-light"
            role="status"
            aria-live="polite"
          >
            <span>
              {t.showcase.alertFeedbackPrefix}{" "}
              <strong>{alertFeedback ?? t.showcase.alertFeedbackNone}</strong>
            </span>
            {!rateLimitVisible && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setRateLimitVisible(true)}
              >
                {t.showcase.alertRestoreRateLimit}
              </Button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-5 max-[768px]:grid-cols-1">
            <SystemAlert
              type="reconnecting"
              onRetry={() => setAlertFeedback(t.alerts.reconnecting.action)}
            />
            <SystemAlert type="unstable-audio" signalBars={2} />
            {rateLimitVisible ? (
              <SystemAlert
                type="rate-limit"
                onDismiss={() => {
                  setRateLimitVisible(false);
                  setAlertFeedback(t.alerts.rateLimit.action);
                }}
              />
            ) : (
              <div className={demoBoxClass}>
                <p className="font-sans text-xs text-muted leading-[1.5]">
                  {t.alerts.rateLimit.title} — dismissed
                </p>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setRateLimitVisible(true)}
                >
                  {t.showcase.alertRestoreRateLimit}
                </Button>
              </div>
            )}
            <SystemAlert type="privacy-guarantee" />
            <SystemAlert
              type="action-error"
              onRetry={() => setAlertFeedback(t.alerts.actionError.action)}
            />
            <SystemAlert
              type="session-expired"
              onReauthenticate={() =>
                setAlertFeedback(t.alerts.sessionExpired.action)
              }
            />
          </div>
        </section>
      </main>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={t.showcase.modalTitle}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              {t.showcase.modalCancel}
            </Button>
            <Button variant="danger" onClick={() => setModalOpen(false)}>
              {t.showcase.modalConfirm}
            </Button>
          </>
        }
      >
        <p>{t.showcase.modalBody}</p>
      </Modal>
    </div>
  );
}
