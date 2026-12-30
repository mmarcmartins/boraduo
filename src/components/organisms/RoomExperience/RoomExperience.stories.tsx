import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import type { AuthUser, GameItem, RoomPartner } from "@/types";
import { RoomExperience } from "./RoomExperience";

const ADULT_USER: AuthUser = {
  id: "user-adult-01",
  name: "Feaven",
  avatarKey: "initials",
  age: 24,
  tokens: 2,
  savedSeconds: 1122,
  discord: "@feaven_gg",
  steam: "feaven_fps",
};

const MINOR_USER: AuthUser = {
  id: "user-minor-01",
  name: "Lucas",
  avatarKey: "initials",
  age: 16,
  tokens: 1,
  savedSeconds: 1200,
  discord: "@lucas_gg",
};

const SAMPLE_GAMES: GameItem[] = [
  { id: "val", name: "Valorant" },
  { id: "lol", name: "League of Legends" },
];

const ACTIVE_PARTNER: RoomPartner = {
  id: "partner-01",
  nickname: "Kael",
  avatarKey: "initials",
  cameraEnabled: false,
  speaking: false,
  contacts: {
    discord: "@kael_gg",
    steam: "kael_fps",
  },
};

const meta = {
  title: "Organisms/RoomExperience",
  component: RoomExperience,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
  },
  args: {
    user: ADULT_USER,
    games: SAMPLE_GAMES,
    disableAutoConnect: true,
    onNavigateHome: fn(),
    onNavigateFinished: fn(),
    onReportBlock: fn(),
  },
} satisfies Meta<typeof RoomExperience>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SearchingOmegle: Story = {
  args: {
    initialStateOverride: {
      phase: "searching",
      waitSeconds: 132,
      expandSuggestionVisible: true,
      swapsRemaining: 10,
    },
  },
};

export const ActiveCallDesktop: Story = {
  args: {
    initialStateOverride: {
      phase: "active",
      roomCode: "BD-9K4M2P",
      sharedGames: [SAMPLE_GAMES[0]],
      partner: ACTIVE_PARTNER,
      remainingSeconds: 1122,
      timerRunning: true,
      webrtcConnected: true,
      swapsRemaining: 7,
    },
  },
};

export const MatchAndCameraOn: Story = {
  args: {
    initialStateOverride: {
      phase: "active",
      roomCode: "BD-9K4M2P",
      sharedGames: [SAMPLE_GAMES[0]],
      partner: { ...ACTIVE_PARTNER, cameraEnabled: true },
      cameraEnabled: true,
      remainingSeconds: 1045,
      timerRunning: true,
      webrtcConnected: true,
      swapsRemaining: 6,
      matchStatus: "matched",
      tokenConsumed: true,
      matchedContacts: {
        discord: "@kael_gg",
        steam: "kael_fps",
      },
    },
  },
};

export const MinorCameraLocked: Story = {
  args: {
    user: MINOR_USER,
    defaultShowCameraTooltip: true,
    initialStateOverride: {
      phase: "active",
      roomCode: "BD-4P9L6R",
      sharedGames: [SAMPLE_GAMES[1]],
      partner: { ...ACTIVE_PARTNER, nickname: "Mina", cameraEnabled: false },
      remainingSeconds: 1180,
      timerRunning: true,
      webrtcConnected: true,
      swapsRemaining: 0,
      isMinor: true,
      cameraEnabled: false,
    },
  },
};

export const PartnerRotated: Story = {
  args: {
    initialStateOverride: {
      phase: "partner_rotated",
      swapsRemaining: 7,
      remainingSeconds: 980,
    },
  },
};

export const PartnerDisconnected: Story = {
  args: {
    initialStateOverride: {
      phase: "partner_disconnected",
      roomCode: "BD-9K4M2P",
      sharedGames: [SAMPLE_GAMES[0]],
      remainingSeconds: 912,
      timerRunning: true,
      swapsRemaining: 7,
    },
  },
};

export const ReconnectingFlow10B: Story = {
  args: {
    initialStateOverride: {
      phase: "reconnecting",
      roomCode: "BD-9K4M2P",
      remainingSeconds: 864,
      reconnectAttempt: 2,
      maxReconnectAttempts: 5,
      timerRunning: false,
    },
  },
};

