# Service Provider Portal - Implementation Plan

This plan covers only the features you selected and maps each one to where it should be implemented.

## Feature Ownership Map

| # | Feature | Primary Implementation |
|---|---|---|
| 1 | Service provider signup/login (shared auth with users) | Shared Auth + RBAC (User/Provider roles), API, Auth UI |
| 2 | Provider onboarding flow | Service Provider Portal + API |
| 3 | Provider verification status | Admin Portal (verification actions) + Provider Portal (status view) + API |
| 4 | Public provider profile page | Public marketplace pages + Provider Portal editor + API |
| 5 | Profile branding (logo, cover, intro video) | Provider Portal media settings + storage service + API |
| 6 | Service catalog creation | Provider Portal + API |
| 10 | Availability calendar and booking slots | Provider Portal scheduling + User booking UI + API |
| 11 | Accepting new clients toggle | Provider Portal + API + Public profile badge |
| 12 | Service area filter (remote/global/country/city) | Provider Portal settings + Search/filter API + Public listing filters |
| 13 | Skills and industry tags | Provider Portal settings + Search/filter API |
| 14 | Portfolio/case-study uploads | Provider Portal + storage service + API + moderation hooks |
| 15 | Proof-of-work artifacts | Provider Portal + Public profile sections + API |
| 16 | Client intake form templates | Provider Portal form builder + User checkout/intake flow + API |
| 17 | Order management board | Provider Portal workspace + API state machine |
| 19 | In-app messaging | Provider Portal + User Portal + Realtime/notification backend |
| 20 | File exchange | Provider Portal + User Portal + secure storage + API |
| 24 | Revision request handling | User Portal requests + Provider Portal workflow + API |
| 25 | Final delivery handoff | Provider Portal delivery flow + User Portal receipt + API |
| 26 | Ratings and reviews | User Portal review form + Public display + API |
| 27 | Review moderation/appeals | Admin Portal moderation + Provider appeal flow + API |
| 28 | Provider analytics dashboard | Provider Portal analytics UI + events pipeline + API |
| 29 | Earnings dashboard | Provider Portal finance UI + payout ledger API |
| 30 | Commission/platform fee breakdown | Provider Portal finance UI + billing rules service + API |
| 31 | Payout setup | Provider Portal payout settings + payout provider integration + API |
| 32 | Invoice/receipt generation | Provider/User portal documents + billing service + API |
| 38 | Cancellation and refund handling | User + Provider + Admin flows + payment/refund API |
| 39 | Dispute resolution flow | User + Provider + Admin case management + API |
| 40 | Compliance center | Provider Portal compliance UI + legal content + API |
| 41 | Data retention controls | Provider compliance settings + scheduled deletion jobs + API |
| 42 | Consent capture for CV data | Shared checkout/intake UX + audit logs + API |
| 43 | Terms acceptance logs | Shared auth/intake hooks + immutable audit log service |
| 45 | Notification center | Provider + User portals + notification backend |
| 46 | Notification preferences | Provider + User settings + notification backend |
| 50 | Provider suspension/reactivation controls | Admin Portal controls + provider status enforcement in API |

## Chunked Implementation Plan (Prompt-Efficient)

These chunks are grouped to minimize context switching and reduce the number of prompts needed.

### Chunk 1: Identity, Roles, and Provider Foundation
- Features: 1, 2, 3, 4, 5, 11
- Why grouped: all depend on shared auth/RBAC and provider profile primitives.
- Core output:
  - Shared login/signup with role selection
  - Provider onboarding wizard
  - Verification status model + admin actions
  - Public provider profile + branding editor
  - Accepting clients toggle wired to public visibility

### Chunk 2: Service Discovery and Scheduling Layer
- Features: 6, 10, 12, 13, 16
- Why grouped: these form the provider offering model and booking prerequisites.
- Core output:
  - Service catalog CRUD
  - Service area + skills/tags searchable index
  - Intake template builder and intake capture
  - Availability slots and booking flow

### Chunk 3: Trust Assets and Portfolio
- Features: 14, 15
- Why grouped: both are content/media publication systems tied to provider credibility.
- Core output:
  - Portfolio/case-study uploader
  - Proof-of-work library
  - Public rendering with moderation-ready metadata

### Chunk 4: Work Delivery Pipeline
- Features: 17, 20, 24, 25
- Why grouped: these are one operational workflow from order start to completion.
- Core output:
  - Order board states
  - Secure file exchange
  - Revision loop
  - Final handoff + completion receipts

### Chunk 5: Quality, Compliance, and Risk Controls
- Features: 26, 27, 38, 39, 40, 41, 42, 43, 50
- Why grouped: trust/safety and legal controls should be built together to avoid rework.
- Core output:
  - Reviews + moderation + appeals
  - Cancellation/refund + dispute handling
  - Compliance center settings
  - Consent + terms logs + retention controls
  - Suspension/reactivation enforcement paths

### Chunk 6: Financial Backbone (Third Last)
- Features: 29, 30, 31, 32
- Why grouped: shared billing ledger/payout/invoice dependencies.
- Core output:
  - Earnings dashboard
  - Fee breakdown
  - Payout onboarding
  - Invoice/receipt generation

### Chunk 7: Analytics (Second Last)
- Features: 28
- Why grouped: relies on stable event model from prior chunks.
- Core output:
  - Provider analytics dashboard (views, inquiries, conversion, repeat clients)

### Chunk 8: Messaging (Last)
- Features: 19, 45, 46
- Why grouped: realtime infra and notifications are expensive; best after workflows stabilize.
- Core output:
  - In-app messaging threads
  - Notification center
  - Notification preferences

## Sequence Constraints Applied
- `29` is scheduled third-last (Chunk 6).
- `28` is scheduled second-last (Chunk 7).
- `19` is scheduled last (Chunk 8, with 45/46 due to shared notification/realtime infra).
