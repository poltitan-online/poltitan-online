// POL-TITAN Online v2.3 — Live Mainnet dApp Controller
// Features: Pure English Default, Built-In Multi-Language Translator,
// Hidden Total Users, Today's 1 Titan = POL Rate, Daily Level Tree (L1-L11)
import { POLTITAN_CONFIG, POLTITAN_ABI } from "./config.js?v=1.0.0";

const ethers = window.ethers;
const I18N = {"en": {"app_tagline": "Polygon Mainnet • 200 POL Entry • 5x Cap Protocol", "rpc_connecting": "Connecting RPC...", "rpc_live": "Live · Polygon", "rpc_live_full": "Live · Polygon RPC", "rpc_busy": "RPC Busy", "rpc_offline": "RPC Offline", "pool_label": "Pool", "day_label": "Day", "mobile_wallet_warn": "Please open poltitan.online inside MetaMask, Trust Wallet, or TokenPocket DApp Browser.", "wrong_net_auth": "Wrong Network! Please switch to Polygon Mainnet (137).", "btn_switch": "Switch", "btn_switch_network": "Switch Network", "tab_login": "Login", "tab_join": "New Joining", "btn_auto_login": "Automatic Wallet Login", "login_hint": "Registered wallets open the Dashboard directly; new wallets open the Joining tab.", "or_preview": "OR PREVIEW ANY ACCOUNT", "lbl_preview_input": "Enter User ID, Username, or Wallet (0x...)", "ph_preview_input": "e.g. PolTitan or 0x...", "btn_preview_account": "Preview Live Account (View Mode)", "lbl_activation_pkg": "Activation Package", "lbl_cap_badge": "5x Cap = 1,000 POL", "lbl_wallet": "Wallet", "lbl_balance": "Balance", "not_connected": "Not Connected", "lbl_sponsor_input": "Sponsor ID, Username, or Wallet (0x...)", "ph_sponsor_input": "e.g. PolTitan or 0x...", "btn_register_activate": "Register & Activate (200 POL)", "join_hint": "After registration, you can set your permanent 1-time Custom Username from the Dashboard.", "wrong_net_top": "Wrong Network. Switch to Polygon Mainnet (137).", "solvency_banner": "Solvency Firewall Active — Live Shortfall:", "view_only_banner": "View-Only Mode — Login with your wallet to submit transactions.", "btn_login_wallet": "Login Wallet", "nav_grp_account": "Account", "nav_dashboard": "Dashboard", "nav_level_tree": "Daily Level Tree", "nav_withdraw": "Withdraw & Earnings", "nav_retopup": "Re-Topup & Repurchase", "nav_grp_team": "Team & Pools", "nav_direct_team": "Direct Team & Referral", "nav_nft_pool": "NFT Pool & Claims", "nav_grp_protocol": "Protocol", "nav_protocol": "Protocol & Contract Stats", "nav_creator": "Creator Vault Controls", "nav_grp_lang": "Language", "nav_logout": "Logout / Switch Account", "status_active": "Active", "status_inactive": "Capped / Inactive", "lbl_sponsor": "Sponsor", "btn_menu": "Menu", "lbl_cap_progress": "5x Earning Cap", "lbl_remaining_cap": "Remaining Cap", "lbl_utc_cutoff": "UTC Cutoff", "btn_withdraw": "Withdraw", "btn_retopup": "Re-Topup", "titan_rate_title": "Today's 1 Titan Value", "titan_rate_live": "Live Daily Rate", "titan_rate_pool": "Daily Pool:", "titan_rate_active": "Active Titans:", "titan_rate_tap": "Tap to open Daily Level Tree", "hdr_failed_transfer": "Recoverable Failed Transfer", "desc_failed_transfer": "Your previous failed transfer balance is safely stored in the contract. Claim it below.", "btn_claim_failed": "Claim Failed Transfer", "hdr_custom_username": "Set 1-Time Custom Username", "badge_permanent": "Permanent", "desc_custom_username": "4–20 letters/numbers with no spaces. Once saved, it becomes your permanent referral username.", "ph_new_username": "e.g. titanuser01", "btn_check": "Check", "btn_save_username": "Save Username Permanently", "kpi_net_withdraw": "Net Withdraw", "kpi_gross": "Gross:", "kpi_directs": "Direct Partners", "kpi_tap_team": "Tap for team list", "kpi_active_titans": "My Active Titans", "kpi_q_uq": "Qualified / Unqualified", "kpi_repurchase": "Repurchase Bal", "kpi_retopup_transfer": "Re-topup / Transfer", "hdr_live_earnings": "Live Earning Balances", "lbl_hold_bal": "Hold Balance", "lbl_pending_daily": "Live Pending Daily", "lbl_pending_royalty": "Pending Royalty", "hdr_your_ref_link": "Your Referral Link", "badge_live_link": "Live Link", "btn_copy": "Copy", "btn_copy_0x_link": "Copy 0x Address Link", "btn_whatsapp": "WhatsApp", "hdr_daily_level_tree": "Daily Level Tree & Titan Genealogy", "btn_scan_tree": "Scan / Refresh Tree", "desc_level_tree": "Track every ID across your genealogy levels (L1–L11), active status, total Titans, and payment progress (50-day cycle).", "lt_my_titans": "My Active Titans", "lt_today_rate": "Today's 1 Titan", "lt_genealogy_ids": "Genealogy IDs", "lt_active_ids": "Active IDs", "lt_filter_all": "All Levels", "lt_level_prefix": "Level", "lt_directs_tag": "Directs", "lt_titans_tag": "Titans", "lt_th_id": "ID / User", "lt_th_status": "Status", "lt_th_days": "Days Paid (50d)", "lt_th_action": "Action", "lt_no_ids": "No IDs found in this level yet.", "lt_scanning": "Scanning genealogy levels on Polygon...", "lt_btn_inspect": "Inspect", "lt_qualified": "Qualified", "lt_unqualified": "Unqualified", "lt_direct_role": "Direct L1", "lt_days_suffix": "/ 50 Days", "lt_active_window": "Active (50d)", "lt_completed": "50 / 50 Done", "hdr_withdraw_summary": "Withdraw & Payout Summary", "badge_solvency": "Solvency Protected", "lbl_withdrawable_gross": "Withdrawable Gross", "lbl_net_to_wallet": "Net to Wallet", "btn_withdraw_avail": "Withdraw Available POL", "hdr_batch_sync": "Batch Sync Account", "badge_gas_opt": "Gas Optimizer", "desc_batch_sync": "If your account has not synced for several days, sync daily accruals in batches (1–365 days).", "btn_sync_days": "Sync Days", "hdr_flex_retopup": "Flexible Re-Topup", "badge_expand_cap": "Expand 5x Cap", "lbl_avail_rep": "Available Repurchase Balance:", "lbl_total_retopup": "Total Re-Topup Amount (POL)", "lbl_use_rep": "Use Repurchase Balance (POL)", "btn_use_max": "Use Max", "lbl_from_rep": "From Repurchase", "lbl_fresh_pol": "Fresh Wallet POL", "btn_confirm_retopup": "Confirm Re-Topup", "hdr_transfer_rep": "Transfer Repurchase POL", "lbl_recipient": "Recipient ID, Username, or Address (0x...)", "ph_recipient": "ID, Username, or 0x... wallet address", "lbl_amount_pol": "Amount (POL)", "btn_max": "Max", "btn_transfer_rep": "Transfer Repurchase POL", "hdr_share_ref": "Share Your Referral Link", "hdr_direct_referrals": "Direct Referrals", "lbl_directs": "Directs", "th_wallet": "Wallet Address", "th_actions": "Actions", "empty_directs": "No direct referrals yet. Share your referral link to build your team.", "hdr_nft_pool": "NFT Reward Pool", "lbl_nft_frozen": "NFT Frozen Share", "lbl_claimable_now": "Claimable Now", "lbl_claim_status": "Claim Status", "lbl_unlock_cd": "Unlock Countdown", "lbl_global_nft_pool": "Global NFT Pool Balance", "lbl_frozen_nft_pool": "Frozen NFT Pool Balance", "lbl_eligible_nft_users": "Eligible NFT Users", "btn_claim_nft": "Claim NFT Fund", "hdr_protocol_overview": "Live Protocol Overview", "lbl_smart_contract": "Smart Contract", "lbl_next_utc": "Next UTC Cutoff", "lbl_contract_pol_bal": "Contract POL Balance", "lbl_tracked_liab": "Tracked Liabilities", "lbl_daily_pool_bal": "Daily Pool Balance", "lbl_daily_reserved": "Daily Reserved for Claim", "lbl_active_q_titans": "Active Qualified Titans", "lbl_active_uq_titans": "Active Unqualified Titans", "lbl_royalty_achievers": "Royalty Achievers", "lbl_nft_pool_bal": "NFT Pool Balance", "lbl_total_rep_pool": "Total Repurchase Pool", "lbl_total_hold_pool": "Total Hold Pool", "btn_view_polygonscan": "View Contract on PolygonScan", "hdr_creator_vault": "Creator Solvency & Vault Status", "lbl_live_shortfall": "Live Shortfall", "lbl_alert_active": "Alert Active", "lbl_contract_cash": "Contract Cash Balance", "lbl_est_outflow": "Est. Daily Outflow", "lbl_est_runway": "Est. Runway", "lbl_work_restarted": "Work Restarted After Sweep", "lbl_total_refilled": "Total Creator Refilled", "lbl_total_swept": "Total Swept Historical", "lbl_total_autorec": "Total Auto-Recovered", "lbl_sweep_count": "Sweep Count", "lbl_next_sweep": "Next 90-Day Sweep", "hdr_refill_shortfall": "Refill Shortfall", "btn_fill_exact": "Fill Exact Shortfall", "btn_refill": "Refill", "hdr_flashover": "Collect Capped Flashover", "lbl_flashover_addrs": "Capped Wallet Addresses (comma or newline separated)", "btn_collect_flashover": "Collect Flashover", "hdr_sweep": "90-Day Inactivity Sweep", "desc_sweep": "Enabled only after 90 continuous days of protocol inactivity.", "btn_exec_sweep": "Execute 90-Day Sweep", "toast_returned_login": "Returned to Login screen.", "toast_wallet_not_reg": "This wallet is not registered in POL-TITAN yet.", "toast_wallet_connected_join": "Wallet connected! Complete activation with 200 POL to join.", "toast_already_reg": "This wallet is already registered! Opening Dashboard...", "toast_enter_preview": "Enter a User ID, Username, or 0x... wallet address.", "toast_not_found": "Account not found in the POL-TITAN contract.", "toast_sync_failed": "Failed to sync account data. Check your Polygon RPC.", "toast_view_only_tx": "View-Only Mode is active. Login with your wallet to submit transactions.", "toast_connect_first": "Please connect your wallet on Polygon Mainnet first.", "toast_copied_contract": "Contract address copied!", "toast_copied_ref": "Referral link copied!", "toast_copied_wallet_ref": "Wallet referral link copied!", "toast_refreshing": "Refreshing live Polygon data...", "toast_sponsor_not_found": "Sponsor ID not found. Please enter a valid Sponsor ID or Username.", "toast_recipient_not_found": "Recipient ID not found. Please verify and try again."}, "hi": {"app_tagline": "पॉलीगन मेननेट • 200 POL एंट्री • 5x कैप प्रोटोकॉल", "rpc_connecting": "RPC जुड़ रहा है...", "rpc_live": "लाइव · पॉलीगन", "rpc_live_full": "लाइव · पॉलीगन RPC", "rpc_busy": "RPC व्यस्त", "rpc_offline": "RPC ऑफ़लाइन", "pool_label": "पूल", "day_label": "दिन", "mobile_wallet_warn": "कृपया poltitan.online को MetaMask, Trust Wallet या TokenPocket DApp ब्राउज़र में खोलें।", "wrong_net_auth": "गलत नेटवर्क! कृपया Polygon Mainnet (137) चुनें।", "btn_switch": "बदलें", "btn_switch_network": "नेटवर्क बदलें", "tab_login": "लॉगिन", "tab_join": "नई जॉइनिंग", "btn_auto_login": "ऑटोमैटिक वॉलेट लॉगिन", "login_hint": "रजिस्टर्ड वॉलेट सीधे डैशबोर्ड खोलेगा; नया वॉलेट जॉइनिंग टैब खोलेगा।", "or_preview": "या किसी भी अकाउंट का प्रीव्यू देखें", "lbl_preview_input": "यूज़र ID, यूज़रनेम या वॉलेट (0x...) दर्ज करें", "ph_preview_input": "जैसे PolTitan या 0x...", "btn_preview_account": "लाइव अकाउंट प्रीव्यू (व्यू मोड)", "lbl_activation_pkg": "एक्टिवेशन पैकेज", "lbl_cap_badge": "5x कैप = 1,000 POL", "lbl_wallet": "वॉलेट", "lbl_balance": "बैलेंस", "not_connected": "कनेक्ट नहीं है", "lbl_sponsor_input": "स्पॉन्सर ID, यूज़रनेम या वॉलेट (0x...)", "ph_sponsor_input": "जैसे PolTitan या 0x...", "btn_register_activate": "रजिस्टर और एक्टिवेट करें (200 POL)", "join_hint": "रजिस्ट्रेशन के बाद आप डैशबोर्ड से अपना स्थायी कस्टम यूज़रनेम सेट कर सकते हैं।", "wrong_net_top": "गलत नेटवर्क। कृपया Polygon Mainnet (137) पर स्विच करें।", "solvency_banner": "सॉल्वेंसी फ़ायरवॉल सक्रिय — लाइव शॉर्टफ़ॉल:", "view_only_banner": "व्यू-ओनली मोड — ट्रांज़ैक्शन करने के लिए अपने वॉलेट से लॉगिन करें।", "btn_login_wallet": "वॉलेट लॉगिन", "nav_grp_account": "अकाउंट", "nav_dashboard": "डैशबोर्ड", "nav_level_tree": "डेली लेवल ट्री", "nav_withdraw": "विड्रॉल और कमाई", "nav_retopup": "री-टॉपअप और रीपरचेज़", "nav_grp_team": "टीम और पूल", "nav_direct_team": "डायरेक्ट टीम और रेफ़रल", "nav_nft_pool": "NFT पूल और क्लेम", "nav_grp_protocol": "प्रोटोकॉल", "nav_protocol": "प्रोटोकॉल और कॉन्ट्रैक्ट स्टेट्स", "nav_creator": "क्रिएटर वॉल्ट कंट्रोल", "nav_grp_lang": "भाषा", "nav_logout": "लॉगआउट / अकाउंट बदलें", "status_active": "सक्रिय", "status_inactive": "कैप्ड / निष्क्रिय", "lbl_sponsor": "स्पॉन्सर", "btn_menu": "मेनू", "lbl_cap_progress": "5x अर्निंग कैप", "lbl_remaining_cap": "शेष कैप", "lbl_utc_cutoff": "UTC कटऑफ़", "btn_withdraw": "विड्रॉ करें", "btn_retopup": "री-टॉपअप", "titan_rate_title": "आज का 1 टाइटन मूल्य", "titan_rate_live": "लाइव डेली रेट", "titan_rate_pool": "डेली पूल:", "titan_rate_active": "सक्रिय टाइटन्स:", "titan_rate_tap": "डेली लेवल ट्री देखने के लिए टैप करें", "hdr_failed_transfer": "रिकवरेबल फ़ेल्ड ट्रांसफ़र", "desc_failed_transfer": "आपका पिछला फ़ेल्ड ट्रांसफ़र बैलेंस कॉन्ट्रैक्ट में सुरक्षित है। नीचे से क्लेम करें।", "btn_claim_failed": "फ़ेल्ड ट्रांसफ़र क्लेम करें", "hdr_custom_username": "कस्टम यूज़रनेम सेट करें (1 बार)", "badge_permanent": "स्थायी", "desc_custom_username": "4–20 अक्षर/अंक (बिना स्पेस)। एक बार सेव होने पर यही आपका स्थायी रेफ़रल यूज़रनेम होगा।", "ph_new_username": "जैसे titanuser01", "btn_check": "जांचें", "btn_save_username": "यूज़रनेम स्थायी रूप से सेव करें", "kpi_net_withdraw": "नेट विड्रॉल", "kpi_gross": "ग्रॉस:", "kpi_directs": "डायरेक्ट पार्टनर्स", "kpi_tap_team": "टीम सूची देखें", "kpi_active_titans": "मेरे सक्रिय टाइटन्स", "kpi_q_uq": "क्वालिफाइड / अनक्वालिफाइड", "kpi_repurchase": "रीपरचेज़ बैलेंस", "kpi_retopup_transfer": "री-टॉपअप / ट्रांसफ़र", "hdr_live_earnings": "लाइव अर्निंग बैलेंस", "lbl_hold_bal": "होल्ड बैलेंस", "lbl_pending_daily": "लाइव पेंडिंग डेली", "lbl_pending_royalty": "पेंडिंग रॉयल्टी", "hdr_your_ref_link": "आपका रेफ़रल लिंक", "badge_live_link": "लाइव लिंक", "btn_copy": "कॉपी", "btn_copy_0x_link": "0x एड्रेस लिंक कॉपी करें", "btn_whatsapp": "व्हाट्सएप", "hdr_daily_level_tree": "डेली लेवल ट्री और टाइटन जीनियोलॉजी", "btn_scan_tree": "ट्री स्कैन / रिफ्रेश करें", "desc_level_tree": "अपनी जीनियोलॉजी के हर लेवल (L1–L11) में आए सभी ID, एक्टिव स्टेटस, टाइटन्स और भुगतान के दिन (50-दिन चक्र) देखें।", "lt_my_titans": "मेरे सक्रिय टाइटन्स", "lt_today_rate": "आज का 1 टाइटन", "lt_genealogy_ids": "जीनियोलॉजी IDs", "lt_active_ids": "सक्रिय IDs", "lt_filter_all": "सभी लेवल", "lt_level_prefix": "लेवल", "lt_directs_tag": "डायरेक्ट", "lt_titans_tag": "टाइटन्स", "lt_th_id": "ID / यूज़र", "lt_th_status": "स्थिति", "lt_th_days": "भुगतान दिन (50d)", "lt_th_action": "क्रिया", "lt_no_ids": "इस लेवल में अभी कोई ID नहीं है।", "lt_scanning": "पॉलीगन पर जीनियोलॉजी लेवल स्कैन हो रहे हैं...", "lt_btn_inspect": "देखें", "lt_qualified": "क्वालिफाइड", "lt_unqualified": "अनक्वालिफाइड", "lt_direct_role": "डायरेक्ट L1", "lt_days_suffix": "/ 50 दिन", "lt_active_window": "सक्रिय (50d)", "lt_completed": "50 / 50 पूर्ण", "hdr_withdraw_summary": "विड्रॉल और पेआउट सारांश", "badge_solvency": "सॉल्वेंसी सुरक्षित", "lbl_withdrawable_gross": "विड्रॉएबल ग्रॉस", "lbl_net_to_wallet": "वॉलेट में नेट", "btn_withdraw_avail": "उपलब्ध POL विड्रॉ करें", "hdr_batch_sync": "बैच सिंक अकाउंट", "badge_gas_opt": "गैस ऑप्टिमाइज़र", "desc_batch_sync": "यदि अकाउंट कई दिनों से सिंक नहीं हुआ है, तो बैच में सिंक करें (1–365 दिन)।", "btn_sync_days": "दिन सिंक करें", "hdr_flex_retopup": "फ़्लेक्सिबल री-टॉपअप", "badge_expand_cap": "5x कैप बढ़ाएँ", "lbl_avail_rep": "उपलब्ध रीपरचेज़ बैलेंस:", "lbl_total_retopup": "कुल री-टॉपअप राशि (POL)", "lbl_use_rep": "रीपरचेज़ बैलेंस उपयोग करें (POL)", "btn_use_max": "अधिकतम उपयोग", "lbl_from_rep": "रीपरचेज़ से", "lbl_fresh_pol": "नया वॉलेट POL", "btn_confirm_retopup": "री-टॉपअप कन्फ़र्म करें", "hdr_transfer_rep": "रीपरचेज़ POL ट्रांसफ़र करें", "lbl_recipient": "प्राप्तकर्ता ID, यूज़रनेम या एड्रेस (0x...)", "ph_recipient": "ID, यूज़रनेम या 0x... एड्रेस", "lbl_amount_pol": "राशि (POL)", "btn_max": "अधिकतम", "btn_transfer_rep": "रीपरचेज़ POL भेजें", "hdr_share_ref": "अपना रेफ़रल लिंक शेयर करें", "hdr_direct_referrals": "डायरेक्ट रेफ़रल", "lbl_directs": "डायरेक्ट", "th_wallet": "वॉलेट एड्रेस", "th_actions": "क्रिया", "empty_directs": "अभी कोई डायरेक्ट रेफ़रल नहीं है।", "hdr_nft_pool": "NFT रिवॉर्ड पूल", "lbl_nft_frozen": "NFT फ़्रोज़न शेयर", "lbl_claimable_now": "अभी क्लेम योग्य", "lbl_claim_status": "क्लेम स्थिति", "lbl_unlock_cd": "अनलॉक काउंटडाउन", "lbl_global_nft_pool": "ग्लोबल NFT पूल बैलेंस", "lbl_frozen_nft_pool": "फ़्रोज़न NFT पूल बैलेंस", "lbl_eligible_nft_users": "योग्य NFT यूज़र्स", "btn_claim_nft": "NFT फ़ंड क्लेम करें", "hdr_protocol_overview": "लाइव प्रोटोकॉल ओवरव्यू", "lbl_smart_contract": "स्मार्ट कॉन्ट्रैक्ट", "lbl_next_utc": "अगला UTC कटऑफ़", "lbl_contract_pol_bal": "कॉन्ट्रैक्ट POL बैलेंस", "lbl_tracked_liab": "ट्रैक्ड देनदारियाँ", "lbl_daily_pool_bal": "डेली पूल बैलेंस", "lbl_daily_reserved": "क्लेम के लिए आरक्षित डेली", "lbl_active_q_titans": "सक्रिय क्वालिफाइड टाइटन्स", "lbl_active_uq_titans": "सक्रिय अनक्वालिफाइड टाइटन्स", "lbl_royalty_achievers": "रॉयल्टी अचीवर्स", "lbl_nft_pool_bal": "NFT पूल बैलेंस", "lbl_total_rep_pool": "कुल रीपरचेज़ पूल", "lbl_total_hold_pool": "कुल होल्ड पूल", "btn_view_polygonscan": "PolygonScan पर कॉन्ट्रैक्ट देखें", "hdr_creator_vault": "क्रिएटर सॉल्वेंसी और वॉल्ट स्थिति", "lbl_live_shortfall": "लाइव शॉर्टफ़ॉल", "lbl_alert_active": "अलर्ट सक्रिय", "lbl_contract_cash": "कॉन्ट्रैक्ट कैश बैलेंस", "lbl_est_outflow": "अनुमानित दैनिक आउटफ़्लो", "lbl_est_runway": "अनुमानित रनवे", "lbl_work_restarted": "स्वीप के बाद कार्य पुनः शुरू", "lbl_total_refilled": "कुल क्रिएटर रीफ़िल", "lbl_total_swept": "कुल स्वीप इतिहास", "lbl_total_autorec": "कुल ऑटो-रिकवर", "lbl_sweep_count": "स्वीप संख्या", "lbl_next_sweep": "अगला 90-दिन स्वीप", "hdr_refill_shortfall": "शॉर्टफ़ॉल रीफ़िल करें", "btn_fill_exact": "सटीक शॉर्टफ़ॉल भरें", "btn_refill": "रीफ़िल", "hdr_flashover": "कैप्ड फ़्लैशओवर कलेक्ट करें", "lbl_flashover_addrs": "कैप्ड वॉलेट एड्रेस (कॉमा या नई लाइन से अलग)", "btn_collect_flashover": "फ़्लैशओवर कलेक्ट करें", "hdr_sweep": "90-दिन निष्क्रियता स्वीप", "desc_sweep": "लगातार 90 दिन प्रोटोकॉल निष्क्रिय रहने पर ही सक्षम होगा।", "btn_exec_sweep": "90-दिन स्वीप चलाएँ", "toast_returned_login": "लॉगिन स्क्रीन पर वापस आ गए।", "toast_wallet_not_reg": "यह वॉलेट अभी POL-TITAN में रजिस्टर्ड नहीं है।", "toast_wallet_connected_join": "वॉलेट जुड़ गया! जॉइन करने के लिए 200 POL से एक्टिवेट करें।", "toast_already_reg": "यह वॉलेट पहले से रजिस्टर्ड है! डैशबोर्ड खुल रहा है...", "toast_enter_preview": "यूज़र ID, यूज़रनेम या 0x... एड्रेस दर्ज करें।", "toast_not_found": "POL-TITAN कॉन्ट्रैक्ट में अकाउंट नहीं मिला।", "toast_sync_failed": "अकाउंट डेटा सिंक नहीं हो सका।", "toast_view_only_tx": "व्यू-ओनली मोड चालू है। ट्रांज़ैक्शन के लिए वॉलेट लॉगिन करें।", "toast_connect_first": "पहले Polygon Mainnet पर वॉलेट कनेक्ट करें।", "toast_copied_contract": "कॉन्ट्रैक्ट एड्रेस कॉपी हो गया!", "toast_copied_ref": "रेफ़रल लिंक कॉपी हो गया!", "toast_copied_wallet_ref": "वॉलेट रेफ़रल लिंक कॉपी हो गया!", "toast_refreshing": "लाइव पॉलीगन डेटा रिफ्रेश हो रहा है...", "toast_sponsor_not_found": "स्पॉन्सर ID नहीं मिला। कृपया सही ID या यूज़रनेम दर्ज करें।", "toast_recipient_not_found": "प्राप्तकर्ता ID नहीं मिला। कृपया जाँच कर पुनः प्रयास करें।"}, "bn": {"app_tagline": "পলিগন মেইননেট • 200 POL এন্ট্রি • 5x ক্যাপ প্রোটোকল", "rpc_connecting": "RPC সংযোগ হচ্ছে...", "rpc_live": "লাইভ · পলিগন", "rpc_live_full": "লাইভ · পলিগন RPC", "rpc_busy": "RPC ব্যস্ত", "rpc_offline": "RPC অফলাইন", "pool_label": "পুল", "day_label": "দিন", "mobile_wallet_warn": "অনুগ্রহ করে MetaMask, Trust Wallet বা TokenPocket DApp ব্রাউজারে poltitan.online খুলুন।", "wrong_net_auth": "ভুল নেটওয়ার্ক! Polygon Mainnet (137) নির্বাচন করুন।", "btn_switch": "পরিবর্তন", "btn_switch_network": "নেটওয়ার্ক পরিবর্তন", "tab_login": "লগইন", "tab_join": "নতুন জয়েনিং", "btn_auto_login": "অটোমেটিক ওয়ালেট লগইন", "login_hint": "রেজিস্টার্ড ওয়ালেট সরাসরি ড্যাশবোর্ড খুলবে; নতুন ওয়ালেট জয়েনিং ট্যাব খুলবে।", "or_preview": "অথবা যেকোনো অ্যাকাউন্ট প্রিভিউ করুন", "lbl_preview_input": "ইউজার ID, ইউজারনেম বা ওয়ালেট (0x...) লিখুন", "ph_preview_input": "যেমন PolTitan বা 0x...", "btn_preview_account": "লাইভ অ্যাকাউন্ট প্রিভিউ (ভিউ মোড)", "lbl_activation_pkg": "অ্যাক্টিভেশন প্যাকেজ", "lbl_cap_badge": "5x ক্যাপ = 1,000 POL", "lbl_wallet": "ওয়ালেট", "lbl_balance": "ব্যালেন্স", "not_connected": "সংযুক্ত নয়", "lbl_sponsor_input": "স্পন্সর ID, ইউজারনেম বা ওয়ালেট (0x...)", "ph_sponsor_input": "যেমন PolTitan বা 0x...", "btn_register_activate": "রেজিস্টার ও অ্যাক্টিভেট করুন (200 POL)", "join_hint": "রেজিস্ট্রেশনের পর ড্যাশবোর্ড থেকে আপনার স্থায়ী কাস্টম ইউজারনেম সেট করতে পারবেন।", "wrong_net_top": "ভুল নেটওয়ার্ক। Polygon Mainnet (137)-এ সুইচ করুন।", "solvency_banner": "সলভেন্সি ফায়ারওয়াল সক্রিয় — লাইভ শর্টফল:", "view_only_banner": "ভিউ-অনলি মোড — লেনদেনের জন্য আপনার ওয়ালেট দিয়ে লগইন করুন।", "btn_login_wallet": "ওয়ালেট লগইন", "nav_grp_account": "অ্যাকাউন্ট", "nav_dashboard": "ড্যাশবোর্ড", "nav_level_tree": "ডেইলি লেভেল ট্রি", "nav_withdraw": "উইথড্র ও আয়", "nav_retopup": "রি-টপআপ ও রিপার্চেজ", "nav_grp_team": "টিম ও পুল", "nav_direct_team": "ডাইরেক্ট টিম ও রেফারেল", "nav_nft_pool": "NFT পুল ও ক্লেইম", "nav_grp_protocol": "প্রোটোকল", "nav_protocol": "প্রোটোকল ও কন্ট্র্যাক্ট তথ্য", "nav_creator": "ক্রিয়েটর ভল্ট কন্ট্রোল", "nav_grp_lang": "ভাষা", "nav_logout": "লগআউট / অ্যাকাউন্ট বদলান", "status_active": "সক্রিয়", "status_inactive": "ক্যাপড / নিষ্ক্রিয়", "lbl_sponsor": "স্পন্সর", "btn_menu": "মেনু", "lbl_cap_progress": "5x আয়ের ক্যাপ", "lbl_remaining_cap": "অবশিষ্ট ক্যাপ", "lbl_utc_cutoff": "UTC কাটঅফ", "btn_withdraw": "উইথড্র", "btn_retopup": "রি-টপআপ", "titan_rate_title": "আজকের ১ টাইটান মূল্য", "titan_rate_live": "লাইভ ডেইলি রেট", "titan_rate_pool": "ডেইলি পুল:", "titan_rate_active": "সক্রিয় টাইটান:", "titan_rate_tap": "ডেইলি লেভেল ট্রি খুলতে ট্যাপ করুন", "hdr_failed_transfer": "পুনরুদ্ধারযোগ্য ব্যর্থ ট্রান্সফার", "desc_failed_transfer": "আপনার পূর্বের ব্যর্থ ট্রান্সফারের ব্যালেন্স কন্ট্র্যাক্টে সুরক্ষিত আছে। নিচে থেকে ক্লেইম করুন।", "btn_claim_failed": "ব্যর্থ ট্রান্সফার ক্লেইম করুন", "hdr_custom_username": "১-বার কাস্টম ইউজারনেম সেট করুন", "badge_permanent": "স্থায়ী", "desc_custom_username": "স্পেস ছাড়া ৪–২০ অক্ষর/সংখ্যা। একবার সেভ হলে এটিই আপনার স্থায়ী রেফারেল ইউজারনেম হবে।", "ph_new_username": "যেমন titanuser01", "btn_check": "যাচাই", "btn_save_username": "স্থায়ীভাবে ইউজারনেম সেভ করুন", "kpi_net_withdraw": "নেট উইথড্র", "kpi_gross": "গ্রস:", "kpi_directs": "ডাইরেক্ট পার্টনার", "kpi_tap_team": "টিম তালিকা দেখুন", "kpi_active_titans": "আমার সক্রিয় টাইটান", "kpi_q_uq": "কোয়ালিফাইড / আনকোয়ালিফাইড", "kpi_repurchase": "রিপার্চেজ ব্যালেন্স", "kpi_retopup_transfer": "রি-টপআপ / ট্রান্সফার", "hdr_live_earnings": "লাইভ আয়ের ব্যালেন্স", "lbl_hold_bal": "হোল্ড ব্যালেন্স", "lbl_pending_daily": "লাইভ পেন্ডিং ডেইলি", "lbl_pending_royalty": "পেন্ডিং রয়্যালটি", "hdr_your_ref_link": "আপনার রেফারেল লিংক", "badge_live_link": "লাইভ লিংক", "btn_copy": "কপি", "btn_copy_0x_link": "0x অ্যাড্রেস লিংক কপি করুন", "btn_whatsapp": "হোয়াটসঅ্যাপ", "hdr_daily_level_tree": "ডেইলি লেভেল ট্রি ও টাইটান জিনিয়ালজি", "btn_scan_tree": "ট্রি স্ক্যান / রিফ্রেশ করুন", "desc_level_tree": "আপনার জিনিয়ালজির প্রতিটি লেভেলে (L1–L11) থাকা ID, অ্যাক্টিভ স্ট্যাটাস, টাইটান সংখ্যা এবং পেমেন্ট দিন (৫০-দিন চক্র) দেখুন।", "lt_my_titans": "আমার সক্রিয় টাইটান", "lt_today_rate": "আজকের ১ টাইটান", "lt_genealogy_ids": "জিনিয়ালজি ID", "lt_active_ids": "সক্রিয় ID", "lt_filter_all": "সব লেভেল", "lt_level_prefix": "লেভেল", "lt_directs_tag": "ডাইরেক্ট", "lt_titans_tag": "টাইটান", "lt_th_id": "ID / ইউজার", "lt_th_status": "অবস্থা", "lt_th_days": "পেমেন্ট দিন (50d)", "lt_th_action": "অ্যাকশন", "lt_no_ids": "এই লেভেলে এখনও কোনো ID নেই।", "lt_scanning": "পলিগনে জিনিয়ালজি লেভেল স্ক্যান হচ্ছে...", "lt_btn_inspect": "দেখুন", "lt_qualified": "কোয়ালিফাইড", "lt_unqualified": "আনকোয়ালিফাইড", "lt_direct_role": "ডাইরেক্ট L1", "lt_days_suffix": "/ ৫০ দিন", "lt_active_window": "সক্রিয় (50d)", "lt_completed": "৫০ / ৫০ সম্পন্ন", "hdr_withdraw_summary": "উইথড্র ও পেআউট সারাংশ", "badge_solvency": "সলভেন্সি সুরক্ষিত", "lbl_withdrawable_gross": "উইথড্রযোগ্য গ্রস", "lbl_net_to_wallet": "ওয়ালেটে নেট", "btn_withdraw_avail": "উপলব্ধ POL উইথড্র করুন", "hdr_batch_sync": "ব্যাচ সিঙ্ক অ্যাকাউন্ট", "badge_gas_opt": "গ্যাস অপটিমাইজার", "desc_batch_sync": "অনেক দিন সিঙ্ক না হলে ব্যাচে ডেইলি অ্যাক্রুয়াল সিঙ্ক করুন (১–৩৬৫ দিন)।", "btn_sync_days": "দিন সিঙ্ক করুন", "hdr_flex_retopup": "ফ্লেক্সিবল রি-টপআপ", "badge_expand_cap": "5x ক্যাপ বাড়ান", "lbl_avail_rep": "উপলব্ধ রিপার্চেজ ব্যালেন্স:", "lbl_total_retopup": "মোট রি-টপআপ পরিমাণ (POL)", "lbl_use_rep": "রিপার্চেজ ব্যালেন্স ব্যবহার (POL)", "btn_use_max": "সর্বোচ্চ ব্যবহার", "lbl_from_rep": "রিপার্চেজ থেকে", "lbl_fresh_pol": "নতুন ওয়ালেট POL", "btn_confirm_retopup": "রি-টপআপ নিশ্চিত করুন", "hdr_transfer_rep": "রিপার্চেজ POL ট্রান্সফার", "lbl_recipient": "প্রাপকের ID, ইউজারনেম বা অ্যাড্রেস (0x...)", "ph_recipient": "ID, ইউজারনেম বা 0x... অ্যাড্রেস", "lbl_amount_pol": "পরিমাণ (POL)", "btn_max": "সর্বোচ্চ", "btn_transfer_rep": "রিপার্চেজ POL পাঠান", "hdr_share_ref": "আপনার রেফারেল লিংক শেয়ার করুন", "hdr_direct_referrals": "ডাইরেক্ট রেফারেল", "lbl_directs": "ডাইরেক্ট", "th_wallet": "ওয়ালেট অ্যাড্রেস", "th_actions": "অ্যাকশন", "empty_directs": "এখনও কোনো ডাইরেক্ট রেফারেল নেই।", "hdr_nft_pool": "NFT রিওয়ার্ড পুল", "lbl_nft_frozen": "NFT ফ্রোজেন শেয়ার", "lbl_claimable_now": "এখন ক্লেইমযোগ্য", "lbl_claim_status": "ক্লেইম অবস্থা", "lbl_unlock_cd": "আনলক কাউন্টডাউন", "lbl_global_nft_pool": "গ্লোবাল NFT পুল ব্যালেন্স", "lbl_frozen_nft_pool": "ফ্রোজেন NFT পুল ব্যালেন্স", "lbl_eligible_nft_users": "যোগ্য NFT ইউজার", "btn_claim_nft": "NFT ফান্ড ক্লেইম করুন", "hdr_protocol_overview": "লাইভ প্রোটোকল ওভারভিউ", "lbl_smart_contract": "স্মার্ট কন্ট্র্যাক্ট", "lbl_next_utc": "পরবর্তী UTC কাটঅফ", "lbl_contract_pol_bal": "কন্ট্র্যাক্ট POL ব্যালেন্স", "lbl_tracked_liab": "ট্র্যাকড দায়বদ্ধতা", "lbl_daily_pool_bal": "ডেইলি পুল ব্যালেন্স", "lbl_daily_reserved": "ক্লেইমের জন্য সংরক্ষিত ডেইলি", "lbl_active_q_titans": "সক্রিয় কোয়ালিফাইড টাইটান", "lbl_active_uq_titans": "সক্রিয় আনকোয়ালিফাইড টাইটান", "lbl_royalty_achievers": "রয়্যালটি অ্যাচিভার", "lbl_nft_pool_bal": "NFT পুল ব্যালেন্স", "lbl_total_rep_pool": "মোট রিপার্চেজ পুল", "lbl_total_hold_pool": "মোট হোল্ড পুল", "btn_view_polygonscan": "PolygonScan-এ কন্ট্র্যাক্ট দেখুন", "hdr_creator_vault": "ক্রিয়েটর সলভেন্সি ও ভল্ট স্ট্যাটাস", "lbl_live_shortfall": "লাইভ শর্টফল", "lbl_alert_active": "অ্যালার্ট সক্রিয়", "lbl_contract_cash": "কন্ট্র্যাক্ট ক্যাশ ব্যালেন্স", "lbl_est_outflow": "আনুমানিক দৈনিক আউটফ্লো", "lbl_est_runway": "আনুমানিক রানওয়ে", "lbl_work_restarted": "সুইপের পর কাজ পুনরায় শুরু", "lbl_total_refilled": "মোট ক্রিয়েটর রিফিল", "lbl_total_swept": "মোট সুইপ ইতিহাস", "lbl_total_autorec": "মোট অটো-রিকভার", "lbl_sweep_count": "সুইপ সংখ্যা", "lbl_next_sweep": "পরবর্তী ৯০-দিন সুইপ", "hdr_refill_shortfall": "শর্টফল রিফিল করুন", "btn_fill_exact": "সঠিক শর্টফল পূরণ করুন", "btn_refill": "রিফিল", "hdr_flashover": "ক্যাপড ফ্ল্যাশওভার সংগ্রহ করুন", "lbl_flashover_addrs": "ক্যাপড ওয়ালেট অ্যাড্রেস (কমা বা নতুন লাইন)", "btn_collect_flashover": "ফ্ল্যাশওভার সংগ্রহ করুন", "hdr_sweep": "৯০-দিন নিষ্ক্রিয়তা সুইপ", "desc_sweep": "টানা ৯০ দিন প্রোটোকল নিষ্ক্রিয় থাকলেই সক্রিয় হবে।", "btn_exec_sweep": "৯০-দিন সুইপ চালান", "toast_returned_login": "লগইন স্ক্রিনে ফিরে এসেছেন।", "toast_wallet_not_reg": "এই ওয়ালেট এখনও POL-TITAN-এ রেজিস্টার্ড নয়।", "toast_wallet_connected_join": "ওয়ালেট যুক্ত হয়েছে! জয়েন করতে 200 POL দিয়ে অ্যাক্টিভেট করুন।", "toast_already_reg": "এই ওয়ালেট আগে থেকেই রেজিস্টার্ড! ড্যাশবোর্ড খুলছে...", "toast_enter_preview": "ইউজার ID, ইউজারনেম বা 0x... অ্যাড্রেস লিখুন।", "toast_not_found": "POL-TITAN কন্ট্র্যাক্টে অ্যাকাউন্ট পাওয়া যায়নি।", "toast_sync_failed": "অ্যাকাউন্ট ডেটা সিঙ্ক করা যায়নি।", "toast_view_only_tx": "ভিউ-অনলি মোড চালু আছে। লেনদেনের জন্য ওয়ালেট লগইন করুন।", "toast_connect_first": "আগে Polygon Mainnet-এ ওয়ালেট সংযুক্ত করুন।", "toast_copied_contract": "কন্ট্র্যাক্ট অ্যাড্রেস কপি হয়েছে!", "toast_copied_ref": "রেফারেল লিংক কপি হয়েছে!", "toast_copied_wallet_ref": "ওয়ালেট রেফারেল লিংক কপি হয়েছে!", "toast_refreshing": "লাইভ পলিগন ডেটা রিফ্রেশ হচ্ছে...", "toast_sponsor_not_found": "স্পন্সর ID পাওয়া যায়নি। সঠিক ID বা ইউজারনেম লিখুন।", "toast_recipient_not_found": "প্রাপকের ID পাওয়া যায়নি। আবার চেষ্টা করুন।"}, "es": {"app_tagline": "Polygon Mainnet • Entrada 200 POL • Protocolo Tope 5x", "rpc_connecting": "Conectando RPC...", "rpc_live": "En Vivo · Polygon", "rpc_live_full": "En Vivo · Polygon RPC", "rpc_busy": "RPC Ocupado", "rpc_offline": "RPC Sin Conexión", "pool_label": "Fondo", "day_label": "Día", "mobile_wallet_warn": "Abre poltitan.online dentro del navegador DApp de MetaMask, Trust Wallet o TokenPocket.", "wrong_net_auth": "¡Red incorrecta! Cambia a Polygon Mainnet (137).", "btn_switch": "Cambiar", "btn_switch_network": "Cambiar Red", "tab_login": "Iniciar Sesión", "tab_join": "Nuevo Registro", "btn_auto_login": "Inicio Automático con Billetera", "login_hint": "Las billeteras registradas abren el Panel directamente; las nuevas abren Registro.", "or_preview": "O PREVISUALIZAR UNA CUENTA", "lbl_preview_input": "Ingresa ID, Usuario o Billetera (0x...)", "ph_preview_input": "ej. PolTitan o 0x...", "btn_preview_account": "Ver Cuenta en Vivo (Solo Lectura)", "lbl_activation_pkg": "Paquete de Activación", "lbl_cap_badge": "Tope 5x = 1,000 POL", "lbl_wallet": "Billetera", "lbl_balance": "Saldo", "not_connected": "No Conectada", "lbl_sponsor_input": "ID, Usuario o Billetera del Patrocinador (0x...)", "ph_sponsor_input": "ej. PolTitan o 0x...", "btn_register_activate": "Registrar y Activar (200 POL)", "join_hint": "Después de registrarte, puedes configurar tu usuario permanente en el Panel.", "wrong_net_top": "Red incorrecta. Cambia a Polygon Mainnet (137).", "solvency_banner": "Firewall de Solvencia Activo — Déficit:", "view_only_banner": "Modo Solo Lectura — Inicia sesión con tu billetera para operar.", "btn_login_wallet": "Conectar Billetera", "nav_grp_account": "Cuenta", "nav_dashboard": "Panel Principal", "nav_level_tree": "Árbol Diario de Niveles", "nav_withdraw": "Retiros y Ganancias", "nav_retopup": "Recarga y Recompra", "nav_grp_team": "Equipo y Fondos", "nav_direct_team": "Equipo Directo y Referidos", "nav_nft_pool": "Fondo NFT y Reclamos", "nav_grp_protocol": "Protocolo", "nav_protocol": "Estadísticas del Contrato", "nav_creator": "Controles de Bóveda Creador", "nav_grp_lang": "Idioma", "nav_logout": "Cerrar Sesión / Cambiar Cuenta", "status_active": "Activo", "status_inactive": "Límite Alcanzado / Inactivo", "lbl_sponsor": "Patrocinador", "btn_menu": "Menú", "lbl_cap_progress": "Progreso Tope 5x", "lbl_remaining_cap": "Tope Restante", "lbl_utc_cutoff": "Corte UTC", "btn_withdraw": "Retirar", "btn_retopup": "Recargar", "titan_rate_title": "Valor de 1 Titán Hoy", "titan_rate_live": "Tasa Diaria en Vivo", "titan_rate_pool": "Fondo Diario:", "titan_rate_active": "Titanes Activos:", "titan_rate_tap": "Toca para abrir el Árbol Diario", "hdr_failed_transfer": "Transferencia Fallida Recuperable", "desc_failed_transfer": "Tu saldo de transferencia fallida está seguro en el contrato. Reclámalo abajo.", "btn_claim_failed": "Reclamar Saldo Fallido", "hdr_custom_username": "Crear Usuario Personalizado (1 Vez)", "badge_permanent": "Permanente", "desc_custom_username": "4–20 letras/números sin espacios. Será tu enlace permanente de referido.", "ph_new_username": "ej. titanuser01", "btn_check": "Verificar", "btn_save_username": "Guardar Usuario Permanentemente", "kpi_net_withdraw": "Retiro Neto", "kpi_gross": "Bruto:", "kpi_directs": "Socios Directos", "kpi_tap_team": "Ver lista de equipo", "kpi_active_titans": "Mis Titanes Activos", "kpi_q_uq": "Calificados / No Calificados", "kpi_repurchase": "Saldo Recompra", "kpi_retopup_transfer": "Recargar / Transferir", "hdr_live_earnings": "Saldos de Ganancias en Vivo", "lbl_hold_bal": "Saldo Retenido", "lbl_pending_daily": "Diario Pendiente", "lbl_pending_royalty": "Regalías Pendientes", "hdr_your_ref_link": "Tu Enlace de Referido", "badge_live_link": "Enlace Activo", "btn_copy": "Copiar", "btn_copy_0x_link": "Copiar Enlace 0x", "btn_whatsapp": "WhatsApp", "hdr_daily_level_tree": "Árbol Diario y Genealogía de Titanes", "btn_scan_tree": "Escanear / Actualizar Árbol", "desc_level_tree": "Revisa cada ID por nivel (L1–L11), estado activo, tus Titanes y días pagados (ciclo de 50 días).", "lt_my_titans": "Mis Titanes Activos", "lt_today_rate": "1 Titán Hoy", "lt_genealogy_ids": "IDs Genealogía", "lt_active_ids": "IDs Activos", "lt_filter_all": "Todos los Niveles", "lt_level_prefix": "Nivel", "lt_directs_tag": "Directos", "lt_titans_tag": "Titanes", "lt_th_id": "ID / Usuario", "lt_th_status": "Estado", "lt_th_days": "Días Pagados (50d)", "lt_th_action": "Acción", "lt_no_ids": "Aún no hay IDs en este nivel.", "lt_scanning": "Escaneando niveles en Polygon...", "lt_btn_inspect": "Inspeccionar", "lt_qualified": "Calificado", "lt_unqualified": "No Calificado", "lt_direct_role": "Directo L1", "lt_days_suffix": "/ 50 Días", "lt_active_window": "Activo (50d)", "lt_completed": "50 / 50 Listo", "hdr_withdraw_summary": "Resumen de Retiros y Pagos", "badge_solvency": "Solvencia Protegida", "lbl_withdrawable_gross": "Bruto Retirable", "lbl_net_to_wallet": "Neto a Billetera", "btn_withdraw_avail": "Retirar POL Disponible", "hdr_batch_sync": "Sincronización por Lotes", "badge_gas_opt": "Optimizador Gas", "desc_batch_sync": "Sincroniza ganancias diarias en lotes (1–365 días).", "btn_sync_days": "Sincronizar Días", "hdr_flex_retopup": "Recarga Flexible", "badge_expand_cap": "Ampliar Tope 5x", "lbl_avail_rep": "Saldo de Recompra Disponible:", "lbl_total_retopup": "Monto Total de Recarga (POL)", "lbl_use_rep": "Usar Saldo de Recompra (POL)", "btn_use_max": "Usar Máx", "lbl_from_rep": "De Recompra", "lbl_fresh_pol": "POL Nuevo de Billetera", "btn_confirm_retopup": "Confirmar Recarga", "hdr_transfer_rep": "Transferir POL de Recompra", "lbl_recipient": "ID, Usuario o Dirección Destinatario (0x...)", "ph_recipient": "ID, Usuario o 0x...", "lbl_amount_pol": "Monto (POL)", "btn_max": "Máx", "btn_transfer_rep": "Transferir POL de Recompra", "hdr_share_ref": "Compartir Enlace de Referido", "hdr_direct_referrals": "Referidos Directos", "lbl_directs": "Directos", "th_wallet": "Billetera", "th_actions": "Acciones", "empty_directs": "Aún no tienes referidos directos.", "hdr_nft_pool": "Fondo de Recompensas NFT", "lbl_nft_frozen": "Parte Congelada NFT", "lbl_claimable_now": "Reclamable Ahora", "lbl_claim_status": "Estado de Reclamo", "lbl_unlock_cd": "Cuenta Regresiva", "lbl_global_nft_pool": "Saldo Global Fondo NFT", "lbl_frozen_nft_pool": "Saldo Congelado Fondo NFT", "lbl_eligible_nft_users": "Usuarios Elegibles NFT", "btn_claim_nft": "Reclamar Fondo NFT", "hdr_protocol_overview": "Resumen del Protocolo en Vivo", "lbl_smart_contract": "Contrato Inteligente", "lbl_next_utc": "Próximo Corte UTC", "lbl_contract_pol_bal": "Saldo POL del Contrato", "lbl_tracked_liab": "Pasivos Registrados", "lbl_daily_pool_bal": "Saldo del Fondo Diario", "lbl_daily_reserved": "Reservado Diario para Reclamo", "lbl_active_q_titans": "Titanes Calificados Activos", "lbl_active_uq_titans": "Titanes No Calificados Activos", "lbl_royalty_achievers": "Ganadores de Regalías", "lbl_nft_pool_bal": "Saldo del Fondo NFT", "lbl_total_rep_pool": "Fondo Total de Recompra", "lbl_total_hold_pool": "Fondo Total Retenido", "btn_view_polygonscan": "Ver Contrato en PolygonScan", "hdr_creator_vault": "Solvencia y Bóveda del Creador", "lbl_live_shortfall": "Déficit en Vivo", "lbl_alert_active": "Alerta Activa", "lbl_contract_cash": "Efectivo del Contrato", "lbl_est_outflow": "Salida Diaria Est.", "lbl_est_runway": "Duración Est.", "lbl_work_restarted": "Trabajo Reiniciado", "lbl_total_refilled": "Total Recargado Creador", "lbl_total_swept": "Total Barrido Histórico", "lbl_total_autorec": "Total Auto-Recuperado", "lbl_sweep_count": "Conteo de Barridos", "lbl_next_sweep": "Próximo Barrido 90 Días", "hdr_refill_shortfall": "Recargar Déficit", "btn_fill_exact": "Llenar Déficit Exacto", "btn_refill": "Recargar", "hdr_flashover": "Recolectar Excedente", "lbl_flashover_addrs": "Direcciones con Tope (separadas por coma)", "btn_collect_flashover": "Recolectar Excedente", "hdr_sweep": "Barrido por Inactividad (90 Días)", "desc_sweep": "Habilitado solo tras 90 días continuos de inactividad.", "btn_exec_sweep": "Ejecutar Barrido 90 Días", "toast_returned_login": "Volviste a la pantalla de inicio.", "toast_wallet_not_reg": "Esta billetera aún no está registrada.", "toast_wallet_connected_join": "¡Billetera conectada! Activa tu cuenta con 200 POL.", "toast_already_reg": "¡Billetera ya registrada! Abriendo Panel...", "toast_enter_preview": "Ingresa un ID, Usuario o dirección 0x...", "toast_not_found": "Cuenta no encontrada en el contrato.", "toast_sync_failed": "Error al sincronizar datos.", "toast_view_only_tx": "Modo Solo Lectura. Conecta tu billetera para operar.", "toast_connect_first": "Conecta tu billetera en Polygon Mainnet primero.", "toast_copied_contract": "¡Dirección del contrato copiada!", "toast_copied_ref": "¡Enlace de referido copiado!", "toast_copied_wallet_ref": "¡Enlace de billetera copiado!", "toast_refreshing": "Actualizando datos en vivo...", "toast_sponsor_not_found": "ID de patrocinador no encontrado.", "toast_recipient_not_found": "ID de destinatario no encontrado."}, "ar": {"app_tagline": "شبكة بوليجون • دخول 200 POL • سقف 5x", "rpc_connecting": "جاري الاتصال...", "rpc_live": "مباشر · بوليجون", "rpc_live_full": "مباشر · بوليجون RPC", "rpc_busy": "الشبكة مشغولة", "rpc_offline": "غير متصل", "pool_label": "المجمع", "day_label": "يوم", "mobile_wallet_warn": "يرجى فتح poltitan.online داخل متصفح MetaMask أو Trust Wallet أو TokenPocket.", "wrong_net_auth": "شبكة خاطئة! يرجى التحويل إلى Polygon Mainnet (137).", "btn_switch": "تحويل", "btn_switch_network": "تحويل الشبكة", "tab_login": "تسجيل الدخول", "tab_join": "تسجيل جديد", "btn_auto_login": "دخول تلقائي بالمحفظة", "login_hint": "المحافظ المسجلة تفتح لوحة التحكم مباشرة؛ والمحافظ الجديدة تفتح التسجيل.", "or_preview": "أو معاينة أي حساب", "lbl_preview_input": "أدخل رقم ID أو اسم المستخدم أو المحفظة (0x...)", "ph_preview_input": "مثال PolTitan أو 0x...", "btn_preview_account": "معاينة الحساب المباشر", "lbl_activation_pkg": "باقة التفعيل", "lbl_cap_badge": "سقف 5x = 1,000 POL", "lbl_wallet": "المحفظة", "lbl_balance": "الرصيد", "not_connected": "غير متصل", "lbl_sponsor_input": "معرف أو اسم أو محفظة الراعي (0x...)", "ph_sponsor_input": "مثال PolTitan أو 0x...", "btn_register_activate": "تسجيل وتفعيل (200 POL)", "join_hint": "بعد التسجيل يمكنك تعيين اسم مستخدم مخصص دائم من لوحة التحكم.", "wrong_net_top": "شبكة خاطئة. يرجى التحويل إلى Polygon (137).", "solvency_banner": "جدار الملاءة نشط — العجز المباشر:", "view_only_banner": "وضع العرض فقط — سجل الدخول بمحفظتك لإجراء المعاملات.", "btn_login_wallet": "دخول بالمحفظة", "nav_grp_account": "الحساب", "nav_dashboard": "لوحة التحكم", "nav_level_tree": "شجرة المستويات اليومية", "nav_withdraw": "السحب والأرباح", "nav_retopup": "إعادة الشحن وإعادة الشراء", "nav_grp_team": "الفريق والمجمعات", "nav_direct_team": "الفريق المباشر والإحالة", "nav_nft_pool": "مجمع NFT والمطالبات", "nav_grp_protocol": "البروتوكول", "nav_protocol": "إحصائيات العقد", "nav_creator": "تحكم خزينة المنشئ", "nav_grp_lang": "اللغة", "nav_logout": "تسجيل الخروج / تبديل الحساب", "status_active": "نشط", "status_inactive": "مكتمل السقف / غير نشط", "lbl_sponsor": "الراعي", "btn_menu": "القائمة", "lbl_cap_progress": "تقدم سقف الأرباح 5x", "lbl_remaining_cap": "السقف المتبقي", "lbl_utc_cutoff": "توقيت UTC", "btn_withdraw": "سحب", "btn_retopup": "إعادة شحن", "titan_rate_title": "قيمة 1 تايتن اليوم", "titan_rate_live": "السعر اليومي المباشر", "titan_rate_pool": "المجمع اليومي:", "titan_rate_active": "التايتنز النشطون:", "titan_rate_tap": "انقر لفتح شجرة المستويات اليومية", "hdr_failed_transfer": "استرداد التحويلات الفاشلة", "desc_failed_transfer": "رصيد التحويل الفاشل محفوظ بأمان في العقد. يمكنك المطالبة به أدناه.", "btn_claim_failed": "استرداد الرصيد", "hdr_custom_username": "تعيين اسم مستخدم دائم (مرة واحدة)", "badge_permanent": "دائم", "desc_custom_username": "4–20 حرفاً أو رقماً بدون مسافات.", "ph_new_username": "مثال titanuser01", "btn_check": "تحقق", "btn_save_username": "حفظ اسم المستخدم دائماً", "kpi_net_withdraw": "صافي السحب", "kpi_gross": "الإجمالي:", "kpi_directs": "الشركاء المباشرون", "kpi_tap_team": "عرض الفريق", "kpi_active_titans": "التايتنز النشطون لدي", "kpi_q_uq": "مؤهل / غير مؤهل", "kpi_repurchase": "رصيد إعادة الشراء", "kpi_retopup_transfer": "شحن / تحويل", "hdr_live_earnings": "أرصدة الأرباح المباشرة", "lbl_hold_bal": "الرصيد المحتجز", "lbl_pending_daily": "اليومي المعلق", "lbl_pending_royalty": "المكافآت المعلقة", "hdr_your_ref_link": "رابط الإحالة الخاص بك", "badge_live_link": "رابط مباشر", "btn_copy": "نسخ", "btn_copy_0x_link": "نسخ رابط 0x", "btn_whatsapp": "واتساب", "hdr_daily_level_tree": "شجرة المستويات اليومية والأنساب", "btn_scan_tree": "فحص / تحديث الشجرة", "desc_level_tree": "استعرض جميع المعرفات في مستوياتك (L1–L11)، حالة النشاط، عدد التايتنز وأيام الدفع (دورة 50 يوماً).", "lt_my_titans": "التايتنز النشطون لدي", "lt_today_rate": "1 تايتن اليوم", "lt_genealogy_ids": "معرفات الشبكة", "lt_active_ids": "المعرفات النشطة", "lt_filter_all": "كل المستويات", "lt_level_prefix": "مستوى", "lt_directs_tag": "مباشر", "lt_titans_tag": "تايتنز", "lt_th_id": "المعرف / المستخدم", "lt_th_status": "الحالة", "lt_th_days": "الأيام المدفوعة (50d)", "lt_th_action": "إجراء", "lt_no_ids": "لا توجد معرفات في هذا المستوى بعد.", "lt_scanning": "جاري فحص شجرة المستويات...", "lt_btn_inspect": "عرض", "lt_qualified": "مؤهل", "lt_unqualified": "غير مؤهل", "lt_direct_role": "مباشر L1", "lt_days_suffix": "/ 50 يوم", "lt_active_window": "نشط (50 يوم)", "lt_completed": "50 / 50 مكتمل", "hdr_withdraw_summary": "ملخص السحب والمدفوعات", "badge_solvency": "محمي بالملاءة", "lbl_withdrawable_gross": "الإجمالي القابل للسحب", "lbl_net_to_wallet": "الصافي للمحفظة", "btn_withdraw_avail": "سحب POL المتاح", "hdr_batch_sync": "مزامنة الحساب بالدفعات", "badge_gas_opt": "توفير الغاز", "desc_batch_sync": "قم بمزامنة الأرباح اليومية على دفعات (1–365 يوماً).", "btn_sync_days": "مزامنة الأيام", "hdr_flex_retopup": "إعادة شحن مرنة", "badge_expand_cap": "توسيع سقف 5x", "lbl_avail_rep": "رصيد إعادة الشراء المتاح:", "lbl_total_retopup": "إجمالي مبلغ إعادة الشحن (POL)", "lbl_use_rep": "استخدام رصيد إعادة الشراء (POL)", "btn_use_max": "الحد الأقصى", "lbl_from_rep": "من إعادة الشراء", "lbl_fresh_pol": "POL جديد من المحفظة", "btn_confirm_retopup": "تأكيد إعادة الشحن", "hdr_transfer_rep": "تحويل رصيد إعادة الشراء", "lbl_recipient": "معرف أو اسم أو عنوان المستلم (0x...)", "ph_recipient": "معرف أو اسم أو 0x...", "lbl_amount_pol": "المبلغ (POL)", "btn_max": "الأقصى", "btn_transfer_rep": "تحويل POL", "hdr_share_ref": "مشاركة رابط الإحالة", "hdr_direct_referrals": "الإحالات المباشرة", "lbl_directs": "مباشر", "th_wallet": "عنوان المحفظة", "th_actions": "إجراءات", "empty_directs": "لا توجد إحالات مباشرة بعد.", "hdr_nft_pool": "مجمع مكافآت NFT", "lbl_nft_frozen": "الحصة المجمدة NFT", "lbl_claimable_now": "متاح للمطالبة الآن", "lbl_claim_status": "حالة المطالبة", "lbl_unlock_cd": "العد التنازلي", "lbl_global_nft_pool": "رصيد مجمع NFT العالمي", "lbl_frozen_nft_pool": "الرصيد المجمد لمجمع NFT", "lbl_eligible_nft_users": "المستخدمون المؤهلون", "btn_claim_nft": "المطالبة بصندوق NFT", "hdr_protocol_overview": "نظرة عامة على البروتوكول", "lbl_smart_contract": "العقد الذكي", "lbl_next_utc": "القطع القادم UTC", "lbl_contract_pol_bal": "رصيد العقد POL", "lbl_tracked_liab": "الالتزامات المتتبعة", "lbl_daily_pool_bal": "رصيد المجمع اليومي", "lbl_daily_reserved": "المحجوز اليومي للمطالبة", "lbl_active_q_titans": "التايتنز المؤهلون النشطون", "lbl_active_uq_titans": "التايتنز غير المؤهلين النشطين", "lbl_royalty_achievers": "حائزو المكافآت", "lbl_nft_pool_bal": "رصيد مجمع NFT", "lbl_total_rep_pool": "إجمالي مجمع إعادة الشراء", "lbl_total_hold_pool": "إجمالي المجمع المحتجز", "btn_view_polygonscan": "عرض العقد على PolygonScan", "hdr_creator_vault": "خزينة المنشئ والملاءة", "lbl_live_shortfall": "العجز المباشر", "lbl_alert_active": "التنبيه نشط", "lbl_contract_cash": "الرصيد النقدي للعقد", "lbl_est_outflow": "التدفق اليومي المقدر", "lbl_est_runway": "المدة المقدرة", "lbl_work_restarted": "إعادة التشغيل بعد المسح", "lbl_total_refilled": "إجمالي إعادة التعبئة", "lbl_total_swept": "إجمالي المسح التاريخي", "lbl_total_autorec": "إجمالي الاسترداد التلقائي", "lbl_sweep_count": "عدد عمليات المسح", "lbl_next_sweep": "المسح القادم (90 يوماً)", "hdr_refill_shortfall": "تعبئة العجز", "btn_fill_exact": "ملء العجز بالضبط", "btn_refill": "تعبئة", "hdr_flashover": "تحصيل الفائض", "lbl_flashover_addrs": "عناوين المحافظ المكتملة", "btn_collect_flashover": "تحصيل الفائض", "hdr_sweep": "مسح عدم النشاط (90 يوماً)", "desc_sweep": "يتفعل فقط بعد 90 يوماً من عدم النشاط.", "btn_exec_sweep": "تنفيذ مسح 90 يوماً", "toast_returned_login": "تم الرجوع إلى شاشة الدخول.", "toast_wallet_not_reg": "هذه المحفظة غير مسجلة بعد.", "toast_wallet_connected_join": "تم ربط المحفظة! أكمل التفعيل بـ 200 POL.", "toast_already_reg": "المحفظة مسجلة مسبقاً! جاري فتح لوحة التحكم...", "toast_enter_preview": "أدخل رقم ID أو اسم مستخدم أو عنوان 0x...", "toast_not_found": "الحساب غير موجود في العقد.", "toast_sync_failed": "فشل مزامنة بيانات الحساب.", "toast_view_only_tx": "وضع العرض فقط. سجل الدخول بمحفظتك.", "toast_connect_first": "يرجى ربط محفظتك على شبكة Polygon أولاً.", "toast_copied_contract": "تم نسخ عنوان العقد!", "toast_copied_ref": "تم نسخ رابط الإحالة!", "toast_copied_wallet_ref": "تم نسخ رابط المحفظة!", "toast_refreshing": "جاري تحديث البيانات...", "toast_sponsor_not_found": "لم يتم العثور على معرف الراعي.", "toast_recipient_not_found": "لم يتم العثور على معرف المستلم."}, "fr": {"app_tagline": "Polygon Mainnet • Entrée 200 POL • Protocole Plafond 5x", "rpc_connecting": "Connexion RPC...", "rpc_live": "En Direct · Polygon", "rpc_live_full": "En Direct · Polygon RPC", "rpc_busy": "RPC Occupé", "rpc_offline": "RPC Hors Ligne", "pool_label": "Pool", "day_label": "Jour", "mobile_wallet_warn": "Ouvrez poltitan.online dans le navigateur DApp MetaMask, Trust Wallet ou TokenPocket.", "wrong_net_auth": "Mauvais réseau ! Passez sur Polygon Mainnet (137).", "btn_switch": "Changer", "btn_switch_network": "Changer de Réseau", "tab_login": "Connexion", "tab_join": "Inscription", "btn_auto_login": "Connexion Automatique Portefeuille", "login_hint": "Les portefeuilles enregistrés ouvrent le Tableau de Bord ; les nouveaux ouvrent l'Inscription.", "or_preview": "OU PRÉVISUALISER UN COMPTE", "lbl_preview_input": "Entrez ID, Nom d'utilisateur ou Adresse (0x...)", "ph_preview_input": "ex. PolTitan ou 0x...", "btn_preview_account": "Aperçu du Compte (Lecture Seule)", "lbl_activation_pkg": "Pack d'Activation", "lbl_cap_badge": "Plafond 5x = 1,000 POL", "lbl_wallet": "Portefeuille", "lbl_balance": "Solde", "not_connected": "Non Connecté", "lbl_sponsor_input": "ID, Utilisateur ou Adresse du Parrain (0x...)", "ph_sponsor_input": "ex. PolTitan ou 0x...", "btn_register_activate": "S'inscrire et Activer (200 POL)", "join_hint": "Après inscription, configurez votre nom d'utilisateur permanent sur le Tableau de Bord.", "wrong_net_top": "Mauvais réseau. Passez sur Polygon Mainnet (137).", "solvency_banner": "Pare-feu de Solvabilité Actif — Déficit :", "view_only_banner": "Mode Lecture Seule — Connectez votre portefeuille pour effectuer des transactions.", "btn_login_wallet": "Connexion Portefeuille", "nav_grp_account": "Compte", "nav_dashboard": "Tableau de Bord", "nav_level_tree": "Arbre Quotidien", "nav_withdraw": "Retraits et Gains", "nav_retopup": "Recharge et Rachat", "nav_grp_team": "Équipe et Pools", "nav_direct_team": "Équipe Directe et Parrainage", "nav_nft_pool": "Pool NFT et Réclamations", "nav_grp_protocol": "Protocole", "nav_protocol": "Statistiques du Contrat", "nav_creator": "Contrôles Coffre Créateur", "nav_grp_lang": "Langue", "nav_logout": "Déconnexion / Changer de Compte", "status_active": "Actif", "status_inactive": "Plafonné / Inactif", "lbl_sponsor": "Parrain", "btn_menu": "Menu", "lbl_cap_progress": "Plafond 5x", "lbl_remaining_cap": "Plafond Restant", "lbl_utc_cutoff": "Coupure UTC", "btn_withdraw": "Retirer", "btn_retopup": "Recharger", "titan_rate_title": "Valeur de 1 Titan Aujourd'hui", "titan_rate_live": "Taux Quotidien Live", "titan_rate_pool": "Pool Quotidien :", "titan_rate_active": "Titans Actifs :", "titan_rate_tap": "Appuyez pour ouvrir l'Arbre Quotidien", "hdr_failed_transfer": "Transfert Échoué Récupérable", "desc_failed_transfer": "Votre solde de transfert échoué est sécurisé dans le contrat. Réclamez-le ci-dessous.", "btn_claim_failed": "Réclamer le Solde", "hdr_custom_username": "Nom d'Utilisateur Permanent (1 Fois)", "badge_permanent": "Permanent", "desc_custom_username": "4–20 lettres/chiffres sans espace.", "ph_new_username": "ex. titanuser01", "btn_check": "Vérifier", "btn_save_username": "Enregistrer Définitivement", "kpi_net_withdraw": "Retrait Net", "kpi_gross": "Brut :", "kpi_directs": "Partenaires Directs", "kpi_tap_team": "Voir l'équipe", "kpi_active_titans": "Mes Titans Actifs", "kpi_q_uq": "Qualifiés / Non Qualifiés", "kpi_repurchase": "Solde Rachat", "kpi_retopup_transfer": "Recharger / Transférer", "hdr_live_earnings": "Soldes de Gains en Direct", "lbl_hold_bal": "Solde Retenu", "lbl_pending_daily": "Quotidien En Attente", "lbl_pending_royalty": "Redevances En Attente", "hdr_your_ref_link": "Votre Lien de Parrainage", "badge_live_link": "Lien Actif", "btn_copy": "Copier", "btn_copy_0x_link": "Copier Lien 0x", "btn_whatsapp": "WhatsApp", "hdr_daily_level_tree": "Arbre Quotidien et Généalogie Titans", "btn_scan_tree": "Scanner / Actualiser", "desc_level_tree": "Suivez chaque ID par niveau (L1–L11), statut actif, total de Titans et jours payés (cycle 50 jours).", "lt_my_titans": "Mes Titans Actifs", "lt_today_rate": "1 Titan Aujourd'hui", "lt_genealogy_ids": "IDs Généalogie", "lt_active_ids": "IDs Actifs", "lt_filter_all": "Tous les Niveaux", "lt_level_prefix": "Niveau", "lt_directs_tag": "Directs", "lt_titans_tag": "Titans", "lt_th_id": "ID / Utilisateur", "lt_th_status": "Statut", "lt_th_days": "Jours Payés (50j)", "lt_th_action": "Action", "lt_no_ids": "Aucun ID dans ce niveau pour le moment.", "lt_scanning": "Analyse des niveaux sur Polygon...", "lt_btn_inspect": "Voir", "lt_qualified": "Qualifié", "lt_unqualified": "Non Qualifié", "lt_direct_role": "Direct L1", "lt_days_suffix": "/ 50 Jours", "lt_active_window": "Actif (50j)", "lt_completed": "50 / 50 Terminé", "hdr_withdraw_summary": "Résumé des Retraits et Paiements", "badge_solvency": "Solvabilité Protégée", "lbl_withdrawable_gross": "Brut Retirable", "lbl_net_to_wallet": "Net vers Portefeuille", "btn_withdraw_avail": "Retirer les POL Disponibles", "hdr_batch_sync": "Synchronisation par Lots", "badge_gas_opt": "Optimiseur Gaz", "desc_batch_sync": "Synchronisez les gains quotidiens par lots (1–365 jours).", "btn_sync_days": "Synchroniser", "hdr_flex_retopup": "Recharge Flexible", "badge_expand_cap": "Étendre Plafond 5x", "lbl_avail_rep": "Solde de Rachat Disponible :", "lbl_total_retopup": "Montant Total de Recharge (POL)", "lbl_use_rep": "Utiliser le Solde de Rachat (POL)", "btn_use_max": "Max", "lbl_from_rep": "Depuis Rachat", "lbl_fresh_pol": "POL Frais du Portefeuille", "btn_confirm_retopup": "Confirmer la Recharge", "hdr_transfer_rep": "Transférer POL de Rachat", "lbl_recipient": "ID, Utilisateur ou Adresse Destinataire (0x...)", "ph_recipient": "ID, Utilisateur ou 0x...", "lbl_amount_pol": "Montant (POL)", "btn_max": "Max", "btn_transfer_rep": "Transférer POL de Rachat", "hdr_share_ref": "Partager Votre Lien de Parrainage", "hdr_direct_referrals": "Filleuls Directs", "lbl_directs": "Directs", "th_wallet": "Portefeuille", "th_actions": "Actions", "empty_directs": "Aucun filleul direct pour le moment.", "hdr_nft_pool": "Pool de Récompenses NFT", "lbl_nft_frozen": "Part Gelée NFT", "lbl_claimable_now": "Réclamable Maintenant", "lbl_claim_status": "Statut Réclamation", "lbl_unlock_cd": "Compte à Rebours", "lbl_global_nft_pool": "Solde Global Pool NFT", "lbl_frozen_nft_pool": "Solde Gelé Pool NFT", "lbl_eligible_nft_users": "Utilisateurs Éligibles NFT", "btn_claim_nft": "Réclamer le Fonds NFT", "hdr_protocol_overview": "Aperçu du Protocole en Direct", "lbl_smart_contract": "Contrat Intelligent", "lbl_next_utc": "Prochaine Coupure UTC", "lbl_contract_pol_bal": "Solde POL du Contrat", "lbl_tracked_liab": "Passifs Suivis", "lbl_daily_pool_bal": "Solde Pool Quotidien", "lbl_daily_reserved": "Réservé Quotidien", "lbl_active_q_titans": "Titans Qualifiés Actifs", "lbl_active_uq_titans": "Titans Non Qualifiés Actifs", "lbl_royalty_achievers": "Gagnants Royalties", "lbl_nft_pool_bal": "Solde Pool NFT", "lbl_total_rep_pool": "Pool Total Rachat", "lbl_total_hold_pool": "Pool Total Retenu", "btn_view_polygonscan": "Voir le Contrat sur PolygonScan", "hdr_creator_vault": "Solvabilité et Coffre Créateur", "lbl_live_shortfall": "Déficit en Direct", "lbl_alert_active": "Alerte Active", "lbl_contract_cash": "Solde Cash Contrat", "lbl_est_outflow": "Sortie Quotidienne Est.", "lbl_est_runway": "Autonomie Est.", "lbl_work_restarted": "Reprise Après Balayage", "lbl_total_refilled": "Total Rechargé Créateur", "lbl_total_swept": "Total Balayé Historique", "lbl_total_autorec": "Total Auto-Récupéré", "lbl_sweep_count": "Nombre de Balayages", "lbl_next_sweep": "Prochain Balayage 90j", "hdr_refill_shortfall": "Combler le Déficit", "btn_fill_exact": "Déficit Exact", "btn_refill": "Combler", "hdr_flashover": "Collecter Excédent Plafonné", "lbl_flashover_addrs": "Adresses Plafonnées (virgule ou nouvelle ligne)", "btn_collect_flashover": "Collecter Excédent", "hdr_sweep": "Balayage d'Inactivité (90 Jours)", "desc_sweep": "Activé uniquement après 90 jours continus d'inactivité.", "btn_exec_sweep": "Exécuter le Balayage 90j", "toast_returned_login": "Retour à l'écran de connexion.", "toast_wallet_not_reg": "Ce portefeuille n'est pas encore enregistré.", "toast_wallet_connected_join": "Portefeuille connecté ! Activez avec 200 POL.", "toast_already_reg": "Portefeuille déjà enregistré ! Ouverture du Tableau de Bord...", "toast_enter_preview": "Entrez un ID, Nom d'utilisateur ou adresse 0x...", "toast_not_found": "Compte introuvable dans le contrat.", "toast_sync_failed": "Échec de synchronisation des données.", "toast_view_only_tx": "Mode Lecture Seule actif. Connectez votre portefeuille.", "toast_connect_first": "Connectez votre portefeuille sur Polygon Mainnet d'abord.", "toast_copied_contract": "Adresse du contrat copiée !", "toast_copied_ref": "Lien de parrainage copié !", "toast_copied_wallet_ref": "Lien portefeuille copié !", "toast_refreshing": "Actualisation des données en direct...", "toast_sponsor_not_found": "ID parrain introuvable.", "toast_recipient_not_found": "ID destinataire introuvable."}};

