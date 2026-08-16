import { HotelResolver } from './HotelResolver';
import { BookingResolver } from './BookingResolver';
import { AuthResolver } from './AuthResolver';

export const resolvers = {
  Query: {
    ...HotelResolver.Query,
    ...BookingResolver.Query,
    ...AuthResolver.Query,
  },
  Mutation: {
    ...BookingResolver.Mutation,
    ...AuthResolver.Mutation,
  },
  Hotel: HotelResolver.Hotel,
  Room: HotelResolver.Room,
  Booking: BookingResolver.Booking,
};
