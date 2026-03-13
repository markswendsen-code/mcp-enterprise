#!/usr/bin/env node
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import { EnterpriseBrowser } from "./browser.js";

// ---------------------------------------------------------------------------
// Zod schemas for each tool's input
// ---------------------------------------------------------------------------

const VehicleClassEnum = z.enum([
  "Economy",
  "Compact",
  "Midsize",
  "Standard",
  "Fullsize",
  "Premium",
  "Luxury",
  "SUV",
  "Premium SUV",
  "Van",
  "Truck",
  "Convertible",
]);

const SearchVehiclesSchema = z.object({
  pickup_location: z
    .string()
    .describe("City name, airport code (e.g. LAX), or street address"),
  dropoff_location: z
    .string()
    .optional()
    .describe("Return location if different from pickup"),
  pickup_date: z.string().describe("ISO date YYYY-MM-DD"),
  pickup_time: z.string().describe("HH:MM format (24-hour), e.g. 09:00"),
  dropoff_date: z.string().describe("ISO date YYYY-MM-DD"),
  dropoff_time: z.string().describe("HH:MM format (24-hour), e.g. 17:00"),
  vehicle_class: VehicleClassEnum.optional().describe(
    "Filter by vehicle class"
  ),
  driver_age: z
    .number()
    .optional()
    .default(25)
    .describe("Driver age in years, default 25 (under-25 surcharge may apply)"),
  discount_code: z
    .string()
    .optional()
    .describe("Promotional or contract discount code"),
  enterprise_plus_number: z
    .string()
    .optional()
    .describe("Enterprise Plus member number for member rates"),
});

const GetVehicleDetailsSchema = z.object({
  vehicle_id: z.string().describe("Vehicle ID from search_vehicles results"),
  rate_code: z
    .string()
    .optional()
    .describe("Rate code for specific pricing tier"),
});

const CreateReservationSchema = z.object({
  vehicle_id: z.string().describe("Vehicle ID from search_vehicles results"),
  pickup_location_id: z.string().describe("Location ID for vehicle pickup"),
  dropoff_location_id: z
    .string()
    .optional()
    .describe("Location ID for vehicle return; defaults to pickup location"),
  pickup_datetime: z
    .string()
    .describe("ISO datetime for pickup, e.g. 2025-06-15T10:00:00"),
  dropoff_datetime: z
    .string()
    .describe("ISO datetime for return, e.g. 2025-06-20T10:00:00"),
  driver_first_name: z.string().describe("Driver's first name"),
  driver_last_name: z.string().describe("Driver's last name"),
  driver_email: z.string().describe("Driver's email address"),
  driver_phone: z.string().describe("Driver's phone number"),
  driver_age: z.number().optional().describe("Driver age in years"),
  discount_code: z.string().optional().describe("Promotional or contract code"),
  enterprise_plus_number: z
    .string()
    .optional()
    .describe("Enterprise Plus member number"),
  protection_plan: z
    .enum(["full", "partial", "none"])
    .optional()
    .default("none")
    .describe("Protection plan: full (LDW+PAI+PEC), partial (LDW only), none"),
});

const ModifyReservationSchema = z.object({
  confirmation_number: z
    .string()
    .describe("Enterprise reservation confirmation number"),
  last_name: z.string().describe("Driver's last name as on the reservation"),
  new_pickup_datetime: z
    .string()
    .optional()
    .describe("New pickup date/time in ISO format"),
  new_dropoff_datetime: z
    .string()
    .optional()
    .describe("New dropoff date/time in ISO format"),
  new_pickup_location_id: z
    .string()
    .optional()
    .describe("New pickup location ID"),
  new_dropoff_location_id: z
    .string()
    .optional()
    .describe("New dropoff location ID"),
  new_vehicle_class: VehicleClassEnum.optional().describe(
    "New vehicle class preference"
  ),
});

const CancelReservationSchema = z.object({
  confirmation_number: z
    .string()
    .describe("Enterprise reservation confirmation number"),
  last_name: z.string().describe("Driver's last name as on the reservation"),
  reason: z
    .string()
    .optional()
    .describe("Optional cancellation reason for record keeping"),
});

const GetAccountSchema = z.object({
  enterprise_plus_number: z
    .string()
    .describe("Enterprise Plus member number or registered email address"),
  pin: z.string().describe("Enterprise Plus PIN or account password"),
});

