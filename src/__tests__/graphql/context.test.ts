import { Hotel } from '../../models/Hotel';
import { Room } from '../../models/Room';

const findHotelsByIds = jest.fn();
const findRoomsByIds = jest.fn();
const findRoomsByHotelIds = jest.fn();

jest.mock('../../repositories/HotelRepository', () => ({
  HotelRepository: jest.fn().mockImplementation(() => ({
    findByIds: findHotelsByIds,
  })),
}));

jest.mock('../../repositories/RoomRepository', () => ({
  RoomRepository: jest.fn().mockImplementation(() => ({
    findByIds: findRoomsByIds,
    findByHotelIds: findRoomsByHotelIds,
  })),
}));

import { createGraphQLContext } from '../../graphql/context';

describe('GraphQL context DataLoaders', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('batches and caches hotel lookups during one request', async () => {
    const hotels = [
      { id: 1, name: 'Aurora' } as Hotel,
      { id: 2, name: 'Nevsky' } as Hotel,
    ];
    findHotelsByIds.mockResolvedValue(hotels);
    const context = createGraphQLContext();

    const [first, second, cachedFirst] = await Promise.all([
      context.loaders.hotelById.load(1),
      context.loaders.hotelById.load(2),
      context.loaders.hotelById.load(1),
    ]);

    expect([first, second, cachedFirst]).toEqual([hotels[0], hotels[1], hotels[0]]);
    expect(findHotelsByIds).toHaveBeenCalledTimes(1);
    expect(findHotelsByIds).toHaveBeenCalledWith([1, 2]);
  });

  it('groups rooms returned by a single batch query', async () => {
    const rooms = [
      { id: 1, hotelId: 1, number: '101' } as Room,
      { id: 2, hotelId: 1, number: '102' } as Room,
      { id: 3, hotelId: 2, number: '201' } as Room,
    ];
    findRoomsByHotelIds.mockResolvedValue(rooms);
    const context = createGraphQLContext();

    const [firstHotelRooms, secondHotelRooms] = await Promise.all([
      context.loaders.roomsByHotelId.load(1),
      context.loaders.roomsByHotelId.load(2),
    ]);

    expect(firstHotelRooms).toEqual(rooms.slice(0, 2));
    expect(secondHotelRooms).toEqual([rooms[2]]);
    expect(findRoomsByHotelIds).toHaveBeenCalledTimes(1);
    expect(findRoomsByHotelIds).toHaveBeenCalledWith([1, 2]);
  });
});
