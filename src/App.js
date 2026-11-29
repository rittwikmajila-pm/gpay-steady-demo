import React, { useState, useEffect } from 'react';

// ==========================================
// GOOGLE PAY STEADY - INTERACTIVE DEMO FRONTEND
// Grounded strictly in PRD Revision 6
// ==========================================

export default function App() {
  // Navigation State
  const [currentTab, setCurrentTab] = useState('dashboard'); // 'onboarding' | 'warmup' | 'dashboard' | 'reliability' | 'b2b-analytics' | 'settings'

  // User Profile (Grounded in Priya Persona, Section 5.1)
  const userProfile = {
    name: 'Priya Sharma',
    age: 28,
    location: 'Andheri East, Mumbai',
    occupation: 'Delivery Partner (Zomato, Uber) + Freelancer',
    baseEarnings: { Zomato: 40, Uber: 35, Freelance: 25 },
    typicalRange: '₹25,000 - ₹35,000 / week',
  };

  // Interactive Variables / Mock Data
  const [vaultBalance, setVaultBalance] = useState(8420);
  const [weeklyBaseline, setWeeklyBaseline] = useState(28000); // 8-week dynamic median baseline (Section 7.4)
  const [refreshCooldown, setRefreshCooldown] = useState(0); // For manual refresh rate limit (Section 7.2)
  const [activeSimulationMode, setActiveSimulationMode] = useState('normal'); // 'normal' | 'high_week' | 'low_week' | 'critical_low' | 'drop_warning'

  // Warm-up mode selections (Section 7.3)
  const [warmupWeeks, setWarmupWeeks] = useState(3); // Mock current week
  const [warmupOption, setWarmupOption] = useState('passive'); // 'manual_cap' | 'passive' | 'pdf_upload'
  const [manualCapValue, setManualCapValue] = useState(24000);
  const [pdfUploaded, setPdfUploaded] = useState(false);
  const [pdfUploading, setPdfUploading] = useState(false);

  // Consent states (Section 7.1)
  const [consentApproved, setConsentApproved] = useState(true);
  const [consentRevocationProgress, setConsentRevocationProgress] =
    useState('none'); // 'none' | 'revoking' | 'settled'
  const [revocationMethod, setRevocationMethod] = useState('automated'); // 'automated' | 'manual_fallback'

  // Withdrawal modal states (Section 7.5)
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawalStatus, setWithdrawalStatus] = useState('none'); // 'none' | 'processing' | 'success' | 'delay'
  const [simulateBankDelay, setSimulateBankDelay] = useState(false);

  // Reliability Record OTP states (Section 7.6)
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [recordShared, setRecordShared] = useState(false);

  // Cooldown timers
  useEffect(() => {
    if (refreshCooldown > 0) {
      const timer = setTimeout(
        () => setRefreshCooldown(refreshCooldown - 1),
        1000
      );
      return () => clearTimeout(timer);
    }
  }, [refreshCooldown]);

  // Handle manual AA refresh trigger (Section 7.2)
  const handleManualRefresh = () => {
    if (refreshCooldown === 0) {
      setRefreshCooldown(10); // 10s demo cooldown instead of 24h
      // Randomly update Vault or baseline to simulate fresh ingest
      setWeeklyBaseline((prev) => prev + (Math.random() > 0.5 ? 500 : -300));
    }
  };

  // Active Simulation states (Section 5.3, 7.4)
  const getSimulationConfig = () => {
    switch (activeSimulationMode) {
      case 'high_week':
        return {
          currentEarnings: 34500,
          statusText: 'High Earnings Week Detected 🚀',
          actionText:
            'Surplus of ₹6,500 swept into Steady Vault to offset future volatility.',
          vaultDelta: 6500,
          progressBg: 'bg-emerald-500',
          warning: null,
        };
      case 'low_week':
        return {
          currentEarnings: 22000,
          statusText: 'Low Earnings Week Detected 📉',
          actionText:
            'Deficit of ₹6,000 topped up from your Steady Vault to hit your ₹28,000 baseline.',
          vaultDelta: -6000,
          progressBg: 'bg-amber-500',
          warning: null,
        };
      case 'critical_low':
        return {
          currentEarnings: 15000,
          statusText: 'Severe Deficit Week - Vault Depleted 🚨',
          actionText:
            'Vault is empty (₹0). Top-ups have halted. Payout equals your actual earnings (No debt created!).',
          vaultDelta: 0,
          progressBg: 'bg-rose-500',
          warning:
            'Vault Balance: ₹0. Non-Negotiable Depletion Guardrail: Steady strictly redistributes your funds and never lends or advances unearned capital.',
        };
      case 'drop_warning':
        return {
          currentEarnings: 10500, // < 40% of Priya's baseline (₹28,000 * 40% = ₹11,200)
          statusText: 'Digital Income Drop Warning ⚠️',
          actionText:
            'Digital earnings are below 40% of baseline. Ingest tracking efficiency is severely reduced.',
          vaultDelta: 0,
          progressBg: 'bg-indigo-500',
          warning:
            'Boundary Alert: Your tracked digital earnings dropped below 40% of your baseline. We suggest connecting more digital bank accounts or gig platform wallets.',
        };
      case 'normal':
      default:
        return {
          currentEarnings: 28200,
          statusText: 'Balanced Week ⚖️',
          actionText:
            'Earnings are matching your dynamic median baseline. No sweeps or top-ups required.',
          vaultDelta: 0,
          progressBg: 'bg-blue-500',
          warning: null,
        };
    }
  };

  const currentSim = getSimulationConfig();

  // Low balance warnings (Section 7.4 - "At 25% balance, in-app low balance warning is sent")
  const isVaultLow = vaultBalance > 0 && vaultBalance < 7000; // 25% of baseline or ~₹7k warning threshold
  const isVaultEmpty = vaultBalance === 0;

  // Handle Withdrawal Request (Section 7.5)
  const handleWithdrawal = (e) => {
    e.preventDefault();
    const amount = parseFloat(withdrawAmount);
    if (isNaN(amount) || amount <= 0 || amount > vaultBalance) return;

    setWithdrawalStatus('processing');
    setTimeout(() => {
      if (simulateBankDelay) {
        setWithdrawalStatus('delay');
      } else {
        setVaultBalance((prev) => Math.max(0, prev - amount));
        setWithdrawalStatus('success');
      }
    }, 1500);
  };

  // Handle Consent Revocation Simulator (Section 7.5 / User Story US-04)
  const handleConsentRevocation = () => {
    setConsentRevocationProgress('revoking');
    setConsentApproved(false);

    // Simulate settlement SLA
    setTimeout(() => {
      if (revocationMethod === 'automated') {
        // 99.9% SLA: Settles in 1 business day
        setVaultBalance(0);
        setConsentRevocationProgress('settled');
      } else {
        // Manual ops queue: Takes up to 3 business days
        setConsentRevocationProgress('manual_fallback');
      }
    }, 3000);
  };

  const handleResetRevocation = () => {
    setConsentApproved(true);
    setConsentRevocationProgress('none');
    setVaultBalance(8420);
    setCurrentTab('dashboard');
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 flex flex-col md:flex-row">
      {/* LEFT PANEL - LIVE DEMO CONTROLLER (For Pitching / B2B Validation) */}
      <div className="w-full md:w-80 bg-slate-900 text-slate-100 p-6 flex flex-col justify-between border-b md:border-b-0 md:border-r border-slate-700">
        <div>
          <div className="flex items-center gap-2 mb-6">
            <span className="p-1.5 bg-blue-600 rounded-lg text-white font-black text-xs">
              GPay
            </span>
            <h1 className="text-lg font-bold tracking-tight">
              Steady Live Demo
            </h1>
          </div>

          <p className="text-xs text-slate-400 mb-6 leading-relaxed">
            This interactive prototype models key functional specifications from{' '}
            <strong>PRD Revision 6</strong>. Use the controls below to trigger
            edge cases and observe compliant handling behaviors.
          </p>

          {/* ACTIVE STATE TRIGGERS */}
          <div className="space-y-5">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-2">
                1. Earnings Volatility (Sec 7.4)
              </label>
              <div className="space-y-1.5">
                {[
                  { id: 'normal', label: '⚖️ Normal Week (Smooth)' },
                  { id: 'high_week', label: '🚀 High Week (Surplus Sweep)' },
                  { id: 'low_week', label: '📉 Low Week (Deficit Top-Up)' },
                  {
                    id: 'critical_low',
                    label: '🚨 Empty Vault (Halts Top-Up)',
                  },
                  {
                    id: 'drop_warning',
                    label: '⚠️ Digital Drop <40% (Sec 5.3)',
                  },
                ].map((mode) => (
                  <button
                    key={mode.id}
                    onClick={() => {
                      setActiveSimulationMode(mode.id);
                      if (mode.id === 'critical_low') {
                        setVaultBalance(0);
                      } else if (mode.id === 'high_week') {
                        setVaultBalance(14920);
                      } else {
                        setVaultBalance(8420);
                      }
                      if (currentTab !== 'dashboard')
                        setCurrentTab('dashboard');
                    }}
                    className={`w-full text-left px-3 py-2 rounded text-xs transition-colors flex justify-between items-center ${
                      activeSimulationMode === mode.id
                        ? 'bg-blue-600 text-white font-medium'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                    }`}
                  >
                    <span>{mode.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* WITHDRAWAL COMPLIANCE CONTROLLER */}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-2">
                2. Bank Withdrawal Rails (Sec 7.5)
              </label>
              <label className="flex items-center gap-2 text-xs text-slate-300 bg-slate-800 p-2.5 rounded cursor-pointer hover:bg-slate-700">
                <input
                  type="checkbox"
                  checked={simulateBankDelay}
                  onChange={(e) => setSimulateBankDelay(e.target.checked)}
                  className="rounded border-slate-600 text-blue-600 focus:ring-blue-500 bg-slate-700"
                />
                <span>Simulate Bank Network Delay</span>
              </label>
            </div>

            {/* CONSENT REVOCATION TESTING */}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-2">
                3. Consent Revocation (Sec 7.5)
              </label>
              <div className="bg-slate-800 p-3 rounded space-y-2 text-xs">
                <div className="flex gap-4 mb-2">
                  <label className="flex items-center gap-1 cursor-pointer">
                    <input
                      type="radio"
                      name="revoc_method"
                      checked={revocationMethod === 'automated'}
                      onChange={() => setRevocationMethod('automated')}
                      className="text-blue-600 focus:ring-blue-500 bg-slate-700 border-slate-600"
                    />
                    <span>99.9% 1-Day SLA</span>
                  </label>
                  <label className="flex items-center gap-1 cursor-pointer">
                    <input
                      type="radio"
                      name="revoc_method"
                      checked={revocationMethod === 'manual_fallback'}
                      onChange={() => setRevocationMethod('manual_fallback')}
                      className="text-blue-600 focus:ring-blue-500 bg-slate-700 border-slate-600"
                    />
                    <span>3-Day Manual Fallback</span>
                  </label>
                </div>
                {consentApproved ? (
                  <button
                    onClick={() => {
                      setCurrentTab('settings');
                    }}
                    className="w-full bg-red-900/40 border border-red-700 hover:bg-red-900/60 text-red-200 py-1.5 rounded font-medium transition-colors text-center block"
                  >
                    Revoke Consent Flow (US-04)
                  </button>
                ) : (
                  <button
                    onClick={handleResetRevocation}
                    className="w-full bg-emerald-700 hover:bg-emerald-600 text-white py-1.5 rounded font-medium transition-colors text-center"
                  >
                    Reset & Re-Approve Consent
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM METADATA CARD */}
        <div className="mt-8 pt-4 border-t border-slate-800 text-[10px] text-slate-500 space-y-1">
          <div>
            <strong>App Version:</strong> Steady v6.0 (ASCII Clean)
          </div>
          <div>
            <strong>Pilot Region:</strong> India (AA FIU Model)
          </div>
          <div>
            <strong>Current User:</strong> Priya Sharma (Segment 1)
          </div>
        </div>
      </div>

      {/* RIGHT PANEL - EMULATED GOOGLE PAY MOBILE INTERFACE */}
      <div className="flex-1 flex flex-col min-h-0 bg-slate-100">
        {/* MOBILE HEADER BAR */}
        <div className="bg-white border-b border-slate-200 px-6 py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
              PS
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="text-sm font-bold text-slate-800">
                  {userProfile.name}
                </h2>
                <span className="px-1.5 py-0.5 bg-green-100 text-green-800 text-[9px] rounded-full font-medium">
                  Gig-Partner
                </span>
              </div>
              <p className="text-xs text-slate-500">{userProfile.location}</p>
            </div>
          </div>

          {/* SIMULATION STATE WATERMARK BANNER */}
          <div className="flex items-center gap-2 bg-slate-100 rounded-lg px-3 py-1.5 text-xs">
            <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse"></span>
            <span className="text-slate-600 font-medium">
              Demo State:{' '}
              <strong className="text-slate-800 uppercase">
                {activeSimulationMode.replace('_', ' ')}
              </strong>
            </span>
          </div>
        </div>

        {/* IN-APP SUB-NAVIGATION TABS */}
        <div className="bg-white border-b border-slate-200 px-6 flex overflow-x-auto scrollbar-none">
          {[
            { id: 'dashboard', label: '⚖️ Steady Vault' },
            { id: 'onboarding', label: '🚀 3-Step Opt-In' },
            { id: 'warmup', label: '⏱️ Warm-Up Mode' },
            { id: 'reliability', label: '💳 Credit Passport' },
            { id: 'b2b-analytics', label: '📊 Funnel Analytics' },
            { id: 'settings', label: '⚙️ Settings' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                if (
                  consentApproved ||
                  tab.id === 'onboarding' ||
                  tab.id === 'settings' ||
                  tab.id === 'b2b-analytics'
                ) {
                  setCurrentTab(tab.id);
                }
              }}
              className={`py-3 px-4 border-b-2 font-medium text-xs whitespace-nowrap transition-colors ${
                currentTab === tab.id
                  ? 'border-blue-600 text-blue-600'
                  : !consentApproved &&
                    tab.id !== 'onboarding' &&
                    tab.id !== 'settings' &&
                    tab.id !== 'b2b-analytics'
                  ? 'text-slate-300 cursor-not-allowed'
                  : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
              }`}
              disabled={
                !consentApproved &&
                tab.id !== 'onboarding' &&
                tab.id !== 'settings' &&
                tab.id !== 'b2b-analytics'
              }
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* COMPLIANCE WARNING ALERTS (Section 7.4 & 5.3) */}
        {currentTab === 'dashboard' && consentApproved && (
          <div className="px-6 pt-4">
            {/* Digital Earnings Drop Below 40% Warning (Section 5.3) */}
            {activeSimulationMode === 'drop_warning' && (
              <div className="bg-indigo-50 border-l-4 border-indigo-600 p-4 rounded-r-lg mb-3 flex items-start gap-3">
                <span className="text-indigo-600 text-lg">⚠️</span>
                <div>
                  <h4 className="text-xs font-bold text-indigo-900">
                    Income Tracking Alert
                  </h4>
                  <p className="text-xs text-indigo-800 mt-0.5">
                    {currentSim.warning}
                  </p>
                </div>
              </div>
            )}

            {/* Vault Balance Critical Alert (Section 7.4) */}
            {isVaultEmpty && (
              <div className="bg-rose-50 border-l-4 border-rose-600 p-4 rounded-r-lg mb-3 flex items-start gap-3">
                <span className="text-rose-600 text-lg">🚨</span>
                <div>
                  <h4 className="text-xs font-bold text-rose-900">
                    Vault Depletion Protocol Active
                  </h4>
                  <p className="text-xs text-rose-800 mt-0.5">
                    {currentSim.warning}
                  </p>
                </div>
              </div>
            )}

            {/* Low Vault Balance 25% Alert (Section 7.4) */}
            {isVaultLow && !isVaultEmpty && (
              <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-lg mb-3 flex items-start gap-3">
                <span className="text-amber-600 text-lg">⚠️</span>
                <div>
                  <h4 className="text-xs font-bold text-amber-900">
                    Vault Balance Low (&lt;25%)
                  </h4>
                  <p className="text-xs text-amber-800 mt-0.5">
                    Your Vault has fallen below 25% of baseline. Top-ups will
                    pause automatically if the balance reaches zero to protect
                    against any debt creation.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB VIEWS MAIN CONTENT */}
        <div className="flex-1 p-6 overflow-y-auto">
          {/* 1. DASHBOARD ACTIVE VIEW */}
          {currentTab === 'dashboard' && consentApproved && (
            <div className="max-w-4xl mx-auto space-y-6">
              {/* UPPER VAULT SUMMARY & DYNAMIC MEDIAN INFO */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {/* Vault Card */}
                <div className="bg-gradient-to-br from-blue-700 to-blue-900 rounded-2xl p-6 text-white shadow-md relative overflow-hidden">
                  <div className="absolute right-0 bottom-0 opacity-10 text-9xl font-bold tracking-tighter select-none">
                    ₹
                  </div>
                  <p className="text-xs text-blue-100 font-medium">
                    Google Pay Steady Vault
                  </p>
                  <h3 className="text-3xl font-extrabold mt-1">
                    ₹{vaultBalance.toLocaleString('en-IN')}
                  </h3>
                  <div className="mt-2 flex items-center gap-1.5 text-[11px] text-blue-200">
                    <span className="w-2 h-2 rounded-full bg-green-400"></span>
                    <span>Held in Licensed Partner Escrow Sub-Ledger</span>
                  </div>
                  <button
                    onClick={() => {
                      setWithdrawalStatus('none');
                      setWithdrawAmount('');
                      setShowWithdrawModal(true);
                    }}
                    disabled={vaultBalance <= 0}
                    className={`mt-6 w-full py-2.5 rounded-lg font-bold text-xs text-center transition-all ${
                      vaultBalance <= 0
                        ? 'bg-blue-800 text-blue-300 cursor-not-allowed opacity-60'
                        : 'bg-white text-blue-900 hover:bg-slate-100 active:scale-95 shadow-sm'
                    }`}
                  >
                    Withdraw Held Funds via UPI
                  </button>
                </div>

                {/* Target Baseline Card */}
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start">
                      <p className="text-xs text-slate-500 font-semibold">
                        Weekly Target Baseline
                      </p>
                      <span className="px-2 py-0.5 bg-blue-50 text-blue-700 font-bold text-[9px] rounded-full uppercase">
                        Dynamic Median
                      </span>
                    </div>
                    <h3 className="text-2xl font-extrabold text-slate-800 mt-2">
                      ₹{weeklyBaseline.toLocaleString('en-IN')}
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Recalculated dynamically over rolling 8-week multi-app
                      history (Section 7.4).
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <span>Next recalculation:</span>
                    <strong className="text-slate-700">Sunday 12:00 AM</strong>
                  </div>
                </div>

                {/* Account Aggregator Refresh Controls (Section 7.2) */}
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start">
                      <p className="text-xs text-slate-500 font-semibold">
                        Account Aggregator Ingest
                      </p>
                      <span className="px-2 py-0.5 bg-green-50 text-green-700 font-bold text-[9px] rounded-full uppercase">
                        Connected
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-3 leading-relaxed">
                      Scheduled sweeps run twice per week. Tap to pull real-time
                      data immediately via Account Aggregator.
                    </p>
                  </div>
                  <div>
                    <button
                      onClick={handleManualRefresh}
                      disabled={refreshCooldown > 0}
                      className={`w-full py-2.5 rounded-lg font-bold text-xs transition-all ${
                        refreshCooldown > 0
                          ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                          : 'bg-slate-900 hover:bg-slate-800 text-white active:scale-95'
                      }`}
                    >
                      {refreshCooldown > 0
                        ? `Rate Limited (Wait ${refreshCooldown}s)`
                        : 'Refresh Income Data'}
                    </button>
                    <p className="text-[10px] text-slate-400 text-center mt-1.5">
                      Rate limited to 1 refresh per 24 hours (Section 7.2).
                    </p>
                  </div>
                </div>
              </div>

              {/* EARNINGS SIMULATION GRAPHICS */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-6">
                  <div>
                    <h4 className="text-sm font-bold text-slate-800">
                      Current Week Smoothing Engine Simulation
                    </h4>
                    <p className="text-xs text-slate-400">
                      Dynamic allocation based on multi-app aggregated UPI
                      settlements
                    </p>
                  </div>
                  <span className="px-3 py-1 bg-slate-100 rounded-full font-bold text-xs text-slate-700">
                    Week State: {currentSim.statusText}
                  </span>
                </div>

                {/* Interactive Graphic: Visual representation of sweep / top up */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                  <div className="space-y-4">
                    {/* Progress representation */}
                    <div>
                      <div className="flex justify-between text-xs font-semibold mb-1">
                        <span className="text-slate-500">
                          Actual Multi-App Digital Income:
                        </span>
                        <span className="text-slate-800">
                          ₹{currentSim.currentEarnings.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-4 overflow-hidden flex">
                        <div
                          className={`${currentSim.progressBg} h-full transition-all duration-500`}
                          style={{
                            width: `${Math.min(
                              100,
                              (currentSim.currentEarnings / 35000) * 100
                            )}%`,
                          }}
                        ></div>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs font-semibold mb-1">
                        <span className="text-slate-500">
                          Your Weekly Target (Dynamic Median):
                        </span>
                        <span className="text-slate-800">
                          ₹{weeklyBaseline.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-4 overflow-hidden">
                        <div
                          className="bg-blue-600 h-full transition-all duration-500"
                          style={{
                            width: `${(weeklyBaseline / 35000) * 100}%`,
                          }}
                        ></div>
                      </div>
                    </div>

                    {/* Operational explanation box */}
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                      <h5 className="text-xs font-bold text-slate-700 mb-1">
                        Engine Action Log
                      </h5>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {currentSim.actionText}
                      </p>
                    </div>
                  </div>

                  {/* VISUAL ASCII DIAGRAM OF STEADY FUNDS REDISTRIBUTION */}
                  <div className="bg-slate-900 rounded-xl p-4 text-xs font-mono text-slate-300 space-y-2 border border-slate-800">
                    <p className="text-blue-400 font-bold">
                      // Engine Allocation Architecture (Sec 7.4)
                    </p>
                    <div className="border border-slate-800 border-dashed p-2 bg-slate-950 rounded">
                      <div>Raw Digital Income Streams:</div>
                      <div className="text-slate-400 text-[10px]">
                        - Zomato VPAs ====&gt; Connected (AA)
                        <br />
                        - Uber Bank IMPS ==&gt; Connected (AA)
                        <br />- Freelance UPI ==&gt; Connected (AA)
                      </div>
                    </div>

                    <div className="flex justify-between items-center text-xs py-1">
                      <span>Dynamic Baseline:</span>
                      <span className="text-white font-bold">
                        ₹{weeklyBaseline.toLocaleString('en-IN')}
                      </span>
                    </div>

                    {activeSimulationMode === 'high_week' && (
                      <div className="text-green-400">
                        <div>+---------------------------------------+</div>
                        <div>| SWEEP TO VAULT (Surplus) |</div>
                        <div>
                          | ₹
                          {currentSim.currentEarnings.toLocaleString('en-IN')}{' '}
                          &gt; ₹{weeklyBaseline.toLocaleString('en-IN')} Target
                          |
                        </div>
                        <div>| Sweeping ₹6,500 into Bank Escrow Vault|</div>
                        <div>+---------------------------------------+</div>
                      </div>
                    )}

                    {activeSimulationMode === 'low_week' && (
                      <div className="text-amber-400">
                        <div>+---------------------------------------+</div>
                        <div>| TOP-UP FROM VAULT (Deficit) |</div>
                        <div>
                          | ₹
                          {currentSim.currentEarnings.toLocaleString('en-IN')}{' '}
                          &lt; ₹{weeklyBaseline.toLocaleString('en-IN')} Target
                          |
                        </div>
                        <div>| Swept ₹6,000 top-up to Bank Account |</div>
                        <div>+---------------------------------------+</div>
                      </div>
                    )}

                    {activeSimulationMode === 'critical_low' && (
                      <div className="text-rose-400">
                        <div>+---------------------------------------+</div>
                        <div>| DEPLETION GUARDRAIL ACTIVE |</div>
                        <div>| Vault Balance: ₹0 |</div>
                        <div>| Halt top-ups immediately (No debt!) |</div>
                        <div>+---------------------------------------+</div>
                      </div>
                    )}

                    {activeSimulationMode === 'normal' && (
                      <div className="text-blue-400">
                        <div>+---------------------------------------+</div>
                        <div>| BALANCED STATUS |</div>
                        <div>| No sweep or top-up required |</div>
                        <div>| Dynamic median matched perfectly. |</div>
                        <div>+---------------------------------------+</div>
                      </div>
                    )}

                    {activeSimulationMode === 'drop_warning' && (
                      <div className="text-indigo-400">
                        <div>+---------------------------------------+</div>
                        <div>| DIGITAL COV UNDER 40% |</div>
                        <div>| Stated digital income drops to ₹10,500|</div>
                        <div>| Advisory: Connect more wallets/banks |</div>
                        <div>+---------------------------------------+</div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* INCOME SOURCE SPLITS (Section 5.1 Persona Ingestion Mapping) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                  <h4 className="text-sm font-bold text-slate-800 mb-4">
                    Grounded Persona Source Breakdown
                  </h4>
                  <div className="space-y-3.5">
                    {[
                      {
                        source: 'Zomato (VPA Sweeps)',
                        share: 40,
                        amt: '₹10,000 - ₹14,000',
                        color: 'bg-red-500',
                      },
                      {
                        source: 'Uber India (Bank IMPS)',
                        share: 35,
                        amt: '₹8,750 - ₹12,250',
                        color: 'bg-black',
                      },
                      {
                        source: 'Freelance Data Entry (UPI)',
                        share: 25,
                        amt: '₹6,250 - ₹8,750',
                        color: 'bg-blue-500',
                      },
                    ].map((item, idx) => (
                      <div key={idx}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="font-semibold text-slate-700">
                            {item.source}
                          </span>
                          <span className="text-slate-500 font-bold">
                            {item.share}% ({item.amt})
                          </span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-2">
                          <div
                            className={`h-full rounded-full ${item.color}`}
                            style={{ width: `${item.share}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* TRANSACTION FEED (Surplus sweeps & Top ups logs) */}
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-slate-800 mb-4">
                      Escrow Account Activity Log
                    </h4>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center text-xs p-2.5 rounded-lg bg-green-50 border border-green-200">
                        <div>
                          <div className="font-bold text-green-950">
                            Vault Surplus Sweep
                          </div>
                          <div className="text-[10px] text-green-700">
                            Aug 10 - Digital Income Surplus
                          </div>
                        </div>
                        <strong className="text-green-800">+₹4,500</strong>
                      </div>

                      <div className="flex justify-between items-center text-xs p-2.5 rounded-lg bg-amber-50 border border-amber-200">
                        <div>
                          <div className="font-bold text-amber-950">
                            Vault Deficit Top-Up
                          </div>
                          <div className="text-[10px] text-amber-700">
                            Aug 03 - Weekly Deficit Compensation
                          </div>
                        </div>
                        <strong className="text-amber-800">-₹6,000</strong>
                      </div>

                      <div className="flex justify-between items-center text-xs p-2.5 rounded-lg bg-slate-50">
                        <div>
                          <div className="font-bold text-slate-800">
                            Scheduled Ingest Polling
                          </div>
                          <div className="text-[10px] text-slate-500">
                            AA FIU Automated Background Sweep
                          </div>
                        </div>
                        <span className="text-[10px] bg-slate-200 text-slate-700 font-bold px-1.5 py-0.5 rounded uppercase">
                          Success
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-[10px] text-slate-400 mt-4 text-center">
                    Grounded: Escrow accounts sit entirely in RBI licensed
                    partner sub-ledgers.
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. ONBOARDING & AA CONSENT FLOW TAB */}
          {currentTab === 'onboarding' && (
            <div className="max-w-xl mx-auto bg-white rounded-2xl p-8 border border-slate-200 shadow-md space-y-6">
              {/* HEADER EXPLAINER */}
              <div className="text-center space-y-2">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto text-blue-600 text-xl">
                  🔒
                </div>
                <h3 className="text-lg font-extrabold text-slate-800">
                  RBI Account Aggregator Opt-In
                </h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                  Google Pay uses India's Account Aggregator (AA) ecosystem
                  under strict consent guidelines (Section 7.1).
                </p>
              </div>

              {/* 3-STEP EXPLAINER (Section 8.3 & User Story US-07) */}
              <div className="space-y-4 pt-2">
                <div className="flex gap-4 items-start bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                  <span className="w-6 h-6 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-xs shrink-0 mt-0.5">
                    1
                  </span>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">
                      Secure, Read-Only Consent
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                      We request temporary read-only access to verify digital
                      income patterns across competitor bank channels and VPAs.
                      No login passwords or transaction capabilities are shared.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4 items-start bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                  <span className="w-6 h-6 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-xs shrink-0 mt-0.5">
                    2
                  </span>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">
                      Steady Vault Sub-Ledger Integration
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                      We set up a licensed partner escrow sub-ledger. Surplus
                      amounts from active weeks are held here and automatically
                      returned during deficit periods.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4 items-start bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                  <span className="w-6 h-6 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-xs shrink-0 mt-0.5">
                    3
                  </span>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">
                      You Are Always in Control
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                      Consent is time-bound (e.g., 12 months) and fully
                      revocable. If you revoke consent, your entire vault
                      balance is returned instantly via UPI Escrow (Section
                      7.5).
                    </p>
                  </div>
                </div>
              </div>

              {/* SELECTION CARD FOR BANK LINKING */}
              <div className="border border-slate-200 rounded-xl p-4 bg-slate-50 space-y-3">
                <h4 className="text-xs font-bold text-slate-700">
                  Link Primary Bank via AA (FIU Model)
                </h4>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="bg-white border border-slate-200 p-2.5 rounded-lg flex items-center gap-2 cursor-pointer hover:border-blue-500 transition-colors">
                    <span className="text-lg">🏦</span>
                    <div>
                      <div className="font-bold">State Bank of India</div>
                      <div className="text-[9px] text-slate-400">AA Ready</div>
                    </div>
                  </div>
                  <div className="bg-white border border-slate-200 p-2.5 rounded-lg flex items-center gap-2 cursor-pointer hover:border-blue-500 transition-colors">
                    <span className="text-lg">🏦</span>
                    <div>
                      <div className="font-bold">HDFC Bank</div>
                      <div className="text-[9px] text-slate-400">AA Ready</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* EXPLICIT CONSENT AGREEMENT CHECKBOXES */}
              <div className="pt-2 space-y-3">
                <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-600">
                  <input
                    type="checkbox"
                    checked={consentApproved}
                    onChange={(e) => setConsentApproved(e.target.checked)}
                    className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span>
                    I authorize Google Pay to act as a Financial Information
                    User (FIU) under RBI regulations (Section 7.1).
                  </span>
                </label>
              </div>

              {/* ACTION BUTTON */}
              <button
                onClick={() => {
                  if (consentApproved) {
                    setCurrentTab('warmup');
                  } else {
                    alert(
                      'Please accept terms and link account to authorize consent.'
                    );
                  }
                }}
                className={`w-full py-3 rounded-xl font-bold text-xs text-center transition-all ${
                  consentApproved
                    ? 'bg-blue-600 hover:bg-blue-500 text-white active:scale-95 shadow-md'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                Approve Consent & Proceed to Warm-Up
              </button>
            </div>
          )}

          {/* 3. COLD-START "WARM-UP MODE" TAB (Section 7.3) */}
          {currentTab === 'warmup' && (
            <div className="max-w-2xl mx-auto bg-white rounded-2xl p-8 border border-slate-200 shadow-md space-y-6">
              {/* STAGE HEADER */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-5">
                <div>
                  <h3 className="text-lg font-extrabold text-slate-800">
                    Cold-Start Warm-Up Mode
                  </h3>
                  <p className="text-xs text-slate-400">
                    Weeks 1-4: Building multi-app income data history
                  </p>
                </div>
                <div className="px-3 py-1.5 bg-blue-50 border border-blue-200 rounded-lg text-xs font-bold text-blue-700">
                  Current Stage: Week {warmupWeeks}/8
                </div>
              </div>

              {/* PROGRESS BAR TIMELINE */}
              <div>
                <div className="flex justify-between text-xs text-slate-500 font-semibold mb-2">
                  <span>Week 1-4: Insufficient AA Data</span>
                  <span>Week 5-8: Live Automated Smoothing</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden flex">
                  <div
                    className="bg-blue-600 h-full transition-all duration-500"
                    style={{ width: `${(warmupWeeks / 8) * 100}%` }}
                  ></div>
                </div>
                <div className="flex justify-between mt-2">
                  <button
                    onClick={() =>
                      setWarmupWeeks((prev) => Math.max(1, prev - 1))
                    }
                    className="text-[10px] text-slate-500 hover:text-slate-800 font-bold border border-slate-200 px-2 py-1 rounded"
                  >
                    ◀ Prev Week
                  </button>
                  <span className="text-[10px] text-slate-400">
                    Warm-up auto-graduates at Week 5
                  </span>
                  <button
                    onClick={() => {
                      if (warmupWeeks < 8) {
                        setWarmupWeeks((prev) => prev + 1);
                      } else {
                        setCurrentTab('dashboard');
                      }
                    }}
                    className="text-[10px] text-blue-600 hover:text-blue-800 font-bold border border-blue-200 px-2 py-1 rounded"
                  >
                    Next Week ▶
                  </button>
                </div>
              </div>

              {/* THREE COLD-START OPTION SELECTORS (Section 7.3) */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-3">
                  Choose Warm-Up Execution Model:
                </label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    {
                      id: 'manual_cap',
                      title: '🔧 Set Initial Baseline',
                      desc: 'Manually input custom weekly baseline target cap.',
                    },
                    {
                      id: 'passive',
                      title: '📈 Passive Simulation',
                      desc: 'Observe simulated sweeps/top-ups without moving money.',
                    },
                    {
                      id: 'pdf_upload',
                      title: '📄 Upload 3mo Statements',
                      desc: 'Upload PDF statements for instant ML parsing.',
                    },
                  ].map((option) => (
                    <div
                      key={option.id}
                      onClick={() => setWarmupOption(option.id)}
                      className={`p-4 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                        warmupOption === option.id
                          ? 'border-blue-600 bg-blue-50/40 shadow-sm'
                          : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
                      }`}
                    >
                      <h4 className="text-xs font-bold text-slate-800 mb-1.5">
                        {option.title}
                      </h4>
                      <p className="text-[10px] text-slate-500 leading-relaxed">
                        {option.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* DYNAMIC FORM PER OPTION */}
              <div className="bg-slate-50 rounded-xl p-5 border border-slate-100">
                {warmupOption === 'manual_cap' && (
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold text-slate-800">
                      Manually Set Weekly Baseline Cap
                    </h4>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      Provide your estimated weekly baseline. We will use this
                      until we gather 8 weeks of verified AA data.
                    </p>
                    <div className="flex items-center gap-3">
                      <span className="text-lg font-bold text-slate-700">
                        ₹
                      </span>
                      <input
                        type="number"
                        value={manualCapValue}
                        onChange={(e) => setManualCapValue(e.target.value)}
                        className="bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-bold text-slate-800 w-40 focus:ring-blue-500 focus:border-blue-500"
                      />
                      <span className="text-xs text-slate-400">/ week</span>
                    </div>
                  </div>
                )}

                {warmupOption === 'passive' && (
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-slate-800">
                      Passive Simulation Mode
                    </h4>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      We track your actual digital income and compile statistics
                      showing what would have been swept or topped up if live
                      smoothing was running. No actual funds will be moved
                      during this period.
                    </p>
                    {/* Mock Simulation Table */}
                    <table className="w-full text-left text-[10px] bg-white border border-slate-200 rounded-lg overflow-hidden">
                      <thead className="bg-slate-100 text-slate-600 uppercase font-semibold">
                        <tr>
                          <th className="p-2">Week</th>
                          <th className="p-2">Est. Income</th>
                          <th className="p-2">Theoretical Sweep/Top-up</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-slate-700">
                        <tr>
                          <td className="p-2 font-medium">Week 1</td>
                          <td className="p-2">₹32,400</td>
                          <td className="p-2 text-green-600">
                            +₹4,400 Sweep (Theoretical)
                          </td>
                        </tr>
                        <tr>
                          <td className="p-2 font-medium">Week 2</td>
                          <td className="p-2">₹21,800</td>
                          <td className="p-2 text-amber-600">
                            -₹6,200 Top-Up (Theoretical)
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )}

                {warmupOption === 'pdf_upload' && (
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold text-slate-800">
                      Accelerate Warm-Up with PDF Upload
                    </h4>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      Don't wait 8 weeks. Upload 3 months of bank statements to
                      let our ML parser securely categorize your historic gig
                      platform deposits and establish your dynamic baseline
                      instantly.
                    </p>

                    <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center hover:bg-white cursor-pointer transition-all">
                      {pdfUploaded ? (
                        <div className="space-y-2">
                          <span className="text-xl">✅</span>
                          <h5 className="text-xs font-bold text-green-700">
                            Bank_Statement_3Mo_Priya.pdf parsed!
                          </h5>
                          <p className="text-[10px] text-slate-400">
                            Dynamic Median baseline calculated instantly:
                            ₹28,000
                          </p>
                          <button
                            onClick={() => setPdfUploaded(false)}
                            className="text-[10px] text-rose-600 font-semibold underline mt-2"
                          >
                            Remove file
                          </button>
                        </div>
                      ) : pdfUploading ? (
                        <div className="space-y-2">
                          <span className="inline-block w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></span>
                          <p className="text-xs text-slate-500 font-medium">
                            Extracting income VPAs via ML statement parser...
                          </p>
                        </div>
                      ) : (
                        <div
                          onClick={() => {
                            setPdfUploading(true);
                            setTimeout(() => {
                              setPdfUploading(false);
                              setPdfUploaded(true);
                              setWarmupWeeks(8); // Accelerate warm-up
                              setWeeklyBaseline(28000);
                            }, 2000);
                          }}
                          className="space-y-2"
                        >
                          <span className="text-2xl text-slate-400 block">
                            📁
                          </span>
                          <h5 className="text-xs font-bold text-slate-700">
                            Upload bank statements (PDF)
                          </h5>
                          <p className="text-[10px] text-slate-400">
                            Drag & drop or click to browse files
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* CONFIRM / TRIGGER LIVE MODAL */}
              <button
                onClick={() => {
                  setConsentApproved(true);
                  setWarmupWeeks(8);
                  setCurrentTab('dashboard');
                }}
                className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl transition-all text-center active:scale-95 shadow-md"
              >
                Launch Live Smoothing (Graduate Warm-Up)
              </button>
            </div>
          )}

          {/* 4. MULTI-SOURCE RELIABILITY RECORD TAB */}
          {currentTab === 'reliability' && (
            <div className="max-w-2xl mx-auto bg-white rounded-2xl p-8 border border-slate-200 shadow-md space-y-6">
              {/* BRAND HEADER (Section 7.6) */}
              <div className="text-center space-y-2">
                <span className="px-3 py-1 bg-blue-50 border border-blue-100 rounded-full text-[10px] font-bold text-blue-700 uppercase tracking-wider">
                  Steady Credit Readiness Passport
                </span>
                <h3 className="text-lg font-extrabold text-slate-800">
                  Your Shareable Reliability Record
                </h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                  Export verified cross-platform income to partner NBFCs for
                  underwriting (Section 7.6).
                </p>
              </div>

              {/* MATRIX DISPLAY OF SHIELDED DATA */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Score Column */}
                <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 text-center">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">
                    Vault Discipline Score
                  </p>
                  <h4 className="text-3xl font-black text-blue-600 mt-2">
                    94<span className="text-xs text-slate-400">/100</span>
                  </h4>
                  <p className="text-[10px] text-slate-400 mt-1">
                    Based on escrow persistence (discipline metric).
                  </p>
                </div>

                {/* Verified Range */}
                <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 text-center">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">
                    Verified Income Range
                  </p>
                  <h4 className="text-base font-extrabold text-slate-800 mt-3.5">
                    ₹25,000 - ₹35,000
                  </h4>
                  <p className="text-[10px] text-slate-400 mt-2">
                    Obfuscated range to protect exact balance privacy.
                  </p>
                </div>

                {/* Ingest Consistency */}
                <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 text-center">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">
                    AA Verifiability
                  </p>
                  <h4 className="text-base font-extrabold text-emerald-600 mt-3.5">
                    100% Secure
                  </h4>
                  <p className="text-[10px] text-slate-400 mt-2">
                    Grounded directly on licensed RBI Account Aggregator rails.
                  </p>
                </div>
              </div>

              {/* PRIVACY CLAUSE BANNER */}
              <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100 text-[11px] text-blue-800 leading-relaxed">
                🛡️ <strong>Privacy Protection Principle:</strong> Google Pay
                never sells your transaction history. Sharing is explicit,
                one-time, and revocable. Partners cannot retain your raw
                statement data after underwriting decisions are made (Section
                7.6).
              </div>

              {/* PARTNERSHIP Underwriting Simulator */}
              <div className="border border-slate-200 rounded-xl p-5 space-y-4">
                <h4 className="text-xs font-bold text-slate-700">
                  Simulate Sharing with Lending Partner (NBFC)
                </h4>

                <div className="flex flex-col sm:flex-row gap-5 items-center bg-slate-50 p-4 rounded-lg">
                  {/* Mock QR */}
                  <div className="w-24 h-24 bg-white border border-slate-200 p-2 rounded flex items-center justify-center shrink-0">
                    {/* ASCII Style Mock QR Graphic */}
                    <div className="text-[7px] font-mono leading-none select-none text-slate-800">
                      ■■■ □ ■■■ ■□□
                      <br />
                      ■□■ ■ □■■ □■□
                      <br />
                      ■■■ □ ■■■ ■■■
                      <br />
                      □□□ ■□□□ ■□□□
                      <br />
                      ■■□ ■■■□ ■□■□
                      <br />
                      ■□■ □■□■ ■□■■
                      <br />
                      ■■■ ■■■■ □■□□
                    </div>
                  </div>

                  <div className="space-y-2 flex-1 text-xs">
                    <h5 className="font-bold text-slate-800">
                      Dynamic QR Authorization
                    </h5>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      Lenders can scan this QR in their underwriting client, or
                      input your OTP, to instantly fetch the secure, obfuscated
                      data.
                    </p>

                    {otpSent ? (
                      <div className="space-y-1.5 pt-1">
                        <div className="flex gap-2 items-center">
                          <input
                            type="text"
                            placeholder="Enter 6-digit OTP"
                            value={otpCode}
                            onChange={(e) => setOtpCode(e.target.value)}
                            className="bg-white border border-slate-300 rounded px-2 py-1 text-xs font-bold w-32"
                          />
                          <button
                            onClick={() => {
                              if (otpCode === '572911') {
                                setRecordShared(true);
                              } else {
                                alert(
                                  'Please input valid Demo Code "572911" to complete verification simulation.'
                                );
                              }
                            }}
                            className="bg-blue-600 text-white px-2.5 py-1 rounded font-bold hover:bg-blue-500"
                          >
                            Authorize
                          </button>
                        </div>
                        <p className="text-[9px] text-slate-400">
                          Demo OTP Code is:{' '}
                          <strong className="text-slate-600">572911</strong>
                        </p>
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          setOtpSent(true);
                        }}
                        className="bg-slate-900 hover:bg-slate-800 text-white px-3 py-1.5 rounded font-bold text-[10px]"
                      >
                        Generate Secure One-Time OTP
                      </button>
                    )}
                  </div>
                </div>

                {recordShared && (
                  <div className="bg-emerald-50 border border-emerald-200 p-3.5 rounded-lg text-xs text-emerald-800 flex items-center gap-2">
                    <span>✅</span>
                    <div>
                      <strong>Success:</strong> Reliability Record securely
                      shared with NBFC Partner under 1-time access guidelines.
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 5. B2B FUNNEL ANALYTICS TAB (Internal PM Dashboard, Section 8) */}
          {currentTab === 'b2b-analytics' && (
            <div className="max-w-4xl mx-auto bg-white rounded-2xl p-8 border border-slate-200 shadow-md space-y-6">
              <div>
                <span className="px-3 py-1 bg-amber-50 border border-amber-100 rounded-full text-[10px] font-bold text-amber-700 uppercase tracking-wider">
                  Internal Product Management Console
                </span>
                <h3 className="text-lg font-extrabold text-slate-800 mt-2">
                  User Adoption Funnel & Conversion Hypotheses
                </h3>
                <p className="text-xs text-slate-400">
                  Grounding estimates from Section 8.1 & 8.2 (To be verified
                  during Phase 1 pilot).
                </p>
              </div>

              {/* FUNNEL STAGE FLOW COMPONENT */}
              <div className="space-y-3">
                {[
                  {
                    stage: '1. GPay Home Banner Shown',
                    cv: '100%',
                    reach: 'Full Device Cohort',
                    intervention: 'A/B test banner placement / copy (Sec 8.2)',
                    drop: '70% drop',
                  },
                  {
                    stage: '2. Feature View Page',
                    cv: '30%',
                    reach: '30% of banner impressions',
                    intervention:
                      'Integrate dynamic "Savings Estimator" calculator',
                    drop: '40% drop',
                  },
                  {
                    stage: '3. Feature Install / Enable',
                    cv: '7.5%',
                    reach: '25% of viewers',
                    intervention: 'Nudge notifications on exit triggers',
                    drop: '40% drop',
                  },
                  {
                    stage: '4. Onboarding Complete (3-Step AA Explainer)',
                    cv: '4.5%',
                    reach: '60% of installers',
                    intervention:
                      'Add clear escrow bank co-branding trust signs',
                    drop: '45% drop',
                  },
                  {
                    stage: '5. AA Consent Provided',
                    cv: '2.5%',
                    reach: '55% of onboarded users',
                    intervention: 'Verify escrow settlement speed messaging',
                    drop: '15% drop',
                  },
                  {
                    stage: '6. Warm-Up Started (Weeks 1-8)',
                    cv: '2.1%',
                    reach: '85% of consenters',
                    intervention:
                      'Gamification badge prompts / referral credit',
                    drop: '30% drop',
                  },
                  {
                    stage: '7. Active Dynamic Smoothing Live',
                    cv: '1.5%',
                    reach: '70% retention after Warm-up (Sec 5.2)',
                    intervention: 'Periodic "You saved X this week" recaps',
                    drop: 'Cohort Stable',
                  },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100"
                  >
                    <div className="space-y-0.5">
                      <div className="text-xs font-bold text-slate-800">
                        {item.stage}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        Suggested Intervention:{' '}
                        <span className="text-slate-700 font-medium">
                          {item.intervention}
                        </span>
                      </div>
                    </div>

                    <div className="flex gap-4 text-xs font-bold shrink-0">
                      <div className="text-right">
                        <div className="text-blue-600 font-black">
                          {item.cv}
                        </div>
                        <div className="text-[9px] text-slate-400 uppercase font-bold">
                          Conv. Rate
                        </div>
                      </div>
                      <div className="text-right border-l pl-4 border-slate-200">
                        <div className="text-rose-600 font-bold">
                          {item.drop}
                        </div>
                        <div className="text-[9px] text-slate-400 uppercase font-bold">
                          Estimated Drop
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* CUMULATIVE NOTE */}
              <div className="bg-amber-50 p-4 rounded-xl border border-amber-100 text-[11px] text-amber-900 leading-relaxed">
                📊 <strong>Illustrative Funnel Analytics Math:</strong>{' '}
                Cumulative reach compounding results in roughly 5% of consenting
                users reaching active status (Section 8.1). These numbers remain
                working hypotheses to be substituted with empirical telemetry
                data during the Phase 1 closed pilot.
              </div>
            </div>
          )}

          {/* 6. SETTINGS & REVOCATION TAB (Section 7.5) */}
          {currentTab === 'settings' && (
            <div className="max-w-xl mx-auto bg-white rounded-2xl p-8 border border-slate-200 shadow-md space-y-6">
              <div>
                <h3 className="text-lg font-extrabold text-slate-800">
                  Account Settings & Consent
                </h3>
                <p className="text-xs text-slate-400">
                  Manage Account Aggregator revocations and escrow holdings
                  (Section 7.5).
                </p>
              </div>

              {/* RE-APPROVE OR REVOKE BOX */}
              <div className="border border-slate-200 rounded-xl p-5 space-y-4">
                <div className="flex justify-between items-center">
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">
                      AA Data Sharing Consent
                    </h4>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      Linked to licensed RBI Account Aggregator (SBI Vault Node)
                    </p>
                  </div>
                  <span
                    className={`px-2 py-0.5 text-[9px] font-bold rounded-full uppercase ${
                      consentApproved
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {consentApproved ? 'Active' : 'Paused / Revoked'}
                  </span>
                </div>

                {consentApproved ? (
                  <div className="space-y-4 pt-2">
                    <p className="text-xs text-slate-500 leading-relaxed">
                      You are currently sharing digital income flows securely
                      via SBI Account Aggregator. Revoking consent will
                      instantly stop sweeps and trigger an escrow settlement
                      return.
                    </p>
                    <button
                      onClick={handleConsentRevocation}
                      className="w-full py-2.5 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 font-bold text-xs rounded-lg transition-colors"
                    >
                      Revoke Account Aggregator Consent (US-04)
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4 pt-2">
                    {consentRevocationProgress === 'revoking' && (
                      <div className="bg-slate-50 p-4 rounded-lg space-y-3">
                        <div className="flex items-center gap-3">
                          <span className="inline-block w-4 h-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin"></span>
                          <span className="text-xs font-semibold text-slate-700">
                            Triggering Immediate Escrow Refund...
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-500 leading-relaxed">
                          Stopping surplus sweeps immediately. Returning Vault
                          balance (₹{vaultBalance.toLocaleString('en-IN')}) via
                          automated settlement back to linked bank account (SLA:
                          1 business day).
                        </p>
                      </div>
                    )}

                    {consentRevocationProgress === 'settled' && (
                      <div className="bg-green-50 border border-green-200 p-4 rounded-lg space-y-2">
                        <h5 className="text-xs font-bold text-green-900">
                          Escrow Account Settled Successfully!
                        </h5>
                        <p className="text-[10px] text-green-800 leading-relaxed">
                          All escrow funds have been successfully returned via
                          bank UPI rails within the 1-business-day SLA. State is
                          set to <strong>Paused - Consent Required</strong>{' '}
                          (Section 7.5).
                        </p>
                        <button
                          onClick={handleResetRevocation}
                          className="bg-green-700 hover:bg-green-600 text-white text-[10px] px-3 py-1.5 rounded font-bold mt-2"
                        >
                          Re-Connect Account Aggregator
                        </button>
                      </div>
                    )}

                    {consentRevocationProgress === 'manual_fallback' && (
                      <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg space-y-2">
                        <h5 className="text-xs font-bold text-amber-900">
                          Escrow Bank Connection Delayed
                        </h5>
                        <p className="text-[10px] text-amber-800 leading-relaxed">
                          Bank-side outage detected. Escrow return routed to our
                          Manual Ops Queue. Outstanding balance (₹
                          {vaultBalance.toLocaleString('en-IN')}) committed to
                          settle within 3 business days (SLA Section 7.5).
                        </p>
                        <button
                          onClick={handleResetRevocation}
                          className="bg-amber-800 hover:bg-amber-700 text-white text-[10px] px-3 py-1.5 rounded font-bold mt-2"
                        >
                          Retry Bank Connection
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* WITHDRAWAL COMPLIANCE MODAL (Section 7.5) */}
      {showWithdrawModal && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full space-y-4 shadow-xl">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="text-sm font-bold text-slate-800">
                  Withdraw Surplus Held Funds
                </h4>
                <p className="text-xs text-slate-400">
                  Available: ₹{vaultBalance.toLocaleString('en-IN')}
                </p>
              </div>
              <button
                onClick={() => {
                  setShowWithdrawModal(false);
                  setWithdrawalStatus('none');
                }}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold p-1 bg-slate-100 rounded-full"
              >
                ✕
              </button>
            </div>

            {withdrawalStatus === 'none' && (
              <form onSubmit={handleWithdrawal} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-600">
                    Enter Amount (INR)
                  </label>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-700">₹</span>
                    <input
                      type="number"
                      max={vaultBalance}
                      placeholder="e.g. 5000"
                      value={withdrawAmount}
                      onChange={(e) => setWithdrawAmount(e.target.value)}
                      required
                      className="bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs font-bold w-full focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="bg-blue-50 p-3 rounded-lg text-[10px] text-blue-800 leading-relaxed">
                  📢 <strong>UPI Rail Notice:</strong> Withdrawals move via
                  standard UPI/IMPS. This typically settles within minutes, but
                  bank maintenance or network availability can occasionally
                  extend timing (Section 7.5).
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-lg transition-all"
                >
                  Confirm Withdrawal via UPI
                </button>
              </form>
            )}

            {withdrawalStatus === 'processing' && (
              <div className="text-center py-6 space-y-3">
                <span className="inline-block w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin"></span>
                <p className="text-xs font-semibold text-slate-600">
                  Executing UPI Escrow Transfer Request...
                </p>
              </div>
            )}

            {withdrawalStatus === 'success' && (
              <div className="text-center py-6 space-y-3">
                <span className="text-3xl">✅</span>
                <h5 className="text-sm font-bold text-slate-800">
                  Funds Settled Within Minutes!
                </h5>
                <p className="text-xs text-slate-500">
                  ₹{parseFloat(withdrawAmount).toLocaleString('en-IN')}{' '}
                  successfully credited to primary bank account.
                </p>
                <button
                  onClick={() => {
                    setShowWithdrawModal(false);
                    setWithdrawalStatus('none');
                  }}
                  className="mt-4 px-4 py-1.5 bg-slate-900 text-white rounded font-semibold text-xs"
                >
                  Done
                </button>
              </div>
            )}

            {withdrawalStatus === 'delay' && (
              <div className="text-center py-6 space-y-3">
                <span className="text-3xl">⏳</span>
                <h5 className="text-sm font-bold text-amber-800">
                  Bank Maintenance Window Delay
                </h5>
                <p className="text-xs text-slate-500 leading-relaxed">
                  UPI rails are experiencing a temporary network delay. Your
                  funds remain 100% yours, and standard partner banks will
                  process the transfer immediately once rails reopen (Section
                  7.5).
                </p>
                <button
                  onClick={() => {
                    setShowWithdrawModal(false);
                    setWithdrawalStatus('none');
                  }}
                  className="mt-4 px-4 py-1.5 bg-slate-900 text-white rounded font-semibold text-xs"
                >
                  Acknowledge Delay
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