const GetLoyaltyPointsSchema = z.object({
  enterprise_plus_number: z
    .string()
    .describe("Enterprise Plus member number or registered email address"),
  pin: z.string().describe("Enterprise Plus PIN or account password"),
});

// ---------------------------------------------------------------------------
// Tool definitions for ListTools
// ---------------------------------------------------------------------------

const TOOLS = [
  {
    name: "search_vehicles",
    description:
      "Search for available vehicles at Enterprise Rent-A-Car for specific dates, locations, and preferences. Returns a list of available cars with pricing and features.",
    inputSchema: {
      type: "object" as const,
      properties: {
        pickup_location: {
          type: "string",
          description: "City name, airport code (e.g. LAX), or street address",
        },
        dropoff_location: {
          type: "string",
          description: "Return location if different from pickup",
        },
        pickup_date: { type: "string", description: "ISO date YYYY-MM-DD" },
        pickup_time: {
          type: "string",
          description: "HH:MM format (24-hour), e.g. 09:00",
        },
        dropoff_date: { type: "string", description: "ISO date YYYY-MM-DD" },
        dropoff_time: {
          type: "string",
          description: "HH:MM format (24-hour), e.g. 17:00",
        },
        vehicle_class: {
          type: "string",
          enum: [
            "Economy",
            "Compact",
            "Midsize",
            "Standard",
            "Fullsize",
            "Premium",
            "Luxury",
            "SUV",
            "Premium SUV",
            "Van",
            "Truck",
            "Convertible",
          ],
          description: "Optional vehicle class filter",
        },
        driver_age: {
          type: "number",
          description: "Driver age in years, default 25",
        },
        discount_code: {
          type: "string",
          description: "Promotional or contract discount code",
        },
        enterprise_plus_number: {
          type: "string",
          description: "Enterprise Plus member number for member rates",
        },
      },
      required: [
        "pickup_location",
        "pickup_date",
        "pickup_time",
        "dropoff_date",
        "dropoff_time",
      ],
    },
  },
  {
    name: "get_vehicle_details",
    description:
      "Get detailed information, full pricing breakdown, and available protection options for a specific vehicle from search results.",
    inputSchema: {
      type: "object" as const,
      properties: {
        vehicle_id: {
          type: "string",
          description: "Vehicle ID from search_vehicles results",
        },
        rate_code: {
          type: "string",
          description: "Rate code for specific pricing tier",
        },
      },
      required: ["vehicle_id"],
    },
  },
  {
    name: "create_reservation",
    description:
      "Create a new Enterprise Rent-A-Car reservation. Requires vehicle selection, location details, dates, and driver information.",
    inputSchema: {
      type: "object" as const,
      properties: {
        vehicle_id: {
          type: "string",
          description: "Vehicle ID from search_vehicles results",
        },
        pickup_location_id: {
          type: "string",
          description: "Location ID for vehicle pickup",
        },
        dropoff_location_id: {
          type: "string",
          description: "Location ID for vehicle return",
        },
        pickup_datetime: {
          type: "string",
          description: "ISO datetime for pickup, e.g. 2025-06-15T10:00:00",
        },
        dropoff_datetime: {
          type: "string",
          description: "ISO datetime for return, e.g. 2025-06-20T10:00:00",
        },
        driver_first_name: { type: "string" },
        driver_last_name: { type: "string" },
        driver_email: { type: "string" },
        driver_phone: { type: "string" },
        driver_age: { type: "number" },
        discount_code: { type: "string", description: "Promotional or contract code" },
        enterprise_plus_number: {
          type: "string",
          description: "Enterprise Plus member number",
        },
        protection_plan: {
          type: "string",
          enum: ["full", "partial", "none"],
          description: "full (LDW+PAI+PEC), partial (LDW only), none",
        },
      },
      required: [
        "vehicle_id",
        "pickup_location_id",
        "pickup_datetime",
        "dropoff_datetime",
        "driver_first_name",
        "driver_last_name",
        "driver_email",
        "driver_phone",
      ],
    },
  },
  {
    name: "modify_reservation",
    description:
      "Modify an existing Enterprise reservation — change dates, locations, or vehicle class.",
    inputSchema: {
      type: "object" as const,
      properties: {
        confirmation_number: {
          type: "string",
          description: "Enterprise reservation confirmation number",
        },
        last_name: {
          type: "string",
          description: "Driver's last name as on the reservation",
        },
        new_pickup_datetime: {
          type: "string",
          description: "New pickup date/time in ISO format",
        },
        new_dropoff_datetime: {
          type: "string",
          description: "New dropoff date/time in ISO format",
        },
        new_pickup_location_id: {
          type: "string",
          description: "New pickup location ID",
        },
        new_dropoff_location_id: {
          type: "string",
          description: "New dropoff location ID",
        },
        new_vehicle_class: {
          type: "string",
          enum: [
            "Economy",
            "Compact",
            "Midsize",
            "Standard",
            "Fullsize",
            "Premium",
            "Luxury",
            "SUV",
            "Premium SUV",
            "Van",
            "Truck",
            "Convertible",
          ],
          description: "New vehicle class preference",
        },
      },
      required: ["confirmation_number", "last_name"],
    },
  },
  {
    name: "cancel_reservation",
    description:
      "Cancel an existing Enterprise reservation. No cancellation fee when cancelled before the scheduled pickup time.",
    inputSchema: {
      type: "object" as const,
      properties: {
        confirmation_number: {
          type: "string",
          description: "Enterprise reservation confirmation number",
        },
        last_name: {
          type: "string",
          description: "Driver's last name as on the reservation",
        },
        reason: {
          type: "string",
          description: "Optional cancellation reason",
        },
      },
      required: ["confirmation_number", "last_name"],
    },
  },
  {
    name: "get_account",
    description:
      "Retrieve Enterprise Plus account information including tier status, rental history, and free day certificates.",
    inputSchema: {
      type: "object" as const,
      properties: {
        enterprise_plus_number: {
          type: "string",
          description: "Enterprise Plus member number or registered email address",
        },
        pin: {
          type: "string",
          description: "Enterprise Plus PIN or account password",
        },
      },
      required: ["enterprise_plus_number", "pin"],
    },
  },
  {
    name: "get_loyalty_points",
    description:
      "Check Enterprise Plus loyalty points balance, tier status, points required for next tier, expiration date, and recent points activity.",
    inputSchema: {
      type: "object" as const,
      properties: {
        enterprise_plus_number: {
          type: "string",
          description: "Enterprise Plus member number or registered email address",
        },
        pin: {
          type: "string",
          description: "Enterprise Plus PIN or account password",
        },
      },
      required: ["enterprise_plus_number", "pin"],
    },
  },
];