export const OfflineFlow10B: Story = {
  args: {
    initialStateOverride: {
      phase: "offline",
      roomCode: "BD-9K4M2P",
      remainingSeconds: 864,
      reconnectAttempt: 5,
      maxReconnectAttempts: 5,
      timerRunning: false,
    },
  },
};

export const AudioUnstable: Story = {
  args: {
    initialStateOverride: {
      phase: "active",
      roomCode: "BD-9K4M2P",
      sharedGames: [SAMPLE_GAMES[0]],
      partner: ACTIVE_PARTNER,
      remainingSeconds: 1005,
      timerRunning: true,
      webrtcConnected: true,
      swapsRemaining: 8,
      audioQuality: "unstable",
    },
  },
};

export const MobileActiveCall: Story = {
  globals: {
    viewport: { value: "mobile", isRotated: false },
    locale: "pt-BR",
  },
  args: {
    initialStateOverride: {
      phase: "active",
      roomCode: "BD-9K4M2P",
      sharedGames: [SAMPLE_GAMES[0]],
      partner: ACTIVE_PARTNER,
      remainingSeconds: 1122,
      timerRunning: true,
      webrtcConnected: true,
      swapsRemaining: 7,
      matchStatus: "matched",
      tokenConsumed: true,
      matchedContacts: {
        discord: "@kael_gg",
        steam: "kael_fps",
      },
    },
  },
};

export const EnglishLocale: Story = {
  globals: {
    viewport: { value: "wide", isRotated: false },
    locale: "en",
  },
  args: {
    initialStateOverride: {
      phase: "active",
      roomCode: "BD-9K4M2P",
      sharedGames: [SAMPLE_GAMES[0]],
      partner: ACTIVE_PARTNER,
      remainingSeconds: 1122,
      timerRunning: true,
      webrtcConnected: true,
      swapsRemaining: 7,
      matchStatus: "matched",
      tokenConsumed: true,
      matchedContacts: {
        discord: "@kael_gg",
        steam: "kael_fps",
      },
    },
  },
};

export const SafetyReportModal: Story = {
  args: {
    initialSafetyModalMode: "report",
    initialStateOverride: {
      phase: "active",
      roomCode: "BD-9K4M2P",
      sharedGames: [SAMPLE_GAMES[0]],
      partner: ACTIVE_PARTNER,
      remainingSeconds: 1122,
      timerRunning: true,
      webrtcConnected: true,
      swapsRemaining: 7,
    },
  },
};

export const SafetyBlockModal: Story = {
  args: {
    initialSafetyModalMode: "block",
    initialStateOverride: {
      phase: "active",
      roomCode: "BD-9K4M2P",
      sharedGames: [SAMPLE_GAMES[0]],
      partner: ACTIVE_PARTNER,
      remainingSeconds: 1122,
      timerRunning: true,
      webrtcConnected: true,
      swapsRemaining: 7,
    },
  },
};

export const PostBlockFlow11B: Story = {
  args: {
    initialStateOverride: {
      phase: "post_block",
      remainingSeconds: 1122,
      timerRunning: false,
      swapsRemaining: 7,
      swapsMax: 10,
      lastSafetyAction: "block",
    },
  },
};

export const MobileSafetyReportModal: Story = {
  globals: {
    viewport: { value: "mobile", isRotated: false },
    locale: "pt-BR",
  },
  args: {
    initialSafetyModalMode: "report",
    initialStateOverride: {
      phase: "active",
      roomCode: "BD-9K4M2P",
      sharedGames: [SAMPLE_GAMES[0]],
      partner: ACTIVE_PARTNER,
      remainingSeconds: 1122,
      timerRunning: true,
      webrtcConnected: true,
      swapsRemaining: 7,
    },
  },
};

export const MobilePostBlockFlow11B: Story = {
  globals: {
    viewport: { value: "mobile", isRotated: false },
    locale: "pt-BR",
  },
  args: {
    initialStateOverride: {
      phase: "post_block",
      remainingSeconds: 1122,
      timerRunning: false,
      swapsRemaining: 7,
      swapsMax: 10,
      lastSafetyAction: "block",
    },
  },
};
