// POL-TITAN Mainnet Configuration — poltitan.online
// Deployed on Polygon Mainnet (Chain ID 137) — Modular V6.1 (5.00% Daily Pool | 6x Cap = 1,200 POL)

export const POLTITAN_CONFIG = {
  APP_NAME: "POL-TITAN",
  DOMAIN: "https://poltitan.online",
  CONTRACT_ADDRESS: "0x884F05CFd7e68AA7347F3d3954Db24353A629D62",
  VIEWER_ADDRESS: "0x3Ed193Df50214BC9Bc4FBDd1f3148f2DFA98C954",
  LEGACY_CONTRACT_ADDRESS: "0xa45Dc132044a85D1d5879943B65f6944Be62145f",
  CREATOR_WALLET: "0x2EDf8Cb200723bB1Fe3a9098002F8057fF234Cb1",
  ROOT_USER: "0x76a7c203eEF001AEbaBABA42F38aacAe2Cc6056e",
  DEFAULT_REF_USERNAME: "PolTitan",
  JOIN_AMOUNT_POL: "200",
  MIN_RETOPUP_POL: 200,
  CAP_MULTIPLIER: 6,
  CHAIN_ID: 137,
  CHAIN_ID_HEX: "0x89",
  NETWORK_NAME: "Polygon Mainnet",
  CURRENCY: {
    name: "POL",
    symbol: "POL",
    decimals: 18
  },
  RPC_URLS: [
    "https://polygon-bor-rpc.publicnode.com",
    "https://1rpc.io/matic",
    "https://polygon-rpc.com"
  ],
  EXPLORER_URL: "https://polygonscan.com"
};

export const POLTITAN_ABI = [
  // Core Read Functions (PolTitanMain)
  "function creatorWallet1() view returns (address)",
  "function rootUser() view returns (address)",
  "function migrationLocked() view returns (bool)",
  "function userById(uint256) view returns (address)",
  "function getCurrentDay() view returns (uint32)",
  "function isUsernameAvailable(string desiredUsername) view returns (bool)",
  "function getUserByUsername(string username) view returns (address)",
  "function getDirectReferrals(address userAddr) view returns (address[])",

  // User Write Functions (PolTitanMain)
  "function register(address sponsorAddr) payable",
  "function registerByUsername(string sponsorUsername) payable",
  "function setManualUsername(string newUsername)",
  "function retopup(uint256 totalAmount, uint256 useRepurchaseAmount) payable",
  "function transferRepurchase(address to, uint256 amount)",
  "function transferRepurchaseByUsername(string toUsername, uint256 amount)",
  "function withdraw()",
  "function claimNftFund()",
  "function claimFailedTransfer()",
  "function syncAccountBatch(address userAddr, uint32 maxDays)",

  // Creator Vault Write Functions (PolTitanMain)
  "function refillShortfall() payable",
  "function collectCappedFlashover(address[] cappedUsers)",
  "function sweepAfterInactivity()",

  // Custom Errors for Clean Revert Messages
  "error ReentrancyBlocked()",
  "error OnePayoutPerBlock()",
  "error InvalidAddress()",
  "error MigrationNotFinalized()",
  "error MigrationAlreadyLocked()",
  "error RootAlreadyMigrated()",
  "error InvalidMigrationData()",
  "error AlreadyRegistered()",
  "error InvalidSponsor()",
  "error SponsorNotRegistered()",
  "error InvalidUsernameFormat()",
  "error UsernameTaken()",
  "error NotRegistered()",
  "error NotFreeId()",
  "error FreeIdAlreadyNormal()",
  "error NftAlreadyClaimed()",
  "error NftAlreadyStopped()",
  "error NftNotStopped()",
  "error OnlyCreator()",
  "error ZeroAmount()",
  "error NoShortfall()",
  "error InvalidBatch()",
  "error NotAuthorized()",
  "error Inactivity90dNotReached()",
  "error ActiveTitansRemaining()",
  "error SolvencyFirewallTriggered()"
];

export const POLTITAN_VIEWER_ABI = [
  "function getContractOverview() view returns (tuple(uint256 contractPolBalance,uint256 trackedLiabilities,uint256 liveShortfallPol,uint256 totalMigratedShortfall,uint256 totalUsers,uint256 totalFreeUsers,uint256 dailyPoolBalance,uint256 dailyReservedForClaim,uint256 activeQualifiedTitans,uint256 activeUnqualifiedTitans,uint256 totalHoldPool,uint256 totalRepurchasePool,uint256 nftPoolBalance,uint256 frozenNftPoolBalance,uint256 nftEligibleUsers,uint256 totalPendingBonusPool,uint256 totalDownlineBonusPool,uint256 totalFlashoverToCreator,uint256 lastJoinTimestamp,uint256 royaltyAchieversCount,uint256 nextUtcCutoffSeconds,bool sweepEligible,bool shortfallAlertActive,bool migrationLocked))",
  "function getCreatorRefillStatus() view returns (tuple(bool alertActive,bool workRestartedAfterSweep,bool payoutsActive,bool sweepEligibleNow,uint256 liveShortfallPol,uint256 contractCashBalance,uint256 totalTrackedLiabilities,uint256 estimatedDailyOutflow,uint256 estimatedRunwayDays,uint256 totalSweptHistorical,uint256 totalCreatorRefilled,uint256 totalAutoRecovered,uint256 sweepCount,uint256 secondsUntilNextSweep))",
  "function getUserDirectDashboard(address userAddr) view returns (tuple(uint256 userId,string username,bool hasCustomUsername,address sponsor,uint32 directCount,uint32 royaltyDirectCount,bool isActive,bool isFreeId,bool freeRoyaltyCredited,uint256 maxCap,uint256 liveTotalEarnedGross,uint256 remainingCap,uint256 holdBalance,uint256 livePendingDaily,uint256 pendingRoyalty,uint256 totalWithdrawableGross,uint256 netWalletOnWithdraw,uint256 repurchaseBalance,uint256 failedTransferBalance,bool nftEligible,bool nftClaimed,bool nftPausedByCreator,bool nftFullStopped,uint256 nftFrozenAmount,uint256 nftClaimable,uint256 nftWaitSeconds,uint256 liveQualifiedTitans,uint256 liveUnqualifiedTitans,uint256 legacyDisplayTitans,uint256 nextUtcCutoffSeconds))",
  "function getUserBonusOverview(address userAddr) view returns (tuple(uint32 dailyIncomeStreak,bool nextDayIsRepurchase,uint256 livePendingDailyOdd,uint256 livePendingDailyEven,uint256 livePendingFromDownline,uint256 livePendingFromUpline,uint256 totalFromDownlineEarned,uint256 totalFromUplineEarned,uint256 totalBonusWithdrawn,uint256[5] downlineLevelCounts,uint256 downlineHistoryCount,uint256 uplineHistoryCount))",
  "function getUserActiveTitansByLevel(address userAddr) view returns (uint256[10])"
];
