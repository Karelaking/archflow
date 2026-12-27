import type { LldEdge, LldTemplate, UmlRelationType } from "@/src/types/lld";

function makeEdge(
  id: string,
  source: string,
  target: string,
  relation: UmlRelationType,
  extra?: {
    label?: string;
    sourceCardinality?: string;
    targetCardinality?: string;
    animated?: boolean;
  }
): LldEdge {
  return {
    id,
    source,
    target,
    type: "uml",
    data: {
      relation,
      routeStyle: "smoothstep",
      label: extra?.label,
      sourceCardinality: extra?.sourceCardinality,
      targetCardinality: extra?.targetCardinality,
      animated: extra?.animated,
    },
  };
}

export const LLD_TEMPLATES: LldTemplate[] = [
  {
    id: "parking-lot",
    name: "Parking Lot LLD",
    category: "System LLD",
    description: "Classic OOP interview design with Strategy pricing, spots, tickets, and floors.",
    nodes: [
      {
        id: "pl_lot",
        type: "umlClass",
        position: { x: 260, y: 20 },
        data: {
          kind: "class",
          name: "ParkingLot",
          stereotype: "singleton",
          accent: "indigo",
          fields: [
            { id: "f1", visibility: "-", name: "instance", type: "ParkingLot", isStatic: true },
            { id: "f2", visibility: "-", name: "floors", type: "ParkingFloor[]" },
            { id: "f3", visibility: "-", name: "activeTickets", type: "Map<string, Ticket>" },
          ],
          methods: [
            { id: "m1", visibility: "+", name: "getInstance", params: "", returnType: "ParkingLot", isStatic: true },
            { id: "m2", visibility: "+", name: "parkVehicle", params: "v: Vehicle", returnType: "Ticket" },
            { id: "m3", visibility: "+", name: "unparkVehicle", params: "ticketId: string", returnType: "number" },
          ],
        },
      },
      {
        id: "pl_floor",
        type: "umlClass",
        position: { x: 20, y: 280 },
        data: {
          kind: "class",
          name: "ParkingFloor",
          accent: "sky",
          fields: [
            { id: "f1", visibility: "-", name: "floorNumber", type: "number" },
            { id: "f2", visibility: "-", name: "spots", type: "ParkingSpot[]" },
          ],
          methods: [
            { id: "m1", visibility: "+", name: "findAvailableSpot", params: "type: SpotType", returnType: "ParkingSpot | null" },
          ],
        },
      },
      {
        id: "pl_spot",
        type: "umlClass",
        position: { x: 20, y: 500 },
        data: {
          kind: "class",
          name: "ParkingSpot",
          accent: "cyan",
          fields: [
            { id: "f1", visibility: "-", name: "id", type: "string", isReadonly: true },
            { id: "f2", visibility: "-", name: "type", type: "SpotType" },
            { id: "f3", visibility: "-", name: "isOccupied", type: "boolean" },
          ],
          methods: [
            { id: "m1", visibility: "+", name: "assign", params: "v: Vehicle", returnType: "void" },
            { id: "m2", visibility: "+", name: "release", params: "", returnType: "void" },
          ],
        },
      },
      {
        id: "pl_ticket",
        type: "umlClass",
        position: { x: 320, y: 280 },
        data: {
          kind: "class",
          name: "Ticket",
          accent: "emerald",
          fields: [
            { id: "f1", visibility: "+", name: "id", type: "string", isReadonly: true },
            { id: "f2", visibility: "+", name: "entryTime", type: "Date" },
            { id: "f3", visibility: "+", name: "spot", type: "ParkingSpot" },
            { id: "f4", visibility: "+", name: "vehicle", type: "Vehicle" },
          ],
          methods: [
            { id: "m1", visibility: "+", name: "getDurationHours", params: "", returnType: "number" },
          ],
        },
      },
      {
        id: "pl_vehicle",
        type: "umlClass",
        position: { x: 320, y: 500 },
        data: {
          kind: "abstract",
          name: "Vehicle",
          stereotype: "abstract",
          accent: "violet",
          fields: [
            { id: "f1", visibility: "#", name: "plateNumber", type: "string" },
            { id: "f2", visibility: "#", name: "type", type: "SpotType" },
          ],
          methods: [
            { id: "m1", visibility: "+", name: "getRequiredSpot", params: "", returnType: "SpotType", isAbstract: true },
          ],
        },
      },
      {
        id: "pl_fee",
        type: "umlClass",
        position: { x: 640, y: 260 },
        data: {
          kind: "interface",
          name: "FeeStrategy",
          stereotype: "interface",
          accent: "sky",
          fields: [],
          methods: [
            { id: "m1", visibility: "+", name: "calculate", params: "ticket: Ticket", returnType: "number" },
          ],
        },
      },
      {
        id: "pl_hourly",
        type: "umlClass",
        position: { x: 640, y: 450 },
        data: {
          kind: "class",
          name: "HourlyFeeStrategy",
          accent: "indigo",
          fields: [
            { id: "f1", visibility: "-", name: "ratePerHour", type: "number" },
          ],
          methods: [
            { id: "m1", visibility: "+", name: "calculate", params: "ticket: Ticket", returnType: "number" },
          ],
        },
      },
      {
        id: "pl_spot_type",
        type: "umlClass",
        position: { x: 20, y: 710 },
        data: {
          kind: "enum",
          name: "SpotType",
          stereotype: "enum",
          accent: "amber",
          values: ["MOTORCYCLE", "COMPACT", "LARGE", "EV_CHARGING"],
        },
      },
      {
        id: "pl_note",
        type: "archNode",
        position: { x: 640, y: 40 },
        data: {
          kind: "note",
          name: "Concurrency Note",
          accent: "amber",
          body: "Guard spot allocation with per-floor locks or atomic CAS to prevent double booking across entry gates.",
        },
      },
    ],
    edges: [
      makeEdge("e1", "pl_lot", "pl_floor", "composition", { sourceCardinality: "1", targetCardinality: "1..*" }),
      makeEdge("e2", "pl_floor", "pl_spot", "composition", { sourceCardinality: "1", targetCardinality: "1..*" }),
      makeEdge("e3", "pl_lot", "pl_ticket", "composition", { sourceCardinality: "1", targetCardinality: "0..*" }),
      makeEdge("e4", "pl_lot", "pl_fee", "association", { label: "uses" }),
      makeEdge("e5", "pl_hourly", "pl_fee", "implementation"),
      makeEdge("e6", "pl_ticket", "pl_vehicle", "association", { targetCardinality: "1" }),
      makeEdge("e7", "pl_ticket", "pl_spot", "association", { targetCardinality: "1" }),
      makeEdge("e8", "pl_spot", "pl_spot_type", "dependency"),
    ],
  },
  {
    id: "rate-limiter",
    name: "Rate Limiter LLD",
    category: "System LLD",
    description: "Pluggable Token Bucket & Sliding Window algorithms backed by a state store.",
    nodes: [
      {
        id: "rl_client",
        type: "archNode",
        position: { x: 40, y: 210 },
        data: {
          kind: "actor",
          name: "API Client",
          stereotype: "actor",
          accent: "rose",
          description: "Sends HTTP requests with API key or IP.",
        },
      },
      {
        id: "rl_mw",
        type: "archNode",
        position: { x: 280, y: 190 },
        data: {
          kind: "service",
          name: "RateLimitMiddleware",
          stereotype: "middleware",
          accent: "cyan",
          description: "Intercepts requests and returns 429 on limit breach.",
        },
      },
      {
        id: "rl_iface",
        type: "umlClass",
        position: { x: 560, y: 40 },
        data: {
          kind: "interface",
          name: "IRateLimiter",
          stereotype: "interface",
          accent: "sky",
          fields: [],
          methods: [
            { id: "m1", visibility: "+", name: "allowRequest", params: "key: string", returnType: "RateDecision" },
          ],
        },
      },
      {
        id: "rl_tb",
        type: "umlClass",
        position: { x: 460, y: 260 },
        data: {
          kind: "class",
          name: "TokenBucketLimiter",
          accent: "indigo",
          fields: [
            { id: "f1", visibility: "-", name: "capacity", type: "number" },
            { id: "f2", visibility: "-", name: "refillRate", type: "number" },
            { id: "f3", visibility: "-", name: "store", type: "IBucketStore" },
          ],
          methods: [
            { id: "m1", visibility: "+", name: "allowRequest", params: "key: string", returnType: "RateDecision" },
          ],
        },
      },
      {
        id: "rl_sw",
        type: "umlClass",
        position: { x: 760, y: 260 },
        data: {
          kind: "class",
          name: "SlidingWindowLimiter",
          accent: "violet",
          fields: [
            { id: "f1", visibility: "-", name: "windowMs", type: "number" },
            { id: "f2", visibility: "-", name: "maxRequests", type: "number" },
          ],
          methods: [
            { id: "m1", visibility: "+", name: "allowRequest", params: "key: string", returnType: "RateDecision" },
          ],
        },
      },
      {
        id: "rl_store",
        type: "umlClass",
        position: { x: 610, y: 490 },
        data: {
          kind: "interface",
          name: "IBucketStore",
          stereotype: "interface",
          accent: "emerald",
          fields: [],
          methods: [
            { id: "m1", visibility: "+", name: "atomicConsume", params: "key: string, cost: number", returnType: "boolean" },
          ],
        },
      },
    ],
    edges: [
      makeEdge("re1", "rl_client", "rl_mw", "association", { label: "HTTP", animated: true }),
      makeEdge("re2", "rl_mw", "rl_iface", "dependency", { label: "checks" }),
      makeEdge("re3", "rl_tb", "rl_iface", "implementation"),
      makeEdge("re4", "rl_sw", "rl_iface", "implementation"),
      makeEdge("re5", "rl_tb", "rl_store", "association"),
      makeEdge("re6", "rl_sw", "rl_store", "association"),
    ],
  },
  {
    id: "ecommerce-er",
    name: "E-Commerce ER Schema",
    category: "System LLD",
    description: "Relational database schema ready to export directly as SQL DDL.",
    nodes: [
      {
        id: "er_users",
        type: "erTable",
        position: { x: 40, y: 60 },
        data: {
          kind: "table",
          name: "users",
          stereotype: "table",
          accent: "emerald",
          columns: [
            { id: "c1", name: "id", type: "UUID", isPrimary: true },
            { id: "c2", name: "email", type: "VARCHAR(255)", isUnique: true },
            { id: "c3", name: "full_name", type: "VARCHAR(120)" },
            { id: "c4", name: "created_at", type: "TIMESTAMP" },
          ],
        },
      },
      {
        id: "er_orders",
        type: "erTable",
        position: { x: 380, y: 60 },
        data: {
          kind: "table",
          name: "orders",
          stereotype: "table",
          accent: "sky",
          columns: [
            { id: "c1", name: "id", type: "UUID", isPrimary: true },
            { id: "c2", name: "user_id", type: "UUID", isForeign: true },
            { id: "c3", name: "status", type: "VARCHAR(32)" },
            { id: "c4", name: "total_cents", type: "INTEGER" },
            { id: "c5", name: "created_at", type: "TIMESTAMP" },
          ],
        },
      },
      {
        id: "er_items",
        type: "erTable",
        position: { x: 380, y: 340 },
        data: {
          kind: "table",
          name: "order_items",
          stereotype: "table",
          accent: "indigo",
          columns: [
            { id: "c1", name: "id", type: "UUID", isPrimary: true },
            { id: "c2", name: "order_id", type: "UUID", isForeign: true },
            { id: "c3", name: "product_id", type: "UUID", isForeign: true },
            { id: "c4", name: "quantity", type: "INTEGER" },
            { id: "c5", name: "unit_price_cents", type: "INTEGER" },
          ],
        },
      },
      {
        id: "er_products",
        type: "erTable",
        position: { x: 40, y: 340 },
        data: {
          kind: "table",
          name: "products",
          stereotype: "table",
          accent: "violet",
          columns: [
            { id: "c1", name: "id", type: "UUID", isPrimary: true },
            { id: "c2", name: "sku", type: "VARCHAR(64)", isUnique: true },
            { id: "c3", name: "title", type: "VARCHAR(255)" },
            { id: "c4", name: "price_cents", type: "INTEGER" },
            { id: "c5", name: "stock_qty", type: "INTEGER" },
          ],
        },
      },
    ],
    edges: [
      makeEdge("ee1", "er_users", "er_orders", "er", { sourceCardinality: "1", targetCardinality: "0..*", label: "places" }),
      makeEdge("ee2", "er_orders", "er_items", "er", { sourceCardinality: "1", targetCardinality: "1..*", label: "contains" }),
      makeEdge("ee3", "er_products", "er_items", "er", { sourceCardinality: "1", targetCardinality: "0..*", label: "referenced by" }),
    ],
  },
  {
    id: "strategy-pattern",
    name: "Strategy Pattern",
    category: "Design Pattern",
    description: "GoF Behavioral pattern for interchangeable runtime algorithms.",
    nodes: [
      {
        id: "st_ctx",
        type: "umlClass",
        position: { x: 40, y: 120 },
        data: {
          kind: "class",
          name: "CheckoutContext",
          accent: "indigo",
          fields: [
            { id: "f1", visibility: "-", name: "strategy", type: "IPaymentStrategy" },
          ],
          methods: [
            { id: "m1", visibility: "+", name: "setStrategy", params: "s: IPaymentStrategy", returnType: "void" },
            { id: "m2", visibility: "+", name: "pay", params: "amount: number", returnType: "boolean" },
          ],
        },
      },
      {
        id: "st_iface",
        type: "umlClass",
        position: { x: 400, y: 40 },
        data: {
          kind: "interface",
          name: "IPaymentStrategy",
          stereotype: "interface",
          accent: "sky",
          fields: [],
          methods: [
            { id: "m1", visibility: "+", name: "process", params: "amount: number", returnType: "boolean" },
          ],
        },
      },
      {
        id: "st_card",
        type: "umlClass",
        position: { x: 260, y: 270 },
        data: {
          kind: "class",
          name: "CardPayment",
          accent: "emerald",
          fields: [{ id: "f1", visibility: "-", name: "token", type: "string" }],
          methods: [
            { id: "m1", visibility: "+", name: "process", params: "amount: number", returnType: "boolean" },
          ],
        },
      },
      {
        id: "st_upi",
        type: "umlClass",
        position: { x: 560, y: 270 },
        data: {
          kind: "class",
          name: "WalletPayment",
          accent: "amber",
          fields: [{ id: "f1", visibility: "-", name: "walletId", type: "string" }],
          methods: [
            { id: "m1", visibility: "+", name: "process", params: "amount: number", returnType: "boolean" },
          ],
        },
      },
    ],
    edges: [
      makeEdge("se1", "st_ctx", "st_iface", "aggregation", { label: "delegates to" }),
      makeEdge("se2", "st_card", "st_iface", "implementation"),
      makeEdge("se3", "st_upi", "st_iface", "implementation"),
    ],
  },
  {
    id: "observer-pattern",
    name: "Observer Pattern",
    category: "Design Pattern",
    description: "GoF Behavioral pub-sub pattern keeping subscribers decoupled from state.",
    nodes: [
      {
        id: "ob_pub",
        type: "umlClass",
        position: { x: 40, y: 120 },
        data: {
          kind: "class",
          name: "EventPublisher",
          accent: "indigo",
          fields: [
            { id: "f1", visibility: "-", name: "observers", type: "IObserver[]" },
          ],
          methods: [
            { id: "m1", visibility: "+", name: "subscribe", params: "o: IObserver", returnType: "void" },
            { id: "m2", visibility: "+", name: "unsubscribe", params: "o: IObserver", returnType: "void" },
            { id: "m3", visibility: "+", name: "notifyAll", params: "event: string", returnType: "void" },
          ],
        },
      },
      {
        id: "ob_iface",
        type: "umlClass",
        position: { x: 400, y: 40 },
        data: {
          kind: "interface",
          name: "IObserver",
          stereotype: "interface",
          accent: "sky",
          fields: [],
          methods: [
            { id: "m1", visibility: "+", name: "onEvent", params: "event: string", returnType: "void" },
          ],
        },
      },
      {
        id: "ob_email",
        type: "umlClass",
        position: { x: 260, y: 260 },
        data: {
          kind: "class",
          name: "EmailNotifier",
          accent: "emerald",
          fields: [],
          methods: [
            { id: "m1", visibility: "+", name: "onEvent", params: "event: string", returnType: "void" },
          ],
        },
      },
      {
        id: "ob_metrics",
        type: "umlClass",
        position: { x: 540, y: 260 },
        data: {
          kind: "class",
          name: "MetricsCollector",
          accent: "violet",
          fields: [],
          methods: [
            { id: "m1", visibility: "+", name: "onEvent", params: "event: string", returnType: "void" },
          ],
        },
      },
    ],
    edges: [
      makeEdge("oe1", "ob_pub", "ob_iface", "aggregation", { targetCardinality: "0..*" }),
      makeEdge("oe2", "ob_email", "ob_iface", "implementation"),
      makeEdge("oe3", "ob_metrics", "ob_iface", "implementation"),
    ],
  },
  {
    id: "factory-pattern",
    name: "Factory Method Pattern",
    category: "Design Pattern",
    description: "GoF Creational pattern abstracting object instantiation.",
    nodes: [
      {
        id: "fa_creator",
        type: "umlClass",
        position: { x: 40, y: 40 },
        data: {
          kind: "abstract",
          name: "NotificationFactory",
          stereotype: "abstract",
          accent: "violet",
          fields: [],
          methods: [
            { id: "m1", visibility: "+", name: "createSender", params: "", returnType: "ISender", isAbstract: true },
            { id: "m2", visibility: "+", name: "send", params: "msg: string", returnType: "void" },
          ],
        },
      },
      {
        id: "fa_sms_f",
        type: "umlClass",
        position: { x: 40, y: 260 },
        data: {
          kind: "class",
          name: "SmsFactory",
          accent: "indigo",
          fields: [],
          methods: [
            { id: "m1", visibility: "+", name: "createSender", params: "", returnType: "ISender" },
          ],
        },
      },
      {
        id: "fa_prod",
        type: "umlClass",
        position: { x: 380, y: 40 },
        data: {
          kind: "interface",
          name: "ISender",
          stereotype: "interface",
          accent: "sky",
          fields: [],
          methods: [
            { id: "m1", visibility: "+", name: "deliver", params: "msg: string", returnType: "void" },
          ],
        },
      },
      {
        id: "fa_sms",
        type: "umlClass",
        position: { x: 380, y: 260 },
        data: {
          kind: "class",
          name: "SmsSender",
          accent: "emerald",
          fields: [],
          methods: [
            { id: "m1", visibility: "+", name: "deliver", params: "msg: string", returnType: "void" },
          ],
        },
      },
    ],
    edges: [
      makeEdge("fe1", "fa_sms_f", "fa_creator", "inheritance"),
      makeEdge("fe2", "fa_sms", "fa_prod", "implementation"),
      makeEdge("fe3", "fa_creator", "fa_prod", "dependency", { label: "creates" }),
      makeEdge("fe4", "fa_sms_f", "fa_sms", "dependency", { label: "instantiates" }),
    ],
  },
  {
    id: "blank",
    name: "Blank Canvas",
    category: "Starter",
    description: "Start fresh with an empty infinite canvas.",
    nodes: [],
    edges: [],
  },
];
