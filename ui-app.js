// POLTITAN v6.2 — Security-Hardened Mainnet Controller — Live Mainnet dApp Controller
// Strict Wallet-Only Login (No View-Only / Preview Mode), Hidden Total Users,
// Pure English Default + 10-Language Translator, Today's 1 Titan = POL Rate, Daily Level Tree
import { POLTITAN_CONFIG, POLTITAN_ABI, POLTITAN_VIEWER_ABI } from "./config.js?v=6.3.0";

let ethers = window.ethers || null;
const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000";
const PINNED_CONTRACT_ADDRESS = "0x884F05CFd7e68AA7347F3d3954Db24353A629D62";
const PINNED_VIEWER_ADDRESS = "0x3Ed193Df50214BC9Bc4FBDd1f3148f2DFA98C954";
const ETHERS_FALLBACK_URLS = [
  "https://cdn.jsdelivr.net/npm/ethers@6.13.4/dist/ethers.umd.min.js",
  "https://unpkg.com/ethers@6.13.4/dist/ethers.umd.min.js"
];
const ARCHIVE_RPC_URLS = [
  "https://polygon-bor-rpc.publicnode.com",
  "https://polygon.drpc.org",
  "https://1rpc.io/matic",
  "https://polygon.llamarpc.com"
];

let ethersLoadPromise = null;

function loadExternalScript(src) {
  return new Promise((resolve) => {
    const s = document.createElement("script");
    s.src = src;
    s.crossOrigin = "anonymous";
    s.async = true;
    s.onload = () => resolve(Boolean(window.ethers));
    s.onerror = () => resolve(false);
    document.head.appendChild(s);
  });
}

async function ensureEthersLoaded() {
  if (window.ethers) {
    ethers = window.ethers;
    return true;
  }
  if (!ethersLoadPromise) {
    ethersLoadPromise = (async () => {
      for (const url of ETHERS_FALLBACK_URLS) {
        const ok = await loadExternalScript(url);
        if (ok && window.ethers) {
          ethers = window.ethers;
          return true;
        }
      }
      return false;
    })();
  }
  const loaded = await ethersLoadPromise;
  if (loaded && window.ethers) ethers = window.ethers;
  return loaded;
}

function escapeHtml(val) {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeTxHash(hash) {
  return typeof hash === "string" && /^0x[a-fA-F0-9]{64}$/.test(hash) ? hash : null;
}

function safeAddr(addr) {
  return typeof addr === "string" && /^0x[a-fA-F0-9]{40}$/.test(addr) ? addr : "";
}

function isContractAddressVerified() {
  const cfg = (POLTITAN_CONFIG.CONTRACT_ADDRESS || "").trim().toLowerCase();
  const vcfg = (POLTITAN_CONFIG.VIEWER_ADDRESS || "").trim().toLowerCase();
  return cfg === PINNED_CONTRACT_ADDRESS.toLowerCase() && vcfg === PINNED_VIEWER_ADDRESS.toLowerCase();
}

function assertContractIntegrity() {
  if (!isContractAddressVerified()) {
    showToast("Security Alert: Contract address mismatch detected. Transactions blocked.", "error");
    return false;
  }
  return true;
}

function withTimeout(promise, ms = 9000) {
  let timerId = null;
  const timeoutPromise = new Promise((_, reject) => {
    timerId = setTimeout(() => reject(new Error("Request timed out")), ms);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => {
    if (timerId) clearTimeout(timerId);
  });
}

async function fetchJsonWithTimeout(url, timeoutMs = 8000) {
  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  let timerId = null;
  if (controller) {
    timerId = setTimeout(() => {
      try { controller.abort(); } catch {}
    }, timeoutMs);
  }
  try {
    const res = await fetch(url, controller ? { signal: controller.signal } : undefined);
    if (!res || !res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    if (timerId) clearTimeout(timerId);
  }
}
const I18N = {"en": {"rpc_connecting": "Connecting RPC...", "rpc_live": "Live · Polygon", "rpc_live_full": "Live · Polygon RPC", "rpc_busy": "RPC Busy", "rpc_offline": "RPC Offline", "day_label": "Day", "mobile_wallet_warn": "Please open poltitan.online inside MetaMask, Trust Wallet, or TokenPocket decentralized application DApp Browser.", "wrong_net_auth": "Wrong Network! Please switch to Polygon Mainnet.", "btn_switch": "Switch", "btn_switch_network": "Switch Network", "tab_login": "Login", "tab_join": "New Joining", "btn_auto_login": "Automatic Wallet Login", "lbl_activation_pkg": "Activation Package", "lbl_cap_badge": "6x Cap = 1,200 POL", "lbl_wallet": "Wallet", "lbl_balance": "Balance", "not_connected": "Not Connected", "lbl_sponsor_input": "Sponsor ID, Username, or Wallet (0x...)", "ph_sponsor_input": "Enter Sponsor ID, Username, or 0x...", "btn_register_activate": "Register & Activate (200 POL)", "join_hint": "After registration, you can set your permanent 1-time Custom Username from the Dashboard.", "wrong_net_top": "Wrong Network. Switch to Polygon Mainnet.", "solvency_banner": "Solvency Firewall Active — Live Shortfall:", "nav_grp_account": "Account", "nav_dashboard": "Dashboard", "nav_level_tree": "Daily Level Tree", "nav_withdraw": "Withdraw & Earnings", "nav_retopup": "Re-Topup", "nav_grp_team": "Team & Pools", "nav_direct_team": "Direct Team & Referral", "nav_nft_pool": "POL-TITAN NFT", "nav_grp_protocol": "Protocol", "nav_creator": "Creator Vault Controls", "nav_grp_lang": "Language", "nav_logout": "Logout / Switch Account", "status_active": "Active", "status_inactive": "Capped / Inactive", "lbl_sponsor": "Sponsor", "lbl_cap_progress": "6x Earning Cap", "lbl_remaining_cap": "Remaining Cap", "lbl_utc_cutoff": "UTC Cutoff", "btn_withdraw": "Withdraw", "btn_retopup": "Re-Topup", "titan_rate_title": "Today's 1 Titan Value", "titan_rate_live": "Live Daily Rate", "titan_rate_pool": "Daily Pool:", "titan_rate_active": "Active Titans:", "hdr_failed_transfer": "Recoverable Failed Transfer", "desc_failed_transfer": "Your previous failed transfer balance is safely stored in the contract. Claim it below.", "btn_claim_failed": "Claim Failed Transfer", "hdr_custom_username": "Set 1-Time Custom Username", "badge_permanent": "Permanent", "desc_custom_username": "4–20 letters/numbers with no spaces. Once saved, it becomes your permanent referral username.", "ph_new_username": "e.g. titanuser01", "btn_check": "Check", "btn_save_username": "Save Username Permanently", "kpi_net_withdraw": "Net Withdraw", "kpi_gross": "Gross:", "kpi_directs": "Direct Partners", "kpi_tap_team": "Tap for team list", "kpi_active_titans": "My Active Titans", "kpi_q_uq": "Qualified / Unqualified", "kpi_repurchase": "Repurchase Bal", "kpi_retopup_transfer": "Re-topup / Transfer", "hdr_live_earnings": "Live Earning Balances", "lbl_hold_bal": "Hold Balance", "lbl_pending_daily": "Live Pending Daily", "lbl_pending_royalty": "Pending Royalty", "hdr_your_ref_link": "Your Referral Link", "badge_live_link": "Live Link", "btn_copy": "Copy", "btn_copy_0x_link": "Copy 0x Address Link", "hdr_daily_level_tree": "Daily Level Tree & Titan Genealogy", "btn_scan_tree": "Scan / Refresh Tree", "desc_level_tree": "Track every ID across your genealogy levels (L1–L11), active status, total Titans, and payment progress (50-day cycle).", "lt_my_titans": "My Active Titans", "lt_today_rate": "Today's 1 Titan", "lt_genealogy_ids": "Genealogy IDs", "lt_active_ids": "Active IDs", "lt_filter_all": "All Levels", "lt_level_prefix": "Level", "lt_directs_tag": "Directs", "lt_titans_tag": "Titans", "lt_th_id": "ID / User", "lt_th_status": "Status", "lt_th_days": "Days Paid (50d)", "lt_no_ids": "No IDs found in this level yet.", "lt_scanning": "Scanning genealogy levels on Polygon...", "lt_qualified": "Qualified", "lt_unqualified": "Unqualified", "lt_direct_role": "Direct L1", "lt_days_suffix": "/ 50 Days", "lt_active_window": "Active (50d)", "lt_completed": "50 / 50 Done", "hdr_withdraw_summary": "Withdraw & Payout Summary", "lbl_withdrawable_gross": "Withdrawable Gross", "lbl_net_to_wallet": "Net to Wallet", "btn_withdraw_avail": "Withdraw Available POL", "hdr_batch_sync": "Batch Sync Account", "badge_gas_opt": "50+ Days Due", "desc_batch_sync": "You have pending income and have not withdrawn or synced for 50+ days. Sync once to settle your pending daily payouts.", "btn_sync_days": "Sync Days", "hdr_flex_retopup": "Flexible Re-Topup", "badge_expand_cap": "Expand 6x Cap", "lbl_avail_rep": "Available Repurchase Balance:", "lbl_total_retopup": "Total Re-Topup Amount (POL)", "lbl_use_rep": "Use Repurchase Balance (POL)", "btn_use_max": "Use Max", "lbl_from_rep": "From Repurchase", "lbl_fresh_pol": "Fresh Wallet POL", "btn_confirm_retopup": "Confirm Re-Topup", "hdr_transfer_rep": "Transfer Repurchase POL", "lbl_recipient": "Recipient ID, Username, or Address (0x...)", "ph_recipient": "ID, Username, or 0x... wallet address", "lbl_amount_pol": "Amount (POL)", "btn_max": "Max", "btn_transfer_rep": "Transfer Repurchase POL", "hdr_share_ref": "Share Your Referral Link", "hdr_direct_referrals": "Direct Referrals", "lbl_directs": "Directs", "th_wallet": "Wallet Address", "th_actions": "Explorer", "empty_directs": "No direct referrals yet. Share your referral link to build your team.", "hdr_nft_pool": "POL-TITAN NFT", "lbl_unlock_cd": "Unlock Countdown", "lbl_next_utc": "Next UTC Cutoff", "lbl_tracked_liab": "Tracked Liabilities", "lbl_royalty_achievers": "Royalty Achievers", "lbl_total_rep_pool": "Total Repurchase Pool", "hdr_creator_vault": "Creator Solvency & Vault Status", "lbl_live_shortfall": "Live Shortfall", "lbl_alert_active": "Alert Active", "lbl_contract_cash": "Contract Cash Balance", "lbl_est_outflow": "Est. Daily Outflow", "lbl_est_runway": "Est. Runway", "lbl_work_restarted": "Work Restarted After Sweep", "lbl_total_refilled": "Total Creator Refilled", "lbl_total_swept": "Total Swept Historical", "lbl_total_autorec": "Total Auto-Recovered", "lbl_sweep_count": "Sweep Count", "lbl_next_sweep": "Next 90-Day Sweep", "hdr_refill_shortfall": "Refill Shortfall", "btn_fill_exact": "Fill Exact Shortfall", "btn_refill": "Refill", "hdr_flashover": "Collect Capped Flashover", "lbl_flashover_addrs": "Capped Wallet Addresses (comma or newline separated)", "btn_collect_flashover": "Collect Flashover", "hdr_sweep": "90-Day Inactivity Sweep", "desc_sweep": "Enabled only after 90 continuous days of protocol inactivity.", "btn_exec_sweep": "Execute 90-Day Sweep", "toast_returned_login": "Returned to Login screen.", "toast_wallet_not_reg": "This wallet is not registered in POL-TITAN yet.", "toast_wallet_connected_join": "Wallet connected! Complete activation with 200 POL to join.", "toast_already_reg": "This wallet is already registered! Opening Dashboard...", "toast_sync_failed": "Failed to sync account data. Check your Polygon RPC.", "toast_connect_first": "Please connect your wallet on Polygon Mainnet first.", "toast_copied_contract": "Contract address copied!", "toast_copied_ref": "Referral link copied!", "toast_copied_wallet_ref": "Wallet referral link copied!", "toast_refreshing": "Refreshing live Polygon data...", "toast_sponsor_not_found": "Sponsor ID not found. Please enter a valid Sponsor ID or Username.", "toast_recipient_not_found": "Recipient ID not found. Please verify and try again.", "auth_today_titan": "Today's 1 TITAN", "lbl_user_id": "User ID", "nft_card_series": "POL-TITAN NFT", "nft_card_owner_lbl": "NFT OWNER", "nft_live_value_lbl": "Live NFT Value", "nft_live_tag": "LIVE POL", "btn_sell_nft": "Sell NFT", "btn_nft_sold": "NFT Sold", "btn_nft_history": "NFT History", "hdr_nft_history": "NFT Value & Sale History", "tab_nft_credits": "POL Added History", "tab_nft_sale": "Sale Details", "nft_th_datetime": "Date & Time", "nft_th_added": "POL Added", "nft_th_total": "Total Value", "nft_no_credits": "No POL additions recorded for this NFT yet. Credits will appear here automatically with date and time as POL is added.", "nft_sale_receipt_title": "NFT Sale Completed", "nft_sale_not_sold": "This NFT has not been sold yet. Once eligible and unlocked, tap Sell NFT to claim your live POL value.", "nft_sale_status_lbl": "Sale Status", "nft_sale_amount_lbl": "Sold Value", "nft_sale_time_lbl": "Sale Date & Time", "nft_sale_tx_lbl": "Transaction", "nav_genealogy": "Genealogy Tree", "hdr_genealogy": "Interactive Genealogy Tree", "desc_genealogy": "Tap any User ID to view their details and open their genealogy tree. Use Back to return step-by-step.", "btn_back": "Back", "btn_my_tree": "My Tree", "gen_root_badge": "Level 0 • Root", "gen_total_team": "Tree IDs", "gen_active_only": "Active Only", "gen_open_tree": "Open Tree →", "gen_loading": "Loading genealogy tree from Polygon...", "gen_empty_branch": "No downline IDs under this account yet.", "btn_refresh_hist": "Refresh", "hist_loading": "Syncing on-chain history from Polygon...", "hist_lbl_total_direct_inc": "Total Direct Income", "hist_lbl_entries": "Records", "hist_lbl_total_directs": "Total Direct IDs", "hist_lbl_active_directs": "Active Direct IDs", "hist_lbl_total_withdrawn": "Total Withdrawn", "hist_lbl_total_retopup": "Total Re-Topup", "hist_th_source": "From / Details", "hist_th_type": "Type", "hist_th_amount": "Amount", "hist_th_tx": "Tx", "hist_th_cap": "6x Cap", "hist_th_split": "Repurchase / Fresh", "hist_empty_direct_inc": "No direct income records found yet.", "hist_empty_direct_ids": "No direct IDs registered under your referral yet.", "hist_empty_withdraw": "No withdrawal transactions found yet.", "hist_empty_retopup": "No re-topup transactions found yet.", "nft_user_id_lbl": "NFT User ID", "nft_value_lbl": "NFT Value", "btn_sale_big": "SALE", "btn_sold_big": "SOLD", "btn_pol_sale_history": "POL Credit History & Sale Details", "nft_pass_title": "POL-TITAN NFT", "nft_verified_chain": "VERIFIED ON POLYGON", "toast_nft_not_eligible": "Your NFT is not eligible for SALE yet.", "toast_nft_locked": "NFT is in unlock countdown. SALE will open once the countdown completes.", "toast_nft_zero_val": "No claimable POL value available to sell right now.", "nav_royalty": "Royalty Income", "hdr_royalty_income": "Royalty Income", "desc_royalty_income": "Track your live pending royalty rewards and global royalty pool status. Pending royalty is settled automatically when you withdraw.", "btn_history": "History", "btn_direct_inc_history": "Direct Income History", "btn_direct_ids_history": "Direct IDs History", "btn_royalty_history": "Royalty History", "btn_withdraw_history": "Withdrawals History", "btn_retopup_history": "Re-Topup History", "btn_transfer_history": "ID-to-ID Transfer History", "hist_lbl_total_transferred": "Total Transferred", "hist_lbl_total_royalty": "Current Pending Royalty", "hist_th_recipient": "Recipient ID", "hist_empty_transfer": "No ID-to-ID repurchase fund transfers found yet.", "hist_empty_royalty": "No royalty income entries recorded yet. Royalty credits will appear here with date and time.", "lt_col_level": "Level", "lt_col_total_ids": "Total IDs", "lt_col_active_ids": "Active IDs", "lt_col_balance_days": "50d Balance", "btn_click_here": "Click Here", "lt_total_row": "Total (L2–L11)", "ld_back_levels": "Back to Levels", "ld_open_genealogy": "Open in Genealogy", "ld_th_titans": "Total Titans", "ld_th_start_end": "Start / End Date", "ld_th_balance": "Balance Days", "ld_days_left": "Days Left", "ld_active_green_note": "Green highlighted cards indicate Active IDs in Genealogy.", "ld_mode_all": "All IDs", "ld_mode_active": "Active IDs", "ld_mode_balance": "50-Day Balance Schedule", "gen_view_visual": "Visual Tree", "gen_view_levels": "All Levels (L1–L11)", "gen_swipe_hint": "Swipe to explore • Tap any ID for details & tree", "gen_you_label": "YOU", "gen_no_directs_visual": "No direct partners under this ID yet.", "nav_repurchase": "Repurchase", "kpi_tap_repurchase": "Tap for Repurchase & Transfer", "hdr_retopup_details": "Re-Topup & Cap Details", "lbl_cur_max_cap": "Current 6x Max Cap", "lbl_total_earned_gross": "Total Earned (Gross)", "lbl_min_retopup": "Minimum Re-Topup", "hdr_repurchase_details": "Repurchase Fund Details", "desc_repurchase_details": "Use your Repurchase POL for flexible Re-Topup or transfer it ID-to-ID to any registered POLTITAN member.", "lbl_rep_avail_short": "Available Repurchase", "lbl_rep_used_retopup": "Used in Re-Topup", "btn_use_in_retopup": "Use Balance in Re-Topup →", "btn_repurchase_history": "Repurchase Fund History", "hist_empty_repurchase": "No repurchase fund credits or usage recorded yet.", "lp_nav_plan": "Plan", "lp_nav_how": "How It Works", "lp_nav_terms": "Terms", "lp_btn_website": "Website", "lp_hero_badge": "Verified Smart Contract · Polygon Mainnet", "lp_hero_title_1": "Decentralized", "lp_hero_title_2": "Polygon Income Protocol", "lp_hero_sub": "Start with 200 POL on Polygon PoS. Unlock a 6x Earning Cap (1,200 POL), automated Daily Titan distributions across Levels L2–L11, Royalty Pool rewards, and the POL-TITAN NFT — 100% transparent on-chain.", "lp_stat_titan": "Today's 1 TITAN", "lp_stat_daily_pool": "Live Daily Pool", "lp_stat_nft_pool": "NFT Reward Pool", "lp_sec_plan_tag": "COMPLETE PROTOCOL PLAN", "lp_sec_plan_title": "How POLTITAN Income Streams Work", "lp_sec_how_tag": "QUICK START GUIDE", "lp_sec_how_title": "Join in 4 Simple On-Chain Steps", "lp_sec_terms_tag": "TRANSPARENCY & GOVERNANCE", "lp_sec_terms_title": "Terms & Conditions", "lp_cta_title": "Ready to Launch Your POLTITAN Journey?", "lp_cta_sub": "Connect your Polygon wallet directly from MetaMask, Trust Wallet, or TokenPocket to login or activate your 200 POL account.", "lbl_joined_on": "Joined On", "toast_sponsor_required": "Please enter a Sponsor ID, Username, or Wallet address.", "btn_copied": "Copied", "nft_sale_confirm": "Confirm NFT SALE for {amt} POL? This is a 1-time permanent claim.", "sponsor_checking": "Checking Sponsor ID on Polygon...", "sponsor_verified": "Verified Sponsor", "sponsor_invalid": "Sponsor ID not found. Please enter a valid Sponsor ID, Username, or Wallet.", "sponsor_not_reg_wallet": "This wallet address is not registered in POL-TITAN.", "nav_total_team": "Total Team (Level-Wise)", "kpi_total_team": "Total Team", "kpi_tap_levels": "Level Details", "kpi_nft_pass": "POL-TITAN NFT", "kpi_tap_nft": "Tap for NFT & Sale", "hdr_total_team": "Total Team & Active Details", "desc_total_team": "View your complete level-wise team (L1–L11) and active team members. Tap any level or member to view full details.", "tt_active_team": "Active Team", "tt_col_total": "Total Team", "tt_col_active": "Active Team", "tt_col_details": "Details", "tt_total_all_row": "Total (L1–L11)", "tt_view_btn": "View →", "hdr_active_team_list": "Active Team Members (L1–L11)", "tt_no_active": "No active team members found yet.", "nav_my_titans": "My Titans (Level-Wise)", "dash_this_id_titans": "This ID's Titans", "dash_level_wise_link": "Level-Wise →", "kpi_my_titans_built": "My Total Titans", "hdr_my_titans_page": "My Titans — Level-Wise", "desc_my_titans_page": "Track exact Titans earned from each level (L2–L11), unlocked level status, and estimated daily POL value.", "tb_total_built_lbl": "Total Titans Built (This ID)", "tb_est_daily_lbl": "Est. Daily Earning", "tb_earning_titans": "Earning Daily POL", "tb_locked_flashover": "Locked Level", "tb_unlocked_lvls": "Unlocked Levels", "tb_active_l2_l11": "Active IDs (L2–L11)", "tb_unlock_progress_lbl": "Level Unlock Progress (L2–L11)", "tb_unlock_rule_note": "2 Directs unlock L2, 3 unlock L3 … 11 Directs unlock all 10 Titan levels (L2–L11).", "tb_level_breakdown_hdr": "Level-Wise Titans (L2 – L11)", "tb_tap_level_hint": "Tap level for IDs", "tb_unlocked": "Unlocked", "tb_locked": "Locked", "tb_all_unlocked": "All L2–L11 Unlocked!", "tb_next_utc": "Next UTC", "ld_not_active": "Not Active", "ld_no_active_cycle": "No active Titan IDs in this level yet.", "ld_starts_tomorrow": "Starts Next UTC", "hdr_confirm_nft_sale": "Confirm NFT Sale", "desc_confirm_nft_sale": "Are you sure you want to sell your POL-TITAN NFT? This is a 1-time permanent sale. Tap Confirm (OK) to continue to your wallet.", "btn_cancel": "Cancel", "btn_confirm_ok": "Confirm (OK)", "gen_tap_details_tip": "Tap ID for details", "ph_gen_search": "Search Member ID, Username, or 0x...", "btn_search": "Search", "btn_open_member_tree": "Open Member Tree", "toast_member_not_found": "Member ID not found. Please enter a valid ID, Username, or Wallet.", "toast_copied_wallet": "Wallet address copied!", "gen_view_details": "View Details"}, "hi": {"rpc_connecting": "RPC जुड़ रहा है...", "rpc_live": "लाइव · पॉलीगन", "rpc_live_full": "लाइव · पॉलीगन RPC", "rpc_busy": "RPC व्यस्त", "rpc_offline": "RPC ऑफ़लाइन", "day_label": "दिन", "mobile_wallet_warn": "कृपया poltitan.online को MetaMask, Trust Wallet या TokenPocket decentralized application DApp Browser में खोलें।", "wrong_net_auth": "गलत नेटवर्क! कृपया Polygon Mainnet चुनें।", "btn_switch": "बदलें", "btn_switch_network": "नेटवर्क बदलें", "tab_login": "लॉगिन", "tab_join": "नई जॉइनिंग", "btn_auto_login": "ऑटोमैटिक वॉलेट लॉगिन", "lbl_activation_pkg": "एक्टिवेशन पैकेज", "lbl_cap_badge": "6x कैप = 1,200 POL", "lbl_wallet": "वॉलेट", "lbl_balance": "बैलेंस", "not_connected": "कनेक्ट नहीं है", "lbl_sponsor_input": "स्पॉन्सर ID, यूज़रनेम या वॉलेट (0x...)", "ph_sponsor_input": "स्पॉन्सर ID, यूज़रनेम या 0x... दर्ज करें", "btn_register_activate": "रजिस्टर और एक्टिवेट करें (200 POL)", "join_hint": "रजिस्ट्रेशन के बाद आप डैशबोर्ड से अपना स्थायी कस्टम यूज़रनेम सेट कर सकते हैं।", "wrong_net_top": "गलत नेटवर्क। कृपया Polygon Mainnet पर स्विच करें।", "solvency_banner": "सॉल्वेंसी फ़ायरवॉल सक्रिय — लाइव शॉर्टफ़ॉल:", "nav_grp_account": "अकाउंट", "nav_dashboard": "डैशबोर्ड", "nav_level_tree": "डेली लेवल ट्री", "nav_withdraw": "विड्रॉल और कमाई", "nav_retopup": "री-टॉपअप", "nav_grp_team": "टीम और पूल", "nav_direct_team": "डायरेक्ट टीम और रेफ़रल", "nav_nft_pool": "POL-TITAN NFT", "nav_grp_protocol": "प्रोटोकॉल", "nav_creator": "क्रिएटर वॉल्ट कंट्रोल", "nav_grp_lang": "भाषा", "nav_logout": "लॉगआउट / अकाउंट बदलें", "status_active": "सक्रिय", "status_inactive": "कैप्ड / निष्क्रिय", "lbl_sponsor": "स्पॉन्सर", "lbl_cap_progress": "6x अर्निंग कैप", "lbl_remaining_cap": "शेष कैप", "lbl_utc_cutoff": "UTC कटऑफ़", "btn_withdraw": "विड्रॉ करें", "btn_retopup": "री-टॉपअप", "titan_rate_title": "आज का 1 टाइटन मूल्य", "titan_rate_live": "लाइव डेली रेट", "titan_rate_pool": "डेली पूल:", "titan_rate_active": "सक्रिय टाइटन्स:", "hdr_failed_transfer": "रिकवरेबल फ़ेल्ड ट्रांसफ़र", "desc_failed_transfer": "आपका पिछला फ़ेल्ड ट्रांसफ़र बैलेंस कॉन्ट्रैक्ट में सुरक्षित है। नीचे से क्लेम करें।", "btn_claim_failed": "फ़ेल्ड ट्रांसफ़र क्लेम करें", "hdr_custom_username": "कस्टम यूज़रनेम सेट करें (1 बार)", "badge_permanent": "स्थायी", "desc_custom_username": "4–20 अक्षर/अंक (बिना स्पेस)। एक बार सेव होने पर यही आपका स्थायी रेफ़रल यूज़रनेम होगा।", "ph_new_username": "जैसे titanuser01", "btn_check": "जांचें", "btn_save_username": "यूज़रनेम स्थायी रूप से सेव करें", "kpi_net_withdraw": "नेट विड्रॉल", "kpi_gross": "ग्रॉस:", "kpi_directs": "डायरेक्ट पार्टनर्स", "kpi_tap_team": "टीम सूची देखें", "kpi_active_titans": "मेरे सक्रिय टाइटन्स", "kpi_q_uq": "क्वालिफाइड / अनक्वालिफाइड", "kpi_repurchase": "रीपरचेज़ बैलेंस", "kpi_retopup_transfer": "री-टॉपअप / ट्रांसफ़र", "hdr_live_earnings": "लाइव अर्निंग बैलेंस", "lbl_hold_bal": "होल्ड बैलेंस", "lbl_pending_daily": "लाइव पेंडिंग डेली", "lbl_pending_royalty": "पेंडिंग रॉयल्टी", "hdr_your_ref_link": "आपका रेफ़रल लिंक", "badge_live_link": "लाइव लिंक", "btn_copy": "कॉपी", "btn_copy_0x_link": "0x एड्रेस लिंक कॉपी करें", "hdr_daily_level_tree": "डेली लेवल ट्री और टाइटन जीनियोलॉजी", "btn_scan_tree": "ट्री स्कैन / रिफ्रेश करें", "desc_level_tree": "अपनी जीनियोलॉजी के हर लेवल (L1–L11) में आए सभी ID, एक्टिव स्टेटस, टाइटन्स और भुगतान के दिन (50-दिन चक्र) देखें।", "lt_my_titans": "मेरे सक्रिय टाइटन्स", "lt_today_rate": "आज का 1 टाइटन", "lt_genealogy_ids": "जीनियोलॉजी IDs", "lt_active_ids": "सक्रिय IDs", "lt_filter_all": "सभी लेवल", "lt_level_prefix": "लेवल", "lt_directs_tag": "डायरेक्ट", "lt_titans_tag": "टाइटन्स", "lt_th_id": "ID / यूज़र", "lt_th_status": "स्थिति", "lt_th_days": "भुगतान दिन (50d)", "lt_no_ids": "इस लेवल में अभी कोई ID नहीं है।", "lt_scanning": "पॉलीगन पर जीनियोलॉजी लेवल स्कैन हो रहे हैं...", "lt_qualified": "क्वालिफाइड", "lt_unqualified": "अनक्वालिफाइड", "lt_direct_role": "डायरेक्ट L1", "lt_days_suffix": "/ 50 दिन", "lt_active_window": "सक्रिय (50d)", "lt_completed": "50 / 50 पूर्ण", "hdr_withdraw_summary": "विड्रॉल और पेआउट सारांश", "lbl_withdrawable_gross": "विड्रॉएबल ग्रॉस", "lbl_net_to_wallet": "वॉलेट में नेट", "btn_withdraw_avail": "उपलब्ध POL विड्रॉ करें", "hdr_batch_sync": "बैच सिंक अकाउंट", "badge_gas_opt": "50+ दिन पूर्ण", "desc_batch_sync": "आपकी पेंडिंग कमाई बनी है और आपने 50+ दिनों से विड्रॉ या सिंक नहीं किया है। अपना पेआउट सेटल करने के लिए एक बार सिंक करें।", "btn_sync_days": "दिन सिंक करें", "hdr_flex_retopup": "फ़्लेक्सिबल री-टॉपअप", "badge_expand_cap": "6x कैप बढ़ाएँ", "lbl_avail_rep": "उपलब्ध रीपरचेज़ बैलेंस:", "lbl_total_retopup": "कुल री-टॉपअप राशि (POL)", "lbl_use_rep": "रीपरचेज़ बैलेंस उपयोग करें (POL)", "btn_use_max": "अधिकतम उपयोग", "lbl_from_rep": "रीपरचेज़ से", "lbl_fresh_pol": "नया वॉलेट POL", "btn_confirm_retopup": "री-टॉपअप कन्फ़र्म करें", "hdr_transfer_rep": "रीपरचेज़ POL ट्रांसफ़र करें", "lbl_recipient": "प्राप्तकर्ता ID, यूज़रनेम या एड्रेस (0x...)", "ph_recipient": "ID, यूज़रनेम या 0x... एड्रेस", "lbl_amount_pol": "राशि (POL)", "btn_max": "अधिकतम", "btn_transfer_rep": "रीपरचेज़ POL भेजें", "hdr_share_ref": "अपना रेफ़रल लिंक शेयर करें", "hdr_direct_referrals": "डायरेक्ट रेफ़रल", "lbl_directs": "डायरेक्ट", "th_wallet": "वॉलेट एड्रेस", "th_actions": "एक्सप्लोरर", "empty_directs": "अभी कोई डायरेक्ट रेफ़रल नहीं है।", "hdr_nft_pool": "POL-TITAN NFT", "lbl_unlock_cd": "अनलॉक काउंटडाउन", "lbl_next_utc": "अगला UTC कटऑफ़", "lbl_tracked_liab": "ट्रैक्ड देनदारियाँ", "lbl_royalty_achievers": "रॉयल्टी अचीवर्स", "lbl_total_rep_pool": "कुल रीपरचेज़ पूल", "hdr_creator_vault": "क्रिएटर सॉल्वेंसी और वॉल्ट स्थिति", "lbl_live_shortfall": "लाइव शॉर्टफ़ॉल", "lbl_alert_active": "अलर्ट सक्रिय", "lbl_contract_cash": "कॉन्ट्रैक्ट कैश बैलेंस", "lbl_est_outflow": "अनुमानित दैनिक आउटफ़्लो", "lbl_est_runway": "अनुमानित रनवे", "lbl_work_restarted": "स्वीप के बाद कार्य पुनः शुरू", "lbl_total_refilled": "कुल क्रिएटर रीफ़िल", "lbl_total_swept": "कुल स्वीप इतिहास", "lbl_total_autorec": "कुल ऑटो-रिकवर", "lbl_sweep_count": "स्वीप संख्या", "lbl_next_sweep": "अगला 90-दिन स्वीप", "hdr_refill_shortfall": "शॉर्टफ़ॉल रीफ़िल करें", "btn_fill_exact": "सटीक शॉर्टफ़ॉल भरें", "btn_refill": "रीफ़िल", "hdr_flashover": "कैप्ड फ़्लैशओवर कलेक्ट करें", "lbl_flashover_addrs": "कैप्ड वॉलेट एड्रेस (कॉमा या नई लाइन से अलग)", "btn_collect_flashover": "फ़्लैशओवर कलेक्ट करें", "hdr_sweep": "90-दिन निष्क्रियता स्वीप", "desc_sweep": "लगातार 90 दिन प्रोटोकॉल निष्क्रिय रहने पर ही सक्षम होगा।", "btn_exec_sweep": "90-दिन स्वीप चलाएँ", "toast_returned_login": "लॉगिन स्क्रीन पर वापस आ गए।", "toast_wallet_not_reg": "यह वॉलेट अभी POL-TITAN में रजिस्टर्ड नहीं है।", "toast_wallet_connected_join": "वॉलेट जुड़ गया! जॉइन करने के लिए 200 POL से एक्टिवेट करें।", "toast_already_reg": "यह वॉलेट पहले से रजिस्टर्ड है! डैशबोर्ड खुल रहा है...", "toast_sync_failed": "अकाउंट डेटा सिंक नहीं हो सका।", "toast_connect_first": "पहले Polygon Mainnet पर वॉलेट कनेक्ट करें।", "toast_copied_contract": "कॉन्ट्रैक्ट एड्रेस कॉपी हो गया!", "toast_copied_ref": "रेफ़रल लिंक कॉपी हो गया!", "toast_copied_wallet_ref": "वॉलेट रेफ़रल लिंक कॉपी हो गया!", "toast_refreshing": "लाइव पॉलीगन डेटा रिफ्रेश हो रहा है...", "toast_sponsor_not_found": "स्पॉन्सर ID नहीं मिला। कृपया सही ID या यूज़रनेम दर्ज करें।", "toast_recipient_not_found": "प्राप्तकर्ता ID नहीं मिला। कृपया जाँच कर पुनः प्रयास करें।", "auth_today_titan": "आज का 1 TITAN", "lbl_user_id": "यूज़र ID", "nft_card_series": "POL-TITAN NFT", "nft_card_owner_lbl": "NFT मालिक", "nft_live_value_lbl": "लाइव NFT मूल्य", "nft_live_tag": "लाइव POL", "btn_sell_nft": "NFT बेचें (Sell)", "btn_nft_sold": "NFT बिक चुका है", "btn_nft_history": "NFT हिस्ट्री", "hdr_nft_history": "NFT मूल्य और बिक्री इतिहास", "tab_nft_credits": "POL जुड़ने का इतिहास", "tab_nft_sale": "बिक्री विवरण", "nft_th_datetime": "तारीख और समय", "nft_th_added": "जुड़ा POL", "nft_th_total": "कुल मूल्य", "nft_no_credits": "इस NFT में अभी कोई POL नहीं जुड़ा है। जैसे ही POL जुड़ेगा, तारीख और समय के साथ यहाँ दिखाई देगा।", "nft_sale_receipt_title": "NFT बिक्री पूर्ण", "nft_sale_not_sold": "यह NFT अभी नहीं बिका है। योग्य और अनलॉक होने पर अपना लाइव POL पाने के लिए NFT बेचें पर टैप करें।", "nft_sale_status_lbl": "बिक्री स्थिति", "nft_sale_amount_lbl": "बिक्री मूल्य", "nft_sale_time_lbl": "बिक्री की तारीख और समय", "nft_sale_tx_lbl": "ट्रांज़ैक्शन", "nav_genealogy": "जीनियोलॉजी ट्री", "hdr_genealogy": "इंटरैक्टिव जीनियोलॉजी ट्री", "desc_genealogy": "किसी भी यूज़र ID पर टैप करके उसका जीनियोलॉजी ट्री खोलें। वापस जाने के लिए बैक बटन का उपयोग करें।", "btn_back": "वापस (Back)", "btn_my_tree": "मेरा ट्री", "gen_root_badge": "लेवल 0 • रूट", "gen_total_team": "ट्री IDs", "gen_active_only": "केवल सक्रिय", "gen_open_tree": "ट्री खोलें →", "gen_loading": "पॉलीगन से जीनियोलॉजी ट्री लोड हो रहा है...", "gen_empty_branch": "इस अकाउंट के नीचे अभी कोई डाउनलाइन ID नहीं है।", "btn_refresh_hist": "रिफ्रेश", "hist_loading": "पॉलीगन से ऑन-चेन हिस्ट्री लोड हो रही है...", "hist_lbl_total_direct_inc": "कुल डायरेक्ट इनकम", "hist_lbl_entries": "रिकॉर्ड्स", "hist_lbl_total_directs": "कुल डायरेक्ट IDs", "hist_lbl_active_directs": "सक्रिय डायरेक्ट IDs", "hist_lbl_total_withdrawn": "कुल विड्रॉल", "hist_lbl_total_retopup": "कुल री-टॉपअप", "hist_th_source": "स्रोत / विवरण", "hist_th_type": "प्रकार", "hist_th_amount": "राशि", "hist_th_tx": "ट्रांज़ैक्शन", "hist_th_cap": "6x कैप", "hist_th_split": "रीपरचेज़ / नया POL", "hist_empty_direct_inc": "अभी तक कोई डायरेक्ट इनकम रिकॉर्ड नहीं मिला।", "hist_empty_direct_ids": "आपके रेफ़रल के नीचे अभी कोई डायरेक्ट ID नहीं है।", "hist_empty_withdraw": "अभी तक कोई विड्रॉल ट्रांज़ैक्शन नहीं मिला।", "hist_empty_retopup": "अभी तक कोई री-टॉपअप ट्रांज़ैक्शन नहीं मिला।", "nft_user_id_lbl": "NFT यूज़र ID", "nft_value_lbl": "NFT मूल्य", "btn_sale_big": "SALE (बेचें)", "btn_sold_big": "SOLD (बिक चुका)", "btn_pol_sale_history": "POL क्रेडिट हिस्ट्री और बिक्री विवरण", "nft_pass_title": "POL-TITAN NFT", "nft_verified_chain": "पॉलीगन पर सत्यापित", "toast_nft_not_eligible": "आपका NFT अभी बिक्री के लिए योग्य नहीं है।", "toast_nft_locked": "NFT अनलॉक काउंटडाउन में है। समय पूरा होते ही SALE खुल जाएगा।", "toast_nft_zero_val": "अभी बेचने के लिए कोई क्लेम योग्य POL मूल्य उपलब्ध नहीं है।", "nav_royalty": "रॉयल्टी इनकम", "hdr_royalty_income": "रॉयल्टी इनकम", "desc_royalty_income": "अपनी लाइव पेंडिंग रॉयल्टी और ग्लोबल रॉयल्टी अचीवर्स की स्थिति देखें। विड्रॉ करते समय रॉयल्टी स्वतः जुड़ जाती है।", "btn_history": "हिस्ट्री (History)", "btn_direct_inc_history": "डायरेक्ट इनकम हिस्ट्री", "btn_direct_ids_history": "डायरेक्ट ID हिस्ट्री", "btn_royalty_history": "रॉयल्टी हिस्ट्री", "btn_withdraw_history": "विड्रॉल हिस्ट्री", "btn_retopup_history": "री-टॉपअप हिस्ट्री", "btn_transfer_history": "ID-to-ID ट्रांसफ़र हिस्ट्री", "hist_lbl_total_transferred": "कुल ट्रांसफ़र", "hist_lbl_total_royalty": "वर्तमान पेंडिंग रॉयल्टी", "hist_th_recipient": "प्राप्तकर्ता ID", "hist_empty_transfer": "अभी तक कोई ID-to-ID रीपरचेज़ फंड ट्रांसफ़र नहीं मिला।", "hist_empty_royalty": "अभी तक कोई रॉयल्टी इनकम रिकॉर्ड नहीं है। रॉयल्टी जुड़ने पर तारीख और समय के साथ यहाँ दिखेगी।", "lt_col_level": "लेवल", "lt_col_total_ids": "कुल IDs", "lt_col_active_ids": "सक्रिय IDs", "lt_col_balance_days": "50 दिन शेष", "btn_click_here": "क्लिक करें", "lt_total_row": "कुल (L2–L11)", "ld_back_levels": "लेवल्स पर वापस", "ld_open_genealogy": "जीनियोलॉजी में देखें", "ld_th_titans": "कुल टाइटन्स", "ld_th_start_end": "शुरू / समाप्ति तारीख", "ld_th_balance": "शेष दिन", "ld_days_left": "दिन शेष", "ld_active_green_note": "हरे रंग के कार्ड जीनियोलॉजी में सक्रिय IDs को दर्शाते हैं।", "ld_mode_all": "सभी IDs", "ld_mode_active": "सक्रिय IDs", "ld_mode_balance": "50-दिन शेष विवरण", "gen_view_visual": "विजुअल ट्री", "gen_view_levels": "सभी लेवल (L1–L11)", "gen_swipe_hint": "ट्री देखने के लिए बाएँ/दाएँ स्वाइप करें • किसी भी ID पर टैप कर उसका ट्री खोलें", "gen_you_label": "आप (YOU)", "gen_no_directs_visual": "इस ID के नीचे अभी कोई डायरेक्ट पार्टनर नहीं है।", "nav_repurchase": "रीपरचेज़", "kpi_tap_repurchase": "रीपरचेज़ और ट्रांसफ़र देखें", "hdr_retopup_details": "री-टॉपअप और कैप विवरण", "lbl_cur_max_cap": "वर्तमान 6x अधिकतम कैप", "lbl_total_earned_gross": "कुल कमाई (ग्रॉस)", "lbl_min_retopup": "न्यूनतम री-टॉपअप", "hdr_repurchase_details": "रीपरचेज़ फंड विवरण", "desc_repurchase_details": "अपने रीपरचेज़ POL का उपयोग री-टॉपअप में करें या किसी भी रजिस्टर्ड POLTITAN सदस्य को ID-to-ID ट्रांसफ़र करें।", "lbl_rep_avail_short": "उपलब्ध रीपरचेज़", "lbl_rep_used_retopup": "री-टॉपअप में उपयोग", "btn_use_in_retopup": "री-टॉपअप में उपयोग करें →", "btn_repurchase_history": "रीपरचेज़ फंड हिस्ट्री", "hist_empty_repurchase": "अभी तक रीपरचेज़ फंड में कोई क्रेडिट या उपयोग रिकॉर्ड नहीं हुआ है।", "lp_nav_plan": "प्लान", "lp_nav_how": "कैसे जुड़ें", "lp_nav_terms": "नियम व शर्तें", "lp_btn_website": "वेबसाइट", "lp_hero_badge": "सत्यापित स्मार्ट कॉन्ट्रैक्ट · Polygon Mainnet", "lp_hero_title_1": "विकेन्द्रीकृत", "lp_hero_title_2": "पॉलीगन इनकम प्रोटोकॉल", "lp_hero_sub": "Polygon PoS पर 200 POL से शुरुआत करें। 6x अर्निंग कैप (1,200 POL), लेवल L2–L11 पर ऑटोमेटेड डेली टाइटन डिस्ट्रीब्यूशन, रॉयल्टी पूल और जेनेसिस POL-TITAN NFT पाएँ — 100% पारदर्शी ऑन-चेन।", "lp_stat_titan": "आज का 1 TITAN", "lp_stat_daily_pool": "लाइव डेली पूल", "lp_stat_nft_pool": "NFT रिवॉर्ड पूल", "lp_sec_plan_tag": "संपूर्ण प्रोटोकॉल प्लान", "lp_sec_plan_title": "POLTITAN इनकम प्लान कैसे काम करता है", "lp_sec_how_tag": "त्वरित शुरुआत गाइड", "lp_sec_how_title": "4 आसान ऑन-चेन स्टेप्स में जुड़ें", "lp_sec_terms_tag": "पारदर्शिता और नियम", "lp_sec_terms_title": "नियम एवं शर्तें (Terms & Conditions)", "lp_cta_title": "क्या आप POLTITAN के साथ शुरुआत के लिए तैयार हैं?", "lp_cta_sub": "लॉगिन करने या अपना 200 POL अकाउंट एक्टिवेट करने के लिए MetaMask, Trust Wallet या TokenPocket से सीधे अपना पॉलीगन वॉलेट कनेक्ट करें।", "lbl_joined_on": "जॉइनिंग तारीख", "toast_sponsor_required": "कृपया स्पॉन्सर ID, यूज़रनेम या वॉलेट एड्रेस दर्ज करें।", "btn_copied": "कॉपी हो गया", "nft_sale_confirm": "क्या आप अपना NFT {amt} POL में बेचना चाहते हैं? यह 1-बार का स्थायी क्लेम है।", "sponsor_checking": "पॉलीगन पर स्पॉन्सर ID जांचा जा रहा है...", "sponsor_verified": "सत्यापित स्पॉन्सर", "sponsor_invalid": "स्पॉन्सर ID नहीं मिला। कृपया सही स्पॉन्सर ID, यूज़रनेम या वॉलेट दर्ज करें।", "sponsor_not_reg_wallet": "यह वॉलेट एड्रेस POL-TITAN में रजिस्टर्ड नहीं है।", "nav_total_team": "टोटल टीम (लेवल अनुसार)", "kpi_total_team": "टोटल टीम", "kpi_tap_levels": "लेवल विवरण", "kpi_nft_pass": "POL-TITAN NFT", "kpi_tap_nft": "NFT और बिक्री देखें", "hdr_total_team": "टोटल टीम और एक्टिव विवरण", "desc_total_team": "अपनी पूरी लेवल-वाइज़ टीम (L1–L11) और एक्टिव सदस्यों को देखें। पूरी जानकारी के लिए किसी भी लेवल या सदस्य पर टैप करें।", "tt_active_team": "एक्टिव टीम", "tt_col_total": "कुल टीम", "tt_col_active": "एक्टिव टीम", "tt_col_details": "विवरण", "tt_total_all_row": "कुल (L1–L11)", "tt_view_btn": "देखें →", "hdr_active_team_list": "एक्टिव टीम सदस्य (L1–L11)", "tt_no_active": "अभी कोई एक्टिव टीम सदस्य नहीं मिला।", "nav_my_titans": "मेरे टाइटन्स (लेवल अनुसार)", "dash_this_id_titans": "इस ID के टाइटन्स", "dash_level_wise_link": "लेवल अनुसार →", "kpi_my_titans_built": "मेरे कुल टाइटन्स", "hdr_my_titans_page": "मेरे टाइटन्स — लेवल अनुसार", "desc_my_titans_page": "हर लेवल (L2–L11) से मिले टाइटन्स, अनलॉक स्थिति और अनुमानित दैनिक POL कमाई देखें।", "tb_total_built_lbl": "इस ID पर बने कुल टाइटन्स", "tb_est_daily_lbl": "अनुमानित दैनिक कमाई", "tb_earning_titans": "दैनिक POL कमा रहे हैं", "tb_locked_flashover": "लॉक्ड लेवल", "tb_unlocked_lvls": "अनलॉक लेवल्स", "tb_active_l2_l11": "सक्रिय IDs (L2–L11)", "tb_unlock_progress_lbl": "लेवल अनलॉक प्रगति (L2–L11)", "tb_unlock_rule_note": "2 डायरेक्ट से L2, 3 से L3 … और 11 डायरेक्ट से सभी 10 टाइटन लेवल (L2–L11) अनलॉक हो जाते हैं।", "tb_level_breakdown_hdr": "लेवल के अनुसार टाइटन्स (L2 – L11)", "tb_tap_level_hint": "IDs के लिए लेवल टैप करें", "tb_unlocked": "अनलॉक", "tb_locked": "लॉक्ड", "tb_all_unlocked": "सभी L2–L11 अनलॉक हैं!", "tb_next_utc": "अगले UTC पर", "ld_not_active": "सक्रिय नहीं", "ld_no_active_cycle": "इस लेवल में अभी कोई सक्रिय टाइटन ID नहीं है।", "ld_starts_tomorrow": "अगले UTC से शुरू", "hdr_confirm_nft_sale": "NFT बिक्री की पुष्टि करें", "desc_confirm_nft_sale": "क्या आप वाकई अपना POL-TITAN NFT बेचना चाहते हैं? यह 1-बार की स्थायी बिक्री है। आगे बढ़ने के लिए Confirm (OK) पर क्लिक करें।", "btn_cancel": "रद्द करें (Cancel)", "btn_confirm_ok": "Confirm (OK)", "gen_tap_details_tip": "डिटेल्स के लिए ID टैप करें", "ph_gen_search": "मेंबर ID, यूज़रनेम या 0x... खोजें", "btn_search": "खोजें", "btn_open_member_tree": "मेंबर ट्री खोलें (Open Tree)", "toast_member_not_found": "मेंबर ID नहीं मिला। कृपया सही ID, यूज़रनेम या वॉलेट दर्ज करें।", "toast_copied_wallet": "वॉलेट एड्रेस कॉपी हो गया!", "gen_view_details": "डिटेल्स देखें"}, "bn": {"rpc_connecting": "RPC সংযোগ হচ্ছে...", "rpc_live": "লাইভ · পলিগন", "rpc_live_full": "লাইভ · পলিগন RPC", "rpc_busy": "RPC ব্যস্ত", "rpc_offline": "RPC অফলাইন", "day_label": "দিন", "mobile_wallet_warn": "অনুগ্রহ করে MetaMask, Trust Wallet বা TokenPocket decentralized application DApp Browser-এ poltitan.online খুলুন।", "wrong_net_auth": "ভুল নেটওয়ার্ক! Polygon Mainnet নির্বাচন করুন।", "btn_switch": "পরিবর্তন", "btn_switch_network": "নেটওয়ার্ক পরিবর্তন", "tab_login": "লগইন", "tab_join": "নতুন জয়েনিং", "btn_auto_login": "অটোমেটিক ওয়ালেট লগইন", "lbl_activation_pkg": "অ্যাক্টিভেশন প্যাকেজ", "lbl_cap_badge": "6x ক্যাপ = 1,200 POL", "lbl_wallet": "ওয়ালেট", "lbl_balance": "ব্যালেন্স", "not_connected": "সংযুক্ত নয়", "lbl_sponsor_input": "স্পন্সর ID, ইউজারনেম বা ওয়ালেট (0x...)", "ph_sponsor_input": "স্পন্সর ID, ইউজারনেম বা 0x... লিখুন", "btn_register_activate": "রেজিস্টার ও অ্যাক্টিভেট করুন (200 POL)", "join_hint": "রেজিস্ট্রেশনের পর ড্যাশবোর্ড থেকে আপনার স্থায়ী কাস্টম ইউজারনেম সেট করতে পারবেন।", "wrong_net_top": "ভুল নেটওয়ার্ক। Polygon Mainnet-এ সুইচ করুন।", "solvency_banner": "সলভেন্সি ফায়ারওয়াল সক্রিয় — লাইভ শর্টফল:", "nav_grp_account": "অ্যাকাউন্ট", "nav_dashboard": "ড্যাশবোর্ড", "nav_level_tree": "ডেইলি লেভেল ট্রি", "nav_withdraw": "উইথড্র ও আয়", "nav_retopup": "রি-টপআপ", "nav_grp_team": "টিম ও পুল", "nav_direct_team": "ডাইরেক্ট টিম ও রেফারেল", "nav_nft_pool": "POL-TITAN NFT", "nav_grp_protocol": "প্রোটোকল", "nav_creator": "ক্রিয়েটর ভল্ট কন্ট্রোল", "nav_grp_lang": "ভাষা", "nav_logout": "লগআউট / অ্যাকাউন্ট বদলান", "status_active": "সক্রিয়", "status_inactive": "ক্যাপড / নিষ্ক্রিয়", "lbl_sponsor": "স্পন্সর", "lbl_cap_progress": "6x আয়ের ক্যাপ", "lbl_remaining_cap": "অবশিষ্ট ক্যাপ", "lbl_utc_cutoff": "UTC কাটঅফ", "btn_withdraw": "উইথড্র", "btn_retopup": "রি-টপআপ", "titan_rate_title": "আজকের ১ টাইটান মূল্য", "titan_rate_live": "লাইভ ডেইলি রেট", "titan_rate_pool": "ডেইলি পুল:", "titan_rate_active": "সক্রিয় টাইটান:", "hdr_failed_transfer": "পুনরুদ্ধারযোগ্য ব্যর্থ ট্রান্সফার", "desc_failed_transfer": "আপনার পূর্বের ব্যর্থ ট্রান্সফারের ব্যালেন্স কন্ট্র্যাক্টে সুরক্ষিত আছে। নিচে থেকে ক্লেইম করুন।", "btn_claim_failed": "ব্যর্থ ট্রান্সফার ক্লেইম করুন", "hdr_custom_username": "১-বার কাস্টম ইউজারনেম সেট করুন", "badge_permanent": "স্থায়ী", "desc_custom_username": "স্পেস ছাড়া ৪–২০ অক্ষর/সংখ্যা। একবার সেভ হলে এটিই আপনার স্থায়ী রেফারেল ইউজারনেম হবে।", "ph_new_username": "যেমন titanuser01", "btn_check": "যাচাই", "btn_save_username": "স্থায়ীভাবে ইউজারনেম সেভ করুন", "kpi_net_withdraw": "নেট উইথড্র", "kpi_gross": "গ্রস:", "kpi_directs": "ডাইরেক্ট পার্টনার", "kpi_tap_team": "টিম তালিকা দেখুন", "kpi_active_titans": "আমার সক্রিয় টাইটান", "kpi_q_uq": "কোয়ালিফাইড / আনকোয়ালিফাইড", "kpi_repurchase": "রিপার্চেজ ব্যালেন্স", "kpi_retopup_transfer": "রি-টপআপ / ট্রান্সফার", "hdr_live_earnings": "লাইভ আয়ের ব্যালেন্স", "lbl_hold_bal": "হোল্ড ব্যালেন্স", "lbl_pending_daily": "লাইভ পেন্ডিং ডেইলি", "lbl_pending_royalty": "পেন্ডিং রয়্যালটি", "hdr_your_ref_link": "আপনার রেফারেল লিংক", "badge_live_link": "লাইভ লিংক", "btn_copy": "কপি", "btn_copy_0x_link": "0x অ্যাড্রেস লিংক কপি করুন", "hdr_daily_level_tree": "ডেইলি লেভেল ট্রি ও টাইটান জিনিয়ালজি", "btn_scan_tree": "ট্রি স্ক্যান / রিফ্রেশ করুন", "desc_level_tree": "আপনার জিনিয়ালজির প্রতিটি লেভেলে (L1–L11) থাকা ID, অ্যাক্টিভ স্ট্যাটাস, টাইটান সংখ্যা এবং পেমেন্ট দিন (৫০-দিন চক্র) দেখুন।", "lt_my_titans": "আমার সক্রিয় টাইটান", "lt_today_rate": "আজকের ১ টাইটান", "lt_genealogy_ids": "জিনিয়ালজি ID", "lt_active_ids": "সক্রিয় ID", "lt_filter_all": "সব লেভেল", "lt_level_prefix": "লেভেল", "lt_directs_tag": "ডাইরেক্ট", "lt_titans_tag": "টাইটান", "lt_th_id": "ID / ইউজার", "lt_th_status": "অবস্থা", "lt_th_days": "পেমেন্ট দিন (50d)", "lt_no_ids": "এই লেভেলে এখনও কোনো ID নেই।", "lt_scanning": "পলিগনে জিনিয়ালজি লেভেল স্ক্যান হচ্ছে...", "lt_qualified": "কোয়ালিফাইড", "lt_unqualified": "আনকোয়ালিফাইড", "lt_direct_role": "ডাইরেক্ট L1", "lt_days_suffix": "/ ৫০ দিন", "lt_active_window": "সক্রিয় (50d)", "lt_completed": "৫০ / ৫০ সম্পন্ন", "hdr_withdraw_summary": "উইথড্র ও পেআউট সারাংশ", "lbl_withdrawable_gross": "উইথড্রযোগ্য গ্রস", "lbl_net_to_wallet": "ওয়ালেটে নেট", "btn_withdraw_avail": "উপলব্ধ POL উইথড্র করুন", "hdr_batch_sync": "ব্যাচ সিঙ্ক অ্যাকাউন্ট", "badge_gas_opt": "৫০+ দিন পূর্ণ", "desc_batch_sync": "আপনার পেন্ডিং আয় রয়েছে এবং ৫০+ দিন ধরে উইথড্র বা সিঙ্ক করেননি। পেআউট সেটেল করতে একবার সিঙ্ক করুন।", "btn_sync_days": "দিন সিঙ্ক করুন", "hdr_flex_retopup": "ফ্লেক্সিবল রি-টপআপ", "badge_expand_cap": "6x ক্যাপ বাড়ান", "lbl_avail_rep": "উপলব্ধ রিপার্চেজ ব্যালেন্স:", "lbl_total_retopup": "মোট রি-টপআপ পরিমাণ (POL)", "lbl_use_rep": "রিপার্চেজ ব্যালেন্স ব্যবহার (POL)", "btn_use_max": "সর্বোচ্চ ব্যবহার", "lbl_from_rep": "রিপার্চেজ থেকে", "lbl_fresh_pol": "নতুন ওয়ালেট POL", "btn_confirm_retopup": "রি-টপআপ নিশ্চিত করুন", "hdr_transfer_rep": "রিপার্চেজ POL ট্রান্সফার", "lbl_recipient": "প্রাপকের ID, ইউজারনেম বা অ্যাড্রেস (0x...)", "ph_recipient": "ID, ইউজারনেম বা 0x... অ্যাড্রেস", "lbl_amount_pol": "পরিমাণ (POL)", "btn_max": "সর্বোচ্চ", "btn_transfer_rep": "রিপার্চেজ POL পাঠান", "hdr_share_ref": "আপনার রেফারেল লিংক শেয়ার করুন", "hdr_direct_referrals": "ডাইরেক্ট রেফারেল", "lbl_directs": "ডাইরেক্ট", "th_wallet": "ওয়ালেট অ্যাড্রেস", "th_actions": "এক্সপ্লোরার", "empty_directs": "এখনও কোনো ডাইরেক্ট রেফারেল নেই।", "hdr_nft_pool": "POL-TITAN NFT", "lbl_unlock_cd": "আনলক কাউন্টডাউন", "lbl_next_utc": "পরবর্তী UTC কাটঅফ", "lbl_tracked_liab": "ট্র্যাকড দায়বদ্ধতা", "lbl_royalty_achievers": "রয়্যালটি অ্যাচিভার", "lbl_total_rep_pool": "মোট রিপার্চেজ পুল", "hdr_creator_vault": "ক্রিয়েটর সলভেন্সি ও ভল্ট স্ট্যাটাস", "lbl_live_shortfall": "লাইভ শর্টফল", "lbl_alert_active": "অ্যালার্ট সক্রিয়", "lbl_contract_cash": "কন্ট্র্যাক্ট ক্যাশ ব্যালেন্স", "lbl_est_outflow": "আনুমানিক দৈনিক আউটফ্লো", "lbl_est_runway": "আনুমানিক রানওয়ে", "lbl_work_restarted": "সুইপের পর কাজ পুনরায় শুরু", "lbl_total_refilled": "মোট ক্রিয়েটর রিফিল", "lbl_total_swept": "মোট সুইপ ইতিহাস", "lbl_total_autorec": "মোট অটো-রিকভার", "lbl_sweep_count": "সুইপ সংখ্যা", "lbl_next_sweep": "পরবর্তী ৯০-দিন সুইপ", "hdr_refill_shortfall": "শর্টফল রিফিল করুন", "btn_fill_exact": "সঠিক শর্টফল পূরণ করুন", "btn_refill": "রিফিল", "hdr_flashover": "ক্যাপড ফ্ল্যাশওভার সংগ্রহ করুন", "lbl_flashover_addrs": "ক্যাপড ওয়ালেট অ্যাড্রেস (কমা বা নতুন লাইন)", "btn_collect_flashover": "ফ্ল্যাশওভার সংগ্রহ করুন", "hdr_sweep": "৯০-দিন নিষ্ক্রিয়তা সুইপ", "desc_sweep": "টানা ৯০ দিন প্রোটোকল নিষ্ক্রিয় থাকলেই সক্রিয় হবে।", "btn_exec_sweep": "৯০-দিন সুইপ চালান", "toast_returned_login": "লগইন স্ক্রিনে ফিরে এসেছেন।", "toast_wallet_not_reg": "এই ওয়ালেট এখনও POL-TITAN-এ রেজিস্টার্ড নয়।", "toast_wallet_connected_join": "ওয়ালেট যুক্ত হয়েছে! জয়েন করতে 200 POL দিয়ে অ্যাক্টিভেট করুন।", "toast_already_reg": "এই ওয়ালেট আগে থেকেই রেজিস্টার্ড! ড্যাশবোর্ড খুলছে...", "toast_sync_failed": "অ্যাকাউন্ট ডেটা সিঙ্ক করা যায়নি।", "toast_connect_first": "আগে Polygon Mainnet-এ ওয়ালেট সংযুক্ত করুন।", "toast_copied_contract": "কন্ট্র্যাক্ট অ্যাড্রেস কপি হয়েছে!", "toast_copied_ref": "রেফারেল লিংক কপি হয়েছে!", "toast_copied_wallet_ref": "ওয়ালেট রেফারেল লিংক কপি হয়েছে!", "toast_refreshing": "লাইভ পলিগন ডেটা রিফ্রেশ হচ্ছে...", "toast_sponsor_not_found": "স্পন্সর ID পাওয়া যায়নি। সঠিক ID বা ইউজারনেম লিখুন।", "toast_recipient_not_found": "প্রাপকের ID পাওয়া যায়নি। আবার চেষ্টা করুন।", "auth_today_titan": "আজকের 1 TITAN", "lbl_user_id": "ইউজার ID", "nft_card_series": "POL-TITAN NFT", "nft_card_owner_lbl": "NFT মালিক", "nft_live_value_lbl": "লাইভ NFT মূল্য", "nft_live_tag": "লাইভ POL", "btn_sell_nft": "NFT বিক্রি করুন", "btn_nft_sold": "NFT বিক্রি হয়েছে", "btn_nft_history": "NFT হিস্ট্রি", "hdr_nft_history": "NFT মূল্য ও বিক্রয় ইতিহাস", "tab_nft_credits": "POL যোগের ইতিহাস", "tab_nft_sale": "বিক্রয়ের বিবরণ", "nft_th_datetime": "তারিখ ও সময়", "nft_th_added": "যোগ POL", "nft_th_total": "মোট মূল্য", "nft_no_credits": "এই NFT-তে এখনও কোনো POL যোগ হয়নি। POL যোগ হলেই তারিখ ও সময়সহ এখানে দেখা যাবে।", "nft_sale_receipt_title": "NFT বিক্রয় সম্পন্ন", "nft_sale_not_sold": "এই NFT এখনও বিক্রি হয়নি। যোগ্য ও আনলক হলে লাইভ POL পেতে NFT বিক্রি করুন ট্যাপ করুন।", "nft_sale_status_lbl": "বিক্রয় অবস্থা", "nft_sale_amount_lbl": "বিক্রয় মূল্য", "nft_sale_time_lbl": "বিক্রয়ের তারিখ ও সময়", "nft_sale_tx_lbl": "লেনদেন", "nav_genealogy": "জিনিয়ালজি ট্রি", "hdr_genealogy": "ইন্টারঅ্যাক্টিভ জিনিয়ালজি ট্রি", "desc_genealogy": "যেকোনো ইউজার ID-তে ট্যাপ করে তার জিনিয়ালজি ট্রি খুলুন। ফিরে যেতে ব্যাক বাটন ব্যবহার করুন।", "btn_back": "ফিরে যান", "btn_my_tree": "আমার ট্রি", "gen_root_badge": "লেভেল 0 • রুট", "gen_total_team": "ট্রি IDs", "gen_active_only": "শুধু সক্রিয়", "gen_open_tree": "ট্রি খুলুন →", "gen_loading": "পলিগন থেকে জিনিয়ালজি ট্রি লোড হচ্ছে...", "gen_empty_branch": "এই অ্যাকাউন্টের নিচে এখনও কোনো ডাউনলাইন ID নেই।", "btn_refresh_hist": "রিফ্রেশ", "hist_loading": "পলিগন থেকে অন-চেইন হিস্ট্রি লোড হচ্ছে...", "hist_lbl_total_direct_inc": "মোট ডাইরেক্ট ইনকাম", "hist_lbl_entries": "রেকর্ড", "hist_lbl_total_directs": "মোট ডাইরেক্ট ID", "hist_lbl_active_directs": "সক্রিয় ডাইরেক্ট ID", "hist_lbl_total_withdrawn": "মোট উইথড্র", "hist_lbl_total_retopup": "মোট রি-টপআপ", "hist_th_source": "উৎস / বিবরণ", "hist_th_type": "ধরন", "hist_th_amount": "পরিমাণ", "hist_th_tx": "লেনদেন", "hist_th_cap": "6x ক্যাপ", "hist_th_split": "রিপার্চেজ / নতুন POL", "hist_empty_direct_inc": "এখনও কোনো ডাইরেক্ট ইনকাম রেকর্ড পাওয়া যায়নি।", "hist_empty_direct_ids": "আপনার রেফারেলের নিচে এখনও কোনো ডাইরেক্ট ID নেই।", "hist_empty_withdraw": "এখনও কোনো উইথড্র লেনদেন পাওয়া যায়নি।", "hist_empty_retopup": "এখনও কোনো রি-টপআপ লেনদেন পাওয়া যায়নি।", "nft_user_id_lbl": "NFT ইউজার ID", "nft_value_lbl": "NFT মূল্য", "btn_sale_big": "SALE (বিক্রি)", "btn_sold_big": "SOLD (বিক্রিত)", "btn_pol_sale_history": "POL ক্রেডিট হিস্ট্রি ও বিক্রয়ের বিবরণ", "nft_pass_title": "POL-TITAN NFT", "nft_verified_chain": "পলিগনে যাচাইকৃত", "toast_nft_not_eligible": "আপনার NFT এখনও বিক্রির জন্য যোগ্য নয়।", "toast_nft_locked": "NFT আনলক কাউন্টডাউনে আছে। কাউন্টডাউন শেষ হলেই SALE চালু হবে।", "toast_nft_zero_val": "এই মুহূর্তে বিক্রি করার মতো কোনো POL মূল্য নেই।", "nav_royalty": "রয়্যালটি ইনকাম", "hdr_royalty_income": "রয়্যালটি ইনকাম", "desc_royalty_income": "আপনার লাইভ পেন্ডিং রয়্যালটি এবং গ্লোবাল রয়্যালটি অবস্থা দেখুন। উইথড্র করার সময় এটি স্বয়ংক্রিয়ভাবে যুক্ত হয়।", "btn_history": "হিস্ট্রি (History)", "btn_direct_inc_history": "ডাইরেক্ট ইনকাম হিস্ট্রি", "btn_direct_ids_history": "ডাইরেক্ট ID হিস্ট্রি", "btn_royalty_history": "রয়্যালটি হিস্ট্রি", "btn_withdraw_history": "উইথড্র হিস্ট্রি", "btn_retopup_history": "রি-টপআপ হিস্ট্রি", "btn_transfer_history": "ID-to-ID ট্রান্সফার হিস্ট্রি", "hist_lbl_total_transferred": "মোট ট্রান্সফার", "hist_lbl_total_royalty": "বর্তমান পেন্ডিং রয়্যালটি", "hist_th_recipient": "প্রাপক ID", "hist_empty_transfer": "এখনও কোনো ID-to-ID রিপার্চেজ ফান্ড ট্রান্সফার পাওয়া যায়নি।", "hist_empty_royalty": "এখনও কোনো রয়্যালটি ইনকাম রেকর্ড নেই। রয়্যালটি যোগ হলে তারিখ ও সময়সহ এখানে দেখাবে।", "lt_col_level": "লেভেল", "lt_col_total_ids": "মোট IDs", "lt_col_active_ids": "সক্রিয় IDs", "lt_col_balance_days": "৫০ দিন বাকি", "btn_click_here": "ক্লিক করুন", "lt_total_row": "মোট (L2–L11)", "ld_back_levels": "লেভেলে ফিরুন", "ld_open_genealogy": "জিনিয়ালজিতে দেখুন", "ld_th_titans": "মোট টাইটান", "ld_th_start_end": "শুরু / শেষ তারিখ", "ld_th_balance": "বাকি দিন", "ld_days_left": "দিন বাকি", "ld_active_green_note": "সবুজ রঙের কার্ড জিনিয়ালজিতে সক্রিয় ID নির্দেশ করে।", "ld_mode_all": "সব IDs", "ld_mode_active": "সক্রিয় IDs", "ld_mode_balance": "৫০-দিন বাকি বিবরণ", "gen_view_visual": "ভিজ্যুয়াল ট্রি", "gen_view_levels": "সব লেভেল (L1–L11)", "gen_swipe_hint": "ট্রি দেখতে বাম/ডান সোয়াইপ করুন • যেকোনো ID-তে ট্যাপ করে তার ট্রি খুলুন", "gen_you_label": "আপনি (YOU)", "gen_no_directs_visual": "এই ID-এর নিচে এখনও কোনো ডাইরেক্ট পার্টনার নেই।", "nav_repurchase": "রিপার্চেজ", "kpi_tap_repurchase": "রিপার্চেজ ও ট্রান্সফার দেখুন", "hdr_retopup_details": "রি-টপআপ ও ক্যাপ বিবরণ", "lbl_cur_max_cap": "বর্তমান 6x সর্বোচ্চ ক্যাপ", "lbl_total_earned_gross": "মোট আয় (গ্রস)", "lbl_min_retopup": "সর্বনিম্ন রি-টপআপ", "hdr_repurchase_details": "রিপার্চেজ ফান্ড বিবরণ", "desc_repurchase_details": "আপনার রিপার্চেজ POL রি-টপআপে ব্যবহার করুন অথবা যেকোনো নিবন্ধিত POLTITAN সদস্যকে ID-to-ID ট্রান্সফার করুন।", "lbl_rep_avail_short": "উপলব্ধ রিপার্চেজ", "lbl_rep_used_retopup": "রি-টপআপে ব্যবহৃত", "btn_use_in_retopup": "রি-টপআপে ব্যবহার করুন →", "btn_repurchase_history": "রিপার্চেজ ফান্ড হিস্ট্রি", "hist_empty_repurchase": "এখনও কোনো রিপার্চেজ ফান্ড ক্রেডিট বা ব্যবহার রেকর্ড হয়নি।", "lp_nav_plan": "প্ল্যান", "lp_nav_how": "কীভাবে কাজ করে", "lp_nav_terms": "শর্তাবলী", "lp_btn_website": "ওয়েবসাইট", "lp_hero_badge": "যাচাইকৃত স্মার্ট কন্ট্র্যাক্ট · Polygon Mainnet", "lp_hero_title_1": "ডিসেন্ট্রালাইজড", "lp_hero_title_2": "পলিগন ইনকাম প্রোটোকল", "lp_hero_sub": "Polygon PoS-এ 200 POL দিয়ে শুরু করুন। 6x আয়ের ক্যাপ (1,200 POL), লেভেল L2–L11 ডেইলি টাইটান ডিস্ট্রিবিউশন, রয়্যালটি পুল এবং জেনেসিস POL-TITAN NFT — ১০০% অন-চেইন স্বচ্ছতা।", "lp_stat_titan": "আজকের 1 TITAN", "lp_stat_daily_pool": "লাইভ ডেইলি পুল", "lp_stat_nft_pool": "NFT রিওয়ার্ড পুল", "lp_sec_plan_tag": "সম্পূর্ণ প্রোটোকল প্ল্যান", "lp_sec_plan_title": "POLTITAN ইনকাম প্ল্যান কীভাবে কাজ করে", "lp_sec_how_tag": "দ্রুত শুরু গাইড", "lp_sec_how_title": "৪টি সহজ অন-চেইন ধাপে যোগ দিন", "lp_sec_terms_tag": "স্বচ্ছতা ও নীতিমালা", "lp_sec_terms_title": "শর্তাবলী (Terms & Conditions)", "lp_cta_title": "POLTITAN যাত্রা শুরু করতে প্রস্তুত?", "lp_cta_sub": "লগইন করতে বা 200 POL অ্যাকাউন্ট অ্যাক্টিভেট করতে MetaMask, Trust Wallet বা TokenPocket থেকে সরাসরি পলিগন ওয়ালেট যুক্ত করুন।", "lbl_joined_on": "জয়েনিং তারিখ", "toast_sponsor_required": "অনুগ্রহ করে স্পন্সর ID, ইউজারনেম বা ওয়ালেট অ্যাড্রেস লিখুন।", "btn_copied": "কপি হয়েছে", "nft_sale_confirm": "আপনি কি {amt} POL-এ আপনার NFT বিক্রি করতে নিশ্চিত? এটি ১-বারের স্থায়ী ক্লেইম।", "sponsor_checking": "পলিগনে স্পন্সর ID যাচাই হচ্ছে...", "sponsor_verified": "যাচাইকৃত স্পন্সর", "sponsor_invalid": "স্পন্সর ID পাওয়া যায়নি। সঠিক স্পন্সর ID, ইউজারনেম বা ওয়ালেট লিখুন।", "sponsor_not_reg_wallet": "এই ওয়ালেট অ্যাড্রেস POL-TITAN-এ রেজিস্টার্ড নয়।", "nav_total_team": "টোটাল টিম (লেভেল অনুযায়ী)", "kpi_total_team": "টোটাল টিম", "kpi_tap_levels": "লেভেল বিবরণ", "kpi_nft_pass": "POL-TITAN NFT", "kpi_tap_nft": "NFT ও বিক্রয় দেখুন", "hdr_total_team": "টোটাল টিম ও অ্যাক্টিভ বিবরণ", "desc_total_team": "আপনার সম্পূর্ণ লেভেল-ভিত্তিক টিম (L1–L11) এবং সক্রিয় সদস্যদের দেখুন। বিস্তারিত দেখতে যেকোনো লেভেল বা সদস্যে ট্যাপ করুন।", "tt_active_team": "অ্যাক্টিভ টিম", "tt_col_total": "মোট টিম", "tt_col_active": "সক্রিয় টিম", "tt_col_details": "বিবরণ", "tt_total_all_row": "মোট (L1–L11)", "tt_view_btn": "দেখুন →", "hdr_active_team_list": "সক্রিয় টিম সদস্য (L1–L11)", "tt_no_active": "এখনও কোনো সক্রিয় টিম সদস্য পাওয়া যায়নি।", "nav_my_titans": "আমার টাইটান (লেভেল অনুযায়ী)", "dash_this_id_titans": "এই ID-এর টাইটান", "dash_level_wise_link": "লেভেল অনুযায়ী →", "kpi_my_titans_built": "আমার মোট টাইটান", "hdr_my_titans_page": "আমার টাইটান — লেভেল অনুযায়ী", "desc_my_titans_page": "প্রতিটি লেভেল (L2–L11) থেকে প্রাপ্ত টাইটান, আনলক স্ট্যাটাস এবং আনুমানিক দৈনিক POL দেখুন।", "tb_total_built_lbl": "এই ID-তে তৈরি মোট টাইটান", "tb_est_daily_lbl": "আনুমানিক দৈনিক আয়", "tb_earning_titans": "দৈনিক POL আয় করছে", "tb_locked_flashover": "লকড লেভেল", "tb_unlocked_lvls": "আনলক লেভেল", "tb_active_l2_l11": "সক্রিয় IDs (L2–L11)", "tb_unlock_progress_lbl": "লেভেল আনলক অগ্রগতি (L2–L11)", "tb_unlock_rule_note": "২ ডাইরেক্টে L2, ৩-এ L3 … ১১ ডাইরেক্টে সব ১০টি টাইটান লেভেল (L2–L11) আনলক হয়।", "tb_level_breakdown_hdr": "লেভেল অনুযায়ী টাইটান (L2 – L11)", "tb_tap_level_hint": "ID দেখতে লেভেল ট্যাপ করুন", "tb_unlocked": "আনলক", "tb_locked": "লকড", "tb_all_unlocked": "সব L2–L11 আনলক!", "tb_next_utc": "পরবর্তী UTC", "ld_not_active": "সক্রিয় নয়", "ld_no_active_cycle": "এই লেভেলে এখনও কোনো সক্রিয় টাইটান ID নেই।", "ld_starts_tomorrow": "পরবর্তী UTC থেকে শুরু", "hdr_confirm_nft_sale": "NFT বিক্রয় নিশ্চিত করুন", "desc_confirm_nft_sale": "আপনি কি নিশ্চিতভাবে আপনার POL-TITAN NFT বিক্রি করতে চান? এটি ১-বারের স্থায়ী বিক্রয়। এগিয়ে যেতে Confirm (OK) ট্যাপ করুন।", "btn_cancel": "বাতিল (Cancel)", "btn_confirm_ok": "Confirm (OK)", "gen_tap_details_tip": "বিস্তারিত জানতে ID ট্যাপ করুন", "ph_gen_search": "মেম্বার ID, ইউজারনেম বা 0x... খুঁজুন", "btn_search": "খুঁজুন", "btn_open_member_tree": "মেম্বার ট্রি খুলুন", "toast_member_not_found": "মেম্বার ID পাওয়া যায়নি। সঠিক ID, ইউজারনেম বা ওয়ালেট লিখুন।", "toast_copied_wallet": "ওয়ালেট অ্যাড্রেস কপি হয়েছে!", "gen_view_details": "বিস্তারিত দেখুন"}, "es": {"rpc_connecting": "Conectando RPC...", "rpc_live": "En Vivo · Polygon", "rpc_live_full": "En Vivo · Polygon RPC", "rpc_busy": "RPC Ocupado", "rpc_offline": "RPC Sin Conexión", "day_label": "Día", "mobile_wallet_warn": "Abre poltitan.online dentro del navegador de aplicación descentralizada (decentralized application DApp Browser) de MetaMask, Trust Wallet o TokenPocket.", "wrong_net_auth": "¡Red incorrecta! Cambia a Polygon Mainnet.", "btn_switch": "Cambiar", "btn_switch_network": "Cambiar Red", "tab_login": "Iniciar Sesión", "tab_join": "Nuevo Registro", "btn_auto_login": "Inicio Automático con Billetera", "lbl_activation_pkg": "Paquete de Activación", "lbl_cap_badge": "Tope 6x = 1,200 POL", "lbl_wallet": "Billetera", "lbl_balance": "Saldo", "not_connected": "No Conectada", "lbl_sponsor_input": "ID, Usuario o Billetera del Patrocinador (0x...)", "ph_sponsor_input": "Ingresa ID, Usuario o 0x... del Patrocinador", "btn_register_activate": "Registrar y Activar (200 POL)", "join_hint": "Después de registrarte, puedes configurar tu usuario permanente en el Panel.", "wrong_net_top": "Red incorrecta. Cambia a Polygon Mainnet.", "solvency_banner": "Firewall de Solvencia Activo — Déficit:", "nav_grp_account": "Cuenta", "nav_dashboard": "Panel Principal", "nav_level_tree": "Árbol Diario de Niveles", "nav_withdraw": "Retiros y Ganancias", "nav_retopup": "Recarga (Re-Topup)", "nav_grp_team": "Equipo y Fondos", "nav_direct_team": "Equipo Directo y Referidos", "nav_nft_pool": "POL-TITAN NFT", "nav_grp_protocol": "Protocolo", "nav_creator": "Controles de Bóveda Creador", "nav_grp_lang": "Idioma", "nav_logout": "Cerrar Sesión / Cambiar Cuenta", "status_active": "Activo", "status_inactive": "Límite Alcanzado / Inactivo", "lbl_sponsor": "Patrocinador", "lbl_cap_progress": "Progreso Tope 6x", "lbl_remaining_cap": "Tope Restante", "lbl_utc_cutoff": "Corte UTC", "btn_withdraw": "Retirar", "btn_retopup": "Recargar", "titan_rate_title": "Valor de 1 Titán Hoy", "titan_rate_live": "Tasa Diaria en Vivo", "titan_rate_pool": "Fondo Diario:", "titan_rate_active": "Titanes Activos:", "hdr_failed_transfer": "Transferencia Fallida Recuperable", "desc_failed_transfer": "Tu saldo de transferencia fallida está seguro en el contrato. Reclámalo abajo.", "btn_claim_failed": "Reclamar Saldo Fallido", "hdr_custom_username": "Crear Usuario Personalizado (1 Vez)", "badge_permanent": "Permanente", "desc_custom_username": "4–20 letras/números sin espacios. Será tu enlace permanente de referido.", "ph_new_username": "ej. titanuser01", "btn_check": "Verificar", "btn_save_username": "Guardar Usuario Permanentemente", "kpi_net_withdraw": "Retiro Neto", "kpi_gross": "Bruto:", "kpi_directs": "Socios Directos", "kpi_tap_team": "Ver lista de equipo", "kpi_active_titans": "Mis Titanes Activos", "kpi_q_uq": "Calificados / No Calificados", "kpi_repurchase": "Saldo Recompra", "kpi_retopup_transfer": "Recargar / Transferir", "hdr_live_earnings": "Saldos de Ganancias en Vivo", "lbl_hold_bal": "Saldo Retenido", "lbl_pending_daily": "Diario Pendiente", "lbl_pending_royalty": "Regalías Pendientes", "hdr_your_ref_link": "Tu Enlace de Referido", "badge_live_link": "Enlace Activo", "btn_copy": "Copiar", "btn_copy_0x_link": "Copiar Enlace 0x", "hdr_daily_level_tree": "Árbol Diario y Genealogía de Titanes", "btn_scan_tree": "Escanear / Actualizar Árbol", "desc_level_tree": "Revisa cada ID por nivel (L1–L11), estado activo, tus Titanes y días pagados (ciclo de 50 días).", "lt_my_titans": "Mis Titanes Activos", "lt_today_rate": "1 Titán Hoy", "lt_genealogy_ids": "IDs Genealogía", "lt_active_ids": "IDs Activos", "lt_filter_all": "Todos los Niveles", "lt_level_prefix": "Nivel", "lt_directs_tag": "Directos", "lt_titans_tag": "Titanes", "lt_th_id": "ID / Usuario", "lt_th_status": "Estado", "lt_th_days": "Días Pagados (50d)", "lt_no_ids": "Aún no hay IDs en este nivel.", "lt_scanning": "Escaneando niveles en Polygon...", "lt_qualified": "Calificado", "lt_unqualified": "No Calificado", "lt_direct_role": "Directo L1", "lt_days_suffix": "/ 50 Días", "lt_active_window": "Activo (50d)", "lt_completed": "50 / 50 Listo", "hdr_withdraw_summary": "Resumen de Retiros y Pagos", "lbl_withdrawable_gross": "Bruto Retirable", "lbl_net_to_wallet": "Neto a Billetera", "btn_withdraw_avail": "Retirar POL Disponible", "hdr_batch_sync": "Sincronización por Lotes", "badge_gas_opt": "50+ Días", "desc_batch_sync": "Tienes ganancias pendientes y no has retirado ni sincronizado en más de 50 días. Sincroniza una vez para liquidar tus pagos diarios.", "btn_sync_days": "Sincronizar Días", "hdr_flex_retopup": "Recarga Flexible", "badge_expand_cap": "Ampliar Tope 6x", "lbl_avail_rep": "Saldo de Recompra Disponible:", "lbl_total_retopup": "Monto Total de Recarga (POL)", "lbl_use_rep": "Usar Saldo de Recompra (POL)", "btn_use_max": "Usar Máx", "lbl_from_rep": "De Recompra", "lbl_fresh_pol": "POL Nuevo de Billetera", "btn_confirm_retopup": "Confirmar Recarga", "hdr_transfer_rep": "Transferir POL de Recompra", "lbl_recipient": "ID, Usuario o Dirección Destinatario (0x...)", "ph_recipient": "ID, Usuario o 0x...", "lbl_amount_pol": "Monto (POL)", "btn_max": "Máx", "btn_transfer_rep": "Transferir POL de Recompra", "hdr_share_ref": "Compartir Enlace de Referido", "hdr_direct_referrals": "Referidos Directos", "lbl_directs": "Directos", "th_wallet": "Billetera", "th_actions": "Explorador", "empty_directs": "Aún no tienes referidos directos.", "hdr_nft_pool": "POL-TITAN NFT", "lbl_unlock_cd": "Cuenta Regresiva", "lbl_next_utc": "Próximo Corte UTC", "lbl_tracked_liab": "Pasivos Registrados", "lbl_royalty_achievers": "Ganadores de Regalías", "lbl_total_rep_pool": "Fondo Total de Recompra", "hdr_creator_vault": "Solvencia y Bóveda del Creador", "lbl_live_shortfall": "Déficit en Vivo", "lbl_alert_active": "Alerta Activa", "lbl_contract_cash": "Efectivo del Contrato", "lbl_est_outflow": "Salida Diaria Est.", "lbl_est_runway": "Duración Est.", "lbl_work_restarted": "Trabajo Reiniciado", "lbl_total_refilled": "Total Recargado Creador", "lbl_total_swept": "Total Barrido Histórico", "lbl_total_autorec": "Total Auto-Recuperado", "lbl_sweep_count": "Conteo de Barridos", "lbl_next_sweep": "Próximo Barrido 90 Días", "hdr_refill_shortfall": "Recargar Déficit", "btn_fill_exact": "Llenar Déficit Exacto", "btn_refill": "Recargar", "hdr_flashover": "Recolectar Excedente", "lbl_flashover_addrs": "Direcciones con Tope (separadas por coma)", "btn_collect_flashover": "Recolectar Excedente", "hdr_sweep": "Barrido por Inactividad (90 Días)", "desc_sweep": "Habilitado solo tras 90 días continuos de inactividad.", "btn_exec_sweep": "Ejecutar Barrido 90 Días", "toast_returned_login": "Volviste a la pantalla de inicio.", "toast_wallet_not_reg": "Esta billetera aún no está registrada.", "toast_wallet_connected_join": "¡Billetera conectada! Activa tu cuenta con 200 POL.", "toast_already_reg": "¡Billetera ya registrada! Abriendo Panel...", "toast_sync_failed": "Error al sincronizar datos.", "toast_connect_first": "Conecta tu billetera en Polygon Mainnet primero.", "toast_copied_contract": "¡Dirección del contrato copiada!", "toast_copied_ref": "¡Enlace de referido copiado!", "toast_copied_wallet_ref": "¡Enlace de billetera copiado!", "toast_refreshing": "Actualizando datos en vivo...", "toast_sponsor_not_found": "ID de patrocinador no encontrado.", "toast_recipient_not_found": "ID de destinatario no encontrado.", "auth_today_titan": "1 TITAN Hoy", "lbl_user_id": "ID de Usuario", "nft_card_series": "POL-TITAN NFT", "nft_card_owner_lbl": "PROPIETARIO NFT", "nft_live_value_lbl": "Valor NFT en Vivo", "nft_live_tag": "POL EN VIVO", "btn_sell_nft": "Vender NFT", "btn_nft_sold": "NFT Vendido", "btn_nft_history": "Historial NFT", "hdr_nft_history": "Historial de Valor y Venta NFT", "tab_nft_credits": "Historial de POL Añadido", "tab_nft_sale": "Detalles de Venta", "nft_th_datetime": "Fecha y Hora", "nft_th_added": "POL Añadido", "nft_th_total": "Valor Total", "nft_no_credits": "Aún no hay POL añadidos a este NFT. Los créditos aparecerán aquí con fecha y hora automáticamente.", "nft_sale_receipt_title": "Venta de NFT Completada", "nft_sale_not_sold": "Este NFT aún no se ha vendido. Cuando sea elegible y se desbloquee, toca Vender NFT para reclamar tu POL.", "nft_sale_status_lbl": "Estado de Venta", "nft_sale_amount_lbl": "Valor Vendido", "nft_sale_time_lbl": "Fecha y Hora de Venta", "nft_sale_tx_lbl": "Transacción", "nav_genealogy": "Árbol Genealógico", "hdr_genealogy": "Árbol Genealógico Interactivo", "desc_genealogy": "Toca cualquier ID en el árbol para abrir su árbol genealógico. Usa Atrás para volver.", "btn_back": "Atrás", "btn_my_tree": "Mi Árbol", "gen_root_badge": "Nivel 0 • Raíz", "gen_total_team": "IDs en Árbol", "gen_active_only": "Solo Activos", "gen_open_tree": "Abrir Árbol →", "gen_loading": "Cargando árbol genealógico...", "gen_empty_branch": "Aún no hay IDs debajo de esta cuenta.", "btn_refresh_hist": "Actualizar", "hist_loading": "Sincronizando historial en Polygon...", "hist_lbl_total_direct_inc": "Total Ingresos Directos", "hist_lbl_entries": "Registros", "hist_lbl_total_directs": "Total IDs Directos", "hist_lbl_active_directs": "IDs Directos Activos", "hist_lbl_total_withdrawn": "Total Retirado", "hist_lbl_total_retopup": "Total Recargado", "hist_th_source": "Origen / Detalles", "hist_th_type": "Tipo", "hist_th_amount": "Monto", "hist_th_tx": "Tx", "hist_th_cap": "Tope 6x", "hist_th_split": "Recompra / Nuevo", "hist_empty_direct_inc": "No se encontraron ingresos directos aún.", "hist_empty_direct_ids": "No hay IDs directos registrados aún.", "hist_empty_withdraw": "No se encontraron retiros aún.", "hist_empty_retopup": "No se encontraron recargas aún.", "nft_user_id_lbl": "ID Usuario NFT", "nft_value_lbl": "Valor NFT", "btn_sale_big": "SALE (VENDER)", "btn_sold_big": "SOLD (VENDIDO)", "btn_pol_sale_history": "Historial de POL y Detalles de Venta", "nft_pass_title": "POL-TITAN NFT", "nft_verified_chain": "VERIFICADO EN POLYGON", "toast_nft_not_eligible": "Tu NFT aún no es elegible para la venta.", "toast_nft_locked": "El NFT está en cuenta regresiva. SALE se abrirá al finalizar.", "toast_nft_zero_val": "No hay valor POL disponible para vender en este momento.", "nav_royalty": "Ingresos por Regalías", "hdr_royalty_income": "Ingresos por Regalías", "desc_royalty_income": "Consulta tus regalías pendientes en vivo y el estado global. Se liquidan automáticamente al retirar.", "btn_history": "Historial", "btn_direct_inc_history": "Historial Ingresos Directos", "btn_direct_ids_history": "Historial IDs Directos", "btn_royalty_history": "Historial de Regalías", "btn_withdraw_history": "Historial de Retiros", "btn_retopup_history": "Historial de Recargas", "btn_transfer_history": "Historial Transferencias ID a ID", "hist_lbl_total_transferred": "Total Transferido", "hist_lbl_total_royalty": "Regalías Pendientes Actuales", "hist_th_recipient": "ID Destinatario", "hist_empty_transfer": "Aún no se encontraron transferencias ID a ID.", "hist_empty_royalty": "Aún no hay registros de regalías.", "lt_col_level": "Nivel", "lt_col_total_ids": "Total IDs", "lt_col_active_ids": "IDs Activos", "lt_col_balance_days": "Saldo 50d", "btn_click_here": "Ver Aquí", "lt_total_row": "Total (L2–L11)", "ld_back_levels": "Volver a Niveles", "ld_open_genealogy": "Abrir en Genealogía", "ld_th_titans": "Total Titanes", "ld_th_start_end": "Inicio / Fin", "ld_th_balance": "Días Restantes", "ld_days_left": "Días Restantes", "ld_active_green_note": "Las tarjetas verdes indican los IDs activos en Genealogía.", "ld_mode_all": "Todos los IDs", "ld_mode_active": "IDs Activos", "ld_mode_balance": "Saldo de 50 Días", "gen_view_visual": "Árbol Visual", "gen_view_levels": "Todos los Niveles", "gen_swipe_hint": "Desliza izq./der. para explorar • Toca cualquier ID para abrir su árbol", "gen_you_label": "TÚ", "gen_no_directs_visual": "Aún no hay socios directos bajo este ID.", "nav_repurchase": "Recompra", "kpi_tap_repurchase": "Ver Recompra y Transferencia", "hdr_retopup_details": "Detalles de Recarga y Tope", "lbl_cur_max_cap": "Tope Máximo 6x Actual", "lbl_total_earned_gross": "Total Ganado (Bruto)", "lbl_min_retopup": "Recarga Mínima", "hdr_repurchase_details": "Detalles del Fondo de Recompra", "desc_repurchase_details": "Usa tu POL de Recompra para recargar o transfiérelo ID a ID a cualquier miembro registrado de POLTITAN.", "lbl_rep_avail_short": "Recompra Disponible", "lbl_rep_used_retopup": "Usado en Recarga", "btn_use_in_retopup": "Usar en Recarga →", "btn_repurchase_history": "Historial Fondo de Recompra", "hist_empty_repurchase": "Aún no hay movimientos registrados en el fondo de recompra.", "lp_nav_plan": "Plan", "lp_nav_how": "Cómo Funciona", "lp_nav_terms": "Términos", "lp_btn_website": "Sitio Web", "lp_hero_badge": "Contrato Inteligente Verificado · Polygon Mainnet", "lp_hero_title_1": "Protocolo Descentralizado", "lp_hero_title_2": "de Ingresos en Polygon", "lp_hero_sub": "Comienza con 200 POL en Polygon PoS. Desbloquea un tope 6x (1,200 POL), distribución diaria de Titanes en Niveles L2–L11, Regalías y el POL-TITAN NFT — 100% transparente on-chain.", "lp_stat_titan": "1 TITAN Hoy", "lp_stat_daily_pool": "Fondo Diario Live", "lp_stat_nft_pool": "Fondo NFT Live", "lp_sec_plan_tag": "PLAN COMPLETO DEL PROTOCOLO", "lp_sec_plan_title": "Cómo Funcionan los Ingresos en POLTITAN", "lp_sec_how_tag": "GUÍA DE INICIO RÁPIDO", "lp_sec_how_title": "Únete en 4 Simples Pasos On-Chain", "lp_sec_terms_tag": "TRANSPARENCIA Y REGLAS", "lp_sec_terms_title": "Términos y Condiciones", "lp_cta_title": "¿Listo para Comenzar tu Camino en POLTITAN?", "lp_cta_sub": "Conecta tu billetera Polygon desde MetaMask, Trust Wallet o TokenPocket para iniciar sesión o activar tu cuenta de 200 POL.", "lbl_joined_on": "Fecha de Registro", "toast_sponsor_required": "Por favor ingresa un ID, Usuario o Billetera de patrocinador.", "btn_copied": "Copiado", "nft_sale_confirm": "¿Confirmas la VENTA de tu NFT por {amt} POL? Es un reclamo único permanente.", "sponsor_checking": "Verificando ID del patrocinador en Polygon...", "sponsor_verified": "Patrocinador Verificado", "sponsor_invalid": "ID de patrocinador no encontrado. Ingresa un ID, Usuario o Billetera válido.", "sponsor_not_reg_wallet": "Esta dirección de billetera no está registrada en POL-TITAN.", "nav_total_team": "Equipo Total (Por Nivel)", "kpi_total_team": "Equipo Total", "kpi_tap_levels": "Ver Niveles", "kpi_nft_pass": "POL-TITAN NFT", "kpi_tap_nft": "Ver NFT y Venta", "hdr_total_team": "Equipo Total y Activos", "desc_total_team": "Consulta tu equipo completo por nivel (L1–L11) y miembros activos. Toca cualquier nivel o miembro para ver detalles.", "tt_active_team": "Equipo Activo", "tt_col_total": "Total", "tt_col_active": "Activos", "tt_col_details": "Detalles", "tt_total_all_row": "Total (L1–L11)", "tt_view_btn": "Ver →", "hdr_active_team_list": "Miembros Activos (L1–L11)", "tt_no_active": "Aún no se encontraron miembros activos.", "nav_my_titans": "Mis Titanes (Por Nivel)", "dash_this_id_titans": "Titanes de este ID", "dash_level_wise_link": "Por Nivel →", "kpi_my_titans_built": "Mis Titanes Totales", "hdr_my_titans_page": "Mis Titanes — Por Nivel", "desc_my_titans_page": "Consulta los Titanes obtenidos por nivel (L2–L11), niveles desbloqueados y POL diario estimado.", "tb_total_built_lbl": "Titanes Totales en este ID", "tb_est_daily_lbl": "Ganancia Diaria Est.", "tb_earning_titans": "Generando POL Diario", "tb_locked_flashover": "Nivel Bloqueado", "tb_unlocked_lvls": "Niveles Abiertos", "tb_active_l2_l11": "IDs Activos (L2–L11)", "tb_unlock_progress_lbl": "Progreso de Desbloqueo (L2–L11)", "tb_unlock_rule_note": "2 Directos abren L2, 3 abren L3 … 11 Directos desbloquean los 10 niveles (L2–L11).", "tb_level_breakdown_hdr": "Titanes por Nivel (L2 – L11)", "tb_tap_level_hint": "Toca un nivel", "tb_unlocked": "Abierto", "tb_locked": "Bloqueado", "tb_all_unlocked": "¡Todos L2–L11 Abiertos!", "tb_next_utc": "Próx. UTC", "ld_not_active": "No Activo", "ld_no_active_cycle": "Aún no hay IDs Titan activos en este nivel.", "ld_starts_tomorrow": "Inicia Próx. UTC", "hdr_confirm_nft_sale": "Confirmar Venta de NFT", "desc_confirm_nft_sale": "¿Estás seguro de vender tu POL-TITAN NFT? Esta es una venta permanente única. Toca Confirmar (OK) para continuar.", "btn_cancel": "Cancelar", "btn_confirm_ok": "Confirmar (OK)", "gen_tap_details_tip": "Toca un ID para detalles", "ph_gen_search": "Buscar ID, Usuario o 0x...", "btn_search": "Buscar", "btn_open_member_tree": "Abrir Árbol del Miembro", "toast_member_not_found": "ID de miembro no encontrado. Ingresa un ID, Usuario o Billetera válido.", "toast_copied_wallet": "¡Dirección de billetera copiada!", "gen_view_details": "Ver Detalles"}, "fr": {"rpc_connecting": "Connexion RPC...", "rpc_live": "En Direct · Polygon", "rpc_live_full": "En Direct · Polygon RPC", "rpc_busy": "RPC Occupé", "rpc_offline": "RPC Hors Ligne", "day_label": "Jour", "mobile_wallet_warn": "Ouvrez poltitan.online dans le navigateur d'application décentralisée (decentralized application DApp Browser) de MetaMask, Trust Wallet ou TokenPocket.", "wrong_net_auth": "Mauvais réseau ! Passez sur Polygon Mainnet.", "btn_switch": "Changer", "btn_switch_network": "Changer de Réseau", "tab_login": "Connexion", "tab_join": "Inscription", "btn_auto_login": "Connexion Automatique Portefeuille", "lbl_activation_pkg": "Pack d'Activation", "lbl_cap_badge": "Plafond 6x = 1,200 POL", "lbl_wallet": "Portefeuille", "lbl_balance": "Solde", "not_connected": "Non Connecté", "lbl_sponsor_input": "ID, Utilisateur ou Adresse du Parrain (0x...)", "ph_sponsor_input": "Entrez l'ID, Utilisateur ou 0x... du Parrain", "btn_register_activate": "S'inscrire et Activer (200 POL)", "join_hint": "Après inscription, configurez votre nom d'utilisateur permanent sur le Tableau de Bord.", "wrong_net_top": "Mauvais réseau. Passez sur Polygon Mainnet.", "solvency_banner": "Pare-feu de Solvabilité Actif — Déficit :", "nav_grp_account": "Compte", "nav_dashboard": "Tableau de Bord", "nav_level_tree": "Arbre Quotidien", "nav_withdraw": "Retraits et Gains", "nav_retopup": "Recharge (Re-Topup)", "nav_grp_team": "Équipe et Pools", "nav_direct_team": "Équipe Directe et Parrainage", "nav_nft_pool": "POL-TITAN NFT", "nav_grp_protocol": "Protocole", "nav_creator": "Contrôles Coffre Créateur", "nav_grp_lang": "Langue", "nav_logout": "Déconnexion / Changer de Compte", "status_active": "Actif", "status_inactive": "Plafonné / Inactif", "lbl_sponsor": "Parrain", "lbl_cap_progress": "Plafond 6x", "lbl_remaining_cap": "Plafond Restant", "lbl_utc_cutoff": "Coupure UTC", "btn_withdraw": "Retirer", "btn_retopup": "Recharger", "titan_rate_title": "Valeur de 1 Titan Aujourd'hui", "titan_rate_live": "Taux Quotidien Live", "titan_rate_pool": "Pool Quotidien :", "titan_rate_active": "Titans Actifs :", "hdr_failed_transfer": "Transfert Échoué Récupérable", "desc_failed_transfer": "Votre solde de transfert échoué est sécurisé dans le contrat. Réclamez-le ci-dessous.", "btn_claim_failed": "Réclamer le Solde", "hdr_custom_username": "Nom d'Utilisateur Permanent (1 Fois)", "badge_permanent": "Permanent", "desc_custom_username": "4–20 lettres/chiffres sans espace.", "ph_new_username": "ex. titanuser01", "btn_check": "Vérifier", "btn_save_username": "Enregistrer Définitivement", "kpi_net_withdraw": "Retrait Net", "kpi_gross": "Brut :", "kpi_directs": "Partenaires Directs", "kpi_tap_team": "Voir l'équipe", "kpi_active_titans": "Mes Titans Actifs", "kpi_q_uq": "Qualifiés / Non Qualifiés", "kpi_repurchase": "Solde Rachat", "kpi_retopup_transfer": "Recharger / Transférer", "hdr_live_earnings": "Soldes de Gains en Direct", "lbl_hold_bal": "Solde Retenu", "lbl_pending_daily": "Quotidien En Attente", "lbl_pending_royalty": "Redevances En Attente", "hdr_your_ref_link": "Votre Lien de Parrainage", "badge_live_link": "Lien Actif", "btn_copy": "Copier", "btn_copy_0x_link": "Copier Lien 0x", "hdr_daily_level_tree": "Arbre Quotidien et Généalogie Titans", "btn_scan_tree": "Scanner / Actualiser", "desc_level_tree": "Suivez chaque ID par niveau (L1–L11), statut actif, total de Titans et jours payés (cycle 50 jours).", "lt_my_titans": "Mes Titans Actifs", "lt_today_rate": "1 Titan Aujourd'hui", "lt_genealogy_ids": "IDs Généalogie", "lt_active_ids": "IDs Actifs", "lt_filter_all": "Tous les Niveaux", "lt_level_prefix": "Niveau", "lt_directs_tag": "Directs", "lt_titans_tag": "Titans", "lt_th_id": "ID / Utilisateur", "lt_th_status": "Statut", "lt_th_days": "Jours Payés (50j)", "lt_no_ids": "Aucun ID dans ce niveau pour le moment.", "lt_scanning": "Analyse des niveaux sur Polygon...", "lt_qualified": "Qualifié", "lt_unqualified": "Non Qualifié", "lt_direct_role": "Direct L1", "lt_days_suffix": "/ 50 Jours", "lt_active_window": "Actif (50j)", "lt_completed": "50 / 50 Terminé", "hdr_withdraw_summary": "Résumé des Retraits et Paiements", "lbl_withdrawable_gross": "Brut Retirable", "lbl_net_to_wallet": "Net vers Portefeuille", "btn_withdraw_avail": "Retirer les POL Disponibles", "hdr_batch_sync": "Synchronisation par Lots", "badge_gas_opt": "50+ Jours", "desc_batch_sync": "Vous avez des gains en attente et n'avez pas retiré ni synchronisé depuis plus de 50 jours. Synchronisez une fois pour régler vos paiements.", "btn_sync_days": "Synchroniser", "hdr_flex_retopup": "Recharge Flexible", "badge_expand_cap": "Étendre Plafond 6x", "lbl_avail_rep": "Solde de Rachat Disponible :", "lbl_total_retopup": "Montant Total de Recharge (POL)", "lbl_use_rep": "Utiliser le Solde de Rachat (POL)", "btn_use_max": "Max", "lbl_from_rep": "Depuis Rachat", "lbl_fresh_pol": "POL Frais du Portefeuille", "btn_confirm_retopup": "Confirmer la Recharge", "hdr_transfer_rep": "Transférer POL de Rachat", "lbl_recipient": "ID, Utilisateur ou Adresse Destinataire (0x...)", "ph_recipient": "ID, Utilisateur ou 0x...", "lbl_amount_pol": "Montant (POL)", "btn_max": "Max", "btn_transfer_rep": "Transférer POL de Rachat", "hdr_share_ref": "Partager Votre Lien de Parrainage", "hdr_direct_referrals": "Filleuls Directs", "lbl_directs": "Directs", "th_wallet": "Portefeuille", "th_actions": "Explorateur", "empty_directs": "Aucun filleul direct pour le moment.", "hdr_nft_pool": "POL-TITAN NFT", "lbl_unlock_cd": "Compte à Rebours", "lbl_next_utc": "Prochaine Coupure UTC", "lbl_tracked_liab": "Passifs Suivis", "lbl_royalty_achievers": "Gagnants Royalties", "lbl_total_rep_pool": "Pool Total Rachat", "hdr_creator_vault": "Solvabilité et Coffre Créateur", "lbl_live_shortfall": "Déficit en Direct", "lbl_alert_active": "Alerte Active", "lbl_contract_cash": "Solde Cash Contrat", "lbl_est_outflow": "Sortie Quotidienne Est.", "lbl_est_runway": "Autonomie Est.", "lbl_work_restarted": "Reprise Après Balayage", "lbl_total_refilled": "Total Rechargé Créateur", "lbl_total_swept": "Total Balayé Historique", "lbl_total_autorec": "Total Auto-Récupéré", "lbl_sweep_count": "Nombre de Balayages", "lbl_next_sweep": "Prochain Balayage 90j", "hdr_refill_shortfall": "Combler le Déficit", "btn_fill_exact": "Déficit Exact", "btn_refill": "Combler", "hdr_flashover": "Collecter Excédent Plafonné", "lbl_flashover_addrs": "Adresses Plafonnées (virgule ou nouvelle ligne)", "btn_collect_flashover": "Collecter Excédent", "hdr_sweep": "Balayage d'Inactivité (90 Jours)", "desc_sweep": "Activé uniquement après 90 jours continus d'inactivité.", "btn_exec_sweep": "Exécuter le Balayage 90j", "toast_returned_login": "Retour à l'écran de connexion.", "toast_wallet_not_reg": "Ce portefeuille n'est pas encore enregistré.", "toast_wallet_connected_join": "Portefeuille connecté ! Activez avec 200 POL.", "toast_already_reg": "Portefeuille déjà enregistré ! Ouverture du Tableau de Bord...", "toast_sync_failed": "Échec de synchronisation des données.", "toast_connect_first": "Connectez votre portefeuille sur Polygon Mainnet d'abord.", "toast_copied_contract": "Adresse du contrat copiée !", "toast_copied_ref": "Lien de parrainage copié !", "toast_copied_wallet_ref": "Lien portefeuille copié !", "toast_refreshing": "Actualisation des données en direct...", "toast_sponsor_not_found": "ID parrain introuvable.", "toast_recipient_not_found": "ID destinataire introuvable.", "auth_today_titan": "1 TITAN Aujourd'hui", "lbl_user_id": "ID Utilisateur", "nft_card_series": "POL-TITAN NFT", "nft_card_owner_lbl": "PROPRIÉTAIRE NFT", "nft_live_value_lbl": "Valeur NFT en Direct", "nft_live_tag": "POL LIVE", "btn_sell_nft": "Vendre NFT", "btn_nft_sold": "NFT Vendu", "btn_nft_history": "Historique NFT", "hdr_nft_history": "Historique de Valeur et Vente NFT", "tab_nft_credits": "Historique des POL Ajoutés", "tab_nft_sale": "Détails de Vente", "nft_th_datetime": "Date et Heure", "nft_th_added": "POL Ajouté", "nft_th_total": "Valeur Totale", "nft_no_credits": "Aucun POL ajouté pour ce NFT pour le moment. Les crédits apparaîtront ici avec la date et l'heure.", "nft_sale_receipt_title": "Vente NFT Terminée", "nft_sale_not_sold": "Ce NFT n'a pas encore été vendu. Une fois débloqué, appuyez sur Vendre NFT pour réclamer vos POL.", "nft_sale_status_lbl": "Statut de Vente", "nft_sale_amount_lbl": "Valeur Vendue", "nft_sale_time_lbl": "Date et Heure de Vente", "nft_sale_tx_lbl": "Transaction", "nav_genealogy": "Arbre Généalogique", "hdr_genealogy": "Arbre Généalogique Interactif", "desc_genealogy": "Appuyez sur un ID pour ouvrir son arbre généalogique. Utilisez Retour pour revenir.", "btn_back": "Retour", "btn_my_tree": "Mon Arbre", "gen_root_badge": "Niveau 0 • Racine", "gen_total_team": "IDs Arbre", "gen_active_only": "Actifs Uniquement", "gen_open_tree": "Ouvrir l'Arbre →", "gen_loading": "Chargement de l'arbre généalogique...", "gen_empty_branch": "Aucun ID en aval sous ce compte.", "btn_refresh_hist": "Actualiser", "hist_loading": "Synchronisation de l'historique Polygon...", "hist_lbl_total_direct_inc": "Total Revenus Directs", "hist_lbl_entries": "Entrées", "hist_lbl_total_directs": "Total IDs Directs", "hist_lbl_active_directs": "IDs Directs Actifs", "hist_lbl_total_withdrawn": "Total Retiré", "hist_lbl_total_retopup": "Total Rechargé", "hist_th_source": "Source / Détails", "hist_th_type": "Type", "hist_th_amount": "Montant", "hist_th_tx": "Tx", "hist_th_cap": "Plafond 6x", "hist_th_split": "Rachat / Frais", "hist_empty_direct_inc": "Aucun revenu direct trouvé.", "hist_empty_direct_ids": "Aucun ID direct enregistré pour le moment.", "hist_empty_withdraw": "Aucun retrait trouvé pour le moment.", "hist_empty_retopup": "Aucune recharge trouvée pour le moment.", "nft_user_id_lbl": "ID Utilisateur NFT", "nft_value_lbl": "Valeur NFT", "btn_sale_big": "SALE (VENDRE)", "btn_sold_big": "SOLD (VENDU)", "btn_pol_sale_history": "Historique POL et Détails de Vente", "nft_pass_title": "POL-TITAN NFT", "nft_verified_chain": "VÉRIFIÉ SUR POLYGON", "toast_nft_not_eligible": "Votre NFT n'est pas encore éligible à la vente.", "toast_nft_locked": "Le NFT est en compte à rebours. SALE s'ouvrira à la fin.", "toast_nft_zero_val": "Aucune valeur POL disponible à vendre pour le moment.", "nav_royalty": "Revenus de Royalties", "hdr_royalty_income": "Revenus de Royalties", "desc_royalty_income": "Suivez vos royalties en attente en direct. Elles sont réglées automatiquement lors du retrait.", "btn_history": "Historique", "btn_direct_inc_history": "Historique Revenus Directs", "btn_direct_ids_history": "Historique IDs Directs", "btn_royalty_history": "Historique Royalties", "btn_withdraw_history": "Historique Retraits", "btn_retopup_history": "Historique Recharges", "btn_transfer_history": "Historique Transferts ID à ID", "hist_lbl_total_transferred": "Total Transféré", "hist_lbl_total_royalty": "Royalties En Attente", "hist_th_recipient": "ID Destinataire", "hist_empty_transfer": "Aucun transfert ID à ID trouvé pour le moment.", "hist_empty_royalty": "Aucun revenu de royalties enregistré pour le moment.", "lt_col_level": "Niveau", "lt_col_total_ids": "Total IDs", "lt_col_active_ids": "IDs Actifs", "lt_col_balance_days": "Solde 50j", "btn_click_here": "Cliquer Ici", "lt_total_row": "Total (L2–L11)", "ld_back_levels": "Retour aux Niveaux", "ld_open_genealogy": "Ouvrir en Généalogie", "ld_th_titans": "Total Titans", "ld_th_start_end": "Début / Fin", "ld_th_balance": "Jours Restants", "ld_days_left": "Jours Restants", "ld_active_green_note": "Les cartes vertes indiquent les IDs actifs dans la généalogie.", "ld_mode_all": "Tous les IDs", "ld_mode_active": "IDs Actifs", "ld_mode_balance": "Détails Solde 50 Jours", "gen_view_visual": "Arbre Visuel", "gen_view_levels": "Tous les Niveaux", "gen_swipe_hint": "Glissez pour explorer • Appuyez sur un ID pour ouvrir son arbre", "gen_you_label": "VOUS", "gen_no_directs_visual": "Aucun partenaire direct sous cet ID pour le moment.", "nav_repurchase": "Rachat", "kpi_tap_repurchase": "Voir Rachat et Transfert", "hdr_retopup_details": "Détails de Recharge et Plafond", "lbl_cur_max_cap": "Plafond 6x Actuel", "lbl_total_earned_gross": "Total Gagné (Brut)", "lbl_min_retopup": "Recharge Minimale", "hdr_repurchase_details": "Détails du Fonds de Rachat", "desc_repurchase_details": "Utilisez vos POL de Rachat pour recharger ou transférez-les ID à ID à tout membre POLTITAN enregistré.", "lbl_rep_avail_short": "Rachat Disponible", "lbl_rep_used_retopup": "Utilisé en Recharge", "btn_use_in_retopup": "Utiliser en Recharge →", "btn_repurchase_history": "Historique Fonds de Rachat", "hist_empty_repurchase": "Aucun mouvement enregistré dans le fonds de rachat.", "lp_nav_plan": "Plan", "lp_nav_how": "Comment ça Marche", "lp_nav_terms": "Conditions", "lp_btn_website": "Site Web", "lp_hero_badge": "Contrat Intelligent Vérifié · Polygon Mainnet", "lp_hero_title_1": "Protocole Décentralisé", "lp_hero_title_2": "de Revenus sur Polygon", "lp_hero_sub": "Démarrez avec 200 POL sur Polygon PoS. Débloquez un plafond 6x (1,200 POL), distribution quotidienne Titans Niveaux L2–L11, Royalties et POL-TITAN NFT — 100% on-chain.", "lp_stat_titan": "1 TITAN Aujourd'hui", "lp_stat_daily_pool": "Pool Quotidien Live", "lp_stat_nft_pool": "Pool NFT Live", "lp_sec_plan_tag": "PLAN COMPLET DU PROTOCOLE", "lp_sec_plan_title": "Comment Fonctionnent les Revenus POLTITAN", "lp_sec_how_tag": "GUIDE DE DÉMARRAGE RAPIDE", "lp_sec_how_title": "Rejoignez en 4 Étapes Simples On-Chain", "lp_sec_terms_tag": "TRANSPARENCE ET RÈGLES", "lp_sec_terms_title": "Termes et Conditions", "lp_cta_title": "Prêt à Lancer Votre Parcours POLTITAN ?", "lp_cta_sub": "Connectez votre portefeuille Polygon depuis MetaMask, Trust Wallet ou TokenPocket pour vous connecter ou activer votre compte de 200 POL.", "lbl_joined_on": "Date d'Inscription", "toast_sponsor_required": "Veuillez saisir un ID, nom d'utilisateur ou portefeuille de parrain.", "btn_copied": "Copié", "nft_sale_confirm": "Confirmer la VENTE de votre NFT pour {amt} POL ? Cette action est définitive.", "sponsor_checking": "Vérification de l'ID du parrain sur Polygon...", "sponsor_verified": "Parrain Vérifié", "sponsor_invalid": "ID de parrain introuvable. Veuillez saisir un ID, utilisateur ou portefeuille valide.", "sponsor_not_reg_wallet": "Cette adresse de portefeuille n'est pas enregistrée dans POL-TITAN.", "nav_total_team": "Équipe Totale (Par Niveau)", "kpi_total_team": "Équipe Totale", "kpi_tap_levels": "Détails Niveaux", "kpi_nft_pass": "POL-TITAN NFT", "kpi_tap_nft": "Voir NFT et Vente", "hdr_total_team": "Équipe Totale et Actifs", "desc_total_team": "Consultez votre équipe complète par niveau (L1–L11) et vos membres actifs. Appuyez sur un niveau ou membre pour les détails.", "tt_active_team": "Équipe Active", "tt_col_total": "Total", "tt_col_active": "Actifs", "tt_col_details": "Détails", "tt_total_all_row": "Total (L1–L11)", "tt_view_btn": "Voir →", "hdr_active_team_list": "Membres Actifs (L1–L11)", "tt_no_active": "Aucun membre actif trouvé pour le moment.", "nav_my_titans": "Mes Titans (Par Niveau)", "dash_this_id_titans": "Titans de cet ID", "dash_level_wise_link": "Par Niveau →", "kpi_my_titans_built": "Mes Titans Totaux", "hdr_my_titans_page": "Mes Titans — Par Niveau", "desc_my_titans_page": "Suivez les Titans gagnés par niveau (L2–L11), les niveaux débloqués et les POL quotidiens estimés.", "tb_total_built_lbl": "Total Titans sur cet ID", "tb_est_daily_lbl": "Gain Quotidien Est.", "tb_earning_titans": "Gagnent du POL Quotidien", "tb_locked_flashover": "Niveau Verrouillé", "tb_unlocked_lvls": "Niveaux Débloqués", "tb_active_l2_l11": "IDs Actifs (L2–L11)", "tb_unlock_progress_lbl": "Progression Déblocage (L2–L11)", "tb_unlock_rule_note": "2 Directs débloquent L2, 3 L3 … 11 Directs débloquent les 10 niveaux (L2–L11).", "tb_level_breakdown_hdr": "Titans par Niveau (L2 – L11)", "tb_tap_level_hint": "Appuyez sur un niveau", "tb_unlocked": "Débloqué", "tb_locked": "Verrouillé", "tb_all_unlocked": "Tous L2–L11 Débloqués !", "tb_next_utc": "Proch. UTC", "ld_not_active": "Non Actif", "ld_no_active_cycle": "Aucun ID Titan actif dans ce niveau pour le moment.", "ld_starts_tomorrow": "Démarre Proch. UTC", "hdr_confirm_nft_sale": "Confirmer la Vente NFT", "desc_confirm_nft_sale": "Voulez-vous vraiment vendre votre POL-TITAN NFT ? Cette vente unique est définitive. Appuyez sur Confirmer (OK) pour continuer.", "btn_cancel": "Annuler", "btn_confirm_ok": "Confirmer (OK)", "gen_tap_details_tip": "Appuyez sur un ID pour les détails", "ph_gen_search": "Rechercher ID, Utilisateur ou 0x...", "btn_search": "Rechercher", "btn_open_member_tree": "Ouvrir l'Arbre du Membre", "toast_member_not_found": "ID membre introuvable. Veuillez saisir un ID, utilisateur ou portefeuille valide.", "toast_copied_wallet": "Adresse du portefeuille copiée !", "gen_view_details": "Voir Détails"}, "ar": {"rpc_connecting": "جاري الاتصال...", "rpc_live": "مباشر · بوليجون", "rpc_live_full": "مباشر · بوليجون RPC", "rpc_busy": "الشبكة مشغولة", "rpc_offline": "غير متصل", "day_label": "يوم", "mobile_wallet_warn": "يرجى فتح poltitan.online داخل متصفح التطبيقات اللامركزية (decentralized application DApp Browser) في MetaMask أو Trust Wallet أو TokenPocket.", "wrong_net_auth": "شبكة خاطئة! يرجى التحويل إلى Polygon Mainnet.", "btn_switch": "تحويل", "btn_switch_network": "تحويل الشبكة", "tab_login": "تسجيل الدخول", "tab_join": "تسجيل جديد", "btn_auto_login": "دخول تلقائي بالمحفظة", "lbl_activation_pkg": "باقة التفعيل", "lbl_cap_badge": "سقف 6x = 1,200 POL", "lbl_wallet": "المحفظة", "lbl_balance": "الرصيد", "not_connected": "غير متصل", "lbl_sponsor_input": "معرف أو اسم أو محفظة الراعي (0x...)", "ph_sponsor_input": "أدخل معرف أو اسم أو عنوان الراعي 0x...", "btn_register_activate": "تسجيل وتفعيل (200 POL)", "join_hint": "بعد التسجيل يمكنك تعيين اسم مستخدم مخصص دائم من لوحة التحكم.", "wrong_net_top": "شبكة خاطئة. يرجى التحويل إلى Polygon.", "solvency_banner": "جدار الملاءة نشط — العجز المباشر:", "nav_grp_account": "الحساب", "nav_dashboard": "لوحة التحكم", "nav_level_tree": "شجرة المستويات اليومية", "nav_withdraw": "السحب والأرباح", "nav_retopup": "إعادة الشحن", "nav_grp_team": "الفريق والمجمعات", "nav_direct_team": "الفريق المباشر والإحالة", "nav_nft_pool": "POL-TITAN NFT", "nav_grp_protocol": "البروتوكول", "nav_creator": "تحكم خزينة المنشئ", "nav_grp_lang": "اللغة", "nav_logout": "تسجيل الخروج / تبديل الحساب", "status_active": "نشط", "status_inactive": "مكتمل السقف / غير نشط", "lbl_sponsor": "الراعي", "lbl_cap_progress": "تقدم سقف الأرباح 6x", "lbl_remaining_cap": "السقف المتبقي", "lbl_utc_cutoff": "توقيت UTC", "btn_withdraw": "سحب", "btn_retopup": "إعادة شحن", "titan_rate_title": "قيمة 1 تايتن اليوم", "titan_rate_live": "السعر اليومي المباشر", "titan_rate_pool": "المجمع اليومي:", "titan_rate_active": "التايتنز النشطون:", "hdr_failed_transfer": "استرداد التحويلات الفاشلة", "desc_failed_transfer": "رصيد التحويل الفاشل محفوظ بأمان في العقد. يمكنك المطالبة به أدناه.", "btn_claim_failed": "استرداد الرصيد", "hdr_custom_username": "تعيين اسم مستخدم دائم (مرة واحدة)", "badge_permanent": "دائم", "desc_custom_username": "4–20 حرفاً أو رقماً بدون مسافات.", "ph_new_username": "مثال titanuser01", "btn_check": "تحقق", "btn_save_username": "حفظ اسم المستخدم دائماً", "kpi_net_withdraw": "صافي السحب", "kpi_gross": "الإجمالي:", "kpi_directs": "الشركاء المباشرون", "kpi_tap_team": "عرض الفريق", "kpi_active_titans": "التايتنز النشطون لدي", "kpi_q_uq": "مؤهل / غير مؤهل", "kpi_repurchase": "رصيد إعادة الشراء", "kpi_retopup_transfer": "شحن / تحويل", "hdr_live_earnings": "أرصدة الأرباح المباشرة", "lbl_hold_bal": "الرصيد المحتجز", "lbl_pending_daily": "اليومي المعلق", "lbl_pending_royalty": "المكافآت المعلقة", "hdr_your_ref_link": "رابط الإحالة الخاص بك", "badge_live_link": "رابط مباشر", "btn_copy": "نسخ", "btn_copy_0x_link": "نسخ رابط 0x", "hdr_daily_level_tree": "شجرة المستويات اليومية والأنساب", "btn_scan_tree": "فحص / تحديث الشجرة", "desc_level_tree": "استعرض جميع المعرفات في مستوياتك (L1–L11)، حالة النشاط، عدد التايتنز وأيام الدفع (دورة 50 يوماً).", "lt_my_titans": "التايتنز النشطون لدي", "lt_today_rate": "1 تايتن اليوم", "lt_genealogy_ids": "معرفات الشبكة", "lt_active_ids": "المعرفات النشطة", "lt_filter_all": "كل المستويات", "lt_level_prefix": "مستوى", "lt_directs_tag": "مباشر", "lt_titans_tag": "تايتنز", "lt_th_id": "المعرف / المستخدم", "lt_th_status": "الحالة", "lt_th_days": "الأيام المدفوعة (50d)", "lt_no_ids": "لا توجد معرفات في هذا المستوى بعد.", "lt_scanning": "جاري فحص شجرة المستويات...", "lt_qualified": "مؤهل", "lt_unqualified": "غير مؤهل", "lt_direct_role": "مباشر L1", "lt_days_suffix": "/ 50 يوم", "lt_active_window": "نشط (50 يوم)", "lt_completed": "50 / 50 مكتمل", "hdr_withdraw_summary": "ملخص السحب والمدفوعات", "lbl_withdrawable_gross": "الإجمالي القابل للسحب", "lbl_net_to_wallet": "الصافي للمحفظة", "btn_withdraw_avail": "سحب POL المتاح", "hdr_batch_sync": "مزامنة الحساب بالدفعات", "badge_gas_opt": "أكثر من 50 يوماً", "desc_batch_sync": "لديك أرباح معلقة ولم تقم بالسحب أو المزامنة منذ أكثر من 50 يوماً. قم بالمزامنة مرة واحدة لتسوية مدفوعاتك.", "btn_sync_days": "مزامنة الأيام", "hdr_flex_retopup": "إعادة شحن مرنة", "badge_expand_cap": "توسيع سقف 6x", "lbl_avail_rep": "رصيد إعادة الشراء المتاح:", "lbl_total_retopup": "إجمالي مبلغ إعادة الشحن (POL)", "lbl_use_rep": "استخدام رصيد إعادة الشراء (POL)", "btn_use_max": "الحد الأقصى", "lbl_from_rep": "من إعادة الشراء", "lbl_fresh_pol": "POL جديد من المحفظة", "btn_confirm_retopup": "تأكيد إعادة الشحن", "hdr_transfer_rep": "تحويل رصيد إعادة الشراء", "lbl_recipient": "معرف أو اسم أو عنوان المستلم (0x...)", "ph_recipient": "معرف أو اسم أو 0x...", "lbl_amount_pol": "المبلغ (POL)", "btn_max": "الأقصى", "btn_transfer_rep": "تحويل POL", "hdr_share_ref": "مشاركة رابط الإحالة", "hdr_direct_referrals": "الإحالات المباشرة", "lbl_directs": "مباشر", "th_wallet": "عنوان المحفظة", "th_actions": "المستكشف", "empty_directs": "لا توجد إحالات مباشرة بعد.", "hdr_nft_pool": "POL-TITAN NFT", "lbl_unlock_cd": "العد التنازلي", "lbl_next_utc": "القطع القادم UTC", "lbl_tracked_liab": "الالتزامات المتتبعة", "lbl_royalty_achievers": "حائزو المكافآت", "lbl_total_rep_pool": "إجمالي مجمع إعادة الشراء", "hdr_creator_vault": "خزينة المنشئ والملاءة", "lbl_live_shortfall": "العجز المباشر", "lbl_alert_active": "التنبيه نشط", "lbl_contract_cash": "الرصيد النقدي للعقد", "lbl_est_outflow": "التدفق اليومي المقدر", "lbl_est_runway": "المدة المقدرة", "lbl_work_restarted": "إعادة التشغيل بعد المسح", "lbl_total_refilled": "إجمالي إعادة التعبئة", "lbl_total_swept": "إجمالي المسح التاريخي", "lbl_total_autorec": "إجمالي الاسترداد التلقائي", "lbl_sweep_count": "عدد عمليات المسح", "lbl_next_sweep": "المسح القادم (90 يوماً)", "hdr_refill_shortfall": "تعبئة العجز", "btn_fill_exact": "ملء العجز بالضبط", "btn_refill": "تعبئة", "hdr_flashover": "تحصيل الفائض", "lbl_flashover_addrs": "عناوين المحافظ المكتملة", "btn_collect_flashover": "تحصيل الفائض", "hdr_sweep": "مسح عدم النشاط (90 يوماً)", "desc_sweep": "يتفعل فقط بعد 90 يوماً من عدم النشاط.", "btn_exec_sweep": "تنفيذ مسح 90 يوماً", "toast_returned_login": "تم الرجوع إلى شاشة الدخول.", "toast_wallet_not_reg": "هذه المحفظة غير مسجلة بعد.", "toast_wallet_connected_join": "تم ربط المحفظة! أكمل التفعيل بـ 200 POL.", "toast_already_reg": "المحفظة مسجلة مسبقاً! جاري فتح لوحة التحكم...", "toast_sync_failed": "فشل مزامنة بيانات الحساب.", "toast_connect_first": "يرجى ربط محفظتك على شبكة Polygon أولاً.", "toast_copied_contract": "تم نسخ عنوان العقد!", "toast_copied_ref": "تم نسخ رابط الإحالة!", "toast_copied_wallet_ref": "تم نسخ رابط المحفظة!", "toast_refreshing": "جاري تحديث البيانات...", "toast_sponsor_not_found": "لم يتم العثور على معرف الراعي.", "toast_recipient_not_found": "لم يتم العثور على معرف المستلم.", "auth_today_titan": "1 TITAN اليوم", "lbl_user_id": "معرف المستخدم", "nft_card_series": "POL-TITAN NFT", "nft_card_owner_lbl": "مالك NFT", "nft_live_value_lbl": "قيمة NFT المباشرة", "nft_live_tag": "POL مباشر", "btn_sell_nft": "بيع NFT", "btn_nft_sold": "تم بيع NFT", "btn_nft_history": "سجل NFT", "hdr_nft_history": "سجل قيمة وبيع NFT", "tab_nft_credits": "سجل إضافة POL", "tab_nft_sale": "تفاصيل البيع", "nft_th_datetime": "التاريخ والوقت", "nft_th_added": "POL المضاف", "nft_th_total": "القيمة الإجمالية", "nft_no_credits": "لم يتم إضافة أي POL لهذا الـ NFT بعد. ستظهر الإضافات هنا تلقائياً بالتاريخ والوقت.", "nft_sale_receipt_title": "تم بيع NFT بنجاح", "nft_sale_not_sold": "لم يتم بيع هذا الـ NFT بعد. بمجرد التأهل وفتح القفل، انقر على بيع NFT لاستلام POL.", "nft_sale_status_lbl": "حالة البيع", "nft_sale_amount_lbl": "قيمة البيع", "nft_sale_time_lbl": "تاريخ ووقت البيع", "nft_sale_tx_lbl": "المعاملة", "nav_genealogy": "شجرة الأنساب", "hdr_genealogy": "شجرة الأنساب التفاعلية", "desc_genealogy": "انقر على أي معرف مستخدم لفتح شجرة أنسابه. استخدم زر الرجوع للعودة.", "btn_back": "رجوع", "btn_my_tree": "شجرتي", "gen_root_badge": "المستوى 0 • الجذر", "gen_total_team": "معرفات الشجرة", "gen_active_only": "النشطون فقط", "gen_open_tree": "افتح الشجرة ←", "gen_loading": "جاري تحميل شجرة الأنساب...", "gen_empty_branch": "لا توجد معرفات فرعية تحت هذا الحساب بعد.", "btn_refresh_hist": "تحديث", "hist_loading": "جاري مزامنة السجل من بوليجون...", "hist_lbl_total_direct_inc": "إجمالي الدخل المباشر", "hist_lbl_entries": "السجلات", "hist_lbl_total_directs": "إجمالي المعرفات المباشرة", "hist_lbl_active_directs": "المعرفات المباشرة النشطة", "hist_lbl_total_withdrawn": "إجمالي السحوبات", "hist_lbl_total_retopup": "إجمالي إعادة الشحن", "hist_th_source": "المصدر / التفاصيل", "hist_th_type": "النوع", "hist_th_amount": "المبلغ", "hist_th_tx": "المعاملة", "hist_th_cap": "سقف 6x", "hist_th_split": "إعادة شراء / جديد", "hist_empty_direct_inc": "لم يتم العثور على سجلات دخل مباشر بعد.", "hist_empty_direct_ids": "لا توجد معرفات مباشرة مسجلة بعد.", "hist_empty_withdraw": "لم يتم العثور على عمليات سحب بعد.", "hist_empty_retopup": "لم يتم العثور على عمليات إعادة شحن بعد.", "nft_user_id_lbl": "معرف مستخدم NFT", "nft_value_lbl": "قيمة NFT", "btn_sale_big": "SALE (بيع)", "btn_sold_big": "SOLD (تم البيع)", "btn_pol_sale_history": "سجل إضافة POL وتفاصيل البيع", "nft_pass_title": "POL-TITAN NFT", "nft_verified_chain": "موثق على بوليجون", "toast_nft_not_eligible": "رمز NFT الخاص بك غير مؤهل للبيع بعد.", "toast_nft_locked": "الـ NFT في العد التنازلي. سيفتح البيع عند انتهاء الوقت.", "toast_nft_zero_val": "لا توجد قيمة POL متاحة للبيع حالياً.", "nav_royalty": "دخل المكافآت", "hdr_royalty_income": "دخل المكافآت", "desc_royalty_income": "تتبع مكافآتك المعلقة مباشرة. يتم تسويتها تلقائياً عند السحب.", "btn_history": "السجل", "btn_direct_inc_history": "سجل الدخل المباشر", "btn_direct_ids_history": "سجل المعرفات المباشرة", "btn_royalty_history": "سجل المكافآت", "btn_withdraw_history": "سجل السحوبات", "btn_retopup_history": "سجل إعادة الشحن", "btn_transfer_history": "سجل التحويل بين المعرفات", "hist_lbl_total_transferred": "إجمالي التحويلات", "hist_lbl_total_royalty": "المكافآت المعلقة الحالية", "hist_th_recipient": "معرف المستلم", "hist_empty_transfer": "لم يتم العثور على تحويلات بين المعرفات بعد.", "hist_empty_royalty": "لا توجد سجلات مكافآت بعد.", "lt_col_level": "المستوى", "lt_col_total_ids": "إجمالي المعرفات", "lt_col_active_ids": "المعرفات النشطة", "lt_col_balance_days": "المتبقي 50 يوم", "btn_click_here": "اضغط هنا", "lt_total_row": "الإجمالي (L2–L11)", "ld_back_levels": "رجوع للمستويات", "ld_open_genealogy": "عرض في شجرة الأنساب", "ld_th_titans": "إجمالي التايتنز", "ld_th_start_end": "البداية / النهاية", "ld_th_balance": "الأيام المتبقية", "ld_days_left": "أيام متبقية", "ld_active_green_note": "البطاقات الخضراء تشير إلى المعرفات النشطة في شجرة الأنساب.", "ld_mode_all": "جميع المعرفات", "ld_mode_active": "المعرفات النشطة", "ld_mode_balance": "جدول الأيام المتبقية (50 يوم)", "gen_view_visual": "الشجرة المرئية", "gen_view_levels": "كل المستويات (L1–L11)", "gen_swipe_hint": "اسحب يميناً أو يساراً لاستكشاف الشجرة • انقر على أي معرف لفتح شجرته", "gen_you_label": "أنت", "gen_no_directs_visual": "لا يوجد شركاء مباشرون تحت هذا المعرف بعد.", "nav_repurchase": "إعادة الشراء", "kpi_tap_repurchase": "عرض إعادة الشراء والتحويل", "hdr_retopup_details": "تفاصيل إعادة الشحن والسقف", "lbl_cur_max_cap": "سقف 6x الحالي", "lbl_total_earned_gross": "إجمالي الأرباح", "lbl_min_retopup": "الحد الأدنى للشحن", "hdr_repurchase_details": "تفاصيل رصيد إعادة الشراء", "desc_repurchase_details": "استخدم رصيد إعادة الشراء لإعادة الشحن أو حوّله مباشرة إلى أي عضو مسجل في POLTITAN.", "lbl_rep_avail_short": "إعادة الشراء المتاح", "lbl_rep_used_retopup": "المستخدم في الشحن", "btn_use_in_retopup": "استخدام في إعادة الشحن ←", "btn_repurchase_history": "سجل رصيد إعادة الشراء", "hist_empty_repurchase": "لا توجد حركات مسجلة في رصيد إعادة الشراء بعد.", "lp_nav_plan": "الخطة", "lp_nav_how": "كيف يعمل", "lp_nav_terms": "الشروط", "lp_btn_website": "الموقع", "lp_hero_badge": "عقد ذكي موثق · Polygon Mainnet", "lp_hero_title_1": "بروتوكول لامركزي", "lp_hero_title_2": "للأرباح على بوليجون", "lp_hero_sub": "ابدأ بـ 200 POL على شبكة Polygon PoS. احصل على سقف أرباح 6x (1,200 POL)، وتوزيع يومي للتايتنز على المستويات L2–L11، ومكافآت الرويالتي، و POL-TITAN NFT — بشفافية كاملة على البلوكشين.", "lp_stat_titan": "قيمة 1 TITAN اليوم", "lp_stat_daily_pool": "المجمع اليومي المباشر", "lp_stat_nft_pool": "مجمع مكافآت NFT", "lp_sec_plan_tag": "خطة البروتوكول الكاملة", "lp_sec_plan_title": "كيف تعمل مصادر الدخل في POLTITAN", "lp_sec_how_tag": "دليل البدء السريع", "lp_sec_how_title": "انضم في 4 خطوات بسيطة على البلوكشين", "lp_sec_terms_tag": "الشفافية والقواعد", "lp_sec_terms_title": "الشروط والأحكام", "lp_cta_title": "هل أنت مستعد لبدء رحلتك مع POLTITAN؟", "lp_cta_sub": "اربط محفظة بوليجون الخاصة بك مباشرة عبر MetaMask أو Trust Wallet أو TokenPocket لتسجيل الدخول أو تفعيل حسابك بـ 200 POL.", "lbl_joined_on": "تاريخ التسجيل", "toast_sponsor_required": "يرجى إدخال معرف الراعي أو اسمه أو عنوان محفظته.", "btn_copied": "تم النسخ", "nft_sale_confirm": "هل تؤكد بيع الـ NFT مقابل {amt} POL؟ هذا إجراء دائم لمرة واحدة.", "sponsor_checking": "جاري التحقق من معرف الراعي على بوليجون...", "sponsor_verified": "راعٍ موثق", "sponsor_invalid": "لم يتم العثور على معرف الراعي. يرجى إدخال معرف أو اسم أو محفظة صالحة.", "sponsor_not_reg_wallet": "عنوان المحفظة هذا غير مسجل في POL-TITAN.", "nav_total_team": "إجمالي الفريق (حسب المستوى)", "kpi_total_team": "إجمالي الفريق", "kpi_tap_levels": "تفاصيل المستويات", "kpi_nft_pass": "POL-TITAN NFT", "kpi_tap_nft": "عرض NFT والبيع", "hdr_total_team": "إجمالي الفريق وتفاصيل النشطين", "desc_total_team": "اعرض فريقك الكامل حسب المستوى (L1–L11) والأعضاء النشطين. انقر على أي مستوى أو عضو للتفاصيل.", "tt_active_team": "الفريق النشط", "tt_col_total": "الإجمالي", "tt_col_active": "النشطون", "tt_col_details": "التفاصيل", "tt_total_all_row": "الإجمالي (L1–L11)", "tt_view_btn": "عرض ←", "hdr_active_team_list": "الأعضاء النشطون (L1–L11)", "tt_no_active": "لم يتم العثور على أعضاء نشطين بعد.", "nav_my_titans": "تايتنز الخاصة بي (حسب المستوى)", "dash_this_id_titans": "تايتنز هذا المعرف", "dash_level_wise_link": "حسب المستوى ←", "kpi_my_titans_built": "إجمالي التايتنز لدي", "hdr_my_titans_page": "تايتنز الخاصة بي — حسب المستوى", "desc_my_titans_page": "تتبع التايتنز المكتسبة من كل مستوى (L2–L11) وحالة فتح المستويات وقيمة POL اليومية المقدرة.", "tb_total_built_lbl": "إجمالي التايتنز على هذا المعرف", "tb_est_daily_lbl": "الأرباح اليومية المقدرة", "tb_earning_titans": "يكسبون POL يومياً", "tb_locked_flashover": "مستوى مقفل", "tb_unlocked_lvls": "المستويات المفتوحة", "tb_active_l2_l11": "المعرفات النشطة (L2–L11)", "tb_unlock_progress_lbl": "تقدم فتح المستويات (L2–L11)", "tb_unlock_rule_note": "مباشران يفتحان L2 و3 يفتحون L3 … و11 مباشراً يفتحون جميع المستويات العشرة (L2–L11).", "tb_level_breakdown_hdr": "التايتنز حسب المستوى (L2 – L11)", "tb_tap_level_hint": "انقر على المستوى", "tb_unlocked": "مفتوح", "tb_locked": "مقفل", "tb_all_unlocked": "تم فتح جميع L2–L11!", "tb_next_utc": "UTC القادم", "ld_not_active": "غير نشط", "ld_no_active_cycle": "لا توجد معرفات تايتن نشطة في هذا المستوى بعد.", "ld_starts_tomorrow": "يبدأ في UTC القادم", "hdr_confirm_nft_sale": "تأكيد بيع NFT", "desc_confirm_nft_sale": "هل أنت متأكد من بيع POL-TITAN NFT؟ هذا البيع دائم لمرة واحدة. اضغط على تأكيد (OK) للمتابعة إلى محفظتك.", "btn_cancel": "إلغاء", "btn_confirm_ok": "تأكيد (OK)", "gen_tap_details_tip": "انقر على أي معرف للتفاصيل", "ph_gen_search": "ابحث بالمعرف أو اسم المستخدم أو 0x...", "btn_search": "بحث", "btn_open_member_tree": "فتح شجرة العضو", "toast_member_not_found": "لم يتم العثور على معرف العضو. يرجى إدخال معرف أو اسم أو محفظة صالحة.", "toast_copied_wallet": "تم نسخ عنوان المحفظة!", "gen_view_details": "عرض التفاصيل"}, "mr": {"rpc_connecting": "RPC जोडत आहे...", "rpc_live": "लाइव्ह · पॉलीगन", "rpc_live_full": "लाइव्ह · पॉलीगन RPC", "rpc_busy": "RPC व्यस्त", "rpc_offline": "RPC ऑफलाइन", "day_label": "दिवस", "mobile_wallet_warn": "कृपया poltitan.online हे MetaMask, Trust Wallet किंवा TokenPocket decentralized application DApp Browser मध्ये उघडा.", "wrong_net_auth": "चुकीचे नेटवर्क! कृपया Polygon Mainnet निवडा.", "btn_switch": "बदला", "btn_switch_network": "नेटवर्क बदला", "tab_login": "लॉगिन", "tab_join": "नवीन जॉइनिंग", "btn_auto_login": "ऑटोमॅटिक वॉलेट लॉगिन", "lbl_activation_pkg": "अ‍ॅक्टिव्हेशन पॅकेज", "lbl_cap_badge": "6x कॅप = 1,200 POL", "lbl_wallet": "वॉलेट", "lbl_balance": "बॅलन्स", "not_connected": "कनेक्ट नाही", "lbl_sponsor_input": "स्पॉन्सर ID, युजरनेम किंवा वॉलेट (0x...)", "ph_sponsor_input": "स्पॉन्सर ID, युजरनेम किंवा 0x... टाका", "btn_register_activate": "नोंदणी आणि अ‍ॅक्टिव्हेट करा (200 POL)", "join_hint": "नोंदणीनंतर तुम्ही डॅशबोर्डवरून तुमचे कायमस्वरूपी कस्टम युजरनेम सेट करू शकता.", "wrong_net_top": "चुकीचे नेटवर्क. Polygon Mainnet वर स्विच करा.", "solvency_banner": "सॉल्व्हन्सी फायरवॉल सक्रिय — लाइव्ह शॉर्टफॉल:", "nav_grp_account": "खाते", "nav_dashboard": "डॅशबोर्ड", "nav_level_tree": "डेली लेव्हल ट्री", "nav_withdraw": "विड्रॉल आणि कमाई", "nav_retopup": "री-टॉपअप", "nav_grp_team": "टीम आणि पूल", "nav_direct_team": "डायरेक्ट टीम आणि रेफरल", "nav_nft_pool": "POL-TITAN NFT", "nav_grp_protocol": "प्रोटोकॉल", "nav_creator": "क्रिएटर व्हॉल्ट नियंत्रण", "nav_grp_lang": "भाषा", "nav_logout": "लॉगआउट / खाते बदला", "status_active": "सक्रिय", "status_inactive": "कॅप्ड / निष्क्रिय", "lbl_sponsor": "स्पॉन्सर", "lbl_cap_progress": "6x अर्निंग कॅप", "lbl_remaining_cap": "उर्वरित कॅप", "lbl_utc_cutoff": "UTC कटऑफ", "btn_withdraw": "विड्रॉ करा", "btn_retopup": "री-टॉपअप", "titan_rate_title": "आजचा 1 टायटन दर", "titan_rate_live": "लाइव्ह डेली दर", "titan_rate_pool": "डेली पूल:", "titan_rate_active": "सक्रिय टायटन्स:", "hdr_failed_transfer": "रिकव्हरेबल फेल्ड ट्रान्सफर", "desc_failed_transfer": "तुमचा मागील अयशस्वी ट्रान्सफर बॅलन्स कॉन्ट्रॅक्टमध्ये सुरक्षित आहे. खाली क्लेम करा.", "btn_claim_failed": "फेल्ड ट्रान्सफर क्लेम करा", "hdr_custom_username": "कस्टम युजरनेम सेट करा (1 वेळा)", "badge_permanent": "कायमस्वरूपी", "desc_custom_username": "स्पेसशिवाय 4–20 अक्षरे/अंक. एकदा सेव्ह केल्यावर ते तुमचे कायमचे रेफरल युजरनेम बनेल.", "ph_new_username": "उदा. titanuser01", "btn_check": "तपासा", "btn_save_username": "युजरनेम कायमचे सेव्ह करा", "kpi_net_withdraw": "नेट विड्रॉल", "kpi_gross": "ग्रॉस:", "kpi_directs": "डायरेक्ट पार्टनर्स", "kpi_tap_team": "टीम यादी पहा", "kpi_active_titans": "माझे सक्रिय टायटन्स", "kpi_q_uq": "क्वालिफाइड / अनक्वालिफाइड", "kpi_repurchase": "रीपरचेस बॅलन्स", "kpi_retopup_transfer": "री-टॉपअप / ट्रान्सफर", "hdr_live_earnings": "लाइव्ह अर्निंग बॅलन्स", "lbl_hold_bal": "होल्ड बॅलन्स", "lbl_pending_daily": "लाइव्ह पेंडिंग डेली", "lbl_pending_royalty": "पेंडिंग रॉयल्टी", "hdr_your_ref_link": "तुमची रेफरल लिंक", "badge_live_link": "लाइव्ह लिंक", "btn_copy": "कॉपी", "btn_copy_0x_link": "0x अ‍ॅड्रेस लिंक कॉपी करा", "hdr_daily_level_tree": "डेली लेव्हल ट्री आणि टायटन वंशावळ", "btn_scan_tree": "ट्री स्कॅन / रिफ्रेश करा", "desc_level_tree": "तुमच्या वंशावळीच्या प्रत्येक लेव्हलमधील (L1–L11) ID, सक्रिय स्थिती, एकूण टायटन्स आणि पेमेंटचे दिवस (50-दिवसांचे चक्र) पहा.", "lt_my_titans": "माझे सक्रिय टायटन्स", "lt_today_rate": "आजचा 1 टायटन", "lt_genealogy_ids": "वंशावळ IDs", "lt_active_ids": "सक्रिय IDs", "lt_filter_all": "सर्व लेव्हल्स", "lt_level_prefix": "लेव्हल", "lt_directs_tag": "डायरेक्ट", "lt_titans_tag": "टायटन्स", "lt_th_id": "ID / युजर", "lt_th_status": "स्थिती", "lt_th_days": "पेमेंट दिवस (50d)", "lt_no_ids": "या लेव्हलमध्ये अद्याप कोणताही ID नाही.", "lt_scanning": "पॉलीगनवर वंशावळ लेव्हल्स स्कॅन होत आहेत...", "lt_qualified": "क्वालिफाइड", "lt_unqualified": "अनक्वालिफाइड", "lt_direct_role": "डायरेक्ट L1", "lt_days_suffix": "/ 50 दिवस", "lt_active_window": "सक्रिय (50d)", "lt_completed": "50 / 50 पूर्ण", "hdr_withdraw_summary": "विड्रॉल आणि पेआउट सारांश", "lbl_withdrawable_gross": "विड्रॉएबल ग्रॉस", "lbl_net_to_wallet": "वॉलेटमध्ये नेट", "btn_withdraw_avail": "उपलब्ध POL विड्रॉ करा", "hdr_batch_sync": "बॅच सिंक खाते", "badge_gas_opt": "50+ दिवस पूर्ण", "desc_batch_sync": "तुमची पेंडिंग कमाई तयार आहे आणि तुम्ही 50+ दिवसांपासून विड्रॉ किंवा सिंक केलेले नाही. पेआउट सेटल करण्यासाठी एकदा सिंक करा.", "btn_sync_days": "दिवस सिंक करा", "hdr_flex_retopup": "फ्लेक्सिबल री-टॉपअप", "badge_expand_cap": "6x कॅप वाढवा", "lbl_avail_rep": "उपलब्ध रीपरचेस बॅलन्स:", "lbl_total_retopup": "एकूण री-टॉपअप रक्कम (POL)", "lbl_use_rep": "रीपरचेस बॅलन्स वापरा (POL)", "btn_use_max": "कमाल वापरा", "lbl_from_rep": "रीपरचेसमधून", "lbl_fresh_pol": "नवीन वॉलेट POL", "btn_confirm_retopup": "री-टॉपअप निश्चित करा", "hdr_transfer_rep": "रीपरचेस POL ट्रान्सफर करा", "lbl_recipient": "प्राप्तकर्ता ID, युजरनेम किंवा अ‍ॅड्रेस (0x...)", "ph_recipient": "ID, युजरनेम किंवा 0x... अ‍ॅड्रेस", "lbl_amount_pol": "रक्कम (POL)", "btn_max": "कमाल", "btn_transfer_rep": "रीपरचेस POL पाठवा", "hdr_share_ref": "तुमची रेफरल लिंक शेअर करा", "hdr_direct_referrals": "डायरेक्ट रेफरल्स", "lbl_directs": "डायरेक्ट", "th_wallet": "वॉलेट अ‍ॅड्रेस", "th_actions": "एक्सप्लोरर", "empty_directs": "अद्याप कोणतेही डायरेक्ट रेफरल्स नाहीत.", "hdr_nft_pool": "POL-TITAN NFT", "lbl_unlock_cd": "अनलॉक काउंटडाउन", "lbl_next_utc": "पुढील UTC कटऑफ", "lbl_tracked_liab": "ट्रॅक केलेल्या जबाबदाऱ्या", "lbl_royalty_achievers": "रॉयल्टी अचीव्हर्स", "lbl_total_rep_pool": "एकूण रीपरचेस पूल", "hdr_creator_vault": "क्रिएटर सॉल्व्हन्सी आणि व्हॉल्ट स्थिती", "lbl_live_shortfall": "लाइव्ह शॉर्टफॉल", "lbl_alert_active": "अलर्ट सक्रिय", "lbl_contract_cash": "कॉन्ट्रॅक्ट कॅश बॅलन्स", "lbl_est_outflow": "अंदाजित दैनिक आउटफ्लो", "lbl_est_runway": "अंदाजित रनवे", "lbl_work_restarted": "स्वीपनंतर काम पुन्हा सुरू", "lbl_total_refilled": "एकूण क्रिएटर रीफिल", "lbl_total_swept": "एकूण स्वीप इतिहास", "lbl_total_autorec": "एकूण ऑटो-रिकव्हर", "lbl_sweep_count": "स्वीप संख्या", "lbl_next_sweep": "पुढील 90-दिवस स्वीप", "hdr_refill_shortfall": "शॉर्टफॉल रीफिल करा", "btn_fill_exact": "अचूक शॉर्टफॉल भरा", "btn_refill": "रीफिल", "hdr_flashover": "कॅप्ड फ्लॅशओव्हर गोळा करा", "lbl_flashover_addrs": "कॅप्ड वॉलेट अ‍ॅड्रेस (स्वल्पविराम किंवा नवीन ओळ)", "btn_collect_flashover": "फ्लॅशओव्हर गोळा करा", "hdr_sweep": "90-दिवस निष्क्रियता स्वीप", "desc_sweep": "सलग 90 दिवस प्रोटोकॉल निष्क्रिय राहिल्यासच सक्षम होईल.", "btn_exec_sweep": "90-दिवस स्वीप चालवा", "toast_returned_login": "लॉगिन स्क्रीनवर परत आला आहात.", "toast_wallet_not_reg": "हे वॉलेट अद्याप POL-TITAN मध्ये नोंदणीकृत नाही.", "toast_wallet_connected_join": "वॉलेट जोडले गेले! जॉइन करण्यासाठी 200 POL ने अ‍ॅक्टिव्हेट करा.", "toast_already_reg": "हे वॉलेट आधीच नोंदणीकृत आहे! डॅशबोर्ड उघडत आहे...", "toast_sync_failed": "खाते डेटा सिंक होऊ शकला नाही.", "toast_connect_first": "प्रथम Polygon Mainnet वर तुमचे वॉलेट कनेक्ट करा.", "toast_copied_contract": "कॉन्ट्रॅक्ट अ‍ॅड्रेस कॉपी झाला!", "toast_copied_ref": "रेफरल लिंक कॉपी झाली!", "toast_copied_wallet_ref": "वॉलेट रेफरल लिंक कॉपी झाली!", "toast_refreshing": "लाइव्ह पॉलीगन डेटा रिफ्रेश होत आहे...", "toast_sponsor_not_found": "स्पॉन्सर ID सापडला नाही. कृपया वैध ID किंवा युजरनेम टाका.", "toast_recipient_not_found": "प्राप्तकर्ता ID सापडला नाही. कृपया पुन्हा प्रयत्न करा.", "auth_today_titan": "आजचा 1 TITAN", "lbl_user_id": "युजर ID", "nft_card_series": "POL-TITAN NFT", "nft_card_owner_lbl": "NFT मालक", "nft_live_value_lbl": "लाइव्ह NFT मूल्य", "nft_live_tag": "लाइव्ह POL", "btn_sell_nft": "NFT विका (Sell)", "btn_nft_sold": "NFT विकले गेले", "btn_nft_history": "NFT इतिहास", "hdr_nft_history": "NFT मूल्य आणि विक्री इतिहास", "tab_nft_credits": "POL जमा इतिहास", "tab_nft_sale": "विक्री तपशील", "nft_th_datetime": "तारीख आणि वेळ", "nft_th_added": "जमा POL", "nft_th_total": "एकूण मूल्य", "nft_no_credits": "या NFT मध्ये अद्याप कोणतेही POL जमा झालेले नाहीत. POL जमा होताच तारीख आणि वेळेसह येथे दिसेल.", "nft_sale_receipt_title": "NFT विक्री पूर्ण", "nft_sale_not_sold": "हे NFT अद्याप विकले गेलेले नाही. पात्र आणि अनलॉक झाल्यावर लाइव्ह POL मिळवण्यासाठी NFT विका वर टॅप करा.", "nft_sale_status_lbl": "विक्री स्थिती", "nft_sale_amount_lbl": "विक्री मूल्य", "nft_sale_time_lbl": "विक्रीची तारीख आणि वेळ", "nft_sale_tx_lbl": "व्यवहार", "nav_genealogy": "वंशावळ ट्री (Genealogy)", "hdr_genealogy": "इंटरअ‍ॅक्टिव्ह वंशावळ ट्री", "desc_genealogy": "कोणत्याही युजर ID वर टॅप करून त्याचे वंशावळ ट्री उघडा. मागे जाण्यासाठी बॅक बटण वापरा.", "btn_back": "मागे (Back)", "btn_my_tree": "माझे ट्री", "gen_root_badge": "लेव्हल 0 • रूट", "gen_total_team": "ट्री IDs", "gen_active_only": "फक्त सक्रिय", "gen_open_tree": "ट्री उघडा →", "gen_loading": "पॉलीगनवरून वंशावळ ट्री लोड होत आहे...", "gen_empty_branch": "या खात्याखाली अद्याप कोणतेही डाउनलाइन ID नाहीत.", "btn_refresh_hist": "रिफ्रेश", "hist_loading": "पॉलीगनवरून ऑन-चेन इतिहास लोड होत आहे...", "hist_lbl_total_direct_inc": "एकूण डायरेक्ट इनकम", "hist_lbl_entries": "नोंदी", "hist_lbl_total_directs": "एकूण डायरेक्ट IDs", "hist_lbl_active_directs": "सक्रिय डायरेक्ट IDs", "hist_lbl_total_withdrawn": "एकूण विड्रॉल", "hist_lbl_total_retopup": "एकूण री-टॉपअप", "hist_th_source": "स्रोत / तपशील", "hist_th_type": "प्रकार", "hist_th_amount": "रक्कम", "hist_th_tx": "व्यवहार", "hist_th_cap": "6x कॅप", "hist_th_split": "रीपरचेस / नवीन POL", "hist_empty_direct_inc": "अद्याप कोणतीही डायरेक्ट इनकम नोंद सापडली नाही.", "hist_empty_direct_ids": "तुमच्या रेफरलखाली अद्याप कोणताही डायरेक्ट ID नाही.", "hist_empty_withdraw": "अद्याप कोणताही विड्रॉल व्यवहार सापडला नाही.", "hist_empty_retopup": "अद्याप कोणताही री-टॉपअप व्यवहार सापडला नाही.", "nft_user_id_lbl": "NFT युजर ID", "nft_value_lbl": "NFT मूल्य", "btn_sale_big": "SALE (विका)", "btn_sold_big": "SOLD (विकले)", "btn_pol_sale_history": "POL क्रेडिट इतिहास आणि विक्री तपशील", "nft_pass_title": "POL-TITAN NFT", "nft_verified_chain": "पॉलीगनवर सत्यापित", "toast_nft_not_eligible": "तुमचे NFT अद्याप विक्रीसाठी पात्र नाही.", "toast_nft_locked": "NFT अनलॉक काउंटडाउनमध्ये आहे. वेळ पूर्ण झाल्यावर SALE सुरू होईल.", "toast_nft_zero_val": "सध्या विक्रीसाठी कोणतेही POL मूल्य उपलब्ध नाही.", "nav_royalty": "रॉयल्टी इनकम", "hdr_royalty_income": "रॉयल्टी इनकम", "desc_royalty_income": "तुमची लाइव्ह पेंडिंग रॉयल्टी आणि ग्लोबल रॉयल्टी स्थिती पहा. विड्रॉ करताना ती आपोआप जमा होते.", "btn_history": "इतिहास (History)", "btn_direct_inc_history": "डायरेक्ट इनकम इतिहास", "btn_direct_ids_history": "डायरेक्ट ID इतिहास", "btn_royalty_history": "रॉयल्टी इतिहास", "btn_withdraw_history": "विड्रॉल इतिहास", "btn_retopup_history": "री-टॉपअप इतिहास", "btn_transfer_history": "ID-to-ID ट्रान्सफर इतिहास", "hist_lbl_total_transferred": "एकूण ट्रान्सफर", "hist_lbl_total_royalty": "सध्याची पेंडिंग रॉयल्टी", "hist_th_recipient": "प्राप्तकर्ता ID", "hist_empty_transfer": "अद्याप कोणतेही ID-to-ID रीपरचेस फंड ट्रान्सफर सापडले नाही.", "hist_empty_royalty": "अद्याप कोणतीही रॉयल्टी नोंद नाही. रॉयल्टी जमा झाल्यावर तारीख व वेळेसह येथे दिसेल.", "lt_col_level": "लेव्हल", "lt_col_total_ids": "एकूण IDs", "lt_col_active_ids": "सक्रिय IDs", "lt_col_balance_days": "50 दिवस शिल्लक", "btn_click_here": "क्लिक करा", "lt_total_row": "एकूण (L2–L11)", "ld_back_levels": "लेव्हल्सवर परत", "ld_open_genealogy": "वंशावळीत पहा", "ld_th_titans": "एकूण टायटन्स", "ld_th_start_end": "सुरू / शेवट तारीख", "ld_th_balance": "शिल्लक दिवस", "ld_days_left": "दिवस शिल्लक", "ld_active_green_note": "हिरव्या रंगाचे कार्ड वंशावळीतील सक्रिय IDs दर्शवतात.", "ld_mode_all": "सर्व IDs", "ld_mode_active": "सक्रिय IDs", "ld_mode_balance": "50-दिवस शिल्लक तपशील", "gen_view_visual": "व्हिज्युअल ट्री", "gen_view_levels": "सर्व लेव्हल्स (L1–L11)", "gen_swipe_hint": "ट्री पाहण्यासाठी डावीकडे/उजवीकडे स्वाइप करा • कोणत्याही ID वर टॅप करा", "gen_you_label": "तुम्ही (YOU)", "gen_no_directs_visual": "या ID खाली अद्याप कोणताही डायरेक्ट पार्टनर नाही.", "nav_repurchase": "रीपरचेस", "kpi_tap_repurchase": "रीपरचेस आणि ट्रान्सफर पहा", "hdr_retopup_details": "री-टॉपअप आणि कॅप तपशील", "lbl_cur_max_cap": "सध्याचा 6x कमाल कॅप", "lbl_total_earned_gross": "एकूण कमाई (ग्रॉस)", "lbl_min_retopup": "किमान री-टॉपअप", "hdr_repurchase_details": "रीपरचेस फंड तपशील", "desc_repurchase_details": "तुमचा रीपरचेस POL री-टॉपअपसाठी वापरा किंवा कोणत्याही नोंदणीकृत POLTITAN सदस्याला ID-to-ID ट्रान्सफर करा.", "lbl_rep_avail_short": "उपलब्ध रीपरचेस", "lbl_rep_used_retopup": "री-टॉपअपमध्ये वापरले", "btn_use_in_retopup": "री-टॉपअपमध्ये वापरा →", "btn_repurchase_history": "रीपरचेस फंड इतिहास", "hist_empty_repurchase": "अद्याप रीपरचेस फंडात कोणतीही नोंद नाही.", "lp_nav_plan": "प्लॅन", "lp_nav_how": "कसे कार्य करते", "lp_nav_terms": "नियम व अटी", "lp_btn_website": "वेबसाइट", "lp_hero_badge": "सत्यापित स्मार्ट कॉन्ट्रॅक्ट · Polygon Mainnet", "lp_hero_title_1": "विकेंद्रित", "lp_hero_title_2": "पॉलीगन इनकम प्रोटोकॉल", "lp_hero_sub": "Polygon PoS वर 200 POL ने सुरुवात करा. 6x अर्निंग कॅप (1,200 POL), लेव्हल L2–L11 डेली टायटन वितरण, रॉयल्टी पूल आणि जेनेसिस POL-TITAN NFT मिळवा — 100% ऑन-चेन पारदर्शक.", "lp_stat_titan": "आजचा 1 TITAN", "lp_stat_daily_pool": "लाइव्ह डेली पूल", "lp_stat_nft_pool": "NFT रिवॉर्ड पूल", "lp_sec_plan_tag": "संपूर्ण प्रोटोकॉल प्लॅन", "lp_sec_plan_title": "POLTITAN इनकम प्लॅन कसा कार्य करतो", "lp_sec_how_tag": "त्वरित सुरुवात मार्गदर्शक", "lp_sec_how_title": "4 सोप्या ऑन-चेन पायऱ्यांमध्ये सामील व्हा", "lp_sec_terms_tag": "पारदर्शकता आणि नियम", "lp_sec_terms_title": "नियम व अटी (Terms & Conditions)", "lp_cta_title": "POLTITAN प्रवास सुरू करण्यासाठी तयार आहात का?", "lp_cta_sub": "लॉगिन करण्यासाठी किंवा तुमचे 200 POL खाते अ‍ॅक्टिव्हेट करण्यासाठी MetaMask, Trust Wallet किंवा TokenPocket मधून थेट वॉलेट कनेक्ट करा.", "lbl_joined_on": "जॉइनिंग तारीख", "toast_sponsor_required": "कृपया स्पॉन्सर ID, युजरनेम किंवा वॉलेट अ‍ॅड्रेस टाका.", "btn_copied": "कॉपी झाले", "nft_sale_confirm": "तुम्ही तुमचे NFT {amt} POL मध्ये विकायला तयार आहात का? हा 1-वेळचा कायमस्वरूपी क्लेम आहे.", "sponsor_checking": "पॉलीगनवर स्पॉन्सर ID तपासला जात आहे...", "sponsor_verified": "सत्यापित स्पॉन्सर", "sponsor_invalid": "स्पॉन्सर ID सापडला नाही. कृपया वैध स्पॉन्सर ID, युजरनेम किंवा वॉलेट टाका.", "sponsor_not_reg_wallet": "हा वॉलेट अ‍ॅड्रेस POL-TITAN मध्ये नोंदणीकृत नाही.", "nav_total_team": "टोटल टीम (लेव्हलनुसार)", "kpi_total_team": "टोटल टीम", "kpi_tap_levels": "लेव्हल तपशील", "kpi_nft_pass": "POL-TITAN NFT", "kpi_tap_nft": "NFT आणि विक्री पहा", "hdr_total_team": "टोटल टीम आणि सक्रिय तपशील", "desc_total_team": "तुमची संपूर्ण लेव्हलनुसार टीम (L1–L11) आणि सक्रिय सदस्य पहा. संपूर्ण तपशीलासाठी कोणत्याही लेव्हल किंवा सदस्यावर टॅप करा.", "tt_active_team": "सक्रिय टीम", "tt_col_total": "एकूण टीम", "tt_col_active": "सक्रिय टीम", "tt_col_details": "तपशील", "tt_total_all_row": "एकूण (L1–L11)", "tt_view_btn": "पहा →", "hdr_active_team_list": "सक्रिय टीम सदस्य (L1–L11)", "tt_no_active": "अद्याप कोणताही सक्रिय टीम सदस्य सापडला नाही.", "nav_my_titans": "माझे टायटन्स (लेव्हलनुसार)", "dash_this_id_titans": "या ID चे टायटन्स", "dash_level_wise_link": "लेव्हलनुसार →", "kpi_my_titans_built": "माझे एकूण टायटन्स", "hdr_my_titans_page": "माझे टायटन्स — लेव्हलनुसार", "desc_my_titans_page": "प्रत्येक लेव्हलमधून (L2–L11) मिळालेले टायटन्स, अनलॉक स्थिती आणि अंदाजित दैनिक POL पहा.", "tb_total_built_lbl": "या ID वर तयार एकूण टायटन्स", "tb_est_daily_lbl": "अंदाजित दैनिक कमाई", "tb_earning_titans": "दैनिक POL कमावत आहेत", "tb_locked_flashover": "लॉक्ड लेव्हल", "tb_unlocked_lvls": "अनलॉक लेव्हल्स", "tb_active_l2_l11": "सक्रिय IDs (L2–L11)", "tb_unlock_progress_lbl": "लेव्हल अनलॉक प्रगती (L2–L11)", "tb_unlock_rule_note": "2 डायरेक्टवर L2, 3 वर L3 … 11 डायरेक्टवर सर्व 10 टायटन लेव्हल्स (L2–L11) अनलॉक होतात.", "tb_level_breakdown_hdr": "लेव्हलनुसार टायटन्स (L2 – L11)", "tb_tap_level_hint": "IDs साठी लेव्हल टॅप करा", "tb_unlocked": "अनलॉक", "tb_locked": "लॉक्ड", "tb_all_unlocked": "सर्व L2–L11 अनलॉक आहेत!", "tb_next_utc": "पुढील UTC", "ld_not_active": "सक्रिय नाही", "ld_no_active_cycle": "या लेव्हलमध्ये अद्याप कोणताही सक्रिय टायटन ID नाही.", "ld_starts_tomorrow": "पुढील UTC पासून सुरू", "hdr_confirm_nft_sale": "NFT विक्री निश्चित करा", "desc_confirm_nft_sale": "तुम्हाला खरोखर तुमचे POL-TITAN NFT विकायचे आहे का? ही 1-वेळची कायमस्वरूपी विक्री आहे. पुढे जाण्यासाठी Confirm (OK) वर क्लिक करा.", "btn_cancel": "रद्द करा (Cancel)", "btn_confirm_ok": "Confirm (OK)", "gen_tap_details_tip": "तपशीलासाठी ID टॅप करा", "ph_gen_search": "सदस्य ID, युजरनेम किंवा 0x... शोधा", "btn_search": "शोधा", "btn_open_member_tree": "सदस्य ट्री उघडा", "toast_member_not_found": "सदस्य ID सापडला नाही. कृपया वैध ID, युजरनेम किंवा वॉलेट टाका.", "toast_copied_wallet": "वॉलेट अ‍ॅड्रेस कॉपी झाला!", "gen_view_details": "तपशील पहा"}, "te": {"rpc_connecting": "RPC కనెక్ట్ అవుతోంది...", "rpc_live": "లైవ్ · పాలిగాన్", "rpc_live_full": "లైవ్ · పాలిగాన్ RPC", "rpc_busy": "RPC బిజీగా ఉంది", "rpc_offline": "RPC ఆఫ్‌లైన్", "day_label": "రోజు", "mobile_wallet_warn": "దయచేసి MetaMask, Trust Wallet లేదా TokenPocket decentralized application DApp Browser లో poltitan.online ను తెరవండి.", "wrong_net_auth": "తప్పు నెట్‌వర్క్! దయచేసి Polygon Mainnet కు మారండి.", "btn_switch": "మార్చు", "btn_switch_network": "నెట్‌వర్క్ మార్చు", "tab_login": "లాగిన్", "tab_join": "కొత్త జాయినింగ్", "btn_auto_login": "ఆటోమేటిక్ వాలెట్ లాగిన్", "lbl_activation_pkg": "యాక్టివేషన్ ప్యాకేజీ", "lbl_cap_badge": "6x క్యాప్ = 1,200 POL", "lbl_wallet": "వాలెట్", "lbl_balance": "బ్యాలెన్స్", "not_connected": "కనెక్ట్ కాలేదు", "lbl_sponsor_input": "స్పాన్సర్ ID, యూజర్‌నేమ్ లేదా వాలెట్ (0x...)", "ph_sponsor_input": "స్పాన్సర్ ID, యూజర్‌నేమ్ లేదా 0x... నమోదు చేయండి", "btn_register_activate": "రిజిస్టర్ & యాక్టివేట్ (200 POL)", "join_hint": "రిజిస్ట్రేషన్ తర్వాత మీరు డాష్‌బోర్డ్ నుండి మీ శాశ్వత కస్టమ్ యూజర్‌నేమ్‌ను సెట్ చేసుకోవచ్చు.", "wrong_net_top": "తప్పు నెట్‌వర్క్. Polygon Mainnet కు మారండి.", "solvency_banner": "సాల్వెన్సీ ఫైర్‌వాల్ యాక్టివ్ — లైవ్ షార్ట్‌ఫాల్:", "nav_grp_account": "ఖాతా", "nav_dashboard": "డాష్‌బోర్డ్", "nav_level_tree": "డైలీ లెవల్ ట్రీ", "nav_withdraw": "విత్‌డ్రా & ఆదాయం", "nav_retopup": "రీ-టాపప్", "nav_grp_team": "టీమ్ & పూల్స్", "nav_direct_team": "డైరెక్ట్ టీమ్ & రిఫరల్", "nav_nft_pool": "POL-TITAN NFT", "nav_grp_protocol": "ప్రోటోకాల్", "nav_creator": "క్రియేటర్ వాల్ట్ కంట్రోల్స్", "nav_grp_lang": "భాష", "nav_logout": "లాగౌట్ / ఖాతా మార్చు", "status_active": "యాక్టివ్", "status_inactive": "క్యాప్డ్ / నిష్క్రియం", "lbl_sponsor": "స్పాన్సర్", "lbl_cap_progress": "6x ఆదాయ క్యాప్", "lbl_remaining_cap": "మిగిలిన క్యాప్", "lbl_utc_cutoff": "UTC కటాఫ్", "btn_withdraw": "విత్‌డ్రా", "btn_retopup": "రీ-టాపప్", "titan_rate_title": "నేటి 1 టైటాన్ విలువ", "titan_rate_live": "లైవ్ డైలీ రేటు", "titan_rate_pool": "డైలీ పూల్:", "titan_rate_active": "యాక్టివ్ టైటాన్స్:", "hdr_failed_transfer": "రికవరబుల్ ఫెయిల్డ్ ట్రాన్స్‌ఫర్", "desc_failed_transfer": "మీ మునుపటి విఫలమైన ట్రాన్స్‌ఫర్ బ్యాలెన్స్ కాంట్రాక్ట్‌లో సురక్షితంగా ఉంది. క్రింద క్లెయిమ్ చేయండి.", "btn_claim_failed": "ఫెయిల్డ్ ట్రాన్స్‌ఫర్ క్లెయిమ్ చేయండి", "hdr_custom_username": "కస్టమ్ యూజర్‌నేమ్ సెట్ చేయండి (1 సారి)", "badge_permanent": "శాశ్వతం", "desc_custom_username": "స్పేస్ లేకుండా 4–20 అక్షరాలు/అంకెలు. ఒకసారి సేవ్ చేస్తే ఇది మీ శాశ్వత రిఫరల్ యూజర్‌నేమ్ అవుతుంది.", "ph_new_username": "ఉదా. titanuser01", "btn_check": "తనిఖీ", "btn_save_username": "యూజర్‌నేమ్‌ను శాశ్వతంగా సేవ్ చేయండి", "kpi_net_withdraw": "నెట్ విత్‌డ్రా", "kpi_gross": "గ్రాస్:", "kpi_directs": "డైరెక్ట్ పార్ట్‌నర్స్", "kpi_tap_team": "టీమ్ జాబితా చూడండి", "kpi_active_titans": "నా యాక్టివ్ టైటాన్స్", "kpi_q_uq": "క్వాలిఫైడ్ / అన్‌క్వాలిఫైడ్", "kpi_repurchase": "రీపర్చేజ్ బ్యాలెన్స్", "kpi_retopup_transfer": "రీ-టాపప్ / ట్రాన్స్‌ఫర్", "hdr_live_earnings": "లైవ్ ఆదాయ బ్యాలెన్స్‌లు", "lbl_hold_bal": "హోల్డ్ బ్యాలెన్స్", "lbl_pending_daily": "లైవ్ పెండింగ్ డైలీ", "lbl_pending_royalty": "పెండింగ్ రాయల్టీ", "hdr_your_ref_link": "మీ రిఫరల్ లింక్", "badge_live_link": "లైవ్ లింక్", "btn_copy": "కాపీ", "btn_copy_0x_link": "0x అడ్రస్ లింక్ కాపీ చేయండి", "hdr_daily_level_tree": "డైలీ లెవల్ ట్రీ & టైటాన్ వంశావళి", "btn_scan_tree": "ట్రీ స్కాన్ / రిఫ్రెష్", "desc_level_tree": "మీ వంశావళిలోని ప్రతి లెవల్ (L1–L11) IDs, యాక్టివ్ స్థితి, మొత్తం టైటాన్స్ మరియు చెల్లింపు రోజులు (50-రోజుల చక్రం) చూడండి.", "lt_my_titans": "నా యాక్టివ్ టైటాన్స్", "lt_today_rate": "నేటి 1 టైటాన్", "lt_genealogy_ids": "వంశావళి IDs", "lt_active_ids": "యాక్టివ్ IDs", "lt_filter_all": "అన్ని లెవల్స్", "lt_level_prefix": "లెవల్", "lt_directs_tag": "డైరెక్ట్", "lt_titans_tag": "టైటాన్స్", "lt_th_id": "ID / యూజర్", "lt_th_status": "స్థితి", "lt_th_days": "చెల్లించిన రోజులు (50d)", "lt_no_ids": "ఈ లెవల్‌లో ఇంకా IDs లేవు.", "lt_scanning": "పాలిగాన్‌లో వంశావళి లెవల్స్ స్కాన్ అవుతున్నాయి...", "lt_qualified": "క్వాలిఫైడ్", "lt_unqualified": "అన్‌క్వాలిఫైడ్", "lt_direct_role": "డైరెక్ట్ L1", "lt_days_suffix": "/ 50 రోజులు", "lt_active_window": "యాక్టివ్ (50d)", "lt_completed": "50 / 50 పూర్తి", "hdr_withdraw_summary": "విత్‌డ్రా & పేఅవుట్ సారాంశం", "lbl_withdrawable_gross": "విత్‌డ్రా చేయదగిన గ్రాస్", "lbl_net_to_wallet": "వాలెట్‌కు నెట్", "btn_withdraw_avail": "అందుబాటులో ఉన్న POL విత్‌డ్రా చేయండి", "hdr_batch_sync": "బ్యాచ్ సింక్ ఖాతా", "badge_gas_opt": "50+ రోజులు", "desc_batch_sync": "మీకు పెండింగ్ ఆదాయం ఉంది మరియు 50+ రోజులుగా విత్‌డ్రా లేదా సింక్ చేయలేదు. మీ పేఅవుట్ సెటిల్ చేయడానికి ఒకసారి సింక్ చేయండి.", "btn_sync_days": "రోజులు సింక్ చేయండి", "hdr_flex_retopup": "ఫ్లెక్సిబుల్ రీ-టాపప్", "badge_expand_cap": "6x క్యాప్ పెంచండి", "lbl_avail_rep": "అందుబాటులో ఉన్న రీపర్చేజ్ బ్యాలెన్స్:", "lbl_total_retopup": "మొత్తం రీ-టాపప్ మొత్తం (POL)", "lbl_use_rep": "రీపర్చేజ్ బ్యాలెన్స్ ఉపయోగించండి (POL)", "btn_use_max": "గరిష్టం వాడు", "lbl_from_rep": "రీపర్చేజ్ నుండి", "lbl_fresh_pol": "కొత్త వాలెట్ POL", "btn_confirm_retopup": "రీ-టాపప్ నిర్ధారించండి", "hdr_transfer_rep": "రీపర్చేజ్ POL బదిలీ", "lbl_recipient": "గ్రహీత ID, యూజర్‌నేమ్ లేదా అడ్రస్ (0x...)", "ph_recipient": "ID, యూజర్‌నేమ్ లేదా 0x...", "lbl_amount_pol": "మొత్తం (POL)", "btn_max": "గరిష్టం", "btn_transfer_rep": "రీపర్చేజ్ POL పంపండి", "hdr_share_ref": "మీ రిఫరల్ లింక్ షేర్ చేయండి", "hdr_direct_referrals": "డైరెక్ట్ రిఫరల్స్", "lbl_directs": "డైరెక్ట్", "th_wallet": "వాలెట్ అడ్రస్", "th_actions": "ఎక్స్‌ప్లోరర్", "empty_directs": "ఇంకా డైరెక్ట్ రిఫరల్స్ లేవు.", "hdr_nft_pool": "POL-TITAN NFT", "lbl_unlock_cd": "అన్‌లాక్ కౌంట్‌డౌన్", "lbl_next_utc": "తదుపరి UTC కటాఫ్", "lbl_tracked_liab": "ట్రాక్డ్ బాధ్యతలు", "lbl_royalty_achievers": "రాయల్టీ అచీవర్స్", "lbl_total_rep_pool": "మొత్తం రీపర్చేజ్ పూల్", "hdr_creator_vault": "క్రియేటర్ సాల్వెన్సీ & వాల్ట్ స్థితి", "lbl_live_shortfall": "లైవ్ షార్ట్‌ఫాల్", "lbl_alert_active": "అలర్ట్ యాక్టివ్", "lbl_contract_cash": "కాంట్రాక్ట్ క్యాష్ బ్యాలెన్స్", "lbl_est_outflow": "అంచనా రోజువారీ అవుట్‌ఫ్లో", "lbl_est_runway": "అంచనా రన్‌వే", "lbl_work_restarted": "స్వీప్ తర్వాత పని పునఃప్రారంభం", "lbl_total_refilled": "మొత్తం క్రియేటర్ రీఫిల్", "lbl_total_swept": "మొత్తం స్వీప్ చరిత్ర", "lbl_total_autorec": "మొత్తం ఆటో-రికవర్", "lbl_sweep_count": "స్వీప్ సంఖ్య", "lbl_next_sweep": "తదుపరి 90-రోజుల స్వీప్", "hdr_refill_shortfall": "షార్ట్‌ఫాల్ రీఫిల్ చేయండి", "btn_fill_exact": "ఖచ్చితమైన షార్ట్‌ఫాల్ పూరించండి", "btn_refill": "రీఫిల్", "hdr_flashover": "క్యాప్డ్ ఫ్లాష్‌ఓవర్ సేకరించండి", "lbl_flashover_addrs": "క్యాప్డ్ వాలెట్ అడ్రస్‌లు (కామా లేదా కొత్త లైన్)", "btn_collect_flashover": "ఫ్లాష్‌ఓవర్ సేకరించండి", "hdr_sweep": "90-రోజుల నిష్క్రియత స్వీప్", "desc_sweep": "వరుసగా 90 రోజులు ప్రోటోకాల్ నిష్క్రియంగా ఉన్నప్పుడే ప్రారంభించబడుతుంది.", "btn_exec_sweep": "90-రోజుల స్వీప్ అమలు చేయండి", "toast_returned_login": "లాగిన్ స్క్రీన్‌కు తిరిగి వచ్చారు.", "toast_wallet_not_reg": "ఈ వాలెట్ ఇంకా POL-TITAN లో నమోదు కాలేదు.", "toast_wallet_connected_join": "వాలెట్ కనెక్ట్ అయింది! జాయిన్ అవ్వడానికి 200 POL తో యాక్టివేట్ చేయండి.", "toast_already_reg": "ఈ వాలెట్ ఇప్పటికే నమోదైంది! డాష్‌బోర్డ్ తెరుస్తోంది...", "toast_sync_failed": "ఖాతా డేటా సింక్ విఫలమైంది.", "toast_connect_first": "ముందుగా Polygon Mainnet లో మీ వాలెట్ కనెక్ట్ చేయండి.", "toast_copied_contract": "కాంట్రాక్ట్ అడ్రస్ కాపీ అయింది!", "toast_copied_ref": "రిఫరల్ లింక్ కాపీ అయింది!", "toast_copied_wallet_ref": "వాలెట్ రిఫరల్ లింక్ కాపీ అయింది!", "toast_refreshing": "లైవ్ పాలిగాన్ డేటా రిఫ్రెష్ అవుతోంది...", "toast_sponsor_not_found": "స్పాన్సర్ ID కనుగొనబడలేదు. సరైన ID లేదా యూజర్‌నేమ్ ఇవ్వండి.", "toast_recipient_not_found": "గ్రహీత ID కనుగొనబడలేదు. మళ్ళీ ప్రయత్నించండి.", "auth_today_titan": "నేటి 1 TITAN", "lbl_user_id": "యూజర్ ID", "nft_card_series": "POL-TITAN NFT", "nft_card_owner_lbl": "NFT యజమాని", "nft_live_value_lbl": "లైవ్ NFT విలువ", "nft_live_tag": "లైవ్ POL", "btn_sell_nft": "NFT అమ్మండి", "btn_nft_sold": "NFT అమ్ముడైంది", "btn_nft_history": "NFT హిస్టరీ", "hdr_nft_history": "NFT విలువ & అమ్మకం హిస్టరీ", "tab_nft_credits": "POL జమ అయిన వివరాలు", "tab_nft_sale": "అమ్మకం వివరాలు", "nft_th_datetime": "తేదీ & సమయం", "nft_th_added": "జమ POL", "nft_th_total": "మొత్తం విలువ", "nft_no_credits": "ఈ NFT లో ఇంకా POL జమ కాలేదు. POL జమ అయిన వెంటనే తేదీ మరియు సమయంతో ఇక్కడ కనిపిస్తుంది.", "nft_sale_receipt_title": "NFT అమ్మకం పూర్తయింది", "nft_sale_not_sold": "ఈ NFT ఇంకా అమ్మబడలేదు. అర్హత మరియు అన్‌లాక్ అయిన తర్వాత లైవ్ POL పొందడానికి NFT అమ్మండి పై ట్యాప్ చేయండి.", "nft_sale_status_lbl": "అమ్మకం స్థితి", "nft_sale_amount_lbl": "అమ్మిన విలువ", "nft_sale_time_lbl": "అమ్మకం తేదీ & సమయం", "nft_sale_tx_lbl": "లావాదేవీ", "nav_genealogy": "జీనియాలజీ ట్రీ", "hdr_genealogy": "ఇంటరాక్టివ్ జీనియాలజీ ట్రీ", "desc_genealogy": "ఏదైనా యూజర్ ID పై ట్యాప్ చేసి వారి జీనియాలజీ ట్రీని తెరవండి. వెనుకకు వెళ్ళడానికి బ్యాక్ బటన్ వాడండి.", "btn_back": "వెనుకకు", "btn_my_tree": "నా ట్రీ", "gen_root_badge": "లెవల్ 0 • రూట్", "gen_total_team": "ట्री IDs", "gen_active_only": "యాక్టివ్ మాత్రమే", "gen_open_tree": "ట్రీ తెరవండి →", "gen_loading": "పాలిగాన్ నుండి జీనియాలజీ ట్రీ లోడ్ అవుతోంది...", "gen_empty_branch": "ఈ ఖాతా క్రింద ఇంకా డౌన్‌లైన్ IDs లేవు.", "btn_refresh_hist": "రిఫ్రెష్", "hist_loading": "పాలిగాన్ నుండి ఆన్-చెయిన్ హిస్టరీ లోడ్ అవుతోంది...", "hist_lbl_total_direct_inc": "మొత్తం డైరెక్ట్ ఇన్‌కమ్", "hist_lbl_entries": "రికార్డులు", "hist_lbl_total_directs": "మొత్తం డైరెక్ట్ IDs", "hist_lbl_active_directs": "యాక్టివ్ డైరెక్ట్ IDs", "hist_lbl_total_withdrawn": "మొత్తం విత్‌డ్రా", "hist_lbl_total_retopup": "మొత్తం రీ-టాపప్", "hist_th_source": "మూలం / వివరాలు", "hist_th_type": "రకం", "hist_th_amount": "మొత్తం", "hist_th_tx": "లావాదేవీ", "hist_th_cap": "6x క్యాప్", "hist_th_split": "రీపర్చేజ్ / కొత్త POL", "hist_empty_direct_inc": "ఇంకా డైరెక్ట్ ఇన్‌కమ్ రికార్డులు లేవు.", "hist_empty_direct_ids": "మీ రిఫరల్ క్రింద ఇంకా డైరెక్ట్ IDs లేవు.", "hist_empty_withdraw": "ఇంకా విత్‌డ్రాయల్ లావాదేవీలు లేవు.", "hist_empty_retopup": "ఇంకా రీ-టాపప్ లావాదేవీలు లేవు.", "nft_user_id_lbl": "NFT యూజర్ ID", "nft_value_lbl": "NFT విలువ", "btn_sale_big": "SALE (అమ్మకం)", "btn_sold_big": "SOLD (అమ్ముడైంది)", "btn_pol_sale_history": "POL క్రెడిట్ హిస్టరీ & అమ్మకం వివరాలు", "nft_pass_title": "POL-TITAN NFT", "nft_verified_chain": "పాలిగాన్‌లో ధృవీకరించబడింది", "toast_nft_not_eligible": "మీ NFT ఇంకా అమ్మకానికి అర్హత పొందలేదు.", "toast_nft_locked": "NFT అన్‌లాక్ కౌంట్‌డౌన్‌లో ఉంది. కౌంట్‌డౌన్ ముగిసిన తర్వాత SALE తెరుచుకుంటుంది.", "toast_nft_zero_val": "ప్రస్తుతం అమ్మడానికి క్లెయిమ్ చేయదగిన POL విలువ లేదు.", "nav_royalty": "రాయల్టీ ఇన్‌కమ్", "hdr_royalty_income": "రాయల్టీ ఇన్‌కమ్", "desc_royalty_income": "మీ లైవ్ పెండింగ్ రాయల్టీ మరియు గ్లోబల్ రాయల్టీ స్థితిని చూడండి. విత్‌డ్రా చేసినప్పుడు ఇది ఆటోమేటిక్‌గా జమ అవుతుంది.", "btn_history": "హిస్టరీ (History)", "btn_direct_inc_history": "డైరెక్ట్ ఇన్‌కమ్ హిస్టరీ", "btn_direct_ids_history": "డైరెక్ట్ ID హిస్టరీ", "btn_royalty_history": "రాయల్టీ హిస్టరీ", "btn_withdraw_history": "విత్‌డ్రాయల్స్ హిస్టరీ", "btn_retopup_history": "రీ-టాపప్ హిస్టరీ", "btn_transfer_history": "ID-to-ID ట్రాన్స్‌ఫర్ హిస్టరీ", "hist_lbl_total_transferred": "మొత్తం బదిలీ", "hist_lbl_total_royalty": "ప్రస్తుత పెండింగ్ రాయల్టీ", "hist_th_recipient": "గ్రహీత ID", "hist_empty_transfer": "ఇంకా ID-to-ID రీపర్చేజ్ ఫండ్ బదిలీలు లేవు.", "hist_empty_royalty": "ఇంకా రాయల్టీ ఆదాయం నమోదు కాలేదు. జమ అయిన వెంటనే తేదీ & సమయంతో ఇక్కడ కనిపిస్తుంది.", "lt_col_level": "లెవల్", "lt_col_total_ids": "మొత్తం IDs", "lt_col_active_ids": "యాక్టివ్ IDs", "lt_col_balance_days": "50 రోజుల బ్యాలెన్స్", "btn_click_here": "క్లిక్ చేయండి", "lt_total_row": "మొత్తం (L2–L11)", "ld_back_levels": "లెవల్స్‌కు వెనుకకు", "ld_open_genealogy": "జీనియాలజీలో చూడండి", "ld_th_titans": "మొత్తం టైటాన్స్", "ld_th_start_end": "ప్రారంభ / ముగింపు తేదీ", "ld_th_balance": "మిగిలిన రోజులు", "ld_days_left": "రోజులు మిగిలాయి", "ld_active_green_note": "ఆకుపచ్చ రంగు కార్డులు జీనియాలజీలోని యాక్టివ్ IDs ను సూచిస్తాయి.", "ld_mode_all": "అన్ని IDs", "ld_mode_active": "యాక్టివ్ IDs", "ld_mode_balance": "50-రోజుల బ్యాలెన్స్ వివరాలు", "gen_view_visual": "విజువల్ ట్రీ", "gen_view_levels": "అన్ని లెవల్స్ (L1–L11)", "gen_swipe_hint": "ట్రీ చూడటానికి ఎడమ/కుడి స్వైప్ చేయండి • ఏదైనా ID పై ట్యాప్ చేయండి", "gen_you_label": "మీరు (YOU)", "gen_no_directs_visual": "ఈ ID క్రింద ఇంకా డైరెక్ట్ పార్ట్‌నర్స్ లేరు.", "nav_repurchase": "రీపర్చేజ్", "kpi_tap_repurchase": "రీపర్చేజ్ & బదిలీ చూడండి", "hdr_retopup_details": "రీ-టాపప్ & క్యాప్ వివరాలు", "lbl_cur_max_cap": "ప్రస్తుత 6x గరిష్ట క్యాప్", "lbl_total_earned_gross": "మొత్తం ఆదాయం (గ్రాస్)", "lbl_min_retopup": "కనీస రీ-టాపప్", "hdr_repurchase_details": "రీపర్చేజ్ ఫండ్ వివరాలు", "desc_repurchase_details": "మీ రీపర్చేజ్ POL ను రీ-టాపప్ కోసం వాడండి లేదా ఏదైనా రిజిస్టర్డ్ POLTITAN సభ్యుడికి ID-to-ID బదిలీ చేయండి.", "lbl_rep_avail_short": "అందుబాటులో ఉన్న రీపర్చేజ్", "lbl_rep_used_retopup": "రీ-టాపప్‌లో వాడినది", "btn_use_in_retopup": "రీ-టాపప్‌లో వాడండి →", "btn_repurchase_history": "రీపర్చేజ్ ఫండ్ హిస్టరీ", "hist_empty_repurchase": "ఇంకా రీపర్చేజ్ ఫండ్ క్రెడిట్ లేదా వినియోగం నమోదు కాలేదు.", "lp_nav_plan": "ప్లాన్", "lp_nav_how": "ఎలా పనిచేస్తుంది", "lp_nav_terms": "నిబంధనలు", "lp_btn_website": "వెబ్‌సైట్", "lp_hero_badge": "ధృవీకరించబడిన స్మార్ట్ కాంట్రాక్ట్ · Polygon Mainnet", "lp_hero_title_1": "వికేంద్రీకృత", "lp_hero_title_2": "పాలిగాన్ ఇన్‌కమ్ ప్రోటోకాల్", "lp_hero_sub": "Polygon PoS లో 200 POL తో ప్రారంభించండి. 6x క్యాప్ (1,200 POL), లెవల్ L2–L11 డైలీ టైటాన్ పంపిణీ, రాయల్టీ పూల్ మరియు జెనెసిస్ POL-TITAN NFT పొందండి — 100% ఆన్-చెయిన్.", "lp_stat_titan": "నేటి 1 TITAN", "lp_stat_daily_pool": "లైవ్ డైలీ పూల్", "lp_stat_nft_pool": "NFT రివార్డ్ పూల్", "lp_sec_plan_tag": "పూర్తి ప్రోటోకాల్ ప్లాన్", "lp_sec_plan_title": "POLTITAN ఆదాయ ప్లాన్ ఎలా పనిచేస్తుంది", "lp_sec_how_tag": "త్వరిత ప్రారంభ గైడ్", "lp_sec_how_title": "4 సులభమైన ఆన్-చెయిన్ దశల్లో చేరండి", "lp_sec_terms_tag": "పారదర్శకత & నిబంధనలు", "lp_sec_terms_title": "నిబంధనలు & షరతులు", "lp_cta_title": "మీ POLTITAN ప్రయాణాన్ని ప్రారంభించడానికి సిద్ధమా?", "lp_cta_sub": "లాగిన్ అవ్వడానికి లేదా మీ 200 POL ఖాతాను యాక్టివేట్ చేయడానికి MetaMask, Trust Wallet లేదా TokenPocket ద్వారా మీ పాలిగాన్ వాలెట్‌ను కనెక్ట్ చేయండి.", "lbl_joined_on": "జాయినింగ్ తేదీ", "toast_sponsor_required": "దయచేసి స్పాన్సర్ ID, యూజర్‌నేమ్ లేదా వాలెట్ అడ్రస్ నమోదు చేయండి.", "btn_copied": "కాపీ అయింది", "nft_sale_confirm": "మీ NFT ని {amt} POL కు అమ్మడానికి నిర్ధారించాలా? ఇది 1-సారి శాశ్వత క్లెయిమ్.", "sponsor_checking": "పాలిగాన్‌లో స్పాన్సర్ ID తనిఖీ అవుతోంది...", "sponsor_verified": "ధృవీకరించబడిన స్పాన్సర్", "sponsor_invalid": "స్పాన్సర్ ID కనుగొనబడలేదు. సరైన ID, యూజర్‌నేమ్ లేదా వాలెట్ నమోదు చేయండి.", "sponsor_not_reg_wallet": "ఈ వాలెట్ అడ్రస్ POL-TITAN లో నమోదు కాలేదు.", "nav_total_team": "టోటల్ టీమ్ (లెవల్ వారీగా)", "kpi_total_team": "టోటల్ టీమ్", "kpi_tap_levels": "లెవల్ వివరాలు", "kpi_nft_pass": "POL-TITAN NFT", "kpi_tap_nft": "NFT & అమ్మకం చూడండి", "hdr_total_team": "టోటల్ టీమ్ & యాక్టివ్ వివరాలు", "desc_total_team": "మీ పూర్తి లెవల్ వారీ టీమ్ (L1–L11) మరియు యాక్టివ్ సభ్యులను చూడండి. పూర్తి వివరాల కోసం ఏదైనా లెవల్ లేదా సభ్యుడిపై ట్యాప్ చేయండి.", "tt_active_team": "యాక్టివ్ టీమ్", "tt_col_total": "మొత్తం టీమ్", "tt_col_active": "యాక్టివ్", "tt_col_details": "వివరాలు", "tt_total_all_row": "మొత్తం (L1–L11)", "tt_view_btn": "చూడు →", "hdr_active_team_list": "యాక్టివ్ టీమ్ సభ్యులు (L1–L11)", "tt_no_active": "ఇంకా యాక్టివ్ టీమ్ సభ్యులు లేరు.", "nav_my_titans": "నా టైటాన్స్ (లెవల్ వారీగా)", "dash_this_id_titans": "ఈ ID టైటాన్స్", "dash_level_wise_link": "లెవల్ వారీగా →", "kpi_my_titans_built": "నా మొత్తం టైటాన్స్", "hdr_my_titans_page": "నా టైటాన్స్ — లెవల్ వారీగా", "desc_my_titans_page": "ప్రతి లెవల్ (L2–L11) నుండి వచ్చిన టైటాన్స్, అన్‌లాక్ స్థితి మరియు అంచనా రోజువారీ POL చూడండి.", "tb_total_built_lbl": "ఈ ID లో ఏర్పడిన మొత్తం టైటాన్స్", "tb_est_daily_lbl": "అంచనా రోజువారీ ఆదాయం", "tb_earning_titans": "రోజువారీ POL సంపాదిస్తోంది", "tb_locked_flashover": "లాక్ అయిన లెవల్", "tb_unlocked_lvls": "అన్‌లాక్ లెవల్స్", "tb_active_l2_l11": "యాక్టివ్ IDs (L2–L11)", "tb_unlock_progress_lbl": "లెవల్ అన్‌లాక్ పురోగతి (L2–L11)", "tb_unlock_rule_note": "2 డైరెక్ట్స్‌తో L2, 3 తో L3 … 11 డైరెక్ట్స్‌తో మొత్తం 10 టైటాన్ లెవల్స్ (L2–L11) అన్‌లాక్ అవుతాయి.", "tb_level_breakdown_hdr": "లెవల్ వారీ టైటాన్స్ (L2 – L11)", "tb_tap_level_hint": "IDs కోసం లెవల్ ట్యాప్ చేయండి", "tb_unlocked": "అన్‌లాక్", "tb_locked": "లాక్", "tb_all_unlocked": "అన్ని L2–L11 అన్‌లాక్ అయ్యాయి!", "tb_next_utc": "తదుపరి UTC", "ld_not_active": "యాక్టివ్ కాదు", "ld_no_active_cycle": "ఈ లెవల్‌లో ఇంకా యాక్టివ్ టైటాన్ IDs లేవు.", "ld_starts_tomorrow": "తదుపరి UTC నుండి ప్రారంభం", "hdr_confirm_nft_sale": "NFT అమ్మకాన్ని నిర్ధారించండి", "desc_confirm_nft_sale": "మీరు ఖచ్చితంగా మీ POL-TITAN NFT ను అమ్మాలనుకుంటున్నారా? ఇది 1-సారి శాశ్వత అమ్మకం. కొనసాగడానికి Confirm (OK) పై ట్యాప్ చేయండి.", "btn_cancel": "రద్దు (Cancel)", "btn_confirm_ok": "Confirm (OK)", "gen_tap_details_tip": "వివరాల కోసం ID ట్యాప్ చేయండి", "ph_gen_search": "సభ్యుని ID, యూజర్‌నేమ్ లేదా 0x... వెతకండి", "btn_search": "వెతకండి", "btn_open_member_tree": "సభ్యుని ట్రీ తెరవండి", "toast_member_not_found": "సభ్యుని ID కనుగొనబడలేదు. సరైన ID, యూజర్‌నేమ్ లేదా వాలెట్ నమోదు చేయండి.", "toast_copied_wallet": "వాలెట్ అడ్రస్ కాపీ అయింది!", "gen_view_details": "వివరాలు చూడండి"}, "ta": {"rpc_connecting": "RPC இணைகிறது...", "rpc_live": "நேரலை · பாலிகன்", "rpc_live_full": "நேரலை · பாலிகன் RPC", "rpc_busy": "RPC பிஸி", "rpc_offline": "RPC ஆஃப்லைன்", "day_label": "நாள்", "mobile_wallet_warn": "தயவுசெய்து MetaMask, Trust Wallet அல்லது TokenPocket decentralized application DApp Browser இல் poltitan.online ஐத் திறக்கவும்.", "wrong_net_auth": "தவறான நெட்வொர்க்! Polygon Mainnet க்கு மாறவும்.", "btn_switch": "மாற்று", "btn_switch_network": "நெட்வொர்க் மாற்று", "tab_login": "உள்நுழைவு", "tab_join": "புதிய இணைவு", "btn_auto_login": "தானியங்கி வாலட் உள்நுழைவு", "lbl_activation_pkg": "செயலாக்க தொகுப்பு", "lbl_cap_badge": "6x வரம்பு = 1,200 POL", "lbl_wallet": "வாலட்", "lbl_balance": "இருப்பு", "not_connected": "இணைக்கப்படவில்லை", "lbl_sponsor_input": "ஸ்பான்சர் ID, பயனர்பெயர் அல்லது வாலட் (0x...)", "ph_sponsor_input": "ஸ்பான்சர் ID, பயனர்பெயர் அல்லது 0x... உள்ளிடவும்", "btn_register_activate": "பதிவு & செயலாக்கம் (200 POL)", "join_hint": "பதிவுக்குப் பிறகு டாஷ்போர்டில் உங்கள் நிரந்தர தனிப்பயன் பயனர்பெயரை அமைக்கலாம்.", "wrong_net_top": "தவறான நெட்வொர்க். Polygon Mainnet க்கு மாறவும்.", "solvency_banner": "சால்வன்சி ஃபயர்வால் செயலில் உள்ளது — நேரடி பற்றாக்குறை:", "nav_grp_account": "கணக்கு", "nav_dashboard": "டாஷ்போர்டு", "nav_level_tree": "தினசரி நிலை மரம்", "nav_withdraw": "பணம் எடுப்பு & வருமானம்", "nav_retopup": "ரீ-டாப்அப்", "nav_grp_team": "குழு & பூல்கள்", "nav_direct_team": "நேரடி குழு & பரிந்துரை", "nav_nft_pool": "POL-TITAN NFT", "nav_grp_protocol": "நெறிமுறை", "nav_creator": "கிரியேட்டர் வால்ட் கட்டுப்பாடுகள்", "nav_grp_lang": "மொழி", "nav_logout": "வெளியேறு / கணக்கு மாற்று", "status_active": "செயலில்", "status_inactive": "வரம்பு முடிந்தது / செயலற்றது", "lbl_sponsor": "ஸ்பான்சர்", "lbl_cap_progress": "6x வருமான வரம்பு", "lbl_remaining_cap": "மீதமுள்ள வரம்பு", "lbl_utc_cutoff": "UTC கட்ஆஃப்", "btn_withdraw": "எடு", "btn_retopup": "ரீ-டாப்அப்", "titan_rate_title": "இன்றைய 1 டைட்டன் மதிப்பு", "titan_rate_live": "நேரலை தினசரி வீதம்", "titan_rate_pool": "தினசரி பூல்:", "titan_rate_active": "செயலில் உள்ள டைட்டன்கள்:", "hdr_failed_transfer": "மீட்டெடுக்கக்கூடிய தோல்வியுற்ற பரிமாற்றம்", "desc_failed_transfer": "உங்கள் முந்தைய தோல்வியுற்ற பரிமாற்ற இருப்பு ஒப்பந்தத்தில் பாதுகாப்பாக உள்ளது. கீழே கோரவும்.", "btn_claim_failed": "இருப்பை கோரவும்", "hdr_custom_username": "தனிப்பயன் பயனர்பெயர் அமைக்கவும் (1 முறை)", "badge_permanent": "நிரந்தரம்", "desc_custom_username": "இடைவெளி இல்லாமல் 4–20 எழுத்துக்கள்/எண்கள். சேமித்த பிறகு இதுவே உங்கள் நிரந்தர பரிந்துரை பெயராகும்.", "ph_new_username": "எ.கா. titanuser01", "btn_check": "சரிபார்", "btn_save_username": "பயனர்பெயரை நிரந்தரமாக சேமி", "kpi_net_withdraw": "நிகர எடுப்பு", "kpi_gross": "மொத்தம்:", "kpi_directs": "நேரடி கூட்டாளர்கள்", "kpi_tap_team": "குழு பட்டியலை பார்க்கவும்", "kpi_active_titans": "எனது செயலில் உள்ள டைட்டன்கள்", "kpi_q_uq": "தகுதியான / தகுதியற்ற", "kpi_repurchase": "ரீபர்சேஸ் இருப்பு", "kpi_retopup_transfer": "ரீ-டாப்அப் / பரிமாற்றம்", "hdr_live_earnings": "நேரலை வருமான இருப்புகள்", "lbl_hold_bal": "ஹோல்ட் இருப்பு", "lbl_pending_daily": "நிலுவை தினசரி", "lbl_pending_royalty": "நிலுவை ராயல்டி", "hdr_your_ref_link": "உங்கள் பரிந்துரை இணைப்பு", "badge_live_link": "நேரலை இணைப்பு", "btn_copy": "நகலெடு", "btn_copy_0x_link": "0x முகவரி இணைப்பை நகலெடு", "hdr_daily_level_tree": "தினசரி நிலை மரம் & டைட்டன் வம்சாவளி", "btn_scan_tree": "மரத்தை புதுப்பி", "desc_level_tree": "உங்கள் வம்சாவளியின் அனைத்து நிலைகளிலும் (L1–L11) உள்ள IDs, செயல் நிலை, மொத்த டைட்டன்கள் மற்றும் கட்டண நாட்கள் (50-நாள் சுழற்சி) பார்க்கவும்.", "lt_my_titans": "எனது செயலில் உள்ள டைட்டன்கள்", "lt_today_rate": "இன்றைய 1 டைட்டன்", "lt_genealogy_ids": "வம்சாவளி IDs", "lt_active_ids": "செயலில் உள்ள IDs", "lt_filter_all": "அனைத்து நிலைகள்", "lt_level_prefix": "நிலை", "lt_directs_tag": "நேரடி", "lt_titans_tag": "டைட்டன்கள்", "lt_th_id": "ID / பயனர்", "lt_th_status": "நிலை", "lt_th_days": "கட்டண நாட்கள் (50d)", "lt_no_ids": "இந்த நிலையில் இன்னும் IDs இல்லை.", "lt_scanning": "பாலிகனில் நிலைகள் ஸ்கேன் ஆகிறது...", "lt_qualified": "தகுதியானது", "lt_unqualified": "தகுதியற்றது", "lt_direct_role": "நேரடி L1", "lt_days_suffix": "/ 50 நாட்கள்", "lt_active_window": "செயலில் (50d)", "lt_completed": "50 / 50 முடிந்தது", "hdr_withdraw_summary": "பணம் எடுப்பு & பேஅவுட் சுருக்கம்", "lbl_withdrawable_gross": "எடுக்கக்கூடிய மொத்தம்", "lbl_net_to_wallet": "வாலட்டிற்கு நிகரம்", "btn_withdraw_avail": "கிடைக்கும் POL ஐ எடு", "hdr_batch_sync": "தொகுப்பு ஒத்திசைவு", "badge_gas_opt": "50+ நாட்கள்", "desc_batch_sync": "உங்களுக்கு நிலுவை வருமானம் உள்ளது மற்றும் 50+ நாட்களாக எடுக்கவோ ஒத்திசைக்கவோ இல்லை. உங்கள் பேஅவுட்டை சரிசெய்ய ஒருமுறை ஒத்திசைக்கவும்.", "btn_sync_days": "நாட்களை ஒத்திசை", "hdr_flex_retopup": "நெகிழ்வான ரீ-டாப்அப்", "badge_expand_cap": "6x வரம்பை விரிவாக்கு", "lbl_avail_rep": "கிடைக்கும் ரீபர்சேஸ் இருப்பு:", "lbl_total_retopup": "மொத்த ரீ-டாப்அப் தொகை (POL)", "lbl_use_rep": "ரீபர்சேஸ் இருப்பை பயன்படுத்து (POL)", "btn_use_max": "அதிகபட்சம்", "lbl_from_rep": "ரீபர்சேஸிலிருந்து", "lbl_fresh_pol": "புதிய வாலட் POL", "btn_confirm_retopup": "ரீ-டாப்அப் உறுதிசெய்", "hdr_transfer_rep": "ரீபர்சேஸ் POL பரிமாற்றம்", "lbl_recipient": "பெறுநர் ID, பயனர்பெயர் அல்லது முகவரி (0x...)", "ph_recipient": "ID, பயனர்பெயர் அல்லது 0x...", "lbl_amount_pol": "தொகை (POL)", "btn_max": "அதிகபட்சம்", "btn_transfer_rep": "ரீபர்சேஸ் POL அனுப்பு", "hdr_share_ref": "உங்கள் பரிந்துரை இணைப்பை பகிரவும்", "hdr_direct_referrals": "நேரடி பரிந்துரைகள்", "lbl_directs": "நேரடி", "th_wallet": "வாலட் முகவரி", "th_actions": "எக்ஸ்ப்ளோரர்", "empty_directs": "இன்னும் நேரடி பரிந்துரைகள் இல்லை.", "hdr_nft_pool": "POL-TITAN NFT", "lbl_unlock_cd": "திறக்கும் கவுண்டவுன்", "lbl_next_utc": "அடுத்த UTC கட்ஆஃப்", "lbl_tracked_liab": "கண்காணிக்கப்பட்ட பொறுப்புகள்", "lbl_royalty_achievers": "ராயல்டி சாதனையாளர்கள்", "lbl_total_rep_pool": "மொத்த ரீபர்சேஸ் பூல்", "hdr_creator_vault": "கிரியேட்டர் சால்வன்சி & வால்ட் நிலை", "lbl_live_shortfall": "நேரடி பற்றாக்குறை", "lbl_alert_active": "எச்சரிக்கை செயலில்", "lbl_contract_cash": "ஒப்பந்த ரொக்க இருப்பு", "lbl_est_outflow": "மதிப்பிடப்பட்ட தினசரி வெளியேற்றம்", "lbl_est_runway": "மதிப்பிடப்பட்ட காலம்", "lbl_work_restarted": "ஸ்வீப்பிற்குப் பின் மீண்டும் தொடக்கம்", "lbl_total_refilled": "மொத்த கிரியேட்டர் நிரப்புதல்", "lbl_total_swept": "மொத்த ஸ்வீப் வரலாறு", "lbl_total_autorec": "மொத்த தானியங்கி மீட்பு", "lbl_sweep_count": "ஸ்வீப் எண்ணிக்கை", "lbl_next_sweep": "அடுத்த 90-நாள் ஸ்வீப்", "hdr_refill_shortfall": "பற்றாக்குறையை நிரப்புக", "btn_fill_exact": "சரியான பற்றாக்குறையை நிரப்பு", "btn_refill": "நிரப்பு", "hdr_flashover": "வரம்பு முடிந்த ஃபிளாஷ்ஓவர் சேகரி", "lbl_flashover_addrs": "வாலட் முகவரிகள் (கமா அல்லது புதிய வரி)", "btn_collect_flashover": "ஃபிளாஷ்ஓவர் சேகரி", "hdr_sweep": "90-நாள் செயலற்ற ஸ்வீப்", "desc_sweep": "தொடர்ந்து 90 நாட்கள் செயலற்ற நிலையில் மட்டுமே செயல்படும்.", "btn_exec_sweep": "90-நாள் ஸ்வீப் இயக்கு", "toast_returned_login": "உள்நுழைவு திரைக்கு திரும்பியுள்ளீர்கள்.", "toast_wallet_not_reg": "இந்த வாலட் இன்னும் POL-TITAN இல் பதிவு செய்யப்படவில்லை.", "toast_wallet_connected_join": "வாலட் இணைக்கப்பட்டது! இணைய 200 POL உடன் செயல்படுத்தவும்.", "toast_already_reg": "இந்த வாலட் ஏற்கனவே பதிவு செய்யப்பட்டுள்ளது! டாஷ்போர்டு திறக்கிறது...", "toast_sync_failed": "கணக்கு தரவு ஒத்திசைவு தோல்வியடைந்தது.", "toast_connect_first": "முதலில் Polygon Mainnet இல் உங்கள் வாலட்டை இணைக்கவும்.", "toast_copied_contract": "ஒப்பந்த முகவரி நகலெடுக்கப்பட்டது!", "toast_copied_ref": "பரிந்துரை இணைப்பு நகலெடுக்கப்பட்டது!", "toast_copied_wallet_ref": "வாலட் பரிந்துரை இணைப்பு நகலெடுக்கப்பட்டது!", "toast_refreshing": "நேரலை பாலிகன் தரவு புதுப்பிக்கப்படுகிறது...", "toast_sponsor_not_found": "ஸ்பான்சர் ID கிடைக்கவில்லை. சரியான ID அல்லது பெயரை உள்ளிடவும்.", "toast_recipient_not_found": "பெறுநர் ID கிடைக்கவில்லை. மீண்டும் முயற்சிக்கவும்.", "auth_today_titan": "இன்றைய 1 TITAN", "lbl_user_id": "பயனர் ID", "nft_card_series": "POL-TITAN NFT", "nft_card_owner_lbl": "NFT உரிமையாளர்", "nft_live_value_lbl": "நேரலை NFT மதிப்பு", "nft_live_tag": "நேரலை POL", "btn_sell_nft": "NFT விற்பனை", "btn_nft_sold": "NFT விற்கப்பட்டது", "btn_nft_history": "NFT வரலாறு", "hdr_nft_history": "NFT மதிப்பு & விற்பனை வரலாறு", "tab_nft_credits": "POL சேர்க்கப்பட்ட வரலாறு", "tab_nft_sale": "விற்பனை விவரங்கள்", "nft_th_datetime": "தேதி & நேரம்", "nft_th_added": "சேர்த்த POL", "nft_th_total": "மொத்த மதிப்பு", "nft_no_credits": "இந்த NFT இல் இன்னும் POL சேர்க்கப்படவில்லை. POL சேர்க்கப்படும்போது தேதி மற்றும் நேரத்துடன் இங்கே தோன்றும்.", "nft_sale_receipt_title": "NFT விற்பனை முடிந்தது", "nft_sale_not_sold": "இந்த NFT இன்னும் விற்கப்படவில்லை. தகுதி மற்றும் திறக்கப்பட்டதும் நேரலை POL பெற NFT விற்பனை என்பதைத் தட்டவும்.", "nft_sale_status_lbl": "விற்பனை நிலை", "nft_sale_amount_lbl": "விற்கப்பட்ட மதிப்பு", "nft_sale_time_lbl": "விற்பனை தேதி & நேரம்", "nft_sale_tx_lbl": "பரிவர்த்தனை", "nav_genealogy": "வம்சாவளி மரம்", "hdr_genealogy": "வம்சாவளி மரம் (Genealogy)", "desc_genealogy": "எந்த பயனர் ID ஐயும் தட்டி அவர்களின் மரத்தைத் திறக்கவும். திரும்பச் செல்ல Back பொத்தானைப் பயன்படுத்தவும்.", "btn_back": "பின்செல்", "btn_my_tree": "எனது மரம்", "gen_root_badge": "நிலை 0 • ரூட்", "gen_total_team": "மர IDs", "gen_active_only": "செயலில் உள்ளவை", "gen_open_tree": "மரத்தைத் திற →", "gen_loading": "பாலிகனிலிருந்து மரம் ஏற்றப்படுகிறது...", "gen_empty_branch": "இந்த கணக்கின் கீழ் இன்னும் IDs இல்லை.", "btn_refresh_hist": "புதுப்பி", "hist_loading": "பாலிகனிலிருந்து வரலாறு ஏற்றப்படுகிறது...", "hist_lbl_total_direct_inc": "மொத்த நேரடி வருமானம்", "hist_lbl_entries": "பதிவுகள்", "hist_lbl_total_directs": "மொத்த நேரடி IDs", "hist_lbl_active_directs": "செயலில் உள்ள IDs", "hist_lbl_total_withdrawn": "மொத்த எடுப்பு", "hist_lbl_total_retopup": "மொத்த ரீ-டாப்அப்", "hist_th_source": "மூலம் / விவரம்", "hist_th_type": "வகை", "hist_th_amount": "தொகை", "hist_th_tx": "பரிவர்த்தனை", "hist_th_cap": "6x வரம்பு", "hist_th_split": "ரீபர்சேஸ் / புதிய POL", "hist_empty_direct_inc": "நேரடி வருமான பதிவுகள் இன்னும் இல்லை.", "hist_empty_direct_ids": "உங்கள் பரிந்துரையின் கீழ் இன்னும் நேரடி IDs இல்லை.", "hist_empty_withdraw": "பணம் எடுப்பு பரிவர்த்தனைகள் இன்னும் இல்லை.", "hist_empty_retopup": "ரீ-டாப்அப் பரிவர்த்தனைகள் இன்னும் இல்லை.", "nft_user_id_lbl": "NFT பயனர் ID", "nft_value_lbl": "NFT மதிப்பு", "btn_sale_big": "SALE (விற்பனை)", "btn_sold_big": "SOLD (விற்கப்பட்டது)", "btn_pol_sale_history": "POL வரவு வரலாறு & விற்பனை விவரம்", "nft_pass_title": "POL-TITAN NFT", "nft_verified_chain": "பாலிகனில் சரிபார்க்கப்பட்டது", "toast_nft_not_eligible": "உங்கள் NFT இன்னும் விற்பனைக்கு தகுதி பெறவில்லை.", "toast_nft_locked": "NFT திறக்கும் கவுண்டவுனில் உள்ளது. முடிந்ததும் SALE திறக்கும்.", "toast_nft_zero_val": "தற்போது விற்பனைக்கு POL மதிப்பு எதுவும் இல்லை.", "nav_royalty": "ராயல்டி வருமானம்", "hdr_royalty_income": "ராயல்டி வருமானம்", "desc_royalty_income": "உங்கள் நேரலை நிலுவை ராயல்டி மற்றும் உலகளாவிய நிலையைப் பார்க்கவும். பணம் எடுக்கும்போது தானாகவே சேர்க்கப்படும்.", "btn_history": "வரலாறு (History)", "btn_direct_inc_history": "நேரடி வருமான வரலாறு", "btn_direct_ids_history": "நேரடி ID வரலாறு", "btn_royalty_history": "ராயல்டி வரலாறு", "btn_withdraw_history": "பணம் எடுப்பு வரலாறு", "btn_retopup_history": "ரீ-டாப்அப் வரலாறு", "btn_transfer_history": "ID-to-ID பரிமாற்ற வரலாறு", "hist_lbl_total_transferred": "மொத்த பரிமாற்றம்", "hist_lbl_total_royalty": "தற்போதைய நிலுவை ராயல்டி", "hist_th_recipient": "பெறுநர் ID", "hist_empty_transfer": "ID-to-ID ரீபர்சேஸ் நிதி பரிமாற்றங்கள் இன்னும் இல்லை.", "hist_empty_royalty": "ராயல்டி வருமான பதிவுகள் இன்னும் இல்லை. சேர்க்கப்படும்போது தேதி மற்றும் நேரத்துடன் தோன்றும்.", "lt_col_level": "நிலை", "lt_col_total_ids": "மொத்த IDs", "lt_col_active_ids": "செயலில் IDs", "lt_col_balance_days": "50 நாள் மீதி", "btn_click_here": "கிளிக் செய்க", "lt_total_row": "மொத்தம் (L2–L11)", "ld_back_levels": "நிலைகளுக்குத் திரும்பு", "ld_open_genealogy": "வம்சாவளியில் காண்க", "ld_th_titans": "மொத்த டைட்டன்கள்", "ld_th_start_end": "தொடக்கம் / முடிவு தேதி", "ld_th_balance": "மீதமுள்ள நாட்கள்", "ld_days_left": "நாட்கள் மீதி", "ld_active_green_note": "பச்சை நிற அட்டைகள் செயலில் உள்ள IDs ஐக் குறிக்கின்றன.", "ld_mode_all": "அனைத்து IDs", "ld_mode_active": "செயலில் உள்ள IDs", "ld_mode_balance": "50-நாள் மீதி விவரம்", "gen_view_visual": "காட்சி மரம்", "gen_view_levels": "அனைத்து நிலைகள் (L1–L11)", "gen_swipe_hint": "மரத்தைக் காண இடது/வலது ஸ்வைப் செய்யவும் • எந்த ID ஐயும் தட்டவும்", "gen_you_label": "நீங்கள் (YOU)", "gen_no_directs_visual": "இந்த ID கீழ் இன்னும் நேரடி கூட்டாளர்கள் இல்லை.", "nav_repurchase": "ரீபர்சேஸ்", "kpi_tap_repurchase": "ரீபர்சேஸ் & பரிமாற்றம் காண்க", "hdr_retopup_details": "ரீ-டாப்அப் & வரம்பு விவரம்", "lbl_cur_max_cap": "தற்போதைய 6x அதிகபட்ச வரம்பு", "lbl_total_earned_gross": "மொத்த வருமானம்", "lbl_min_retopup": "குறைந்தபட்ச ரீ-டாப்அப்", "hdr_repurchase_details": "ரீபர்சேஸ் நிதி விவரங்கள்", "desc_repurchase_details": "உங்கள் ரீபர்சேஸ் POL ஐ ரீ-டாப்அப்பிற்குப் பயன்படுத்தவும் அல்லது பதிவுசெய்யப்பட்ட POLTITAN உறுப்பினருக்கு அனுப்பவும்.", "lbl_rep_avail_short": "கிடைக்கும் ரீபர்சேஸ்", "lbl_rep_used_retopup": "ரீ-டாப்அப்பில் பயன்படுத்தியது", "btn_use_in_retopup": "ரீ-டாப்அப்பில் பயன்படுத்து →", "btn_repurchase_history": "ரீபர்சேஸ் நிதி வரலாறு", "hist_empty_repurchase": "ரீபர்சேஸ் நிதி பதிவுகள் இன்னும் இல்லை.", "lp_nav_plan": "திட்டம்", "lp_nav_how": "எப்படி செயல்படும்", "lp_nav_terms": "விதிமுறைகள்", "lp_btn_website": "இணையதளம்", "lp_hero_badge": "சரிபார்க்கப்பட்ட ஸ்மார்ட் ஒப்பந்தம் · Polygon Mainnet", "lp_hero_title_1": "பரவலாக்கப்பட்ட", "lp_hero_title_2": "பாலிகன் வருமான நெறிமுறை", "lp_hero_sub": "Polygon PoS இல் 200 POL உடன் தொடங்குங்கள். 6x வரம்பு (1,200 POL), நிலை L2–L11 தினசரி டைட்டன் பகிர்வு, ராயல்டி பூல் மற்றும் POL-TITAN NFT — 100% வெளிப்படையான ஆன்-செயின்.", "lp_stat_titan": "இன்றைய 1 TITAN", "lp_stat_daily_pool": "நேரலை தினசரி பூல்", "lp_stat_nft_pool": "NFT வெகுமதி பூல்", "lp_sec_plan_tag": "முழு நெறிமுறை திட்டம்", "lp_sec_plan_title": "POLTITAN வருமானத் திட்டம் எப்படி செயல்படுகிறது", "lp_sec_how_tag": "விரைவு தொடக்க வழிகாட்டி", "lp_sec_how_title": "4 எளிய ஆன்-செயின் படிகளில் இணையுங்கள்", "lp_sec_terms_tag": "வெளிப்படைத்தன்மை & விதிகள்", "lp_sec_terms_title": "விதிமுறைகள் & நிபந்தனைகள்", "lp_cta_title": "உங்கள் POLTITAN பயணத்தைத் தொடங்கத் தயாரா?", "lp_cta_sub": "உள்நுழைய அல்லது 200 POL கணக்கைச் செயல்படுத்த MetaMask, Trust Wallet அல்லது TokenPocket வழியாக உங்கள் வாலட்டை இணைக்கவும்.", "lbl_joined_on": "இணைந்த தேதி", "toast_sponsor_required": "தயவுசெய்து ஸ்பான்சர் ID, பயனர்பெயர் அல்லது வாலட் முகவரியை உள்ளிடவும்.", "btn_copied": "நகலெடுக்கப்பட்டது", "nft_sale_confirm": "உங்கள் NFT ஐ {amt} POL க்கு விற்க உறுதிப்படுத்துகிறீர்களா? இது 1-முறை நிரந்தர கோரிக்கை.", "sponsor_checking": "பாலிகனில் ஸ்பான்சர் ID சரிபார்க்கப்படுகிறது...", "sponsor_verified": "சரிபார்க்கப்பட்ட ஸ்பான்சர்", "sponsor_invalid": "ஸ்பான்சர் ID கிடைக்கவில்லை. சரியான ID, பயனர்பெயர் அல்லது வாலட்டை உள்ளிடவும்.", "sponsor_not_reg_wallet": "இந்த வாலட் முகவரி POL-TITAN இல் பதிவு செய்யப்படவில்லை.", "nav_total_team": "மொத்த குழு (நிலை வாரியாக)", "kpi_total_team": "மொத்த குழு", "kpi_tap_levels": "நிலை விவரம்", "kpi_nft_pass": "POL-TITAN NFT", "kpi_tap_nft": "NFT & விற்பனை காண்க", "hdr_total_team": "மொத்த குழு & செயலில் உள்ள விவரம்", "desc_total_team": "உங்கள் முழு நிலை வாரியான குழு (L1–L11) மற்றும் செயலில் உள்ள உறுப்பினர்களைப் பார்க்கவும். முழு விவரங்களுக்கு எதையும் தட்டவும்.", "tt_active_team": "செயலில் உள்ள குழு", "tt_col_total": "மொத்த குழு", "tt_col_active": "செயலில்", "tt_col_details": "விவரம்", "tt_total_all_row": "மொத்தம் (L1–L11)", "tt_view_btn": "காண்க →", "hdr_active_team_list": "செயலில் உள்ள குழு உறுப்பினர்கள் (L1–L11)", "tt_no_active": "செயலில் உள்ள குழு உறுப்பினர்கள் இன்னும் இல்லை.", "nav_my_titans": "எனது டைட்டன்கள் (நிலை வாரியாக)", "dash_this_id_titans": "இந்த ID டைட்டன்கள்", "dash_level_wise_link": "நிலை வாரியாக →", "kpi_my_titans_built": "எனது மொத்த டைட்டன்கள்", "hdr_my_titans_page": "எனது டைட்டன்கள் — நிலை வாரியாக", "desc_my_titans_page": "ஒவ்வொரு நிலையிலும் (L2–L11) பெற்ற டைட்டன்கள், திறந்த நிலை மற்றும் மதிப்பிடப்பட்ட தினசரி POL காண்க.", "tb_total_built_lbl": "இந்த ID இல் உருவான மொத்த டைட்டன்கள்", "tb_est_daily_lbl": "மதிப்பிடப்பட்ட தினசரி வருமானம்", "tb_earning_titans": "தினசரி POL ஈட்டுகிறது", "tb_locked_flashover": "பூட்டப்பட்ட நிலை", "tb_unlocked_lvls": "திறந்த நிலைகள்", "tb_active_l2_l11": "செயலில் IDs (L2–L11)", "tb_unlock_progress_lbl": "நிலை திறப்பு முன்னேற்றம் (L2–L11)", "tb_unlock_rule_note": "2 நேரடிகள் L2, 3 L3 … 11 நேரடிகள் அனைத்து 10 டைட்டன் நிலைகளையும் (L2–L11) திறக்கும்.", "tb_level_breakdown_hdr": "நிலை வாரியான டைட்டன்கள் (L2 – L11)", "tb_tap_level_hint": "IDs காண நிலையை தட்டவும்", "tb_unlocked": "திறந்தது", "tb_locked": "பூட்டப்பட்டது", "tb_all_unlocked": "அனைத்து L2–L11 திறக்கப்பட்டது!", "tb_next_utc": "அடுத்த UTC", "ld_not_active": "செயலில் இல்லை", "ld_no_active_cycle": "இந்த நிலையில் செயலில் உள்ள டைட்டன் IDs இன்னும் இல்லை.", "ld_starts_tomorrow": "அடுத்த UTC இல் தொடங்கும்", "hdr_confirm_nft_sale": "NFT விற்பனையை உறுதிசெய்", "desc_confirm_nft_sale": "உங்கள் POL-TITAN NFT ஐ விற்க விரும்புகிறீர்களா? இது 1-முறை நிரந்தர விற்பனை. தொடர Confirm (OK) ஐத் தட்டவும்.", "btn_cancel": "ரத்து (Cancel)", "btn_confirm_ok": "Confirm (OK)", "gen_tap_details_tip": "விவரங்களுக்கு ID ஐத் தட்டவும்", "ph_gen_search": "உறுப்பினர் ID, பயனர்பெயர் அல்லது 0x... தேடு", "btn_search": "தேடு", "btn_open_member_tree": "உறுப்பினர் மரத்தைத் திற", "toast_member_not_found": "உறுப்பினர் ID கிடைக்கவில்லை. சரியான ID, பயனர்பெயர் அல்லது வாலட்டை உள்ளிடவும்.", "toast_copied_wallet": "வாலட் முகவரி நகலெடுக்கப்பட்டது!", "gen_view_details": "விவரம் காண்க"}, "gu": {"rpc_connecting": "RPC કનેક્ટ થઈ રહ્યું છે...", "rpc_live": "લાઇવ · પોલિગોન", "rpc_live_full": "લાઇવ · પોલિગોન RPC", "rpc_busy": "RPC વ્યસ્ત", "rpc_offline": "RPC ઓફલાઇન", "day_label": "દિવસ", "mobile_wallet_warn": "કૃપા કરીને MetaMask, Trust Wallet અથવા TokenPocket decentralized application DApp Browser માં poltitan.online ખોલો.", "wrong_net_auth": "ખોટું નેટવર્ક! કૃપા કરીને Polygon Mainnet પસંદ કરો.", "btn_switch": "બદલો", "btn_switch_network": "નેટવર્ક બદલો", "tab_login": "લોગિન", "tab_join": "નવી જોઈનિંગ", "btn_auto_login": "ઓટોમેટિક વોલેટ લોગિન", "lbl_activation_pkg": "એક્ટિવેશન પેકેજ", "lbl_cap_badge": "6x કેપ = 1,200 POL", "lbl_wallet": "વોલેટ", "lbl_balance": "બેલેન્સ", "not_connected": "કનેક્ટ નથી", "lbl_sponsor_input": "સ્પોન્સર ID, યુઝરનેમ અથવા વોલેટ (0x...)", "ph_sponsor_input": "સ્પોન્સર ID, યુઝરનેમ અથવા 0x... દાખલ કરો", "btn_register_activate": "રજિસ્ટર અને એક્ટિવેટ કરો (200 POL)", "join_hint": "રજિસ્ટ્રેશન પછી તમે ડેશબોર્ડ પરથી તમારું કાયમી કસ્ટમ યુઝરનેમ સેટ કરી શકો છો.", "wrong_net_top": "ખોટું નેટવર્ક. Polygon Mainnet પર સ્વિચ કરો.", "solvency_banner": "સોલ્વન્સી ફાયરવોલ સક્રિય — લાઇવ શોર્ટફોલ:", "nav_grp_account": "ખાતું", "nav_dashboard": "ડેશબોર્ડ", "nav_level_tree": "ડેઇલી લેવલ ટ્રી", "nav_withdraw": "વિડ્રોઅલ અને કમાણી", "nav_retopup": "રી-ટોપઅપ", "nav_grp_team": "ટીમ અને પૂલ", "nav_direct_team": "ડાયરેક્ટ ટીમ અને રેફરલ", "nav_nft_pool": "POL-TITAN NFT", "nav_grp_protocol": "પ્રોટોકોલ", "nav_creator": "ક્રિએટર વોલ્ટ કંટ્રોલ", "nav_grp_lang": "ભાષા", "nav_logout": "લોગઆઉટ / ખાતું બદલો", "status_active": "સક્રિય", "status_inactive": "કેપ્ડ / નિષ્ક્રિય", "lbl_sponsor": "સ્પોન્સર", "lbl_cap_progress": "6x કમાણી કેપ", "lbl_remaining_cap": "બાકી કેપ", "lbl_utc_cutoff": "UTC કટઓફ", "btn_withdraw": "વિડ્રો કરો", "btn_retopup": "રી-ટોપઅપ", "titan_rate_title": "આજનું 1 ટાઇટન મૂલ્ય", "titan_rate_live": "લાઇવ ડેઇલી રેટ", "titan_rate_pool": "ડેઇલી પૂલ:", "titan_rate_active": "સક્રિય ટાઇટન્સ:", "hdr_failed_transfer": "રિકવરેબલ ફેલ્ડ ટ્રાન્સફર", "desc_failed_transfer": "તમારું અગાઉનું ફેલ્ડ ટ્રાન્સફર બેલેન્સ કોન્ટ્રાક્ટમાં સુરક્ષિત છે. નીચેથી ક્લેમ કરો.", "btn_claim_failed": "ફેલ્ડ ટ્રાન્સફર ક્લેમ કરો", "hdr_custom_username": "કસ્ટમ યુઝરનેમ સેટ કરો (1 વાર)", "badge_permanent": "કાયમી", "desc_custom_username": "સ્પેસ વગર 4–20 અક્ષરો/અંકો. એકવાર સેવ થયા પછી તે તમારું કાયમી રેફરલ યુઝરનેમ બનશે.", "ph_new_username": "દા.ત. titanuser01", "btn_check": "તપાસો", "btn_save_username": "યુઝરનેમ કાયમી સેવ કરો", "kpi_net_withdraw": "નેટ વિડ્રોઅલ", "kpi_gross": "ગ્રોસ:", "kpi_directs": "ડાયરેક્ટ પાર્ટનર્સ", "kpi_tap_team": "ટીમ યાદી જુઓ", "kpi_active_titans": "મારા સક્રિય ટાઇટન્સ", "kpi_q_uq": "ક્વોલિફાઇડ / અનક્વોલિફાઇડ", "kpi_repurchase": "રીપરચેઝ બેલેન્સ", "kpi_retopup_transfer": "રી-ટોપઅપ / ટ્રાન્સફર", "hdr_live_earnings": "લાઇવ કમાણી બેલેન્સ", "lbl_hold_bal": "હોલ્ડ બેલેન્સ", "lbl_pending_daily": "લાઇવ પેન્ડિંગ ડેઇલી", "lbl_pending_royalty": "પેન્ડિંગ રોયલ્ટી", "hdr_your_ref_link": "તમારી રેફરલ લિંક", "badge_live_link": "લાઇવ લિંક", "btn_copy": "કોપી", "btn_copy_0x_link": "0x એડ્રેસ લિંક કોપી કરો", "hdr_daily_level_tree": "ડેઇલી લેવલ ટ્રી અને ટાઇટન જીનીયોલોજી", "btn_scan_tree": "ટ્રી સ્કેન / રિફ્રેશ કરો", "desc_level_tree": "તમારી જીનીયોલોજીના દરેક લેવલ (L1–L11) માં આવેલા IDs, સક્રિય સ્થિતિ, કુલ ટાઇટન્સ અને પેમેન્ટના દિવસો (50-દિવસ ચક્ર) જુઓ.", "lt_my_titans": "મારા સક્રિય ટાઇટન્સ", "lt_today_rate": "આજનું 1 ટાઇટન", "lt_genealogy_ids": "જીનીયોલોજી IDs", "lt_active_ids": "સક્રિય IDs", "lt_filter_all": "બધા લેવલ", "lt_level_prefix": "લેવલ", "lt_directs_tag": "ડાયરેક્ટ", "lt_titans_tag": "ટાઇટન્સ", "lt_th_id": "ID / યુઝર", "lt_th_status": "સ્થિતિ", "lt_th_days": "પેમેન્ટ દિવસો (50d)", "lt_no_ids": "આ લેવલમાં હજી કોઈ ID નથી.", "lt_scanning": "પોલિગોન પર જીનીયોલોજી લેવલ સ્કેન થઈ રહ્યા છે...", "lt_qualified": "ક્વોલિફાઇડ", "lt_unqualified": "અનક્વોલિફાઇડ", "lt_direct_role": "ડાયરેક્ટ L1", "lt_days_suffix": "/ 50 દિવસ", "lt_active_window": "સક્રિય (50d)", "lt_completed": "50 / 50 પૂર્ણ", "hdr_withdraw_summary": "વિડ્રોઅલ અને પેઆઉટ સારાંશ", "lbl_withdrawable_gross": "વિડ્રોએબલ ગ્રોસ", "lbl_net_to_wallet": "વોલેટમાં નેટ", "btn_withdraw_avail": "ઉપલબ્ધ POL વિડ્રો કરો", "hdr_batch_sync": "બેચ સિંક ખાતું", "badge_gas_opt": "50+ દિવસ પૂર્ણ", "desc_batch_sync": "તમારી પેન્ડિંગ આવક બની છે અને તમે 50+ દિવસથી વિડ્રો કે સિંક કર્યું નથી. પેઆઉટ સેટલ કરવા એકવાર સિંક કરો.", "btn_sync_days": "દિવસો સિંક કરો", "hdr_flex_retopup": "ફ્લેક્સિબલ રી-ટોપઅપ", "badge_expand_cap": "6x કેપ વધારો", "lbl_avail_rep": "ઉપલબ્ધ રીપરચેઝ બેલેન્સ:", "lbl_total_retopup": "કુલ રી-ટોપઅપ રકમ (POL)", "lbl_use_rep": "રીપરચેઝ બેલેન્સ વાપરો (POL)", "btn_use_max": "મહત્તમ વાપરો", "lbl_from_rep": "રીપરચેઝમાંથી", "lbl_fresh_pol": "નવું વોલેટ POL", "btn_confirm_retopup": "રી-ટોપઅપ કન્ફર્મ કરો", "hdr_transfer_rep": "રીપરચેઝ POL ટ્રાન્સફર", "lbl_recipient": "પ્રાપ્તકર્તા ID, યુઝરનેમ અથવા એડ્રેસ (0x...)", "ph_recipient": "ID, યુઝરનેમ અથવા 0x...", "lbl_amount_pol": "રકમ (POL)", "btn_max": "મહત્તમ", "btn_transfer_rep": "રીપરચેઝ POL મોકલો", "hdr_share_ref": "તમારી રેફરલ લિંક શેર કરો", "hdr_direct_referrals": "ડાયરેક્ટ રેફરલ્સ", "lbl_directs": "ડાયરેક્ટ", "th_wallet": "વોલેટ એડ્રેસ", "th_actions": "એક્સપ્લોરર", "empty_directs": "હજી સુધી કોઈ ડાયરેક્ટ રેફરલ્સ નથી.", "hdr_nft_pool": "POL-TITAN NFT", "lbl_unlock_cd": "અનલોક કાઉન્ટડાઉન", "lbl_next_utc": "આગામી UTC કટઓફ", "lbl_tracked_liab": "ટ્રેક્ડ જવાબદારીઓ", "lbl_royalty_achievers": "રોયલ્ટી અચીવર્સ", "lbl_total_rep_pool": "કુલ રીપરચેઝ પૂલ", "hdr_creator_vault": "ક્રિએટર સોલ્વન્સી અને વોલ્ટ સ્થિતિ", "lbl_live_shortfall": "લાઇવ શોર્ટફોલ", "lbl_alert_active": "અલર્ટ સક્રિય", "lbl_contract_cash": "કોન્ટ્રાક્ટ કેશ બેલેન્સ", "lbl_est_outflow": "અંદાજિત દૈનિક આઉટફ્લો", "lbl_est_runway": "અંદાજિત રનવે", "lbl_work_restarted": "સ્વીપ પછી કામ ફરી શરૂ", "lbl_total_refilled": "કુલ ક્રિએટર રીફિલ", "lbl_total_swept": "કુલ સ્વીપ ઇતિહાસ", "lbl_total_autorec": "કુલ ઓટો-રિકવર", "lbl_sweep_count": "સ્વીપ સંખ્યા", "lbl_next_sweep": "આગામી 90-દિવસ સ્વીપ", "hdr_refill_shortfall": "શોર્ટફોલ રીફિલ કરો", "btn_fill_exact": "ચોક્કસ શોર્ટફોલ ભરો", "btn_refill": "રીફિલ", "hdr_flashover": "કેપ્ડ ફ્લેશઓવર કલેક્ટ કરો", "lbl_flashover_addrs": "કેપ્ડ વોલેટ એડ્રેસ (કોમા અથવા નવી લાઇન)", "btn_collect_flashover": "ફ્લેશઓવર કલેક્ટ કરો", "hdr_sweep": "90-દિવસ નિષ્ક્રિયતા સ્વીપ", "desc_sweep": "સતત 90 દિવસ પ્રોટોકોલ નિષ્ક્રિય રહે ત્યારે જ સક્રિય થશે.", "btn_exec_sweep": "90-દિવસ સ્વીપ ચલાવો", "toast_returned_login": "લોગિન સ્ક્રીન પર પાછા આવી ગયા.", "toast_wallet_not_reg": "આ વોલેટ હજી POL-TITAN માં રજિસ્ટર નથી.", "toast_wallet_connected_join": "વોલેટ કનેક્ટ થઈ ગયું! જોડાવા માટે 200 POL થી એક્ટિવેટ કરો.", "toast_already_reg": "આ વોલેટ પહેલેથી જ રજિસ્ટર છે! ડેશબોર્ડ ખુલી રહ્યું છે...", "toast_sync_failed": "ખાતાનો ડેટા સિંક થઈ શક્યો નહીં.", "toast_connect_first": "પહેલા Polygon Mainnet પર તમારું વોલેટ કનેક્ટ કરો.", "toast_copied_contract": "કોન્ટ્રાક્ટ એડ્રેસ કોપી થઈ ગયું!", "toast_copied_ref": "રેફરલ લિંક કોપી થઈ ગઈ!", "toast_copied_wallet_ref": "વોલેટ રેફરલ લિંક કોપી થઈ ગઈ!", "toast_refreshing": "લાઇવ પોલિગોન ડેટા રિફ્રેશ થઈ રહ્યો છે...", "toast_sponsor_not_found": "સ્પોન્સર ID મળ્યું નથી. માન્ય ID અથવા યુઝરનેમ નાખો.", "toast_recipient_not_found": "પ્રાપ્તકર્તા ID મળ્યું નથી. ફરી પ્રયાસ કરો.", "auth_today_titan": "આજનું 1 TITAN", "lbl_user_id": "યુઝર ID", "nft_card_series": "POL-TITAN NFT", "nft_card_owner_lbl": "NFT માલિક", "nft_live_value_lbl": "લાઇવ NFT મૂલ્ય", "nft_live_tag": "લાઇવ POL", "btn_sell_nft": "NFT વેચો (Sell)", "btn_nft_sold": "NFT વેચાઈ ગયું", "btn_nft_history": "NFT હિસ્ટ્રી", "hdr_nft_history": "NFT મૂલ્ય અને વેચાણ હિસ્ટ્રી", "tab_nft_credits": "POL ઉમેરાયાનો ઇતિહાસ", "tab_nft_sale": "વેચાણની વિગતો", "nft_th_datetime": "તારીખ અને સમય", "nft_th_added": "ઉમેરાયેલ POL", "nft_th_total": "કુલ મૂલ્ય", "nft_no_credits": "આ NFT માં હજી સુધી કોઈ POL ઉમેરાયું નથી. POL ઉમેરાતા જ તારીખ અને સમય સાથે અહીં દેખાશે.", "nft_sale_receipt_title": "NFT વેચાણ પૂર્ણ", "nft_sale_not_sold": "આ NFT હજી વેચાયું નથી. પાત્ર અને અનલોક થયા પછી લાઇવ POL મેળવવા NFT વેચો પર ટૅપ કરો.", "nft_sale_status_lbl": "વેચાણ સ્થિતિ", "nft_sale_amount_lbl": "વેચાણ મૂલ્ય", "nft_sale_time_lbl": "વેચાણની તારીખ અને સમય", "nft_sale_tx_lbl": "ટ્રાન્ઝેક્શન", "nav_genealogy": "જીનીયોલોજી ટ્રી", "hdr_genealogy": "ઇન્ટરેક્ટિવ જીનીયોલોજી ટ્રી", "desc_genealogy": "કોઈપણ યુઝર ID પર ટૅપ કરીને તેનું જીનીયોલોજી ટ્રી ખોલો. પાછા જવા માટે બેક બટન વાપરો.", "btn_back": "પાછા (Back)", "btn_my_tree": "મારું ટ્રી", "gen_root_badge": "લેવલ 0 • રૂટ", "gen_total_team": "ટ્રી IDs", "gen_active_only": "માત્ર સક્રિય", "gen_open_tree": "ટ્રી ખોલો →", "gen_loading": "પોલિગોન પરથી જીનીયોલોજી ટ્રી લોડ થઈ રહ્યું છે...", "gen_empty_branch": "આ ખાતા હેઠળ હજી કોઈ ડાઉનલાઇન ID નથી.", "btn_refresh_hist": "રિફ્રેશ", "hist_loading": "પોલિગોન પરથી ઓન-ચેઇન હિસ્ટ્રી લોડ થઈ રહી છે...", "hist_lbl_total_direct_inc": "કુલ ડાયરેક્ટ ઇન્કમ", "hist_lbl_entries": "રેકોર્ડ્સ", "hist_lbl_total_directs": "કુલ ડાયરેક્ટ IDs", "hist_lbl_active_directs": "સક્રિય ડાયરેક્ટ IDs", "hist_lbl_total_withdrawn": "કુલ વિડ્રોઅલ", "hist_lbl_total_retopup": "કુલ રી-ટોપઅપ", "hist_th_source": "સ્રોત / વિગતો", "hist_th_type": "પ્રકાર", "hist_th_amount": "રકમ", "hist_th_tx": "ટ્રાન્ઝેક્શન", "hist_th_cap": "6x કેપ", "hist_th_split": "રીપરચેઝ / નવું POL", "hist_empty_direct_inc": "હજી સુધી કોઈ ડાયરેક્ટ ઇન્કમ રેકોર્ડ મળ્યો નથી.", "hist_empty_direct_ids": "તમારા રેફરલ હેઠળ હજી કોઈ ડાયરેક્ટ ID નથી.", "hist_empty_withdraw": "હજી સુધી કોઈ વિડ્રોઅલ ટ્રાન્ઝેક્શન મળ્યું નથી.", "hist_empty_retopup": "હજી સુધી કોઈ રી-ટોપઅપ ટ્રાન્ઝેક્શન મળ્યું નથી.", "nft_user_id_lbl": "NFT યુઝર ID", "nft_value_lbl": "NFT મૂલ્ય", "btn_sale_big": "SALE (વેચો)", "btn_sold_big": "SOLD (વેચાઈ ગયું)", "btn_pol_sale_history": "POL ક્રેડિટ હિસ્ટ્રી અને વેચાણ વિગતો", "nft_pass_title": "POL-TITAN NFT", "nft_verified_chain": "પોલિગોન પર ચકાસાયેલ", "toast_nft_not_eligible": "તમારું NFT હજી વેચાણ માટે પાત્ર નથી.", "toast_nft_locked": "NFT અનલોક કાઉન્ટડાઉનમાં છે. સમય પૂર્ણ થતા જ SALE ખુલશે.", "toast_nft_zero_val": "હાલમાં વેચવા માટે કોઈ POL મૂલ્ય ઉપલબ્ધ નથી.", "nav_royalty": "રોયલ્ટી ઇન્કમ", "hdr_royalty_income": "રોયલ્ટી ઇન્કમ", "desc_royalty_income": "તમારી લાઇવ પેન્ડિંગ રોયલ્ટી અને ગ્લોબલ રોયલ્ટી સ્થિતિ જુઓ. વિડ્રો કરતી વખતે તે આપમેળે જમા થાય છે.", "btn_history": "હિસ્ટ્રી (History)", "btn_direct_inc_history": "ડાયરેક્ટ ઇન્કમ હિસ્ટ્રી", "btn_direct_ids_history": "ડાયરેક્ટ ID હિસ્ટ્રી", "btn_royalty_history": "રોયલ્ટી હિસ્ટ્રી", "btn_withdraw_history": "વિડ્રોઅલ હિસ્ટ્રી", "btn_retopup_history": "રી-ટોપઅપ હિસ્ટ્રી", "btn_transfer_history": "ID-to-ID ટ્રાન્સફર હિસ્ટ્રી", "hist_lbl_total_transferred": "કુલ ટ્રાન્સફર", "hist_lbl_total_royalty": "વર્તમાન પેન્ડિંગ રોયલ્ટી", "hist_th_recipient": "પ્રાપ્તકર્તા ID", "hist_empty_transfer": "હજી સુધી કોઈ ID-to-ID રીપરચેઝ ફંડ ટ્રાન્સફર મળ્યું નથી.", "hist_empty_royalty": "હજી સુધી કોઈ રોયલ્ટી ઇન્કમ રેકોર્ડ નથી. જમા થતા જ તારીખ અને સમય સાથે અહીં દેખાશે.", "lt_col_level": "લેવલ", "lt_col_total_ids": "કુલ IDs", "lt_col_active_ids": "સક્રિય IDs", "lt_col_balance_days": "50 દિવસ બાકી", "btn_click_here": "ક્લિક કરો", "lt_total_row": "કુલ (L2–L11)", "ld_back_levels": "લેવલ્સ પર પાછા", "ld_open_genealogy": "જીનીયોલોજીમાં જુઓ", "ld_th_titans": "કુલ ટાઇટન્સ", "ld_th_start_end": "શરૂ / અંત તારીખ", "ld_th_balance": "બાકી દિવસો", "ld_days_left": "દિવસ બાકી", "ld_active_green_note": "લીલા રંગના કાર્ડ જીનીયોલોજીમાં સક્રિય IDs દર્શાવે છે.", "ld_mode_all": "બધા IDs", "ld_mode_active": "સક્રિય IDs", "ld_mode_balance": "50-દિવસ બાકી વિગત", "gen_view_visual": "વિઝ્યુઅલ ટ્રી", "gen_view_levels": "બધા લેવલ (L1–L11)", "gen_swipe_hint": "ટ્રી જોવા ડાબે/જમણે સ્વાઇપ કરો • કોઈપણ ID પર ટૅપ કરી તેનું ટ્રી ખોલો", "gen_you_label": "તમે (YOU)", "gen_no_directs_visual": "આ ID હેઠળ હજી કોઈ ડાયરેક્ટ પાર્ટનર નથી.", "nav_repurchase": "રીપરચેઝ", "kpi_tap_repurchase": "રીપરચેઝ અને ટ્રાન્સફર જુઓ", "hdr_retopup_details": "રી-ટોપઅપ અને કેપ વિગતો", "lbl_cur_max_cap": "વર્તમાન 6x મહત્તમ કેપ", "lbl_total_earned_gross": "કુલ કમાણી (ગ્રોસ)", "lbl_min_retopup": "ન્યૂનતમ રી-ટોપઅપ", "hdr_repurchase_details": "રીપરચેઝ ફંડ વિગતો", "desc_repurchase_details": "તમારા રીપરચેઝ POL નો ઉપયોગ રી-ટોપઅપમાં કરો અથવા કોઈપણ રજિસ્ટર્ડ POLTITAN સભ્યને ID-to-ID ટ્રાન્સફર કરો.", "lbl_rep_avail_short": "ઉપલબ્ધ રીપરચેઝ", "lbl_rep_used_retopup": "રી-ટોપઅપમાં વપરાયેલ", "btn_use_in_retopup": "રી-ટોપઅપમાં વાપરો →", "btn_repurchase_history": "રીપરચેઝ ફંડ હિસ્ટ્રી", "hist_empty_repurchase": "હજી સુધી રીપરચેઝ ફંડમાં કોઈ રેકોર્ડ નોંધાયો નથી.", "lp_nav_plan": "પ્લાન", "lp_nav_how": "કેવી રીતે કાર્ય કરે", "lp_nav_terms": "નિયમો અને શરતો", "lp_btn_website": "વેબસાઇટ", "lp_hero_badge": "ચકાસાયેલ સ્માર્ટ કોન્ટ્રાક્ટ · Polygon Mainnet", "lp_hero_title_1": "વિકેન્દ્રિત", "lp_hero_title_2": "પોલિગોન ઇન્કમ પ્રોટોકોલ", "lp_hero_sub": "Polygon PoS પર 200 POL થી શરૂઆત કરો. 6x અર્નિંગ કેપ (1,200 POL), લેવલ L2–L11 ડેઇલી ટાઇટન વિતરણ, રોયલ્ટી પૂલ અને જેનેસિસ POL-TITAN NFT — 100% ઓન-ચેઇન પારદર્શક.", "lp_stat_titan": "આજનું 1 TITAN", "lp_stat_daily_pool": "લાઇવ ડેઇલી પૂલ", "lp_stat_nft_pool": "NFT રિવોર્ડ પૂલ", "lp_sec_plan_tag": "સંપૂર્ણ પ્રોટોકોલ પ્લાન", "lp_sec_plan_title": "POLTITAN ઇન્કમ પ્લાન કેવી રીતે કામ કરે છે", "lp_sec_how_tag": "ઝડપી શરૂઆત માર્ગદર્શિકા", "lp_sec_how_title": "4 સરળ ઓન-ચેઇન પગલાંમાં જોડાઓ", "lp_sec_terms_tag": "પારદર્શિતા અને નિયમો", "lp_sec_terms_title": "નિયમો અને શરતો", "lp_cta_title": "તમારી POLTITAN સફર શરૂ કરવા તૈયાર છો?", "lp_cta_sub": "લોગિન કરવા અથવા તમારું 200 POL ખાતું એક્ટિવેટ કરવા MetaMask, Trust Wallet અથવા TokenPocket થી સીધું વોલેટ કનેક્ટ કરો.", "lbl_joined_on": "જોઈનિંગ તારીખ", "toast_sponsor_required": "કૃપા કરીને સ્પોન્સર ID, યુઝરનેમ અથવા વોલેટ એડ્રેસ દાખલ કરો.", "btn_copied": "કોપી થયું", "nft_sale_confirm": "શું તમે તમારું NFT {amt} POL માં વેચવા માંગો છો? આ 1-વારનો કાયમી ક્લેમ છે.", "sponsor_checking": "પોલિગોન પર સ્પોન્સર ID ચકાસાઈ રહ્યું છે...", "sponsor_verified": "ચકાસાયેલ સ્પોન્સર", "sponsor_invalid": "સ્પોન્સર ID મળ્યું નથી. કૃપા કરીને માન્ય ID, યુઝરનેમ અથવા વોલેટ નાખો.", "sponsor_not_reg_wallet": "આ વોલેટ એડ્રેસ POL-TITAN માં રજિસ્ટર નથી.", "nav_total_team": "ટોટલ ટીમ (લેવલ મુજબ)", "kpi_total_team": "ટોટલ ટીમ", "kpi_tap_levels": "લેવલ વિગત", "kpi_nft_pass": "POL-TITAN NFT", "kpi_tap_nft": "NFT અને વેચાણ જુઓ", "hdr_total_team": "ટોટલ ટીમ અને એક્ટિવ વિગતો", "desc_total_team": "તમારી સંપૂર્ણ લેવલ મુજબની ટીમ (L1–L11) અને સક્રિય સભ્યો જુઓ. સંપૂર્ણ વિગત માટે કોઈપણ લેવલ અથવા સભ્ય પર ટૅપ કરો.", "tt_active_team": "એક્ટિવ ટીમ", "tt_col_total": "કુલ ટીમ", "tt_col_active": "સક્રિય", "tt_col_details": "વિગત", "tt_total_all_row": "કુલ (L1–L11)", "tt_view_btn": "જુઓ →", "hdr_active_team_list": "એક્ટિવ ટીમ સભ્યો (L1–L11)", "tt_no_active": "હજી સુધી કોઈ સક્રિય ટીમ સભ્ય મળ્યો નથી.", "nav_my_titans": "મારા ટાઇટન્સ (લેવલ મુજબ)", "dash_this_id_titans": "આ ID ના ટાઇટન્સ", "dash_level_wise_link": "લેવલ મુજબ →", "kpi_my_titans_built": "મારા કુલ ટાઇટન્સ", "hdr_my_titans_page": "મારા ટાઇટન્સ — લેવલ મુજબ", "desc_my_titans_page": "દરેક લેવલ (L2–L11) માંથી મળેલા ટાઇટન્સ, અનલોક સ્થિતિ અને અંદાજિત દૈનિક POL જુઓ.", "tb_total_built_lbl": "આ ID પર બનેલા કુલ ટાઇટન્સ", "tb_est_daily_lbl": "અંદાજિત દૈનિક કમાણી", "tb_earning_titans": "દૈનિક POL કમાઈ રહ્યા છે", "tb_locked_flashover": "લોક્ડ લેવલ", "tb_unlocked_lvls": "અનલોક લેવલ્સ", "tb_active_l2_l11": "સક્રિય IDs (L2–L11)", "tb_unlock_progress_lbl": "લેવલ અનલોક પ્રગતિ (L2–L11)", "tb_unlock_rule_note": "2 ડાયરેક્ટથી L2, 3 થી L3 … 11 ડાયરેક્ટથી બધા 10 ટાઇટન લેવલ (L2–L11) અનલોક થાય છે.", "tb_level_breakdown_hdr": "લેવલ મુજબ ટાઇટન્સ (L2 – L11)", "tb_tap_level_hint": "IDs માટે લેવલ ટૅપ કરો", "tb_unlocked": "અનલોક", "tb_locked": "લોક્ડ", "tb_all_unlocked": "બધા L2–L11 અનલોક છે!", "tb_next_utc": "આગામી UTC", "ld_not_active": "સક્રિય નથી", "ld_no_active_cycle": "આ લેવલમાં હજી કોઈ સક્રિય ટાઇટન ID નથી.", "ld_starts_tomorrow": "આગામી UTC થી શરૂ", "hdr_confirm_nft_sale": "NFT વેચાણ કન્ફર્મ કરો", "desc_confirm_nft_sale": "શું તમે ખરેખર તમારું POL-TITAN NFT વેચવા માંગો છો? આ 1-વારનું કાયમી વેચાણ છે. આગળ વધવા Confirm (OK) પર ક્લિક કરો.", "btn_cancel": "રદ કરો (Cancel)", "btn_confirm_ok": "Confirm (OK)", "gen_tap_details_tip": "વિગત માટે ID ટૅપ કરો", "ph_gen_search": "સભ્ય ID, યુઝરનેમ અથવા 0x... શોધો", "btn_search": "શોધો", "btn_open_member_tree": "સભ્યનું ટ્રી ખોલો", "toast_member_not_found": "સભ્ય ID મળ્યું નથી. કૃપા કરીને માન્ય ID, યુઝરનેમ અથવા વોલેટ નાખો.", "toast_copied_wallet": "વોલેટ એડ્રેસ કોપી થઈ ગયું!", "gen_view_details": "વિગત જુઓ"}};

const state = {
  lang: "en",
  readProvider: null,
  readContract: null,
  viewerContract: null,
  browserProvider: null,
  signer: null,
  writeContract: null,
  userAddress: null,
  chainId: null,
  isCreator: false,
  creatorOnChain: POLTITAN_CONFIG.CREATOR_WALLET.toLowerCase(),
  rootUserAddr: null,
  contractDeployTs: 0,
  overview: null,
  dashboard: null,
  levelsCounts: [0n, 0n, 0n, 0n, 0n, 0n, 0n, 0n, 0n, 0n],
  creatorStatus: null,
  oneTitanPol: 0,
  liveGlobalTitans: 0,
  currentUtcDay: 0,
  fixedTitanRateDay: 0,
  utcRolloverFiredForDay: 0,
  utcCountdownSec: 0,
  utcTargetMs: 0,
  nftCountdownSec: 0,
  nftTargetMs: 0,
  sweepCountdownSec: 0,
  sweepTargetMs: 0,
  timerHandle: null,
  treeScanning: false,
  treeLoadedFor: null,
  treeFilter: "all",
  treeLevelsData: {},
  joinDaysCache: new Map(),
  titanCycleCache: new Map(),
  nftCreditsLog: [],
  nftCreditsLoading: false,
  nftCreditsSyncedKey: "",
  nftSaleRecord: null,
  // Interactive Genealogy Tree State
  genStack: [],          // [{ addr, label }] breadcrumb stack
  genCurrentRoot: null,  // currently viewed tree root address
  genRootInfo: null,     // { label, addr, isActive, directCount }
  genLevelsData: {},     // level (1..11) -> array of nodes
  genFilterLevel: "all",
  genActiveOnly: false,
  genActiveHighlight: false,
  genViewMode: "visual", // "visual" (diagram) | "levels" (L1-L11 cards)
  vtreeZoom: 1,
  vtreeRenderedDepth: 2,
  genLoading: false,
  genSelectedMemberAddr: null,
  memberDashCache: new Map(),
  memberTeamCache: new Map(),
  // Level Detail Next Page State
  ldLevel: 2,
  ldMode: "all", // "all" | "active" | "balance"
  ldBackView: "viewLevelTree",
  // Contextual Collapsible Histories State
  retopupUserTouched: false,
  autoSyncHandle: null,
  autoSyncBusy: false,
  lastPollMs: 0,
  overviewLoading: false,
  dashLoading: false,
  txInProgress: false,
  lastSnapshotSig: "",
  histLoading: false,
  histLoadedFor: null,
  histData: {
    directIncome: [],
    directIds: [],
    withdrawals: [],
    retopups: [],
    transfers: [],
    royalty: [],
    repurchaseLog: []
  }
};

const $ = (id) => document.getElementById(id);

// =========================================================================
// LANGUAGE TRANSLATOR (DEFAULT: ENGLISH — 10 LANGUAGES)
// =========================================================================
function t(key) {
  const pack = I18N[state.lang] || I18N.en;
  return pack[key] || I18N.en[key] || key;
}

function applyLanguage(langCode) {
  const code = I18N[langCode] ? langCode : "en";
  state.lang = code;
  try { localStorage.setItem("poltitan_lang", code); } catch {}

  document.documentElement.lang = code;
  document.documentElement.dir = code === "ar" ? "rtl" : "ltr";

  ["lpLangSelect", "authLangSelect", "drawerLangSelect"].forEach((id) => {
    const el = $(id);
    if (el && el.value !== code) el.value = code;
  });

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const k = el.getAttribute("data-i18n");
    if (k) el.textContent = t(k);
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const k = el.getAttribute("data-i18n-placeholder");
    if (k) el.setAttribute("placeholder", t(k));
  });

  if (state.userAddress) {
    $("menuUserId").textContent = `${t("lbl_user_id")}: ${shortAddr(state.userAddress)}`;
  }
  if (state.treeLoadedFor) {
    renderLevelMatrixTable();
    renderTotalTeamView();
    renderLevelDetailPage();
  }
  if (state.dashboard) {
    renderTitanBreakdownView();
  }
  if (state.dashboard) {
    renderNftHistoryModalContent();
  }
  if (state.genCurrentRoot) {
    renderGenealogyTreeView();
  }
  if (state.histLoadedFor) {
    renderAllHistoryTables();
  }
}

function initLanguage() {
  let saved = "en";
  try {
    const stored = localStorage.getItem("poltitan_lang");
    if (stored && I18N[stored]) saved = stored;
  } catch {}
  applyLanguage(saved);
}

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
  const zero = ethers ? ethers.ZeroAddress : ZERO_ADDRESS;
  if (!addr || addr.toLowerCase() === zero.toLowerCase()) return "None";
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

function fmtDuration(totalSec) {
  const s = Math.max(0, Math.floor(Number(totalSec) || 0));
  const days = Math.floor(s / 86400);
  const hrs = Math.floor((s % 86400) / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  const pad = (n) => String(n).padStart(2, "0");
  if (days > 0) return `${days}d ${pad(hrs)}h ${pad(mins)}m ${pad(secs)}s`;
  return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
}

function getInjectedEthereum() {
  if (window.safepalProvider) return window.safepalProvider;
  if (window.ethereum) {
    if (Array.isArray(window.ethereum.providers) && window.ethereum.providers.length > 0) {
      const sp = window.ethereum.providers.find((p) => p && (p.isSafePal || p.isMetaMask || p.isTrust || p.isTokenPocket));
      if (sp) return sp;
    }
    return window.ethereum;
  }
  return null;
}

function isSafePalWallet() {
  const eth = getInjectedEthereum();
  const ua = (typeof navigator !== "undefined" && navigator.userAgent) ? navigator.userAgent : "";
  return Boolean(window.safepalProvider || (eth && eth.isSafePal) || /safepal/i.test(ua));
}

function isUserRejection(err) {
  if (!err) return false;
  if (err.code === "ACTION_REJECTED" || err.code === 4001 || err?.info?.error?.code === 4001) return true;
  const raw = String(err.shortMessage || err.reason || err.info?.error?.message || err.message || "").toLowerCase();
  return raw.includes("user rejected") || raw.includes("user denied") || raw.includes("user cancel") || raw.includes("rejected by user");
}

function decodeCustomError(err) {
  if (!err || !ethers) return null;
  try {
    const data = err?.data || err?.info?.error?.data || err?.error?.data;
    if (typeof data === "string" && data.startsWith("0x") && data.length >= 10) {
      const iface = new ethers.Interface(POLTITAN_ABI);
      const parsed = iface.parseError(data);
      if (parsed && parsed.name) {
        const map = {
          AlreadyRegistered: "This wallet is already registered.",
          InvalidSponsor: "Invalid sponsor address.",
          SponsorNotRegistered: "Sponsor is not registered.",
          InvalidUsernameFormat: "Invalid username format (4-20 letters/numbers).",
          UsernameTaken: "Username is already taken.",
          NotRegistered: "Wallet is not registered yet.",
          NftAlreadyClaimed: "NFT has already been sold/claimed.",
          NftAlreadyStopped: "NFT is paused by creator.",
          OnePayoutPerBlock: "Please wait 1 block (~2 seconds) before next payout.",
          ZeroAmount: "Amount must be greater than 0.",
          OnlyCreator: "Only authorized Creator Wallet can execute this.",
          MigrationNotFinalized: "Migration is not finalized yet.",
          Inactivity90dNotReached: "90-day inactivity period has not been reached.",
          ActiveTitansRemaining: "Active Titans are still remaining.",
          SolvencyFirewallTriggered: "Solvency firewall check failed."
        };
        return map[parsed.name] || `Contract Error: ${parsed.name}`;
      }
    }
  } catch {}
  return null;
}

function extractRevertReason(err) {
  if (!err) return null;
  const customErr = decodeCustomError(err);
  if (customErr) return customErr;
  if (err.reason && typeof err.reason === "string" && !/coalesce/i.test(err.reason)) {
    return err.reason;
  }
  const candidates = [
    err.info?.error?.data?.message,
    err.info?.error?.message,
    err.error?.data?.message,
    err.error?.message,
    err.shortMessage,
    err.message
  ].filter(Boolean).map(String);

  for (const c of candidates) {
    const low = c.toLowerCase();
    if (low.includes("insufficient funds") || low.includes("exceeds balance")) {
      return "Insufficient POL balance for value + gas fee.";
    }
    const m = c.match(/execution reverted(?::\s*([^\x22\n]+))?/i);
    if (m && m[1] && m[1].trim().length > 0 && !/coalesce/i.test(m[1])) {
      return m[1].trim();
    }
  }
  return null;
}

function parseError(err) {
  if (!err) return "Unknown error occurred.";
  if (isUserRejection(err)) {
    return "Transaction rejected in wallet.";
  }
  const customErr = decodeCustomError(err);
  if (customErr) return customErr;
  const nested =
    err.reason ||
    err.info?.error?.data?.message ||
    err.info?.error?.message ||
    err.error?.data?.message ||
    err.error?.message ||
    err.shortMessage ||
    err.message ||
    "";
  const low = String(nested).toLowerCase();
  if (low.includes("insufficient funds") || low.includes("exceeds balance")) {
    return "Insufficient POL balance for value + gas fee.";
  }
  if (low.includes("could not coalesce error") || low.includes("failed to fetch") || low.includes("network error")) {
    return "Wallet RPC error on Polygon. Please check POL balance (200+ POL), refresh page, and try again.";
  }
  const clean = String(nested);
  if (clean.length > 180) return clean.slice(0, 180) + "...";
  return clean || "Transaction failed. Please check inputs and try again.";
}

function showToast(message, type = "info", txHash = null) {
  const container = $("toastContainer");
  if (!container) return;
  const el = document.createElement("div");
  const safeType = ["info", "success", "warn", "error"].includes(type) ? type : "info";
  el.className = `toast ${safeType}`;
  let html = `<div>${escapeHtml(message)}</div>`;
  const cleanHash = safeTxHash(txHash);
  if (cleanHash) {
    html += `<div style="margin-top:4px;"><a href="${POLTITAN_CONFIG.EXPLORER_URL}/tx/${cleanHash}" target="_blank" rel="noopener noreferrer">View on PolygonScan ↗</a></div>`;
  }
  el.innerHTML = html;
  container.appendChild(el);
  const duration = txHash ? 6000 : 3500;
  setTimeout(() => {
    el.style.opacity = "0";
    el.style.transition = "opacity 0.25s ease";
    setTimeout(() => el.remove(), 260);
  }, duration);
}

function flashCopyTick(triggerEl, inputEl = null) {
  if (triggerEl) {
    if (!triggerEl._copyTimer) {
      triggerEl._origCopyHtml = triggerEl.innerHTML;
    } else {
      clearTimeout(triggerEl._copyTimer);
    }
    triggerEl.classList.add("is-copied");
    triggerEl.innerHTML = `<i class="fa-solid fa-circle-check copy-tick-ico"></i> <span>${escapeHtml(t("btn_copied"))}</span>`;
    triggerEl._copyTimer = setTimeout(() => {
      if (typeof triggerEl._origCopyHtml === "string") {
        triggerEl.innerHTML = triggerEl._origCopyHtml;
      }
      triggerEl.classList.remove("is-copied");
      triggerEl._copyTimer = null;
    }, 2200);
  }
  if (inputEl) {
    if (inputEl._copyInputTimer) clearTimeout(inputEl._copyInputTimer);
    inputEl.classList.add("is-copied-input");
    inputEl._copyInputTimer = setTimeout(() => {
      inputEl.classList.remove("is-copied-input");
      inputEl._copyInputTimer = null;
    }, 2200);
  }
}

async function copyText(text, label = "Copied!", triggerEl = null, inputEl = null) {
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  }
  flashCopyTick(triggerEl, inputEl);
  showToast(label, "success");
}

// Resolve Sponsor or Recipient ID/Username/Address for Registration & Repurchase Transfer
async function resolveUserIdentifier(rawInput) {
  if (!(await ensureEthersLoaded())) return null;
  const val = (rawInput || "").trim().replace(/^#/, "");
  if (!val) return null;

  if (val.startsWith("0x") && ethers.isAddress(val)) {
    return ethers.getAddress(val);
  }

  if (!state.readContract) {
    const ok = await initReadProvider();
    if (!ok) return null;
  }

  if (/^\d+$/.test(val)) {
    try {
      const addr = await state.readContract.userById(BigInt(val));
      if (addr && addr !== ethers.ZeroAddress) return ethers.getAddress(addr);
    } catch {}
    return null;
  }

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

function showLandingPage() {
  if ($("appShell")) $("appShell").classList.add("hidden");
  if ($("authOverlay")) $("authOverlay").classList.add("hidden");
  if ($("landingPage")) $("landingPage").classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
  ensureLogoVideosPlaying();
}

function openAuthFromLanding(tab = "login") {
  if ($("landingPage")) $("landingPage").classList.add("hidden");
  if ($("appShell")) $("appShell").classList.add("hidden");
  if ($("authOverlay")) $("authOverlay").classList.remove("hidden");
  switchAuthTab(tab === "join" ? "join" : "login");
  window.scrollTo({ top: 0, behavior: "smooth" });
  ensureLogoVideosPlaying();
}

function toggleSideMenu(forceState = null) {
  const menu = $("sideMenu");
  const backdrop = $("menuBackdrop");
  const willOpen = forceState !== null ? forceState : !menu.classList.contains("open");
  menu.classList.toggle("open", willOpen);
  backdrop.classList.toggle("open", willOpen);
  ensureLogoVideosPlaying();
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

  if (viewId === "viewLevelTree" && state.userAddress) {
    renderLevelMatrixTable();
    if (state.treeLoadedFor !== state.userAddress.toLowerCase()) {
      scanDailyLevelTree(state.userAddress, false);
    }
  }

  if (viewId === "viewTotalTeam" && state.userAddress) {
    renderTotalTeamView();
    if (state.treeLoadedFor !== state.userAddress.toLowerCase()) {
      scanDailyLevelTree(state.userAddress, false);
    }
  }

  if (viewId === "viewTitanBreakdown" && state.userAddress) {
    renderTitanBreakdownView();
    if (state.treeLoadedFor !== state.userAddress.toLowerCase()) {
      scanDailyLevelTree(state.userAddress, false);
    }
  }

  if (viewId === "viewNftPool" && state.dashboard) {
    updateNftCountdownDisplay();
    if (!state.timerHandle) startTickTimer();
  }

  if (viewId === "viewGenealogy" && state.userAddress) {
    if (!state.genCurrentRoot) {
      openGenealogyRoot(state.userAddress, true);
    } else if (state.genViewMode === "visual") {
      requestAnimationFrame(() => updateVtreeSizerLayout(true));
    }
  }

  if ((viewId === "viewRepurchase" || viewId === "viewRetopup") && state.userAddress) {
    if (state.histLoadedFor !== state.userAddress.toLowerCase()) {
      loadAllAccountHistories(state.userAddress, false);
    } else {
      renderAllHistoryTables();
    }
  }
}

function showAppShell(jumpToDash = true) {
  try {
    sessionStorage.setItem("poltitan_session_active", "1");
    localStorage.setItem("poltitan_session_ts", String(Date.now()));
  } catch {}
  const wasHidden = $("appShell").classList.contains("hidden");
  if ($("landingPage")) $("landingPage").classList.add("hidden");
  $("authOverlay").classList.add("hidden");
  $("appShell").classList.remove("hidden");
  if (jumpToDash || wasHidden) {
    openSection("viewDashboard");
  }
  ensureLogoVideosPlaying();
}

function logoutToGate() {
  try {
    sessionStorage.removeItem("poltitan_session_active");
    localStorage.removeItem("poltitan_session_ts");
  } catch {}
  state.dashboard = null;
  state.treeLoadedFor = null;
  state.genStack = [];
  state.genCurrentRoot = null;
  state.genRootInfo = null;
  state.histLoadedFor = null;
  state.retopupUserTouched = false;
  state.lastSnapshotSig = "";
  toggleSideMenu(false);
  $("appShell").classList.add("hidden");
  if ($("landingPage")) $("landingPage").classList.add("hidden");
  $("authOverlay").classList.remove("hidden");
  switchAuthTab("login");
  ensureLogoVideosPlaying();
  showToast(t("toast_returned_login"), "info");
}

// =========================================================================
// REFERRAL PARAM CAPTURE (?ref=...)
// =========================================================================
function initReferralParam() {
  const params = new URLSearchParams(window.location.search);
  let refFromUrl = (params.get("ref") || "").trim();
  if (!refFromUrl) {
    for (const [k, v] of params.entries()) {
      if (k.toLowerCase() === "ref" && v.trim()) {
        refFromUrl = v.trim();
        break;
      }
    }
  }
  if (refFromUrl) {
    if ($("regSponsorInput")) $("regSponsorInput").value = refFromUrl;
    openAuthFromLanding("join");
  } else {
    try { localStorage.removeItem("poltitan_ref"); } catch {}
    if ($("regSponsorInput")) $("regSponsorInput").value = "";
    showLandingPage();
  }
  $("joinAmountLabel").textContent = `${POLTITAN_CONFIG.JOIN_AMOUNT_POL} POL`;
  const shortContract = shortAddr(POLTITAN_CONFIG.CONTRACT_ADDRESS);
  const explorerUrl = `${POLTITAN_CONFIG.EXPLORER_URL}/address/${POLTITAN_CONFIG.CONTRACT_ADDRESS}`;
  $("authContractShort").textContent = shortContract;
  if ($("lpContractShort")) $("lpContractShort").textContent = shortContract;
  if ($("lpExplorerLink")) $("lpExplorerLink").href = explorerUrl;
}

// =========================================================================
// READ-ONLY POLYGON RPC & PUBLIC OVERVIEW (TOTAL USERS HIDDEN)
// =========================================================================
async function initReadProvider() {
  if (!assertContractIntegrity()) return false;
  if (!(await ensureEthersLoaded())) return false;
  for (const url of POLTITAN_CONFIG.RPC_URLS) {
    let provider = null;
    try {
      provider = new ethers.JsonRpcProvider(url, POLTITAN_CONFIG.CHAIN_ID, { staticNetwork: true });
      await withTimeout(provider.getBlockNumber(), 6500);
      if (state.readProvider && state.readProvider !== provider && typeof state.readProvider.destroy === "function") {
        try { state.readProvider.destroy(); } catch {}
      }
      state.readProvider = provider;
      state.readContract = new ethers.Contract(POLTITAN_CONFIG.CONTRACT_ADDRESS, POLTITAN_ABI, provider);
      state.viewerContract = new ethers.Contract(POLTITAN_CONFIG.VIEWER_ADDRESS, POLTITAN_VIEWER_ABI, provider);
      $("authRpcBadge").setAttribute("data-i18n", "rpc_live");
      $("authRpcBadge").textContent = t("rpc_live");
      $("authRpcBadge").className = "status-badge badge-green";
      $("rpcStatusBadge").setAttribute("data-i18n", "rpc_live_full");
      $("rpcStatusBadge").textContent = t("rpc_live_full");
      return true;
    } catch (e) {
      if (provider && typeof provider.destroy === "function") {
        try { provider.destroy(); } catch {}
      }
      console.warn("RPC failed, trying next:", url, e?.message);
    }
  }
  $("authRpcBadge").setAttribute("data-i18n", "rpc_busy");
  $("authRpcBadge").textContent = t("rpc_busy");
  $("authRpcBadge").className = "status-badge badge-red";
  $("rpcStatusBadge").setAttribute("data-i18n", "rpc_offline");
  $("rpcStatusBadge").textContent = t("rpc_offline");
  return false;
}

function getDailyRateCacheKey(utcDay) {
  return `poltitan_fixed_titan_rate_v4_${POLTITAN_CONFIG.CONTRACT_ADDRESS.toLowerCase()}_${utcDay}`;
}

function loadLockedDailyRate(utcDay) {
  if (!utcDay) return null;
  try {
    const raw = localStorage.getItem(getDailyRateCacheKey(utcDay));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && Number(parsed.day) === Number(utcDay) && Number.isFinite(Number(parsed.rate)) && Number(parsed.rate) > 0) {
      return parsed;
    }
  } catch {}
  return null;
}

function saveLockedDailyRate(utcDay, rate, verified, source) {
  if (!utcDay || !Number.isFinite(rate) || rate <= 0) return;
  try {
    const existing = loadLockedDailyRate(utcDay);
    if (existing && existing.verified && !verified) return;
    localStorage.setItem(getDailyRateCacheKey(utcDay), JSON.stringify({
      day: Number(utcDay),
      rate: Number(rate),
      verified: Boolean(verified),
      source: String(source || ""),
      ts: Math.floor(Date.now() / 1000)
    }));
  } catch {}
}

function updateTodayTitanDate() {
  const el = $("dashTitanTodayDate");
  if (!el) return;
  try {
    const utcDay = state.currentUtcDay > 19000 ? state.currentUtcDay : Math.floor(Date.now() / 1000 / 86400);
    const dt = new Date(utcDay * 86400 * 1000);
    el.textContent = dt.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC"
    });
  } catch {
    el.textContent = new Date().toDateString();
  }
}

function updateOneTitanRateUI() {
  const rateNum = Number.isFinite(state.oneTitanPol) && state.oneTitanPol > 0 ? state.oneTitanPol : 0;
  const ratePlain = rateNum.toFixed(4);
  const oneTitanStr = `${ratePlain} POL`;

  if ($("authTitanRate")) $("authTitanRate").textContent = ratePlain;
  if ($("lpHeroTitanRate")) $("lpHeroTitanRate").textContent = ratePlain;
  if ($("lpTitanRate")) $("lpTitanRate").textContent = ratePlain;
  if ($("dashOneTitanPol")) $("dashOneTitanPol").textContent = oneTitanStr;
  if ($("ltTodayTitanPol")) $("ltTodayTitanPol").textContent = oneTitanStr;
  if ($("tbOneTitanRate")) $("tbOneTitanRate").textContent = oneTitanStr;
  updateTodayTitanDate();

  if (state.dashboard) {
    renderTitanBreakdownView();
  }
}

async function resolveLiveGlobalTitans(ov) {
  if (!state.readContract || !ov) {
    return { effectiveActiveTitans: 0, sumLivePendingPol: 0 };
  }
  try {
    const ovActiveTitans = Number(ov.activeQualifiedTitans || 0n) + Number(ov.activeUnqualifiedTitans || 0n);

    const addrSet = new Set();
    const addresses = [];
    const addUnique = (a) => {
      if (!a || a === ethers.ZeroAddress) return false;
      const low = a.toLowerCase();
      if (low === ZERO_ADDRESS) return false;
      if (!addrSet.has(low)) {
        addrSet.add(low);
        addresses.push(ethers.getAddress(a));
      }
      return true;
    };

    if (state.rootUserAddr) addUnique(state.rootUserAddr);

    let scannedAllUsers = false;
    const MAX_SCAN_IDS = 120;
    const ID_BATCH = 12;
    for (let start = 1; start <= MAX_SCAN_IDS; start += ID_BATCH) {
      const ids = [];
      for (let i = start; i < start + ID_BATCH && i <= MAX_SCAN_IDS; i++) ids.push(i);
      const batchAddrs = await withTimeout(Promise.all(
        ids.map((id) => state.readContract.userById(BigInt(id)).catch(() => null))
      ), 7000).catch(() => []);
      if (!batchAddrs || batchAddrs.length === 0) break;
      let hitEmpty = false;
      for (const addr of batchAddrs) {
        if (!addr || addr === ethers.ZeroAddress || addr.toLowerCase() === ZERO_ADDRESS) {
          hitEmpty = true;
        } else {
          addUnique(addr);
        }
      }
      if (hitEmpty) {
        scannedAllUsers = true;
        break;
      }
    }

    if (addresses.length === 0) {
      state.liveGlobalTitans = ovActiveTitans;
      return { effectiveActiveTitans: ovActiveTitans, sumLivePendingPol: 0 };
    }

    let liveGlobalTitans = 0;
    let usersWithPending = 0;
    let sumLivePendingPol = 0;
    const DASH_BATCH = 10;
    for (let i = 0; i < addresses.length; i += DASH_BATCH) {
      const slice = addresses.slice(i, i + DASH_BATCH);
      const resArr = await withTimeout(Promise.all(
        slice.map((addr) => state.viewerContract.getUserDirectDashboard(addr).catch(() => null))
      ), 7500).catch(() => []);
      for (let idx = 0; idx < resArr.length; idx++) {
        const d = resArr[idx];
        if (!d) continue;
        const effT = getEffectiveTitans(slice[idx], d);
        liveGlobalTitans += effT.total;
        const pendWei = BigInt(d.livePendingDaily || 0n);
        if (pendWei > 0n) {
          usersWithPending++;
          sumLivePendingPol += Number(ethers.formatEther(pendWei));
        }
      }
    }

    // Strictly count ONLY real new-contract Active Titans (never legacy display Titans or migrated old pending balances)
    let effectiveActiveTitans = 0;
    if (scannedAllUsers && liveGlobalTitans > 0) {
      effectiveActiveTitans = liveGlobalTitans;
    } else if (ovActiveTitans > 0) {
      effectiveActiveTitans = Math.max(ovActiveTitans, liveGlobalTitans);
    } else if (liveGlobalTitans > 0) {
      effectiveActiveTitans = liveGlobalTitans;
    }

    state.liveGlobalTitans = effectiveActiveTitans;
    return { effectiveActiveTitans, sumLivePendingPol };
  } catch (err) {
    console.warn("resolveLiveGlobalTitans warning:", err?.message || err);
    const fallbackTitans = Number(ov.activeQualifiedTitans || 0n) + Number(ov.activeUnqualifiedTitans || 0n);
    state.liveGlobalTitans = fallbackTitans;
    return { effectiveActiveTitans: fallbackTitans, sumLivePendingPol: 0 };
  }
}

async function findBlockAtOrBeforeTimestamp(provider, targetTs, latestBlk) {
  if (!provider || !latestBlk || !latestBlk.number) return 0;
  const latestNum = Number(latestBlk.number);
  const latestTs = Number(latestBlk.timestamp || Math.floor(Date.now() / 1000));
  if (targetTs >= latestTs) return Math.max(1, latestNum - 10);

  let avgBlockSec = 2.15;
  let guess = Math.max(1, latestNum - Math.floor((latestTs - targetTs) / avgBlockSec));

  for (let iter = 0; iter < 3; iter++) {
    const blk = await withTimeout(provider.getBlock(guess), 5000).catch(() => null);
    if (!blk || !blk.timestamp) break;
    const bTs = Number(blk.timestamp);
    const diff = bTs - targetTs;
    if (Math.abs(diff) <= 40) break;
    if (latestNum > guess && latestTs > bTs) {
      const observed = (latestTs - bTs) / (latestNum - guess);
      if (observed > 0.5 && observed < 10) avgBlockSec = observed;
    }
    const deltaBlocks = Math.round(diff / avgBlockSec);
    if (deltaBlocks === 0) break;
    guess = Math.max(1, Math.min(latestNum - 1, guess - deltaBlocks));
  }
  return Math.max(1, guess - 35);
}

async function fetchLogsChunkedViaRpc(fromBlock, toBlock, topics = null) {
  const startB = Math.max(1, Number(fromBlock) || 1);
  const endB = Number(toBlock) || startB;
  if (endB < startB) return [];

  const contractAddr = POLTITAN_CONFIG.CONTRACT_ADDRESS;
  const tryWithProvider = async (prov) => {
    let chunkSize = 4000;
    const allLogs = [];
    let cursor = startB;
    let guard = 0;
    while (cursor <= endB && guard < 36) {
      guard++;
      const chunkEnd = Math.min(endB, cursor + chunkSize - 1);
      const filter = { address: contractAddr, fromBlock: cursor, toBlock: chunkEnd };
      if (topics) filter.topics = topics;
      try {
        const part = await withTimeout(prov.getLogs(filter), 6000);
        if (Array.isArray(part) && part.length > 0) allLogs.push(...part);
        cursor = chunkEnd + 1;
      } catch {
        if (chunkSize > 1000) {
          chunkSize = 1000;
        } else {
          return null;
        }
      }
    }
    return allLogs;
  };

  // 1. Try current readProvider first
  if (state.readProvider) {
    const res = await tryWithProvider(state.readProvider);
    if (res !== null) return res;
  }

  // 2. Fallback across Polygon RPCs (always destroy temporary provider)
  for (const url of ARCHIVE_RPC_URLS) {
    let p = null;
    try {
      p = new ethers.JsonRpcProvider(url, POLTITAN_CONFIG.CHAIN_ID, { staticNetwork: true });
      const res = await tryWithProvider(p);
      if (res !== null) return res;
    } catch {}
    finally {
      if (p && typeof p.destroy === "function") {
        try { p.destroy(); } catch {}
      }
    }
  }
  return [];
}

async function fetchTodaySettlingTxsViaRpc(realUtcDay, latestBlk) {
  if (!state.readProvider || !latestBlk) return [];
  const todayUtcStart = Number(realUtcDay) * 86400;
  const nextUtcStart = todayUtcStart + 86400;
  const contractLower = POLTITAN_CONFIG.CONTRACT_ADDRESS.toLowerCase();

  try {
    const startBlock = await findBlockAtOrBeforeTimestamp(state.readProvider, todayUtcStart, latestBlk);
    const logs = await fetchLogsChunkedViaRpc(startBlock, Number(latestBlk.number));
    if (!logs || logs.length === 0) return [];

    // Deduplicate tx hashes and collect their block numbers
    const hashToBlock = new Map();
    for (const lg of logs) {
      if (!lg || !lg.transactionHash) continue;
      const hk = lg.transactionHash.toLowerCase();
      if (!hashToBlock.has(hk)) {
        hashToBlock.set(hk, { hash: lg.transactionHash, blockNumber: Number(lg.blockNumber || 0) });
      }
    }

    const entries = Array.from(hashToBlock.values()).slice(0, 60);
    const uniqueBlocks = Array.from(new Set(entries.map((e) => e.blockNumber).filter((b) => b > 0)));
    const blockTsMap = new Map();

    for (let i = 0; i < uniqueBlocks.length; i += 8) {
      const slice = uniqueBlocks.slice(i, i + 8);
      const blks = await Promise.all(
        slice.map((bn) => withTimeout(state.readProvider.getBlock(bn), 5000).catch(() => null))
      );
      for (const b of blks) {
        if (b && b.number) blockTsMap.set(Number(b.number), Number(b.timestamp || 0));
      }
    }

    const todayEntries = entries.filter((e) => {
      const ts = blockTsMap.get(e.blockNumber) || 0;
      return ts >= todayUtcStart && ts < nextUtcStart;
    });
    if (todayEntries.length === 0) return [];

    const txs = [];
    for (let i = 0; i < todayEntries.length; i += 6) {
      const slice = todayEntries.slice(i, i + 6);
      const resArr = await Promise.all(
        slice.map((e) => withTimeout(state.readProvider.getTransaction(e.hash), 5000).catch(() => null))
      );
      for (let k = 0; k < resArr.length; k++) {
        const tx = resArr[k];
        const e = slice[k];
        if (!tx || !tx.to || tx.to.toLowerCase() !== contractLower) continue;
        txs.push({
          hash: tx.hash,
          from: tx.from || "",
          to: tx.to || "",
          input: tx.data || "",
          value: tx.value !== undefined ? tx.value.toString() : "0",
          isError: "0",
          timeStamp: String(blockTsMap.get(e.blockNumber) || 0),
          blockNumber: String(e.blockNumber || tx.blockNumber || 0)
        });
      }
    }
    return txs;
  } catch {
    return [];
  }
}

async function fetchContractTxsForUtcDay(realUtcDay, latestBlk) {
  const contractLower = POLTITAN_CONFIG.CONTRACT_ADDRESS.toLowerCase();
  const todayUtcStart = Number(realUtcDay) * 86400;
  const nextUtcStart = todayUtcStart + 86400;

  // Primary: Direct Polygon RPC eth_getLogs (100% independent of Blockscout!)
  // Secondary (parallel): Blockscout v2 + v1 merged & deduplicated
  const [rpcTxs, v1Txs, v2Txs] = await Promise.all([
    fetchTodaySettlingTxsViaRpc(realUtcDay, latestBlk),
    fetchBlockscoutList("txlist", contractLower, "desc", 50),
    fetchBlockscoutV2Txs(contractLower)
  ]);

  const txMap = new Map();
  for (const tx of [...rpcTxs, ...v2Txs, ...v1Txs]) {
    if (!tx || !tx.hash) continue;
    const hk = tx.hash.toLowerCase();
    if (!txMap.has(hk) || (!txMap.get(hk).input && tx.input) || (!txMap.get(hk).blockNumber && tx.blockNumber)) {
      txMap.set(hk, tx);
    }
  }

  const settleSelectors = new Set([
    ethers.id("register(address)").slice(0, 10).toLowerCase(),
    ethers.id("registerByUsername(string)").slice(0, 10).toLowerCase(),
    ethers.id("retopup(uint256,uint256)").slice(0, 10).toLowerCase(),
    ethers.id("withdraw()").slice(0, 10).toLowerCase(),
    ethers.id("syncAccountBatch(address,uint32)").slice(0, 10).toLowerCase(),
    ethers.id("syncAccountBatch(address,uint256)").slice(0, 10).toLowerCase(),
    ethers.id("collectCappedFlashover(address[])").slice(0, 10).toLowerCase(),
    ethers.id("claimNftFund()").slice(0, 10).toLowerCase(),
    ethers.id("refillShortfall()").slice(0, 10).toLowerCase()
  ]);

  const list = [];
  for (const tx of txMap.values()) {
    if (tx.isError === "1") continue;
    if ((tx.to || "").toLowerCase() !== contractLower) continue;
    const ts = parseInt(tx.timeStamp, 10) || 0;
    if (ts < todayUtcStart || ts >= nextUtcStart) continue;
    const inp = (tx.input || "").toLowerCase();
    const sel = inp.slice(0, 10);
    if (!settleSelectors.has(sel)) continue;
    list.push({
      hash: tx.hash,
      from: tx.from || "",
      input: tx.input || "",
      value: tx.value || "0",
      timeStamp: ts,
      blockNumber: parseInt(tx.blockNumber, 10) || 0,
      selector: sel
    });
  }

  // Sort ascending (earliest settling tx of today UTC day first)
  list.sort((a, b) => (a.timeStamp - b.timeStamp) || (a.blockNumber - b.blockNumber));
  return list;
}

async function estimateTxDailyPoolInflow(tx, iface) {
  if (!tx || !tx.selector) return 0;
  const selReg = ethers.id("register(address)").slice(0, 10).toLowerCase();
  const selRegUser = ethers.id("registerByUsername(string)").slice(0, 10).toLowerCase();
  const selRetopup = ethers.id("retopup(uint256,uint256)").slice(0, 10).toLowerCase();

  if (tx.selector === selRetopup) {
    try {
      const parsed = iface.parseTransaction({ data: tx.input, value: tx.value });
      if (parsed && parsed.args && parsed.args.length >= 1) {
        return Number(ethers.formatEther(parsed.args[0])) * 0.50;
      }
    } catch {}
    return Number(ethers.formatEther(BigInt(tx.value || "0"))) * 0.50;
  }

  if (tx.selector === selReg || tx.selector === selRegUser) {
    // 100% On-Chain exact check via Sponsor append-only getDirectReferrals() array
    // Index 0 or 1 (1st/2nd direct) = 80 POL to Daily Pool; Index >= 2 (3rd+ direct) = 130 POL to Daily Pool
    try {
      const parsed = iface.parseTransaction({ data: tx.input, value: tx.value });
      let sponsorAddr = null;
      if (parsed && parsed.args && parsed.args.length >= 1) {
        if (tx.selector === selReg) {
          sponsorAddr = String(parsed.args[0]);
        } else if (state.readContract) {
          sponsorAddr = await withTimeout(state.readContract.getUserByUsername(String(parsed.args[0])), 5000).catch(() => null);
        }
      }
      if (sponsorAddr && sponsorAddr !== ethers.ZeroAddress && state.readContract && tx.from) {
        const directs = await withTimeout(state.readContract.getDirectReferrals(sponsorAddr), 5000).catch(() => []);
        const idx = directs.findIndex((a) => a.toLowerCase() === tx.from.toLowerCase());
        if (idx >= 0) {
          return idx < 2 ? 80 : 130;
        }
      }
    } catch {}

    // Fallback via internal creator transfer if sponsor lookup unavailable
    const creatorLower = (state.creatorOnChain || POLTITAN_CONFIG.CREATOR_WALLET).toLowerCase();
    const contractLower = POLTITAN_CONFIG.CONTRACT_ADDRESS.toLowerCase();
    try {
      const creatorWei = await fetchTxInternalTransferToUser(tx.hash, contractLower, creatorLower);
      if (creatorWei > 0n) {
        const creatorPol = Number(ethers.formatEther(creatorWei));
        return creatorPol <= 6 ? 130 : 80;
      }
    } catch {}
    return 80;
  }

  return 0;
}

async function fetchOverviewAtBlock(blockNumber) {
  if (!blockNumber || blockNumber <= 0) return null;
  const blockTag = Number(blockNumber);

  // 1. Try current viewerContract first (with strict timeout)
  if (state.viewerContract) {
    try {
      const ov = await withTimeout(state.viewerContract.getContractOverview({ blockTag }), 5000);
      if (ov) return ov;
    } catch {}
  }

  // 2. Fallback to archive-capable Polygon RPCs (always destroy temporary provider!)
  for (const url of ARCHIVE_RPC_URLS) {
    let p = null;
    try {
      p = new ethers.JsonRpcProvider(url, POLTITAN_CONFIG.CHAIN_ID, { staticNetwork: true });
      const histContract = new ethers.Contract(POLTITAN_CONFIG.VIEWER_ADDRESS, POLTITAN_VIEWER_ABI, p);
      const ov = await withTimeout(histContract.getContractOverview({ blockTag }), 5000);
      if (ov) return ov;
    } catch {}
    finally {
      if (p && typeof p.destroy === "function") {
        try { p.destroy(); } catch {}
      }
    }
  }
  return null;
}

async function resolveFixedDailyTitanRate(ov, realUtcDay, latestBlk) {
  if (!state.readContract || !ov || !realUtcDay) return;

  // If new contract Daily Pool is 0 (no new payments yet), Today's 1 Titan MUST be 0.0000 POL
  const livePoolWei = BigInt(ov.dailyPoolBalance || 0n);
  if (livePoolWei === 0n) {
    state.oneTitanPol = 0;
    state.fixedTitanRateDay = realUtcDay;
    updateOneTitanRateUI();
    return;
  }

  // If we already verified and locked today exact UTC day rate, keep it locked all day!
  const cached = loadLockedDailyRate(realUtcDay);
  if (cached && cached.verified && cached.rate > 0) {
    state.oneTitanPol = cached.rate;
    state.fixedTitanRateDay = realUtcDay;
    const storedTitans = Number(ov.activeQualifiedTitans || 0n) + Number(ov.activeUnqualifiedTitans || 0n);
    if (storedTitans > 0) state.liveGlobalTitans = storedTitans;
    updateOneTitanRateUI();
    return;
  }

  const iface = new ethers.Interface(POLTITAN_ABI);
  const [{ effectiveActiveTitans, sumLivePendingPol }, settleTxsToday] = await Promise.all([
    resolveLiveGlobalTitans(ov),
    fetchContractTxsForUtcDay(realUtcDay, latestBlk)
  ]);

  const livePoolPol = Number(ethers.formatEther(ov.dailyPoolBalance || 0n));

  // CASE A: Today UTC day HAS already been settled by at least 1 write transaction
  if (settleTxsToday.length > 0) {
    const firstTx = settleTxsToday[0];
    let firstBlock = firstTx.blockNumber || 0;
    if (!firstBlock && firstTx.hash && state.readProvider) {
      try {
        const rec = await withTimeout(state.readProvider.getTransactionReceipt(firstTx.hash), 5000);
        if (rec && rec.blockNumber) firstBlock = Number(rec.blockNumber);
      } catch {}
    }

    // Priority 1: Exact on-chain historical state right before & at first settlement block
    if (firstBlock > 1) {
      const [ovPre, ovPost] = await Promise.all([
        fetchOverviewAtBlock(firstBlock - 1),
        fetchOverviewAtBlock(firstBlock)
      ]);
      if (ovPre && ovPost) {
        const prePoolPol = Number(ethers.formatEther(ovPre.dailyPoolBalance || 0n));
        const postPoolPol = Number(ethers.formatEther(ovPost.dailyPoolBalance || 0n));
        const tx0Inflow = await estimateTxDailyPoolInflow(firstTx, iface);
        const poolRightAfterSettle = Math.max(0, postPoolPol - tx0Inflow);
        const settledTitans = Number(ovPost.activeQualifiedTitans || 0n) + Number(ovPost.activeUnqualifiedTitans || 0n);
        const dayTitans = settledTitans > 0 ? settledTitans : effectiveActiveTitans;

        if (dayTitans > 0 && prePoolPol > 0 && poolRightAfterSettle > 0 && prePoolPol > poolRightAfterSettle + 0.0001) {
          const todayBudgetPol = Math.abs(poolRightAfterSettle - prePoolPol * 0.95) < 0.05
            ? (prePoolPol * 0.05)
            : (poolRightAfterSettle / 19);
          const fixedRate = todayBudgetPol / dayTitans;
          if (Number.isFinite(fixedRate) && fixedRate > 0) {
            state.oneTitanPol = fixedRate;
            state.fixedTitanRateDay = realUtcDay;
            saveLockedDailyRate(realUtcDay, fixedRate, true, "chain-snapshot");
            updateOneTitanRateUI();
            return;
          }
        } else if (dayTitans === 0) {
          state.oneTitanPol = 0;
          state.fixedTitanRateDay = realUtcDay;
          updateOneTitanRateUI();
          return;
        }
      }
    }

    // Priority 2: Exact deterministic reverse-math from livePoolPol minus today inflows
    // (Works on EVERY Polygon RPC without needing archive state!)
    if (effectiveActiveTitans > 0 && livePoolPol > 0) {
      let totalInflowsToday = 0;
      for (const tx of settleTxsToday) {
        totalInflowsToday += await estimateTxDailyPoolInflow(tx, iface);
      }
      const poolAfterSettle = Math.max(0, livePoolPol - totalInflowsToday);
      if (poolAfterSettle > 0) {
        const todayBudgetPol = poolAfterSettle / 19; // Exact 5.00% distributed before 0.95x deduction
        const fixedRate = todayBudgetPol / effectiveActiveTitans;
        if (Number.isFinite(fixedRate) && fixedRate > 0) {
          state.oneTitanPol = fixedRate;
          state.fixedTitanRateDay = realUtcDay;
          saveLockedDailyRate(realUtcDay, fixedRate, true, "rpc-reverse-math");
          updateOneTitanRateUI();
          return;
        }
      }
    }
  }

  // CASE B: Today UTC day has NOT had any settling tx yet (pre-settlement live calculation for today!)
  if (effectiveActiveTitans > 0 && livePoolPol > 0) {
    const todayBudgetPol = livePoolPol * 0.05;
    const rate = todayBudgetPol / effectiveActiveTitans;
    if (Number.isFinite(rate) && rate > 0) {
      state.oneTitanPol = rate;
      state.fixedTitanRateDay = realUtcDay;
      saveLockedDailyRate(realUtcDay, rate, false, "pre-settle");
      updateOneTitanRateUI();
      return;
    }
  }

  state.oneTitanPol = 0;
  state.fixedTitanRateDay = realUtcDay;
  updateOneTitanRateUI();
}

async function loadPublicOverview() {
  if (state.overviewLoading) return;
  if (!state.readContract) {
    const ok = await initReadProvider();
    if (!ok) return;
  }
  state.overviewLoading = true;
  try {
    const [ov, latestBlk, creatorAddr, rootAddr] = await withTimeout(Promise.all([
      state.viewerContract.getContractOverview(),
      state.readProvider ? state.readProvider.getBlock("latest").catch(() => null) : Promise.resolve(null),
      state.readContract.creatorWallet1(),
      state.readContract.rootUser().catch(() => null)
    ]), 10000);

    // Always anchor today UTC day to real blockchain Unix timestamp (00:00 UTC = 5:30 AM IST)
    const chainNowSec = (latestBlk && latestBlk.timestamp)
      ? Number(latestBlk.timestamp)
      : Math.floor(Date.now() / 1000);
    const realUtcDay = Math.floor(chainNowSec / 86400);
    const dayChanged = state.currentUtcDay > 0 && state.currentUtcDay !== realUtcDay;
    state.currentUtcDay = realUtcDay;
    if (dayChanged) {
      state.fixedTitanRateDay = 0;
      state.oneTitanPol = 0;
    }

    state.overview = ov;
    state.creatorOnChain = creatorAddr.toLowerCase();
    if (rootAddr && rootAddr !== ethers.ZeroAddress) {
      state.rootUserAddr = rootAddr.toLowerCase();
    }
    state.utcCountdownSec = Number(ov.nextUtcCutoffSeconds || 0);
    state.utcTargetMs = state.utcCountdownSec > 0 ? Date.now() + state.utcCountdownSec * 1000 : 0;

    // Show today locked cached rate ONLY when new contract Daily Pool has real POL (> 0)
    const ovPoolWei = BigInt(ov.dailyPoolBalance || 0n);
    const cachedRate = ovPoolWei > 0n ? loadLockedDailyRate(realUtcDay) : null;
    if (cachedRate && cachedRate.rate > 0) {
      state.oneTitanPol = cachedRate.rate;
      state.fixedTitanRateDay = realUtcDay;
      updateOneTitanRateUI();
    } else {
      if (ovPoolWei === 0n) {
        state.oneTitanPol = 0;
        updateOneTitanRateUI();
      } else {
        updateTodayTitanDate();
      }
    }

    if ($("royGlobalAchievers")) $("royGlobalAchievers").textContent = ov.royaltyAchieversCount.toString();
    if ($("repGlobalPoolMirror")) $("repGlobalPoolMirror").textContent = `${fmtPol(ov.totalRepurchasePool)} POL`;

    // Shortfall alert is strictly restricted to Creator Admin Panel only (never shown to public/users)
    if ($("shortfallPublicBanner")) {
      $("shortfallPublicBanner").classList.add("hidden");
    }

    startTickTimer();

    // Resolve and lock today exact fixed 1 Titan rate for the entire UTC day (00:00 UTC / 5:30 AM IST)
    await resolveFixedDailyTitanRate(ov, realUtcDay, latestBlk);
  } catch (err) {
    console.error("loadPublicOverview error:", err);
  } finally {
    state.overviewLoading = false;
  }
}

function updateNftCountdownDisplay() {
  const el = $("nftCountdownText");
  if (!el || !state.dashboard) return;
  if (state.nftTargetMs > 0) {
    state.nftCountdownSec = Math.max(0, Math.ceil((state.nftTargetMs - Date.now()) / 1000));
  }
  const nftTxt = state.nftCountdownSec > 0
    ? fmtDuration(state.nftCountdownSec)
    : (state.dashboard.nftClaimed ? t("btn_sold_big") : (state.dashboard.nftEligible ? "Ready for SALE" : "Not Eligible"));
  if (el.textContent !== nftTxt) el.textContent = nftTxt;
}

function startTickTimer() {
  if (state.timerHandle) clearInterval(state.timerHandle);
  const setIfDiff = (id, val) => {
    const el = $(id);
    if (el && el.textContent !== val) el.textContent = val;
  };
  const renderTimers = () => {
    if (document.visibilityState === "hidden") return;
    const now = Date.now();
    if (state.utcTargetMs > 0) {
      state.utcCountdownSec = Math.max(0, Math.ceil((state.utcTargetMs - now) / 1000));
    }
    if (state.nftTargetMs > 0) {
      state.nftCountdownSec = Math.max(0, Math.ceil((state.nftTargetMs - now) / 1000));
    }
    if (state.sweepTargetMs > 0) {
      state.sweepCountdownSec = Math.max(0, Math.ceil((state.sweepTargetMs - now) / 1000));
    }

    const utcStr = fmtDuration(state.utcCountdownSec);
    if ($("appShell") && !$("appShell").classList.contains("hidden")) {
      setIfDiff("utcCutoffTimer", utcStr);
    }
    if ($("landingPage") && !$("landingPage").classList.contains("hidden")) {
      setIfDiff("lpUtcTimer", utcStr);
      setIfDiff("lpHeroUtcTimer", utcStr);
    }

    if (state.dashboard) {
      updateNftCountdownDisplay();
    }
    if (state.creatorStatus && $("viewCreator") && $("viewCreator").classList.contains("active")) {
      const crTxt = state.creatorStatus.sweepEligibleNow
        ? "Eligible Now"
        : fmtDuration(state.sweepCountdownSec);
      setIfDiff("crSweepCountdown", crTxt);
    }
  };
  renderTimers();
  state.timerHandle = setInterval(() => {
    const prevUtc = state.utcCountdownSec;
    renderTimers();
    if (prevUtc > 0 && state.utcCountdownSec === 0 && state.currentUtcDay > 0 && state.utcRolloverFiredForDay !== state.currentUtcDay) {
      state.utcRolloverFiredForDay = state.currentUtcDay;
      setTimeout(async () => {
        await loadPublicOverview();
        if (state.userAddress) {
          await loadAccountDashboard(state.userAddress, false);
        }
      }, 3500);
    }
  }, 1000);
}

// =========================================================================
// WALLET CONNECT & NETWORK SWITCH (STRICT WALLET-ONLY)
// =========================================================================
async function switchToPolygon() {
  const eth = getInjectedEthereum();
  if (!eth) return;
  try {
    await eth.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: POLTITAN_CONFIG.CHAIN_ID_HEX }]
    });
  } catch (err) {
    if (err.code === 4902) {
      try {
        await eth.request({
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
  if (state.userAddress) {
    $("hdrShortAddr").textContent = shortAddr(state.userAddress);
    $("regWalletAddr").textContent = shortAddr(state.userAddress);
  }

  const rightChain = state.chainId === POLTITAN_CONFIG.CHAIN_ID;
  if (rightChain) {
    $("wrongNetworkBanner").classList.add("hidden");
    $("authWrongNetBanner").classList.add("hidden");
    $("networkDot").classList.remove("warn");
    $("networkLabel").textContent = "Polygon Mainnet";
  } else if (state.chainId !== null) {
    $("wrongNetworkBanner").classList.remove("hidden");
    $("authWrongNetBanner").classList.remove("hidden");
    $("networkDot").classList.add("warn");
    $("networkLabel").textContent = `Chain ${state.chainId}`;
  }
}

async function fetchBalanceDirectJsonRpc(addr) {
  if (!addr) return null;
  const body = JSON.stringify({
    jsonrpc: "2.0",
    id: 1,
    method: "eth_getBalance",
    params: [addr, "latest"]
  });
  for (const url of POLTITAN_CONFIG.RPC_URLS) {
    try {
      const res = await withTimeout(fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body
      }), 5000);
      if (!res || !res.ok) continue;
      const j = await res.json();
      if (j && typeof j.result === "string" && j.result.startsWith("0x")) {
        return BigInt(j.result);
      }
    } catch {}
  }
  return null;
}

async function fetchWalletBalanceSafe(addr) {
  if (!addr) return null;
  // 1. Reliable Polygon readProvider first
  if (state.readProvider) {
    try {
      return await withTimeout(state.readProvider.getBalance(addr), 5500);
    } catch {}
  }
  // 2. Direct JSON-RPC fetch across all Polygon RPC URLs (100% immune to SafePal provider bugs)
  const rpcBal = await fetchBalanceDirectJsonRpc(addr);
  if (rpcBal !== null) return rpcBal;

  // 3. Direct EIP-1193 eth_getBalance fallback
  const eth = getInjectedEthereum();
  if (eth && typeof eth.request === "function") {
    try {
      const hex = await withTimeout(eth.request({ method: "eth_getBalance", params: [addr, "latest"] }), 5000);
      if (typeof hex === "string" && hex.startsWith("0x")) return BigInt(hex);
    } catch {}
  }
  return null;
}

async function updateWalletBalanceUI(addr) {
  const bal = await fetchWalletBalanceSafe(addr);
  if (bal !== null) {
    const balStr = `${fmtPol(bal, 3)} POL`;
    if ($("regWalletBal")) $("regWalletBal").textContent = balStr;
    if ($("walletBalChip")) $("walletBalChip").textContent = `Wallet: ${balStr}`;
  }
  return bal;
}

function parseChainIdValue(val) {
  if (val === undefined || val === null) return null;
  if (typeof val === "number" && Number.isFinite(val) && val > 0) return val;
  if (typeof val === "string") {
    const trimmed = val.trim();
    if (!trimmed) return null;
    const n = trimmed.startsWith("0x") || trimmed.startsWith("0X")
      ? parseInt(trimmed, 16)
      : parseInt(trimmed, 10);
    return Number.isFinite(n) && n > 0 ? n : null;
  }
  return null;
}

async function connectWallet(silent = false, autoEnter = true) {
  if (!(await ensureEthersLoaded())) {
    if (!silent) showToast("Web3 library failed to load. Please refresh.", "error");
    return false;
  }
  const eth = getInjectedEthereum();
  if (!eth) {
    $("walletMobileBanner").classList.remove("hidden");
    if (!silent) showToast(t("mobile_wallet_warn"), "warn");
    return false;
  }
  try {
    let accounts = [];
    try {
      accounts = await eth.request({
        method: silent ? "eth_accounts" : "eth_requestAccounts"
      });
    } catch (reqErr) {
      if (silent) return false;
      if (typeof eth.enable === "function") {
        accounts = await eth.enable();
      } else {
        throw reqErr;
      }
    }
    if (!accounts || accounts.length === 0) return false;

    state.userAddress = ethers.getAddress(accounts[0]);

    // Detect chainId directly via EIP-1193 / provider properties (never fail on SafePal BrowserProvider!)
    let detectedChain = null;
    try {
      const cidRaw = await eth.request({ method: "eth_chainId" });
      detectedChain = parseChainIdValue(cidRaw);
    } catch {}
    if (!detectedChain) detectedChain = parseChainIdValue(eth.chainId);
    if (!detectedChain) detectedChain = parseChainIdValue(eth.networkVersion);

    // Initialize BrowserProvider softly (never abort connectWallet if SafePal throws inside getSigner)
    try {
      state.browserProvider = new ethers.BrowserProvider(eth);
      if (!detectedChain) {
        const network = await state.browserProvider.getNetwork();
        detectedChain = Number(network.chainId);
      }
    } catch {}

    state.chainId = detectedChain || POLTITAN_CONFIG.CHAIN_ID;
    updateNetworkUI();

    if (state.chainId !== POLTITAN_CONFIG.CHAIN_ID) {
      if (!silent) await switchToPolygon();
      return false;
    }

    // Soft signer initialization (SafePal uses direct EIP-1193 eth_sendTransaction even if getSigner fails)
    try {
      if (state.browserProvider) {
        try {
          state.signer = await state.browserProvider.getSigner(state.userAddress);
        } catch {
          state.signer = await state.browserProvider.getSigner();
        }
        state.writeContract = new ethers.Contract(POLTITAN_CONFIG.CONTRACT_ADDRESS, POLTITAN_ABI, state.signer);
      }
    } catch {
      state.signer = null;
      state.writeContract = null;
    }

    if (!state.readContract) {
      const rpcOk = await initReadProvider();
      if (!rpcOk && state.browserProvider) {
        state.readProvider = state.browserProvider;
        state.readContract = new ethers.Contract(POLTITAN_CONFIG.CONTRACT_ADDRESS, POLTITAN_ABI, state.browserProvider);
        state.viewerContract = new ethers.Contract(POLTITAN_CONFIG.VIEWER_ADDRESS, POLTITAN_VIEWER_ABI, state.browserProvider);
      }
      await loadPublicOverview();
      startLiveAutoSync();
      if ($("regSponsorInput") && $("regSponsorInput").value.trim()) {
        handleCheckSponsor(true);
      }
    }

    // Fetch POL balance via reliable Polygon RPC (always shows real wallet POL balance on SafePal!)
    await updateWalletBalanceUI(state.userAddress);

    if (autoEnter) {
      await loadAccountDashboard(state.userAddress);
    }
    return true;
  } catch (err) {
    if (!silent) showToast(parseError(err), "error");
    return false;
  }
}

// =========================================================================
// LOAD & RENDER OWN ACCOUNT DASHBOARD (CONNECTED WALLET ONLY)
// =========================================================================
function computeLiveSnapshotSig(ov, d) {
  const parts = [];
  if (ov) {
    parts.push(
      String(ov.dailyPoolBalance || 0n),
      String(ov.nftPoolBalance || 0n),
      String(ov.activeQualifiedTitans || 0n),
      String(ov.activeUnqualifiedTitans || 0n),
      String(ov.totalRepurchasePool || 0n),
      String(ov.royaltyAchieversCount || 0n)
    );
  }
  if (d) {
    parts.push(
      String(d.userId || 0n),
      String(d.directCount || 0n),
      String(d.totalWithdrawableGross || 0n),
      String(d.livePendingDaily || 0n),
      String(d.holdBalance || 0n),
      String(d.pendingRoyalty || 0n),
      String(d.repurchaseBalance || 0n),
      String(d.maxCap || 0n),
      String(d.liveTotalEarnedGross || 0n),
      String(d.nftClaimable || 0n),
      String(d.nftFrozenAmount || 0n),
      String(Boolean(d.nftClaimed)),
      String(d.liveQualifiedTitans || 0n),
      String(d.liveUnqualifiedTitans || 0n)
    );
  }
  return parts.join("|");
}

function startLiveAutoSync() {
  if (state.autoSyncHandle) return;
  const runSilentPoll = async () => {
    if (document.visibilityState === "hidden") return;
    if (state.txInProgress || state.autoSyncBusy || state.overviewLoading || state.dashLoading || !state.readContract) return;
    const nowMs = Date.now();
    if (nowMs - state.lastPollMs < 12000) return;
    state.lastPollMs = nowMs;
    state.autoSyncBusy = true;
    try {
      const ov = await withTimeout(state.viewerContract.getContractOverview(), 7000).catch(() => null);
      let d = null;
      if (state.userAddress && state.dashboard && BigInt(state.dashboard.userId || 0n) > 0n) {
        d = await withTimeout(state.viewerContract.getUserDirectDashboard(state.userAddress), 7000).catch(() => null);
      }
      const nextSig = computeLiveSnapshotSig(ov || state.overview, d || state.dashboard);
      if (nextSig && state.lastSnapshotSig && nextSig !== state.lastSnapshotSig) {
        const prevDirects = state.dashboard ? Number(state.dashboard.directCount || 0) : 0;
        const nextDirects = d ? Number(d.directCount || 0) : prevDirects;
        const prevTitans = state.dashboard
          ? (Number(state.dashboard.liveQualifiedTitans || 0n) + Number(state.dashboard.liveUnqualifiedTitans || 0n))
          : 0;
        const nextTitans = d
          ? (Number(d.liveQualifiedTitans || 0n) + Number(d.liveUnqualifiedTitans || 0n))
          : prevTitans;

        state.lastSnapshotSig = nextSig;
        await loadPublicOverview();
        if (state.userAddress && d && BigInt(d.userId || 0n) > 0n) {
          await loadAccountDashboard(state.userAddress, false);
          setTimeout(() => {
            if (state.userAddress) loadAllAccountHistories(state.userAddress, true);
          }, 800);
          if (nextDirects !== prevDirects || nextTitans !== prevTitans) {
            state.treeLoadedFor = null;
            state.genCurrentRoot = null;
            state.titanCycleCache.clear();
      state.memberDashCache.clear();
      state.memberTeamCache.clear();
      state.nftCreditsSyncedKey = "";
            setTimeout(() => {
              if (state.userAddress) scanDailyLevelTree(state.userAddress, true);
            }, 1400);
          }
        }
      } else if (nextSig && !state.lastSnapshotSig) {
        state.lastSnapshotSig = nextSig;
      }
    } catch {}
    finally {
      state.autoSyncBusy = false;
    }
  };

  state.autoSyncHandle = setInterval(runSilentPoll, 30000);
  document.addEventListener("visibilitychange", () => {
    ensureLogoVideosPlaying();
    if (document.visibilityState === "visible") runSilentPoll();
  });
}

async function loadAccountDashboard(targetAddr, jumpToDash = true) {
  if (!targetAddr || !state.readContract || state.dashLoading) return;
  state.dashLoading = true;

  try {
    if (!state.overview && state.viewerContract) {
      try { state.overview = await withTimeout(state.viewerContract.getContractOverview(), 7000); } catch {}
    }
    const balProvider = state.readProvider || state.browserProvider;
    const [walletBal, dash, levels, directs] = await withTimeout(Promise.all([
      balProvider.getBalance(targetAddr).catch(() => (state.browserProvider ? state.browserProvider.getBalance(targetAddr) : 0n)),
      state.viewerContract.getUserDirectDashboard(targetAddr),
      state.viewerContract.getUserActiveTitansByLevel(targetAddr),
      state.readContract.getDirectReferrals(targetAddr)
    ]), 10000);

    const balFmt = `${fmtPol(walletBal, 3)} POL`;
    $("walletBalChip").textContent = `Wallet: ${balFmt}`;
    $("regWalletBal").textContent = balFmt;

    state.dashboard = dash;
    state.levelsCounts = levels;
    const isRegistered = BigInt(dash.userId) > 0n;

    if (!isRegistered) {
      $("appShell").classList.add("hidden");
      if ($("landingPage")) $("landingPage").classList.add("hidden");
      $("authOverlay").classList.remove("hidden");
      switchAuthTab("join");
      showToast(t("toast_wallet_connected_join"), "info");
      return;
    }

    state.isCreator = targetAddr.toLowerCase() === state.creatorOnChain;
    if (state.isCreator) {
      $("creatorNavGroupLabel").classList.remove("hidden");
      $("creatorTabBtn").classList.remove("hidden");
      await loadCreatorStatus();
    } else {
      $("creatorNavGroupLabel").classList.add("hidden");
      $("creatorTabBtn").classList.add("hidden");
    }

    renderUserDashboard(targetAddr, dash, levels, directs);
    showAppShell(jumpToDash);
    state.lastSnapshotSig = computeLiveSnapshotSig(state.overview, dash);
    startLiveAutoSync();
    updateSmartSyncVisibility(targetAddr, dash);
    const addrLower = targetAddr.toLowerCase();
    if (state.treeLoadedFor !== addrLower) {
      setTimeout(() => {
        if (state.userAddress && state.userAddress.toLowerCase() === addrLower && state.treeLoadedFor !== addrLower) {
          scanDailyLevelTree(targetAddr, false);
        }
      }, 500);
    }
    if (state.histLoadedFor !== addrLower) {
      setTimeout(() => {
        if (state.userAddress && state.userAddress.toLowerCase() === addrLower && state.histLoadedFor !== addrLower) {
          loadAllAccountHistories(targetAddr, false);
        }
      }, 1200);
    }
  } catch (err) {
    console.error("loadAccountDashboard error:", err);
    showToast(t("toast_sync_failed"), "error");
  } finally {
    state.dashLoading = false;
  }
}


// =========================================================================
// 50-DAY SMART SYNC VISIBILITY (ONLY IF INCOME > 0 AND 50+ DAYS SINCE WITHDRAW/SYNC)
// =========================================================================
function markLocalSyncOrWithdraw(addr) {
  if (!addr) return;
  try {
    localStorage.setItem(`poltitan_last_sync_${addr.toLowerCase()}`, String(Math.floor(Date.now() / 1000)));
  } catch {}
  const card = $("batchSyncCard");
  if (card) card.classList.add("hidden");
}

async function updateSmartSyncVisibility(targetAddr, dash) {
  const card = $("batchSyncCard");
  if (!card) return;

  // Always start hidden
  card.classList.add("hidden");

  // Condition 1: Account MUST have actual new pending income / payable payment generated
  const effSync = getEffectivePendingAndWithdraw(targetAddr, dash);
  const hasIncome = effSync.pendingDaily > 0n || effSync.gross > 0n;
  if (!hasIncome) return;

  const key = targetAddr.toLowerCase();
  const nowSec = Math.floor(Date.now() / 1000);
  let lastActionTs = 0;

  // Check local recorded withdraw/sync timestamp first
  try {
    const localTs = parseInt(localStorage.getItem(`poltitan_last_sync_${key}`) || "0", 10);
    if (localTs > lastActionTs) lastActionTs = localTs;
  } catch {}

  if (lastActionTs > 0 && Math.floor((nowSec - lastActionTs) / 86400) < 50) {
    return; // Recently withdrawn or synced within 50 days
  }

  // Condition 2: Check on-chain last transaction to the POLTITAN contract (register/withdraw/sync/retopup)
  const contractLower = POLTITAN_CONFIG.CONTRACT_ADDRESS.toLowerCase();
  try {
    const url = `https://polygon.blockscout.com/api?module=account&action=txlist&address=${key}&startblock=0&endblock=99999999&page=1&offset=50&sort=desc`;
    const data = await fetchJsonWithTimeout(url, 8000);
    if (data && data.status === "1" && Array.isArray(data.result)) {
      for (const tx of data.result) {
        if (tx.isError === "1") continue;
        if ((tx.to || "").toLowerCase() === contractLower) {
          const ts = parseInt(tx.timeStamp, 10);
          if (ts > lastActionTs) {
            lastActionTs = ts;
            break; // desc sorted -> first matching tx is the latest interaction
          }
        }
      }
    }
  } catch {}

  if (lastActionTs === 0) return;

  const elapsedDays = Math.floor((nowSec - lastActionTs) / 86400);
  if (elapsedDays >= 50) {
    const syncInput = $("syncDaysInput");
    if (syncInput) syncInput.value = String(Math.min(365, Math.max(50, elapsedDays)));
    card.classList.remove("hidden");
  }
}


// =========================================================================
// NFT VALUE ADDITIONS HISTORY & ON-CHAIN SALE DETAILS ENGINE
// =========================================================================
function fmtDateTime(unixSec) {
  if (!unixSec) return "--";
  try {
    const dt = new Date(Number(unixSec) * 1000);
    return dt.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true
    });
  } catch {
    return "--";
  }
}

const MIN_NFT_CREDIT_WEI = 100000000000000n; // 0.0001 POL minimum displayable credit

function sanitizeNftCreditsList(list) {
  if (!Array.isArray(list)) return [];
  const seenKey = new Set();
  const clean = [];
  for (const row of list) {
    if (!row) continue;
    let addedWei = 0n;
    try {
      if (row.addedWei !== undefined && row.addedWei !== null) {
        addedWei = BigInt(row.addedWei);
      } else if (row.addedPol !== undefined) {
        const num = Number(row.addedPol);
        if (Number.isFinite(num) && num >= 0.0001) {
          addedWei = BigInt(Math.round(num * 1e8)) * 10000000000n;
        }
      }
    } catch {
      addedWei = 0n;
    }
    if (addedWei < MIN_NFT_CREDIT_WEI) continue;

    let totalWei = 0n;
    try {
      if (row.totalWei !== undefined && row.totalWei !== null) {
        totalWei = BigInt(row.totalWei);
      } else if (row.totalPol !== undefined) {
        const num = Number(row.totalPol);
        if (Number.isFinite(num) && num > 0) {
          totalWei = BigInt(Math.round(num * 1e8)) * 10000000000n;
        }
      }
    } catch {
      totalWei = 0n;
    }

    const txHash = safeTxHash(row.txHash);
    const dedup = txHash ? `tx:${txHash.toLowerCase()}` : `ts:${Number(row.ts || 0)}:${totalWei.toString()}`;
    if (seenKey.has(dedup)) continue;
    seenKey.add(dedup);

    clean.push({
      ts: Number(row.ts || 0),
      addedWei: addedWei.toString(),
      addedPol: Number(ethers.formatEther(addedWei)),
      totalWei: totalWei.toString(),
      totalPol: Number(ethers.formatEther(totalWei)),
      txHash: txHash || null
    });
  }
  clean.sort((a, b) => (b.ts - a.ts) || (BigInt(b.totalWei) > BigInt(a.totalWei) ? 1 : -1));
  return clean.slice(0, 100);
}

function loadLocalNftCredits(addr) {
  const key = addr.toLowerCase();
  // Clean up legacy v1 cache that could contain rounded +0.0000 POL entries
  try { localStorage.removeItem(`poltitan_nft_credits_${key}`); } catch {}
  try {
    const raw = localStorage.getItem(`poltitan_nft_credits_v2_${key}`);
    if (raw) {
      return sanitizeNftCreditsList(JSON.parse(raw));
    }
  } catch {}
  return [];
}

function saveLocalNftCredits(addr, list) {
  try {
    const clean = sanitizeNftCreditsList(list);
    localStorage.setItem(`poltitan_nft_credits_v2_${addr.toLowerCase()}`, JSON.stringify(clean));
  } catch {}
}

function loadLocalNftSale(addr) {
  try {
    const raw = localStorage.getItem(`poltitan_nft_sale_${addr.toLowerCase()}`);
    if (raw) return JSON.parse(raw);
  } catch {}
  return null;
}

function saveLocalNftSale(addr, rec) {
  try {
    localStorage.setItem(`poltitan_nft_sale_${addr.toLowerCase()}`, JSON.stringify(rec));
  } catch {}
}

async function fetchSystemWithdrawTxs() {
  const contractLower = POLTITAN_CONFIG.CONTRACT_ADDRESS.toLowerCase();
  const selWithdraw = ethers.id("withdraw()").slice(0, 10).toLowerCase();

  const [v1Txs, v2Txs] = await Promise.all([
    fetchBlockscoutList("txlist", contractLower, "desc", 100),
    fetchBlockscoutV2Txs(contractLower)
  ]);

  const txMap = new Map();
  for (const tx of [...v2Txs, ...v1Txs]) {
    if (!tx || !tx.hash) continue;
    const hk = tx.hash.toLowerCase();
    if (!txMap.has(hk) || (!txMap.get(hk).input && tx.input) || (!txMap.get(hk).blockNumber && tx.blockNumber)) {
      txMap.set(hk, tx);
    }
  }

  const list = [];
  for (const tx of txMap.values()) {
    if (tx.isError === "1") continue;
    if ((tx.to || "").toLowerCase() !== contractLower) continue;
    const inp = (tx.input || "").toLowerCase();
    if (!inp.startsWith(selWithdraw)) continue;
    const blockNum = parseInt(tx.blockNumber, 10) || 0;
    const ts = parseInt(tx.timeStamp, 10) || 0;
    if (blockNum <= 0) continue;
    list.push({
      hash: tx.hash,
      from: tx.from || "",
      blockNumber: blockNum,
      timeStamp: ts
    });
  }

  // Chronological ascending order (oldest withdrawal -> newest withdrawal)
  list.sort((a, b) => (a.blockNumber - b.blockNumber) || (a.timeStamp - b.timeStamp));
  return list;
}

async function readUserNftWeiOnContract(contract, addr, blockTag) {
  try {
    const d = await withTimeout(contract.getUserDirectDashboard(addr, { blockTag }), 5500);
    if (!d) return null;
    const c = BigInt(d.nftClaimable || 0n);
    const f = BigInt(d.nftFrozenAmount || 0n);
    return c > 0n ? c : f;
  } catch {
    return null;
  }
}

async function openArchiveContractForBlock(sampleBlock, addr) {
  const blockTag = Math.max(1, Number(sampleBlock));
  if (state.viewerContract) {
    const test = await readUserNftWeiOnContract(state.viewerContract, addr, blockTag);
    if (test !== null) {
      return { contract: state.viewerContract, tempProvider: null };
    }
  }
  for (const url of ARCHIVE_RPC_URLS) {
    let p = null;
    try {
      p = new ethers.JsonRpcProvider(url, POLTITAN_CONFIG.CHAIN_ID, { staticNetwork: true });
      const c = new ethers.Contract(POLTITAN_CONFIG.VIEWER_ADDRESS, POLTITAN_VIEWER_ABI, p);
      const test = await readUserNftWeiOnContract(c, addr, blockTag);
      if (test !== null) {
        return { contract: c, tempProvider: p };
      }
      if (typeof p.destroy === "function") p.destroy();
    } catch {
      if (p && typeof p.destroy === "function") {
        try { p.destroy(); } catch {}
      }
    }
  }
  return { contract: null, tempProvider: null };
}

async function fetchOnChainNftCreditsFromWithdrawals(targetAddr, dash, liveNftWei, saleRec) {
  const key = targetAddr.toLowerCase();
  const isRoot = Boolean(
    BigInt(dash.userId || 0n) === 1n ||
    (dash.sponsor || "").toLowerCase() === ZERO_ADDRESS ||
    (state.rootUserAddr && key === state.rootUserAddr)
  );

  const [withdrawTxs, joinInfo] = await Promise.all([
    fetchSystemWithdrawTxs(),
    fetchJoinTimestamp(targetAddr, isRoot).catch(() => null)
  ]);

  const joinTs = (joinInfo && joinInfo.joinTs > 0) ? joinInfo.joinTs : 0;
  const maxTs = (dash.nftClaimed && saleRec && saleRec.ts > 0) ? saleRec.ts : 0;

  let eligibleTxs = withdrawTxs.filter((tx) => {
    if (joinTs > 0 && tx.timeStamp > 0 && tx.timeStamp < joinTs - 120) return false;
    if (maxTs > 0 && tx.timeStamp > 0 && tx.timeStamp > maxTs) return false;
    return true;
  });

  // Cap to latest 45 withdrawals for fast mobile UX
  if (eligibleTxs.length > 45) {
    eligibleTxs = eligibleTxs.slice(-45);
  }

  if (eligibleTxs.length === 0) {
    return { credits: [], archiveOk: false, latestWithdrawTx: null };
  }

  const firstBlock = eligibleTxs[0].blockNumber;
  const { contract: histContract, tempProvider } = await openArchiveContractForBlock(firstBlock, targetAddr);
  if (!histContract) {
    return { credits: [], archiveOk: false, latestWithdrawTx: eligibleTxs[eligibleTxs.length - 1] };
  }

  try {
    // Baseline right before the earliest withdrawal in window
    let prevWei = 0n;
    if (firstBlock > 1) {
      const preVal = await readUserNftWeiOnContract(histContract, targetAddr, firstBlock - 1);
      if (preVal !== null) prevWei = preVal;
    }

    // Fetch post-withdrawal NFT balance for every withdrawal in small batches
    const postVals = new Array(eligibleTxs.length).fill(null);
    const BATCH = 4;
    for (let i = 0; i < eligibleTxs.length; i += BATCH) {
      const slice = eligibleTxs.slice(i, i + BATCH);
      const resArr = await Promise.all(
        slice.map((tx) => readUserNftWeiOnContract(histContract, targetAddr, tx.blockNumber))
      );
      for (let k = 0; k < resArr.length; k++) {
        postVals[i + k] = resArr[k];
      }
    }

    const entries = [];
    for (let i = 0; i < eligibleTxs.length; i++) {
      const tx = eligibleTxs[i];
      const postWei = postVals[i];
      if (postWei === null) continue;
      if (postWei > prevWei) {
        const deltaWei = postWei - prevWei;
        if (deltaWei >= MIN_NFT_CREDIT_WEI) {
          entries.push({
            ts: tx.timeStamp,
            addedWei: deltaWei.toString(),
            addedPol: Number(ethers.formatEther(deltaWei)),
            totalWei: postWei.toString(),
            totalPol: Number(ethers.formatEther(postWei)),
            txHash: tx.hash
          });
        }
      }
      prevWei = postWei;
    }

    // If a brand-new withdrawal just occurred (not yet indexed in explorer) and liveNftWei increased
    if (!dash.nftClaimed && liveNftWei > prevWei && (liveNftWei - prevWei) >= MIN_NFT_CREDIT_WEI) {
      const tailDelta = liveNftWei - prevWei;
      entries.push({
        ts: Math.floor(Date.now() / 1000),
        addedWei: tailDelta.toString(),
        addedPol: Number(ethers.formatEther(tailDelta)),
        totalWei: liveNftWei.toString(),
        totalPol: Number(ethers.formatEther(liveNftWei)),
        txHash: null
      });
    }

    // Newest withdrawal credit first
    entries.reverse();
    return { credits: entries, archiveOk: true, latestWithdrawTx: eligibleTxs[eligibleTxs.length - 1] };
  } finally {
    if (tempProvider && typeof tempProvider.destroy === "function") {
      try { tempProvider.destroy(); } catch {}
    }
  }
}

async function syncNftHistoryAndSale(targetAddr, dash, liveNftWei, forceRefresh = false) {
  const key = targetAddr.toLowerCase();
  const liveWeiBig = BigInt(liveNftWei || 0n);

  // 1. Check Sale Record first (needed as upper bound if NFT was already sold)
  let saleRec = loadLocalNftSale(key);
  if (dash.nftClaimed && (!saleRec || !saleRec.txHash)) {
    const contractLower = POLTITAN_CONFIG.CONTRACT_ADDRESS.toLowerCase();
    let claimSelector = "";
    try {
      claimSelector = ethers.id("claimNftFund()").slice(0, 10).toLowerCase();
    } catch {}

    try {
      const url = `https://polygon.blockscout.com/api?module=account&action=txlist&address=${key}&startblock=0&endblock=99999999&page=1&offset=50&sort=desc`;
      const data = await fetchJsonWithTimeout(url, 8000);
      if (data && data.status === "1" && Array.isArray(data.result)) {
        for (const tx of data.result) {
          if (tx.isError === "1") continue;
          if ((tx.to || "").toLowerCase() !== contractLower) continue;
          const inp = (tx.input || "").toLowerCase();
          if (claimSelector && inp.startsWith(claimSelector)) {
            let soldPol = saleRec ? saleRec.amountPol : null;
            try {
              const iUrl = `https://polygon.blockscout.com/api?module=account&action=txlistinternal&txhash=${tx.hash}`;
              const iData = await fetchJsonWithTimeout(iUrl, 8000);
              if (iData && iData.status === "1" && Array.isArray(iData.result)) {
                let sumWei = 0n;
                for (const itx of iData.result) {
                  if ((itx.to || "").toLowerCase() === key && itx.value) {
                    sumWei += BigInt(itx.value);
                  }
                }
                if (sumWei > 0n) {
                  soldPol = Number(ethers.formatEther(sumWei)).toFixed(4);
                }
              }
            } catch {}

            saleRec = {
              ts: parseInt(tx.timeStamp, 10) || Math.floor(Date.now() / 1000),
              amountPol: soldPol || "0",
              txHash: tx.hash
            };
            saveLocalNftSale(key, saleRec);
            break;
          }
        }
      }
    } catch {}
  }

  state.nftSaleRecord = saleRec;

  // Render inline post-sale receipt card if sold
  const receiptCard = $("nftSoldReceiptCard");
  if (receiptCard) {
    if (dash.nftClaimed) {
      receiptCard.classList.remove("hidden");
      const amtText = saleRec && saleRec.amountPol ? `${saleRec.amountPol} POL` : "Settled";
      $("nftSoldAmountInline").textContent = amtText;
      $("nftSoldDateInline").textContent = saleRec && saleRec.ts ? fmtDateTime(saleRec.ts) : "Sold on Polygon";
      const txLink = $("nftSoldTxInline");
      if (saleRec && saleRec.txHash) {
        txLink.href = `${POLTITAN_CONFIG.EXPLORER_URL}/tx/${saleRec.txHash}`;
        txLink.classList.remove("hidden");
      } else {
        txLink.classList.add("hidden");
      }
    } else {
      receiptCard.classList.add("hidden");
    }
  }

  // 2. Load sanitized cached withdrawal-based credits immediately (zero +0.0000 POL rows)
  let credits = loadLocalNftCredits(key);
  if (liveWeiBig === 0n && !dash.nftClaimed) {
    credits = [];
    saveLocalNftCredits(key, []);
    state.nftCreditsLog = [];
    state.nftCreditsSyncedKey = `${key}|0|0`;
    renderNftHistoryModalContent();
    return;
  }

  state.nftCreditsLog = credits;
  renderNftHistoryModalContent();

  // 3. Reconstruct exact on-chain POL additions from real system-wide withdraw() transactions (10% cut)
  const syncSig = `${key}|${liveWeiBig.toString()}|${dash.nftClaimed ? 1 : 0}`;
  if (!forceRefresh && state.nftCreditsSyncedKey === syncSig && credits.length > 0) {
    return;
  }

  if (state.nftCreditsLoading) return;
  state.nftCreditsLoading = true;
  renderNftHistoryModalContent();

  try {
    const res = await fetchOnChainNftCreditsFromWithdrawals(targetAddr, dash, liveWeiBig, saleRec);
    if (res.archiveOk) {
      credits = sanitizeNftCreditsList(res.credits);
      saveLocalNftCredits(key, credits);
      state.nftCreditsLog = credits;
      state.nftCreditsSyncedKey = syncSig;
    } else {
      // Exact BigInt fallback if archive RPC is unavailable (strict >= 0.0001 POL delta, NEVER logs +0.0000)
      let lastRecordedWei = 0n;
      try {
        if (credits.length > 0 && credits[0].totalWei) {
          lastRecordedWei = BigInt(credits[0].totalWei);
        }
      } catch {}

      if (liveWeiBig > lastRecordedWei && (liveWeiBig - lastRecordedWei) >= MIN_NFT_CREDIT_WEI) {
        const deltaWei = liveWeiBig - lastRecordedWei;
        const latestTx = res.latestWithdrawTx;
        credits.unshift({
          ts: (latestTx && latestTx.timeStamp > 0) ? latestTx.timeStamp : Math.floor(Date.now() / 1000),
          addedWei: deltaWei.toString(),
          addedPol: Number(ethers.formatEther(deltaWei)),
          totalWei: liveWeiBig.toString(),
          totalPol: Number(ethers.formatEther(liveWeiBig)),
          txHash: (latestTx && latestTx.hash) ? latestTx.hash : null
        });
        credits = sanitizeNftCreditsList(credits);
        saveLocalNftCredits(key, credits);
        state.nftCreditsLog = credits;
      }
      state.nftCreditsSyncedKey = syncSig;
    }
  } catch (err) {
    console.warn("syncNftHistoryAndSale withdrawal scan warning:", err?.message || err);
  } finally {
    state.nftCreditsLoading = false;
    renderNftHistoryModalContent();
  }
}

function renderNftHistoryModalContent() {
  const tbody = $("nftCreditsHistoryBody");
  if (tbody) {
    const list = (state.nftCreditsLog || []).filter((r) => Number(r.addedPol) >= 0.0001);
    if (list.length === 0) {
      if (state.nftCreditsLoading) {
        tbody.innerHTML = `<tr><td colspan="3" class="empty-cell"><i class="fa-solid fa-spinner fa-spin"></i> ${t("hist_loading")}</td></tr>`;
      } else {
        tbody.innerHTML = `<tr><td colspan="3" class="empty-cell">${t("nft_no_credits")}</td></tr>`;
      }
    } else {
      tbody.innerHTML = list.map((row) => {
        const cleanHash = safeTxHash(row.txHash);
        const txTag = cleanHash
          ? `<div><a href="${POLTITAN_CONFIG.EXPLORER_URL}/tx/${cleanHash}" target="_blank" rel="noopener noreferrer" class="nft-tx-mini-link">10% Withdraw Tx ↗</a></div>`
          : "";
        return `
        <tr>
          <td style="font-size:11px;">
            <div>${fmtDateTime(row.ts)}</div>
            ${txTag}
          </td>
          <td class="txt-emerald" style="font-weight:700;">+${Number(row.addedPol).toFixed(4)} POL</td>
          <td style="font-weight:700;">${Number(row.totalPol).toFixed(4)} POL</td>
        </tr>`;
      }).join("");
    }
  }

  const saleBox = $("nftSaleHistoryDetails");
  if (saleBox) {
    const isSold = Boolean(state.dashboard && state.dashboard.nftClaimed);
    const rec = state.nftSaleRecord;
    if (!isSold) {
      saleBox.innerHTML = `<div class="empty-cell" style="padding:18px 10px;">${t("nft_sale_not_sold")}</div>`;
    } else {
      const amt = rec && rec.amountPol ? `${rec.amountPol} POL` : "Settled to Wallet";
      const dt = rec && rec.ts ? fmtDateTime(rec.ts) : "Confirmed On-Chain";
      const cleanRecHash = safeTxHash(rec && rec.txHash);
      const txHtml = cleanRecHash
        ? `<a href="${POLTITAN_CONFIG.EXPLORER_URL}/tx/${cleanRecHash}" target="_blank" rel="noopener noreferrer" style="color:var(--cyan);font-weight:700;">${cleanRecHash.slice(0, 10)}... ↗</a>`
        : "Polygon Mainnet";
      saleBox.innerHTML = `
        <div class="info-row"><span>${t("nft_sale_status_lbl")}</span><strong class="txt-emerald">${t("btn_nft_sold")}</strong></div>
        <div class="info-row"><span>${t("nft_sale_amount_lbl")}</span><strong class="txt-cyan">${amt}</strong></div>
        <div class="info-row"><span>${t("nft_sale_time_lbl")}</span><strong>${dt}</strong></div>
        <div class="info-row"><span>${t("nft_sale_tx_lbl")}</span><strong>${txHtml}</strong></div>
      `;
    }
  }
}

function openNftHistoryModal() {
  renderNftHistoryModalContent();
  $("nftHistoryModal").classList.remove("hidden");
  if (state.userAddress && state.dashboard) {
    const c = BigInt(state.dashboard.nftClaimable || 0n);
    const f = BigInt(state.dashboard.nftFrozenAmount || 0n);
    const liveWei = c > 0n ? c : f;
    syncNftHistoryAndSale(state.userAddress, state.dashboard, liveWei, true);
  }
}

function closeNftHistoryModal() {
  $("nftHistoryModal").classList.add("hidden");
}

function switchNftHistoryTab(tab) {
  $("nftHistTabCredits").classList.toggle("active", tab === "credits");
  $("nftHistTabSale").classList.toggle("active", tab === "sale");
  $("nftHistPaneCredits").classList.toggle("active", tab === "credits");
  $("nftHistPaneSale").classList.toggle("active", tab === "sale");
}


async function loadDashboardJoinDate(targetAddr, dash = null) {
  const el = $("uJoinDateTime");
  if (!el || !targetAddr) return;
  const key = targetAddr.toLowerCase();
  const storageKey = `poltitan_join_ts_${key}`;
  const isRoot = Boolean(
    (dash && (BigInt(dash.userId || 0n) === 1n || (dash.sponsor || "").toLowerCase() === ZERO_ADDRESS)) ||
    (state.rootUserAddr && key === state.rootUserAddr)
  );

  // Show cached local timestamp immediately if available
  let cachedTs = 0;
  try {
    cachedTs = parseInt(localStorage.getItem(storageKey) || "0", 10) || 0;
  } catch {}
  if (cachedTs > 0) {
    el.textContent = fmtDateTime(cachedTs);
  } else {
    el.textContent = "Loading...";
  }

  // Verify exact on-chain registration / contract creation timestamp
  try {
    const info = await fetchJoinTimestamp(targetAddr, isRoot);
    if (info && info.joinTs > 0) {
      el.textContent = fmtDateTime(info.joinTs);
      try { localStorage.setItem(storageKey, String(info.joinTs)); } catch {}
      return;
    }
  } catch {}

  if (!cachedTs) {
    el.textContent = "--";
  }
}

const NFT_COLOR_THEMES = [
  {
    name: "Cyan Sapphire",
    border: "linear-gradient(145deg, #00e5ff 0%, #2563eb 50%, #fbbf24 100%)",
    slice: "linear-gradient(160deg, #0284c7 0%, #1e3a8a 50%, #00e5ff 100%)",
    sliceBorder: "rgba(56, 189, 248, 0.58)",
    glowA: "rgba(37, 99, 235, 0.45)",
    glowB: "rgba(0, 229, 255, 0.34)",
    innerRadial: "rgba(14, 165, 233, 0.38)",
    innerTop: "#0a2146",
    innerBottom: "#040c1c",
    accent: "#00e5ff",
    secondary: "#38bdf8",
    gold: "#fbbf24",
    goldLight: "#fef08a",
    goldDark: "#b45309",
    coreTop: "#0f2952",
    coreBottom: "#061022",
    chipBg: "rgba(0, 229, 255, 0.18)",
    chipBorder: "rgba(0, 229, 255, 0.48)",
    chipColor: "#a5f3fc"
  },
  {
    name: "Emerald Sovereign",
    border: "linear-gradient(145deg, #34d399 0%, #059669 48%, #fbbf24 100%)",
    slice: "linear-gradient(160deg, #059669 0%, #064e3b 50%, #34d399 100%)",
    sliceBorder: "rgba(52, 211, 153, 0.58)",
    glowA: "rgba(16, 185, 129, 0.46)",
    glowB: "rgba(251, 191, 36, 0.28)",
    innerRadial: "rgba(16, 185, 129, 0.36)",
    innerTop: "#062e22",
    innerBottom: "#04120e",
    accent: "#34d399",
    secondary: "#10b981",
    gold: "#fbbf24",
    goldLight: "#fef08a",
    goldDark: "#b45309",
    coreTop: "#093528",
    coreBottom: "#051410",
    chipBg: "rgba(16, 185, 129, 0.2)",
    chipBorder: "rgba(52, 211, 153, 0.5)",
    chipColor: "#a7f3d0"
  },
  {
    name: "Royal Amethyst",
    border: "linear-gradient(145deg, #c084fc 0%, #7c3aed 48%, #38bdf8 100%)",
    slice: "linear-gradient(160deg, #7c3aed 0%, #3b0764 50%, #c084fc 100%)",
    sliceBorder: "rgba(192, 132, 252, 0.58)",
    glowA: "rgba(139, 92, 246, 0.46)",
    glowB: "rgba(56, 189, 248, 0.3)",
    innerRadial: "rgba(139, 92, 246, 0.38)",
    innerTop: "#1f0f45",
    innerBottom: "#09061a",
    accent: "#c084fc",
    secondary: "#38bdf8",
    gold: "#fde047",
    goldLight: "#fef9c3",
    goldDark: "#ca8a04",
    coreTop: "#25144e",
    coreBottom: "#0a071c",
    chipBg: "rgba(192, 132, 252, 0.2)",
    chipBorder: "rgba(192, 132, 252, 0.5)",
    chipColor: "#f3e8ff"
  },
  {
    name: "Imperial 24K Gold",
    border: "linear-gradient(145deg, #fef08a 0%, #f59e0b 50%, #ffffff 100%)",
    slice: "linear-gradient(160deg, #d97706 0%, #78350f 50%, #fbbf24 100%)",
    sliceBorder: "rgba(251, 191, 36, 0.62)",
    glowA: "rgba(245, 158, 11, 0.46)",
    glowB: "rgba(254, 240, 138, 0.3)",
    innerRadial: "rgba(245, 158, 11, 0.34)",
    innerTop: "#2c1d06",
    innerBottom: "#100a03",
    accent: "#fbbf24",
    secondary: "#fde047",
    gold: "#fef08a",
    goldLight: "#ffffff",
    goldDark: "#b45309",
    coreTop: "#332208",
    coreBottom: "#120c03",
    chipBg: "rgba(251, 191, 36, 0.2)",
    chipBorder: "rgba(253, 224, 71, 0.52)",
    chipColor: "#fef9c3"
  },
  {
    name: "Ocean Turquoise",
    border: "linear-gradient(145deg, #5eead4 0%, #0d9488 50%, #38bdf8 100%)",
    slice: "linear-gradient(160deg, #0d9488 0%, #134e4a 50%, #2dd4bf 100%)",
    sliceBorder: "rgba(45, 212, 191, 0.58)",
    glowA: "rgba(20, 184, 166, 0.46)",
    glowB: "rgba(56, 189, 248, 0.3)",
    innerRadial: "rgba(20, 184, 166, 0.36)",
    innerTop: "#062b2c",
    innerBottom: "#031215",
    accent: "#2dd4bf",
    secondary: "#38bdf8",
    gold: "#fcd34d",
    goldLight: "#fef3c7",
    goldDark: "#d97706",
    coreTop: "#0a3638",
    coreBottom: "#041618",
    chipBg: "rgba(45, 212, 191, 0.2)",
    chipBorder: "rgba(94, 234, 212, 0.5)",
    chipColor: "#ccfbf1"
  },
  {
    name: "Arctic Platinum",
    border: "linear-gradient(145deg, #ffffff 0%, #94a3b8 48%, #38bdf8 100%)",
    slice: "linear-gradient(160deg, #94a3b8 0%, #334155 50%, #e2e8f0 100%)",
    sliceBorder: "rgba(226, 232, 240, 0.6)",
    glowA: "rgba(148, 163, 184, 0.42)",
    glowB: "rgba(56, 189, 248, 0.32)",
    innerRadial: "rgba(203, 213, 225, 0.28)",
    innerTop: "#1a2538",
    innerBottom: "#080d17",
    accent: "#e2e8f0",
    secondary: "#38bdf8",
    gold: "#f8fafc",
    goldLight: "#ffffff",
    goldDark: "#64748b",
    coreTop: "#1e293b",
    coreBottom: "#090f1a",
    chipBg: "rgba(226, 232, 240, 0.16)",
    chipBorder: "rgba(226, 232, 240, 0.48)",
    chipColor: "#f8fafc"
  },
  {
    name: "Cobalt Nebula",
    border: "linear-gradient(145deg, #60a5fa 0%, #4338ca 50%, #22d3ee 100%)",
    slice: "linear-gradient(160deg, #3b82f6 0%, #1e1b4b 50%, #6366f1 100%)",
    sliceBorder: "rgba(96, 165, 250, 0.58)",
    glowA: "rgba(59, 130, 246, 0.48)",
    glowB: "rgba(99, 102, 241, 0.34)",
    innerRadial: "rgba(59, 130, 246, 0.36)",
    innerTop: "#101b4a",
    innerBottom: "#060a1e",
    accent: "#60a5fa",
    secondary: "#22d3ee",
    gold: "#fbbf24",
    goldLight: "#fef08a",
    goldDark: "#b45309",
    coreTop: "#152259",
    coreBottom: "#070c21",
    chipBg: "rgba(59, 130, 246, 0.22)",
    chipBorder: "rgba(96, 165, 250, 0.5)",
    chipColor: "#dbeafe"
  },
  {
    name: "Jade Diamond",
    border: "linear-gradient(145deg, #4ade80 0%, #16a34a 50%, #a5f3fc 100%)",
    slice: "linear-gradient(160deg, #16a34a 0%, #14532d 50%, #4ade80 100%)",
    sliceBorder: "rgba(74, 222, 128, 0.58)",
    glowA: "rgba(34, 197, 94, 0.45)",
    glowB: "rgba(165, 243, 252, 0.28)",
    innerRadial: "rgba(34, 197, 94, 0.34)",
    innerTop: "#082d1b",
    innerBottom: "#04120b",
    accent: "#4ade80",
    secondary: "#5eead4",
    gold: "#fef08a",
    goldLight: "#ffffff",
    goldDark: "#15803d",
    coreTop: "#0c3822",
    coreBottom: "#05140c",
    chipBg: "rgba(34, 197, 94, 0.2)",
    chipBorder: "rgba(74, 222, 128, 0.5)",
    chipColor: "#dcfce7"
  },
  {
    name: "Celestial Indigo",
    border: "linear-gradient(145deg, #a5b4fc 0%, #4f46e5 50%, #67e8f9 100%)",
    slice: "linear-gradient(160deg, #4f46e5 0%, #312e81 50%, #818cf8 100%)",
    sliceBorder: "rgba(129, 140, 248, 0.58)",
    glowA: "rgba(79, 70, 229, 0.48)",
    glowB: "rgba(103, 232, 249, 0.3)",
    innerRadial: "rgba(99, 102, 241, 0.38)",
    innerTop: "#17144d",
    innerBottom: "#07061f",
    accent: "#a5b4fc",
    secondary: "#67e8f9",
    gold: "#fcd34d",
    goldLight: "#fef3c7",
    goldDark: "#b45309",
    coreTop: "#1f1c5c",
    coreBottom: "#090824",
    chipBg: "rgba(99, 102, 241, 0.22)",
    chipBorder: "rgba(165, 180, 252, 0.5)",
    chipColor: "#e0e7ff"
  },
  {
    name: "Champagne Pearl",
    border: "linear-gradient(145deg, #fde68a 0%, #ca8a04 48%, #34d399 100%)",
    slice: "linear-gradient(160deg, #ca8a04 0%, #422006 50%, #fde68a 100%)",
    sliceBorder: "rgba(253, 230, 138, 0.56)",
    glowA: "rgba(202, 138, 4, 0.44)",
    glowB: "rgba(52, 211, 153, 0.28)",
    innerRadial: "rgba(234, 179, 8, 0.32)",
    innerTop: "#291e07",
    innerBottom: "#0e0b04",
    accent: "#fde68a",
    secondary: "#34d399",
    gold: "#facc15",
    goldLight: "#fef9c3",
    goldDark: "#a16207",
    coreTop: "#302409",
    coreBottom: "#100c04",
    chipBg: "rgba(234, 179, 8, 0.2)",
    chipBorder: "rgba(253, 230, 138, 0.5)",
    chipColor: "#fef9c3"
  },
  {
    name: "Glacier Azure",
    border: "linear-gradient(145deg, #bae6fd 0%, #0284c7 48%, #6ee7b7 100%)",
    slice: "linear-gradient(160deg, #0ea5e9 0%, #0c4a6e 50%, #7dd3fc 100%)",
    sliceBorder: "rgba(125, 211, 252, 0.6)",
    glowA: "rgba(14, 165, 233, 0.46)",
    glowB: "rgba(110, 231, 183, 0.3)",
    innerRadial: "rgba(56, 189, 248, 0.36)",
    innerTop: "#07263d",
    innerBottom: "#04101c",
    accent: "#7dd3fc",
    secondary: "#6ee7b7",
    gold: "#e0f2fe",
    goldLight: "#ffffff",
    goldDark: "#0284c7",
    coreTop: "#0a304d",
    coreBottom: "#051321",
    chipBg: "rgba(56, 189, 248, 0.2)",
    chipBorder: "rgba(125, 211, 252, 0.5)",
    chipColor: "#e0f2fe"
  },
  {
    name: "Aurora Mint",
    border: "linear-gradient(145deg, #86efac 0%, #06b6d4 50%, #fde047 100%)",
    slice: "linear-gradient(160deg, #10b981 0%, #155e75 50%, #86efac 100%)",
    sliceBorder: "rgba(134, 239, 172, 0.58)",
    glowA: "rgba(6, 182, 212, 0.44)",
    glowB: "rgba(134, 239, 172, 0.32)",
    innerRadial: "rgba(45, 212, 191, 0.36)",
    innerTop: "#062b2b",
    innerBottom: "#041114",
    accent: "#86efac",
    secondary: "#22d3ee",
    gold: "#fde047",
    goldLight: "#fef9c3",
    goldDark: "#0d9488",
    coreTop: "#093636",
    coreBottom: "#051417",
    chipBg: "rgba(134, 239, 172, 0.18)",
    chipBorder: "rgba(134, 239, 172, 0.48)",
    chipColor: "#dcfce7"
  },
  {
    name: "Orchid Prism",
    border: "linear-gradient(145deg, #e879f9 0%, #7e22ce 50%, #22d3ee 100%)",
    slice: "linear-gradient(160deg, #a21caf 0%, #3b0764 50%, #e879f9 100%)",
    sliceBorder: "rgba(232, 121, 249, 0.58)",
    glowA: "rgba(192, 38, 211, 0.44)",
    glowB: "rgba(34, 211, 238, 0.3)",
    innerRadial: "rgba(192, 38, 211, 0.34)",
    innerTop: "#270a3b",
    innerBottom: "#0c0518",
    accent: "#e879f9",
    secondary: "#22d3ee",
    gold: "#fef08a",
    goldLight: "#ffffff",
    goldDark: "#9333ea",
    coreTop: "#300e47",
    coreBottom: "#0e061c",
    chipBg: "rgba(232, 121, 249, 0.2)",
    chipBorder: "rgba(232, 121, 249, 0.48)",
    chipColor: "#fae8ff"
  },
  {
    name: "Deep Lagoon",
    border: "linear-gradient(145deg, #22d3ee 0%, #047857 50%, #fbbf24 100%)",
    slice: "linear-gradient(160deg, #0891b2 0%, #064e3b 50%, #22d3ee 100%)",
    sliceBorder: "rgba(34, 211, 238, 0.56)",
    glowA: "rgba(8, 145, 178, 0.46)",
    glowB: "rgba(5, 150, 105, 0.32)",
    innerRadial: "rgba(8, 145, 178, 0.36)",
    innerTop: "#05262e",
    innerBottom: "#031015",
    accent: "#22d3ee",
    secondary: "#34d399",
    gold: "#fbbf24",
    goldLight: "#fef08a",
    goldDark: "#0f766e",
    coreTop: "#08303a",
    coreBottom: "#041319",
    chipBg: "rgba(34, 211, 238, 0.18)",
    chipBorder: "rgba(34, 211, 238, 0.48)",
    chipColor: "#cffafe"
  },
  {
    name: "Silver Cobalt",
    border: "linear-gradient(145deg, #f1f5f9 0%, #2563eb 50%, #00e5ff 100%)",
    slice: "linear-gradient(160deg, #1d4ed8 0%, #1e293b 50%, #cbd5e1 100%)",
    sliceBorder: "rgba(203, 213, 225, 0.58)",
    glowA: "rgba(37, 99, 235, 0.46)",
    glowB: "rgba(241, 245, 249, 0.26)",
    innerRadial: "rgba(37, 99, 235, 0.34)",
    innerTop: "#111f3f",
    innerBottom: "#060b18",
    accent: "#f1f5f9",
    secondary: "#38bdf8",
    gold: "#93c5fd",
    goldLight: "#ffffff",
    goldDark: "#1d4ed8",
    coreTop: "#16284f",
    coreBottom: "#070d1c",
    chipBg: "rgba(147, 197, 253, 0.18)",
    chipBorder: "rgba(191, 219, 254, 0.5)",
    chipColor: "#eff6ff"
  },
  {
    name: "Sunburst Emerald",
    border: "linear-gradient(145deg, #facc15 0%, #10b981 50%, #38bdf8 100%)",
    slice: "linear-gradient(160deg, #eab308 0%, #065f46 50%, #facc15 100%)",
    sliceBorder: "rgba(250, 204, 21, 0.58)",
    glowA: "rgba(234, 179, 8, 0.42)",
    glowB: "rgba(16, 185, 129, 0.34)",
    innerRadial: "rgba(16, 185, 129, 0.34)",
    innerTop: "#142c1a",
    innerBottom: "#07120c",
    accent: "#facc15",
    secondary: "#34d399",
    gold: "#fef08a",
    goldLight: "#ffffff",
    goldDark: "#ca8a04",
    coreTop: "#1b3621",
    coreBottom: "#09160e",
    chipBg: "rgba(250, 204, 21, 0.2)",
    chipBorder: "rgba(250, 204, 21, 0.5)",
    chipColor: "#fef9c3"
  }
];

function applyUniqueNftTheme(targetAddr, userId) {
  const card = $("nftCard3D");
  if (!card) return;
  const uidNum = Number(userId || 0n);
  let idx = 0;
  if (uidNum > 0) {
    idx = (uidNum - 1) % NFT_COLOR_THEMES.length;
  } else {
    const s = String(targetAddr || "").toLowerCase();
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    idx = (h >>> 0) % NFT_COLOR_THEMES.length;
  }

  const th = NFT_COLOR_THEMES[idx];
  card.style.setProperty("--nft-border", th.border);
  card.style.setProperty("--nft-slice", th.slice);
  card.style.setProperty("--nft-slice-border", th.sliceBorder);
  card.style.setProperty("--nft-glow-a", th.glowA);
  card.style.setProperty("--nft-glow-b", th.glowB);
  card.style.setProperty("--nft-inner-radial", th.innerRadial);
  card.style.setProperty("--nft-inner-top", th.innerTop);
  card.style.setProperty("--nft-inner-bottom", th.innerBottom);
  card.style.setProperty("--nft-accent", th.accent);
  card.style.setProperty("--nft-gold", th.gold);
  card.style.setProperty("--nft-chip-bg", th.chipBg);
  card.style.setProperty("--nft-chip-border", th.chipBorder);
  card.style.setProperty("--nft-chip-color", th.chipColor);
  card.style.setProperty("--nft-seal-bg", th.innerRadial);
  card.style.setProperty("--nft-seal-border", th.sliceBorder);

  const setAttr = (id, attr, val) => {
    const el = $(id);
    if (el) el.setAttribute(attr, val);
  };
  setAttr("nftPolyMiniPath", "fill", th.accent);
  setAttr("nftOrbStop0", "stop-color", th.accent);
  setAttr("nftOrbStop1", "stop-color", th.secondary);
  setAttr("nftOrbStop2", "stop-color", th.innerTop);
  setAttr("nftPrismStop0", "stop-color", th.accent);
  setAttr("nftPrismStop1", "stop-color", th.secondary);
  setAttr("nftPrismStop2", "stop-color", th.gold);
  setAttr("nftGoldStop0", "stop-color", th.goldLight);
  setAttr("nftGoldStop1", "stop-color", th.gold);
  setAttr("nftGoldStop2", "stop-color", th.goldDark);
  setAttr("nftCoreStop0", "stop-color", th.coreTop);
  setAttr("nftCoreStop1", "stop-color", th.coreBottom);
  setAttr("nftRingOuter", "stroke", th.sliceBorder);
  setAttr("nftRingInner", "stroke", th.chipBorder);
  setAttr("nftWingLeft", "fill", th.chipBg);
  setAttr("nftWingLeft", "stroke", th.accent);
  setAttr("nftWingRight", "fill", th.innerRadial);
  setAttr("nftWingRight", "stroke", th.secondary);
  setAttr("nftBackPolyPath", "fill", th.accent);
}

// =========================================================================
// LEGACY MIGRATED TITAN & ALREADY-CLAIMED PENDING DAILY FILTER (v6.3.3)
// Completely hides old migrated 2+1 Titans & already-claimed old-claim.html
// pending daily (25.5193 POL / 12.7597 POL) regardless of on-chain field layout,
// while immediately showing every NEW Titan & NEW income earned on PolTitanMain.
// =========================================================================
const MIGRATED_LEGACY_USER_MAX_ID = 11;
const LEGACY_PENDING_PER_TITAN_WEI = 12759650000000000000n; // ~12.75965 POL/titan already claimed on old-claim.html
const LEGACY_ZERO_TOLERANCE_WEI = 5000000000000000n;        // 0.005 POL dust tolerance

function getLegacyWithdrawClearedKey(addr) {
  return `poltitan_new_wd_cleared_v2_${POLTITAN_CONFIG.CONTRACT_ADDRESS.toLowerCase()}_${addr.toLowerCase()}`;
}

function getLegacyPendingCacheKey(addr) {
  return `poltitan_legacy_pend_wei_${POLTITAN_CONFIG.CONTRACT_ADDRESS.toLowerCase()}_${addr.toLowerCase()}`;
}

function getLegacyEmbeddedTitansKey(addr) {
  return `poltitan_legacy_emb_titans_${POLTITAN_CONFIG.CONTRACT_ADDRESS.toLowerCase()}_${addr.toLowerCase()}`;
}

function purgeStaleLegacyRateCaches() {
  try {
    const prefix = POLTITAN_CONFIG.CONTRACT_ADDRESS.toLowerCase();
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i);
      if (
        k && (
          k.startsWith(`poltitan_fixed_titan_rate_v2_${prefix}`) ||
          k.startsWith(`poltitan_fixed_titan_rate_v3_${prefix}`) ||
          k.startsWith(`poltitan_new_wd_cleared_${prefix}`)
        )
      ) {
        localStorage.removeItem(k);
      }
    }
  } catch {}
}

function isNewContractPrePayment() {
  if (!state.overview) return true;
  const totalUsers = Number(state.overview.totalUsers || 0n);
  const dailyPool = BigInt(state.overview.dailyPoolBalance || 0n);
  const cashBal = BigInt(state.overview.contractPolBalance || 0n);
  // Zero Daily Pool & (zero cash or still only the 11 migrated IDs) -> no new payments yet
  return dailyPool === 0n && (cashBal === 0n || totalUsers <= MIGRATED_LEGACY_USER_MAX_ID);
}

function markNewContractWithdrawCleared(addr) {
  if (!addr) return;
  try { localStorage.setItem(getLegacyWithdrawClearedKey(addr), "1"); } catch {}
}

function isNewContractWithdrawCleared(addr) {
  if (!addr || isNewContractPrePayment()) return false;
  try {
    if (localStorage.getItem(getLegacyWithdrawClearedKey(addr)) === "1") return true;
  } catch {}
  if (state.histLoadedFor === addr.toLowerCase() && Array.isArray(state.histData?.withdrawals)) {
    if (state.histData.withdrawals.some((w) => w && w.type === "Withdraw" && w.onChainNew === true)) {
      markNewContractWithdrawCleared(addr);
      return true;
    }
  }
  return false;
}

function getKnownLegacyTitanCount(targetAddr, d) {
  const uid = Number(d?.userId || 0n);
  if (uid === 0 || uid > MIGRATED_LEGACY_USER_MAX_ID) return 0;
  const addrLow = (targetAddr || "").toLowerCase();
  const onChainLegacy = Number(d?.legacyDisplayTitans || 0n);
  if (uid === 1 || addrLow === POLTITAN_CONFIG.ROOT_USER.toLowerCase()) {
    return Math.max(2, onChainLegacy);
  }
  if (addrLow.endsWith("9d")) {
    return Math.max(1, onChainLegacy);
  }
  return onChainLegacy;
}

function getEffectiveTitans(targetAddr, d) {
  if (!d) return { qualified: 0, unqualified: 0, total: 0, legacyBaseline: 0 };
  const uid = Number(d.userId || 0n);
  const rawQ = Number(d.liveQualifiedTitans || 0n);
  const rawUQ = Number(d.liveUnqualifiedTitans || 0n);

  // Any brand-new user (ID #12+) is 100% live and never filtered
  if (uid === 0 || uid > MIGRATED_LEGACY_USER_MAX_ID) {
    return { qualified: rawQ, unqualified: rawUQ, total: rawQ + rawUQ, legacyBaseline: 0 };
  }

  const legacyBaseline = getKnownLegacyTitanCount(targetAddr, d);

  // Before any new payment enters the new contract, migrated IDs (#1..#11) have 0 NEW Titans
  if (isNewContractPrePayment()) {
    if (targetAddr && rawQ > 0) {
      try { localStorage.setItem(getLegacyEmbeddedTitansKey(targetAddr), String(rawQ)); } catch {}
    }
    return { qualified: 0, unqualified: 0, total: 0, legacyBaseline };
  }

  // Once new contract is active (dailyPool > 0):
  // If viewer embedded legacy titans inside liveQualifiedTitans, subtract ONLY that baseline so new Titans show immediately
  let embeddedLegacyQ = 0;
  if (targetAddr) {
    try {
      const saved = parseInt(localStorage.getItem(getLegacyEmbeddedTitansKey(targetAddr)) || "0", 10);
      if (saved > 0) embeddedLegacyQ = saved;
    } catch {}
  }
  const effQ = embeddedLegacyQ > 0 ? Math.max(0, rawQ - embeddedLegacyQ) : rawQ;
  const effUQ = rawUQ;
  return { qualified: effQ, unqualified: effUQ, total: effQ + effUQ, legacyBaseline };
}

function getEffectivePendingAndWithdraw(targetAddr, d) {
  const rawPendingDaily = BigInt(d?.livePendingDaily || 0n);
  const rawGross = BigInt(d?.totalWithdrawableGross || 0n);
  const rawNet = BigInt(d?.netWalletOnWithdraw || 0n);

  const uid = Number(d?.userId || 0n);
  if (!targetAddr || uid === 0 || uid > MIGRATED_LEGACY_USER_MAX_ID || isNewContractWithdrawCleared(targetAddr)) {
    return { pendingDaily: rawPendingDaily, gross: rawGross, net: rawNet, legacyOffsetWei: 0n };
  }

  const effT = getEffectiveTitans(targetAddr, d);
  const legacyBaseline = getKnownLegacyTitanCount(targetAddr, d);

  let legacyOffsetWei = 0n;

  // Case A: Zero new payments in new contract OR zero new Qualified Titans on this migrated ID
  // -> 100% of livePendingDaily on migrated IDs (#1..#11) is old already-claimed pending daily
  if (rawPendingDaily > 0n && (isNewContractPrePayment() || effT.qualified === 0)) {
    legacyOffsetWei = rawPendingDaily;
    try { localStorage.setItem(getLegacyPendingCacheKey(targetAddr), rawPendingDaily.toString()); } catch {}
  } else if (rawPendingDaily > 0n) {
    // Case B: New contract is live AND this migrated ID earned new Titans -> strip ONLY the old migrated pending baseline
    let cachedLegacy = 0n;
    try {
      const s = localStorage.getItem(getLegacyPendingCacheKey(targetAddr));
      if (s && /^\d+$/.test(s)) cachedLegacy = BigInt(s);
    } catch {}

    if (cachedLegacy > 0n) {
      legacyOffsetWei = rawPendingDaily >= cachedLegacy ? cachedLegacy : rawPendingDaily;
    } else if (legacyBaseline > 0) {
      const approxLegacy = BigInt(legacyBaseline) * LEGACY_PENDING_PER_TITAN_WEI;
      const minExpectedLegacy = (approxLegacy * 98n) / 100n;
      if (rawPendingDaily >= minExpectedLegacy) {
        legacyOffsetWei = rawPendingDaily >= approxLegacy ? approxLegacy : rawPendingDaily;
      }
    }
  }

  if (legacyOffsetWei <= 0n) {
    return { pendingDaily: rawPendingDaily, gross: rawGross, net: rawNet, legacyOffsetWei: 0n };
  }

  let adjPendingDaily = rawPendingDaily > legacyOffsetWei ? (rawPendingDaily - legacyOffsetWei) : 0n;
  if (adjPendingDaily > 0n && adjPendingDaily <= LEGACY_ZERO_TOLERANCE_WEI) {
    legacyOffsetWei += adjPendingDaily;
    adjPendingDaily = 0n;
  }

  const adjGross = rawGross > legacyOffsetWei ? (rawGross - legacyOffsetWei) : 0n;
  const adjNet = adjGross === 0n ? 0n : ((adjGross * 70n) / 100n);

  return {
    pendingDaily: adjPendingDaily,
    gross: adjGross,
    net: adjNet,
    legacyOffsetWei
  };
}

function renderUserDashboard(targetAddr, d, levels, directs) {
  const hasUname = d.username && d.username.length > 0;
  const displayUserId = hasUname ? d.username : shortAddr(targetAddr);
  $("uUserId").textContent = displayUserId;
  $("uUsername").textContent = displayUserId;
  $("menuUsername").textContent = displayUserId;
  $("menuUserId").textContent = `${t("lbl_user_id")}: ${shortAddr(targetAddr)}`;
  $("uWalletShort").textContent = shortAddr(targetAddr);
  $("hdrShortAddr").textContent = shortAddr(targetAddr);

  $("uStatusBadge").textContent = d.isActive ? t("status_active") : t("status_inactive");
  $("uStatusBadge").className = d.isActive ? "status-badge badge-green" : "status-badge badge-gold";

  $("uSponsor").textContent = shortAddr(d.sponsor);
  loadDashboardJoinDate(targetAddr, d);
  $("uDirectCount").textContent = d.directCount.toString();
  if ($("ttDirectsVal")) $("ttDirectsVal").textContent = d.directCount.toString();
  if (state.treeLoadedFor !== targetAddr.toLowerCase()) {
    if ($("uTotalTeamCount")) $("uTotalTeamCount").textContent = d.directCount.toString();
    if ($("ttTotalTeamVal")) $("ttTotalTeamVal").textContent = d.directCount.toString();
  }
  const effT = getEffectiveTitans(targetAddr, d);
  $("uQualifiedTitans").textContent = effT.qualified.toString();
  $("uUnqualifiedTitans").textContent = effT.unqualified.toString();

  const myTotalTitans = effT.total;
  if ($("uTotalTitansDash")) $("uTotalTitansDash").textContent = myTotalTitans.toString();
  if ($("uDashBannerTitans")) $("uDashBannerTitans").textContent = myTotalTitans.toString();
  $("ltMyTotalTitans").textContent = myTotalTitans.toString();
  $("ltMyQ").textContent = effT.qualified.toString();
  $("ltMyUQ").textContent = effT.unqualified.toString();

  const refKey = d.username && d.username.length > 0 ? d.username : targetAddr;
  const primaryRefUrl = `${POLTITAN_CONFIG.DOMAIN}/?ref=${encodeURIComponent(refKey)}`;
  const walletRefUrl = `${POLTITAN_CONFIG.DOMAIN}/?ref=${targetAddr}`;

  $("uRefLinkInput").value = primaryRefUrl;
  $("teamRefLinkInput").value = primaryRefUrl;
  $("uRefLinkInput").dataset.walletRef = walletRefUrl;



  const maxCapNum = Number(ethers.formatEther(d.maxCap));
  const earnedNum = Number(ethers.formatEther(d.liveTotalEarnedGross));
  const pct = maxCapNum > 0 ? Math.min(100, (earnedNum / maxCapNum) * 100) : 0;
  $("uCapBar").style.width = `${pct.toFixed(1)}%`;
  $("uCapPercent").textContent = `${pct.toFixed(1)}%`;
  $("uEarnedGross").textContent = `${fmtPol(d.liveTotalEarnedGross)} POL`;
  $("uMaxCap").textContent = `${fmtPol(d.maxCap)} POL`;
  $("uRemainingCap").textContent = `${fmtPol(d.remainingCap)} POL`;
  $("uRepurchaseBal").textContent = `${fmtPol(d.repurchaseBalance)} POL`;

  if (!d.hasCustomUsername) {
    $("customUsernameBox").classList.remove("hidden");
  } else {
    $("customUsernameBox").classList.add("hidden");
  }

  const effBal = getEffectivePendingAndWithdraw(targetAddr, d);
  $("uWithdrawableGross").textContent = `${fmtPol(effBal.gross)} POL`;
  $("uNetWithdraw").textContent = `${fmtPol(effBal.net)} POL`;
  $("uHoldBal").textContent = `${fmtPol(d.holdBalance)} POL`;
  $("uPendingDaily").textContent = `${fmtPol(effBal.pendingDaily)} POL`;
  $("uPendingRoyalty").textContent = `${fmtPol(d.pendingRoyalty)} POL`;
  if ($("royPendingPol")) $("royPendingPol").textContent = `${fmtPol(d.pendingRoyalty)} POL`;
  syncRoyaltyLog(targetAddr, d.pendingRoyalty);

  $("wHoldBal").textContent = `${fmtPol(d.holdBalance)} POL`;
  $("wPendingDaily").textContent = `${fmtPol(effBal.pendingDaily)} POL`;
  $("wPendingRoyalty").textContent = `${fmtPol(d.pendingRoyalty)} POL`;
  $("wGross").textContent = `${fmtPol(effBal.gross)} POL`;
  $("wNet").textContent = `${fmtPol(effBal.net)} POL`;
  $("withdrawBtn").disabled = effBal.gross === 0n;

  if (BigInt(d.failedTransferBalance) > 0n) {
    $("uFailedBal").textContent = `${fmtPol(d.failedTransferBalance)} POL`;
    $("failedTransferBox").classList.remove("hidden");
  } else {
    $("failedTransferBox").classList.add("hidden");
  }

  const repPol = Number(ethers.formatEther(d.repurchaseBalance));
  const repFmt = fmtPol(d.repurchaseBalance, 4);
  $("retopupMaxRep").textContent = repFmt;
  if ($("retopupAvailBadge")) $("retopupAvailBadge").textContent = repFmt;
  $("trAvailRep").textContent = repFmt;
  if ($("repPageAvailBal")) $("repPageAvailBal").textContent = `${repFmt} POL`;
  if ($("rtCurMaxCap")) $("rtCurMaxCap").textContent = `${fmtPol(d.maxCap)} POL`;
  if ($("rtCurRemCap")) $("rtCurRemCap").textContent = `${fmtPol(d.remainingCap)} POL`;
  if ($("rtCurEarned")) $("rtCurEarned").textContent = `${fmtPol(d.liveTotalEarnedGross)} POL`;
  syncRepurchaseCreditLog(targetAddr, d.repurchaseBalance);
  syncRetopupCalculator(repPol, true);

  // Ensure Today's 1 TITAN is live ONLY when new contract has real Daily Pool POL & real new Active Titans
  const myLiveTitans = effT.total;
  if (state.oneTitanPol <= 0 && state.fixedTitanRateDay !== state.currentUtcDay) {
    const ovPoolPol = state.overview ? Number(ethers.formatEther(state.overview.dailyPoolBalance || 0n)) : 0;
    const ovBudgetPol = ovPoolPol * 0.05;
    if (ovBudgetPol > 0 && myLiveTitans > 0) {
      const denom = Math.max(state.liveGlobalTitans || 0, myLiveTitans);
      state.oneTitanPol = ovBudgetPol / denom;
      updateOneTitanRateUI();
    }
  }

  renderLevelMatrixTable();
  renderTitanBreakdownView();

  // Direct Referrals Table (No View-Only Inspect — PolygonScan link only)
  $("directListCount").textContent = directs.length.toString();
  const tbody = $("directReferralsBody");
  if (directs.length === 0) {
    tbody.innerHTML = `<tr><td colspan="3" class="empty-cell">${t("empty_directs")}</td></tr>`;
  } else {
    tbody.innerHTML = directs.map((addr, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td class="mono">${escapeHtml(shortAddr(addr))}</td>
        <td>
          <a href="${POLTITAN_CONFIG.EXPLORER_URL}/address/${safeAddr(addr)}" target="_blank" rel="noopener noreferrer" style="color:var(--cyan);font-size:11.5px;font-weight:600;">PolygonScan ↗</a>
        </td>
      </tr>
    `).join("");
  }

  // NFT 3D Collectible Slab & Clean Details Box (Unique Color per User)
  applyUniqueNftTheme(targetAddr, d.userId);
  state.nftCountdownSec = Number(d.nftWaitSeconds || 0);
  state.nftTargetMs = state.nftCountdownSec > 0 ? Date.now() + state.nftCountdownSec * 1000 : 0;
  $("nftCardOwnerName").textContent = displayUserId;
  $("nftBackOwnerName").textContent = displayUserId;
  $("nftDetailUserId").textContent = displayUserId;
  $("nftCardWalletShort").textContent = shortAddr(targetAddr);

  const claimableWei = BigInt(d.nftClaimable || 0n);
  const frozenWei = BigInt(d.nftFrozenAmount || 0n);
  const liveNftWei = claimableWei > 0n ? claimableWei : frozenWei;
  const liveNftStr = `${fmtPol(liveNftWei, 4)} POL`;

  $("nftLiveValuePol").textContent = liveNftStr;
  $("nftBackValuePol").textContent = liveNftStr;
  if ($("uDashNftVal")) $("uDashNftVal").textContent = liveNftStr;

  const saleBtn = $("claimNftBtn");
  const sellLabel = $("sellNftBtnLabel");
  if (d.nftClaimed) {
    $("nftEligibilityBadge").textContent = t("btn_sold_big");
    $("nftEligibilityBadge").className = "status-badge badge-purple";
    $("nftCardStatusTag").textContent = "SOLD";
    if (sellLabel) sellLabel.textContent = t("btn_sold_big");
    saleBtn.classList.add("is-sold");
    saleBtn.disabled = true;
  } else if (d.nftFullStopped) {
    $("nftEligibilityBadge").textContent = "NFT Stopped";
    $("nftEligibilityBadge").className = "status-badge badge-red";
    $("nftCardStatusTag").textContent = "STOPPED";
    if (sellLabel) sellLabel.textContent = t("btn_sale_big");
    saleBtn.classList.remove("is-sold");
    saleBtn.disabled = true;
  } else if (d.nftPausedByCreator) {
    $("nftEligibilityBadge").textContent = "Paused";
    $("nftEligibilityBadge").className = "status-badge badge-gold";
    $("nftCardStatusTag").textContent = "PAUSED";
    if (sellLabel) sellLabel.textContent = t("btn_sale_big");
    saleBtn.classList.remove("is-sold");
    saleBtn.disabled = true;
  } else if (d.nftEligible) {
    const ready = state.nftCountdownSec === 0 && claimableWei > 0n;
    $("nftEligibilityBadge").textContent = ready ? "Ready for SALE" : "Locked (Countdown)";
    $("nftEligibilityBadge").className = ready ? "status-badge badge-green" : "status-badge badge-gold";
    $("nftCardStatusTag").textContent = ready ? "LIVE" : "LOCKED";
    if (sellLabel) sellLabel.textContent = t("btn_sale_big");
    saleBtn.classList.remove("is-sold");
    saleBtn.disabled = false;
  } else {
    $("nftEligibilityBadge").textContent = "Not Eligible Yet";
    $("nftEligibilityBadge").className = "status-badge badge-red";
    $("nftCardStatusTag").textContent = "PASS";
    if (sellLabel) sellLabel.textContent = t("btn_sale_big");
    saleBtn.classList.remove("is-sold");
    saleBtn.disabled = false;
  }

  // Record live POL credit delta & load on-chain NFT sale receipt
  syncNftHistoryAndSale(targetAddr, d, liveNftWei);
  updateNftCountdownDisplay();
  if (!state.timerHandle) startTickTimer();
}

// =========================================================================
// DAILY LEVEL ACTIVE / TITAN INCOME (4-COL L2-L11 MATRIX + NEXT PAGE DETAILS)
// =========================================================================
function fmtShortDate(unixSec) {
  if (!unixSec) return "--";
  try {
    const dt = new Date(Number(unixSec) * 1000);
    return dt.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  } catch {
    return "--";
  }
}

function buildJoinInfo(key, ts) {
  const elapsed = Math.max(0, Math.floor((Date.now() / 1000 - ts) / 86400));
  const daysPaid = Math.min(50, elapsed);
  const balanceDays = Math.max(0, 50 - daysPaid);
  const info = { joinTs: ts, endTs: ts + 50 * 86400, daysPaid, balanceDays };
  state.joinDaysCache.set(key, info);
  return info;
}

async function fetchContractCreationTimestamp() {
  const contractLower = POLTITAN_CONFIG.CONTRACT_ADDRESS.toLowerCase();
  if (state.contractDeployTs > 0) return state.contractDeployTs;
  const lsKey = `poltitan_contract_deploy_ts_${contractLower}`;
  try {
    const saved = parseInt(localStorage.getItem(lsKey) || "0", 10) || 0;
    if (saved > 0) {
      state.contractDeployTs = saved;
      return saved;
    }
  } catch {}

  const saveTs = (ts) => {
    if (ts > 0) {
      state.contractDeployTs = ts;
      try { localStorage.setItem(lsKey, String(ts)); } catch {}
    }
    return ts;
  };

  // Source 1: Blockscout v2 address metadata -> creation_transaction_hash -> RPC/API timestamp
  try {
    const data = await fetchJsonWithTimeout(`https://polygon.blockscout.com/api/v2/addresses/${contractLower}`, 8000);
    const creationHash = data && (data.creation_transaction_hash || data.creation_tx_hash);
    if (creationHash) {
      if (state.readProvider) {
        try {
          const tx = await state.readProvider.getTransaction(creationHash);
          if (tx && tx.blockNumber) {
            const blk = await state.readProvider.getBlock(tx.blockNumber);
            if (blk && blk.timestamp) return saveTs(Number(blk.timestamp));
          }
        } catch {}
      }
      try {
        const txData = await fetchJsonWithTimeout(`https://polygon.blockscout.com/api/v2/transactions/${creationHash}`, 8000);
        if (txData && txData.timestamp) {
          const parsed = Math.floor(Date.parse(txData.timestamp) / 1000);
          if (parsed > 0) return saveTs(parsed);
        }
      } catch {}
    }
  } catch {}

  // Source 2: Blockscout v1 earliest transaction on contract address
  try {
    const url = `https://polygon.blockscout.com/api?module=account&action=txlist&address=${contractLower}&startblock=0&endblock=99999999&page=1&offset=10&sort=asc`;
    const data = await fetchJsonWithTimeout(url, 8000);
    if (data && data.status === "1" && Array.isArray(data.result)) {
      let minTs = 0;
      for (const tx of data.result) {
        if (tx.isError === "1") continue;
        const ts = parseInt(tx.timeStamp, 10) || 0;
        if (ts > 0 && (minTs === 0 || ts < minTs)) minTs = ts;
      }
      if (minTs > 0) return saveTs(minTs);
    }
  } catch {}

  // Source 3: Blockscout v1 earliest event log on contract address
  try {
    const url = `https://polygon.blockscout.com/api?module=logs&action=getLogs&fromBlock=0&toBlock=latest&address=${contractLower}&page=1&offset=5`;
    const data = await fetchJsonWithTimeout(url, 8000);
    if (data && data.status === "1" && Array.isArray(data.result)) {
      let minTs = 0;
      for (const lg of data.result) {
        const ts = Number(lg.timeStamp) || 0;
        if (ts > 0 && (minTs === 0 || ts < minTs)) minTs = ts;
      }
      if (minTs > 0) return saveTs(minTs);
    }
  } catch {}

  return 0;
}

async function fetchJoinTimestamp(addr, isRootHint = false) {
  const key = addr.toLowerCase();
  if (state.joinDaysCache.has(key) && state.joinDaysCache.get(key)) {
    return state.joinDaysCache.get(key);
  }

  const contractLower = POLTITAN_CONFIG.CONTRACT_ADDRESS.toLowerCase();
  const isRoot = Boolean(isRootHint || (state.rootUserAddr && key === state.rootUserAddr));

  // Main / Root ID is created inside contract constructor -> use exact contract deployment time
  if (isRoot) {
    const deployTs = await fetchContractCreationTimestamp();
    if (deployTs > 0) return buildJoinInfo(key, deployTs);
  }

  const scanTxList = async (sortDir) => {
    try {
      const url = `https://polygon.blockscout.com/api?module=account&action=txlist&address=${key}&startblock=0&endblock=99999999&page=1&offset=100&sort=${sortDir}`;
      const data = await fetchJsonWithTimeout(url, 8000);
      if (data && data.status === "1" && Array.isArray(data.result)) {
        let earliestTs = 0;
        for (const tx of data.result) {
          if (tx.isError === "1") continue;
          const toMatch = (tx.to || "").toLowerCase() === contractLower;
          const createdMatch = (tx.contractAddress || "").toLowerCase() === contractLower;
          if (toMatch || createdMatch) {
            const ts = parseInt(tx.timeStamp, 10) || 0;
            if (ts > 0 && (earliestTs === 0 || ts < earliestTs)) earliestTs = ts;
          }
        }
        return earliestTs;
      }
    } catch {}
    return 0;
  };

  // Check newest 100 first (handles wallets with >100 old Polygon txs before joining), then oldest 100
  let foundTs = await scanTxList("desc");
  if (!foundTs) foundTs = await scanTxList("asc");

  // Fallback: Blockscout v2 address transactions API
  if (!foundTs) {
    try {
      const data = await fetchJsonWithTimeout(`https://polygon.blockscout.com/api/v2/addresses/${key}/transactions`, 8000);
      if (data && Array.isArray(data.items)) {
        for (const item of data.items) {
          const toHash = (item.to && item.to.hash ? item.to.hash : "").toLowerCase();
          const createdHash = (item.created_contract && item.created_contract.hash ? item.created_contract.hash : "").toLowerCase();
          if (toHash === contractLower || createdHash === contractLower) {
            const ts = item.timestamp ? Math.floor(Date.parse(item.timestamp) / 1000) : 0;
            if (ts > 0 && (foundTs === 0 || ts < foundTs)) foundTs = ts;
          }
        }
      }
    } catch {}
  }

  if (foundTs > 0) return buildJoinInfo(key, foundTs);
  return null;
}


function buildTitanCycleInfo(key, actTs) {
  const actUtcDay = Math.floor(Number(actTs) / 86400);
  const todayUtcDay = Math.floor(Date.now() / 1000 / 86400);
  const startUtcDay = actUtcDay + 1;
  const endUtcDay = actUtcDay + 50;
  const daysPaid = Math.max(0, Math.min(50, todayUtcDay - actUtcDay));
  const balanceDays = Math.max(0, 50 - daysPaid);
  const info = {
    actTs: Number(actTs),
    startTs: startUtcDay * 86400,
    endTs: endUtcDay * 86400,
    daysPaid,
    balanceDays
  };
  state.titanCycleCache.set(key, info);
  return info;
}

async function fetchTitanCycleInfo(node) {
  if (!node || !node.addr || !node.isActive) return null;
  const key = node.addr.toLowerCase();
  if (state.titanCycleCache.has(key) && state.titanCycleCache.get(key)) {
    return state.titanCycleCache.get(key);
  }

  let actTs = 0;
  try {
    if (state.readContract) {
      const directs = await state.readContract.getDirectReferrals(node.addr).catch(() => []);
      if (directs && directs.length > 0 && directs[0]) {
        const firstDirInfo = await fetchJoinTimestamp(directs[0]);
        if (firstDirInfo && firstDirInfo.joinTs > 0) {
          actTs = firstDirInfo.joinTs;
        }
      }
    }
  } catch {}

  if (!actTs) {
    const selfInfo = await fetchJoinTimestamp(node.addr);
    if (selfInfo && selfInfo.joinTs > 0) {
      actTs = selfInfo.joinTs;
    }
  }

  if (actTs > 0) {
    return buildTitanCycleInfo(key, actTs);
  }
  return null;
}

async function scanDailyLevelTree(rootAddr, forceRescan = false) {
  if (state.treeScanning) return;
  if (!forceRescan && state.treeLoadedFor === rootAddr.toLowerCase()) return;

  state.treeScanning = true;
  state.treeLevelsData = {};
  for (let l = 1; l <= 11; l++) state.treeLevelsData[l] = [];

  const progBox = $("treeScanProgress");
  const progText = $("treeScanProgressText");
  const ttProgBox = $("ttScanProgress");
  const ttProgText = $("ttScanProgressText");
  const tbProgBox = $("tbScanProgress");
  const tbProgText = $("tbScanProgressText");
  if (progBox) progBox.classList.remove("hidden");
  if (progText) progText.textContent = t("lt_scanning");
  if (ttProgBox) ttProgBox.classList.remove("hidden");
  if (ttProgText) ttProgText.textContent = t("lt_scanning");
  if (tbProgBox) tbProgBox.classList.remove("hidden");
  if (tbProgText) tbProgText.textContent = t("lt_scanning");
  renderLevelMatrixTable();
  renderTotalTeamView();
  renderTitanBreakdownView();

  const visited = new Set([rootAddr.toLowerCase()]);
  let currentParents = [rootAddr];
  let totalTitanLvlIds = 0;
  let totalTitanLvlActive = 0;
  let totalScannedAll = 0;
  const MAX_NODES = 240;

  try {
    for (let lvl = 1; lvl <= 11; lvl++) {
      if (currentParents.length === 0 || totalScannedAll >= MAX_NODES) break;
      const stepMsg = `${t("lt_scanning")} (${t("lt_level_prefix")} ${lvl} / 11)`;
      if (progText) progText.textContent = stepMsg;
      if (ttProgText) ttProgText.textContent = stepMsg;
      if (tbProgText) tbProgText.textContent = stepMsg;

      const nextAddrs = [];
      const BATCH = 6;
      for (let i = 0; i < currentParents.length; i += BATCH) {
        const slice = currentParents.slice(i, i + BATCH);
        const resArr = await Promise.all(
          slice.map((p) => state.readContract.getDirectReferrals(p).catch(() => []))
        );
        for (const list of resArr) {
          for (const child of list) {
            const k = child.toLowerCase();
            if (!visited.has(k) && totalScannedAll + nextAddrs.length < MAX_NODES) {
              visited.add(k);
              nextAddrs.push(child);
            }
          }
        }
      }

      if (nextAddrs.length === 0) break;

      const levelNodes = [];
      for (let i = 0; i < nextAddrs.length; i += BATCH) {
        const slice = nextAddrs.slice(i, i + BATCH);
        const dashArr = await Promise.all(
          slice.map((addr) =>
            state.viewerContract.getUserDirectDashboard(addr)
              .then((d) => ({ addr, d }))
              .catch(() => null)
          )
        );
        for (const item of dashArr) {
          if (!item || !item.d) continue;
          const d = item.d;
          state.memberDashCache.set(item.addr.toLowerCase(), d);
          const isAct = Boolean(d.isActive);
          const hasU = d.username && d.username.length > 0;
          const totalTitans = getEffectiveTitans(item.addr, d).total;
          if (lvl >= 2) {
            totalTitanLvlIds++;
            if (isAct) totalTitanLvlActive++;
          }
          levelNodes.push({
            userId: Number(d.userId || 0n),
            addr: item.addr,
            username: hasU ? d.username : shortAddr(item.addr),
            isActive: isAct,
            directCount: Number(d.directCount || 0),
            totalTitans,
            joinInfo: null,
            titanCycle: null
          });
        }
      }

      state.treeLevelsData[lvl] = levelNodes;
      totalScannedAll += levelNodes.length;
      currentParents = nextAddrs;

      $("ltTotalGenealogyIds").textContent = totalTitanLvlIds.toString();
      $("ltTotalActiveIds").textContent = totalTitanLvlActive.toString();
      renderLevelMatrixTable();
      renderTotalTeamView();
      renderTitanBreakdownView();
    }

    state.treeLoadedFor = rootAddr.toLowerCase();
    renderLevelMatrixTable();
    renderTotalTeamView();
    renderTitanBreakdownView();
  } catch (err) {
    console.error("scanDailyLevelTree error:", err);
  } finally {
    if (progBox) progBox.classList.add("hidden");
    if (ttProgBox) ttProgBox.classList.add("hidden");
    if (tbProgBox) tbProgBox.classList.add("hidden");
    state.treeScanning = false;
  }
}

function renderLevelMatrixTable() {
  const tbody = $("ltMatrixBody");
  if (!tbody) return;

  let html = "";
  let sumTotal = 0;
  let sumActive = 0;

  for (let lvl = 2; lvl <= 11; lvl++) {
    const nodes = state.treeLevelsData[lvl] || [];
    const onChainTitans = Number(state.levelsCounts[lvl - 2] || 0n);
    const totalCnt = nodes.length;
    const realNewTitans = state.dashboard
      ? getEffectiveTitans(state.userAddress, state.dashboard).total
      : 0;
    const activeCnt = nodes.length > 0 ? nodes.filter((n) => n.isActive).length : (realNewTitans > 0 ? onChainTitans : 0);
    sumTotal += totalCnt;
    sumActive += activeCnt;

    html += `
      <tr>
        <td><span class="lt-lvl-badge">L${lvl}</span></td>
        <td class="td-center">
          <button type="button" class="lt-num-btn" data-open-ld="${lvl}" data-open-mode="all">${totalCnt}</button>
        </td>
        <td class="td-center">
          <button type="button" class="lt-num-btn active-pill" data-open-ld="${lvl}" data-open-mode="active">${activeCnt}</button>
        </td>
        <td class="td-center">
          <button type="button" class="lt-click-btn" data-open-ld="${lvl}" data-open-mode="balance">${t("btn_click_here")}</button>
        </td>
      </tr>`;
  }

  html += `
    <tr class="lt-total-tr">
      <td>${t("lt_total_row")}</td>
      <td class="td-center">${sumTotal}</td>
      <td class="td-center txt-emerald">${sumActive}</td>
      <td class="td-center" style="color:var(--cyan);font-size:11px;">50 Days</td>
    </tr>`;

  tbody.innerHTML = html;
  tbody.querySelectorAll("[data-open-ld]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const lvl = parseInt(btn.dataset.openLd, 10);
      const mode = btn.dataset.openMode || "all";
      openLevelDetailPage(lvl, mode);
    });
  });
}

function renderTotalTeamView() {
  let sumTotal = 0;
  let sumActive = 0;
  let rowsHtml = "";
  const activeMembers = [];

  for (let lvl = 1; lvl <= 11; lvl++) {
    const nodes = state.treeLevelsData[lvl] || [];
    const totalCnt = nodes.length;
    const actNodes = nodes.filter((n) => n.isActive);
    const activeCnt = actNodes.length;
    sumTotal += totalCnt;
    sumActive += activeCnt;

    for (const an of actNodes) {
      activeMembers.push({ lvl, node: an });
    }

    rowsHtml += `
      <tr>
        <td><span class="lt-lvl-badge">L${lvl}</span></td>
        <td class="td-center">
          <button type="button" class="lt-num-btn" data-open-tt-ld="${lvl}" data-open-mode="all">${totalCnt}</button>
        </td>
        <td class="td-center">
          <button type="button" class="lt-num-btn active-pill" data-open-tt-ld="${lvl}" data-open-mode="active">${activeCnt}</button>
        </td>
        <td class="td-center">
          <button type="button" class="lt-click-btn" data-open-tt-ld="${lvl}" data-open-mode="all">${t("tt_view_btn")}</button>
        </td>
      </tr>`;
  }

  rowsHtml += `
    <tr class="lt-total-tr">
      <td>${t("tt_total_all_row")}</td>
      <td class="td-center">${sumTotal}</td>
      <td class="td-center txt-emerald">${sumActive}</td>
      <td class="td-center" style="color:var(--cyan);font-size:11px;">L1 – L11</td>
    </tr>`;

  // Sync Dashboard KPI & Total Team page summary numbers
  if ($("uTotalTeamCount")) $("uTotalTeamCount").textContent = sumTotal.toString();
  if ($("uTotalTeamActive")) $("uTotalTeamActive").textContent = sumActive.toString();
  if ($("ttTotalTeamVal")) $("ttTotalTeamVal").textContent = sumTotal.toString();
  if ($("ttActiveTeamVal")) $("ttActiveTeamVal").textContent = sumActive.toString();
  if ($("ttActiveListBadge")) $("ttActiveListBadge").textContent = sumActive.toString();

  const tbody = $("ttMatrixBody");
  if (tbody) {
    tbody.innerHTML = rowsHtml;
    tbody.querySelectorAll("[data-open-tt-ld]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const lvl = parseInt(btn.dataset.openTtLd, 10);
        const mode = btn.dataset.openMode || "all";
        openLevelDetailPage(lvl, mode, "viewTotalTeam");
      });
    });
  }

  const actBody = $("ttActiveMembersBody");
  if (actBody) {
    if (activeMembers.length === 0) {
      actBody.innerHTML = `<tr><td colspan="4" class="empty-cell">${t("tt_no_active")}</td></tr>`;
    } else {
      actBody.innerHTML = activeMembers.map(({ lvl, node }) => `
        <tr data-tt-drill="${safeAddr(node.addr)}" style="cursor:pointer;">
          <td><span class="lt-lvl-badge">L${lvl}</span></td>
          <td>
            <div class="user-cell-id">${escapeHtml(node.username)}</div>
            <div class="user-cell-addr">${escapeHtml(shortAddr(node.addr))}</div>
          </td>
          <td><span class="titan-count-chip"><i class="fa-solid fa-bolt"></i> ${node.totalTitans}</span></td>
          <td style="font-weight:700;">${node.directCount}</td>
        </tr>`).join("");

      actBody.querySelectorAll("[data-tt-drill]").forEach((row) => {
        row.addEventListener("click", () => {
          state.genActiveHighlight = true;
          switchGenealogyMode("visual");
          openSection("viewGenealogy");
          openGenealogyRoot(row.dataset.ttDrill, false, true);
        });
      });
    }
  }
}

function renderTitanBreakdownView() {
  const d = state.dashboard;
  const directCnt = d ? Number(d.directCount || 0) : 0;
  const effT = getEffectiveTitans(state.userAddress, d);
  const liveQ = effT.qualified;
  const liveUQ = effT.unqualified;
  const onChainTotal = effT.total;
  const oneTitan = Number(state.oneTitanPol || 0);

  // Strictly show ONLY real new-contract Titans (strip old migrated legacy Titans already claimed on old-claim.html)
  const legacyCnt = effT.legacyBaseline;
  let rawLevelSum = 0;
  const rawLevels = [];
  for (let lvl = 2; lvl <= 11; lvl++) {
    const c = onChainTotal === 0 ? 0 : Number(state.levelsCounts[lvl - 2] || 0n);
    const nodes = state.treeLevelsData[lvl] || [];
    const activeIds = nodes.filter((n) => n.isActive).length;
    const newActiveIds = nodes.filter((n) => n.isActive && Number(n.userId || 0) > MIGRATED_LEGACY_USER_MAX_ID).length;
    rawLevelSum += c;
    rawLevels.push({ lvl, base: c, activeIds, newActiveIds, totalIds: nodes.length, unlocked: directCnt >= lvl });
  }

  // If getUserActiveTitansByLevel includes legacyDisplayTitans on top of real new Titans, strip the legacy portion
  let legacyToStrip = Math.max(0, rawLevelSum - onChainTotal);
  if (legacyToStrip > 0 && legacyCnt > 0) {
    legacyToStrip = Math.min(legacyToStrip, legacyCnt);
    for (const item of rawLevels) {
      if (legacyToStrip <= 0) break;
      if (item.base > 0) {
        const sub = Math.min(legacyToStrip, item.base);
        item.base -= sub;
        legacyToStrip -= sub;
      }
    }
    rawLevelSum = rawLevels.reduce((acc, it) => acc + it.base, 0);
  }

  let unsettledExtra = Math.max(0, onChainTotal - rawLevelSum);
  if (unsettledExtra > 0) {
    // Pass 1: assign unsettled live Titans to unlocked levels with new active IDs
    for (const item of rawLevels) {
      if (unsettledExtra <= 0) break;
      const capActive = Math.max(item.newActiveIds, item.activeIds);
      if (item.unlocked && capActive > item.base) {
        const add = Math.min(unsettledExtra, capActive - item.base);
        item.base += add;
        unsettledExtra -= add;
      }
    }
    // Pass 2: assign any remaining unsettled live Titans to locked levels with active IDs
    for (const item of rawLevels) {
      if (unsettledExtra <= 0) break;
      const capActive = Math.max(item.newActiveIds, item.activeIds);
      if (!item.unlocked && capActive > item.base) {
        const add = Math.min(unsettledExtra, capActive - item.base);
        item.base += add;
        unsettledExtra -= add;
      }
    }
  }

  let sumLevelTitans = 0;
  let sumActiveL2L11 = 0;
  let sumPendingNextUtc = 0;
  let maxLevelVal = 1;
  const rows = [];

  for (const item of rawLevels) {
    const onChainLvlTitans = item.base;
    const activeIds = item.activeIds;
    const totalIds = item.totalIds;
    // Only brand-new contract activations (userId > 11) count toward "+N Next UTC"
    const pendingToday = Math.max(0, item.newActiveIds - onChainLvlTitans);
    const unlocked = item.unlocked;

    sumLevelTitans += onChainLvlTitans;
    sumActiveL2L11 += activeIds;
    sumPendingNextUtc += pendingToday;
    if (onChainLvlTitans > maxLevelVal) maxLevelVal = onChainLvlTitans;
    if (pendingToday > maxLevelVal) maxLevelVal = pendingToday;

    rows.push({
      lvl: item.lvl,
      onChainLvlTitans,
      activeIds,
      totalIds,
      pendingToday,
      unlocked,
      estPol: unlocked ? onChainLvlTitans * oneTitan : 0
    });
  }

  const displayTotalTitans = onChainTotal;
  const estDailyPol = liveQ * oneTitan;
  const unlockedCount = Math.max(0, Math.min(10, directCnt - 1));
  const unlockPct = Math.min(100, (Math.min(11, directCnt) / 11) * 100);

  // Sync Dashboard "This ID's Titans" indicators
  if ($("uTotalTitansDash")) $("uTotalTitansDash").textContent = displayTotalTitans.toString();
  if ($("uDashBannerTitans")) $("uDashBannerTitans").textContent = displayTotalTitans.toString();

  const pendingLabel = sumPendingNextUtc > 0 ? `+${sumPendingNextUtc} ${t("tb_next_utc")}` : "";
  const dashPendingEl = $("uDashPendingTitansTag");
  if (dashPendingEl) {
    if (pendingLabel) {
      dashPendingEl.textContent = pendingLabel;
      dashPendingEl.classList.remove("hidden");
    } else {
      dashPendingEl.classList.add("hidden");
    }
  }
  const bannerPendingEl = $("uDashBannerPendingUtc");
  if (bannerPendingEl) {
    if (pendingLabel) {
      bannerPendingEl.textContent = pendingLabel;
      bannerPendingEl.classList.remove("hidden");
    } else {
      bannerPendingEl.classList.add("hidden");
    }
  }

  // Sync Hero & Summary Cards on #viewTitanBreakdown
  if ($("tbTotalTitansHero")) $("tbTotalTitansHero").textContent = displayTotalTitans.toString();
  const heroPendingEl = $("tbPendingUtcPill");
  if (heroPendingEl) {
    if (sumPendingNextUtc > 0) {
      heroPendingEl.innerHTML = `<i class="fa-regular fa-clock"></i> +${sumPendingNextUtc} ${escapeHtml(t("lt_titans_tag"))} (${escapeHtml(t("tb_next_utc"))})`;
      heroPendingEl.classList.remove("hidden");
    } else {
      heroPendingEl.classList.add("hidden");
    }
  }

  if ($("tbEstDailyPol")) $("tbEstDailyPol").textContent = `${estDailyPol.toFixed(4)} POL`;
  if ($("tbOneTitanRate")) $("tbOneTitanRate").textContent = `${oneTitan.toFixed(4)} POL`;
  if ($("tbQualifiedVal")) $("tbQualifiedVal").textContent = liveQ.toString();
  if ($("tbUnqualifiedVal")) $("tbUnqualifiedVal").textContent = liveUQ.toString();
  if ($("tbUnlockedLvlsVal")) $("tbUnlockedLvlsVal").textContent = `${unlockedCount} / 10`;
  if ($("tbActiveDownlinesVal")) $("tbActiveDownlinesVal").textContent = sumActiveL2L11.toString();
  if ($("tbDirectsCount")) $("tbDirectsCount").textContent = Math.min(11, directCnt).toString();
  if ($("tbUnlockBar")) $("tbUnlockBar").style.width = `${unlockPct.toFixed(1)}%`;

  const hintEl = $("tbNextUnlockHint");
  if (hintEl) {
    if (unlockedCount >= 10) {
      hintEl.textContent = t("tb_all_unlocked");
    } else {
      const nextLvl = Math.max(2, directCnt + 1);
      const needMore = Math.max(1, nextLvl - directCnt);
      hintEl.textContent = `Next: L${nextLvl} (+${needMore}D)`;
    }
  }

  if ($("tbFooterTotalTitans")) $("tbFooterTotalTitans").textContent = displayTotalTitans.toString();
  if ($("tbFooterEstDailyPol")) $("tbFooterEstDailyPol").textContent = `${estDailyPol.toFixed(4)} POL`;

  // Render Level-Wise Breakdown Cards (L2 - L11)
  const container = $("tbLevelsContainer");
  if (!container) return;

  container.innerHTML = rows.map((r) => {
    const barBase = r.onChainLvlTitans > 0 ? r.onChainLvlTitans : r.pendingToday;
    const barW = barBase > 0 ? Math.max(10, Math.min(100, Math.round((barBase / maxLevelVal) * 100))) : 0;
    const cardCls = [
      "tb-level-card",
      r.unlocked ? "is-unlocked" : "",
      (r.onChainLvlTitans > 0 || r.pendingToday > 0) ? "has-titans" : ""
    ].filter(Boolean).join(" ");

    const statusTag = r.unlocked
      ? `<span class="tb-mini-tag unlocked"><i class="fa-solid fa-lock-open"></i> ${escapeHtml(t("tb_unlocked"))}</span>`
      : `<span class="tb-mini-tag locked"><i class="fa-solid fa-lock"></i> ${escapeHtml(t("tb_locked"))} (${r.lvl}D)</span>`;

    const pendingTag = r.pendingToday > 0
      ? `<span class="tb-mini-tag pending">+${r.pendingToday} ${escapeHtml(t("tb_next_utc"))}</span>`
      : "";

    const polLine = r.unlocked
      ? `${r.estPol.toFixed(4)} POL / ${escapeHtml(t("day_label"))}`
      : `${escapeHtml(t("tb_locked"))}`;

    return `
      <button type="button" class="${cardCls}" data-tb-open-lvl="${r.lvl}">
        <div class="tb-lc-top">
          <div class="tb-lc-left">
            <span class="lt-lvl-badge">L${r.lvl}</span>
            <div class="tb-lc-title-wrap">
              <span class="tb-lc-title">${escapeHtml(t("lt_level_prefix"))} ${r.lvl}</span>
              <span class="tb-lc-req">IDs: ${r.totalIds} • ${escapeHtml(t("status_active"))}: ${r.activeIds}</span>
            </div>
          </div>
          <div class="tb-lc-right">
            <div class="tb-lc-count-box">
              <span class="tb-lc-num">${r.onChainLvlTitans} <small style="font-size:10px;font-weight:700;">${escapeHtml(t("lt_titans_tag"))}</small></span>
              <span class="tb-lc-pol">${polLine}</span>
            </div>
            <i class="fa-solid fa-chevron-right ir-chev"></i>
          </div>
        </div>
        <div class="tb-lc-bottom">
          <div class="tb-lvl-bar-track">
            <div class="tb-lvl-bar-fill ${r.unlocked ? "" : "locked"}" style="width:${barW}%;"></div>
          </div>
          <div class="tb-lc-meta-pills">
            ${pendingTag}
            ${statusTag}
          </div>
        </div>
      </button>`;
  }).join("");

  container.querySelectorAll("[data-tb-open-lvl]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const lvl = parseInt(btn.dataset.tbOpenLvl, 10);
      openLevelDetailPage(lvl, "active", "viewTitanBreakdown");
    });
  });
}

async function openLevelDetailPage(lvl, mode = "all", backView = "viewLevelTree") {
  state.ldLevel = lvl;
  state.ldMode = mode;
  state.ldBackView = backView;
  openSection("viewLevelDetail");
  renderLevelDetailPage();

  // Enrich exact 50-Day Titan Cycle (from 1st Direct activation + UTC cutoff) for ACTIVE nodes only
  const nodes = state.treeLevelsData[lvl] || [];
  const needFetch = nodes.filter((n) => n.isActive && n.titanCycle === null).slice(0, 60);
  if (needFetch.length > 0) {
    const prog = $("ldEnrichProgress");
    prog.classList.remove("hidden");
    try {
      for (let i = 0; i < needFetch.length; i += 4) {
        const batch = needFetch.slice(i, i + 4);
        await Promise.all(
          batch.map(async (node) => {
            node.titanCycle = await fetchTitanCycleInfo(node);
          })
        );
        if (state.ldLevel === lvl) renderLevelDetailPage();
      }
    } finally {
      prog.classList.add("hidden");
    }
  }
}

function renderLevelDetailPage() {
  const lvl = state.ldLevel;
  const mode = state.ldMode;
  const allNodes = state.treeLevelsData[lvl] || [];
  // Only Active IDs generate a 50-day Titan cycle
  const displayNodes = (mode === "active" || mode === "balance")
    ? allNodes.filter((n) => n.isActive)
    : allNodes;

  const modeLabel = mode === "active"
    ? t("ld_mode_active")
    : (mode === "balance" ? t("ld_mode_balance") : t("ld_mode_all"));

  $("ldPageTitle").textContent = `${t("lt_level_prefix")} ${lvl} — ${modeLabel}`;
  $("ldCountBadge").textContent = `${displayNodes.length} IDs`;

  ["ldModeAllBtn", "ldModeActiveBtn", "ldModeBalanceBtn"].forEach((id) => {
    const el = $(id);
    if (el) el.classList.toggle("active", el.dataset.ldmode === mode);
  });

  const thead = $("ldTableHead");
  const tbody = $("ldTableBody");
  if (!thead || !tbody) return;

  if (mode === "balance") {
    thead.innerHTML = `
      <tr>
        <th>${t("lt_th_id")}</th>
        <th>${t("ld_th_titans")}</th>
        <th>${t("ld_th_start_end")}</th>
        <th>${t("ld_th_balance")}</th>
      </tr>`;

    if (displayNodes.length === 0) {
      tbody.innerHTML = `<tr><td colspan="4" class="empty-cell">${t("ld_no_active_cycle")}</td></tr>`;
    } else {
      tbody.innerHTML = displayNodes.map((n) => {
        const cycle = n.titanCycle;
        const startStr = cycle ? fmtShortDate(cycle.startTs) : "...";
        const endStr = cycle ? fmtShortDate(cycle.endTs) : "...";
        const balStr = cycle
          ? (cycle.balanceDays === 0 ? t("lt_completed") : `${cycle.balanceDays} ${t("ld_days_left")}`)
          : t("lt_active_window");
        const pct = cycle ? Math.min(100, (cycle.daysPaid / 50) * 100) : 0;
        const paidTxt = cycle
          ? (cycle.daysPaid === 0 ? `0 / 50 • ${t("ld_starts_tomorrow")}` : `${cycle.daysPaid} / 50`)
          : "--";
        const titanVal = lvl >= 2 ? 1 : n.totalTitans;
        return `
          <tr data-ld-drill="${safeAddr(n.addr)}" style="cursor:pointer;">
            <td>
              <div class="user-cell-id">${escapeHtml(n.username)}</div>
              <div class="user-cell-addr">${escapeHtml(shortAddr(n.addr))}</div>
            </td>
            <td><span class="titan-count-chip"><i class="fa-solid fa-bolt"></i> ${titanVal}</span></td>
            <td>
              <div class="start-end-dates">
                <div><strong>${startStr}</strong></div>
                <div>→ ${endStr}</div>
              </div>
            </td>
            <td>
              <div class="day-prog-wrap">
                <span class="balance-days-chip">${balStr}</span>
                <div class="day-prog-bar" style="margin-top:3px;"><div class="day-prog-fill" style="width:${pct}%"></div></div>
                <span style="font-size:9.5px;color:var(--text-muted);">${paidTxt}</span>
              </div>
            </td>
          </tr>`;
      }).join("");
    }
  } else {
    thead.innerHTML = `
      <tr>
        <th>${t("lt_th_id")}</th>
        <th>${t("lt_th_status")}</th>
        <th>${t("ld_th_titans")}</th>
        <th>${t("ld_th_balance")}</th>
      </tr>`;

    if (displayNodes.length === 0) {
      tbody.innerHTML = `<tr><td colspan="4" class="empty-cell">${mode === "active" ? t("ld_no_active_cycle") : t("lt_no_ids")}</td></tr>`;
    } else {
      tbody.innerHTML = displayNodes.map((n) => {
        const statusBadge = n.isActive
          ? `<span class="status-badge badge-green">${t("status_active")}</span>`
          : `<span class="status-badge badge-gold">${t("ld_not_active")}</span>`;
        const cycle = n.titanCycle;
        const titanVal = lvl >= 2 ? (n.isActive ? 1 : 0) : n.totalTitans;
        const balCell = !n.isActive
          ? `<span style="color:var(--text-muted);font-size:11px;">${t("ld_not_active")}</span>`
          : `<span class="balance-days-chip">${cycle ? (cycle.balanceDays === 0 ? t("lt_completed") : `${cycle.balanceDays} ${t("ld_days_left")}`) : t("lt_active_window")}</span>`;
        return `
          <tr data-ld-drill="${safeAddr(n.addr)}" style="cursor:pointer;">
            <td>
              <div class="user-cell-id">${escapeHtml(n.username)}</div>
              <div class="user-cell-addr">${escapeHtml(shortAddr(n.addr))}</div>
            </td>
            <td>${statusBadge}</td>
            <td><span class="titan-count-chip"><i class="fa-solid fa-bolt"></i> ${titanVal}</span></td>
            <td>${balCell}</td>
          </tr>`;
      }).join("");
    }
  }

  tbody.querySelectorAll("[data-ld-drill]").forEach((row) => {
    row.addEventListener("click", () => {
      state.genActiveHighlight = (mode === "active" || mode === "balance");
      switchGenealogyMode("visual");
      openSection("viewGenealogy");
      openGenealogyRoot(row.dataset.ldDrill, false, true);
    });
  });
}

async function openGenealogyFromLevelDetail() {
  if (!state.userAddress) return;
  const targetLvl = String(state.ldLevel);
  const highlightActive = (state.ldMode === "active");
  state.genActiveHighlight = highlightActive;
  state.genActiveOnly = false;
  openSection("viewGenealogy");
  await openGenealogyRoot(state.userAddress, true, false);
  state.genFilterLevel = targetLvl;
  if (state.ldLevel <= 2) {
    switchGenealogyMode("visual");
  } else {
    switchGenealogyMode("levels");
  }
  renderGenealogyTreeView();
}

// =========================================================================
// RE-TOPUP CALCULATOR & CREATOR STATUS
// =========================================================================

// =========================================================================
// INTERACTIVE GENEALOGY TREE ENGINE (DRILL-DOWN ON CLICK + BACK + ACTIVE LEVEL STATS)
// =========================================================================
async function openGenealogyRoot(targetAddr, resetStack = false, pushFromCurrent = false) {
  if (!targetAddr || !state.readContract || state.genLoading) return;
  const checksumAddr = ethers.getAddress(targetAddr);

  if (resetStack) {
    state.genStack = [];
  } else if (pushFromCurrent && state.genCurrentRoot && state.genRootInfo) {
    // Push current root onto stack before drilling into child
    const alreadyTop = state.genStack.length > 0 && state.genStack[state.genStack.length - 1].addr.toLowerCase() === state.genCurrentRoot.toLowerCase();
    if (!alreadyTop) {
      state.genStack.push({ addr: state.genCurrentRoot, label: state.genRootInfo.label });
    }
  }

  state.genLoading = true;
  state.genCurrentRoot = checksumAddr;
  state.genFilterLevel = "all";
  state.genLevelsData = {};
  for (let l = 1; l <= 11; l++) state.genLevelsData[l] = [];

  const loadBar = $("genLoadingBar");
  const loadText = $("genLoadingText");
  loadBar.classList.remove("hidden");
  loadText.textContent = t("gen_loading");

  try {
    // 1. Load Root Info (Level 0)
    const rootDash = await state.viewerContract.getUserDirectDashboard(checksumAddr);
    state.memberDashCache.set(checksumAddr.toLowerCase(), rootDash);
    const rootHasU = rootDash.username && rootDash.username.length > 0;
    const rootLabel = rootHasU ? rootDash.username : shortAddr(checksumAddr);

    const rootTitans = getEffectiveTitans(checksumAddr, rootDash).total;
    state.genRootInfo = {
      addr: checksumAddr,
      label: rootLabel,
      isActive: Boolean(rootDash.isActive),
      directCount: Number(rootDash.directCount || 0),
      totalTitans: rootTitans
    };

    renderGenealogyHeader();

    // 2. BFS Scan Genealogy Levels (L1 -> L11, safe mobile batching)
    const visited = new Set([checksumAddr.toLowerCase()]);
    let parents = [{ addr: checksumAddr, label: rootLabel }];
    let totalNodes = 0;
    let totalActive = 0;
    const MAX_GEN_NODES = 240;

    for (let lvl = 1; lvl <= 11; lvl++) {
      if (parents.length === 0 || totalNodes >= MAX_GEN_NODES) break;
      loadText.textContent = `${t("gen_loading")} (${t("lt_level_prefix")} ${lvl})`;

      const childEntries = [];
      const BATCH = 6;
      for (let i = 0; i < parents.length; i += BATCH) {
        const slice = parents.slice(i, i + BATCH);
        const resArr = await Promise.all(
          slice.map((p) =>
            state.readContract.getDirectReferrals(p.addr)
              .then((list) => ({ parentAddr: p.addr, parentLabel: p.label, list }))
              .catch(() => ({ parentAddr: p.addr, parentLabel: p.label, list: [] }))
          )
        );
        for (const pack of resArr) {
          for (const childAddr of pack.list) {
            const k = childAddr.toLowerCase();
            if (!visited.has(k) && totalNodes + childEntries.length < MAX_GEN_NODES) {
              visited.add(k);
              childEntries.push({ addr: ethers.getAddress(childAddr), parentAddr: pack.parentAddr, parentLabel: pack.parentLabel });
            }
          }
        }
      }

      if (childEntries.length === 0) break;

      const levelNodes = [];
      for (let i = 0; i < childEntries.length; i += BATCH) {
        const slice = childEntries.slice(i, i + BATCH);
        const dashArr = await Promise.all(
          slice.map((c) =>
            state.viewerContract.getUserDirectDashboard(c.addr)
              .then((d) => ({ addr: c.addr, parentAddr: c.parentAddr, parentLabel: c.parentLabel, d }))
              .catch(() => null)
          )
        );
        for (const item of dashArr) {
          if (!item || !item.d) continue;
          const d = item.d;
          const hasU = d.username && d.username.length > 0;
          const lbl = hasU ? d.username : shortAddr(item.addr);
          const isAct = Boolean(d.isActive);
          if (isAct) totalActive++;
          const totalTitans = getEffectiveTitans(item.addr, d).total;
          levelNodes.push({
            addr: item.addr,
            label: lbl,
            parentAddr: item.parentAddr || "",
            parentLabel: item.parentLabel,
            isActive: isAct,
            directCount: Number(d.directCount || 0),
            totalTitans
          });
        }
      }

      state.genLevelsData[lvl] = levelNodes;
      totalNodes += levelNodes.length;
      parents = levelNodes.map((n) => ({ addr: n.addr, label: n.label }));

      $("genTreeTotal").textContent = totalNodes.toString();
      $("genTreeActive").textContent = totalActive.toString();
      renderGenealogyTreeView();
    }

    state.memberTeamCache.set(checksumAddr.toLowerCase(), { total: totalNodes, active: totalActive });

    if (totalNodes === 0) {
      $("genTreeTotal").textContent = "0";
      $("genTreeActive").textContent = "0";
      renderGenealogyTreeView();
    }
  } catch (err) {
    console.error("openGenealogyRoot error:", err);
    showToast(t("toast_sync_failed"), "error");
  } finally {
    loadBar.classList.add("hidden");
    state.genLoading = false;
  }
}


async function resolveSponsorDisplayName(sponsorAddr) {
  if (!sponsorAddr || sponsorAddr.toLowerCase() === ZERO_ADDRESS) return "Root";
  const key = sponsorAddr.toLowerCase();
  let spDash = state.memberDashCache.get(key);
  if (!spDash && state.readContract) {
    try {
      spDash = await withTimeout(state.viewerContract.getUserDirectDashboard(sponsorAddr), 5000);
      if (spDash) state.memberDashCache.set(key, spDash);
    } catch {}
  }
  if (spDash && spDash.username && spDash.username.length > 0) {
    return `${spDash.username} (${shortAddr(sponsorAddr)})`;
  }
  return shortAddr(sponsorAddr);
}

function closeGenMemberModal() {
  const modal = $("genMemberModal");
  if (modal) modal.classList.add("hidden");
  state.genSelectedMemberAddr = null;
}

function countLoadedSubtreeInGen(targetKey) {
  // Fast local count from already-loaded state.genLevelsData (covers root or any branch already scanned)
  const childrenByParent = new Map();
  for (let lvl = 1; lvl <= 11; lvl++) {
    const arr = state.genLevelsData[lvl] || [];
    for (const node of arr) {
      const pKey = (node.parentAddr || "").toLowerCase();
      if (!pKey) continue;
      if (!childrenByParent.has(pKey)) childrenByParent.set(pKey, []);
      childrenByParent.get(pKey).push(node);
    }
  }

  let total = 0;
  let active = 0;
  const visited = new Set([targetKey]);
  const queue = [targetKey];
  while (queue.length > 0) {
    const cur = queue.shift();
    const kids = childrenByParent.get(cur) || [];
    for (const kNode of kids) {
      const kAddr = kNode.addr.toLowerCase();
      if (visited.has(kAddr)) continue;
      visited.add(kAddr);
      total++;
      if (kNode.isActive) active++;
      queue.push(kAddr);
    }
  }
  return { total, active };
}

async function computeMemberTotalTeam(checksumAddr, directCountHint = 0) {
  const key = checksumAddr.toLowerCase();

  // 0 directs -> instant 0 total team
  if (Number(directCountHint) === 0) {
    const zeroRes = { total: 0, active: 0 };
    state.memberTeamCache.set(key, zeroRes);
    return zeroRes;
  }

  // Instant if this member is the currently loaded Genealogy Root
  if (state.genCurrentRoot && state.genCurrentRoot.toLowerCase() === key && !state.genLoading) {
    let total = 0;
    let active = 0;
    for (let l = 1; l <= 11; l++) {
      const arr = state.genLevelsData[l] || [];
      total += arr.length;
      for (const n of arr) if (n.isActive) active++;
    }
    const res = { total, active };
    state.memberTeamCache.set(key, res);
    return res;
  }

  // Instant if this member is the logged-in user and treeLevelsData is already loaded
  if (state.treeLoadedFor === key) {
    let total = 0;
    let active = 0;
    for (let l = 1; l <= 11; l++) {
      const arr = state.treeLevelsData[l] || [];
      total += arr.length;
      for (const n of arr) if (n.isActive) active++;
    }
    const res = { total, active };
    state.memberTeamCache.set(key, res);
    return res;
  }

  // Instant if already computed and cached
  if (state.memberTeamCache.has(key)) {
    return state.memberTeamCache.get(key);
  }

  if (!state.readContract) return { total: Number(directCountHint || 0), active: 0 };

  // Full L1 -> L11 BFS scan for this member's downline
  const visited = new Set([key]);
  let currentParents = [checksumAddr];
  let total = 0;
  let active = 0;
  const MAX_SCAN = 240;
  const BATCH = 6;

  try {
    for (let lvl = 1; lvl <= 11; lvl++) {
      if (currentParents.length === 0 || total >= MAX_SCAN) break;
      const nextAddrs = [];
      for (let i = 0; i < currentParents.length; i += BATCH) {
        const slice = currentParents.slice(i, i + BATCH);
        const resArr = await Promise.all(
          slice.map((p) => state.readContract.getDirectReferrals(p).catch(() => []))
        );
        for (const list of resArr) {
          for (const child of list) {
            const ck = child.toLowerCase();
            if (!visited.has(ck) && total + nextAddrs.length < MAX_SCAN) {
              visited.add(ck);
              nextAddrs.push(ethers.getAddress(child));
            }
          }
        }
      }
      if (nextAddrs.length === 0) break;

      total += nextAddrs.length;

      // Count active members (reusing memberDashCache whenever already fetched)
      const uncached = [];
      for (const addr of nextAddrs) {
        const cachedD = state.memberDashCache.get(addr.toLowerCase());
        if (cachedD) {
          if (cachedD.isActive) active++;
        } else {
          uncached.push(addr);
        }
      }
      for (let i = 0; i < uncached.length; i += BATCH) {
        const slice = uncached.slice(i, i + BATCH);
        const dashArr = await Promise.all(
          slice.map((a) =>
            state.viewerContract.getUserDirectDashboard(a)
              .then((dd) => ({ a, dd }))
              .catch(() => null)
          )
        );
        for (const it of dashArr) {
          if (!it || !it.dd) continue;
          state.memberDashCache.set(it.a.toLowerCase(), it.dd);
          if (it.dd.isActive) active++;
        }
      }

      currentParents = nextAddrs;
    }
  } catch (err) {
    console.warn("computeMemberTotalTeam warning:", err?.message || err);
  }

  const res = { total, active };
  state.memberTeamCache.set(key, res);
  return res;
}

async function openGenMemberModal(targetAddr, levelNum = 0) {
  if (!targetAddr || !state.readContract) return;
  let checksumAddr = "";
  try {
    checksumAddr = ethers.getAddress(targetAddr);
  } catch {
    return;
  }
  const key = checksumAddr.toLowerCase();
  state.genSelectedMemberAddr = checksumAddr;

  const modal = $("genMemberModal");
  if (!modal) return;
  modal.classList.remove("hidden");

  // Show Open Member Tree button ONLY when selected member is NOT already the active root
  const isCurrentRoot = Boolean(state.genCurrentRoot && state.genCurrentRoot.toLowerCase() === key);
  const openBtn = $("gmOpenTreeBtn");
  if (openBtn) {
    openBtn.classList.toggle("hidden", isCurrentRoot);
  }

  // Level chip
  const lvlPill = $("gmLevelPill");
  if (lvlPill) {
    if (levelNum > 0) {
      lvlPill.textContent = `${t("lt_level_prefix")} ${levelNum}`;
      lvlPill.classList.remove("hidden");
    } else if (isCurrentRoot) {
      lvlPill.textContent = t("gen_root_badge");
      lvlPill.classList.remove("hidden");
    } else {
      lvlPill.classList.add("hidden");
    }
  }

  // Set wallet address & explorer link immediately
  if ($("gmWalletVal")) $("gmWalletVal").textContent = shortAddr(checksumAddr);
  if ($("gmExplorerLink")) $("gmExplorerLink").href = `${POLTITAN_CONFIG.EXPLORER_URL}/address/${checksumAddr}`;

  // Fetch dashboard (cached first for instant UI, then live)
  let d = state.memberDashCache.get(key) || null;
  if (!d) {
    if ($("gmTitleName")) $("gmTitleName").textContent = shortAddr(checksumAddr);
    if ($("gmSponsorVal")) $("gmSponsorVal").textContent = "Loading...";
    if ($("gmJoinDateVal")) $("gmJoinDateVal").textContent = "Loading...";
    if ($("gmTotalTeamVal")) $("gmTotalTeamVal").textContent = "...";
    if ($("gmTotalTeamSub")) $("gmTotalTeamSub").textContent = "";
    try {
      d = await withTimeout(state.viewerContract.getUserDirectDashboard(checksumAddr), 7000);
      if (d) state.memberDashCache.set(key, d);
    } catch {}
  }

  if (state.genSelectedMemberAddr !== checksumAddr) return;

  if (d) {
    const hasU = d.username && d.username.length > 0;
    const displayName = hasU ? d.username : shortAddr(checksumAddr);
    const isAct = Boolean(d.isActive);
    const directCnt = Number(d.directCount || 0);
    const effM = getEffectiveTitans(checksumAddr, d);
    const qTitans = effM.qualified;
    const uqTitans = effM.unqualified;
    const totalTitans = effM.total;

    if ($("gmTitleName")) $("gmTitleName").textContent = displayName;
    if ($("gmAvatarCircle")) $("gmAvatarCircle").classList.toggle("inactive", !isAct);
    if ($("gmStatusPill")) {
      $("gmStatusPill").textContent = isAct ? t("status_active") : t("ld_not_active");
      $("gmStatusPill").className = isAct ? "status-badge badge-green" : "status-badge badge-gold";
    }
    if ($("gmDirectsVal")) $("gmDirectsVal").textContent = directCnt.toString();
    if ($("gmTitansVal")) $("gmTitansVal").textContent = totalTitans.toString();
    if ($("gmTitansSub")) $("gmTitansSub").textContent = `Q: ${qTitans} · UQ: ${uqTitans}`;
    if ($("gmMaxCapVal")) $("gmMaxCapVal").textContent = `${fmtPol(d.maxCap || 0n, 0)} POL`;

    // Show immediate Total Team estimate (cached or subtree), then verify exact L1-L11 count
    const cachedTeam = state.memberTeamCache.get(key);
    if (cachedTeam) {
      if ($("gmTotalTeamVal")) $("gmTotalTeamVal").textContent = cachedTeam.total.toString();
      if ($("gmTotalTeamSub")) $("gmTotalTeamSub").textContent = `${t("status_active")}: ${cachedTeam.active}`;
    } else if (directCnt === 0) {
      if ($("gmTotalTeamVal")) $("gmTotalTeamVal").textContent = "0";
      if ($("gmTotalTeamSub")) $("gmTotalTeamSub").textContent = `${t("status_active")}: 0`;
    } else {
      const prelim = countLoadedSubtreeInGen(key);
      if (prelim.total > 0) {
        if ($("gmTotalTeamVal")) $("gmTotalTeamVal").textContent = prelim.total.toString();
        if ($("gmTotalTeamSub")) $("gmTotalTeamSub").textContent = `${t("status_active")}: ${prelim.active}`;
      } else {
        if ($("gmTotalTeamVal")) $("gmTotalTeamVal").textContent = "...";
        if ($("gmTotalTeamSub")) $("gmTotalTeamSub").textContent = "";
      }
      computeMemberTotalTeam(checksumAddr, directCnt).then((teamRes) => {
        if (state.genSelectedMemberAddr === checksumAddr) {
          if ($("gmTotalTeamVal")) $("gmTotalTeamVal").textContent = teamRes.total.toString();
          if ($("gmTotalTeamSub")) $("gmTotalTeamSub").textContent = `${t("status_active")}: ${teamRes.active}`;
        }
      }).catch(() => {});
    }

    // Resolve Sponsor label asynchronously
    if ($("gmSponsorVal")) $("gmSponsorVal").textContent = shortAddr(d.sponsor);
    resolveSponsorDisplayName(d.sponsor).then((spName) => {
      if (state.genSelectedMemberAddr === checksumAddr && $("gmSponsorVal")) {
        $("gmSponsorVal").textContent = spName;
      }
    }).catch(() => {});

    // Resolve Joining Date & Time asynchronously
    const isRootUser = Boolean(
      BigInt(d.userId || 0n) === 1n ||
      (d.sponsor || "").toLowerCase() === ZERO_ADDRESS ||
      (state.rootUserAddr && key === state.rootUserAddr)
    );
    const cachedJoin = state.joinDaysCache.get(key);
    if (cachedJoin && cachedJoin.joinTs > 0) {
      if ($("gmJoinDateVal")) $("gmJoinDateVal").textContent = fmtDateTime(cachedJoin.joinTs);
    } else {
      if ($("gmJoinDateVal")) $("gmJoinDateVal").textContent = "Loading...";
      fetchJoinTimestamp(checksumAddr, isRootUser).then((jInfo) => {
        if (state.genSelectedMemberAddr === checksumAddr && $("gmJoinDateVal")) {
          $("gmJoinDateVal").textContent = (jInfo && jInfo.joinTs > 0) ? fmtDateTime(jInfo.joinTs) : "--";
        }
      }).catch(() => {
        if (state.genSelectedMemberAddr === checksumAddr && $("gmJoinDateVal")) {
          $("gmJoinDateVal").textContent = "--";
        }
      });
    }
  }
}

async function handleGenSearch() {
  const inp = $("genSearchInput");
  const btn = $("genSearchBtn");
  if (!inp) return;
  const raw = (inp.value || "").trim().replace(/^#/, "");
  if (!raw) return;

  // 1. Fast local match in already-loaded genealogy/team nodes
  const qLower = raw.toLowerCase();
  let matchedAddr = null;
  let matchedLvl = 0;

  if (state.genRootInfo && (
    state.genRootInfo.label.toLowerCase() === qLower ||
    state.genRootInfo.addr.toLowerCase() === qLower
  )) {
    matchedAddr = state.genRootInfo.addr;
    matchedLvl = 0;
  }

  if (!matchedAddr) {
    for (let l = 1; l <= 11; l++) {
      const arr = state.genLevelsData[l] || [];
      const found = arr.find((n) => n.label.toLowerCase() === qLower || n.addr.toLowerCase() === qLower);
      if (found) {
        matchedAddr = found.addr;
        matchedLvl = l;
        break;
      }
    }
  }

  // 2. On-chain resolution fallback (supports ID, Username, or 0x wallet)
  if (!matchedAddr) {
    const origHtml = btn ? btn.innerHTML : "";
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i>`;
    }
    try {
      const resolved = await resolveUserIdentifier(raw);
      if (resolved && state.readContract) {
        const d = await withTimeout(state.viewerContract.getUserDirectDashboard(resolved), 7000).catch(() => null);
        if (d && BigInt(d.userId || 0n) > 0n) {
          state.memberDashCache.set(resolved.toLowerCase(), d);
          matchedAddr = resolved;
        }
      }
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = origHtml;
      }
    }
  }

  if (!matchedAddr) {
    showToast(t("toast_member_not_found"), "warn");
    return;
  }

  openGenMemberModal(matchedAddr, matchedLvl);
}

function goGenealogyBack() {
  if (state.genLoading || state.genStack.length === 0) return;
  const prev = state.genStack.pop();
  if (prev && prev.addr) {
    openGenealogyRoot(prev.addr, false, false);
  }
}

function jumpGenealogyCrumb(idx) {
  if (state.genLoading) return;
  if (idx < 0 || idx >= state.genStack.length) return;
  const target = state.genStack[idx];
  state.genStack = state.genStack.slice(0, idx);
  openGenealogyRoot(target.addr, false, false);
}

function renderGenealogyHeader() {
  const info = state.genRootInfo;
  if (!info) return;

  $("genRootUserId").textContent = info.label;
  $("genRootAddr").textContent = shortAddr(info.addr);
  $("genRootDirects").textContent = info.directCount.toString();
  $("genRootStatusBadge").textContent = info.isActive ? t("status_active") : t("status_inactive");
  $("genRootStatusBadge").className = info.isActive ? "status-badge badge-green" : "status-badge badge-gold";

  const isOwnRoot = state.userAddress && info.addr.toLowerCase() === state.userAddress.toLowerCase();
  $("genBackBtn").disabled = state.genStack.length === 0;
  $("genHomeBtn").disabled = Boolean(isOwnRoot && state.genStack.length === 0);

  // Render clickable breadcrumb trail
  const bc = $("genBreadcrumb");
  if (bc) {
    let html = "";
    state.genStack.forEach((item, idx) => {
      html += `<button type="button" class="gen-crumb-btn" data-crumb-idx="${idx}">${escapeHtml(item.label)}</button><span class="gen-crumb-sep">›</span>`;
    });
    html += `<span class="gen-crumb-btn current">${escapeHtml(info.label)}</span>`;
    bc.innerHTML = html;
    bc.querySelectorAll("[data-crumb-idx]").forEach((btn) => {
      btn.addEventListener("click", () => jumpGenealogyCrumb(parseInt(btn.dataset.crumbIdx, 10)));
    });
  }
}


function switchGenealogyMode(mode) {
  state.genViewMode = mode === "levels" ? "levels" : "visual";
  $("genModeVisualBtn").classList.toggle("active", state.genViewMode === "visual");
  $("genModeLevelsBtn").classList.toggle("active", state.genViewMode === "levels");
  $("genVisualPane").classList.toggle("hidden", state.genViewMode !== "visual");
  $("genLevelsPane").classList.toggle("hidden", state.genViewMode !== "levels");
  if (state.genViewMode === "visual") {
    renderVisualDiagramTree();
  }
}

function getVisualTreeMaxDepth(zoomVal) {
  const z = Number(zoomVal) || 1;
  if (z >= 0.95) return 2;
  if (z >= 0.80) return 3;
  if (z >= 0.65) return 5;
  if (z >= 0.50) return 7;
  if (z >= 0.35) return 9;
  return 11;
}

function updateVtreeSizerLayout(centerHoriz = false) {
  const vp = $("vtreeViewport");
  const sizer = $("vtreeSizer");
  const canvas = $("vtreeCanvas");
  if (!vp || !sizer || !canvas) return;

  const z = state.vtreeZoom || 1;
  const natW = canvas.offsetWidth || canvas.scrollWidth || 0;
  const natH = canvas.offsetHeight || canvas.scrollHeight || 0;
  const scaledW = Math.ceil(natW * z);
  const scaledH = Math.ceil(natH * z);
  const innerW = Math.max(0, vp.clientWidth - 24);

  const boxW = Math.max(innerW, scaledW);
  sizer.style.width = `${boxW}px`;
  sizer.style.height = `${Math.max(220, scaledH + 10)}px`;

  const offsetLeft = scaledW < boxW ? Math.floor((boxW - scaledW) / 2) : 0;
  canvas.style.left = `${offsetLeft}px`;
  canvas.style.transform = `scale(${z.toFixed(2)})`;

  if (centerHoriz) {
    requestAnimationFrame(() => {
      if (vp.scrollWidth > vp.clientWidth) {
        vp.scrollLeft = Math.floor((vp.scrollWidth - vp.clientWidth) / 2);
      } else {
        vp.scrollLeft = 0;
      }
    });
  }
}

function applyVtreeZoom(val, skipRerender = false) {
  const clamped = Math.max(0.25, Math.min(1.30, Number(val) || 1));
  state.vtreeZoom = Math.round(clamped * 100) / 100;

  const resetBtn = $("vtreeZoomResetBtn");
  if (resetBtn) {
    resetBtn.textContent = `${Math.round(state.vtreeZoom * 100)}%`;
  }
  const zoomOutBtn = $("vtreeZoomOutBtn");
  if (zoomOutBtn) zoomOutBtn.disabled = state.vtreeZoom <= 0.25;
  const zoomInBtn = $("vtreeZoomInBtn");
  if (zoomInBtn) zoomInBtn.disabled = state.vtreeZoom >= 1.30;

  const desiredDepth = getVisualTreeMaxDepth(state.vtreeZoom);
  const depthBadge = $("vtreeDepthBadge");
  if (depthBadge) {
    depthBadge.textContent = `L1–L${desiredDepth}`;
  }

  if (!skipRerender && state.genRootInfo && desiredDepth !== state.vtreeRenderedDepth) {
    renderVisualDiagramTree();
    return;
  }

  updateVtreeSizerLayout(true);
}

function renderVisualDiagramTree() {
  const canvas = $("vtreeCanvas");
  const info = state.genRootInfo;
  if (!canvas || !info) return;

  const maxDepth = getVisualTreeMaxDepth(state.vtreeZoom);
  state.vtreeRenderedDepth = maxDepth;

  const isOwn = state.userAddress && info.addr.toLowerCase() === state.userAddress.toLowerCase();
  const rootHeading = isOwn ? t("gen_you_label") : info.label;
  const rootIdLine = `ID: ${info.label}`;
  const l1Nodes = state.genLevelsData[1] || [];

  // Map children for all scanned levels L2 -> L11 by parent address
  const childrenByParent = new Map();
  for (let lvl = 2; lvl <= 11; lvl++) {
    const arr = state.genLevelsData[lvl] || [];
    for (const node of arr) {
      const pKey = (node.parentAddr || "").toLowerCase();
      if (!pKey) continue;
      if (!childrenByParent.has(pKey)) childrenByParent.set(pKey, []);
      childrenByParent.get(pKey).push(node);
    }
  }

  let deepestVisibleLvl = l1Nodes.length > 0 ? 1 : 0;

  const renderBranchNode = (node, lvl) => {
    if (lvl > deepestVisibleLvl) deepestVisibleLvl = lvl;
    const greenCls = node.isActive ? (state.genActiveHighlight ? "is-active-green" : "") : "";
    const kids = childrenByParent.get(node.addr.toLowerCase()) || [];
    const canExpandKids = kids.length > 0 && lvl < maxDepth;
    const hasHiddenBelow = !canExpandKids && (kids.length > 0 || node.directCount > 0);
    const hiddenCount = kids.length > 0 ? kids.length : node.directCount;

    let branchHtml = "";
    if (lvl === 1) {
      branchHtml += `
        <div class="vt-branch">
          <div class="vt-arrow-head"></div>
          <button type="button" class="vt-l1-node ${greenCls}" data-vt-drill="${safeAddr(node.addr)}" data-vt-lvl="1">
            <i class="fa-solid fa-user vt-node-user-ico"></i>
            <span class="vt-l1-id">${escapeHtml(node.label)}</span>
            <span class="vt-l1-meta">
              <span class="vt-status-dot ${node.isActive ? "on" : "off"}"></span>
              ⚡ ${node.totalTitans || 0} • ${node.directCount}D
            </span>
          </button>`;
    } else if (lvl === 2) {
      branchHtml += `
        <div class="vt-branch vt-l2-branch">
          <div class="vt-arrow-head"></div>
          <button type="button" class="vt-l2-node ${greenCls}" data-vt-drill="${safeAddr(node.addr)}" data-vt-lvl="2">
            <i class="fa-solid fa-user vt-l2-ico"></i>
            <span class="vt-l2-id">${escapeHtml(node.label)}</span>
            <span class="vt-l2-titans"><span class="vt-status-dot ${node.isActive ? "on" : "off"}"></span> ⚡${node.totalTitans || 0}</span>
          </button>`;
    } else {
      branchHtml += `
        <div class="vt-branch vt-deep-branch">
          <div class="vt-arrow-head"></div>
          <button type="button" class="vt-l3-node ${greenCls}" data-vt-drill="${safeAddr(node.addr)}" data-vt-lvl="${lvl}">
            <span class="vt-lvl-mini">L${lvl}</span>
            <span class="vt-l2-id">${escapeHtml(node.label)}</span>
            <span class="vt-l2-titans"><span class="vt-status-dot ${node.isActive ? "on" : "off"}"></span> ⚡${node.totalTitans || 0}</span>
          </button>`;
    }

    if (canExpandKids) {
      branchHtml += `<div class="vt-stem vt-stem-sm"></div><div class="vt-children-row">`;
      for (const child of kids) {
        branchHtml += renderBranchNode(child, lvl + 1);
      }
      branchHtml += `</div>`;
    } else if (hasHiddenBelow) {
      branchHtml += `<div class="vt-l2-tail"></div><span class="vt-more-pill">+${hiddenCount}</span>`;
    }

    branchHtml += `</div>`;
    return branchHtml;
  };

  let html = `
    <button type="button" class="vt-root-node" data-vt-member="${safeAddr(info.addr)}" data-vt-lvl="0">
      <div class="vt-root-avatar"><i class="fa-solid fa-user"></i></div>
      <div class="vt-root-info">
        <div class="vt-root-kicker">${escapeHtml(rootHeading)}</div>
        <div class="vt-root-id">${escapeHtml(rootIdLine)}</div>
        <div class="vt-root-sub">
          ${info.isActive ? t("status_active") : t("ld_not_active")} • ⚡ ${info.totalTitans || 0} ${t("lt_titans_tag")}
        </div>
      </div>
    </button>`;

  if (l1Nodes.length === 0) {
    html += `<div class="vt-stem"></div><div class="vt-empty-box">${t("gen_no_directs_visual")}</div>`;
  } else {
    html += `<div class="vt-stem"></div><div class="vt-children-row">`;
    for (const n1 of l1Nodes) {
      html += renderBranchNode(n1, 1);
    }
    html += `</div>`;
  }

  canvas.innerHTML = html;

  const depthBadge = $("vtreeDepthBadge");
  if (depthBadge) {
    depthBadge.textContent = deepestVisibleLvl > 0 ? `L1–L${maxDepth}` : "L0";
  }

  applyVtreeZoom(state.vtreeZoom, true);
  requestAnimationFrame(() => updateVtreeSizerLayout(true));

  // Click Root node -> open Root's Details Popup (no redundant Open Tree button)
  canvas.querySelectorAll("[data-vt-member]").forEach((btn) => {
    btn.addEventListener("click", () => {
      openGenMemberModal(btn.dataset.vtMember, 0);
    });
  });

  // Click ANY downline ID node -> open Details Popup first, then tap "Open Member Tree"
  canvas.querySelectorAll("[data-vt-drill]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const lvlNum = parseInt(btn.dataset.vtLvl || "0", 10) || 0;
      openGenMemberModal(btn.dataset.vtDrill, lvlNum);
    });
  });
}

function ensureLogoVideosPlaying() {
  const isTabHidden = document.visibilityState === "hidden";
  document.querySelectorAll("video.brand-anim-video").forEach((vid) => {
    vid.muted = true;
    vid.loop = true;
    vid.playsInline = true;

    let shouldPlay = !isTabHidden;
    if (shouldPlay) {
      if (vid.closest(".hidden")) shouldPlay = false;
      const drawer = vid.closest("#sideMenu");
      if (drawer && !drawer.classList.contains("open")) shouldPlay = false;
    }

    if (shouldPlay) {
      if (vid.paused) {
        const p = vid.play();
        if (p && typeof p.catch === "function") p.catch(() => {});
      }
    } else {
      if (!vid.paused) {
        try { vid.pause(); } catch {}
      }
    }
  });
}

function renderGenealogyTreeView() {
  renderGenealogyHeader();
  renderVisualDiagramTree();

  // Render level filter pills
  const bar = $("genLevelFilterBar");
  if (bar) {
    let fHtml = `<button type="button" class="lvl-pill ${state.genFilterLevel === "all" ? "active" : ""}" data-glvl="all">${t("lt_filter_all")}</button>`;
    for (let l = 1; l <= 11; l++) {
      const arr = state.genLevelsData[l] || [];
      if (arr.length === 0 && l > 1) continue;
      const actCnt = arr.filter((n) => n.isActive).length;
      fHtml += `<button type="button" class="lvl-pill ${state.genFilterLevel === String(l) ? "active" : ""}" data-glvl="${l}">L${l} (${actCnt}/${arr.length})</button>`;
    }
    bar.innerHTML = fHtml;
    bar.querySelectorAll("[data-glvl]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.genFilterLevel = btn.dataset.glvl;
        renderGenealogyTreeView();
      });
    });
  }

  $("genActiveOnlyBtn").classList.toggle("active", state.genActiveOnly);
  const hlBanner = $("genActiveHighlightBanner");
  if (hlBanner) hlBanner.classList.toggle("hidden", !state.genActiveHighlight);

  const wrap = $("genTreeLevelsWrap");
  if (!wrap) return;

  const levelsToShow = state.genFilterLevel === "all"
    ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
    : [parseInt(state.genFilterLevel, 10)];

  let html = "";
  for (const lvl of levelsToShow) {
    const rawNodes = state.genLevelsData[lvl] || [];
    if (state.genFilterLevel === "all" && rawNodes.length === 0) continue;

    const activeCnt = rawNodes.filter((n) => n.isActive).length;
    const displayNodes = state.genActiveOnly ? rawNodes.filter((n) => n.isActive) : rawNodes;

    html += `
      <div class="gen-level-section">
        <div class="gen-level-head">
          <div class="gen-level-title">
            <i class="fa-solid fa-code-branch"></i>
            <span>${t("lt_level_prefix")} ${lvl}</span>
          </div>
          <div class="lgh-badges">
            <span class="lgh-pill">IDs: ${rawNodes.length}</span>
            <span class="lgh-pill green">${t("status_active")}: ${activeCnt}</span>
          </div>
        </div>`;

    if (displayNodes.length === 0) {
      html += `<div class="empty-cell">${t("lt_no_ids")}</div>`;
    } else {
      html += `<div class="gen-nodes-grid">`;
      for (const n of displayNodes) {
        const greenHighlightCls = n.isActive ? (state.genActiveHighlight ? "is-active active-highlight-green" : "is-active") : "";
        html += `
          <button type="button" class="gen-node-card ${greenHighlightCls}" data-drill-addr="${safeAddr(n.addr)}" data-drill-lvl="${lvl}">
            <div class="gnc-top">
              <span class="gnc-lvl-tag">${t("lt_level_prefix")} ${lvl}</span>
              <span class="gnc-dot ${n.isActive ? "active" : "inactive"}">${n.isActive ? t("status_active") : t("status_inactive")}</span>
            </div>
            <div class="gnc-name">${escapeHtml(n.label)}</div>
            <div class="gnc-addr">${escapeHtml(shortAddr(n.addr))}</div>
            <div class="gnc-titans-row"><i class="fa-solid fa-bolt"></i> ${t("ld_th_titans")}: ${n.totalTitans || 0}</div>
            <div class="gnc-parent">${t("lbl_sponsor")}: <span>${escapeHtml(n.parentLabel)}</span></div>
            <div class="gnc-foot">
              <span class="gnc-directs"><strong>${n.directCount}</strong> ${t("lbl_directs")}</span>
              <span class="gnc-open-lbl">${t("gen_view_details")} →</span>
            </div>
          </button>`;
      }
      html += `</div>`;
    }

    html += `</div>`;
  }

  if (!html) {
    html = `<div class="glass-card" style="text-align:center;color:var(--text-muted);font-size:12.5px;">${t("gen_empty_branch")}</div>`;
  }

  wrap.innerHTML = html;
  wrap.querySelectorAll("[data-drill-addr]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const lvlNum = parseInt(btn.dataset.drillLvl || "0", 10) || 0;
      openGenMemberModal(btn.dataset.drillAddr, lvlNum);
    });
  });
}

// =========================================================================
// CONTEXTUAL COLLAPSIBLE HISTORIES ENGINE
// (Direct Income, Direct IDs, Royalty, Withdrawals, Re-Topup, ID-to-ID Transfer)
// =========================================================================
function recordLocalTxLog(kind, addr, entry) {
  if (!addr) return;
  const k = `poltitan_hist_v2_${POLTITAN_CONFIG.CONTRACT_ADDRESS.toLowerCase()}_${kind}_${addr.toLowerCase()}`;
  try {
    const arr = JSON.parse(localStorage.getItem(k) || "[]");
    const list = Array.isArray(arr) ? arr : [];
    if (entry.txHash && list.some((x) => x.txHash && x.txHash.toLowerCase() === entry.txHash.toLowerCase())) {
      return;
    }
    list.unshift(entry);
    localStorage.setItem(k, JSON.stringify(list.slice(0, 100)));
  } catch {}
}

function getLocalTxLog(kind, addr) {
  if (!addr) return [];
  const k = `poltitan_hist_v2_${POLTITAN_CONFIG.CONTRACT_ADDRESS.toLowerCase()}_${kind}_${addr.toLowerCase()}`;
  try {
    const arr = JSON.parse(localStorage.getItem(k) || "[]");
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function syncRoyaltyLog(targetAddr, pendingRoyaltyWei) {
  if (!targetAddr) return;
  const royNum = Number(ethers.formatEther(pendingRoyaltyWei || 0n));
  const list = getLocalTxLog("royalty", targetAddr);
  const lastRecorded = list.length > 0 ? Number(list[0].totalPol || 0) : 0;
  if (royNum > 0 && royNum > lastRecorded + 0.000001) {
    const delta = royNum - lastRecorded;
    recordLocalTxLog("royalty", targetAddr, {
      ts: Math.floor(Date.now() / 1000),
      type: "Royalty Credit",
      amountPol: delta.toFixed(4),
      totalPol: royNum.toFixed(4),
      txHash: null
    });
  }
}


function syncRepurchaseCreditLog(targetAddr, repWei) {
  if (!targetAddr) return;
  const key = targetAddr.toLowerCase();
  const curPol = Number(ethers.formatEther(repWei || 0n));
  const trackKey = `poltitan_last_rep_bal_${key}`;
  try {
    const prevRaw = localStorage.getItem(trackKey);
    const prevPol = prevRaw !== null ? Number(prevRaw) : null;
    if (prevPol !== null && curPol > prevPol + 0.000001) {
      const delta = curPol - prevPol;
      recordLocalTxLog("repcredit", targetAddr, {
        ts: Math.floor(Date.now() / 1000),
        type: "Repurchase Credit",
        sign: "+",
        amountPol: delta.toFixed(4),
        txHash: null
      });
    } else if (prevPol === null && curPol > 0) {
      recordLocalTxLog("repcredit", targetAddr, {
        ts: Math.floor(Date.now() / 1000),
        type: "Current Balance",
        sign: "+",
        amountPol: curPol.toFixed(4),
        txHash: null
      });
    }
    localStorage.setItem(trackKey, String(curPol));
  } catch {}
}

function toggleHistoryAccordion(key, btnEl) {
  const wrap = $(`histBodyWrap_${key}`);
  if (!wrap) return;
  const willOpen = wrap.classList.contains("hidden");
  wrap.classList.toggle("hidden", !willOpen);
  btnEl.classList.toggle("open", willOpen);
  if (willOpen && state.userAddress) {
    if (state.histLoadedFor !== state.userAddress.toLowerCase()) {
      loadAllAccountHistories(state.userAddress, false);
    } else {
      renderAllHistoryTables();
    }
  }
}

async function fetchBlockscoutList(action, addr, sort = "desc", offset = 100) {
  try {
    const url = `https://polygon.blockscout.com/api?module=account&action=${action}&address=${addr.toLowerCase()}&startblock=0&endblock=99999999&page=1&offset=${offset}&sort=${sort}`;
    const data = await fetchJsonWithTimeout(url, 8000);
    if (data && data.status === "1" && Array.isArray(data.result)) {
      return data.result;
    }
  } catch {}
  return [];
}

async function fetchBlockscoutV2Txs(addr) {
  try {
    const data = await fetchJsonWithTimeout(`https://polygon.blockscout.com/api/v2/addresses/${addr.toLowerCase()}/transactions`, 8000);
    if (data && Array.isArray(data.items)) {
      return data.items.map((item) => ({
        hash: item.hash || "",
        blockNumber: String(item.block_number || item.block || "0"),
        to: (item.to && item.to.hash) ? item.to.hash : "",
        from: (item.from && item.from.hash) ? item.from.hash : "",
        input: item.raw_input || "",
        value: item.value || "0",
        isError: (item.status === "error" || item.result === "revert") ? "1" : "0",
        timeStamp: item.timestamp ? String(Math.floor(Date.parse(item.timestamp) / 1000)) : "0"
      }));
    }
  } catch {}
  return [];
}

async function fetchBlockscoutV2InternalTxs(addr) {
  try {
    const data = await fetchJsonWithTimeout(`https://polygon.blockscout.com/api/v2/addresses/${addr.toLowerCase()}/internal-transactions`, 8000);
    if (data && Array.isArray(data.items)) {
      return data.items.map((item) => ({
        hash: item.transaction_hash || item.hash || "",
        to: (item.to && item.to.hash) ? item.to.hash : "",
        from: (item.from && item.from.hash) ? item.from.hash : "",
        value: item.value || "0",
        isError: item.success === false ? "1" : "0",
        timeStamp: item.timestamp ? String(Math.floor(Date.parse(item.timestamp) / 1000)) : "0"
      }));
    }
  } catch {}
  return [];
}

async function fetchTxInternalTransferToUser(txHash, contractLower, userLower) {
  if (!txHash) return 0n;
  try {
    const data = await fetchJsonWithTimeout(`https://polygon.blockscout.com/api/v2/transactions/${txHash}/internal-transactions`, 8000);
    if (data && Array.isArray(data.items)) {
      let sumWei = 0n;
      for (const itx of data.items) {
        if (itx.success === false) continue;
        const f = (itx.from && itx.from.hash ? itx.from.hash : "").toLowerCase();
        const toAddr = (itx.to && itx.to.hash ? itx.to.hash : "").toLowerCase();
        if (f === contractLower && toAddr === userLower && itx.value) {
          sumWei += BigInt(itx.value);
        }
      }
      if (sumWei > 0n) return sumWei;
    }
  } catch {}
  try {
    const data = await fetchJsonWithTimeout(`https://polygon.blockscout.com/api?module=account&action=txlistinternal&txhash=${txHash}`, 8000);
    if (data && data.status === "1" && Array.isArray(data.result)) {
      let sumWei = 0n;
      for (const itx of data.result) {
        if (itx.isError === "1") continue;
        if ((itx.to || "").toLowerCase() === userLower && itx.value) {
          sumWei += BigInt(itx.value);
        }
      }
      return sumWei;
    }
  } catch {}
  return 0n;
}

function extractNetWithdrawPolFromReceipt(receipt, contractLower) {
  if (!receipt || !Array.isArray(receipt.logs)) return 0n;
  const MIN_WEI = 100000000000000n;       // 0.0001 POL
  const MAX_WEI = 10000000000000000000000000n; // 10,000,000 POL
  let bestFallback = 0n;

  for (const lg of receipt.logs) {
    if (!lg || (lg.address || "").toLowerCase() !== contractLower) continue;
    const raw = (lg.data || "").replace(/^0x/, "");
    if (raw.length < 64) continue;
    const words = [];
    for (let i = 0; i + 64 <= raw.length; i += 64) {
      try {
        const v = BigInt("0x" + raw.slice(i, i + 64));
        if (v >= MIN_WEI && v <= MAX_WEI) words.push(v);
      } catch {}
    }
    // Check exact 70% net-to-gross relationship (withdraw 70/10/10/10 split)
    for (let a = 0; a < words.length; a++) {
      for (let b = 0; b < words.length; b++) {
        if (a === b) continue;
        const gross = words[a];
        const net = words[b];
        if (gross > net) {
          const diff = net * 10n > gross * 7n ? (net * 10n - gross * 7n) : (gross * 7n - net * 10n);
          if (diff <= 1000n) {
            return net;
          }
        }
      }
    }
    if (words.length > 0 && bestFallback === 0n) {
      bestFallback = words[0];
    }
  }
  return bestFallback;
}

async function fetchRecentUserTxsViaRpc(targetAddr) {
  if (!state.readProvider || !targetAddr) return { txs: [], withdrawNetByHash: new Map() };
  const userLower = targetAddr.toLowerCase();
  const contractLower = POLTITAN_CONFIG.CONTRACT_ADDRESS.toLowerCase();
  const paddedUser = "0x000000000000000000000000" + userLower.slice(2);
  const withdrawNetByHash = new Map();

  try {
    const latestBlk = await withTimeout(state.readProvider.getBlock("latest"), 5000).catch(() => null);
    if (!latestBlk || !latestBlk.number) return { txs: [], withdrawNetByHash };
    const latestNum = Number(latestBlk.number);
    const fromBlock = Math.max(1, latestNum - 45000); // ~24 hours of Polygon blocks

    const logs = await fetchLogsChunkedViaRpc(fromBlock, latestNum, [null, paddedUser]);
    if (!logs || logs.length === 0) return { txs: [], withdrawNetByHash };

    const hashToBlock = new Map();
    for (const lg of logs) {
      if (!lg || !lg.transactionHash) continue;
      const hk = lg.transactionHash.toLowerCase();
      if (!hashToBlock.has(hk)) {
        hashToBlock.set(hk, { hash: lg.transactionHash, blockNumber: Number(lg.blockNumber || 0) });
      }
    }

    const entries = Array.from(hashToBlock.values()).slice(-25).reverse();
    const blockTsMap = new Map();
    const uniqueBlocks = Array.from(new Set(entries.map((e) => e.blockNumber).filter((b) => b > 0)));
    for (let i = 0; i < uniqueBlocks.length; i += 6) {
      const slice = uniqueBlocks.slice(i, i + 6);
      const blks = await Promise.all(
        slice.map((bn) => withTimeout(state.readProvider.getBlock(bn), 5000).catch(() => null))
      );
      for (const b of blks) {
        if (b && b.number) blockTsMap.set(Number(b.number), Number(b.timestamp || 0));
      }
    }

    const selWithdraw = ethers.id("withdraw()").slice(0, 10).toLowerCase();
    const selClaimFailed = ethers.id("claimFailedTransfer()").slice(0, 10).toLowerCase();
    const txs = [];

    for (let i = 0; i < entries.length; i += 5) {
      const slice = entries.slice(i, i + 5);
      const resArr = await Promise.all(
        slice.map(async (e) => {
          const tx = await withTimeout(state.readProvider.getTransaction(e.hash), 5000).catch(() => null);
          if (!tx || !tx.to || tx.to.toLowerCase() !== contractLower) return null;
          if ((tx.from || "").toLowerCase() !== userLower) return null;
          const inp = (tx.data || "").toLowerCase();
          if (inp.startsWith(selWithdraw) || inp.startsWith(selClaimFailed)) {
            const rec = await withTimeout(state.readProvider.getTransactionReceipt(e.hash), 5000).catch(() => null);
            const netWei = extractNetWithdrawPolFromReceipt(rec, contractLower);
            if (netWei > 0n) withdrawNetByHash.set(tx.hash.toLowerCase(), netWei);
          }
          return {
            hash: tx.hash,
            from: tx.from || "",
            to: tx.to || "",
            input: tx.data || "",
            value: tx.value !== undefined ? tx.value.toString() : "0",
            isError: "0",
            timeStamp: String(blockTsMap.get(e.blockNumber) || 0),
            blockNumber: String(e.blockNumber || 0)
          };
        })
      );
      for (const tObj of resArr) {
        if (tObj) txs.push(tObj);
      }
    }

    return { txs, withdrawNetByHash };
  } catch {
    return { txs: [], withdrawNetByHash };
  }
}

async function loadAllAccountHistories(targetAddr, forceReload = false) {
  if (!targetAddr || !state.readContract || state.histLoading) return;
  if (!forceReload && state.histLoadedFor === targetAddr.toLowerCase()) return;

  state.histLoading = true;
  const userLower = targetAddr.toLowerCase();
  const contractLower = POLTITAN_CONFIG.CONTRACT_ADDRESS.toLowerCase();
  const iface = new ethers.Interface(POLTITAN_ABI);

  const selWithdraw = ethers.id("withdraw()").slice(0, 10).toLowerCase();
  const selClaimFailed = ethers.id("claimFailedTransfer()").slice(0, 10).toLowerCase();
  const selClaimNft = ethers.id("claimNftFund()").slice(0, 10).toLowerCase();
  const selRetopup = ethers.id("retopup(uint256,uint256)").slice(0, 10).toLowerCase();
  const selTransferRep = ethers.id("transferRepurchase(address,uint256)").slice(0, 10).toLowerCase();
  const selTransferRepUser = ethers.id("transferRepurchaseByUsername(string,uint256)").slice(0, 10).toLowerCase();

  try {
    const [directAddrs, v1Txs, v2Txs, v1Int, v2Int] = await Promise.all([
      state.readContract.getDirectReferrals(targetAddr).catch(() => []),
      fetchBlockscoutList("txlist", targetAddr, "desc", 100),
      fetchBlockscoutV2Txs(targetAddr),
      fetchBlockscoutList("txlistinternal", targetAddr, "desc", 100),
      fetchBlockscoutV2InternalTxs(targetAddr)
    ]);

    // Direct Polygon RPC fallback when Blockscout returns empty or lags on mobile
    let rpcUserTxs = [];
    let rpcWithdrawNetMap = new Map();
    if (v1Txs.length === 0 && v2Txs.length === 0) {
      const rpcPack = await fetchRecentUserTxsViaRpc(targetAddr);
      rpcUserTxs = rpcPack.txs || [];
      rpcWithdrawNetMap = rpcPack.withdrawNetByHash || new Map();
    }

    // Merge & deduplicate normal transactions (Blockscout v2 + v1 + Direct RPC)
    const txMap = new Map();
    for (const tx of [...rpcUserTxs, ...v2Txs, ...v1Txs]) {
      if (!tx || !tx.hash) continue;
      const hk = tx.hash.toLowerCase();
      if (!txMap.has(hk) || (!txMap.get(hk).input && tx.input)) {
        txMap.set(hk, tx);
      }
    }
    const normalTxs = Array.from(txMap.values()).sort(
      (a, b) => (parseInt(b.timeStamp, 10) || 0) - (parseInt(a.timeStamp, 10) || 0)
    );

    // Merge & deduplicate internal transactions (Blockscout v2 + v1)
    const internalSumByHash = new Map();
    const internalEntries = [];
    const seenIntKey = new Set();
    for (const itx of [...v2Int, ...v1Int]) {
      if (!itx || itx.isError === "1") continue;
      if ((itx.from || "").toLowerCase() !== contractLower) continue;
      if ((itx.to || "").toLowerCase() !== userLower) continue;
      const valWei = BigInt(itx.value || "0");
      if (valWei <= 0n) continue;
      const h = (itx.hash || "").toLowerCase();
      const dedupKey = `${h}|${valWei.toString()}`;
      if (seenIntKey.has(dedupKey)) continue;
      seenIntKey.add(dedupKey);
      internalSumByHash.set(h, (internalSumByHash.get(h) || 0n) + valWei);
      internalEntries.push({
        hash: itx.hash,
        ts: parseInt(itx.timeStamp, 10) || 0,
        valWei
      });
    }

    const localWithdraws = getLocalTxLog("withdraw", targetAddr);
    const localWMap = new Map();
    for (const lw of localWithdraws) {
      if (lw && lw.txHash) localWMap.set(lw.txHash.toLowerCase(), lw);
    }

    const withdrawals = [];
    const retopups = [];
    const transfers = [];
    const ownClaimTxHashes = new Set();

    for (const tx of normalTxs) {
      if (tx.isError === "1") continue;
      if ((tx.to || "").toLowerCase() !== contractLower) continue;
      const inp = (tx.input || "").toLowerCase();
      const hLower = (tx.hash || "").toLowerCase();
      const ts = parseInt(tx.timeStamp, 10) || 0;

      if (inp.startsWith(selWithdraw) || inp.startsWith(selClaimFailed)) {
        ownClaimTxHashes.add(hLower);
        let receivedWei = internalSumByHash.get(hLower) || rpcWithdrawNetMap.get(hLower) || 0n;
        if (receivedWei === 0n) {
          receivedWei = await fetchTxInternalTransferToUser(tx.hash, contractLower, userLower);
          if (receivedWei > 0n) internalSumByHash.set(hLower, receivedWei);
        }
        if (receivedWei === 0n && state.readProvider) {
          try {
            const rec = await withTimeout(state.readProvider.getTransactionReceipt(tx.hash), 5000).catch(() => null);
            const recWei = extractNetWithdrawPolFromReceipt(rec, contractLower);
            if (recWei > 0n) receivedWei = recWei;
          } catch {}
        }
        let amtStr = Number(ethers.formatEther(receivedWei)).toFixed(4);
        if (receivedWei === 0n && localWMap.has(hLower) && Number(localWMap.get(hLower).amountPol) > 0) {
          amtStr = Number(localWMap.get(hLower).amountPol).toFixed(4);
        }
        withdrawals.push({
          ts,
          type: inp.startsWith(selWithdraw) ? "Withdraw" : "Failed Transfer Claim",
          amountPol: amtStr,
          txHash: tx.hash,
          onChainNew: inp.startsWith(selWithdraw)
        });
      } else if (inp.startsWith(selClaimNft)) {
        ownClaimTxHashes.add(hLower);
      } else if (inp.startsWith(selRetopup)) {
        let totalPol = Number(ethers.formatEther(BigInt(tx.value || "0")));
        let repPol = 0;
        let freshPol = totalPol;
        try {
          const parsed = iface.parseTransaction({ data: tx.input, value: tx.value });
          if (parsed && parsed.args && parsed.args.length >= 2) {
            totalPol = Number(ethers.formatEther(parsed.args[0]));
            repPol = Number(ethers.formatEther(parsed.args[1]));
            freshPol = Math.max(0, totalPol - repPol);
          }
        } catch {}
        retopups.push({
          ts,
          totalPol: totalPol.toFixed(4),
          repPol: repPol.toFixed(4),
          freshPol: freshPol.toFixed(4),
          txHash: tx.hash
        });
      } else if (inp.startsWith(selTransferRep) || inp.startsWith(selTransferRepUser)) {
        let recipientStr = "Member";
        let amtPol = "0.0000";
        try {
          const parsed = iface.parseTransaction({ data: tx.input, value: tx.value });
          if (parsed && parsed.args && parsed.args.length >= 2) {
            const rawTo = String(parsed.args[0]);
            recipientStr = rawTo.startsWith("0x") ? shortAddr(rawTo) : rawTo;
            amtPol = Number(ethers.formatEther(parsed.args[1])).toFixed(4);
          }
        } catch {}
        transfers.push({
          ts,
          recipient: recipientStr,
          amountPol: amtPol,
          txHash: tx.hash
        });
      }
    }

    // Merge instant local logs
    for (const locW of getLocalTxLog("withdraw", targetAddr)) {
      const exists = locW.txHash && withdrawals.some((w) => w.txHash && w.txHash.toLowerCase() === locW.txHash.toLowerCase());
      if (!exists) withdrawals.unshift(locW);
    }
    for (const locR of getLocalTxLog("retopup", targetAddr)) {
      const exists = locR.txHash && retopups.some((r) => r.txHash && r.txHash.toLowerCase() === locR.txHash.toLowerCase());
      if (!exists) retopups.unshift(locR);
    }
    for (const locT of getLocalTxLog("transfer", targetAddr)) {
      const exists = locT.txHash && transfers.some((x) => x.txHash && x.txHash.toLowerCase() === locT.txHash.toLowerCase());
      if (!exists) transfers.unshift(locT);
    }

    const directIds = [];
    const directJoinByHash = new Map();
    const BATCH = 5;
    for (let i = 0; i < directAddrs.length; i += BATCH) {
      const slice = directAddrs.slice(i, i + BATCH);
      const batchRes = await Promise.all(
        slice.map(async (dAddr) => {
          const [dash, dTxs] = await Promise.all([
            state.viewerContract.getUserDirectDashboard(dAddr).catch(() => null),
            fetchBlockscoutList("txlist", dAddr, "asc", 25)
          ]);
          let joinTs = 0;
          let joinHash = null;
          for (const dtx of dTxs) {
            if (dtx.isError === "1") continue;
            if ((dtx.to || "").toLowerCase() === contractLower) {
              joinTs = parseInt(dtx.timeStamp, 10) || 0;
              joinHash = dtx.hash;
              break;
            }
          }
          const hasU = dash && dash.username && dash.username.length > 0;
          const label = hasU ? dash.username : shortAddr(dAddr);
          if (joinHash) directJoinByHash.set(joinHash.toLowerCase(), label);
          return {
            addr: dAddr,
            label,
            isActive: dash ? Boolean(dash.isActive) : false,
            directCount: dash ? Number(dash.directCount || 0) : 0,
            maxCapPol: dash ? fmtPol(dash.maxCap, 2) : "0",
            joinTs,
            joinHash
          };
        })
      );
      directIds.push(...batchRes);
    }
    directIds.sort((a, b) => (b.joinTs || 0) - (a.joinTs || 0));

    const directIncome = [];
    const seenDirectIncHashes = new Set();
    for (const item of internalEntries) {
      const hLower = (item.hash || "").toLowerCase();
      if (ownClaimTxHashes.has(hLower) || seenDirectIncHashes.has(hLower)) continue;
      seenDirectIncHashes.add(hLower);
      const sumWei = internalSumByHash.get(hLower) || item.valWei;
      const fromLabel = directJoinByHash.get(hLower) || "Direct Sponsor Bonus";
      directIncome.push({
        ts: item.ts,
        source: fromLabel,
        amountPol: Number(ethers.formatEther(sumWei)).toFixed(4),
        txHash: item.hash
      });
    }
    if (directIncome.length === 0 && directIds.length > 0) {
      for (const did of directIds) {
        directIncome.push({
          ts: did.joinTs,
          source: `${did.label} (Direct Join)`,
          amountPol: "Credited",
          txHash: did.joinHash
        });
      }
    }
    directIncome.sort((a, b) => (b.ts || 0) - (a.ts || 0));

    const royalty = getLocalTxLog("royalty", targetAddr);

    // Build unified Repurchase Fund History (Credits + Used in Re-Topup + ID-to-ID Transfers)
    const repurchaseLog = [];
    for (const c of getLocalTxLog("repcredit", targetAddr)) {
      repurchaseLog.push({
        ts: c.ts,
        type: c.type || "Repurchase Credit",
        sign: "+",
        amountPol: c.amountPol,
        txHash: c.txHash || null
      });
    }
    for (const rt of retopups) {
      const usedRep = Number(rt.repPol || 0);
      if (usedRep > 0) {
        repurchaseLog.push({
          ts: rt.ts,
          type: "Used in Re-Topup",
          sign: "-",
          amountPol: usedRep.toFixed(4),
          txHash: rt.txHash
        });
      }
    }
    for (const tr of transfers) {
      repurchaseLog.push({
        ts: tr.ts,
        type: `Sent → ${tr.recipient}`,
        sign: "-",
        amountPol: tr.amountPol,
        txHash: tr.txHash
      });
    }
    repurchaseLog.sort((a, b) => (b.ts || 0) - (a.ts || 0));

    state.histData = { directIncome, directIds, withdrawals, retopups, transfers, royalty, repurchaseLog };
    state.histLoadedFor = userLower;
    if (!isNewContractPrePayment() && withdrawals.some((w) => w && w.type === "Withdraw" && w.onChainNew === true)) {
      markNewContractWithdrawCleared(targetAddr);
      if (state.dashboard && state.userAddress && state.userAddress.toLowerCase() === userLower) {
        const effNow = getEffectivePendingAndWithdraw(targetAddr, state.dashboard);
        if ($("uWithdrawableGross")) $("uWithdrawableGross").textContent = `${fmtPol(effNow.gross)} POL`;
        if ($("uNetWithdraw")) $("uNetWithdraw").textContent = `${fmtPol(effNow.net)} POL`;
        if ($("uPendingDaily")) $("uPendingDaily").textContent = `${fmtPol(effNow.pendingDaily)} POL`;
        if ($("wPendingDaily")) $("wPendingDaily").textContent = `${fmtPol(effNow.pendingDaily)} POL`;
        if ($("wGross")) $("wGross").textContent = `${fmtPol(effNow.gross)} POL`;
        if ($("wNet")) $("wNet").textContent = `${fmtPol(effNow.net)} POL`;
        if ($("withdrawBtn")) $("withdrawBtn").disabled = effNow.gross === 0n;
      }
    }
    renderAllHistoryTables();
  } catch (err) {
    console.error("loadAllAccountHistories error:", err);
  } finally {
    state.histLoading = false;
  }
}

function renderAllHistoryTables() {
  const { directIncome, directIds, withdrawals, retopups, transfers, royalty, repurchaseLog = [] } = state.histData;

  // 1. Direct Income History
  let sumDirInc = 0;
  for (const r of directIncome) {
    const n = Number(r.amountPol);
    if (Number.isFinite(n)) sumDirInc += n;
  }
  $("histTotalDirectIncPol").textContent = `${sumDirInc.toFixed(4)} POL`;
  $("histDirectIncCount").textContent = directIncome.length.toString();
  const incBody = $("histDirectIncBody");
  if (directIncome.length === 0) {
    incBody.innerHTML = `<tr><td colspan="4" class="empty-cell">${t("hist_empty_direct_inc")}</td></tr>`;
  } else {
    incBody.innerHTML = directIncome.map((r) => {
      const amtStr = Number.isFinite(Number(r.amountPol)) ? `+${r.amountPol} POL` : r.amountPol;
      const hClean = safeTxHash(r.txHash);
      const txHtml = hClean
        ? `<a href="${POLTITAN_CONFIG.EXPLORER_URL}/tx/${hClean}" target="_blank" rel="noopener noreferrer" style="color:var(--cyan);font-weight:700;">Scan ↗</a>`
        : "--";
      return `
        <tr>
          <td style="font-size:11px;">${escapeHtml(fmtDateTime(r.ts))}</td>
          <td style="font-weight:600;">${escapeHtml(r.source)}</td>
          <td class="txt-emerald" style="font-weight:700;">${escapeHtml(amtStr)}</td>
          <td>${txHtml}</td>
        </tr>`;
    }).join("");
  }

  // 2. Direct IDs History
  const activeDirectsCnt = directIds.filter((d) => d.isActive).length;
  $("histTotalDirectIds").textContent = directIds.length.toString();
  $("histActiveDirectIds").textContent = activeDirectsCnt.toString();
  const idBody = $("histDirectIdsBody");
  if (directIds.length === 0) {
    idBody.innerHTML = `<tr><td colspan="4" class="empty-cell">${t("hist_empty_direct_ids")}</td></tr>`;
  } else {
    idBody.innerHTML = directIds.map((d) => {
      const badge = d.isActive
        ? `<span class="status-badge badge-green">${t("status_active")}</span>`
        : `<span class="status-badge badge-gold">${t("status_inactive")}</span>`;
      return `
        <tr>
          <td>
            <div class="user-cell-id">${escapeHtml(d.label)}</div>
            <div class="user-cell-addr">${escapeHtml(shortAddr(d.addr))}</div>
          </td>
          <td>${badge}</td>
          <td style="font-weight:700;">${d.maxCapPol} POL</td>
          <td style="font-size:11px;">${fmtDateTime(d.joinTs)}</td>
        </tr>`;
    }).join("");
  }

  // 3. Withdrawals History
  let sumWd = 0;
  for (const w of withdrawals) {
    const n = Number(w.amountPol);
    if (Number.isFinite(n)) sumWd += n;
  }
  $("histTotalWithdrawnPol").textContent = `${sumWd.toFixed(4)} POL`;
  $("histWithdrawCount").textContent = withdrawals.length.toString();
  const wdBody = $("histWithdrawBody");
  if (withdrawals.length === 0) {
    wdBody.innerHTML = `<tr><td colspan="4" class="empty-cell">${t("hist_empty_withdraw")}</td></tr>`;
  } else {
    wdBody.innerHTML = withdrawals.map((w) => {
      const hClean = safeTxHash(w.txHash);
      const txHtml = hClean
        ? `<a href="${POLTITAN_CONFIG.EXPLORER_URL}/tx/${hClean}" target="_blank" rel="noopener noreferrer" style="color:var(--cyan);font-weight:700;">Scan ↗</a>`
        : "--";
      return `
        <tr>
          <td style="font-size:11px;">${escapeHtml(fmtDateTime(w.ts))}</td>
          <td><span class="mini-badge">${escapeHtml(w.type)}</span></td>
          <td class="txt-emerald" style="font-weight:700;">${escapeHtml(w.amountPol)} POL</td>
          <td>${txHtml}</td>
        </tr>`;
    }).join("");
  }

  // 4. Re-Topup History
  let sumRt = 0;
  for (const r of retopups) {
    const n = Number(r.totalPol);
    if (Number.isFinite(n)) sumRt += n;
  }
  $("histTotalRetopupPol").textContent = `${sumRt.toFixed(4)} POL`;
  $("histRetopupCount").textContent = retopups.length.toString();
  const rtBody = $("histRetopupBody");
  if (retopups.length === 0) {
    rtBody.innerHTML = `<tr><td colspan="4" class="empty-cell">${t("hist_empty_retopup")}</td></tr>`;
  } else {
    rtBody.innerHTML = retopups.map((r) => {
      const hClean = safeTxHash(r.txHash);
      const txHtml = hClean
        ? `<a href="${POLTITAN_CONFIG.EXPLORER_URL}/tx/${hClean}" target="_blank" rel="noopener noreferrer" style="color:var(--cyan);font-weight:700;">Scan ↗</a>`
        : "--";
      return `
        <tr>
          <td style="font-size:11px;">${escapeHtml(fmtDateTime(r.ts))}</td>
          <td class="txt-cyan" style="font-weight:700;">${escapeHtml(r.totalPol)} POL</td>
          <td style="font-size:11px;">${escapeHtml(r.repPol)} / ${escapeHtml(r.freshPol)}</td>
          <td>${txHtml}</td>
        </tr>`;
    }).join("");
  }

  // 5. ID-to-ID Repurchase Fund Transfer History
  let sumTr = 0;
  for (const tr of transfers) {
    const n = Number(tr.amountPol);
    if (Number.isFinite(n)) sumTr += n;
  }
  $("histTotalTransferPol").textContent = `${sumTr.toFixed(4)} POL`;
  $("histTransferCount").textContent = transfers.length.toString();
  if ($("repTotalSentMirror")) $("repTotalSentMirror").textContent = `${sumTr.toFixed(4)} POL`;
  const trBody = $("histTransferBody");
  if (transfers.length === 0) {
    trBody.innerHTML = `<tr><td colspan="4" class="empty-cell">${t("hist_empty_transfer")}</td></tr>`;
  } else {
    trBody.innerHTML = transfers.map((tr) => {
      const hClean = safeTxHash(tr.txHash);
      const txHtml = hClean
        ? `<a href="${POLTITAN_CONFIG.EXPLORER_URL}/tx/${hClean}" target="_blank" rel="noopener noreferrer" style="color:var(--cyan);font-weight:700;">Scan ↗</a>`
        : "--";
      return `
        <tr>
          <td style="font-size:11px;">${escapeHtml(fmtDateTime(tr.ts))}</td>
          <td style="font-weight:700;color:var(--cyan);">${escapeHtml(tr.recipient)}</td>
          <td class="txt-emerald" style="font-weight:700;">${escapeHtml(tr.amountPol)} POL</td>
          <td>${txHtml}</td>
        </tr>`;
    }).join("");
  }

  // 5B. Repurchase Fund History & Used-in-ReTopup Total
  let sumRepUsedInRt = 0;
  for (const r of retopups) {
    const n = Number(r.repPol);
    if (Number.isFinite(n)) sumRepUsedInRt += n;
  }
  if ($("repTotalUsedRetopup")) $("repTotalUsedRetopup").textContent = `${sumRepUsedInRt.toFixed(4)} POL`;
  const curRepAvailStr = state.dashboard ? `${fmtPol(state.dashboard.repurchaseBalance, 4)} POL` : "0 POL";
  if ($("histRepAvailPol")) $("histRepAvailPol").textContent = curRepAvailStr;
  if ($("histRepLogCount")) $("histRepLogCount").textContent = repurchaseLog.length.toString();
  const repLogBody = $("histRepLogBody");
  if (repLogBody) {
    if (repurchaseLog.length === 0) {
      repLogBody.innerHTML = `<tr><td colspan="4" class="empty-cell">${t("hist_empty_repurchase")}</td></tr>`;
    } else {
      repLogBody.innerHTML = repurchaseLog.map((item) => {
        const cls = item.sign === "+" ? "txt-emerald" : "txt-cyan";
        const hClean = safeTxHash(item.txHash);
        const txHtml = hClean
          ? `<a href="${POLTITAN_CONFIG.EXPLORER_URL}/tx/${hClean}" target="_blank" rel="noopener noreferrer" style="color:var(--cyan);font-weight:700;">Scan ↗</a>`
          : "--";
        return `
          <tr>
            <td style="font-size:11px;">${escapeHtml(fmtDateTime(item.ts))}</td>
            <td><span class="mini-badge">${escapeHtml(item.type)}</span></td>
            <td class="${cls}" style="font-weight:700;">${escapeHtml(item.sign)}${escapeHtml(item.amountPol)} POL</td>
            <td>${txHtml}</td>
          </tr>`;
      }).join("");
    }
  }

  // 6. Royalty Income History
  const curRoy = state.dashboard ? `${fmtPol(state.dashboard.pendingRoyalty)} POL` : "0 POL";
  $("histTotalRoyaltyPol").textContent = curRoy;
  $("histRoyaltyCount").textContent = royalty.length.toString();
  const royBody = $("histRoyaltyBody");
  if (royalty.length === 0) {
    royBody.innerHTML = `<tr><td colspan="4" class="empty-cell">${t("hist_empty_royalty")}</td></tr>`;
  } else {
    royBody.innerHTML = royalty.map((r) => {
      const hClean = safeTxHash(r.txHash);
      const txHtml = hClean
        ? `<a href="${POLTITAN_CONFIG.EXPLORER_URL}/tx/${hClean}" target="_blank" rel="noopener noreferrer" style="color:var(--cyan);font-weight:700;">Scan ↗</a>`
        : "--";
      return `
        <tr>
          <td style="font-size:11px;">${escapeHtml(fmtDateTime(r.ts))}</td>
          <td><span class="mini-badge">${escapeHtml(r.type)}</span></td>
          <td class="txt-emerald" style="font-weight:700;">+${escapeHtml(r.amountPol)} POL</td>
          <td>${txHtml}</td>
        </tr>`;
    }).join("");
  }
}

function syncRetopupCalculator(availRepOverride = null, autoFill = false) {
  const availRep = availRepOverride !== null
    ? availRepOverride
    : (state.dashboard ? Number(ethers.formatEther(state.dashboard.repurchaseBalance)) : 0);

  const totalAmt = Math.max(0, Number($("retopupTotalInput").value) || 0);
  const maxAllowedRep = Math.min(totalAmt, availRep);

  const slider = $("retopupSlider");
  slider.max = maxAllowedRep.toFixed(4);

  let useRep = Math.max(0, Number($("retopupUseRepInput").value) || 0);
  if (autoFill && !state.retopupUserTouched && maxAllowedRep > 0 && useRep === 0) {
    useRep = maxAllowedRep;
    $("retopupUseRepInput").value = Number(useRep.toFixed(4));
  } else if (useRep > maxAllowedRep) {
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
    const cr = await state.viewerContract.getCreatorRefillStatus();
    state.creatorStatus = cr;
    state.sweepCountdownSec = Number(cr.secondsUntilNextSweep || 0);

    $("crShortfall").textContent = `${fmtPol(cr.liveShortfallPol)} POL`;
    $("crAlertActive").textContent = cr.alertActive ? "YES (Action Needed)" : "No";
    $("crCashBal").textContent = `${fmtPol(cr.contractCashBalance)} POL`;
    $("crLiabilities").textContent = `${fmtPol(cr.totalTrackedLiabilities)} POL`;
    $("crDailyOutflow").textContent = `${fmtPol(cr.estimatedDailyOutflow)} POL`;
    $("crRunwayDays").textContent = BigInt(cr.estimatedRunwayDays || 0n) > 100000n ? "Unlimited" : `${cr.estimatedRunwayDays.toString()} days`;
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
async function waitForReceiptSafe(tx) {
  if (!tx || !tx.hash) return null;
  const hash = tx.hash;

  // Prefer reliable readProvider polling to avoid MetaMask Mobile "could not coalesce error"
  const providers = [];
  if (state.readProvider) providers.push(state.readProvider);
  if (state.browserProvider && state.browserProvider !== state.readProvider) {
    providers.push(state.browserProvider);
  }

  const startMs = Date.now();
  const TIMEOUT_MS = 95000;

  while (Date.now() - startMs < TIMEOUT_MS) {
    for (const p of providers) {
      try {
        const rec = await p.getTransactionReceipt(hash);
        if (rec && rec.blockNumber) {
          return rec;
        }
      } catch {}
    }
    await new Promise((r) => setTimeout(r, 1800));
  }

  // Final fallback via tx.wait()
  try {
    return await tx.wait(1);
  } catch {}
  return null;
}

async function sendRawEip1193Tx(eth, from, to, data, valueWei, gasLimit, gasPriceWei = null) {
  const txParams = {
    from,
    to,
    data,
    value: "0x" + BigInt(valueWei || 0n).toString(16),
    gas: "0x" + BigInt(gasLimit || 550000n).toString(16)
  };
  if (gasPriceWei && BigInt(gasPriceWei) > 0n) {
    txParams.gasPrice = "0x" + BigInt(gasPriceWei).toString(16);
  }
  const txHash = await eth.request({
    method: "eth_sendTransaction",
    params: [txParams]
  });
  if (!txHash || typeof txHash !== "string") {
    throw new Error("Wallet did not return a transaction hash.");
  }
  return {
    hash: txHash,
    wait: () => waitForReceiptSafe({ hash: txHash })
  };
}

async function getPolygonGasPriceWei() {
  if (!state.readProvider) return 45000000000n;
  try {
    const fd = await withTimeout(state.readProvider.getFeeData(), 5000);
    const base = fd && (fd.gasPrice || fd.maxFeePerGas) ? BigInt(fd.gasPrice || fd.maxFeePerGas) : 0n;
    if (base > 0n) {
      const bumped = (base * 125n) / 100n;
      return bumped > 35000000000n ? bumped : 35000000000n;
    }
  } catch {}
  return 45000000000n;
}

async function sendContractCall(methodName, args = [], valueWei = 0n, fallbackGas = 550000n) {
  const eth = getInjectedEthereum();
  if (!eth || !state.userAddress) {
    throw new Error(t("toast_connect_first"));
  }
  if (!state.readContract) {
    await initReadProvider();
  }

  const valBig = BigInt(valueWei || 0n);
  const iface = new ethers.Interface(POLTITAN_ABI);
  const data = iface.encodeFunctionData(methodName, args);

  // 1. Pre-check POL balance via reliable Polygon RPC (also populates Balance UI on SafePal)
  if (valBig > 0n) {
    const bal = await fetchWalletBalanceSafe(state.userAddress);
    if (bal !== null) {
      const balStr = `${fmtPol(bal, 3)} POL`;
      if ($("regWalletBal")) $("regWalletBal").textContent = balStr;
      if ($("walletBalChip")) $("walletBalChip").textContent = `Wallet: ${balStr}`;
      if (bal < valBig) {
        throw new Error(`Insufficient POL balance (${fmtPol(bal, 3)} POL). Required: ${fmtPol(valBig, 2)} POL + gas fee.`);
      }
    }
  }

  // 2. Estimate gas via reliable Polygon RPC (never crash on SafePal internal RPC!)
  let gasLimit = BigInt(fallbackGas || 550000n);
  if (state.readProvider) {
    try {
      const est = await withTimeout(state.readProvider.estimateGas({
        from: state.userAddress,
        to: POLTITAN_CONFIG.CONTRACT_ADDRESS,
        data,
        value: valBig
      }), 7000);
      if (est && est > 0n) {
        gasLimit = (est * 125n) / 100n;
        if (gasLimit < 120000n) gasLimit = 120000n;
      }
    } catch (estErr) {
      const rev = extractRevertReason(estErr);
      if (rev) throw new Error(rev);
    }
  }

  // 3. Universal Native EIP-1193 eth_sendTransaction FIRST (100% immune to Ethers v6 SafePal/Mobile coalesce errors!)
  try {
    return await sendRawEip1193Tx(eth, state.userAddress, POLTITAN_CONFIG.CONTRACT_ADDRESS, data, valBig, gasLimit);
  } catch (eipErr) {
    if (isUserRejection(eipErr)) throw eipErr;
    const rev = extractRevertReason(eipErr);
    if (rev) throw new Error(rev);

    // Retry with explicit Polygon legacy gasPrice (for wallets that require gasPrice in eth_sendTransaction)
    try {
      const gp = await getPolygonGasPriceWei();
      return await sendRawEip1193Tx(eth, state.userAddress, POLTITAN_CONFIG.CONTRACT_ADDRESS, data, valBig, gasLimit, gp);
    } catch (gpErr) {
      if (isUserRejection(gpErr)) throw gpErr;
      const rev2 = extractRevertReason(gpErr);
      if (rev2) throw new Error(rev2);

      // Final fallback via Ethers writeContract if available
      if (state.writeContract) {
        const overrides = { gasLimit };
        if (valBig > 0n) overrides.value = valBig;
        return await state.writeContract[methodName](...args, overrides);
      }
      throw gpErr;
    }
  }
}

async function sendTx(btnEl, labelPending, txFactory, successMsg, onConfirmed = null) {
  if (!assertContractIntegrity()) return false;
  if (!state.userAddress || (!state.writeContract && !getInjectedEthereum()) || state.chainId !== POLTITAN_CONFIG.CHAIN_ID) {
    showToast(t("toast_connect_first"), "warn");
    return false;
  }
  const origHtml = btnEl.innerHTML;
  btnEl.disabled = true;
  btnEl.textContent = labelPending;
  state.txInProgress = true;
  const preTxDay = state.currentUtcDay || Math.floor(Date.now() / 1000 / 86400);
  const preTxRate = Number(state.oneTitanPol || 0);
  const preTxPoolWei = state.overview ? BigInt(state.overview.dailyPoolBalance || 0n) : 0n;

  try {
    const tx = await txFactory();
    window.__lastTxHash = tx.hash;
    showToast("Transaction submitted! Waiting for confirmation...", "info", tx.hash);

    const receipt = await waitForReceiptSafe(tx);
    if (receipt && receipt.status === 0) {
      showToast("Transaction reverted on-chain. Please check your parameters.", "error", tx.hash);
      return false;
    }

    // Small settle delay so Polygon RPC nodes reflect the confirmed state immediately
    await new Promise((r) => setTimeout(r, 1200));

    if (typeof onConfirmed === "function") {
      try {
        await onConfirmed(tx.hash, receipt);
      } catch {}
    }

    // Preserve today's fixed 1 Titan rate immediately if this tx settled/updated today's Daily Pool
    if (preTxDay > 0 && preTxRate > 0 && state.readContract) {
      try {
        const [ovCheck, blkCheck] = await Promise.all([
          state.viewerContract.getContractOverview(),
          state.readProvider ? state.readProvider.getBlock("latest").catch(() => null) : Promise.resolve(null)
        ]);
        const postDay = (blkCheck && blkCheck.timestamp)
          ? Math.floor(Number(blkCheck.timestamp) / 86400)
          : Math.floor(Date.now() / 1000 / 86400);
        if (postDay === preTxDay && ovCheck && BigInt(ovCheck.dailyPoolBalance || 0n) !== preTxPoolWei) {
          saveLockedDailyRate(preTxDay, preTxRate, true, "pre-tx-lock");
          state.oneTitanPol = preTxRate;
          state.fixedTitanRateDay = preTxDay;
        }
      } catch {}
    }

    showToast(successMsg, "success", tx.hash);

    // Clear all caches and refresh EVERYTHING immediately (staying on current page)
    state.retopupUserTouched = false;
    state.treeLoadedFor = null;
    state.histLoadedFor = null;
    state.genCurrentRoot = null;
    state.joinDaysCache.clear();
    state.titanCycleCache.clear();
      state.memberDashCache.clear();
      state.memberTeamCache.clear();
      state.nftCreditsSyncedKey = "";

    await loadPublicOverview();
    if (state.userAddress) {
      await loadAccountDashboard(state.userAddress, false);
      await loadAllAccountHistories(state.userAddress, true);
      setTimeout(() => {
        if (state.userAddress) scanDailyLevelTree(state.userAddress, true);
      }, 600);
    }
    return true;
  } catch (err) {
    console.error("Tx error:", err);
    showToast(parseError(err), "error");
    return false;
  } finally {
    state.txInProgress = false;
    btnEl.disabled = false;
    btnEl.innerHTML = origHtml;
  }
}

function clearSponsorCheckUI() {
  const box = $("regSponsorStatusMsg");
  const inp = $("regSponsorInput");
  if (box) {
    box.className = "sponsor-check-box hidden";
    box.innerHTML = "";
  }
  if (inp) inp.classList.remove("is-valid-sponsor");
}

async function handleCheckSponsor(silent = false) {
  const inp = $("regSponsorInput");
  const box = $("regSponsorStatusMsg");
  const btn = $("checkSponsorBtn");
  if (!inp || !box) return false;

  const raw = (inp.value || "").trim().replace(/^#/, "");
  if (!raw) {
    clearSponsorCheckUI();
    if (!silent) {
      showToast(t("toast_sponsor_required"), "warn");
      inp.focus();
    }
    return false;
  }

  inp.classList.remove("is-valid-sponsor");
  box.className = "sponsor-check-box checking";
  box.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> <span>${escapeHtml(t("sponsor_checking"))}</span>`;
  if (btn) btn.disabled = true;

  try {
    if (!(await ensureEthersLoaded())) {
      box.className = "sponsor-check-box err";
      box.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i> <span>Web3 library failed to load. Please refresh.</span>`;
      return false;
    }
    if (!state.readContract) {
      const ok = await initReadProvider();
      if (!ok) {
        box.className = "sponsor-check-box err";
        box.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i> <span>${escapeHtml(t("rpc_offline"))}</span>`;
        return false;
      }
    }

    const sponsorAddr = await resolveUserIdentifier(raw);
    if (!sponsorAddr) {
      box.className = "sponsor-check-box err";
      box.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i> <span>${escapeHtml(t("sponsor_invalid"))}</span>`;
      return false;
    }

    const dash = await state.viewerContract.getUserDirectDashboard(sponsorAddr);
    if (!dash || BigInt(dash.userId || 0n) === 0n) {
      box.className = "sponsor-check-box err";
      box.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i> <span>${escapeHtml(t("sponsor_not_reg_wallet"))}</span>`;
      return false;
    }

    const hasUname = dash.username && dash.username.length > 0;
    const displayName = hasUname ? dash.username : shortAddr(sponsorAddr);
    const statusLbl = dash.isActive ? t("status_active") : t("status_inactive");

    inp.classList.add("is-valid-sponsor");
    box.className = "sponsor-check-box ok";
    box.innerHTML = `
      <i class="fa-solid fa-circle-check"></i>
      <div>
        <div>${escapeHtml(t("sponsor_verified"))}: <strong>${escapeHtml(displayName)}</strong></div>
        <span class="scb-meta">${escapeHtml(shortAddr(sponsorAddr))} • ${escapeHtml(statusLbl)}</span>
      </div>`;
    return true;
  } catch (err) {
    console.error("handleCheckSponsor error:", err);
    box.className = "sponsor-check-box err";
    box.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i> <span>${escapeHtml(parseError(err))}</span>`;
    return false;
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function handleRegister() {
  if (!(await ensureEthersLoaded())) {
    showToast("Web3 library failed to load. Please refresh.", "error");
    return;
  }
  if (!state.userAddress || (!state.writeContract && !getInjectedEthereum()) || state.chainId !== POLTITAN_CONFIG.CHAIN_ID) {
    const connected = await connectWallet(false, false);
    if (!connected) return;
  } else {
    updateWalletBalanceUI(state.userAddress);
  }

  try {
    const existing = await state.viewerContract.getUserDirectDashboard(state.userAddress);
    if (BigInt(existing.userId) > 0n) {
      showToast(t("toast_already_reg"), "info");
      await loadAccountDashboard(state.userAddress);
      return;
    }
  } catch {}

  const raw = ($("regSponsorInput").value || "").trim().replace(/^#/, "");
  if (!raw) {
    showToast(t("toast_sponsor_required"), "warn");
    if ($("regSponsorInput")) $("regSponsorInput").focus();
    return;
  }
  const valueWei = ethers.parseEther(POLTITAN_CONFIG.JOIN_AMOUNT_POL);

  if (raw.startsWith("0x") && ethers.isAddress(raw)) {
    await sendTx(
      $("registerBtn"),
      "Activating ID...",
      () => sendContractCall("register", [ethers.getAddress(raw)], valueWei, 650000n),
      "Welcome to POL-TITAN! Your ID is now active."
    );
  } else {
    const sponsorAddr = await resolveUserIdentifier(raw);
    if (sponsorAddr) {
      await sendTx(
        $("registerBtn"),
        "Activating ID...",
        () => sendContractCall("register", [sponsorAddr], valueWei, 650000n),
        "Welcome to POL-TITAN! Your ID is now active."
      );
    } else if (/^\d+$/.test(raw)) {
      showToast(t("toast_sponsor_not_found"), "error");
      return;
    } else {
      await sendTx(
        $("registerBtn"),
        "Activating ID...",
        () => sendContractCall("registerByUsername", [raw], valueWei, 650000n),
        "Welcome to POL-TITAN! Your ID is now active."
      );
    }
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
    () => sendContractCall("setManualUsername", [uname], 0n, 250000n),
    `Username "${uname}" saved permanently!`
  );
}

async function handleWithdraw() {
  // Capture exact pre-withdrawal amounts BEFORE sendTx refreshes dashboard to 0
  const effPre = state.dashboard && state.userAddress
    ? getEffectivePendingAndWithdraw(state.userAddress, state.dashboard)
    : { net: 0n, gross: 0n };
  const preNetPol = Number(ethers.formatEther(effPre.net || 0n)).toFixed(4);
  const preGrossPol = Number(ethers.formatEther(effPre.gross || 0n)).toFixed(4);

  await sendTx(
    $("withdrawBtn"),
    "Withdrawing...",
    () => sendContractCall("withdraw", [], 0n, 450000n),
    "Withdrawal confirmed! POL sent to your wallet.",
    async (txHash) => {
      markNewContractWithdrawCleared(state.userAddress);
      markLocalSyncOrWithdraw(state.userAddress);
      recordLocalTxLog("withdraw", state.userAddress, {
        ts: Math.floor(Date.now() / 1000),
        type: "Withdraw",
        amountPol: preNetPol,
        grossPol: preGrossPol,
        txHash: txHash || null
      });
    }
  );
}

async function handleClaimFailed() {
  const preFailedPol = state.dashboard
    ? Number(ethers.formatEther(state.dashboard.failedTransferBalance || 0n)).toFixed(4)
    : "0.0000";

  await sendTx(
    $("claimFailedBtn"),
    "Claiming...",
    () => sendContractCall("claimFailedTransfer", [], 0n, 250000n),
    "Failed transfer balance recovered to your wallet!",
    async (txHash) => {
      recordLocalTxLog("withdraw", state.userAddress, {
        ts: Math.floor(Date.now() / 1000),
        type: "Failed Transfer Claim",
        amountPol: preFailedPol,
        txHash: txHash || null
      });
    }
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
  if (totalNum % 100 !== 0) {
    showToast("Re-Topup amount must be in multiples of 100 POL (e.g. 200, 300, 400).", "warn");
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
    () => sendContractCall("retopup", [totalWei, useRepWei], freshWei, 550000n),
    "Re-Topup successful! Your 6x cap has been expanded.",
    async (txHash) => {
      if (state.userAddress) {
        recordLocalTxLog("retopup", state.userAddress, {
          ts: Math.floor(Date.now() / 1000),
          totalPol: Number(ethers.formatEther(totalWei)).toFixed(4),
          repPol: Number(ethers.formatEther(useRepWei)).toFixed(4),
          freshPol: Number(ethers.formatEther(freshWei)).toFixed(4),
          txHash: txHash || null
        });
      }
    }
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
  let recipientDisplay = target.startsWith("0x") ? shortAddr(target) : target;
  const logTransfer = async (txHash) => {
    if (state.userAddress) {
      recordLocalTxLog("transfer", state.userAddress, {
        ts: Math.floor(Date.now() / 1000),
        recipient: recipientDisplay,
        amountPol: Number(amtStr).toFixed(4),
        txHash: txHash || null
      });
    }
  };

  if (target.startsWith("0x") && ethers.isAddress(target)) {
    await sendTx(
      $("transferRepBtn"),
      "Sending...",
      () => sendContractCall("transferRepurchase", [ethers.getAddress(target), amtWei], 0n, 300000n),
      "Repurchase POL transferred successfully!",
      logTransfer
    );
  } else if (/^\d+$/.test(target)) {
    const resolvedAddr = await resolveUserIdentifier(target);
    if (!resolvedAddr) {
      showToast(t("toast_recipient_not_found"), "error");
      return;
    }
    recipientDisplay = shortAddr(resolvedAddr);
    await sendTx(
      $("transferRepBtn"),
      "Sending...",
      () => sendContractCall("transferRepurchase", [resolvedAddr, amtWei], 0n, 300000n),
      "Repurchase POL transferred successfully!",
      logTransfer
    );
  } else {
    await sendTx(
      $("transferRepBtn"),
      "Sending...",
      () => sendContractCall("transferRepurchaseByUsername", [target, amtWei], 0n, 320000n),
      "Repurchase POL transferred successfully!",
      logTransfer
    );
  }
}

function closeNftSaleConfirmModal() {
  const modal = $("nftSaleConfirmModal");
  if (modal) modal.classList.add("hidden");
}

function handleClaimNft() {
  if (!state.dashboard) return;
  if (state.dashboard.nftClaimed) {
    showToast(t("btn_nft_sold"), "info");
    return;
  }
  if (state.dashboard.nftFullStopped) {
    showToast("NFT is permanently stopped for this ID.", "warn");
    return;
  }
  if (state.dashboard.nftPausedByCreator) {
    showToast("NFT is currently paused by creator.", "warn");
    return;
  }
  if (!state.dashboard.nftEligible) {
    showToast(t("toast_nft_not_eligible"), "warn");
    return;
  }
  if (state.nftCountdownSec > 0) {
    showToast(t("toast_nft_locked"), "warn");
    return;
  }
  const claimableWei = BigInt(state.dashboard.nftClaimable || 0n);
  if (claimableWei === 0n) {
    showToast(t("toast_nft_zero_val"), "warn");
    return;
  }

  const preClaimPol = Number(ethers.formatEther(claimableWei)).toFixed(4);
  const hasUname = state.dashboard.username && state.dashboard.username.length > 0;
  const displayUserId = hasUname ? state.dashboard.username : shortAddr(state.userAddress);

  if ($("nftConfirmUserId")) $("nftConfirmUserId").textContent = displayUserId;
  if ($("nftConfirmAmountPol")) $("nftConfirmAmountPol").textContent = `${preClaimPol} POL`;

  const modal = $("nftSaleConfirmModal");
  if (modal) modal.classList.remove("hidden");
}

async function executeConfirmedNftSale() {
  if (!state.dashboard || state.txInProgress) return;
  if (state.dashboard.nftClaimed || !state.dashboard.nftEligible || state.nftCountdownSec > 0) {
    closeNftSaleConfirmModal();
    return;
  }
  const claimableWei = BigInt(state.dashboard.nftClaimable || 0n);
  if (claimableWei === 0n) {
    closeNftSaleConfirmModal();
    showToast(t("toast_nft_zero_val"), "warn");
    return;
  }

  const preClaimPol = Number(ethers.formatEther(claimableWei)).toFixed(4);
  closeNftSaleConfirmModal();

  let lastTxHash = null;
  const ok = await sendTx(
    $("claimNftBtn"),
    "Selling NFT...",
    async () => {
      const tx = await sendContractCall("claimNftFund", [], 0n, 450000n);
      lastTxHash = tx.hash;
      return tx;
    },
    "NFT sold successfully! POL sent to your wallet."
  );
  if (ok && state.userAddress) {
    saveLocalNftSale(state.userAddress, {
      ts: Math.floor(Date.now() / 1000),
      amountPol: preClaimPol,
      txHash: lastTxHash
    });
    state.nftSaleRecord = loadLocalNftSale(state.userAddress);
    renderNftHistoryModalContent();
  }
}

async function handleSyncAccount() {
  const maxDays = Math.max(1, Math.min(365, parseInt($("syncDaysInput").value, 10) || 50));
  const ok = await sendTx(
    $("syncAccountBtn"),
    "Syncing...",
    () => sendContractCall("syncAccountBatch", [state.userAddress, maxDays], 0n, 500000n),
    `Account synced up to ${maxDays} days!`
  );
  if (ok) markLocalSyncOrWithdraw(state.userAddress);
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
    () => sendContractCall("refillShortfall", [], valueWei, 300000n),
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
    () => sendContractCall("collectCappedFlashover", [list], 0n, 500000n),
    `Flashover collected for ${list.length} user(s)!`
  );
}

async function handleCreatorSweep() {
  const ok = window.confirm("Confirm 90-Day Inactivity Sweep? Only proceed if protocol inactivity has crossed 90 days.");
  if (!ok) return;
  await sendTx(
    $("crSweepBtn"),
    "Sweeping...",
    () => sendContractCall("sweepAfterInactivity", [], 0n, 400000n),
    "Inactivity sweep executed successfully."
  );
}

// =========================================================================
// BIND EVENTS & BOOTSTRAP
// =========================================================================
function bindEvents() {
  ["lpLangSelect", "authLangSelect", "drawerLangSelect"].forEach((id) => {
    const el = $(id);
    if (el) el.addEventListener("change", (e) => applyLanguage(e.target.value));
  });

  // Landing Page -> Login / New Joining Gate Triggers & Return Button
  ["lpNavLoginBtn", "lpHeroLoginBtn", "lpFootLoginBtn"].forEach((id) => {
    const el = $(id);
    if (el) el.addEventListener("click", () => openAuthFromLanding("login"));
  });
  ["lpNavJoinBtn", "lpHeroJoinBtn", "lpFootJoinBtn"].forEach((id) => {
    const el = $(id);
    if (el) el.addEventListener("click", () => openAuthFromLanding("join"));
  });
  if ($("authBackWebsiteBtn")) {
    $("authBackWebsiteBtn").addEventListener("click", showLandingPage);
  }
  if ($("lpCopyContractBtn")) {
    $("lpCopyContractBtn").addEventListener("click", (e) =>
      copyText(POLTITAN_CONFIG.CONTRACT_ADDRESS, t("toast_copied_contract"), e.currentTarget)
    );
  }

  $("tabBtnLogin").addEventListener("click", () => switchAuthTab("login"));
  $("tabBtnJoin").addEventListener("click", () => switchAuthTab("join"));
  $("autoLoginBtn").addEventListener("click", () => connectWallet(false, true));
  $("registerBtn").addEventListener("click", handleRegister);
  if ($("checkSponsorBtn")) {
    $("checkSponsorBtn").addEventListener("click", () => handleCheckSponsor(false));
  }
  if ($("regSponsorInput")) {
    $("regSponsorInput").addEventListener("input", clearSponsorCheckUI);
    $("regSponsorInput").addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        handleCheckSponsor(false);
      }
    });
  }
  $("authSwitchNetBtn").addEventListener("click", switchToPolygon);
  $("authCopyContractBtn").addEventListener("click", (e) =>
    copyText(POLTITAN_CONFIG.CONTRACT_ADDRESS, t("toast_copied_contract"), e.currentTarget)
  );

  $("menuToggleBtn").addEventListener("click", () => toggleSideMenu());
  $("closeDrawerBtn").addEventListener("click", () => toggleSideMenu(false));
  $("menuBackdrop").addEventListener("click", () => toggleSideMenu(false));
  $("brandHomeBtn").addEventListener("click", () => openSection("viewDashboard"));
  $("logoutBtn").addEventListener("click", logoutToGate);

  document.querySelectorAll("#sideNavList .menu-item[data-view]").forEach((btn) => {
    btn.addEventListener("click", () => openSection(btn.dataset.view));
  });

  // Contextual Collapsible History Accordions (Direct, Royalty, Withdraw, Re-Topup, Transfer)
  document.querySelectorAll(".hist-acc-toggle[data-hist-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => toggleHistoryAccordion(btn.dataset.histToggle, btn));
  });

  // Level Detail Next Page Controls
  $("ldBackBtn").addEventListener("click", () => openSection(state.ldBackView || "viewLevelTree"));
  if ($("scanTotalTeamBtn")) {
    $("scanTotalTeamBtn").addEventListener("click", () => {
      if (state.userAddress) scanDailyLevelTree(state.userAddress, true);
    });
  }
  if ($("refreshTitansPageBtn")) {
    $("refreshTitansPageBtn").addEventListener("click", async () => {
      showToast(t("toast_refreshing"), "info");
      await loadPublicOverview();
      if (state.userAddress) {
        await loadAccountDashboard(state.userAddress);
        openSection("viewTitanBreakdown");
        await scanDailyLevelTree(state.userAddress, true);
      }
    });
  }
  $("ldOpenGenealogyBtn").addEventListener("click", openGenealogyFromLevelDetail);
  ["ldModeAllBtn", "ldModeActiveBtn", "ldModeBalanceBtn"].forEach((id) => {
    const el = $(id);
    if (el) el.addEventListener("click", () => openLevelDetailPage(state.ldLevel, el.dataset.ldmode, state.ldBackView));
  });

  // Genealogy Tree Controls (Visual Diagram + All Levels + Zoom + Back)
  $("genModeVisualBtn").addEventListener("click", () => switchGenealogyMode("visual"));
  $("genModeLevelsBtn").addEventListener("click", () => switchGenealogyMode("levels"));
  $("vtreeZoomOutBtn").addEventListener("click", () => applyVtreeZoom(state.vtreeZoom - 0.15));
  $("vtreeZoomResetBtn").addEventListener("click", () => applyVtreeZoom(1));
  $("vtreeZoomInBtn").addEventListener("click", () => applyVtreeZoom(state.vtreeZoom + 0.15));
  $("genBackBtn").addEventListener("click", goGenealogyBack);
  $("genHomeBtn").addEventListener("click", () => {
    state.genActiveHighlight = false;
    if (state.userAddress) openGenealogyRoot(state.userAddress, true, false);
  });
  $("refreshGenealogyBtn").addEventListener("click", () => {
    const root = state.genCurrentRoot || state.userAddress;
    if (root) openGenealogyRoot(root, false, false);
  });
  $("genActiveOnlyBtn").addEventListener("click", () => {
    state.genActiveOnly = !state.genActiveOnly;
    renderGenealogyTreeView();
  });
  if ($("genRootCard")) {
    $("genRootCard").addEventListener("click", () => {
      if (state.genCurrentRoot) openGenMemberModal(state.genCurrentRoot, 0);
    });
  }
  if ($("genSearchBtn")) $("genSearchBtn").addEventListener("click", handleGenSearch);
  if ($("genSearchInput")) {
    $("genSearchInput").addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        handleGenSearch();
      }
    });
  }
  if ($("closeGenMemberBtn")) $("closeGenMemberBtn").addEventListener("click", closeGenMemberModal);
  if ($("genMemberModal")) {
    $("genMemberModal").addEventListener("click", (e) => {
      if (e.target === $("genMemberModal")) closeGenMemberModal();
    });
  }
  if ($("gmCopyWalletBtn")) {
    $("gmCopyWalletBtn").addEventListener("click", (e) => {
      if (state.genSelectedMemberAddr) {
        copyText(state.genSelectedMemberAddr, t("toast_copied_wallet"), e.currentTarget);
      }
    });
  }
  if ($("gmOpenTreeBtn")) {
    $("gmOpenTreeBtn").addEventListener("click", () => {
      const target = state.genSelectedMemberAddr;
      closeGenMemberModal();
      if (target) openGenealogyRoot(target, false, true);
    });
  }
  document.querySelectorAll("[data-jump]").forEach((el) => {
    el.addEventListener("click", () => openSection(el.dataset.jump));
  });

  $("scanLevelTreeBtn").addEventListener("click", () => {
    if (state.userAddress) scanDailyLevelTree(state.userAddress, true);
  });

  $("connectBtn").addEventListener("click", () => openSection("viewDashboard"));
  $("switchNetworkBtn").addEventListener("click", switchToPolygon);
  $("refreshBtn").addEventListener("click", async () => {
    showToast(t("toast_refreshing"), "info");
    await loadPublicOverview();
    if (state.userAddress) {
      state.retopupUserTouched = false;
      state.treeLoadedFor = null;
      state.histLoadedFor = null;
      state.genCurrentRoot = null;
      state.joinDaysCache.clear();
      state.titanCycleCache.clear();
      state.memberDashCache.clear();
      state.memberTeamCache.clear();
      state.nftCreditsSyncedKey = "";
      await loadAccountDashboard(state.userAddress, false);
      loadAllAccountHistories(state.userAddress, true);
    }
  });

  $("copyRefBtn").addEventListener("click", (e) =>
    copyText($("uRefLinkInput").value, t("toast_copied_ref"), e.currentTarget, $("uRefLinkInput"))
  );
  $("uRefLinkInput").addEventListener("click", () =>
    copyText($("uRefLinkInput").value, t("toast_copied_ref"), $("copyRefBtn"), $("uRefLinkInput"))
  );
  $("teamCopyRefBtn").addEventListener("click", (e) =>
    copyText($("teamRefLinkInput").value, t("toast_copied_ref"), e.currentTarget, $("teamRefLinkInput"))
  );
  $("teamRefLinkInput").addEventListener("click", () =>
    copyText($("teamRefLinkInput").value, t("toast_copied_ref"), $("teamCopyRefBtn"), $("teamRefLinkInput"))
  );
  $("copyWalletRefBtn").addEventListener("click", (e) =>
    copyText($("uRefLinkInput").dataset.walletRef || $("uRefLinkInput").value, t("toast_copied_wallet_ref"), e.currentTarget)
  );
  $("teamCopyWalletRefBtn").addEventListener("click", (e) =>
    copyText($("uRefLinkInput").dataset.walletRef || $("teamRefLinkInput").value, t("toast_copied_wallet_ref"), e.currentTarget)
  );

  $("checkUsernameBtn").addEventListener("click", handleCheckUsername);
  $("setUsernameBtn").addEventListener("click", handleSetUsername);
  $("withdrawBtn").addEventListener("click", handleWithdraw);
  $("claimFailedBtn").addEventListener("click", handleClaimFailed);

  $("retopupTotalInput").addEventListener("input", () => syncRetopupCalculator());
  $("retopupSlider").addEventListener("input", (e) => {
    state.retopupUserTouched = true;
    $("retopupUseRepInput").value = e.target.value;
    syncRetopupCalculator();
  });
  $("retopupUseRepInput").addEventListener("input", () => {
    state.retopupUserTouched = true;
    syncRetopupCalculator();
  });
  $("retopupMaxBtn").addEventListener("click", () => {
    state.retopupUserTouched = true;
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
  $("closeNftSaleConfirmBtn").addEventListener("click", closeNftSaleConfirmModal);
  $("cancelNftSaleBtn").addEventListener("click", closeNftSaleConfirmModal);
  $("confirmNftSaleOkBtn").addEventListener("click", executeConfirmedNftSale);
  $("nftSaleConfirmModal").addEventListener("click", (e) => {
    if (e.target === $("nftSaleConfirmModal")) closeNftSaleConfirmModal();
  });
  $("openNftHistoryBtn").addEventListener("click", openNftHistoryModal);
  $("closeNftHistoryBtn").addEventListener("click", closeNftHistoryModal);
  $("nftHistoryModal").addEventListener("click", (e) => {
    if (e.target === $("nftHistoryModal")) closeNftHistoryModal();
  });
  $("nftHistTabCredits").addEventListener("click", () => switchNftHistoryTab("credits"));
  $("nftHistTabSale").addEventListener("click", () => switchNftHistoryTab("sale"));
  $("nftCard3D").addEventListener("click", () => {
    $("nftCard3D").classList.toggle("paused");
  });
  $("syncAccountBtn").addEventListener("click", handleSyncAccount);

  $("fillExactShortfallBtn").addEventListener("click", () => {
    if (state.creatorStatus) {
      $("crRefillInput").value = ethers.formatEther(state.creatorStatus.liveShortfallPol);
    }
  });
  $("crRefillBtn").addEventListener("click", handleCreatorRefill);
  $("crFlashoverBtn").addEventListener("click", handleCreatorFlashover);
  $("crSweepBtn").addEventListener("click", handleCreatorSweep);

  const eth = getInjectedEthereum();
  if (eth && typeof eth.on === "function") {
    eth.on("accountsChanged", () => window.location.reload());
    eth.on("chainChanged", () => window.location.reload());
  }
}

async function boot() {
  purgeStaleLegacyRateCaches();
  initLanguage();
  initReferralParam();
  updateTodayTitanDate();
  bindEvents();
  ensureLogoVideosPlaying();
  document.addEventListener("touchstart", ensureLogoVideosPlaying, { once: true, passive: true });
  document.addEventListener("click", ensureLogoVideosPlaying, { once: true });
  const ethersReady = await ensureEthersLoaded();
  if (!ethersReady) {
    $("authRpcBadge").setAttribute("data-i18n", "rpc_offline");
    $("authRpcBadge").textContent = t("rpc_offline");
    $("authRpcBadge").className = "status-badge badge-red";
    return;
  }
  await loadPublicOverview();
  if ($("regSponsorInput") && $("regSponsorInput").value.trim()) {
    handleCheckSponsor(true);
  }
  const ethBoot = getInjectedEthereum();
  if (ethBoot) {
    try {
      const accs = await ethBoot.request({ method: "eth_accounts" });
      if (accs && accs.length > 0) {
        let shouldAutoEnter = false;
        try {
          const ss = sessionStorage.getItem("poltitan_session_active") === "1";
          const ts = parseInt(localStorage.getItem("poltitan_session_ts") || "0", 10);
          const recent = ts > 0 && (Date.now() - ts) < 12 * 3600 * 1000;
          shouldAutoEnter = ss || recent;
        } catch {}
        await connectWallet(true, shouldAutoEnter);
      }
    } catch {}
  }
}

boot();
