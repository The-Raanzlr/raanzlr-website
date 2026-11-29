import {
  AudioLines,
  Bell,
  CalendarCheck,
  Captions,
  Clapperboard,
  CodeXml,
  Database,
  FileText,
  Gauge,
  Globe,
  Languages,
  LayoutDashboard,
  ListChecks,
  MessageCircle,
  MessageSquareText,
  Monitor,
  PanelsTopLeft,
  PenTool,
  ScanSearch,
  ShieldCheck,
  Smartphone,
  Workflow,
  Zap,
} from "lucide-react";
import type { SchematicSpec } from "../home/Schematic";

/**
 * One schematic per service, keyed by the service slug: what goes in, what
 * Raanzlr builds, what it connects to. Feed a spec to the `Schematic`
 * component from `components/home/Schematic`:
 *
 *   <Schematic spec={SERVICE_SCHEMATICS[service.key]} flip={isAr} className="h-full w-full" />
 *
 * The first six are the drawings the home page's services gallery shows on
 * hover, kept identical so a service is drawn the same way everywhere; the
 * other four follow the same grammar. All share one 320 x 200 grid.
 *
 * The drawings are wordless apart from short tech tokens (CRM, ERP, API,
 * iOS, Android), which stay Latin in Arabic like any product name. They make
 * no claim the service copy does not: each one only pictures the inputs and
 * outputs that the service description already names.
 */

const W = 320;
const H = 200;

