import { HotelService } from '../services/HotelService';
import { Hotel } from '../models/Hotel';
import { Room } from '../models/Room';
import { GraphQLContext } from '../graphql/context';
import { parsePositiveId } from '../utils/inputValidator';
import { NotFoundError } from '../utils/errors';

const hotelService = new HotelService();

export const HotelResolver = {
  Query: {
    hotels: async (): Promise<Hotel[]> => {
      return await hotelService.getAllHotels();
    },

    hotel: async (_: unknown, { id }: { id: string }): Promise<Hotel | null> => {
      try {
        return await hotelService.getHotelById(parsePositiveId(id, 'id'));
      } catch (error) {
        if (error instanceof NotFoundError) {
          return null;
        }
        throw error;
      }
    },

    rooms: async (): Promise<Room[]> => {
      return await hotelService.getAllRooms();
    },

    roomsByHotel: async (_: unknown, { hotelId }: { hotelId: string }): Promise<Room[]> => {
      return await hotelService.getRoomsByHotelId(parsePositiveId(hotelId, 'hotelId'));
    },
  },

  Hotel: {
    rooms: async (hotel: Hotel, _?: unknown, context?: GraphQLContext): Promise<Room[]> => {
      if (hotel.rooms && hotel.rooms.length > 0) {
        return hotel.rooms;
      }
      return context
        ? await context.loaders.roomsByHotelId.load(hotel.id)
        : await hotelService.getRoomsByHotelId(hotel.id);
    },
  },

  Room: {
    hotel: async (room: Room, _?: unknown, context?: GraphQLContext): Promise<Hotel> => {
      if (room.hotel) {
        return room.hotel;
      }
      return context
        ? await context.loaders.hotelById.load(room.hotelId)
        : await hotelService.getHotelById(room.hotelId);
    },
  },
};
