/* =========================================================
   POLTITAN ONLINE v2 — UI CONTROLLER & WEB3 BRIDGE (FIXED REF LINK)
   Contract: 0xa45Dc132044a85D1d5879943B65f6944Be62145f (Polygon)
   ========================================================= */

const CONTRACT_ADDRESS = "0xa45Dc132044a85D1d5879943B65f6944Be62145f";
const POLYGON_CHAIN_ID_HEX = "0x89"; // 137
const POLYGON_RPC = "https://polygon-bor-rpc.publicnode.com";

let currentWallet = null;
let isDemoMode = false;
let isViewOnlyMode = false;

// Read ?ref= from URL on load & pre-fill Joining Sponsor box
window.addEventListener("DOMContentLoaded", () => {
  const params = new URLSearchParams(window.location.search);
  const ref = params.get("ref");
  if (ref) {
    const sponsorField = document.getElementById("joinSponsorInput");
    if (sponsorField) sponsorField.value = ref;
    switchAuthTab("join");
  }
  renderTitanLevels(3);
  loadPublicContractBalance();
});

// ---------------- TOAST HELPER ----------------
function showToast(msg) {
  const el = document.getElementById("toastBox");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => el.classList.remove("show"), 3200);
}

// ---------------- AUTH TABS (LOGIN / JOINING) ----------------
window.switchAuthTab = function (tab) {
  document.getElementById("tabBtnLogin").classList.toggle("active", tab === "login");
  document.getElementById("tabBtnJoin").classList.toggle("active", tab === "join");
  document.getElementById("authPaneLogin").classList.toggle("active", tab === "login");
  document.getElementById("authPaneJoin").classList.toggle("active", tab === "join");
};

// ---------------- SIDE MENU CONTROLS ----------------
window.toggleSideMenu = function () {
  document.getElementById("sideMenu").classList.toggle("open");
  document.getElementById("menuBackdrop").classList.toggle("open");
};

window.openSection = function (viewId, navId) {
  document.querySelectorAll(".app-view").forEach(v => v.classList.remove("active"));
  document.querySelectorAll(".menu-item").forEach(m => m.classList.remove("active"));

  const targetView = document.getElementById(viewId);
  if (targetView) targetView.classList.add("active");
  const targetNav = document.getElementById(navId);
  if (targetNav) targetNav.classList.add("active");

  document.getElementById("sideMenu").classList.remove("open");
  document.getElementById("menuBackdrop").classList.remove("open");
  window.scrollTo({ top: 0, behavior: "smooth" });
};

// ---------------- WALLET CONNECTION ----------------
async function ensurePolygonNetwork() {
  if (!window.ethereum) throw new Error("MetaMask / Trust Wallet browser me kholen!");
  const chainId = await window.ethereum.request({ method: "eth_chainId" });
  if (chainId !== POLYGON_CHAIN_ID_HEX) {
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: POLYGON_CHAIN_ID_HEX }]
      });
    } catch (err) {
      if (err.code === 4902) {
        await window.ethereum.request({
          method: "wallet_addEthereumChain",
          params: [{
            chainId: POLYGON_CHAIN_ID_HEX,
            chainName: "Polygon Mainnet",
            nativeCurrency: { name: "POL", symbol: "POL", decimals: 18 },
            rpcUrls: [POLYGON_RPC],
            blockExplorerUrls: ["https://polygonscan.com/"]
          }]
        });
      } else {
        throw err;
      }
    }
  }
}

window.connectAndLogin = async function () {
  try {
    await ensurePolygonNetwork();
    const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
    if (!accounts || !accounts.length) throw new Error("No wallet account selected.");
    currentWallet = accounts[0];
    isDemoMode = false;
    isViewOnlyMode = false;

    enterAppShell({
      userId: currentWallet.slice(0, 6) + "..." + currentWallet.slice(-4),
      username: "@ConnectedUser",
      wallet: currentWallet,
      modeText: "Connected • Polygon Mainnet",
      earnedGross: 0,
      capMax: 1000,
      netClaimable: 0,
      directs: 0,
      titanLevel: 1,
      nftClaimable: 0
    });
    showToast("Wallet connected! Referral link me aapka wallet address set ho gaya hai.");
  } catch (err) {
    showToast(err.message || "Wallet connect failed");
  }
};

