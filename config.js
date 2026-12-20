// POL-TITAN Mainnet Configuration — poltitan.online
// Deployed on Polygon Mainnet (Chain ID 137)

export const POLTITAN_CONFIG = {
  APP_NAME: "POL-TITAN",
  DOMAIN: "https://poltitan.online",
  CONTRACT_ADDRESS: "0xa45Dc132044a85D1d5879943B65f6944Be62145f",
  CREATOR_WALLET: "0x2EDf8Cb200723bB1Fe3a9098002F8057fF234Cb1",
  ROOT_USER: "0x76a7c203eEF001AEbaBABA42F38aacAe2Cc6056e",
  DEFAULT_REF_USERNAME: "PolTitan",
  JOIN_AMOUNT_POL: "200",
  MIN_RETOPUP_POL: 200,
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
  // Read Functions
  "function creatorWallet1() view returns (address)",
  "function rootUser() view returns (address)",
  "function userById(uint256) view returns (address)",
  "function getCurrentDay() view returns (uint32)",
  "function isUsernameAvailable(string desiredUsername) view returns (bool)",
  "function getUserByUsername(string username) view returns (address)",
  "function getDirectReferrals(address userAddr) view returns (address[])",
  "function getUserActiveTitansByLevel(address userAddr) view returns (uint256[10])",
  "function getUserDirectDashboard(address userAddr) view returns (tuple(uint256 userId, string username, bool hasCustomUsername, address sponsor, uint32 directCount, bool isActive, uint256 maxCap, uint256 liveTotalEarnedGross, uint256 remainingCap, uint256 holdBalance, uint256 livePendingDaily, uint256 pendingRoyalty, uint256 totalWithdrawableGross, uint256 netWalletOnWithdraw, uint256 repurchaseBalance, uint256 failedTransferBalance, bool nftEligible, bool nftClaimed, uint256 nftFrozenAmount, uint256 nftClaimable, uint256 nftWaitSeconds, uint256 liveQualifiedTitans, uint256 liveUnqualifiedTitans, uint256 nextUtcCutoffSeconds))",
  "function getCreatorRefillStatus() view returns (tuple(bool alertActive, bool workRestartedAfterSweep, bool payoutsActive, bool sweepEligibleNow, uint256 liveShortfallPol, uint256 contractCashBalance, uint256 totalTrackedLiabilities, uint256 estimatedDailyOutflow, uint256 estimatedRunwayDays, uint256 totalSweptHistorical, uint256 totalCreatorRefilled, uint256 totalAutoRecovered, uint256 sweepCount, uint256 secondsUntilNextSweep))",
  "function getContractOverview() view returns (tuple(uint256 contractPolBalance, uint256 trackedLiabilities, uint256 liveShortfallPol, uint256 totalUsers, uint256 dailyPoolBalance, uint256 dailyReservedForClaim, uint256 activeQualifiedTitans, uint256 activeUnqualifiedTitans, uint256 totalHoldPool, uint256 totalRepurchasePool, uint256 nftPoolBalance, uint256 frozenNftPoolBalance, uint256 nftEligibleUsers, uint256 totalFlashoverToCreator, uint256 lastJoinTimestamp, uint256 royaltyAchieversCount, uint256 nextUtcCutoffSeconds, bool sweepEligible, bool shortfallAlertActive))",

  // User Write Functions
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

  // Creator Vault Write Functions
  "function refillShortfall() payable",
  "function collectCappedFlashover(address[] cappedUsers)",
  "function sweepAfterInactivity()"
];