export const SERVICE_SCHEMATICS: Record<string, SchematicSpec> = {
  "ai-chatbots": {
    width: W,
    height: H,
    nodes: [
      { id: "chat", x: 44, y: 100, icon: MessageCircle },
      { id: "core", x: 138, y: 100, kind: "emblem" },
      { id: "crm", x: 260, y: 52, text: "CRM", w: 60 },
      { id: "cal", x: 260, y: 148, icon: CalendarCheck, kind: "signal" },
    ],
    wires: [
      { from: "chat", to: "core" },
      { from: "core", to: "crm" },
      { from: "core", to: "cal" },
    ],
  },
  "workflow-automation": {
    width: W,
    height: H,
    nodes: [
      { id: "trigger", x: 44, y: 100, icon: Zap, kind: "signal" },
      { id: "core", x: 138, y: 100, kind: "emblem" },
      { id: "crm", x: 260, y: 38, text: "CRM", w: 60, h: 38 },
      { id: "erp", x: 260, y: 100, text: "ERP", w: 60, h: 38 },
      { id: "db", x: 260, y: 162, icon: Database, w: 60, h: 38 },
    ],
    wires: [
      { from: "trigger", to: "core" },
      { from: "core", to: "crm" },
      { from: "core", to: "erp" },
      { from: "core", to: "db" },
    ],
  },
  "ai-video-dubbing": {
    width: W,
    height: H,
    nodes: [
      { id: "in", x: 34, y: 100, icon: Clapperboard },
      { id: "text", x: 97, y: 100, icon: Captions },
      { id: "lang", x: 160, y: 100, icon: Languages, kind: "signal" },
      { id: "voice", x: 223, y: 100, icon: AudioLines },
      { id: "out", x: 286, y: 100, icon: Clapperboard },
    ],
    wires: [
      { from: "in", to: "text" },
      { from: "text", to: "lang" },
      { from: "lang", to: "voice" },
      { from: "voice", to: "out" },
    ],
  },
  "web-development": {
    width: W,
    height: H,
    nodes: [
      { id: "design", x: 44, y: 100, icon: PanelsTopLeft },
      { id: "code", x: 138, y: 100, icon: CodeXml, kind: "signal" },
      { id: "web", x: 260, y: 52, icon: Globe },
      { id: "speed", x: 260, y: 148, icon: Gauge },
    ],
    wires: [
      { from: "design", to: "code" },
      { from: "code", to: "web" },
      { from: "code", to: "speed" },
    ],
  },
  "mobile-apps": {
    width: W,
    height: H,
    nodes: [
      { id: "design", x: 44, y: 100, icon: PenTool },
      { id: "code", x: 138, y: 100, icon: CodeXml, kind: "signal" },
      { id: "ios", x: 256, y: 52, text: "iOS", w: 72 },
      { id: "android", x: 256, y: 148, text: "Android", w: 84 },
    ],
    wires: [
      { from: "design", to: "code" },
      { from: "code", to: "ios" },
      { from: "code", to: "android" },
    ],
  },
  "custom-ai": {
    width: W,
    height: H,
    nodes: [
      { id: "docs", x: 44, y: 52, icon: FileText },
      { id: "data", x: 44, y: 148, icon: Database },
      { id: "core", x: 160, y: 100, kind: "emblem" },
      { id: "answer", x: 276, y: 100, icon: MessageSquareText, kind: "signal" },
    ],
    wires: [
      { from: "docs", to: "core" },
      { from: "data", to: "core" },
      { from: "core", to: "answer" },
    ],
  },
  // CRMs and ERPs on one side, one clean API in the middle, data and
  // dashboards on the other.
  "crm-integration": {
    width: W,
    height: H,
    nodes: [
      { id: "crm", x: 48, y: 52, text: "CRM", w: 60 },
      { id: "erp", x: 48, y: 148, text: "ERP", w: 60 },
      { id: "api", x: 160, y: 100, text: "API", w: 60, kind: "signal" },
      { id: "db", x: 274, y: 52, icon: Database },
      { id: "board", x: 274, y: 148, icon: LayoutDashboard },
    ],
    wires: [
      { from: "crm", to: "api" },
      { from: "erp", to: "api" },
      { from: "api", to: "db" },
      { from: "api", to: "board" },
    ],
  },
  // A design becomes one interface system that serves every screen.
  "ui-ux": {
    width: W,
    height: H,
    nodes: [
      { id: "design", x: 44, y: 100, icon: PenTool },
      { id: "system", x: 138, y: 100, icon: PanelsTopLeft, kind: "signal" },
      { id: "phone", x: 260, y: 52, icon: Smartphone },
      { id: "desktop", x: 260, y: 148, icon: Monitor },
    ],
    wires: [
      { from: "design", to: "system" },
      { from: "system", to: "phone" },
      { from: "system", to: "desktop" },
    ],
  },
  // Your own systems feed one pipeline; a live dashboard and alerts come out.
  dashboards: {
    width: W,
    height: H,
    nodes: [
      { id: "crm", x: 46, y: 38, text: "CRM", w: 60, h: 38 },
      { id: "erp", x: 46, y: 100, text: "ERP", w: 60, h: 38 },
      { id: "db", x: 46, y: 162, icon: Database, w: 60, h: 38 },
      { id: "core", x: 160, y: 100, kind: "emblem" },
      { id: "board", x: 274, y: 58, icon: LayoutDashboard, kind: "signal" },
      { id: "alert", x: 274, y: 142, icon: Bell },
    ],
    wires: [
      { from: "crm", to: "core" },
      { from: "erp", to: "core" },
      { from: "db", to: "core" },
      { from: "core", to: "board" },
      { from: "core", to: "alert" },
    ],
  },
  // Code and workflows go under review; a prioritised plan and a security
  // read come out.
  consulting: {
    width: W,
    height: H,
    nodes: [
      { id: "code", x: 44, y: 52, icon: CodeXml },
      { id: "flow", x: 44, y: 148, icon: Workflow },
      { id: "review", x: 160, y: 100, icon: ScanSearch, kind: "signal" },
      { id: "plan", x: 276, y: 52, icon: ListChecks },
      { id: "safe", x: 276, y: 148, icon: ShieldCheck },
    ],
    wires: [
      { from: "code", to: "review" },
      { from: "flow", to: "review" },
      { from: "review", to: "plan" },
      { from: "review", to: "safe" },
    ],
  },
};