window.previewByIdOrWallet = function () {
  const val = (document.getElementById("previewIdInput").value || "").trim();
  if (!val) {
    showToast("Please enter a User ID or Wallet Address!");
    return;
  }
  isDemoMode = false;
  isViewOnlyMode = true;
  const isAddr = /^0x[a-fA-F0-9]{40}$/.test(val);
  enterAppShell({
    userId: isAddr ? val.slice(0, 6) + "..." + val.slice(-4) : "#" + val,
    username: isAddr ? "@PreviewWallet" : "@User_" + val,
    wallet: isAddr ? val : "0xa45Dc132044a85D1d5879943B65f6944Be62145f",
    modeText: "View-Only Mode (Read Only)",
    earnedGross: 340,
    capMax: 1000,
    netClaimable: 65,
    directs: 4,
    titanLevel: 3,
    nftClaimable: 18.5
  });
  showToast("Preview Mode opened for " + val);
};

window.enterDemoPreview = function () {
  isDemoMode = true;
  isViewOnlyMode = false;
  enterAppShell({
    userId: "#1001",
    username: "@DK_Titan",
    wallet: "0x71C8...9A4E",
    modeText: "Design Preview Mode (Sample Data)",
    earnedGross: 420,
    capMax: 1000,
    netClaimable: 85.5,
    directs: 6,
    titanLevel: 4,
    nftClaimable: 24.0
  });
  showToast("Design Preview opened — side menu (☰) check karein!");
};

function enterAppShell(data) {
  document.getElementById("authOverlay").classList.add("hidden");
  document.getElementById("appShell").classList.remove("hidden");

  const shortW = data.wallet.length > 14
    ? data.wallet.slice(0, 6) + "..." + data.wallet.slice(-4)
    : data.wallet;

  document.getElementById("hdrShortAddr").textContent = shortW;
  document.getElementById("uWalletShort").textContent = shortW;
  document.getElementById("uUserId").textContent = data.userId;
  document.getElementById("uUsername").textContent = data.username;
  document.getElementById("menuUsername").textContent = data.username;
  document.getElementById("menuUserId").textContent = "ID " + data.userId + " • Polygon";
  document.getElementById("drawerModeStrip").innerHTML = `<i class="fa-solid fa-signal"></i> ${data.modeText}`;

  document.getElementById("uEarnedGross").textContent = data.earnedGross.toFixed(2);
  document.getElementById("uCapMax").textContent = data.capMax.toFixed(2);
  const pct = Math.min(100, (data.earnedGross / Math.max(1, data.capMax)) * 100);
  document.getElementById("capProgressFill").style.width = pct + "%";

  document.getElementById("dashNetClaimable").textContent = data.netClaimable.toFixed(2) + " POL";
  document.getElementById("uDirectCount").textContent = data.directs;
  document.getElementById("uTitanLevel").textContent = "Level " + data.titanLevel;
  document.getElementById("dashNftShort").textContent = data.nftClaimable.toFixed(2) + " POL";

  document.getElementById("wGross").textContent = (data.netClaimable * 1.1).toFixed(2) + " POL";
  document.getElementById("wNet").textContent = data.netClaimable.toFixed(2) + " POL";
  document.getElementById("wTotalLifetime").textContent = data.earnedGross.toFixed(2) + " POL";
  document.getElementById("wCapRemaining").textContent = Math.max(0, data.capMax - data.earnedGross).toFixed(2) + " POL";

  document.getElementById("nftPoolBalance").textContent = "1,250.00 POL";
  document.getElementById("nftClaimableText").textContent = data.nftClaimable.toFixed(2) + " POL";

  // Use full connected 0x wallet address in referral link when available
  const isFullWallet = /^0x[a-fA-F0-9]{40}$/.test(data.wallet || "");
  const cleanRef = isFullWallet ? data.wallet : data.userId.replace("#", "");
  const refUrl = `https://poltitan.online/?ref=${encodeURIComponent(cleanRef)}`;
  document.getElementById("quickRefLink").value = refUrl;
  document.getElementById("teamRefLink").value = refUrl;
  document.getElementById("directBadgeCount").textContent = data.directs + " Directs";

  renderTitanLevels(data.titanLevel);
  renderSampleDirects(data.directs);
}

