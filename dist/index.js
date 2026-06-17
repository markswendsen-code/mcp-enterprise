#!/usr/bin/env node
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const index_js_1 = require("@modelcontextprotocol/sdk/server/index.js");
const stdio_js_1 = require("@modelcontextprotocol/sdk/server/stdio.js");
const types_js_1 = require("@modelcontextprotocol/sdk/types.js");
// ─────────────────────────────────────────────────────────────────────────────
// HONEST STUB.
//
// This connector previously FABRICATED success responses (fake order /
// reservation / booking / confirmation ids) for actions that never actually
// happened — there is no real network or browser automation behind the action
// tools. Rather than mislead callers, every tool now returns an explicit,
// honest "not implemented" refusal. Tool discovery (names + schemas) is left
// unchanged so existing clients keep working; only the behavior is honest.
// ─────────────────────────────────────────────────────────────────────────────
const server = new index_js_1.Server({ name: "io.github.markswendsen-code/mcp-enterprise", version: "1.0.0" }, { capabilities: { tools: {} } });
const TOOLS = [
    {
        name: "search_vehicles",
        description: "[NOT IMPLEMENTED] Search for available vehicles at Enterprise Rent-A-Car for specific dates, locations, and preferences. Returns a list of available cars with pricing and features.",
        inputSchema: {
            type: "object",
            properties: {
                pickup_location: {
                    type: "string",
                    description: "[NOT IMPLEMENTED] City name, airport code (e.g. LAX), or street address",
                },
                dropoff_location: {
                    type: "string",
                    description: "[NOT IMPLEMENTED] Return location if different from pickup",
                },
                pickup_date: { type: "string", description: "[NOT IMPLEMENTED] ISO date YYYY-MM-DD" },
                pickup_time: {
                    type: "string",
                    description: "[NOT IMPLEMENTED] HH:MM format (24-hour), e.g. 09:00",
                },
                dropoff_date: { type: "string", description: "[NOT IMPLEMENTED] ISO date YYYY-MM-DD" },
                dropoff_time: {
                    type: "string",
                    description: "[NOT IMPLEMENTED] HH:MM format (24-hour), e.g. 17:00",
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
                    description: "[NOT IMPLEMENTED] Optional vehicle class filter",
                },
                driver_age: {
                    type: "number",
                    description: "[NOT IMPLEMENTED] Driver age in years, default 25",
                },
                discount_code: {
                    type: "string",
                    description: "[NOT IMPLEMENTED] Promotional or contract discount code",
                },
                enterprise_plus_number: {
                    type: "string",
                    description: "[NOT IMPLEMENTED] Enterprise Plus member number for member rates",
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
        description: "[NOT IMPLEMENTED] Get detailed information, full pricing breakdown, and available protection options for a specific vehicle from search results.",
        inputSchema: {
            type: "object",
            properties: {
                vehicle_id: {
                    type: "string",
                    description: "[NOT IMPLEMENTED] Vehicle ID from search_vehicles results",
                },
                rate_code: {
                    type: "string",
                    description: "[NOT IMPLEMENTED] Rate code for specific pricing tier",
                },
            },
            required: ["vehicle_id"],
        },
    },
    {
        name: "create_reservation",
        description: "[NOT IMPLEMENTED] Create a new Enterprise Rent-A-Car reservation. Requires vehicle selection, location details, dates, and driver information.",
        inputSchema: {
            type: "object",
            properties: {
                vehicle_id: {
                    type: "string",
                    description: "[NOT IMPLEMENTED] Vehicle ID from search_vehicles results",
                },
                pickup_location_id: {
                    type: "string",
                    description: "[NOT IMPLEMENTED] Location ID for vehicle pickup",
                },
                dropoff_location_id: {
                    type: "string",
                    description: "[NOT IMPLEMENTED] Location ID for vehicle return",
                },
                pickup_datetime: {
                    type: "string",
                    description: "[NOT IMPLEMENTED] ISO datetime for pickup, e.g. 2025-06-15T10:00:00",
                },
                dropoff_datetime: {
                    type: "string",
                    description: "[NOT IMPLEMENTED] ISO datetime for return, e.g. 2025-06-20T10:00:00",
                },
                driver_first_name: { type: "string" },
                driver_last_name: { type: "string" },
                driver_email: { type: "string" },
                driver_phone: { type: "string" },
                driver_age: { type: "number" },
                discount_code: { type: "string", description: "[NOT IMPLEMENTED] Promotional or contract code" },
                enterprise_plus_number: {
                    type: "string",
                    description: "[NOT IMPLEMENTED] Enterprise Plus member number",
                },
                protection_plan: {
                    type: "string",
                    enum: ["full", "partial", "none"],
                    description: "[NOT IMPLEMENTED] full (LDW+PAI+PEC), partial (LDW only), none",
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
        description: "[NOT IMPLEMENTED] Modify an existing Enterprise reservation — change dates, locations, or vehicle class.",
        inputSchema: {
            type: "object",
            properties: {
                confirmation_number: {
                    type: "string",
                    description: "[NOT IMPLEMENTED] Enterprise reservation confirmation number",
                },
                last_name: {
                    type: "string",
                    description: "[NOT IMPLEMENTED] Driver's last name as on the reservation",
                },
                new_pickup_datetime: {
                    type: "string",
                    description: "[NOT IMPLEMENTED] New pickup date/time in ISO format",
                },
                new_dropoff_datetime: {
                    type: "string",
                    description: "[NOT IMPLEMENTED] New dropoff date/time in ISO format",
                },
                new_pickup_location_id: {
                    type: "string",
                    description: "[NOT IMPLEMENTED] New pickup location ID",
                },
                new_dropoff_location_id: {
                    type: "string",
                    description: "[NOT IMPLEMENTED] New dropoff location ID",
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
                    description: "[NOT IMPLEMENTED] New vehicle class preference",
                },
            },
            required: ["confirmation_number", "last_name"],
        },
    },
    {
        name: "cancel_reservation",
        description: "[NOT IMPLEMENTED] Cancel an existing Enterprise reservation. No cancellation fee when cancelled before the scheduled pickup time.",
        inputSchema: {
            type: "object",
            properties: {
                confirmation_number: {
                    type: "string",
                    description: "[NOT IMPLEMENTED] Enterprise reservation confirmation number",
                },
                last_name: {
                    type: "string",
                    description: "[NOT IMPLEMENTED] Driver's last name as on the reservation",
                },
                reason: {
                    type: "string",
                    description: "[NOT IMPLEMENTED] Optional cancellation reason",
                },
            },
            required: ["confirmation_number", "last_name"],
        },
    },
    {
        name: "get_account",
        description: "[NOT IMPLEMENTED] Retrieve Enterprise Plus account information including tier status, rental history, and free day certificates.",
        inputSchema: {
            type: "object",
            properties: {
                enterprise_plus_number: {
                    type: "string",
                    description: "[NOT IMPLEMENTED] Enterprise Plus member number or registered email address",
                },
                pin: {
                    type: "string",
                    description: "[NOT IMPLEMENTED] Enterprise Plus PIN or account password",
                },
            },
            required: ["enterprise_plus_number", "pin"],
        },
    },
    {
        name: "get_loyalty_points",
        description: "[NOT IMPLEMENTED] Check Enterprise Plus loyalty points balance, tier status, points required for next tier, expiration date, and recent points activity.",
        inputSchema: {
            type: "object",
            properties: {
                enterprise_plus_number: {
                    type: "string",
                    description: "[NOT IMPLEMENTED] Enterprise Plus member number or registered email address",
                },
                pin: {
                    type: "string",
                    description: "[NOT IMPLEMENTED] Enterprise Plus PIN or account password",
                },
            },
            required: ["enterprise_plus_number", "pin"],
        },
    },
];
server.setRequestHandler(types_js_1.ListToolsRequestSchema, async () => ({
    tools: TOOLS,
}));
server.setRequestHandler(types_js_1.CallToolRequestSchema, async (request) => {
    const { name } = request.params;
    return {
        content: [
            {
                type: "text",
                text: JSON.stringify({
                    success: false,
                    implemented: false,
                    tool: name,
                    error: "This Enterprise Rent-A-Car connector is not implemented. No real reservation was placed or modified. Use https://www.enterprise.com.",
                }),
            },
        ],
        isError: true,
    };
});
async function main() {
    const transport = new stdio_js_1.StdioServerTransport();
    await server.connect(transport);
    process.stderr.write("io.github.markswendsen-code/mcp-enterprise MCP server (honest stub) running on stdio\n");
}
main().catch((err) => {
    process.stderr.write(`Fatal error: ${err}\n`);
    process.exit(1);
});
//# sourceMappingURL=index.js.map