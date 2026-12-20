export const HOTELS = {
  "rainbow-towers-demo": {
    name: "Rainbow Towers Harare",
    location: "Harare, Zimbabwe",
    description: "A demonstration hotel configuration for testing the SamuEl AI Receptionist.",
    logo: "",
    whatsapp: "+263771234567",
    checkin: "2:00 PM",
    checkout: "10:00 AM",
    rooms: [
      {
        name: "Standard Room",
        price: 120,
        currency: "USD",
        period: "per night",
        description: "Comfortable standard accommodation"
      },
      {
        name: "Deluxe Room",
        price: 180,
        currency: "USD",
        period: "per night",
        description: "Upgraded room with additional comfort"
      },
      {
        name: "Executive Suite",
        price: 250,
        currency: "USD",
        period: "per night",
        description: "Spacious premium accommodation"
      }
    ],
    amenities: [
      "Free WiFi",
      "Swimming pool",
      "Breakfast",
      "Secure parking",
      "Restaurant",
      "Conference facilities"
    ],
    directions: "Located in Harare, Zimbabwe. Contact reception for detailed directions.",
    policies: [
      "Bookings are subject to availability.",
      "Reception must confirm all reservations.",
      "Rates must be reconfirmed before booking."
    ],
    colours: {
      primary: "#B89554",
      secondary: "#171717",
      background: "#FFFFFF",
      text: "#252525"
    },
    greeting: "Welcome! I'm your virtual receptionist. How may I help you today?",
    allowedOrigins: [
      "http://localhost:3000",
      "http://127.0.0.1:3000",
      "https://your-hotel-domain.com"
    ]
  }
};

export function getHotel(hotelId) {
  return HOTELS[hotelId] || null;
}

export function getPublicHotel(hotel) {
  return {
    name: hotel.name,
    location: hotel.location,
    logo: hotel.logo,
    whatsapp: hotel.whatsapp,
    checkin: hotel.checkin,
    checkout: hotel.checkout,
    amenities: hotel.amenities,
    greeting: hotel.greeting,
    colours: hotel.colours
  };
}