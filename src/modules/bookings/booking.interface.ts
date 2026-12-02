export interface Booking {
  id: number;
  attendee_id: number;
  event_id: number;
  tickets_booked: number;
  total_price: number;
  status: "confirmed" | "cancelled";
  created_at: Date;
  updated_at: Date;
}

export interface CreateBookingInput {
  event_id: number;
  tickets_booked: number;
}

export interface BookingWithEvent extends Booking {
  event: {
    id: number;
    title: string;
    date: Date;
    location: string;
  };
}