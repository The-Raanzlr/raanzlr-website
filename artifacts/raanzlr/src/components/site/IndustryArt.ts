import {
  BookOpen,
  Boxes,
  CalendarCheck,
  CalendarClock,
  Camera,
  ClipboardList,
  ConciergeBell,
  Cpu,
  FileCheck,
  FileSearch,
  FileText,
  Fingerprint,
  GraduationCap,
  MapPin,
  MessageCircle,
  MessagesSquare,
  PackageCheck,
  Receipt,
  Route,
  ScanEye,
  ShieldCheck,
  ShoppingBag,
  Star,
  TriangleAlert,
  Truck,
  Wrench,
} from "lucide-react";
import type { SchematicSpec } from "../home/Schematic";

/**
 * One schematic per industry, keyed by the industry slug: what the sector
 * sends in, the Raanzlr system in the middle, what comes out. Feed a spec to
 * the `Schematic` component from `components/home/Schematic`, or to
 * `SchematicPicture`:
 *
 *   <Schematic spec={INDUSTRY_SCHEMATICS[slug]} flip={isAr} className="h-full w-full" />
 *
 * They share the 320 x 200 grid and the grammar of the service schematics
 * (see serviceSchematics.ts), so an industry is drawn by the same hand as a
 * service. The drawings are wordless and make no claim the copy does not:
 * every node pictures one of the four capabilities the industry's own card
 * already names (for finance: KYC, chatbots, compliance, fraud detection).
 */

const W = 320;
const H = 200;

export const INDUSTRY_SCHEMATICS: Record<string, SchematicSpec> = {
  // An identity check and a customer message go in; a compliance record and
  // a fraud flag come out.
  finance: {
    width: W,
    height: H,
    nodes: [
      { id: "kyc", x: 44, y: 52, icon: Fingerprint },
      { id: "chat", x: 44, y: 148, icon: MessageCircle },
      { id: "core", x: 160, y: 100, kind: "emblem" },
      { id: "comply", x: 276, y: 52, icon: ShieldCheck, kind: "signal" },
      { id: "fraud", x: 276, y: 148, icon: TriangleAlert },
    ],
    wires: [
      { from: "kyc", to: "core" },
      { from: "chat", to: "core" },
      { from: "core", to: "comply" },
      { from: "core", to: "fraud" },
    ],
  },
  // A shopper's message goes in; recommendations, stock forecasts and order
  // tracking come out.
  retail: {
    width: W,
    height: H,
    nodes: [
      { id: "chat", x: 44, y: 100, icon: MessageCircle },
      { id: "core", x: 138, y: 100, kind: "emblem" },
      { id: "pick", x: 260, y: 38, icon: ShoppingBag, w: 60, h: 38 },
      { id: "stock", x: 260, y: 100, icon: Boxes, w: 60, h: 38 },
      { id: "order", x: 260, y: 162, icon: PackageCheck, w: 60, h: 38, kind: "signal" },
    ],
    wires: [
      { from: "chat", to: "core" },
      { from: "core", to: "pick" },
      { from: "core", to: "stock" },
      { from: "core", to: "order" },
    ],
  },
  // Intake forms and records go in; a booked appointment and a compliant
  // record come out.
  healthcare: {
    width: W,
    height: H,
    nodes: [
      { id: "intake", x: 44, y: 52, icon: ClipboardList },
      { id: "record", x: 44, y: 148, icon: FileText },
      { id: "core", x: 160, y: 100, kind: "emblem" },
      { id: "book", x: 276, y: 52, icon: CalendarCheck, kind: "signal" },
      { id: "comply", x: 276, y: 148, icon: ShieldCheck },
    ],
    wires: [
      { from: "intake", to: "core" },
      { from: "record", to: "core" },
      { from: "core", to: "book" },
      { from: "core", to: "comply" },
    ],
  },
  // A student goes in; tutoring, graded work and support come out.
  education: {
    width: W,
    height: H,
    nodes: [
      { id: "student", x: 44, y: 100, icon: GraduationCap },
      { id: "core", x: 138, y: 100, kind: "emblem" },
      { id: "tutor", x: 260, y: 38, icon: BookOpen, w: 60, h: 38 },
      { id: "grade", x: 260, y: 100, icon: FileCheck, w: 60, h: 38, kind: "signal" },
      { id: "support", x: 260, y: 162, icon: MessagesSquare, w: 60, h: 38 },
    ],
    wires: [
      { from: "student", to: "core" },
      { from: "core", to: "tutor" },
      { from: "core", to: "grade" },
      { from: "core", to: "support" },
    ],
  },
  // A shipment goes in; live tracking, a better route and a maintenance
  // warning come out.
  logistics: {
    width: W,
    height: H,
    nodes: [
      { id: "truck", x: 44, y: 100, icon: Truck },
      { id: "core", x: 138, y: 100, kind: "emblem" },
      { id: "track", x: 260, y: 38, icon: MapPin, w: 60, h: 38, kind: "signal" },
      { id: "route", x: 260, y: 100, icon: Route, w: 60, h: 38 },
      { id: "repair", x: 260, y: 162, icon: Wrench, w: 60, h: 38 },
    ],
    wires: [
      { from: "truck", to: "core" },
      { from: "core", to: "track" },
      { from: "core", to: "route" },
      { from: "core", to: "repair" },
    ],
  },
  // A guest's message goes in; a concierge answer, a reservation and a read
  // of the reviews come out.
  hospitality: {
    width: W,
    height: H,
    nodes: [
      { id: "guest", x: 44, y: 100, icon: MessageCircle },
      { id: "core", x: 138, y: 100, kind: "emblem" },
      { id: "desk", x: 260, y: 38, icon: ConciergeBell, w: 60, h: 38, kind: "signal" },
      { id: "book", x: 260, y: 100, icon: CalendarCheck, w: 60, h: 38 },
      { id: "review", x: 260, y: 162, icon: Star, w: 60, h: 38 },
    ],
    wires: [
      { from: "guest", to: "core" },
      { from: "core", to: "desk" },
      { from: "core", to: "book" },
      { from: "core", to: "review" },
    ],
  },
  // Contracts and client intake go in; an analysed document and a bill come out.
  legal: {
    width: W,
    height: H,
    nodes: [
      { id: "contract", x: 44, y: 52, icon: FileText },
      { id: "intake", x: 44, y: 148, icon: ClipboardList },
      { id: "core", x: 160, y: 100, kind: "emblem" },
      { id: "review", x: 276, y: 52, icon: FileSearch, kind: "signal" },
      { id: "bill", x: 276, y: 148, icon: Receipt },
    ],
    wires: [
      { from: "contract", to: "core" },
      { from: "intake", to: "core" },
      { from: "core", to: "review" },
      { from: "core", to: "bill" },
    ],
  },
  // Cameras and machine data go in; a defect check and a production
  // schedule come out.
  manufacturing: {
    width: W,
    height: H,
    nodes: [
      { id: "camera", x: 44, y: 52, icon: Camera },
      { id: "machine", x: 44, y: 148, icon: Cpu },
      { id: "core", x: 160, y: 100, kind: "emblem" },
      { id: "check", x: 276, y: 52, icon: ScanEye, kind: "signal" },
      { id: "plan", x: 276, y: 148, icon: CalendarClock },
    ],
    wires: [
      { from: "camera", to: "core" },
      { from: "machine", to: "core" },
      { from: "core", to: "check" },
      { from: "core", to: "plan" },
    ],
  },
};
