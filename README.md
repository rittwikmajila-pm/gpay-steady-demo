# Google Pay Steady - Interactive Frontend Prototype

This repository contains a React-based interactive prototype for **Google Pay Steady**, an embedded financial-health feature designed for gig workers in emerging markets (Pilot: India). 

This frontend code is strictly grounded in **PRD Revision 6** and is designed to be used as a live demo controller for pitching, stakeholder validation, and B2B partner discussions.

## 🚀 Live Interactive Demo
You can view and interact with the live prototype here:
**[https://react-mrktwd9h.stackblitz.io](https://react-mrktwd9h.stackblitz.io]**

## 🎯 Product Overview (From PRD Rev 6)
Gig and freelance workers (like the primary persona, Priya) suffer from severe week-to-week income volatility. Google Pay Steady solves this by using India's RBI-regulated Account Aggregator (AA) framework to ingest earnings across multiple competitor apps and banks. 

Instead of lending money, Steady strictly redistributes a user's own earned funds over time:
*   **Surplus Sweeps:** In high-earning weeks, excess funds are swept into a secure Steady Vault.
*   **Deficit Top-Ups:** In low-earning weeks, funds are automatically swept from the Vault to the primary bank account to maintain a smoothed baseline.

## 🖥️ What This Prototype Demonstrates
This demo models several critical functional requirements and edge cases from the PRD. Use the left-hand control panel to trigger specific scenarios:

*   **Section 7.4 (Smoothing Engine & Guardrails):** Visualizes the 8-week dynamic median baseline. Simulate "High" and "Low" weeks to see sweeps and top-ups. Trigger the "Empty Vault" state to verify the non-negotiable depletion rule (top-ups halt, no debt is created).
*   **Section 5.3 (Boundary Conditions):** Triggers a warning if digital earnings drop below 40% of the baseline.
*   **Section 7.1 & 7.2 (AA Consent & Refresh):** Demonstrates the FIU read-only consent onboarding and the rate-limited manual AA data refresh (capped at 1 per 24 hours).
*   **Section 7.3 (Warm-Up Mode):** Shows the cold-start flow for weeks 1-8, including manual baseline caps, passive simulation, and PDF statement upload acceleration.
*   **Section 7.5 (Withdrawals & Revocation):** Simulates bank network delays during UPI withdrawals and the consent revocation protocol (99.9% 1-day automated SLA vs. 3-day manual fallback).
*   **Section 7.6 (Reliability Record):** Demonstrates the OTP-gated sharing of a user's obfuscated income range with partner NBFCs for credit underwriting.

## 🛠️ Tech Stack
*   **Framework:** React (Single-page functional component)
*   **Styling:** Tailwind CSS (utilized for rapid UI prototyping and state-based styling)
*   **State Management:** React `useState` and `useEffect` hooks

## ⚠️ Disclaimer
This is a **frontend prototype** intended for demonstration purposes. All data (user profiles, vault balances, transaction logs) is mocked. No real financial transactions, API calls, or database connections are made in this repository.

<img width="1892" height="967" alt="image" src="https://github.com/user-attachments/assets/460504bb-28a0-435e-8c16-8b30e852b5ad" />

