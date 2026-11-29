import {
  Bell,
  CalendarCheck,
  CodeXml,
  CreditCard,
  Database,
  FileText,
  Globe,
  Languages,
  LayoutDashboard,
  Megaphone,
  MessageCircle,
  MessageSquareText,
  PackageSearch,
  ScanText,
  ShoppingBag,
  Smartphone,
  UserCheck,
  UserRound,
} from "lucide-react";
import type { SchematicSpec } from "../home/Schematic";

/**
 * The pictures and the drawing for each solution scenario, keyed by the
 * scenario slug from `src/data/cases.ts`.
 *
 * - scene   the sector the scenario is set in (the hero and the cards)
 * - system  the kind of system the scenario describes (the solution section)
 * - spec    that system as a schematic, in the grammar of the service
 *           schematics (see serviceSchematics.ts): 320 x 200, wordless apart
 *           from short Latin tech tokens
 *
 * The drawings picture only what each scenario's own text names (the lead
 * sources and the CRM, the scanned documents and the cited answer, and so
 * on). They are illustrations of a scenario, never a record of a delivered
 * project, and they add no figure or claim of their own.
 *
 * Use `scenarioArt(slug)`: a scenario without an entry here gets the
 * neutral pictures and no drawing.
 */
export interface ScenarioArt {
  scene: string;
  sceneWidth: number;
  sceneHeight: number;
  system: string;
  spec?: SchematicSpec;
}

const W = 320;
const H = 200;

/** Industry and market pictures are 1600 x 893; service pictures 1400 x 781. */
const wide = { sceneWidth: 1600, sceneHeight: 893 };

const ART: Record<string, ScenarioArt> = {
  // Website, WhatsApp and ad leads meet in one workflow; each lead lands in
  // the CRM and with the right consultant.
  "gcc-real-estate-lead-automation": {
    scene: "/markets/uae.webp",
    ...wide,
    system: "/services/workflow-automation.webp",
    spec: {
      width: W,
      height: H,
      nodes: [
        { id: "web", x: 46, y: 38, icon: Globe, w: 60, h: 38 },
        { id: "chat", x: 46, y: 100, icon: MessageCircle, w: 60, h: 38 },
        { id: "ads", x: 46, y: 162, icon: Megaphone, w: 60, h: 38 },
        { id: "core", x: 160, y: 100, kind: "emblem" },
        { id: "crm", x: 274, y: 58, text: "CRM", w: 60 },
        { id: "owner", x: 274, y: 142, icon: UserCheck, kind: "signal" },
      ],
      wires: [
        { from: "web", to: "core" },
        { from: "chat", to: "core" },
        { from: "ads", to: "core" },
        { from: "core", to: "crm" },
        { from: "core", to: "owner" },
      ],
    },
  },
  // A customer message is answered from the catalogue and the order status,
  // or handed to a person.
  "uae-retail-whatsapp-ai-agent": {
    scene: "/industries/retail.webp",
    ...wide,
    system: "/services/ai-chatbots.webp",
    spec: {
      width: W,
      height: H,
      nodes: [
        { id: "chat", x: 44, y: 100, icon: MessageCircle },
        { id: "core", x: 138, y: 100, kind: "emblem" },
        { id: "catalog", x: 260, y: 38, icon: ShoppingBag, w: 60, h: 38 },
        { id: "order", x: 260, y: 100, icon: PackageSearch, w: 60, h: 38 },
        { id: "person", x: 260, y: 162, icon: UserRound, w: 60, h: 38, kind: "signal" },
      ],
      wires: [
        { from: "chat", to: "core" },
        { from: "core", to: "catalog" },
        { from: "core", to: "order" },
        { from: "core", to: "person" },
      ],
    },
  },
  // One bilingual platform: dashboards, payments and outside services.
  "saudi-fintech-saas-dashboard": {
    scene: "/industries/finance.webp",
    ...wide,
    system: "/services/web-development.webp",
    spec: {
      width: W,
      height: H,
      nodes: [
        { id: "lang", x: 44, y: 100, icon: Languages },
        { id: "code", x: 138, y: 100, icon: CodeXml, kind: "signal" },
        { id: "board", x: 260, y: 38, icon: LayoutDashboard, w: 60, h: 38 },
        { id: "pay", x: 260, y: 100, icon: CreditCard, w: 60, h: 38 },
        { id: "api", x: 260, y: 162, text: "API", w: 60, h: 38 },
      ],
      wires: [
        { from: "lang", to: "code" },
        { from: "code", to: "board" },
        { from: "code", to: "pay" },
        { from: "code", to: "api" },
      ],
    },
  },
  // Scanned files become searchable text, are indexed, and a question comes
  // back as an answer with its sources.
  "kuwait-legal-rag-system": {
    scene: "/industries/legal.webp",
    ...wide,
    system: "/services/custom-ai.webp",
    spec: {
      width: W,
      height: H,
      nodes: [
        { id: "scan", x: 44, y: 52, icon: ScanText },
        { id: "docs", x: 44, y: 148, icon: FileText },
        { id: "index", x: 132, y: 100, icon: Database },
        { id: "core", x: 206, y: 100, kind: "emblem" },
        { id: "answer", x: 280, y: 100, icon: MessageSquareText, kind: "signal" },
      ],
      wires: [
        { from: "scan", to: "index" },
        { from: "docs", to: "index" },
        { from: "index", to: "core" },
        { from: "core", to: "answer" },
      ],
    },
  },
  // The ERP and the CRM exchange data through one integration layer, which
  // raises an alert when something goes wrong.
  "turkish-manufacturing-crm-erp-bridge": {
    scene: "/industries/manufacturing.webp",
    ...wide,
    system: "/services/crm-integration.webp",
    spec: {
      width: W,
      height: H,
      nodes: [
        { id: "erp", x: 52, y: 76, text: "ERP", w: 64 },
        { id: "api", x: 160, y: 76, text: "API", w: 64, kind: "signal" },
        { id: "crm", x: 268, y: 76, text: "CRM", w: 64 },
        { id: "alert", x: 160, y: 156, icon: Bell },
      ],
      wires: [
        { from: "erp", to: "api" },
        { from: "api", to: "crm" },
        { from: "api", to: "alert" },
      ],
    },
  },
  // The patient's phone: appointments, reminders and records.
  "qatar-healthcare-patient-app": {
    scene: "/industries/healthcare.webp",
    ...wide,
    system: "/services/mobile-apps.webp",
    spec: {
      width: W,
      height: H,
      nodes: [
        { id: "phone", x: 44, y: 100, icon: Smartphone },
        { id: "core", x: 138, y: 100, kind: "emblem" },
        { id: "book", x: 260, y: 38, icon: CalendarCheck, w: 60, h: 38, kind: "signal" },
        { id: "remind", x: 260, y: 100, icon: Bell, w: 60, h: 38 },
        { id: "record", x: 260, y: 162, icon: FileText, w: 60, h: 38 },
      ],
      wires: [
        { from: "phone", to: "core" },
        { from: "core", to: "book" },
        { from: "core", to: "remind" },
        { from: "core", to: "record" },
      ],
    },
  },
};

const NEUTRAL: ScenarioArt = {
  scene: "/services/crm-integration.webp",
  sceneWidth: 1400,
  sceneHeight: 781,
  system: "/services/custom-ai.webp",
};

export function scenarioArt(slug: string): ScenarioArt {
  return ART[slug] ?? NEUTRAL;
}