window.logoutUser = function () {
  currentWallet = null;
  document.getElementById("sideMenu").classList.remove("open");
  document.getElementById("menuBackdrop").classList.remove("open");
  document.getElementById("appShell").classList.add("hidden");
  document.getElementById("authOverlay").classList.remove("hidden");
  showToast("Logged out successfully");
};

// ---------------- PUBLIC ON-CHAIN CONTRACT BALANCE ----------------
async function loadPublicContractBalance() {
  try {
    const provider = new ethers.providers.JsonRpcProvider(POLYGON_RPC);
    const bal = await provider.getBalance(CONTRACT_ADDRESS);
    const formatted = parseFloat(ethers.utils.formatEther(bal)).toFixed(2) + " POL";
    const el = document.getElementById("ovContractBal");
    if (el) el.textContent = formatted;
  } catch (e) {}
}

// ---------------- PLAN ACTION HOOKS (WIRE TO YOUR EXACT app.js) ----------------
window.handleNewJoining = async function () {
  const sponsor = (document.getElementById("joinSponsorInput").value || "").trim();
  const username = (document.getElementById("joinUsernameInput").value || "").trim();
  if (!sponsor || !username) {
    showToast("Sponsor ID aur Username dono bharna zaroori hai!");
    return;
  }
  showToast("Joining UI ready! Apna exact config.js/app.js ABI link karte hi 200 POL tx trigger hoga.");
};

window.handleReTopup = function () {
  const amt = document.getElementById("retopupAmountInput").value;
  showToast(`Re-Topup (${amt} POL) hook ready — live ABI connect karna baaki hai.`);
};

window.handleUpdateUsername = function () {
  const u = (document.getElementById("updateUsernameInput").value || "").trim();
  if (!u) return showToast("New username type karein.");
  showToast(`Username "${u}" update hook ready.`);
};

window.handleWithdraw = function () {
  showToast("Withdraw hook ready — live app.js function se link hoga.");
};

window.handleClaimNft = function () {
  showToast("NFT Pool claim hook ready — live app.js function se link hoga.");
};

window.handleCreatorRefill = function () {
  showToast("Creator Vault refill hook ready — creator wallet se link hoga.");
};

window.refreshAllData = function () {
  loadPublicContractBalance();
  showToast("Dashboard refreshed!");
};

// ---------------- UI RENDERERS ----------------
function renderTitanLevels(activeLvl) {
  const grid = document.getElementById("titanLevelsList");
  if (!grid) return;
  let html = "";
  for (let i = 1; i <= 10; i++) {
    const unlocked = i <= activeLvl;
    html += `
      <div class="level-tile ${unlocked ? "unlocked" : ""}">
        <div class="lt-top">
          <span>Level ${i}</span>
          <span style="color:${unlocked ? "var(--emerald)" : "var(--text-muted)"}">
            ${unlocked ? '<i class="fa-solid fa-check-circle"></i> Open' : '<i class="fa-solid fa-lock"></i> Locked'}
          </span>
        </div>
        <div class="lt-sub">50-Day Titan Matrix Slot</div>
      </div>`;
  }
  grid.innerHTML = html;
}

function renderSampleDirects(count) {
  const tbody = document.getElementById("directsTableBody");
  if (!tbody) return;
  if (!count) {
    tbody.innerHTML = `<tr><td colspan="4" class="empty-cell">No direct partners yet.</td></tr>`;
    return;
  }
  let rows = "";
  for (let i = 1; i <= Math.min(count, 5); i++) {
    rows += `
      <tr>
        <td>#${1010 + i}</td>
        <td>@partner_${i}</td>
        <td>0x9${i}A4...3F${i}B</td>
        <td style="color:var(--emerald);font-weight:700;">Active</td>
      </tr>`;
  }
  tbody.innerHTML = rows;
}

// ---------------- COPY & SHARE HELPERS ----------------
window.copyText = function (text, msg) {
  navigator.clipboard.writeText(text).then(() => showToast(msg || "Copied!")).catch(() => showToast("Copy failed"));
};

window.copyInput = function (inputId, msg) {
  const el = document.getElementById(inputId);
  if (el) copyText(el.value, msg);
};

window.shareOnWhatsApp = function () {
  const link = document.getElementById("teamRefLink").value;
  const text = encodeURIComponent(`Join PolTitan Online on Polygon (200 POL Entry, 5x Cap): ${link}`);
  window.open(`https://wa.me/?text=${text}`, "_blank");
};
