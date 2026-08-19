import { gql } from 'graphql-tag';

export const typeDefs = gql`
  type Hotel {
    id: ID!
    name: String!
    address: String!
    description: String
    rooms: [Room!]!
  }

  type Room {
    id: ID!
    number: String!
    type: String!
    price: Float!
    hotel: Hotel!
    hotelId: ID!
  }

  type Booking {
    id: ID!
    guestName: String!
    guestEmail: String!
    checkIn: String!
    checkOut: String!
    room: Room!
    roomId: ID!
    userId: ID!
    isActive: Boolean!
    createdAt: String!
  }

  type BookingConflict {
    id: ID!
    checkIn: String!
    checkOut: String!
    roomId: ID!
    isActive: Boolean!
  }

  type AvailabilityResult {
    available: Boolean!
    conflictingBookings: [BookingConflict!]!
  }

  enum UserRole {
    USER
    ADMIN
  }

  type User {
    id: ID!
    name: String!
    email: String!
    role: UserRole!
    createdAt: String!
  }

  type AuthPayload {
    accessToken: String!
    expiresIn: Int!
    user: User!
  }

  input RegisterInput {
    name: String!
    email: String!
    password: String!
  }

  input LoginInput {
    email: String!
    password: String!
  }

  input CreateBookingInput {
    roomId: ID!
    guestName: String!
    guestEmail: String!
    checkIn: String!
    checkOut: String!
  }

  type Query {
    hotels: [Hotel!]!
    hotel(id: ID!): Hotel
    rooms: [Room!]!
    roomsByHotel(hotelId: ID!): [Room!]!
    checkAvailability(roomId: ID!, checkIn: String!, checkOut: String!): AvailabilityResult!
    myBookings: [Booking!]!
    me: User!
  }

  type Mutation {
    createBooking(input: CreateBookingInput!): Booking!
    cancelBooking(id: ID!): Booking!
    register(input: RegisterInput!): AuthPayload!
    login(input: LoginInput!): AuthPayload!
  }
`;
