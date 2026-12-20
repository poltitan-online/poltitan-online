// POL-TITAN Mainnet dApp Logic — poltitan.online
import { POLTITAN_CONFIG, POLTITAN_ABI } from "./config.js?v=1.0.0";

const ethers = window.ethers;

// Global State
const state = {
  readProvider: null,
  readContract: null,
  browserProvider: null,
  signer: null,
  writeContract: null,
  userAddress: null,
  chainId: null,
  isCreator: false,
  creatorOnChain: POLTITAN_CONFIG.CREATOR_WALLET.toLowerCase(),
  overview: null,
  dashboard: null,
  creatorStatus: null,
  utcCountdownSec: 0,
  nftCountdownSec: 0,
  sweepCountdownSec: 0,
  timerHandle: null
};

// DOM Helper
const $ = (id) => document.getElementById(id);

// Formatters
function fmtPol(weiVal, decimals = 4) {
  if (weiVal === null || weiVal === undefined) return "0";
  try {
    const num = Number(ethers.formatEther(weiVal));
    if (!Number.isFinite(num)) return "0";
    if (num === 0) return "0";
    if (num >= 1000) return num.toLocaleString("en-US", { maximumFractionDigits: 2 });
    return num.toLocaleString("en-US", { maximumFractionDigits: decimals });
  } catch {
    return "0";
  }
}

function shortAddr(addr) {
  if (!addr || addr === ethers.ZeroAddress) return "None";
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

function fmtDuration(totalSec) {
  const s = Math.max(0, Math.floor(Number(totalSec) || 0));
  const days = Math.floor(s / 86400);
  const hrs = Math.floor((s % 86400) / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  const pad = (n) => String(n).padStart(2, "0");
  if (days > 0) return `${days}d ${pad(hrs)}h ${pad(mins)}m`;
  return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
}

function parseError(err) {
  if (!err) return "Unknown error occurred.";
  if (err.code === "ACTION_REJECTED" || err.code === 4001) {
    return "Transaction rejected in wallet.";
  }
  const msg = err.shortMessage || err.reason || err.info?.error?.message || err.message || "";
  if (msg.toLowerCase().includes("insufficient funds")) {
    return "Insufficient POL balance for value + gas fee.";
  }
  if (msg.length > 180) return msg.slice(0, 180) + "...";
  return msg || "Transaction failed. Please check inputs and try again.";
}

// Toast Notifications
function showToast(message, type = "info", txHash = null) {
  const container = $("toastContainer");
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  let html = `<div>${message}</div>`;
  if (txHash) {
    html += `<div style="margin-top:4px;"><a href="${POLTITAN_CONFIG.EXPLORER_URL}/tx/${txHash}" target="_blank" rel="noopener">View on PolygonScan ↗</a></div>`;
  }
  el.innerHTML = html;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = "0";
    el.style.transition = "opacity 0.25s ease";
    setTimeout(() => el.remove(), 260);
  }, 6000);
}

// Copy to Clipboard
async function copyText(text, label = "Copied!") {
  try {
    await navigator.clipboard.writeText(text);
    showToast(label, "success");
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
    showToast(label, "success");
  }
}

// Referral Param Capture (?ref=...)
function initReferralParam() {
  const params = new URLSearchParams(window.location.search);
  const refFromUrl = (params.get("ref") || "").trim();
  if (refFromUrl) {
    localStorage.setItem("poltitan_ref", refFromUrl);
  }
  const savedRef = localStorage.getItem("poltitan_ref") || POLTITAN_CONFIG.DEFAULT_REF_USERNAME;
  if ($("regSponsorInput") && !$("regSponsorInput").value) {
    $("regSponsorInput").value = savedRef;
  }
}

// Initialize Read-Only Polygon RPC Provider with Automatic Fallback
async function initReadProvider() {
  for (const url of POLTITAN_CONFIG.RPC_URLS) {
    try {
      const provider = new ethers.JsonRpcProvider(url, POLTITAN_CONFIG.CHAIN_ID, { staticNetwork: true });
      await provider.getBlockNumber();
      state.readProvider = provider;
      state.readContract = new ethers.Contract(POLTITAN_CONFIG.CONTRACT_ADDRESS, POLTITAN_ABI, provider);
      $("rpcStatusBadge").textContent = "Live · Polygon RPC";
      $("rpcStatusBadge").className = "status-badge badge-green";
      return true;
    } catch (e) {
      console.warn("RPC failed, trying next:", url, e?.message);
    }
  }
  $("rpcStatusBadge").textContent = "RPC Offline — Retry";
  $("rpcStatusBadge").className = "status-badge badge-red";
  showToast("Polygon public RPCs are busy. Click Refresh or connect MetaMask.", "warn");
  return false;
}