const state = {
  lang: "en",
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
  levelsCounts: [0n, 0n, 0n, 0n, 0n, 0n, 0n, 0n, 0n, 0n],
  creatorStatus: null,
  oneTitanPol: 0,
  utcCountdownSec: 0,
  nftCountdownSec: 0,
  sweepCountdownSec: 0,
  timerHandle: null,
  treeScanning: false,
  treeLoadedFor: null,
  treeFilter: "all",
  treeLevelsData: {}, // level (1..11) -> array of node objects
  joinDaysCache: new Map()
};

const $ = (id) => document.getElementById(id);

// =========================================================================
// LANGUAGE TRANSLATOR (DEFAULT: ENGLISH)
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

  ["authLangSelect", "headerLangSelect", "drawerLangSelect"].forEach((id) => {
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

  // Re-render dynamic level tree labels if already loaded
  if (state.treeLoadedFor) {
    renderLevelFilterPills();
    renderGenealogyLevels();
  }
}

function initLanguage() {
  // Default to English ("en") unless user previously selected another language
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

  if (viewId === "viewLevelTree") {
    const activeAddr = state.isViewOnly ? state.viewingAddress : state.userAddress;
    if (activeAddr && state.treeLoadedFor !== activeAddr.toLowerCase()) {
      scanDailyLevelTree(activeAddr, false);
    }
  }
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
  state.treeLoadedFor = null;
  toggleSideMenu(false);
  $("appShell").classList.add("hidden");
  $("authOverlay").classList.remove("hidden");
  switchAuthTab("login");
  showToast(t("toast_returned_login"), "info");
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
// READ-ONLY POLYGON RPC & PUBLIC OVERVIEW (TOTAL USERS HIDDEN)
// =========================================================================
async function initReadProvider() {
  for (const url of POLTITAN_CONFIG.RPC_URLS) {
    try {
      const provider = new ethers.JsonRpcProvider(url, POLTITAN_CONFIG.CHAIN_ID, { staticNetwork: true });
      await provider.getBlockNumber();
      state.readProvider = provider;
      state.readContract = new ethers.Contract(POLTITAN_CONFIG.CONTRACT_ADDRESS, POLTITAN_ABI, provider);
      $("authRpcBadge").textContent = t("rpc_live");
      $("authRpcBadge").className = "status-badge badge-green";
      $("rpcStatusBadge").textContent = t("rpc_live_full");
      return true;
    } catch (e) {
      console.warn("RPC failed, trying next:", url, e?.message);
    }
  }
  $("authRpcBadge").textContent = t("rpc_busy");
  $("authRpcBadge").className = "status-badge badge-red";
  $("rpcStatusBadge").textContent = t("rpc_offline");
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

    // Compute Today's 1 Titan = ? POL from live dailyPoolBalance & active titans
    const totalActiveTitans = Number(ov.activeQualifiedTitans || 0n) + Number(ov.activeUnqualifiedTitans || 0n);
    const dailyPoolPol = Number(ethers.formatEther(ov.dailyPoolBalance || 0n));
    state.oneTitanPol = totalActiveTitans > 0 ? (dailyPoolPol / totalActiveTitans) : 0;
    const oneTitanStr = `${state.oneTitanPol.toFixed(4)} POL`;

    // Auth gate live counters (Total Users intentionally hidden)
    $("authContractBal").textContent = fmtPol(ov.contractPolBalance, 2);
    $("authTitanRate").textContent = state.oneTitanPol.toFixed(4);

    // Dashboard & Level Tree Today's 1 Titan Rate
    $("dashOneTitanPol").textContent = oneTitanStr;
    $("dashDailyPoolMini").textContent = `${fmtPol(ov.dailyPoolBalance, 2)} POL`;
    $("dashGlobalTitansMini").textContent = totalActiveTitans.toString();
    $("ltTodayTitanPol").textContent = oneTitanStr;
    $("ovOneTitanPol").textContent = oneTitanStr;

    // Protocol overview panel (Total Users intentionally excluded)
    $("protocolDayChip").textContent = `${t("day_label")}: ${day.toString()}`;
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
// WALLET CONNECT, NETWORK SWITCH & PREVIEW MODE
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
    if (!silent) showToast(t("mobile_wallet_warn"), "warn");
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
  state.treeLoadedFor = null;
  updateNetworkUI();
  await loadAccountDashboard(state.viewingAddress, true);
}

async function handlePreviewAccount() {
  const raw = ($("previewAddressInput").value || "").trim();
  if (!raw) {
    showToast(t("toast_enter_preview"), "warn");
    return;
  }

  const btn = $("previewAccountBtn");
  const origHtml = btn.innerHTML;
  btn.disabled = true;
  btn.textContent = "Searching on Polygon...";

  try {
    const resolvedAddr = await resolveUserIdentifier(raw);
    if (!resolvedAddr) {
      showToast(t("toast_not_found"), "warn");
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
    state.levelsCounts = levels;
    const isRegistered = BigInt(dash.userId) > 0n;

    if (!isRegistered) {
      if (viewOnly) {
        showToast(t("toast_wallet_not_reg"), "warn");
        return;
      }
      $("appShell").classList.add("hidden");
      $("authOverlay").classList.remove("hidden");
      switchAuthTab("join");
      showToast(t("toast_wallet_connected_join"), "info");
      return;
    }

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
    showToast(t("toast_sync_failed"), "error");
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

  $("uStatusBadge").textContent = d.isActive ? t("status_active") : t("status_inactive");
  $("uStatusBadge").className = d.isActive ? "status-badge badge-green" : "status-badge badge-gold";

  $("uSponsor").textContent = shortAddr(d.sponsor);
  $("uDirectCount").textContent = d.directCount.toString();
  $("uQualifiedTitans").textContent = d.liveQualifiedTitans.toString();
  $("uUnqualifiedTitans").textContent = d.liveUnqualifiedTitans.toString();

  // Level Tree Summary Counters
  const myTotalTitans = Number(d.liveQualifiedTitans || 0n) + Number(d.liveUnqualifiedTitans || 0n);
  $("ltMyTotalTitans").textContent = myTotalTitans.toString();
  $("ltMyQ").textContent = d.liveQualifiedTitans.toString();
  $("ltMyUQ").textContent = d.liveUnqualifiedTitans.toString();

  // Referral Links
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

  if (BigInt(d.failedTransferBalance) > 0n && !viewOnly) {
    $("uFailedBal").textContent = `${fmtPol(d.failedTransferBalance)} POL`;
    $("failedTransferBox").classList.remove("hidden");
  } else {
    $("failedTransferBox").classList.add("hidden");
  }

  const repPol = Number(ethers.formatEther(d.repurchaseBalance));
  $("retopupMaxRep").textContent = fmtPol(d.repurchaseBalance, 4);
  $("trAvailRep").textContent = fmtPol(d.repurchaseBalance, 4);
  syncRetopupCalculator(repPol);

  // Compact On-Chain Titans Count Strip (L2 - L11)
  renderCompactTitanCounts(levels);

  // Direct Referrals Table
  $("directListCount").textContent = directs.length.toString();
  const tbody = $("directReferralsBody");
  if (directs.length === 0) {
    tbody.innerHTML = `<tr><td colspan="3" class="empty-cell">${t("empty_directs")}</td></tr>`;
  } else {
    tbody.innerHTML = directs.map((addr, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td class="mono">${shortAddr(addr)}</td>
        <td>
          <div class="tbl-action-wrap">
            <button type="button" class="btn-tbl-view" data-preview-addr="${addr}">${t("lt_btn_inspect")}</button>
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

// =========================================================================
// DAILY LEVEL TREE & TITAN GENEALOGY SCANNER (L1 - L11 + 50-DAY PROGRESS)
// =========================================================================
function renderCompactTitanCounts(levels) {
  const grid = $("titansLevelsGrid");
  if (!grid) return;
  grid.innerHTML = "";
  for (let i = 0; i < 10; i++) {
    const lvlNum = i + 2;
    const cnt = BigInt(levels[i] || 0);
    const tile = document.createElement("div");
    tile.className = `lvl-mini-tile ${cnt > 0n ? "has-titans" : ""}`;
    tile.innerHTML = `<span>L${lvlNum}</span><strong>${cnt.toString()}</strong>`;
    tile.addEventListener("click", () => {
      state.treeFilter = String(lvlNum);
      renderLevelFilterPills();
      renderGenealogyLevels();
    });
    grid.appendChild(tile);
  }
}

async function fetchJoinDaysPaid(addr) {
  const key = addr.toLowerCase();
  if (state.joinDaysCache.has(key)) return state.joinDaysCache.get(key);

  const contractLower = POLTITAN_CONFIG.CONTRACT_ADDRESS.toLowerCase();
  try {
    const url = `https://polygon.blockscout.com/api?module=account&action=txlist&address=${key}&startblock=0&endblock=99999999&page=1&offset=50&sort=asc`;
    const res = await fetch(url);
    const data = await res.json();
    if (data && data.status === "1" && Array.isArray(data.result)) {
      for (const tx of data.result) {
        if (tx.isError === "1") continue;
        if ((tx.to || "").toLowerCase() === contractLower) {
          const ts = parseInt(tx.timeStamp, 10);
          if (ts > 0) {
            const elapsedDays = Math.max(0, Math.floor((Date.now() / 1000 - ts) / 86400));
            const clamped = Math.min(50, elapsedDays);
            state.joinDaysCache.set(key, clamped);
            return clamped;
          }
        }
      }
    }
  } catch {}
  state.joinDaysCache.set(key, null);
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
  progBox.classList.remove("hidden");
  progText.textContent = t("lt_scanning");

  const visited = new Set([rootAddr.toLowerCase()]);
  let currentParents = [rootAddr];
  let totalScanned = 0;
  let totalActive = 0;
  const MAX_NODES = 220;

  try {
    for (let lvl = 1; lvl <= 11; lvl++) {
      if (currentParents.length === 0 || totalScanned >= MAX_NODES) break;
      progText.textContent = `${t("lt_scanning")} (${t("lt_level_prefix")} ${lvl} / 11)`;

      // Fetch direct referrals of current level parents in small safe batches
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
            if (!visited.has(k) && totalScanned + nextAddrs.length < MAX_NODES) {
              visited.add(k);
              nextAddrs.push(child);
            }
          }
        }
      }

      if (nextAddrs.length === 0) break;

      // Fetch dashboard details for each ID in this level
      const levelNodes = [];
      for (let i = 0; i < nextAddrs.length; i += BATCH) {
        const slice = nextAddrs.slice(i, i + BATCH);
        const dashArr = await Promise.all(
          slice.map((addr) =>
            state.readContract.getUserDirectDashboard(addr)
              .then((d) => ({ addr, d }))
              .catch(() => null)
          )
        );
        for (const item of dashArr) {
          if (!item || !item.d) continue;
          const d = item.d;
          const isAct = Boolean(d.isActive);
          if (isAct) totalActive++;
          levelNodes.push({
            addr: item.addr,
            userId: d.userId.toString(),
            username: d.username && d.username.length > 0 ? d.username : `ID#${d.userId}`,
            isActive: isAct,
            directCount: Number(d.directCount || 0),
            daysPaid: null
          });
        }
      }

      state.treeLevelsData[lvl] = levelNodes;
      totalScanned += levelNodes.length;
      currentParents = nextAddrs;

      // Progressive UI update after each level
      $("ltTotalGenealogyIds").textContent = totalScanned.toString();
      $("ltTotalActiveIds").textContent = totalActive.toString();
      renderLevelFilterPills();
      renderGenealogyLevels();
    }

    state.treeLoadedFor = rootAddr.toLowerCase();

    // Background-enrich Days Paid (X / 50 Days) for discovered IDs (first 60 nodes)
    const allNodes = [];
    for (let lvl = 1; lvl <= 11; lvl++) {
      for (const n of state.treeLevelsData[lvl]) allNodes.push(n);
    }
    const toEnrich = allNodes.slice(0, 60);
    for (let i = 0; i < toEnrich.length; i += 4) {
      const batch = toEnrich.slice(i, i + 4);
      await Promise.all(
        batch.map(async (node) => {
          node.daysPaid = await fetchJoinDaysPaid(node.addr);
        })
      );
      renderGenealogyLevels();
    }
  } catch (err) {
    console.error("scanDailyLevelTree error:", err);
  } finally {
    progBox.classList.add("hidden");
    state.treeScanning = false;
  }
}

function renderLevelFilterPills() {
  const bar = $("levelFilterBar");
  if (!bar) return;

  let html = `<button type="button" class="lvl-pill ${state.treeFilter === "all" ? "active" : ""}" data-lvl-filter="all">${t("lt_filter_all")}</button>`;
  for (let l = 1; l <= 11; l++) {
    const count = (state.treeLevelsData[l] || []).length;
    const tag = l === 1 ? `L1 (${count})` : `L${l} (${count})`;
    html += `<button type="button" class="lvl-pill ${state.treeFilter === String(l) ? "active" : ""}" data-lvl-filter="${l}">${tag}</button>`;
  }
  bar.innerHTML = html;

  bar.querySelectorAll("[data-lvl-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.treeFilter = btn.dataset.lvlFilter;
      renderLevelFilterPills();
      renderGenealogyLevels();
    });
  });
}

function renderGenealogyLevels() {
  const container = $("genealogyLevelsContainer");
  if (!container) return;

  const levelsToShow = state.treeFilter === "all"
    ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
    : [parseInt(state.treeFilter, 10)];

  let html = "";
  for (const lvl of levelsToShow) {
    const nodes = state.treeLevelsData[lvl] || [];
    const activeCnt = nodes.filter((n) => n.isActive).length;
    const onChainTitanCnt = lvl >= 2 ? Number(state.levelsCounts[lvl - 2] || 0n) : nodes.length;

    // Skip empty levels in "All Levels" view unless Level 1 or onChainTitanCnt > 0
    if (state.treeFilter === "all" && nodes.length === 0 && lvl > 2 && onChainTitanCnt === 0) continue;

    const lvlTag = lvl === 1 ? t("lt_directs_tag") : `${t("lt_titans_tag")}: ${onChainTitanCnt}`;
    html += `
      <div class="level-group-card">
        <div class="level-group-head">
          <div class="lgh-title">
            <i class="fa-solid fa-layer-group"></i>
            <span>${t("lt_level_prefix")} ${lvl}</span>
          </div>
          <div class="lgh-badges">
            <span class="lgh-pill">IDs: ${nodes.length}</span>
            <span class="lgh-pill green">${t("status_active")}: ${activeCnt}</span>
            <span class="lgh-pill">${lvlTag}</span>
          </div>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>${t("lt_th_id")}</th>
                <th>${t("lt_th_status")}</th>
                <th>${t("lt_th_days")}</th>
                <th>${t("lt_th_action")}</th>
              </tr>
            </thead>
            <tbody>`;

    if (nodes.length === 0) {
      html += `<tr><td colspan="4" class="empty-cell">${t("lt_no_ids")}</td></tr>`;
    } else {
      for (const n of nodes) {
        const statusBadge = n.isActive
          ? `<span class="status-badge badge-green">${t("status_active")}</span>`
          : `<span class="status-badge badge-gold">${t("status_inactive")}</span>`;

        const roleLabel = lvl === 1
          ? t("lt_direct_role")
          : (n.directCount >= 2 ? t("lt_qualified") : t("lt_unqualified"));

        let daysHtml = "";
        if (lvl === 1) {
          daysHtml = n.daysPaid !== null
            ? `<div class="day-prog-wrap"><span class="day-prog-text">${n.daysPaid} ${t("lt_days_suffix")}</span><div class="day-prog-bar"><div class="day-prog-fill" style="width:${Math.min(100, (n.daysPaid / 50) * 100)}%"></div></div></div>`
            : `<span style="font-size:11px;color:var(--text-muted);">${t("lt_direct_role")}</span>`;
        } else if (n.daysPaid !== null) {
          const pct = Math.min(100, (n.daysPaid / 50) * 100);
          const lbl = n.daysPaid >= 50 ? t("lt_completed") : `${n.daysPaid} ${t("lt_days_suffix")}`;
          daysHtml = `
            <div class="day-prog-wrap">
              <span class="day-prog-text">${lbl}</span>
              <div class="day-prog-bar"><div class="day-prog-fill" style="width:${pct}%"></div></div>
            </div>`;
        } else {
          daysHtml = `<span style="font-size:11px;color:var(--cyan);">${n.isActive ? t("lt_active_window") : t("status_inactive")}</span>`;
        }

        html += `
          <tr>
            <td>
              <div class="user-cell-id">#${n.userId}</div>
              <div class="user-cell-name">${n.username}</div>
              <div class="user-cell-addr">${shortAddr(n.addr)}</div>
            </td>
            <td>
              ${statusBadge}
              <div><span class="role-tag">${roleLabel}</span></div>
            </td>
            <td>${daysHtml}</td>
            <td>
              <div class="tbl-action-wrap">
                <button type="button" class="btn-tbl-view" data-tree-inspect="${n.addr}">${t("lt_btn_inspect")}</button>
              </div>
            </td>
          </tr>`;
      }
    }

    html += `
            </tbody>
          </table>
        </div>
      </div>`;
  }

  if (!html) {
    html = `<div class="empty-cell">${t("lt_no_ids")}</div>`;
  }

  container.innerHTML = html;
  container.querySelectorAll("[data-tree-inspect]").forEach((btn) => {
    btn.addEventListener("click", () => openPreviewForAddress(btn.dataset.treeInspect));
  });
}

// =========================================================================
// RE-TOPUP CALCULATOR & CREATOR STATUS
// =========================================================================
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
    showToast(t("toast_view_only_tx"), "warn");
    return;
  }
  if (!state.writeContract || state.chainId !== POLTITAN_CONFIG.CHAIN_ID) {
    showToast(t("toast_connect_first"), "warn");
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
      showToast(t("toast_already_reg"), "info");
      await loadAccountDashboard(state.userAddress, false);
      return;
    }
  } catch {}

  const raw = ($("regSponsorInput").value || "").trim().replace(/^#/, "") || POLTITAN_CONFIG.DEFAULT_REF_USERNAME;
  const valueWei = ethers.parseEther(POLTITAN_CONFIG.JOIN_AMOUNT_POL);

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
      showToast(t("toast_sponsor_not_found"), "error");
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
      showToast(t("toast_recipient_not_found"), "error");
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
  // Language selectors (Auth Gate, Top Header, Side Drawer)
  ["authLangSelect", "headerLangSelect", "drawerLangSelect"].forEach((id) => {
    const el = $(id);
    if (el) el.addEventListener("change", (e) => applyLanguage(e.target.value));
  });

  $("tabBtnLogin").addEventListener("click", () => switchAuthTab("login"));
  $("tabBtnJoin").addEventListener("click", () => switchAuthTab("join"));
  $("autoLoginBtn").addEventListener("click", () => connectWallet(false, true));
  $("previewAccountBtn").addEventListener("click", handlePreviewAccount);
  $("registerBtn").addEventListener("click", handleRegister);
  $("authSwitchNetBtn").addEventListener("click", switchToPolygon);
  $("authCopyContractBtn").addEventListener("click", () =>
    copyText(POLTITAN_CONFIG.CONTRACT_ADDRESS, t("toast_copied_contract"))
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

  $("scanLevelTreeBtn").addEventListener("click", () => {
    const activeAddr = state.isViewOnly ? state.viewingAddress : state.userAddress;
    if (activeAddr) scanDailyLevelTree(activeAddr, true);
  });

  $("connectBtn").addEventListener("click", () => {
    if (state.isViewOnly) logoutToGate();
    else openSection("viewDashboard");
  });
  $("switchNetworkBtn").addEventListener("click", switchToPolygon);
  $("refreshBtn").addEventListener("click", async () => {
    showToast(t("toast_refreshing"), "info");
    await loadPublicOverview();
    const target = state.isViewOnly ? state.viewingAddress : state.userAddress;
    if (target) {
      state.treeLoadedFor = null;
      await loadAccountDashboard(target, state.isViewOnly);
    }
  });

  $("copyContractBtn").addEventListener("click", () =>
    copyText(POLTITAN_CONFIG.CONTRACT_ADDRESS, t("toast_copied_contract"))
  );
  $("copyRefBtn").addEventListener("click", () =>
    copyText($("uRefLinkInput").value, t("toast_copied_ref"))
  );
  $("teamCopyRefBtn").addEventListener("click", () =>
    copyText($("teamRefLinkInput").value, t("toast_copied_ref"))
  );
  $("copyWalletRefBtn").addEventListener("click", () =>
    copyText($("uRefLinkInput").dataset.walletRef || $("uRefLinkInput").value, t("toast_copied_wallet_ref"))
  );
  $("teamCopyWalletRefBtn").addEventListener("click", () =>
    copyText($("uRefLinkInput").dataset.walletRef || $("teamRefLinkInput").value, t("toast_copied_wallet_ref"))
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
  initLanguage();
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
