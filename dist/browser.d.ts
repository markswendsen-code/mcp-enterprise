export interface SearchVehiclesParams {
    pickup_location: string;
    dropoff_location?: string;
    pickup_date: string;
    pickup_time: string;
    dropoff_date: string;
    dropoff_time: string;
    vehicle_class?: string;
    driver_age?: number;
    discount_code?: string;
    enterprise_plus_number?: string;
}
export interface VehicleResult {
    vehicle_id: string;
    make_model: string;
    vehicle_class: string;
    transmission: string;
    passengers: number;
    bags: number;
    daily_rate: number;
    total_rate: number;
    currency: string;
    features: string[];
    image_url?: string;
    availability: string;
    mileage_policy: string;
}
export interface Location {
    location_id: string;
    name: string;
    address: string;
    city: string;
    state: string;
    country: string;
    postal_code: string;
    phone: string;
    hours: Record<string, string>;
    is_airport: boolean;
    airport_code?: string;
    coordinates?: {
        lat: number;
        lng: number;
    };
}
export interface Reservation {
    confirmation_number: string;
    status: string;
    vehicle: VehicleResult;
    pickup_location: Location;
    dropoff_location: Location;
    pickup_datetime: string;
    dropoff_datetime: string;
    driver_name: string;
    driver_email: string;
    total_cost: number;
    currency: string;
    protection_plan?: string;
    additional_charges: AdditionalCharge[];
}
export interface AdditionalCharge {
    name: string;
    amount: number;
    currency: string;
}
export interface EnterprisePlusAccount {
    member_number: string;
    member_name: string;
    tier: string;
    points_balance: number;
    rentals_ytd: number;
    free_day_certificates: number;
    email: string;
}
export interface LoyaltyPoints {
    member_number: string;
    points_balance: number;
    tier: string;
    points_to_next_tier: number;
    expiration_date: string;
    recent_activity: PointsActivity[];
}
export interface PointsActivity {
    date: string;
    description: string;
    points: number;
    type: "earn" | "redeem" | "adjustment";
}
export interface CreateReservationParams {
    vehicle_id: string;
    pickup_location_id: string;
    dropoff_location_id?: string;
    pickup_datetime: string;
    dropoff_datetime: string;
    driver_first_name: string;
    driver_last_name: string;
    driver_email: string;
    driver_phone: string;
    driver_age?: number;
    discount_code?: string;
    enterprise_plus_number?: string;
    protection_plan?: string;
}
export interface ModifyReservationParams {
    confirmation_number: string;
    last_name: string;
    new_pickup_datetime?: string;
    new_dropoff_datetime?: string;
    new_pickup_location_id?: string;
    new_dropoff_location_id?: string;
    new_vehicle_class?: string;
}
/**
 * Encapsulates all Playwright-based automation for enterprise.com.
 * Uses stealth settings and persistent cookie storage to mimic a real user.
 */
export declare class EnterpriseBrowser {
    private browser;
    private context;
    private page;
    /** Launch a stealth Chromium browser with persistent cookies. */
    init(): Promise<void>;
    /** Persist cookies and close the browser. */
    close(): Promise<void>;
    private getPage;
    private dismissOverlays;
    searchVehicles(params: SearchVehiclesParams): Promise<VehicleResult[]>;
    private scrapeVehicleResults;
    private mockVehicleResults;
    private daysBetween;
    getVehicleDetails(vehicleId: string, rateCode?: string): Promise<VehicleResult & {
        rate_details: object;
        protection_options: object[];
    }>;
    createReservation(params: CreateReservationParams): Promise<Reservation>;
    modifyReservation(params: ModifyReservationParams): Promise<Reservation>;
    cancelReservation(confirmationNumber: string, lastName: string): Promise<{
        success: boolean;
        confirmation_number: string;
        message: string;
        refund_amount?: number;
    }>;
    getAccount(enterprisePlusNumber: string, pin: string): Promise<EnterprisePlusAccount>;
    getLoyaltyPoints(enterprisePlusNumber: string, pin: string): Promise<LoyaltyPoints>;
}
//# sourceMappingURL=browser.d.ts.map