// ---------------------------------------------------------------------------
// MCP Server
// ---------------------------------------------------------------------------

const server = new Server(
  { name: "io.github.markswendsen-code/mcp-enterprise", version: "1.0.0" },
  {
    capabilities: {
      tools: {},
    },
  }
);

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return { tools: TOOLS };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  const browser = new EnterpriseBrowser();

  try {
    await browser.init();

    switch (name) {
      case "search_vehicles": {
        const params = SearchVehiclesSchema.parse(args);
        const results = await browser.searchVehicles(params);
        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify(results, null, 2),
            },
          ],
        };
      }

      case "get_vehicle_details": {
        const params = GetVehicleDetailsSchema.parse(args);
        const result = await browser.getVehicleDetails(
          params.vehicle_id,
          params.rate_code
        );
        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case "create_reservation": {
        const params = CreateReservationSchema.parse(args);
        const result = await browser.createReservation(params);
        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case "modify_reservation": {
        const params = ModifyReservationSchema.parse(args);
        const result = await browser.modifyReservation(params);
        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case "cancel_reservation": {
        const params = CancelReservationSchema.parse(args);
        const result = await browser.cancelReservation(
          params.confirmation_number,
          params.last_name
        );
        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case "get_account": {
        const params = GetAccountSchema.parse(args);
        const result = await browser.getAccount(
          params.enterprise_plus_number,
          params.pin
        );
        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case "get_loyalty_points": {
        const params = GetLoyaltyPointsSchema.parse(args);
        const result = await browser.getLoyaltyPoints(
          params.enterprise_plus_number,
          params.pin
        );
        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return {
      content: [
        {
          type: "text" as const,
          text: JSON.stringify(
            {
              error: true,
              tool: name,
              message,
              hint: "Ensure enterprise.com is reachable and try again.",
            },
            null,
            2
          ),
        },
      ],
      isError: true,
    };
  } finally {
    await browser.close();
  }
});

// ---------------------------------------------------------------------------
// Start server
// ---------------------------------------------------------------------------

async function main(): Promise<void> {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error) => {
  console.error("Fatal error starting mcp-enterprise server:", error);
  process.exit(1);
});