// Fetch Public Contract Overview
async function loadPublicOverview() {
  if (!state.readContract) {
    const ok = await initReadProvider();
    if (!ok) return;
  }
  try {
    const [ov, day, creatorAddr] = await Promise.all([
      state.readContract.getContractOverview(),
      state.readContract.getCurrentDay(),
      state.readContract.creatorWallet1()
    ]);

    state.overview = ov;
    state.creatorOnChain = creatorAddr.toLowerCase();
    state.utcCountdownSec = Number(ov.nextUtcCutoffSeconds || 0);

    $("protocolDayChip").textContent = `Day: ${day.toString()}`;
    $("ovTotalUsers").textContent = ov.totalUsers.toString();
    $("ovContractBal").textContent = `${fmtPol(ov.contractPolBalance)} POL`;
    $("ovLiabilities").textContent = `${fmtPol(ov.trackedLiabilities)} POL`;
    $("ovDailyPool").textContent = `${fmtPol(ov.dailyPoolBalance)} POL`;
    $("ovDailyReserved").textContent = `${fmtPol(ov.dailyReservedForClaim)} POL`;
    $("ovQualifiedTitans").textContent = ov.activeQualifiedTitans.toString();
    $("ovUnqualifiedTitans").textContent = ov.activeUnqualifiedTitans.toString();
    $("ovNftPool").textContent = `${fmtPol(ov.nftPoolBalance)} POL`;
    $("ovNftUsers").textContent = ov.nftEligibleUsers.toString();
    $("ovRepurchasePool").textContent = `${fmtPol(ov.totalRepurchasePool)} POL`;
    $("ovHoldPool").textContent = `${fmtPol(ov.totalHoldPool)} POL`;

    if (ov.shortfallAlertActive && ov.liveShortfallPol > 0n) {
      $("bannerShortfallAmount").textContent = `${fmtPol(ov.liveShortfallPol)} POL`;
      $("shortfallPublicBanner").classList.remove("hidden");
    } else {
      $("shortfallPublicBanner").classList.add("hidden");
    }

    startTickTimer();
  } catch (err) {
    console.error("loadPublicOverview error:", err);
  }
}

// Tick Timers Every Second
function startTickTimer() {
  if (state.timerHandle) clearInterval(state.timerHandle);
  const renderTimers = () => {
    $("utcCutoffTimer").textContent = fmtDuration(state.utcCountdownSec);
    if (state.dashboard) {
      $("nftCountdownText").textContent = state.nftCountdownSec > 0
        ? fmtDuration(state.nftCountdownSec)
        : (state.dashboard.nftClaimed ? "Claimed" : (state.dashboard.nftEligible ? "Ready to Claim" : "Not Eligible"));
    }
    if (state.creatorStatus) {
      $("crSweepCountdown").textContent = state.creatorStatus.sweepEligibleNow
        ? "Eligible Now"
        : fmtDuration(state.sweepCountdownSec);
    }
  };
  renderTimers();
  state.timerHandle = setInterval(() => {
    if (state.utcCountdownSec > 0) state.utcCountdownSec--;
    if (state.nftCountdownSec > 0) state.nftCountdownSec--;
    if (state.sweepCountdownSec > 0) state.sweepCountdownSec--;
    renderTimers();
  }, 1000);
}

