// POL-TITAN Online v2.2 — Live Mainnet dApp Controller
// 100% Verified against config.js ABI (supports ID, Username & 0x Address lookup)
import { POLTITAN_CONFIG, POLTITAN_ABI } from "./config.js?v=1.0.0";

const ethers = window.ethers;

const state = {
  readProvider: null,
  readContract: null,
  browserProvider: null,
  signer: null,
  writeContract: null,
  userAddress: null,
  viewingAddress: null,
  isViewOnly: false,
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

const $ = (id) => document.getElementById(id);

// =========================================================================
// FORMATTERS & HELPERS
// =========================================================================
function fmtPol(weiVal, decimals = 4) {
  if (weiVal === null || weiVal === undefined) return "0";
  try {
    const num = Number(ethers.formatEther(weiVal));
    if (!Number.isFinite(num) || num === 0) return "0";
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

function showToast(message, type = "info", txHash = null) {
  const container = $("toastContainer");
  if (!container) return;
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
  }, 5500);
}

async function copyText(text, label = "Copied!") {
  if (!text) return;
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

// Resolve User ID (e.g. "1"), Username (e.g. "PolTitan"), or 0x Address via config.js ABI
async function resolveUserIdentifier(rawInput) {
  const val = (rawInput || "").trim().replace(/^#/, "");
  if (!val) return null;

  if (val.startsWith("0x") && ethers.isAddress(val)) {
    return ethers.getAddress(val);
  }

  if (!state.readContract) {
    const ok = await initReadProvider();
    if (!ok) return null;
  }

  // Numeric User ID -> userById(uint256)
  if (/^\d+$/.test(val)) {
    try {
      const addr = await state.readContract.userById(BigInt(val));
      if (addr && addr !== ethers.ZeroAddress) return ethers.getAddress(addr);
    } catch {}
    return null;
  }

  // Username -> getUserByUsername(string)
  try {
    const addr = await state.readContract.getUserByUsername(val);
    if (addr && addr !== ethers.ZeroAddress) return ethers.getAddress(addr);
  } catch {}
  return null;
}

// =========================================================================
// AUTH GATE & SIDE MENU NAVIGATION
// =========================================================================
function switchAuthTab(tab) {
  $("tabBtnLogin").classList.toggle("active", tab === "login");
  $("tabBtnJoin").classList.toggle("active", tab === "join");
  $("authPaneLogin").classList.toggle("active", tab === "login");
  $("authPaneJoin").classList.toggle("active", tab === "join");
}

function toggleSideMenu(forceState = null) {
  const menu = $("sideMenu");
  const backdrop = $("menuBackdrop");
  const willOpen = forceState !== null ? forceState : !menu.classList.contains("open");
  menu.classList.toggle("open", willOpen);
  backdrop.classList.toggle("open", willOpen);
}

function openSection(viewId) {
  document.querySelectorAll(".app-view").forEach((v) => v.classList.remove("active"));
  document.querySelectorAll("#sideNavList .menu-item").forEach((m) => {
    m.classList.toggle("active", m.dataset.view === viewId);
  });
  const target = $(viewId);
  if (target) target.classList.add("active");
  toggleSideMenu(false);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function showAppShell() {
  $("authOverlay").classList.add("hidden");
  $("appShell").classList.remove("hidden");
  openSection("viewDashboard");
}

function logoutToGate() {
  state.isViewOnly = false;
  state.viewingAddress = null;
  state.dashboard = null;
  toggleSideMenu(false);
  $("appShell").classList.add("hidden");
  $("authOverlay").classList.remove("hidden");
  switchAuthTab("login");
  showToast("Returned to Login screen.", "info");
}

// =========================================================================
// REFERRAL PARAM CAPTURE (?ref=...)
// =========================================================================
function initReferralParam() {
  const params = new URLSearchParams(window.location.search);
  const refFromUrl = (params.get("ref") || "").trim();
  if (refFromUrl) {
    localStorage.setItem("poltitan_ref", refFromUrl);
    switchAuthTab("join");
  }
  const savedRef = localStorage.getItem("poltitan_ref") || POLTITAN_CONFIG.DEFAULT_REF_USERNAME;
  if ($("regSponsorInput") && !$("regSponsorInput").value) {
    $("regSponsorInput").value = savedRef;
  }
  $("joinAmountLabel").textContent = `${POLTITAN_CONFIG.JOIN_AMOUNT_POL} POL`;
  $("authContractShort").textContent = shortAddr(POLTITAN_CONFIG.CONTRACT_ADDRESS);
  $("ovContractShort").textContent = shortAddr(POLTITAN_CONFIG.CONTRACT_ADDRESS);
  $("explorerContractLink").href = `${POLTITAN_CONFIG.EXPLORER_URL}/address/${POLTITAN_CONFIG.CONTRACT_ADDRESS}`;
}

// =========================================================================
// READ-ONLY POLYGON RPC & PUBLIC OVERVIEW
// =========================================================================
async function initReadProvider() {
  for (const url of POLTITAN_CONFIG.RPC_URLS) {
    try {
      const provider = new ethers.JsonRpcProvider(url, POLTITAN_CONFIG.CHAIN_ID, { staticNetwork: true });
      await provider.getBlockNumber();
      state.readProvider = provider;
      state.readContract = new ethers.Contract(POLTITAN_CONFIG.CONTRACT_ADDRESS, POLTITAN_ABI, provider);
      $("authRpcBadge").textContent = "Live · Polygon";
      $("authRpcBadge").className = "status-badge badge-green";
      $("rpcStatusBadge").textContent = "Live · Polygon RPC";
      return true;
    } catch (e) {
      console.warn("RPC failed, trying next:", url, e?.message);
    }
  }
  $("authRpcBadge").textContent = "RPC Busy";
  $("authRpcBadge").className = "status-badge badge-red";
  $("rpcStatusBadge").textContent = "RPC Offline";
  return false;
}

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

    // Auth gate live counters
    $("authTotalUsers").textContent = ov.totalUsers.toString();
    $("authContractBal").textContent = fmtPol(ov.contractPolBalance, 2);

    // Protocol overview panel
    $("protocolDayChip").textContent = `Day: ${day.toString()}`;
    $("ovTotalUsers").textContent = ov.totalUsers.toString();
    $("ovContractBal").textContent = `${fmtPol(ov.contractPolBalance)} POL`;
    $("ovLiabilities").textContent = `${fmtPol(ov.trackedLiabilities)} POL`;
    $("ovDailyPool").textContent = `${fmtPol(ov.dailyPoolBalance)} POL`;
    $("ovDailyReserved").textContent = `${fmtPol(ov.dailyReservedForClaim)} POL`;
    $("ovQualifiedTitans").textContent = ov.activeQualifiedTitans.toString();
    $("ovUnqualifiedTitans").textContent = ov.activeUnqualifiedTitans.toString();
    $("ovRoyaltyAchievers").textContent = ov.royaltyAchieversCount.toString();
    $("ovNftPool").textContent = `${fmtPol(ov.nftPoolBalance)} POL`;
    $("ovNftUsers").textContent = ov.nftEligibleUsers.toString();
    $("nftGlobalPoolMirror").textContent = `${fmtPol(ov.nftPoolBalance)} POL`;
    $("nftFrozenPoolMirror").textContent = `${fmtPol(ov.frozenNftPoolBalance)} POL`;
    $("nftGlobalUsersMirror").textContent = ov.nftEligibleUsers.toString();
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

function startTickTimer() {
  if (state.timerHandle) clearInterval(state.timerHandle);
  const renderTimers = () => {
    const utcStr = fmtDuration(state.utcCountdownSec);
    $("utcCutoffTimer").textContent = utcStr;
    $("ovUtcTimerMirror").textContent = utcStr;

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

// =========================================================================
// WALLET CONNECT, NETWORK SWITCH & PREVIEW MODE (ID / USERNAME / 0x)
// =========================================================================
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

function updateNetworkUI() {
  const activeAddr = state.isViewOnly ? state.viewingAddress : state.userAddress;
  if (activeAddr) {
    $("hdrShortAddr").textContent = shortAddr(activeAddr);
  }
  if (state.userAddress) {
    $("regWalletAddr").textContent = shortAddr(state.userAddress);
  }

  if (state.isViewOnly) {
    $("wrongNetworkBanner").classList.add("hidden");
    $("authWrongNetBanner").classList.add("hidden");
    $("viewOnlyBanner").classList.remove("hidden");
    $("networkDot").classList.remove("warn");
    return;
  }

  $("viewOnlyBanner").classList.add("hidden");
  const rightChain = state.chainId === POLTITAN_CONFIG.CHAIN_ID;
  if (rightChain) {
    $("wrongNetworkBanner").classList.add("hidden");
    $("authWrongNetBanner").classList.add("hidden");
    $("networkDot").classList.remove("warn");
    $("networkLabel").textContent = "Polygon (137)";
  } else if (state.chainId !== null) {
    $("wrongNetworkBanner").classList.remove("hidden");
    $("authWrongNetBanner").classList.remove("hidden");
    $("networkDot").classList.add("warn");
    $("networkLabel").textContent = `Chain ${state.chainId}`;
  }
}

async function connectWallet(silent = false, autoEnter = true) {
  if (!window.ethereum) {
    $("walletMobileBanner").classList.remove("hidden");
    if (!silent) showToast("Please open poltitan.online inside MetaMask or Trust Wallet.", "warn");
    return false;
  }
  try {
    const accounts = await window.ethereum.request({
      method: silent ? "eth_accounts" : "eth_requestAccounts"
    });
    if (!accounts || accounts.length === 0) return false;

    state.browserProvider = new ethers.BrowserProvider(window.ethereum);
    const network = await state.browserProvider.getNetwork();
    state.chainId = Number(network.chainId);
    state.userAddress = ethers.getAddress(accounts[0]);
    state.viewingAddress = state.userAddress;
    state.isViewOnly = false;

    updateNetworkUI();

    if (state.chainId !== POLTITAN_CONFIG.CHAIN_ID) {
      if (!silent) await switchToPolygon();
      return false;
    }

    state.signer = await state.browserProvider.getSigner();
    state.writeContract = new ethers.Contract(POLTITAN_CONFIG.CONTRACT_ADDRESS, POLTITAN_ABI, state.signer);

    if (!state.readContract) {
      state.readProvider = state.browserProvider;
      state.readContract = new ethers.Contract(POLTITAN_CONFIG.CONTRACT_ADDRESS, POLTITAN_ABI, state.browserProvider);
      await loadPublicOverview();
    }

    const bal = await state.browserProvider.getBalance(state.userAddress);
    const balStr = `${fmtPol(bal, 3)} POL`;
    $("regWalletBal").textContent = balStr;
    $("walletBalChip").textContent = `Wallet: ${balStr}`;

    if (autoEnter) {
      await loadAccountDashboard(state.userAddress, false);
    }
    return true;
  } catch (err) {
    if (!silent) showToast(parseError(err), "error");
    return false;
  }
}

async function openPreviewForAddress(targetAddr) {
  state.isViewOnly = true;
  state.viewingAddress = ethers.getAddress(targetAddr);
  updateNetworkUI();
  await loadAccountDashboard(state.viewingAddress, true);
}

async function handlePreviewAccount() {
  const raw = ($("previewAddressInput").value || "").trim();
  if (!raw) {
    showToast("User ID (e.g. 1), Username (e.g. PolTitan), ya 0x... wallet dalein.", "warn");
    return;
  }

  const btn = $("previewAccountBtn");
  const origHtml = btn.innerHTML;
  btn.disabled = true;
  btn.textContent = "Searching on Polygon...";

  try {
    const resolvedAddr = await resolveUserIdentifier(raw);
    if (!resolvedAddr) {
      showToast(`Account "${raw}" POL-TITAN contract mein nahi mila.`, "warn");
      return;
    }
    await openPreviewForAddress(resolvedAddr);
  } finally {
    btn.disabled = false;
    btn.innerHTML = origHtml;
  }
}

// =========================================================================
// LOAD & RENDER ACCOUNT DASHBOARD (LIVE CONTRACT DATA)
// =========================================================================
async function loadAccountDashboard(targetAddr, viewOnly = false) {
  if (!targetAddr || !state.readContract) return;

  try {
    const balProvider = (!viewOnly && state.browserProvider) ? state.browserProvider : state.readProvider;
    const [walletBal, dash, levels, directs] = await Promise.all([
      balProvider.getBalance(targetAddr),
      state.readContract.getUserDirectDashboard(targetAddr),
      state.readContract.getUserActiveTitansByLevel(targetAddr),
      state.readContract.getDirectReferrals(targetAddr)
    ]);

    const balFmt = `${fmtPol(walletBal, 3)} POL`;
    $("walletBalChip").textContent = viewOnly ? `View Bal: ${balFmt}` : `Wallet: ${balFmt}`;
    if (!viewOnly) $("regWalletBal").textContent = balFmt;

    state.dashboard = dash;
    const isRegistered = BigInt(dash.userId) > 0n;

    if (!isRegistered) {
      if (viewOnly) {
        showToast("Yeh wallet abhi POL-TITAN mein registered nahi hai.", "warn");
        return;
      }
      $("appShell").classList.add("hidden");
      $("authOverlay").classList.remove("hidden");
      switchAuthTab("join");
      showToast("Wallet connected! Aap abhi registered nahi hain — 200 POL se activate karein.", "info");
      return;
    }

    // Creator Vault Access (only when real connected wallet === creator)
    state.isCreator = !viewOnly && targetAddr.toLowerCase() === state.creatorOnChain;
    if (state.isCreator) {
      $("creatorTabBtn").classList.remove("hidden");
      await loadCreatorStatus();
    } else {
      $("creatorTabBtn").classList.add("hidden");
    }

    renderUserDashboard(targetAddr, dash, levels, directs, viewOnly);
    showAppShell();
  } catch (err) {
    console.error("loadAccountDashboard error:", err);
    showToast("Account data sync nahi ho paya. RPC ya network check karein.", "error");
  }
}

function renderUserDashboard(targetAddr, d, levels, directs, viewOnly) {
  const uname = d.username && d.username.length > 0 ? d.username : `ID#${d.userId}`;
  $("uUserId").textContent = d.userId.toString();
  $("uUsername").textContent = uname;
  $("menuUsername").textContent = uname;
  $("menuUserId").textContent = `ID #${d.userId.toString()} • Polygon`;
  $("uWalletShort").textContent = targetAddr;
  $("hdrShortAddr").textContent = shortAddr(targetAddr);

  $("uStatusBadge").textContent = d.isActive ? "Active" : "Capped / Inactive";
  $("uStatusBadge").className = d.isActive ? "status-badge badge-green" : "status-badge badge-gold";

  $("uSponsor").textContent = shortAddr(d.sponsor);
  $("uDirectCount").textContent = d.directCount.toString();
  $("uQualifiedTitans").textContent = d.liveQualifiedTitans.toString();
  $("uUnqualifiedTitans").textContent = d.liveUnqualifiedTitans.toString();

  // Referral Links: primary (username if set, otherwise wallet address) + exact 0x wallet link
  const refKey = d.username && d.username.length > 0 ? d.username : targetAddr;
  const primaryRefUrl = `${POLTITAN_CONFIG.DOMAIN}/?ref=${encodeURIComponent(refKey)}`;
  const walletRefUrl = `${POLTITAN_CONFIG.DOMAIN}/?ref=${targetAddr}`;

  $("uRefLinkInput").value = primaryRefUrl;
  $("teamRefLinkInput").value = primaryRefUrl;
  $("uRefLinkInput").dataset.walletRef = walletRefUrl;

  const waHref = `https://wa.me/?text=${encodeURIComponent("Join POL-TITAN on Polygon Mainnet using my referral link: " + primaryRefUrl)}`;
  $("waShareBtn").href = waHref;
  $("teamWaShareBtn").href = waHref;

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

  // 1-Time Custom Username box (hide in View-Only mode)
  if (!d.hasCustomUsername && !viewOnly) {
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

  // Withdraw panel mirrors
  $("wHoldBal").textContent = `${fmtPol(d.holdBalance)} POL`;
  $("wPendingDaily").textContent = `${fmtPol(d.livePendingDaily)} POL`;
  $("wPendingRoyalty").textContent = `${fmtPol(d.pendingRoyalty)} POL`;
  $("wGross").textContent = `${fmtPol(d.totalWithdrawableGross)} POL`;
  $("wNet").textContent = `${fmtPol(d.netWalletOnWithdraw)} POL`;
  $("withdrawBtn").disabled = viewOnly || BigInt(d.totalWithdrawableGross) === 0n;

  // Failed transfer rescue
  if (BigInt(d.failedTransferBalance) > 0n && !viewOnly) {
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

  // Direct Referrals Table (with View Mode + PolygonScan)
  $("directListCount").textContent = directs.length.toString();
  const tbody = $("directReferralsBody");
  if (directs.length === 0) {
    tbody.innerHTML = `<tr><td colspan="3" class="empty-cell">No direct referrals yet. Share your referral link to build your team.</td></tr>`;
  } else {
    tbody.innerHTML = directs.map((addr, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td class="mono">${shortAddr(addr)}</td>
        <td>
          <div class="tbl-action-wrap">
            <button type="button" class="btn-tbl-view" data-preview-addr="${addr}">Inspect</button>
            <a href="${POLTITAN_CONFIG.EXPLORER_URL}/address/${addr}" target="_blank" rel="noopener" style="color:var(--cyan);font-size:11px;">Scan ↗</a>
          </div>
        </td>
      </tr>
    `).join("");

    tbody.querySelectorAll("[data-preview-addr]").forEach((btn) => {
      btn.addEventListener("click", () => openPreviewForAddress(btn.dataset.previewAddr));
    });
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
    $("claimNftBtn").disabled = viewOnly || state.nftCountdownSec > 0 || BigInt(d.nftClaimable) === 0n;
  } else {
    $("nftEligibilityBadge").textContent = "Not Eligible Yet";
    $("nftEligibilityBadge").className = "status-badge badge-red";
    $("claimNftBtn").disabled = true;
  }
}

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
    $("crPayoutsActive").className = cr.payoutsActive ? "status-badge badge-green" : "status-badge badge-red";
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

// =========================================================================
// GENERIC TRANSACTION RUNNER & WRITE ACTIONS
// =========================================================================
async function sendTx(btnEl, labelPending, txFactory, successMsg) {
  if (state.isViewOnly) {
    showToast("View-Only Mode hai — transaction ke liye apne wallet se Login karein.", "warn");
    return;
  }
  if (!state.writeContract || state.chainId !== POLTITAN_CONFIG.CHAIN_ID) {
    showToast("Please connect your wallet on Polygon Mainnet first.", "warn");
    return;
  }
  const origHtml = btnEl.innerHTML;
  btnEl.disabled = true;
  btnEl.textContent = labelPending;

  try {
    const tx = await txFactory();
    showToast("Transaction submitted! Waiting for confirmation...", "info", tx.hash);
    await tx.wait();
    showToast(successMsg, "success", tx.hash);
    await Promise.all([
      loadPublicOverview(),
      state.userAddress ? loadAccountDashboard(state.userAddress, false) : Promise.resolve()
    ]);
  } catch (err) {
    console.error("Tx error:", err);
    showToast(parseError(err), "error");
  } finally {
    btnEl.disabled = false;
    btnEl.innerHTML = origHtml;
  }
}

async function handleRegister() {
  if (!state.writeContract || state.chainId !== POLTITAN_CONFIG.CHAIN_ID) {
    const connected = await connectWallet(false, false);
    if (!connected) return;
  }

  try {
    const existing = await state.readContract.getUserDirectDashboard(state.userAddress);
    if (BigInt(existing.userId) > 0n) {
      showToast("Yeh wallet pehle se registered hai! Dashboard khol rahe hain...", "info");
      await loadAccountDashboard(state.userAddress, false);
      return;
    }
  } catch {}

  const raw = ($("regSponsorInput").value || "").trim().replace(/^#/, "") || POLTITAN_CONFIG.DEFAULT_REF_USERNAME;
  const valueWei = ethers.parseEther(POLTITAN_CONFIG.JOIN_AMOUNT_POL);

  // Supports Sponsor 0x address, numeric User ID (via userById), OR Sponsor Username
  if (raw.startsWith("0x") && ethers.isAddress(raw)) {
    await sendTx(
      $("registerBtn"),
      "Activating ID...",
      () => state.writeContract.register(ethers.getAddress(raw), { value: valueWei }),
      "Welcome to POL-TITAN! Your ID is now active."
    );
  } else if (/^\d+$/.test(raw)) {
    const sponsorAddr = await resolveUserIdentifier(raw);
    if (!sponsorAddr) {
      showToast(`Sponsor ID #${raw} nahi mila. Valid Sponsor ID ya Username dalein.`, "error");
      return;
    }
    await sendTx(
      $("registerBtn"),
      "Activating ID...",
      () => state.writeContract.register(sponsorAddr, { value: valueWei }),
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

async function handleWithdraw() {
  await sendTx(
    $("withdrawBtn"),
    "Withdrawing...",
    () => state.writeContract.withdraw(),
    "Withdrawal confirmed! POL sent to your wallet."
  );
}

async function handleClaimFailed() {
  await sendTx(
    $("claimFailedBtn"),
    "Claiming...",
    () => state.writeContract.claimFailedTransfer(),
    "Failed transfer balance recovered to your wallet!"
  );
}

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

async function handleTransferRepurchase() {
  const target = ($("trRecipientInput").value || "").trim().replace(/^#/, "");
  const amtStr = ($("trAmountInput").value || "").trim();
  if (!target) {
    showToast("Enter a recipient ID, username, or Polygon address.", "warn");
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
      () => state.writeContract.transferRepurchase(ethers.getAddress(target), amtWei),
      "Repurchase POL transferred successfully!"
    );
  } else if (/^\d+$/.test(target)) {
    const resolvedAddr = await resolveUserIdentifier(target);
    if (!resolvedAddr) {
      showToast(`Recipient ID #${target} nahi mila.`, "error");
      return;
    }
    await sendTx(
      $("transferRepBtn"),
      "Sending...",
      () => state.writeContract.transferRepurchase(resolvedAddr, amtWei),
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

async function handleClaimNft() {
  await sendTx(
    $("claimNftBtn"),
    "Claiming NFT Fund...",
    () => state.writeContract.claimNftFund(),
    "NFT Fund claimed successfully!"
  );
}

async function handleSyncAccount() {
  const maxDays = Math.max(1, Math.min(365, parseInt($("syncDaysInput").value, 10) || 30));
  await sendTx(
    $("syncAccountBtn"),
    "Syncing...",
    () => state.writeContract.syncAccountBatch(state.userAddress, maxDays),
    `Account synced up to ${maxDays} days!`
  );
}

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
// BIND EVENTS & BOOTSTRAP
// =========================================================================
function bindEvents() {
  $("tabBtnLogin").addEventListener("click", () => switchAuthTab("login"));
  $("tabBtnJoin").addEventListener("click", () => switchAuthTab("join"));
  $("autoLoginBtn").addEventListener("click", () => connectWallet(false, true));
  $("previewAccountBtn").addEventListener("click", handlePreviewAccount);
  $("registerBtn").addEventListener("click", handleRegister);
  $("authSwitchNetBtn").addEventListener("click", switchToPolygon);
  $("authCopyContractBtn").addEventListener("click", () =>
    copyText(POLTITAN_CONFIG.CONTRACT_ADDRESS, "Contract address copied!")
  );

  $("menuToggleBtn").addEventListener("click", () => toggleSideMenu());
  $("dashOpenMenuBtn").addEventListener("click", () => toggleSideMenu(true));
  $("closeDrawerBtn").addEventListener("click", () => toggleSideMenu(false));
  $("menuBackdrop").addEventListener("click", () => toggleSideMenu(false));
  $("brandHomeBtn").addEventListener("click", () => openSection("viewDashboard"));
  $("logoutBtn").addEventListener("click", logoutToGate);
  $("exitViewOnlyBtn").addEventListener("click", logoutToGate);

  document.querySelectorAll("#sideNavList .menu-item[data-view]").forEach((btn) => {
    btn.addEventListener("click", () => openSection(btn.dataset.view));
  });
  document.querySelectorAll("[data-jump]").forEach((el) => {
    el.addEventListener("click", () => openSection(el.dataset.jump));
  });

  $("connectBtn").addEventListener("click", () => {
    if (state.isViewOnly) logoutToGate();
    else openSection("viewDashboard");
  });
  $("switchNetworkBtn").addEventListener("click", switchToPolygon);
  $("refreshBtn").addEventListener("click", async () => {
    showToast("Refreshing live Polygon data...", "info");
    await loadPublicOverview();
    const target = state.isViewOnly ? state.viewingAddress : state.userAddress;
    if (target) await loadAccountDashboard(target, state.isViewOnly);
  });

  $("copyContractBtn").addEventListener("click", () =>
    copyText(POLTITAN_CONFIG.CONTRACT_ADDRESS, "Contract address copied!")
  );
  $("copyRefBtn").addEventListener("click", () =>
    copyText($("uRefLinkInput").value, "Referral link copied!")
  );
  $("teamCopyRefBtn").addEventListener("click", () =>
    copyText($("teamRefLinkInput").value, "Referral link copied!")
  );
  $("copyWalletRefBtn").addEventListener("click", () =>
    copyText($("uRefLinkInput").dataset.walletRef || $("uRefLinkInput").value, "Wallet referral link copied!")
  );
  $("teamCopyWalletRefBtn").addEventListener("click", () =>
    copyText($("uRefLinkInput").dataset.walletRef || $("teamRefLinkInput").value, "Wallet referral link copied!")
  );

  $("checkUsernameBtn").addEventListener("click", handleCheckUsername);
  $("setUsernameBtn").addEventListener("click", handleSetUsername);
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
  $("claimNftBtn").addEventListener("click", handleClaimNft);
  $("syncAccountBtn").addEventListener("click", handleSyncAccount);

  $("fillExactShortfallBtn").addEventListener("click", () => {
    if (state.creatorStatus) {
      $("crRefillInput").value = ethers.formatEther(state.creatorStatus.liveShortfallPol);
    }
  });
  $("crRefillBtn").addEventListener("click", handleCreatorRefill);
  $("crFlashoverBtn").addEventListener("click", handleCreatorFlashover);
  $("crSweepBtn").addEventListener("click", handleCreatorSweep);

  if (window.ethereum) {
    window.ethereum.on("accountsChanged", () => window.location.reload());
    window.ethereum.on("chainChanged", () => window.location.reload());
  }
}

async function boot() {
  initReferralParam();
  bindEvents();
  await loadPublicOverview();
  if (window.ethereum) {
    try {
      const accs = await window.ethereum.request({ method: "eth_accounts" });
      if (accs && accs.length > 0) {
        await connectWallet(true, false);
      }
    } catch {}
  }
}

boot();
