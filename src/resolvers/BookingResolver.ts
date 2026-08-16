import { BookingService } from '../services/BookingService';
import { BookingRepository } from '../repositories/BookingRepository';
import { Booking } from '../models/Booking';
import { GraphQLContext } from '../graphql/context';
import { parseDate, parsePositiveId } from '../utils/inputValidator';

export interface CreateBookingGraphQLInput {
  roomId: string;
  guestName: string;
  guestEmail: string;
  checkIn: string;
  checkOut: string;
}

const bookingService = new BookingService();
const bookingRepository = new BookingRepository();

export const BookingResolver = {
  Query: {
    checkAvailability: async (
      _: unknown,
      { roomId, checkIn, checkOut }: { roomId: string; checkIn: string; checkOut: string }
    ) => {
      return await bookingService.checkAvailability(
        parsePositiveId(roomId, 'roomId'),
        parseDate(checkIn, 'checkIn'),
        parseDate(checkOut, 'checkOut')
      );
    },
  },

  Mutation: {
    createBooking: async (
      _: unknown,
      { input }: { input: CreateBookingGraphQLInput }
    ): Promise<Booking> => {
      return await bookingService.createBooking({
        ...input,
        roomId: parsePositiveId(input.roomId, 'roomId'),
        checkIn: parseDate(input.checkIn, 'checkIn'),
        checkOut: parseDate(input.checkOut, 'checkOut'),
      });
    },

    cancelBooking: async (_: unknown, { id }: { id: string }): Promise<Booking> => {
      return await bookingService.cancelBooking(parsePositiveId(id, 'id'));
    },
  },

  Booking: {
    room: async (booking: Booking, _?: unknown, context?: GraphQLContext) => {
      if (booking.room) {
        return booking.room;
      }
      if (context && booking.roomId) {
        return await context.loaders.roomById.load(booking.roomId);
      }
      const fullBooking = await bookingRepository.findById(booking.id);
      return fullBooking?.room;
    },
  },
};