// Switch / Add Polygon Mainnet in MetaMask
async function switchToPolygon() {
  if (!window.ethereum) return;
  try {
    await window.ethereum.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: POLTITAN_CONFIG.CHAIN_ID_HEX }]
    });
  } catch (err) {
    if (err.code === 4902) {
      try {
        await window.ethereum.request({
          method: "wallet_addEthereumChain",
          params: [{
            chainId: POLTITAN_CONFIG.CHAIN_ID_HEX,
            chainName: POLTITAN_CONFIG.NETWORK_NAME,
            nativeCurrency: POLTITAN_CONFIG.CURRENCY,
            rpcUrls: POLTITAN_CONFIG.RPC_URLS,
            blockExplorerUrls: [POLTITAN_CONFIG.EXPLORER_URL]
          }]
        });
      } catch (addErr) {
        showToast(parseError(addErr), "error");
      }
    } else {
      showToast(parseError(err), "error");
    }
  }
}

// Connect Wallet
async function connectWallet(silent = false) {
  if (!window.ethereum) {
    $("walletMobileBanner").classList.remove("hidden");
    if (!silent) showToast("Please open poltitan.online inside MetaMask or Trust Wallet.", "warn");
    return;
  }
  try {
    const accounts = await window.ethereum.request({
      method: silent ? "eth_accounts" : "eth_requestAccounts"
    });
    if (!accounts || accounts.length === 0) return;

    state.browserProvider = new ethers.BrowserProvider(window.ethereum);
    const network = await state.browserProvider.getNetwork();
    state.chainId = Number(network.chainId);
    state.userAddress = ethers.getAddress(accounts[0]);

    updateNetworkUI();

    if (state.chainId === POLTITAN_CONFIG.CHAIN_ID) {
      state.signer = await state.browserProvider.getSigner();
      state.writeContract = new ethers.Contract(POLTITAN_CONFIG.CONTRACT_ADDRESS, POLTITAN_ABI, state.signer);
      // Use browser provider for reads too if public RPC failed
      if (!state.readContract) {
        state.readProvider = state.browserProvider;
        state.readContract = new ethers.Contract(POLTITAN_CONFIG.CONTRACT_ADDRESS, POLTITAN_ABI, state.browserProvider);
        await loadPublicOverview();
      }
      await loadUserData();
    } else if (!silent) {
      await switchToPolygon();
    }
  } catch (err) {
    if (!silent) showToast(parseError(err), "error");
  }
}

function updateNetworkUI() {
  if (!state.userAddress) return;
  $("connectBtn").textContent = shortAddr(state.userAddress);
  $("connectBtn").classList.remove("btn-primary");
  $("connectBtn").classList.add("btn-ghost");

  const rightChain = state.chainId === POLTITAN_CONFIG.CHAIN_ID;
  if (rightChain) {
    $("wrongNetworkBanner").classList.add("hidden");
    $("networkDot").classList.remove("warn");
    $("networkLabel").textContent = "Polygon (137)";
  } else {
    $("wrongNetworkBanner").classList.remove("hidden");
    $("networkDot").classList.add("warn");
    $("networkLabel").textContent = `Wrong Chain (${state.chainId})`;
  }
}

// Load Connected User Data
async function loadUserData() {
  if (!state.userAddress || !state.readContract) return;

  try {
    const balProvider = state.browserProvider || state.readProvider;
    const [walletBal, dash, levels, directs] = await Promise.all([
      balProvider.getBalance(state.userAddress),
      state.readContract.getUserDirectDashboard(state.userAddress),
      state.readContract.getUserActiveTitansByLevel(state.userAddress),
      state.readContract.getDirectReferrals(state.userAddress)
    ]);

    $("walletBalChip").textContent = `Wallet: ${fmtPol(walletBal, 3)} POL`;
    state.dashboard = dash;

    // Check Creator Vault Access
    state.isCreator = state.userAddress.toLowerCase() === state.creatorOnChain;
    if (state.isCreator) {
      $("creatorTabBtn").classList.remove("hidden");
      await loadCreatorStatus();
    } else {
      $("creatorTabBtn").classList.add("hidden");
    }

    $("notConnectedCard").classList.add("hidden");

    const isRegistered = BigInt(dash.userId) > 0n;
    if (!isRegistered) {
      $("registerSection").classList.remove("hidden");
      $("userDashboardSection").classList.add("hidden");
      $("regWalletAddr").textContent = shortAddr(state.userAddress);
      initReferralParam();
    } else {
      $("registerSection").classList.add("hidden");
      $("userDashboardSection").classList.remove("hidden");
      renderUserDashboard(dash, levels, directs);
    }
  } catch (err) {
    console.error("loadUserData error:", err);
    showToast("Failed to sync account data. Check your Polygon RPC.", "error");
  }
}

