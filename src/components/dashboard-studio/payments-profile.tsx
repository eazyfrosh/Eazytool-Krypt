"use client";

import { useState } from "react";
import { Bell, ChevronDown, ChevronRight, Eye, Plus, QrCode, Sun } from "lucide-react";
import type { DashboardConfig, DashboardTemplate, EditableField } from "@/templates/dashboard-studio/types";
import type { Story } from "./vico-wallet";
import styles from "./payments-profile.module.css";

type ProfileProps = {
  template: DashboardTemplate;
  config: DashboardConfig;
  balance: string;
  history?: Story[];
  editMode: boolean;
  onEditField?: (field: EditableField["key"]) => void;
  onAction: (action: string) => void;
};

export function paymentInitials(name: string, defaultName: string) {
  // The sample avatar has a custom monogram independent of its handle.
  if (name === defaultName) return "HA";
  return name.trim().split(/\s+/).slice(0, 2).map((part) => Array.from(part)[0]).join("").toUpperCase();
}

export function PaymentsProfile({ template, config, balance, history = [], editMode, onEditField, onAction }: ProfileProps) {
  const [section, setSection] = useState<"Wallet" | "Transactions">("Wallet");
  const handle = "@" + config.profileName.toLowerCase().replace(/\s/g, "");
  const initials = paymentInitials(config.profileName, template.defaultConfig.profileName);
  const openProfile = () => editMode ? onEditField?.("profileName") : onAction("Profile details");
  const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: config.currency });

  return (
    <div className={styles.profile}>
      {editMode && <p className={styles.editHint}>Tap the avatar, handle or balance to edit</p>}
      <header className={styles.header}>
        <div className={styles.toolbar}>
          <button className={styles.personal} onClick={() => onAction("Profile type")}>
            Personal <ChevronDown aria-hidden="true" strokeWidth={2.5} />
          </button>
          <button aria-label="Notifications, 8 unread" className={styles.bell} onClick={() => onAction("Notifications")}>
            <Bell aria-hidden="true" />
            <span>8</span>
          </button>
          <button className={styles.theme} aria-label="Appearance" onClick={() => onAction("Theme")}>
            <Sun aria-hidden="true" />
          </button>
        </div>
        <button className={styles.handle} onClick={openProfile} data-editable={editMode} title={handle}>{handle}</button>
      </header>

      <div className={styles.identity}>
        <button className={styles.avatar} data-editable={editMode} onClick={openProfile}
          aria-label={editMode ? "Edit profile name" : "Open profile details"}>
          {initials}
        </button>
        <button className={styles.qr} aria-label="Profile QR code" onClick={() => onAction("Profile QR code")}>
          <QrCode aria-hidden="true" strokeWidth={2} />
        </button>
      </div>

      <div className={styles.actions}>
        <button onClick={() => onAction("Create group")}><Plus aria-hidden="true" />Create group</button>
        <button onClick={() => onAction("Friends")}>
          <span className={styles.spark} aria-hidden="true">✦</span>Friends +<span>{Math.round(config.secondaryValue)}</span>
        </button>
        <button onClick={() => onAction("Add a teen")}><Plus aria-hidden="true" />Add a teen</button>
      </div>

      <div className={styles.content}>
        <div role="group" aria-label="Profile view" className={styles.switcher}>
          {(["Wallet", "Transactions"] as const).map((option) => (
            <button key={option} aria-pressed={section === option} onClick={() => setSection(option)}>{option}</button>
          ))}
        </div>
        {section === "Wallet" ? (
          <>
            <button onClick={() => onAction("Payments rewards")} className={styles.rewards}>
              <span className={styles.merchants} aria-hidden="true"><i>D</i><i>M</i><i>T</i></span>
              <span className={styles.copy}>
                <strong>Turn on Vico Rewards</strong>
                <span>Earn up to 5% on your favorite brands</span>
              </span>
              <ChevronRight aria-hidden="true" />
            </button>

            <section className={styles.wallet} aria-label="Wallet balance">
              <div className={styles.balanceRow}>
                <strong>Balance</strong>
                <button onClick={() => onAction("Account & routing")}>Account &amp; Routing <Eye size={15} aria-hidden="true" /></button>
              </div>
              <button className={styles.balance} data-editable={editMode}
                onClick={() => editMode ? onEditField?.("primaryValue") : onAction("Balance")}>
                {balance}
              </button>
              <button className={styles.transfer} onClick={() => onAction("Transfer money")}>Transfer</button>
              <button className={styles.debit} onClick={() => onAction("Pay in a tap")}>
                <span className={styles.mark} aria-hidden="true">V</span>
                <span className={styles.copy}>
                  <strong>Pay with Vico in a tap</strong>
                  <span>Set up your practice debit card</span>
                </span>
                <ChevronRight aria-hidden="true" />
              </button>
            </section>
          </>
        ) : (
          <ul className={styles.history} aria-label="Transactions">
            {history.map((entry, index) => (
              <li key={index}>
                <span className={styles.mark} style={{ backgroundColor: config.accentColor }}>{entry.name.slice(0, 2).toUpperCase()}</span>
                <span>{entry.name}{entry.pending ? " · Pending" : ""}</span>
                <strong>{currency.format(entry.amount)}</strong>
              </li>
            ))}
            {template.items.map((item) => (
              <li key={item.symbol}>
                <span className={styles.mark} style={{ backgroundColor: item.color }}>{item.symbol}</span>
                <span>{item.name}</span>
                <strong>{currency.format(-item.value)}</strong>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
