import DataLoader from 'dataloader';
import { Hotel } from '../models/Hotel';
import { Room } from '../models/Room';
import { HotelRepository } from '../repositories/HotelRepository';
import { RoomRepository } from '../repositories/RoomRepository';
import { NotFoundError } from '../utils/errors';

export interface GraphQLLoaders {
  hotelById: DataLoader<number, Hotel>;
  roomById: DataLoader<number, Room>;
  roomsByHotelId: DataLoader<number, Room[]>;
}

export interface GraphQLContext {
  loaders: GraphQLLoaders;
  requestId: string;
}

export function createGraphQLContext(requestId = 'unknown'): GraphQLContext {
  const hotelRepository = new HotelRepository();
  const roomRepository = new RoomRepository();

  return {
    requestId,
    loaders: {
      hotelById: new DataLoader<number, Hotel>(async (hotelIds) => {
        const hotels = await hotelRepository.findByIds(hotelIds);
        const hotelsById = new Map(hotels.map((hotel) => [hotel.id, hotel]));
        return hotelIds.map((id) => {
          const hotel = hotelsById.get(id);
          return hotel ?? new NotFoundError(`Отель с id ${id} не найден`);
        });
      }),
      roomById: new DataLoader<number, Room>(async (roomIds) => {
        const rooms = await roomRepository.findByIds(roomIds);
        const roomsById = new Map(rooms.map((room) => [room.id, room]));
        return roomIds.map((id) => {
          const room = roomsById.get(id);
          return room ?? new NotFoundError(`Номер с id ${id} не найден`);
        });
      }),
      roomsByHotelId: new DataLoader<number, Room[]>(async (hotelIds) => {
        const rooms = await roomRepository.findByHotelIds(hotelIds);
        const groupedRooms = new Map<number, Room[]>();

        for (const room of rooms) {
          const hotelRooms = groupedRooms.get(room.hotelId) ?? [];
          hotelRooms.push(room);
          groupedRooms.set(room.hotelId, hotelRooms);
        }

        return hotelIds.map((hotelId) => groupedRooms.get(hotelId) ?? []);
      }),
    },
  };
}