function renderUserDashboard(d, levels, directs) {
  $("uUserId").textContent = d.userId.toString();
  $("uUsername").textContent = d.username || `ID#${d.userId}`;
  $("uWalletShort").textContent = state.userAddress;

  $("uStatusBadge").textContent = d.isActive ? "Active" : "Capped / Inactive";
  $("uStatusBadge").className = d.isActive ? "status-badge badge-green" : "status-badge badge-gold";

  $("uSponsor").textContent = shortAddr(d.sponsor);
  $("uDirectCount").textContent = d.directCount.toString();
  $("uQualifiedTitans").textContent = d.liveQualifiedTitans.toString();
  $("uUnqualifiedTitans").textContent = d.liveUnqualifiedTitans.toString();

  // Referral link
  const refKey = d.username && d.username.length > 0 ? d.username : state.userAddress;
  const refUrl = `${POLTITAN_CONFIG.DOMAIN}/?ref=${encodeURIComponent(refKey)}`;
  $("uRefLink").textContent = refUrl;
  $("waShareBtn").href = `https://wa.me/?text=${encodeURIComponent("Join POL-TITAN on Polygon Mainnet using my referral link: " + refUrl)}`;

  // 5x Cap Progress
  const maxCapNum = Number(ethers.formatEther(d.maxCap));
  const earnedNum = Number(ethers.formatEther(d.liveTotalEarnedGross));
  const pct = maxCapNum > 0 ? Math.min(100, (earnedNum / maxCapNum) * 100) : 0;
  $("uCapBar").style.width = `${pct.toFixed(1)}%`;
  $("uCapPercent").textContent = `${pct.toFixed(1)}%`;
  $("uEarnedGross").textContent = `${fmtPol(d.liveTotalEarnedGross)} POL`;
  $("uMaxCap").textContent = `${fmtPol(d.maxCap)} POL`;
  $("uRemainingCap").textContent = `${fmtPol(d.remainingCap)} POL`;
  $("uRepurchaseBal").textContent = `${fmtPol(d.repurchaseBalance)} POL`;

  // Custom Username 1-time box
  if (!d.hasCustomUsername) {
    $("customUsernameBox").classList.remove("hidden");
  } else {
    $("customUsernameBox").classList.add("hidden");
  }

  // Earnings cards
  $("uWithdrawableGross").textContent = `${fmtPol(d.totalWithdrawableGross)} POL`;
  $("uNetWithdraw").textContent = `${fmtPol(d.netWalletOnWithdraw)} POL`;
  $("uHoldBal").textContent = `${fmtPol(d.holdBalance)} POL`;
  $("uPendingDaily").textContent = `${fmtPol(d.livePendingDaily)} POL`;
  $("uPendingRoyalty").textContent = `${fmtPol(d.pendingRoyalty)} POL`;

  // Finance tab mirrors
  $("wHoldBal").textContent = `${fmtPol(d.holdBalance)} POL`;
  $("wPendingDaily").textContent = `${fmtPol(d.livePendingDaily)} POL`;
  $("wPendingRoyalty").textContent = `${fmtPol(d.pendingRoyalty)} POL`;
  $("wGross").textContent = `${fmtPol(d.totalWithdrawableGross)} POL`;
  $("wNet").textContent = `${fmtPol(d.netWalletOnWithdraw)} POL`;
  $("withdrawBtn").disabled = BigInt(d.totalWithdrawableGross) === 0n;

  // Failed transfer rescue
  if (BigInt(d.failedTransferBalance) > 0n) {
    $("uFailedBal").textContent = `${fmtPol(d.failedTransferBalance)} POL`;
    $("failedTransferBox").classList.remove("hidden");
  } else {
    $("failedTransferBox").classList.add("hidden");
  }

  // Re-topup & Repurchase controls
  const repPol = Number(ethers.formatEther(d.repurchaseBalance));
  $("retopupMaxRep").textContent = fmtPol(d.repurchaseBalance, 4);
  $("trAvailRep").textContent = fmtPol(d.repurchaseBalance, 4);
  syncRetopupCalculator(repPol);

  // Titans Levels Grid (L2 - L11)
  const grid = $("titansLevelsGrid");
  grid.innerHTML = "";
  let totalL = 0n;
  for (let i = 0; i < 10; i++) {
    const cnt = BigInt(levels[i] || 0);
    totalL += cnt;
    const tile = document.createElement("div");
    tile.className = `level-tile ${cnt > 0n ? "has-titans" : ""}`;
    tile.innerHTML = `<div class="level-name">Level ${i + 2}</div><div class="level-count">${cnt.toString()}</div>`;
    grid.appendChild(tile);
  }
  $("totalTitansBadge").textContent = totalL.toString();

  // Direct Referrals Table
  $("directListCount").textContent = directs.length.toString();
  const tbody = $("directReferralsBody");
  if (directs.length === 0) {
    tbody.innerHTML = `<tr><td colspan="3" style="color:var(--text-muted); text-align:center;">No direct referrals yet. Share your referral link to build your team.</td></tr>`;
  } else {
    tbody.innerHTML = directs.map((addr, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td class="mono">${addr}</td>
        <td><a href="${POLTITAN_CONFIG.EXPLORER_URL}/address/${addr}" target="_blank" rel="noopener" style="color:var(--cyan);">View ↗</a></td>
      </tr>
    `).join("");
  }

  // NFT Panel
  state.nftCountdownSec = Number(d.nftWaitSeconds || 0);
  $("nftClaimedText").textContent = d.nftClaimed ? "Already Claimed" : "Not Claimed";
  $("nftFrozenText").textContent = `${fmtPol(d.nftFrozenAmount)} POL`;
  $("nftClaimableText").textContent = `${fmtPol(d.nftClaimable)} POL`;

  if (d.nftClaimed) {
    $("nftEligibilityBadge").textContent = "Claimed";
    $("nftEligibilityBadge").className = "status-badge badge-purple";
    $("claimNftBtn").disabled = true;
  } else if (d.nftEligible) {
    $("nftEligibilityBadge").textContent = state.nftCountdownSec === 0 ? "Ready to Claim" : "Locked (Countdown)";
    $("nftEligibilityBadge").className = state.nftCountdownSec === 0 ? "status-badge badge-green" : "status-badge badge-gold";
    $("claimNftBtn").disabled = state.nftCountdownSec > 0 || BigInt(d.nftClaimable) === 0n;
  } else {
    $("nftEligibilityBadge").textContent = "Not Eligible Yet";
    $("nftEligibilityBadge").className = "status-badge badge-red";
    $("claimNftBtn").disabled = true;
  }
}

// Re-Topup Calculator
function syncRetopupCalculator(availRepOverride = null) {
  const availRep = availRepOverride !== null
    ? availRepOverride
    : (state.dashboard ? Number(ethers.formatEther(state.dashboard.repurchaseBalance)) : 0);

  const totalAmt = Math.max(0, Number($("retopupTotalInput").value) || 0);
  const maxAllowedRep = Math.min(totalAmt, availRep);

  const slider = $("retopupSlider");
  slider.max = maxAllowedRep.toFixed(4);

  let useRep = Math.max(0, Number($("retopupUseRepInput").value) || 0);
  if (useRep > maxAllowedRep) {
    useRep = maxAllowedRep;
    $("retopupUseRepInput").value = Number(useRep.toFixed(4));
  }
  slider.value = useRep;

  const freshPol = Math.max(0, totalAmt - useRep);
  $("rtSummaryRep").textContent = `${useRep.toFixed(4)} POL`;
  $("rtSummaryFresh").textContent = `${freshPol.toFixed(4)} POL`;
}

// Load Creator Refill & Solvency Dashboard
async function loadCreatorStatus() {
  if (!state.readContract || !state.isCreator) return;
  try {
    const cr = await state.readContract.getCreatorRefillStatus();
    state.creatorStatus = cr;
    state.sweepCountdownSec = Number(cr.secondsUntilNextSweep || 0);

    $("crShortfall").textContent = `${fmtPol(cr.liveShortfallPol)} POL`;
    $("crAlertActive").textContent = cr.alertActive ? "YES (Action Needed)" : "No";
    $("crCashBal").textContent = `${fmtPol(cr.contractCashBalance)} POL`;
    $("crLiabilities").textContent = `${fmtPol(cr.totalTrackedLiabilities)} POL`;
    $("crDailyOutflow").textContent = `${fmtPol(cr.estimatedDailyOutflow)} POL`;
    $("crRunwayDays").textContent = `${cr.estimatedRunwayDays.toString()} days`;
    $("crPayoutsActive").textContent = cr.payoutsActive ? "ACTIVE" : "PAUSED";
    $("crPayoutsActive").className = cr.payoutsActive ? "stat-value green" : "stat-value red";
    $("crWorkRestarted").textContent = cr.workRestartedAfterSweep ? "Yes" : "No";
    $("crTotalRefilled").textContent = `${fmtPol(cr.totalCreatorRefilled)} POL`;
    $("crTotalSwept").textContent = `${fmtPol(cr.totalSweptHistorical)} POL`;
    $("crAutoRec").textContent = `${fmtPol(cr.totalAutoRecovered)} POL`;
    $("crSweepCount").textContent = cr.sweepCount.toString();
    $("crSweepBtn").disabled = !cr.sweepEligibleNow;
  } catch (err) {
    console.error("loadCreatorStatus error:", err);
  }
}

// Generic Transaction Runner
async function sendTx(btnEl, labelPending, txFactory, successMsg) {
  if (!state.writeContract || state.chainId !== POLTITAN_CONFIG.CHAIN_ID) {
    showToast("Please connect your wallet on Polygon Mainnet first.", "warn");
    return;
  }
  const origText = btnEl.textContent;
  btnEl.disabled = true;
  btnEl.textContent = labelPending;

  try {
    const tx = await txFactory();
    showToast("Transaction submitted! Waiting for confirmation...", "info", tx.hash);
    await tx.wait();
    showToast(successMsg, "success", tx.hash);
    await Promise.all([loadPublicOverview(), loadUserData()]);
  } catch (err) {
    console.error("Tx error:", err);
    showToast(parseError(err), "error");
  } finally {
    btnEl.disabled = false;
    btnEl.textContent = origText;
  }
}

// =========================================================================
// WRITE ACTIONS
// =========================================================================

// 1. Register (200 POL)
async function handleRegister() {
  const raw = ($("regSponsorInput").value || "").trim() || POLTITAN_CONFIG.DEFAULT_REF_USERNAME;
  const valueWei = ethers.parseEther(POLTITAN_CONFIG.JOIN_AMOUNT_POL);

  if (raw.startsWith("0x") && ethers.isAddress(raw)) {
    await sendTx(
      $("registerBtn"),
      "Activating ID...",
      () => state.writeContract.register(raw, { value: valueWei }),
      "Welcome to POL-TITAN! Your ID is now active."
    );
  } else {
    await sendTx(
      $("registerBtn"),
      "Activating ID...",
      () => state.writeContract.registerByUsername(raw, { value: valueWei }),
      "Welcome to POL-TITAN! Your ID is now active."
    );
  }
}

// 2. Check & Set 1-Time Custom Username
async function handleCheckUsername() {
  const uname = ($("newUsernameInput").value || "").trim();
  const msg = $("usernameStatusMsg");
  if (!/^[a-zA-Z0-9]{4,20}$/.test(uname)) {
    msg.textContent = "Invalid format: use 4–20 letters/numbers with no spaces.";
    msg.className = "helper-text err";
    return false;
  }
  try {
    const avail = await state.readContract.isUsernameAvailable(uname);
    if (avail) {
      msg.textContent = `✓ "${uname}" is available!`;
      msg.className = "helper-text ok";
      return true;
    } else {
      msg.textContent = `✕ "${uname}" is already taken.`;
      msg.className = "helper-text err";
      return false;
    }
  } catch (err) {
    msg.textContent = parseError(err);
    msg.className = "helper-text err";
    return false;
  }
}

async function handleSetUsername() {
  const ok = await handleCheckUsername();
  if (!ok) return;
  const uname = ($("newUsernameInput").value || "").trim();
  await sendTx(
    $("setUsernameBtn"),
    "Saving...",
    () => state.writeContract.setManualUsername(uname),
    `Username "${uname}" saved permanently!`
  );
}

// 3. Withdraw
async function handleWithdraw() {
  await sendTx(
    $("withdrawBtn"),
    "Withdrawing...",
    () => state.writeContract.withdraw(),
    "Withdrawal confirmed! POL sent to your wallet."
  );
}

// 4. Claim Failed Transfer
async function handleClaimFailed() {
  await sendTx(
    $("claimFailedBtn"),
    "Claiming...",
    () => state.writeContract.claimFailedTransfer(),
    "Failed transfer balance recovered to your wallet!"
  );
}

// 5. Flexible Re-Topup
async function handleRetopup() {
  const totalStr = ($("retopupTotalInput").value || "").trim();
  const useRepStr = ($("retopupUseRepInput").value || "0").trim();
  const totalNum = Number(totalStr);
  if (!totalNum || totalNum < POLTITAN_CONFIG.MIN_RETOPUP_POL) {
    showToast(`Minimum Re-Topup amount is ${POLTITAN_CONFIG.MIN_RETOPUP_POL} POL.`, "warn");
    return;
  }
  const totalWei = ethers.parseEther(totalStr);
  let useRepWei = ethers.parseEther(useRepStr || "0");
  const availRepWei = state.dashboard ? BigInt(state.dashboard.repurchaseBalance) : 0n;
  if (useRepWei > availRepWei) useRepWei = availRepWei;
  if (useRepWei > totalWei) useRepWei = totalWei;
  const freshWei = totalWei - useRepWei;

  await sendTx(
    $("retopupBtn"),
    "Processing Re-Topup...",
    () => state.writeContract.retopup(totalWei, useRepWei, { value: freshWei }),
    "Re-Topup successful! Your 5x cap has been expanded."
  );
}

// 6. Transfer Repurchase
async function handleTransferRepurchase() {
  const target = ($("trRecipientInput").value || "").trim();
  const amtStr = ($("trAmountInput").value || "").trim();
  if (!target) {
    showToast("Enter a recipient username or Polygon address.", "warn");
    return;
  }
  if (!amtStr || Number(amtStr) <= 0) {
    showToast("Enter a valid POL amount to transfer.", "warn");
    return;
  }
  const amtWei = ethers.parseEther(amtStr);
  if (target.startsWith("0x") && ethers.isAddress(target)) {
    await sendTx(
      $("transferRepBtn"),
      "Sending...",
      () => state.writeContract.transferRepurchase(target, amtWei),
      "Repurchase POL transferred successfully!"
    );
  } else {
    await sendTx(
      $("transferRepBtn"),
      "Sending...",
      () => state.writeContract.transferRepurchaseByUsername(target, amtWei),
      "Repurchase POL transferred successfully!"
    );
  }
}

// 7. Claim NFT Fund
async function handleClaimNft() {
  await sendTx(
    $("claimNftBtn"),
    "Claiming NFT Fund...",
    () => state.writeContract.claimNftFund(),
    "NFT Fund claimed successfully!"
  );
}

// 8. Batch Sync Account
async function handleSyncAccount() {
  const maxDays = Math.max(1, Math.min(365, parseInt($("syncDaysInput").value, 10) || 30));
  await sendTx(
    $("syncAccountBtn"),
    "Syncing...",
    () => state.writeContract.syncAccountBatch(state.userAddress, maxDays),
    `Account synced up to ${maxDays} days!`
  );
}

// 9. Creator: Refill Shortfall
async function handleCreatorRefill() {
  const amtStr = ($("crRefillInput").value || "").trim();
  if (!amtStr || Number(amtStr) <= 0) {
    showToast("Enter a valid POL amount to refill.", "warn");
    return;
  }
  const valueWei = ethers.parseEther(amtStr);
  await sendTx(
    $("crRefillBtn"),
    "Refilling...",
    () => state.writeContract.refillShortfall({ value: valueWei }),
    "Shortfall refill confirmed!"
  );
}

// 10. Creator: Collect Capped Flashover
async function handleCreatorFlashover() {
  const raw = ($("crFlashoverInput").value || "").trim();
  const list = raw.split(/[\s,]+/).map((s) => s.trim()).filter(Boolean);
  if (list.length === 0) {
    showToast("Enter at least one capped wallet address.", "warn");
    return;
  }
  for (const addr of list) {
    if (!ethers.isAddress(addr)) {
      showToast(`Invalid address detected: ${addr}`, "error");
      return;
    }
  }
  await sendTx(
    $("crFlashoverBtn"),
    "Collecting...",
    () => state.writeContract.collectCappedFlashover(list),
    `Flashover collected for ${list.length} user(s)!`
  );
}

// 11. Creator: Sweep After 90-Day Inactivity
async function handleCreatorSweep() {
  const ok = window.confirm("Confirm 90-Day Inactivity Sweep? Only proceed if protocol inactivity has crossed 90 days.");
  if (!ok) return;
  await sendTx(
    $("crSweepBtn"),
    "Sweeping...",
    () => state.writeContract.sweepAfterInactivity(),
    "Inactivity sweep executed successfully."
  );
}

// =========================================================================
// EVENT LISTENERS & BOOTSTRAP
// =========================================================================

function bindEvents() {
  // Tabs
  document.querySelectorAll("#mainTabs .tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#mainTabs .tab-btn").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".panel").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      $(btn.dataset.tab).classList.add("active");
    });
  });

  // Topbar & Hero
  $("connectBtn").addEventListener("click", () => connectWallet(false));
  $("heroConnectBtn").addEventListener("click", () => connectWallet(false));
  $("switchNetworkBtn").addEventListener("click", switchToPolygon);
  $("refreshBtn").addEventListener("click", async () => {
    showToast("Refreshing live Polygon data...", "info");
    await loadPublicOverview();
    if (state.userAddress) await loadUserData();
  });
  $("copyContractBtn").addEventListener("click", () =>
    copyText(POLTITAN_CONFIG.CONTRACT_ADDRESS, "Contract address copied!")
  );
  $("copyRefBtn").addEventListener("click", () =>
    copyText($("uRefLink").textContent, "Referral link copied!")
  );

  // Registration & Username
  $("registerBtn").addEventListener("click", handleRegister);
  $("checkUsernameBtn").addEventListener("click", handleCheckUsername);
  $("setUsernameBtn").addEventListener("click", handleSetUsername);

  // Finance
  $("withdrawBtn").addEventListener("click", handleWithdraw);
  $("claimFailedBtn").addEventListener("click", handleClaimFailed);
  $("retopupTotalInput").addEventListener("input", () => syncRetopupCalculator());
  $("retopupSlider").addEventListener("input", (e) => {
    $("retopupUseRepInput").value = e.target.value;
    syncRetopupCalculator();
  });
  $("retopupUseRepInput").addEventListener("input", () => syncRetopupCalculator());
  $("retopupMaxBtn").addEventListener("click", () => {
    const avail = state.dashboard ? Number(ethers.formatEther(state.dashboard.repurchaseBalance)) : 0;
    const total = Math.max(0, Number($("retopupTotalInput").value) || 0);
    $("retopupUseRepInput").value = Math.min(avail, total).toFixed(4);
    syncRetopupCalculator();
  });
  $("retopupBtn").addEventListener("click", handleRetopup);

  $("trMaxBtn").addEventListener("click", () => {
    if (state.dashboard) {
      $("trAmountInput").value = ethers.formatEther(state.dashboard.repurchaseBalance);
    }
  });
  $("transferRepBtn").addEventListener("click", handleTransferRepurchase);

  // NFT & Sync
  $("claimNftBtn").addEventListener("click", handleClaimNft);
  $("syncAccountBtn").addEventListener("click", handleSyncAccount);

  // Creator Controls
  $("fillExactShortfallBtn").addEventListener("click", () => {
    if (state.creatorStatus) {
      $("crRefillInput").value = ethers.formatEther(state.creatorStatus.liveShortfallPol);
    }
  });
  $("crRefillBtn").addEventListener("click", handleCreatorRefill);
  $("crFlashoverBtn").addEventListener("click", handleCreatorFlashover);
  $("crSweepBtn").addEventListener("click", handleCreatorSweep);

  // Wallet Account / Network Change Listeners
  if (window.ethereum) {
    window.ethereum.on("accountsChanged", () => window.location.reload());
    window.ethereum.on("chainChanged", () => window.location.reload());
  }
}

async function boot() {
  initReferralParam();
  bindEvents();
  await loadPublicOverview();
  await connectWallet(true); // silent reconnect if already authorized
}

boot();
