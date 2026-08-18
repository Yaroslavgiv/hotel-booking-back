import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  Index,
} from 'typeorm';
import { Room } from './Room';
import { User } from './User';

@Entity('bookings')
@Index('IDX_bookings_room_active_dates', ['roomId', 'isActive', 'checkIn', 'checkOut'])
export class Booking {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  guestName!: string;

  @Column()
  guestEmail!: string;

  @Column('date')
  checkIn!: Date;

  @Column('date')
  checkOut!: Date;

  @Column()
  roomId!: number;

  @Column()
  userId!: number;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'userId' })
  user!: User;

  @ManyToOne(() => Room, (room) => room.bookings, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'roomId' })
  room!: Room;

  @Column({ default: true })
  isActive!: boolean;

  @CreateDateColumn()
  createdAt!: Date;
}
