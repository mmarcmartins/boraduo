import { useState } from "react";
import { useI18n } from "../../i18n";
import { Avatar } from "./Avatar";
import { StatusBadge } from "./Badge";
import { Button } from "./Button";
import { GameChip } from "./Chip";
import {
  DeviceSelectField,
  NumberField,
  SearchAutocompleteField,
  TextAreaField,
  TextField,
  type SearchAutocompleteOption,
} from "./FormFields";
import {
  BrandLogo,
  HeaderAuth,
  HeaderLoggedOut,
  LanguageSwitcher,
  RoomControlBar,
  RoomHUD,
  type CameraControlState,
} from "./Headers";
import { ICON_NAMES, Icon, type IconName } from "./Icons";
import { Modal } from "./Modal";
import { OAuthButton } from "./OAuthButton";
import {
  MatchButton,
  SwapDuoButton,
  type MatchButtonState,
} from "./RoomActionButtons";
import { StackedWindow } from "./StackedWindow";
import { SystemAlert } from "./SystemAlerts";
import { Tooltip } from "./Tooltip";
import "./DesignSystemShowcase.scss";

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

export function DesignSystemShowcase() {
  const { t } = useI18n();

  const [isLoadingDemo, setIsLoadingDemo] = useState(false);
  const [loadingTriggerCount, setLoadingTriggerCount] = useState(0);

  const [liveMuted, setLiveMuted] = useState(false);
  const [liveDevicesOpen, setLiveDevicesOpen] = useState(false);
  const [liveCamera, setLiveCamera] = useState<CameraControlState>("off");
  const [liveMatch, setLiveMatch] = useState<MatchButtonState>("default");
  const [liveSwaps, setLiveSwaps] = useState(7);

  const [selectedGames, setSelectedGames] = useState<SearchAutocompleteOption[]>([
    GAME_OPTIONS[0],
    GAME_OPTIONS[1],
    GAME_OPTIONS[2],
  ]);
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
    <div className="ds-page">
      <div className="ds-topbar">
        <div className="ds-topbar__left">
          <BrandLogo size="sm" />
          <span className="ds-topbar__divider" aria-hidden="true" />
          <h1 className="ds-topbar__title">{t.showcase.pageTitle}</h1>
        </div>
        <div className="ds-topbar__right">
          <StatusBadge tone="beige">{t.showcase.paletteBadge}</StatusBadge>
          <LanguageSwitcher />
        </div>
      </div>

      <main className="ds-container">
        <section className="ds-section" id="palette">
          <h2 className="ds-section__heading">{t.showcase.sectionPalette}</h2>
          <div className="ds-palette-grid">
            {PALETTE_SWATCHES.map((swatch) => (
              <div key={swatch.name} className="ds-swatch">
                <span
                  className="ds-swatch__chip"
                  style={{ backgroundColor: swatch.token }}
                  aria-hidden="true"
                />
                <div className="ds-swatch__info">
                  <span className="ds-swatch__name">{swatch.name}</span>
                  <span className="ds-swatch__hex">{swatch.hex}</span>
                </div>
              </div>
            ))}
          </div>

          <h3 className="ds-section__sublabel">{t.showcase.typographyTitle}</h3>
          <div className="ds-typography">
            <div className="ds-typography__card">
              <span className="ds-typography__sample-display">BORADUO</span>
              <span className="ds-typography__meta">
                --font-display • Press Start 2P (400)
              </span>
            </div>
            <div className="ds-typography__card">
              <span className="ds-typography__sample-sans">
                Encontre seu duo perfeito
              </span>
              <span className="ds-typography__meta">
                --font-sans • Poppins (300, 400, 600)
              </span>
            </div>
            <div className="ds-typography__card">
              <span className="ds-typography__sample-ui">
                18:42 • Sala BD-9K4M2P
              </span>
              <span className="ds-typography__meta">
                --font-ui • Inter (400, 500, 600, 700)
              </span>
            </div>
          </div>
        </section>

        <section className="ds-section" id="icons">
          <h2 className="ds-section__heading">{t.showcase.sectionIcons}</h2>
          <div className="ds-icons-grid">
            {ICON_NAMES.map((name) => (
              <div key={name} className="ds-icon-card">
                <span
                  className="ds-icon-card__well"
                  style={{ color: ICON_COLOR_MAP[name] }}
                >
                  <Icon name={name} size={20} />
                </span>
                <span className="ds-icon-card__label">{t.icons[name]}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="ds-section" id="buttons">
          <h2 className="ds-section__heading">{t.showcase.sectionButtons}</h2>

          <div className="ds-row">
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

          <div className="ds-demo-box">
            <span className="ds-section__sublabel">
              {t.showcase.loadingDemoTitle}
            </span>
            <div className="ds-row">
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

          <div className="ds-split-grid">
            <div className="ds-demo-box">
              <span className="ds-section__sublabel">
                {t.showcase.matchStatesLabel}
              </span>
              <div className="ds-row">
                <MatchButton state="disabled" />
                <MatchButton state="default" />
                <MatchButton state="waiting" />
                <MatchButton state="matched" />
              </div>
            </div>

            <div className="ds-demo-box">
              <span className="ds-section__sublabel">
                {t.showcase.swapStatesLabel}
              </span>
              <div className="ds-row">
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

        <section className="ds-section" id="headers">
          <h2 className="ds-section__heading">{t.showcase.sectionHeaders}</h2>

          <div>
            <p className="ds-section__caption">{t.showcase.headerVariantA}</p>
            <div className="ds-header-frame">
              <HeaderLoggedOut showSignOut />
            </div>
          </div>

          <div>
            <p className="ds-section__caption">{t.showcase.headerVariantB}</p>
            <div className="ds-header-frame">
              <HeaderAuth
                balance={{ status: "active", tokens: 2, savedSeconds: 760 }}
                user={{ nickname: "feaven", avatarVariant: "default" }}
              />
            </div>
          </div>

          <div>
            <p className="ds-section__caption">{t.showcase.headerVariantC}</p>
            <div className="ds-header-frame">
              <HeaderAuth
                balance={{ status: "zero" }}
                user={{ nickname: "feaven", avatarVariant: "default" }}
              />
            </div>
          </div>

          <div>
            <p className="ds-section__caption">{t.showcase.hudVariantA}</p>
            <div className="ds-header-frame">
              <RoomHUD
                mode="searching"
                elapsedLabel="12:40"
                swapsRemaining={7}
              />
            </div>
          </div>

          <div>
            <p className="ds-section__caption">{t.showcase.hudVariantB}</p>
            <div className="ds-header-frame">
              <RoomHUD
                mode="active"
                games={["Valorant"]}
                roomCode="BD-9K4M2P"
                elapsedLabel="18:42"
                swapsRemaining={7}
              />
            </div>
          </div>

          <div className="ds-control-stack">
            <div className="ds-control-stack__item">
              <p className="ds-section__caption">{t.showcase.controlBarA}</p>
              <RoomControlBar
                muted={false}
                devicesOpen={false}
                cameraState="off"
                matchState="disabled"
                swapState={{ status: "disabled", remaining: 7 }}
                exitVariant="cancel-search"
              />
            </div>

            <div className="ds-control-stack__item">
              <p className="ds-section__caption">{t.showcase.controlBarB}</p>
              <RoomControlBar
                muted={false}
                devicesOpen={false}
                cameraState="off"
                matchState="default"
                swapState={{ status: "default", remaining: 7 }}
                exitVariant="leave"
              />
            </div>

            <div className="ds-control-stack__item">
              <p className="ds-section__caption">{t.showcase.controlBarC}</p>
              <RoomControlBar
                muted={true}
                devicesOpen={true}
                cameraState="on"
                matchState="matched"
                swapState={{ status: "default", remaining: 7 }}
                exitVariant="leave"
              />
            </div>

            <div className="ds-control-stack__item ds-control-stack__item--tooltip-space">
              <p className="ds-section__caption">{t.showcase.controlBarD}</p>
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

            <div className="ds-control-stack__item">
              <p className="ds-section__caption">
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

        <section className="ds-section" id="forms">
          <h2 className="ds-section__heading">{t.showcase.sectionForms}</h2>

          <div className="ds-forms-grid">
            <div className="ds-demo-box">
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

            <div className="ds-demo-box">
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

          <div className="ds-forms-grid">
            <div className="ds-demo-box">
              <span className="ds-section__sublabel">
                Avatars (Initials & Default) • S / M / L
              </span>
              <div className="ds-row">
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

              <span className="ds-section__sublabel">
                GameChips & StatusBadges
              </span>
              <div className="ds-row">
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

            <div className="ds-demo-box">
              <span className="ds-section__sublabel">
                Modal / Bottom Sheet & Tooltip
              </span>
              <div className="ds-row">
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
                <div className="ds-row">
                  <div>
                    <h3 className="ds-island-banner__title">
                      {t.showcase.stackedTitle}
                    </h3>
                    <p className="ds-island-banner__desc">
                      {t.showcase.stackedBody}
                    </p>
                  </div>
                </div>
              </StackedWindow>
            </div>
          </div>
        </section>

        <section className="ds-section" id="alerts">
          <h2 className="ds-section__heading">{t.showcase.sectionAlerts}</h2>

          <div className="ds-status-bar" role="status" aria-live="polite">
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

          <div className="ds-alerts-grid">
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
              <div className="ds-demo-box">
                <p className="ds-island-banner__desc">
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
