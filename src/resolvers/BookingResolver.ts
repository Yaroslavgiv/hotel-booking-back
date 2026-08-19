import { BookingService } from '../services/BookingService';
import { BookingRepository } from '../repositories/BookingRepository';
import { Booking } from '../models/Booking';
import { GraphQLContext } from '../graphql/context';
import { parseDate, parsePositiveId } from '../utils/inputValidator';
import { requireAuthenticatedUser } from '../security/authPolicy';
import { UserRole } from '../models/User';

export interface CreateBookingGraphQLInput {
  roomId: string;
  checkIn: string;
  checkOut: string;
}

const bookingService = new BookingService();
const bookingRepository = new BookingRepository();

export const BookingResolver = {
  Query: {
    myBookings: async (
      _: unknown,
      _args: unknown,
      context: GraphQLContext
    ): Promise<Booking[]> => {
      const user = requireAuthenticatedUser(context.currentUser);
      return await bookingService.getUserBookings(user.id);
    },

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
      { input }: { input: CreateBookingGraphQLInput },
      context: GraphQLContext
    ): Promise<Booking> => {
      const user = requireAuthenticatedUser(context.currentUser);
      return await bookingService.createBooking({
        ...input,
        userId: user.id,
        guestName: user.name,
        guestEmail: user.email,
        roomId: parsePositiveId(input.roomId, 'roomId'),
        checkIn: parseDate(input.checkIn, 'checkIn'),
        checkOut: parseDate(input.checkOut, 'checkOut'),
      });
    },

    cancelBooking: async (
      _: unknown,
      { id }: { id: string },
      context: GraphQLContext
    ): Promise<Booking> => {
      const user = requireAuthenticatedUser(context.currentUser);
      return await bookingService.cancelBooking(
        parsePositiveId(id, 'id'),
        user.id,
        user.role === UserRole.ADMIN
      );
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
