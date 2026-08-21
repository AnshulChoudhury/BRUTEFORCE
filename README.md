# DukaanSathi

**Smarter Retail. Simpler Management. Better Business.**

**DukaanSathi** is an offline-first mobile business management application designed for small retail and kirana-store owners. It helps businesses manage customer credit, track outstanding payments, monitor inventory, and simplify supplier restocking from a single mobile application.

Built with React Native, Expo, and TypeScript, the application focuses on simple, practical workflows that can work without continuous internet connectivity.

---

## Product Overview

Small retailers often manage customer credit and inventory manually, making it difficult to track pending payments and identify products that need restocking.

DukaanSathi provides dedicated modules for these everyday business operations, with local data persistence through AsyncStorage.

---

# Core Features

## 1. Credit Recovery Pro

A customer credit management module that allows businesses to maintain digital credit records and track outstanding payments.

**Key capabilities:**

* Customer management
* Digital credit ledger
* Add credit to customer accounts
* Record customer repayments
* Outstanding balance tracking
* Offline data persistence

**Value Proposition**

A ready-to-integrate customer credit ledger that helps businesses maintain accurate outstanding balances and manage repayments without relying on constant network connectivity.

---

## 2. SupplierFlow Pro

An inventory-based supplier restocking module that converts low-stock information into actionable reorder suggestions.

**Key capabilities:**

* Low-stock detection
* Suggested restock quantities
* Purchase-order summary
* Supplier-order preparation
* Share workflow

**Value Proposition**

Automatically converts low-stock inventory information into suggested reorder quantities and a purchase-order summary, reducing manual stock monitoring and supplier-order preparation.

---

# Technology Stack

* React Native
* Expo
* TypeScript
* React Context API
* AsyncStorage

---

# Modular Integration

Both features are designed to be separated from the main DukaanSathi application and integrated into other React Native or Expo projects.

### Credit Recovery Pro

Requires the Credit Recovery UI and store logic along with AsyncStorage for local persistence.

### SupplierFlow Pro

Can be connected to an existing inventory data source containing product quantities and low-stock thresholds to generate reorder suggestions and purchase-order summaries.

---

# Product Goal

DukaanSathi aims to simplify everyday retail management by turning manual credit tracking and inventory monitoring into simple, reusable digital workflows.

